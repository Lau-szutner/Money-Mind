import { Op } from 'sequelize';
import {
  Community,
  CommunityModerationAction,
  CommunityReport,
  Post,
  PostComment,
  User,
  UserCommunity,
  sequelize,
} from '../models/index.js';
import {
  canModerateCommunity,
  canModerateMember,
  canManageCommunityRoles,
  hasCommunityAccess,
  isCommunityOwner,
} from '../utils/communityAccess.js';
import { serializeCommunityMember } from '../utils/communityMembers.js';

const reportReasons = new Set([
  'spam',
  'harassment',
  'scam',
  'misleading_financial_advice',
  'other',
]);

const parsePositiveId = (value) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const getActiveMembership = (communityId, userId, transaction) =>
  UserCommunity.findOne({
    where: { community_id: communityId, user_id: userId, status: 'active' },
    attributes: ['user_id', 'role', 'status'],
    transaction,
  });

const recordModerationAction = (data, transaction) =>
  CommunityModerationAction.create(data, { transaction });

const getTargetAccess = async (community, userId) => {
  const membership = await UserCommunity.findOne({
    where: { community_id: community.id, user_id: userId },
    attributes: ['status'],
  });
  if (membership?.status === 'banned') return false;
  return (
    !community.is_private ||
    hasCommunityAccess(community, userId, membership?.status)
  );
};

export const getCommunityModerationMembers = async (req, res) => {
  const communityId = parsePositiveId(req.params.id);
  if (!communityId) {
    return res.status(400).json({ error: 'Comunidad no válida' });
  }

  try {
    const community = await Community.findByPk(communityId);
    if (!community) {
      return res.status(404).json({ error: 'Comunidad no encontrada' });
    }

    const actorMembership = await getActiveMembership(communityId, req.userId);
    if (!canModerateCommunity(community, req.userId, actorMembership)) {
      return res
        .status(403)
        .json({ error: 'No tienes permisos para administrar miembros' });
    }

    const memberships = await UserCommunity.findAll({
      where: {
        community_id: communityId,
        status: { [Op.in]: ['active', 'banned'] },
      },
      include: [{ model: User, attributes: ['id', 'name'] }],
      order: [['joined_at', 'ASC']],
    });
    const members = memberships.map(serializeCommunityMember);

    if (!members.some((member) => Number(member.user_id) === community.owner_id)) {
      const owner = await User.findByPk(community.owner_id, {
        attributes: ['id', 'name'],
      });
      if (owner) {
        members.unshift({
          user_id: owner.id,
          community_id: communityId,
          role: 'admin',
          status: 'active',
          joined_at: community.createdAt,
          User: owner,
          is_owner: true,
        });
      }
    } else {
      const ownerMember = members.find(
        (member) => Number(member.user_id) === community.owner_id,
      );
      if (ownerMember) ownerMember.is_owner = true;
    }

    return res.status(200).json(members);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'No se pudieron cargar los miembros' });
  }
};

export const updateCommunityMemberRole = async (req, res) => {
  const communityId = parsePositiveId(req.params.id);
  const targetUserId = parsePositiveId(req.params.userId);
  const { role } = req.body;
  const allowedRoles = new Set(['admin', 'moderator', 'member']);

  if (!communityId || !targetUserId) {
    return res.status(400).json({ error: 'Comunidad o usuario no válido' });
  }
  if (!allowedRoles.has(role)) {
    return res
      .status(400)
      .json({ error: 'El rol debe ser admin, moderator o member' });
  }

  try {
    const result = await sequelize.transaction(async (transaction) => {
      const community = await Community.findByPk(communityId, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!community) {
        return { status: 404, body: { error: 'Comunidad no encontrada' } };
      }
      if (!canManageCommunityRoles(community, req.userId)) {
        return {
          status: 403,
          body: { error: 'Solo el propietario puede cambiar los roles' },
        };
      }
      if (isCommunityOwner(community, targetUserId)) {
        return {
          status: 409,
          body: { error: 'El propietario conserva su rol y no puede modificarse' },
        };
      }

      const membership = await UserCommunity.findOne({
        where: {
          community_id: communityId,
          user_id: targetUserId,
          status: 'active',
        },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!membership) {
        return {
          status: 404,
          body: { error: 'No se encontró un miembro activo con ese usuario' },
        };
      }

      if (membership.role !== role) {
        const previousRole = membership.role;
        await membership.update({ role }, { transaction });
        await recordModerationAction(
          {
            community_id: communityId,
            actor_user_id: req.userId,
            subject_user_id: targetUserId,
            target_type: 'member',
            target_id: targetUserId,
            action: 'role_changed',
            reason: `${previousRole} -> ${role}`,
          },
          transaction,
        );
      }
      return { status: 200, body: { message: 'Rol actualizado', role } };
    });

    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'No se pudo actualizar el rol' });
  }
};

export const updateCommunityMemberStatus = async (req, res) => {
  const communityId = parsePositiveId(req.params.id);
  const targetUserId = parsePositiveId(req.params.userId);
  const { action } = req.body;
  const reason =
    typeof req.body.reason === 'string' ? req.body.reason.trim() : null;

  if (!communityId || !targetUserId) {
    return res.status(400).json({ error: 'Comunidad o usuario no válido' });
  }
  if (!['ban', 'restore', 'remove'].includes(action)) {
    return res
      .status(400)
      .json({ error: 'La acción debe ser ban, restore o remove' });
  }
  if (reason && reason.length > 500) {
    return res.status(400).json({ error: 'El motivo no puede superar 500 caracteres' });
  }
  if (Number(req.userId) === targetUserId) {
    return res
      .status(409)
      .json({ error: 'No puedes aplicar esta acción sobre tu propia cuenta' });
  }

  try {
    const result = await sequelize.transaction(async (transaction) => {
      const community = await Community.findByPk(communityId, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!community) {
        return { status: 404, body: { error: 'Comunidad no encontrada' } };
      }
      if (isCommunityOwner(community, targetUserId)) {
        return {
          status: 409,
          body: { error: 'No se puede suspender ni expulsar al propietario' },
        };
      }

      const actorMembership = await getActiveMembership(
        communityId,
        req.userId,
        transaction,
      );
      const targetMembership = await UserCommunity.findOne({
        where: { community_id: communityId, user_id: targetUserId },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!targetMembership || targetMembership.status === 'pending') {
        return {
          status: 404,
          body: { error: 'No se encontró un miembro que pueda moderarse' },
        };
      }
      if (
        !canModerateMember(
          community,
          req.userId,
          actorMembership,
          targetMembership,
        )
      ) {
        return {
          status: 403,
          body: {
            error:
              'Solo el propietario puede moderar roles privilegiados; los moderadores pueden actuar sobre miembros',
          },
        };
      }
      if (action === 'ban' && targetMembership.status !== 'active') {
        return {
          status: 409,
          body: { error: 'Solo se puede suspender a un miembro activo' },
        };
      }
      if (action === 'restore' && targetMembership.status !== 'banned') {
        return {
          status: 409,
          body: { error: 'El miembro no está suspendido' },
        };
      }

      if (action === 'remove') {
        await targetMembership.destroy({ transaction });
      } else {
        await targetMembership.update(
          { status: action === 'ban' ? 'banned' : 'active' },
          { transaction },
        );
      }

      const actionName = {
        ban: 'member_banned',
        restore: 'member_restored',
        remove: 'member_removed',
      }[action];
      await recordModerationAction(
        {
          community_id: communityId,
          actor_user_id: req.userId,
          subject_user_id: targetUserId,
          target_type: 'member',
          target_id: targetUserId,
          action: actionName,
          reason: reason || null,
        },
        transaction,
      );

      return {
        status: 200,
        body: {
          message:
            action === 'ban'
              ? 'Miembro suspendido'
              : action === 'restore'
                ? 'Membresía restaurada'
                : 'Miembro expulsado',
          status: action === 'ban' ? 'banned' : action === 'restore' ? 'active' : null,
        },
      };
    });

    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'No se pudo actualizar la membresía' });
  }
};

export const getCommunityReports = async (req, res) => {
  const communityId = parsePositiveId(req.params.id);
  if (!communityId) {
    return res.status(400).json({ error: 'Comunidad no válida' });
  }

  try {
    const community = await Community.findByPk(communityId);
    if (!community) {
      return res.status(404).json({ error: 'Comunidad no encontrada' });
    }
    const actorMembership = await getActiveMembership(communityId, req.userId);
    if (!canModerateCommunity(community, req.userId, actorMembership)) {
      return res
        .status(403)
        .json({ error: 'No tienes permisos para revisar reportes' });
    }

    const reports = await CommunityReport.findAll({
      where: { community_id: communityId, status: 'pending' },
      include: [{ model: User, as: 'reporter', attributes: ['id', 'name'] }],
      order: [['createdAt', 'ASC']],
    });
    const enrichedReports = await Promise.all(
      reports.map(async (report) => {
        let target = null;
        if (report.target_type === 'post') {
          const post = await Post.findByPk(report.target_id, {
            attributes: ['id', 'title', 'body', 'fk_user_id'],
            include: [{ model: User, attributes: ['id', 'name'] }],
          });
          if (post) {
            target = {
              id: post.id,
              title: post.title,
              body: post.body,
              author: post.User?.name ?? 'Usuario eliminado',
            };
          }
        } else {
          const comment = await PostComment.findByPk(report.target_id, {
            attributes: ['id', 'body', 'fk_user_id', 'fk_post_id'],
            include: [
              { model: User, attributes: ['id', 'name'] },
              { model: Post, attributes: ['id', 'title'] },
            ],
          });
          if (comment) {
            target = {
              id: comment.id,
              body: comment.body,
              title: comment.Post?.title ?? 'Publicación eliminada',
              author: comment.User?.name ?? 'Usuario eliminado',
            };
          }
        }
        return { ...report.toJSON(), target };
      }),
    );

    return res.status(200).json(enrichedReports);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'No se pudieron cargar los reportes' });
  }
};

const createContentReport = async (req, res, targetType) => {
  const targetId = parsePositiveId(req.params.id);
  const { reason } = req.body;
  const details =
    typeof req.body.details === 'string' ? req.body.details.trim() : '';

  if (!targetId) {
    return res.status(400).json({ error: 'El contenido reportado no es válido' });
  }
  if (!reportReasons.has(reason)) {
    return res.status(400).json({ error: 'Selecciona un motivo de reporte válido' });
  }
  if (details.length > 1000) {
    return res.status(400).json({ error: 'El detalle no puede superar 1000 caracteres' });
  }

  try {
    const target =
      targetType === 'post'
        ? await Post.findByPk(targetId, {
            attributes: ['id', 'fk_user_id', 'fk_community_id'],
            include: [
              {
                model: Community,
                attributes: ['id', 'owner_id', 'is_private'],
              },
            ],
          })
        : await PostComment.findByPk(targetId, {
            attributes: ['id', 'fk_user_id', 'fk_post_id'],
            include: [
              {
                model: Post,
                attributes: ['id', 'fk_user_id', 'fk_community_id'],
                include: [
                  {
                    model: Community,
                    attributes: ['id', 'owner_id', 'is_private'],
                  },
                ],
              },
            ],
          });

    if (!target) {
      return res.status(404).json({ error: 'No se encontró el contenido reportado' });
    }
    const community =
      targetType === 'post' ? target.Community : target.Post?.Community;
    const targetAuthorId = target.fk_user_id;
    if (!community) {
      return res.status(404).json({ error: 'No se encontró la comunidad' });
    }
    if (Number(targetAuthorId) === Number(req.userId)) {
      return res.status(400).json({ error: 'No puedes reportar tu propio contenido' });
    }
    if (!(await getTargetAccess(community, req.userId))) {
      return res.status(403).json({ error: 'No tienes acceso para reportar en esta comunidad' });
    }

    const existingReport = await CommunityReport.findOne({
      where: {
        reporter_user_id: req.userId,
        target_type: targetType,
        target_id: targetId,
      },
    });
    if (existingReport) {
      return res.status(409).json({ error: 'Ya reportaste este contenido' });
    }

    const report = await CommunityReport.create({
      community_id: community.id,
      reporter_user_id: req.userId,
      target_type: targetType,
      target_id: targetId,
      reason,
      details: details || null,
    });
    return res.status(201).json({
      message: 'El reporte se envió a moderación',
      reportId: report.id,
    });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ error: 'Ya reportaste este contenido' });
    }
    console.error(error);
    return res.status(500).json({ error: 'No se pudo enviar el reporte' });
  }
};

export const createPostReport = (req, res) =>
  createContentReport(req, res, 'post');

export const createCommentReport = (req, res) =>
  createContentReport(req, res, 'comment');

export const reviewCommunityReport = async (req, res) => {
  const communityId = parsePositiveId(req.params.id);
  const reportId = parsePositiveId(req.params.reportId);
  const { action } = req.body;
  const reason =
    typeof req.body.reason === 'string' ? req.body.reason.trim() : null;

  if (!communityId || !reportId) {
    return res.status(400).json({ error: 'Comunidad o reporte no válido' });
  }
  if (!['remove', 'dismiss'].includes(action)) {
    return res.status(400).json({ error: 'La acción debe ser remove o dismiss' });
  }
  if (reason && reason.length > 500) {
    return res.status(400).json({ error: 'El motivo no puede superar 500 caracteres' });
  }

  try {
    const result = await sequelize.transaction(async (transaction) => {
      const community = await Community.findByPk(communityId, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!community) {
        return { status: 404, body: { error: 'Comunidad no encontrada' } };
      }
      const actorMembership = await getActiveMembership(
        communityId,
        req.userId,
        transaction,
      );
      if (!canModerateCommunity(community, req.userId, actorMembership)) {
        return {
          status: 403,
          body: { error: 'No tienes permisos para revisar reportes' },
        };
      }

      const report = await CommunityReport.findOne({
        where: {
          id: reportId,
          community_id: communityId,
          status: 'pending',
        },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!report) {
        return {
          status: 404,
          body: { error: 'El reporte ya fue revisado o no existe' },
        };
      }

      if (action === 'remove') {
        if (report.target_type === 'post') {
          const post = await Post.findOne({
            where: { id: report.target_id, fk_community_id: communityId },
            transaction,
            lock: transaction.LOCK.UPDATE,
          });
          if (post) await post.destroy({ transaction });
        } else {
          const comment = await PostComment.findOne({
            where: { id: report.target_id },
            include: [
              {
                model: Post,
                where: { fk_community_id: communityId },
                required: true,
              },
            ],
            transaction,
            lock: transaction.LOCK.UPDATE,
          });
          if (comment) {
            const post = comment.Post;
            await comment.destroy({ transaction });
            const remainingCommentCount = await PostComment.count({
              where: { fk_post_id: post.id },
              transaction,
            });
            await post.update(
              { comment_count: remainingCommentCount },
              { transaction },
            );
          }
        }
      }

      const status = action === 'remove' ? 'resolved' : 'dismissed';
      await report.update(
        {
          status,
          reviewed_by_user_id: req.userId,
          reviewed_at: new Date(),
        },
        { transaction },
      );
      await recordModerationAction(
        {
          community_id: communityId,
          actor_user_id: req.userId,
          target_type: report.target_type,
          target_id: report.target_id,
          action: action === 'remove' ? 'reported_content_removed' : 'report_dismissed',
          reason: reason || report.reason,
        },
        transaction,
      );

      return {
        status: 200,
        body: {
          message:
            action === 'remove'
              ? 'Contenido eliminado y reporte resuelto'
              : 'Reporte descartado',
          reportStatus: status,
        },
      };
    });

    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'No se pudo revisar el reporte' });
  }
};

export const getCommunityModerationHistory = async (req, res) => {
  const communityId = parsePositiveId(req.params.id);
  if (!communityId) {
    return res.status(400).json({ error: 'Comunidad no válida' });
  }

  try {
    const community = await Community.findByPk(communityId);
    if (!community) {
      return res.status(404).json({ error: 'Comunidad no encontrada' });
    }
    const actorMembership = await getActiveMembership(communityId, req.userId);
    if (!canModerateCommunity(community, req.userId, actorMembership)) {
      return res.status(403).json({ error: 'No tienes permisos para ver el historial' });
    }

    const actions = await CommunityModerationAction.findAll({
      where: { community_id: communityId },
      include: [
        { model: User, as: 'actor', attributes: ['id', 'name'] },
        { model: User, as: 'subject', attributes: ['id', 'name'] },
      ],
      order: [['createdAt', 'DESC']],
      limit: 100,
    });
    return res.status(200).json(actions);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'No se pudo cargar el historial' });
  }
};
