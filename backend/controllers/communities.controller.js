import { Op, col, fn, where } from 'sequelize';
import slugify from 'slugify';
import {
  Community,
  sequelize,
  UserCommunity,
  User,
  Notification,
} from '../models/index.js';
import { serializeCommunityMember } from '../utils/communityMembers.js';
import { hasCommunityAccess, isCommunityOwner } from '../utils/communityAccess.js';

const normalizeCommunityName = (name) =>
  typeof name === 'string' ? name.trim() : '';

const isDuplicateCommunityName = async (name, excludedId) => {
  const conditions = [
    where(fn('LOWER', fn('TRIM', col('name'))), name.toLowerCase()),
  ];
  if (excludedId !== undefined) {
    conditions.push({ id: { [Op.ne]: excludedId } });
  }
  return Community.findOne({ where: { [Op.and]: conditions } });
};

const isUniqueConstraintError = (error) =>
  error.name === 'SequelizeUniqueConstraintError';

const createCommunitySlug = async (name) => {
  const baseSlug = slugify(name, { lower: true, strict: true }) || 'comunidad';
  let slug = baseSlug;
  let suffix = 2;
  while (await Community.findOne({ where: { slug } })) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }
  return slug;
};

export const getAllCommunities = async (req, response) => {
  try {
    const communities = await Community.findAll();
    response.status(200).json(communities);
  } catch (error) {
    response.status(500).json(
      {
        message: 'Error al obtener las comunidades',
      },
      error,
    );
  }
};

export const getCommunitiesByUser = async (req, response) => {
  const userId = req.userId;

  try {
    const [memberships, ownedCommunities] = await Promise.all([
      UserCommunity.findAll({
        where: { user_id: userId, status: 'active' },
        include: [Community],
      }),
      Community.findAll({ where: { owner_id: userId } }),
    ]);
    const membershipsByCommunity = new Map(
      memberships.map((membership) => [membership.community_id, membership]),
    );
    for (const community of ownedCommunities) {
      if (!membershipsByCommunity.has(community.id)) {
        membershipsByCommunity.set(community.id, {
          community_id: community.id,
          user_id: userId,
          role: 'admin',
          status: 'active',
          Community: community,
        });
      }
    }

    response.status(200).json([...membershipsByCommunity.values()]);
  } catch (error) {
    console.error(error);
    response.status(500).json({ error: 'Error al obtener las comunidades' });
  }
};

export const getCommunityMembershipsByUser = async (req, response) => {
  try {
    const [memberships, ownedCommunities] = await Promise.all([
      UserCommunity.findAll({
        where: { user_id: req.userId },
        attributes: ['community_id', 'status'],
      }),
      Community.findAll({
        where: { owner_id: req.userId },
        attributes: ['id'],
      }),
    ]);
    const statusByCommunity = new Map(
      memberships.map(({ community_id, status }) => [community_id, status]),
    );
    for (const community of ownedCommunities) {
      statusByCommunity.set(community.id, 'active');
    }

    response.status(200).json(
      [...statusByCommunity].map(([community_id, status]) => ({
        community_id,
        status,
      })),
    );
  } catch (error) {
    console.error(error);
    response
      .status(500)
      .json({ error: 'Error al obtener tus membresías de comunidades' });
  }
};

export const createCommunity = async (req, response) => {
  const { slug, description, image_url, is_private, topics } = req.body;
  const name = normalizeCommunityName(req.body.name);
  const owner_id = req.userId;

  try {
    if (!name) {
      return response.status(400).json({ error: 'El nombre es obligatorio' });
    }
    if (await isDuplicateCommunityName(name)) {
      return response
        .status(409)
        .json({ error: 'Ya existe una comunidad con ese nombre' });
    }
    if (
      topics !== undefined &&
      (!Array.isArray(topics) || topics.some((topic) => typeof topic !== 'string'))
    ) {
      return response
        .status(400)
        .json({ error: 'Los temas deben ser una lista de texto' });
    }

    const newCommunity = await Community.create({
      name,
      slug:
        typeof slug === 'string' && slug.trim()
          ? slug.trim()
          : await createCommunitySlug(name),
      description,
      image_url,
      owner_id,
      is_private: is_private || false,
      topics: Array.isArray(topics) ? topics : [],
    });

    // Asignar al creador como admin
    await UserCommunity.create({
      user_id: owner_id,
      community_id: newCommunity.id,
      role: 'admin',
      status: 'active',
    });

    response.status(201).json(newCommunity);
  } catch (error) {
    console.error(error);
    if (isUniqueConstraintError(error)) {
      return response
        .status(409)
        .json({ error: 'Ya existe una comunidad con ese nombre o URL' });
    }
    response.status(500).json({ error: 'Error al crear la comunidad' });
  }
};

export const getCommunityById = async (req, response) => {
  const { id } = req.params;
  const userId = req.userId;

  try {
    const community = await Community.findByPk(id, {
      include: [
        {
          model: UserCommunity,
          include: [User],
        },
      ],
    });

    if (!community) {
      return response.status(404).json({ error: 'Comunidad no encontrada' });
    }

    // Si es privada y el usuario no es miembro, no mostrar detalles
    if (community.is_private) {
      const membership = await UserCommunity.findOne({
        where: { user_id: userId, community_id: id },
        attributes: ['status', 'role'],
      });
      if (!hasCommunityAccess(community, userId, membership?.status)) {
        return response
          .status(403)
          .json({ error: 'Acceso denegado a comunidad privada' });
      }
    }

    response.status(200).json(community);
  } catch (error) {
    console.error(error);
    response.status(500).json({ error: 'Error al obtener la comunidad' });
  }
};

export const updateCommunity = async (req, response) => {
  const { id } = req.params;
  const { slug, description, image_url, is_private, topics } = req.body;
  const userId = req.userId;

  try {
    const community = await Community.findByPk(id);
    if (!community) {
      return response.status(404).json({ error: 'Comunidad no encontrada' });
    }

    // Verificar permisos: owner o admin
    const membership = await UserCommunity.findOne({
      where: { user_id: userId, community_id: id, status: 'active' },
      attributes: ['status', 'role'],
    });
    if (
      !isCommunityOwner(community, userId) &&
      (!membership || membership.role !== 'admin')
    ) {
      return response
        .status(403)
        .json({ error: 'No tienes permisos para editar esta comunidad' });
    }

    const updates = {};
    if (req.body.name !== undefined) {
      const name = normalizeCommunityName(req.body.name);
      if (!name) {
        return response.status(400).json({ error: 'El nombre es obligatorio' });
      }
      if (await isDuplicateCommunityName(name, community.id)) {
        return response
          .status(409)
          .json({ error: 'Ya existe una comunidad con ese nombre' });
      }
      updates.name = name;
    }
    if (slug !== undefined) updates.slug = slug;
    if (description !== undefined) updates.description = description;
    if (image_url !== undefined) updates.image_url = image_url;
    if (is_private !== undefined) updates.is_private = is_private;
    if (topics !== undefined) {
      if (
        !Array.isArray(topics) ||
        topics.some((topic) => typeof topic !== 'string')
      ) {
        return response
          .status(400)
          .json({ error: 'Los temas deben ser una lista de texto' });
      }
      updates.topics = topics;
    }

    await community.update(updates);

    response.status(200).json(community);
  } catch (error) {
    console.error(error);
    if (isUniqueConstraintError(error)) {
      return response
        .status(409)
        .json({ error: 'Ya existe una comunidad con ese nombre o URL' });
    }
    response.status(500).json({ error: 'Error al actualizar la comunidad' });
  }
};

export const deleteCommunity = async (req, response) => {
  const { id } = req.params;
  const userId = req.userId;

  try {
    const community = await Community.findByPk(id);
    if (!community) {
      return response.status(404).json({ error: 'Comunidad no encontrada' });
    }

    // Solo owner puede eliminar
    if (!isCommunityOwner(community, userId)) {
      return response
        .status(403)
        .json({ error: 'Solo el propietario puede eliminar la comunidad' });
    }

    await community.destroy();
    response.status(200).json({ message: 'Comunidad eliminada' });
  } catch (error) {
    console.error(error);
    response.status(500).json({ error: 'Error al eliminar la comunidad' });
  }
};

export const transferCommunityOwnership = async (req, response) => {
  const { id } = req.params;
  const newOwnerId = Number(req.body.newOwnerId);
  const userId = req.userId;

  if (!Number.isInteger(newOwnerId) || newOwnerId <= 0) {
    return response.status(400).json({ error: 'El nuevo propietario no es válido' });
  }

  try {
    let result;
    await sequelize.transaction(async (transaction) => {
      const community = await Community.findByPk(id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!community) {
        result = {
          status: 404,
          body: { error: 'Comunidad no encontrada' },
        };
        return;
      }

      if (!isCommunityOwner(community, userId)) {
        result = {
          status: 403,
          body: { error: 'Solo el propietario puede transferir la comunidad' },
        };
        return;
      }

      if (newOwnerId === Number(userId)) {
        result = {
          status: 400,
          body: { error: 'La persona seleccionada ya es propietaria' },
        };
        return;
      }

      const newOwnerMembership = await UserCommunity.findOne({
        where: {
          user_id: newOwnerId,
          community_id: community.id,
          status: 'active',
        },
        transaction,
      });

      if (!newOwnerMembership) {
        result = {
          status: 400,
          body: { error: 'El nuevo propietario debe ser miembro activo' },
        };
        return;
      }

      const currentOwnerMembership = await UserCommunity.findOne({
        where: { user_id: userId, community_id: community.id },
        transaction,
      });

      await community.update({ owner_id: newOwnerId }, { transaction });
      await newOwnerMembership.update({ role: 'admin' }, { transaction });
      if (currentOwnerMembership) {
        await currentOwnerMembership.update(
          { role: 'moderator', status: 'active' },
          { transaction },
        );
      } else {
        await UserCommunity.create(
          {
            user_id: userId,
            community_id: community.id,
            role: 'moderator',
            status: 'active',
          },
          { transaction },
        );
      }

      result = {
        status: 200,
        body: {
          message: 'Propiedad de la comunidad transferida',
          owner_id: newOwnerId,
        },
      };
    });

    return response.status(result.status).json(result.body);
  } catch (error) {
    console.error(error);
    return response
      .status(500)
      .json({ error: 'Error al transferir la propiedad de la comunidad' });
  }
};

export const joinCommunity = async (req, response) => {
  const { id } = req.params;
  const userId = req.userId;

  try {
    const community = await Community.findByPk(id);
    if (!community) {
      return response.status(404).json({ error: 'Comunidad no encontrada' });
    }
    if (isCommunityOwner(community, userId)) {
      return response.status(200).json({
        message: 'Eres propietario de esta comunidad',
        status: 'active',
      });
    }

    // Verificar si ya es miembro
    const existingMembership = await UserCommunity.findOne({
      where: { user_id: userId, community_id: id },
    });
    if (existingMembership) {
      if (existingMembership.status === 'banned') {
        return response
          .status(403)
          .json({ error: 'No puedes unirte a esta comunidad' });
      }

      if (existingMembership.status === 'active') {
        return response
          .status(409)
          .json({ error: 'Ya sigues esta comunidad' });
      }

      if (existingMembership.status === 'pending') {
        return response.status(200).json({
          message: 'Tu solicitud está pendiente de aprobación',
          status: 'pending',
        });
      }
    }

    const status = community.is_private ? 'pending' : 'active';

    if (existingMembership) {
      await existingMembership.update({ status });
    } else {
      await UserCommunity.create({
        user_id: userId,
        community_id: id,
        role: 'member',
        status,
      });
    }

    response.status(201).json({
      message: community.is_private ? 'Solicitud enviada' : 'Te has unido a la comunidad',
      status,
    });
  } catch (error) {
    console.error(error);
    response.status(500).json({ error: 'Error al unirse a la comunidad' });
  }
};

export const leaveCommunity = async (req, response) => {
  const { id } = req.params;
  const userId = req.userId;

  try {
    const community = await Community.findByPk(id);
    if (!community) {
      return response.status(404).json({ error: 'Comunidad no encontrada' });
    }
    if (isCommunityOwner(community, userId)) {
      return response.status(409).json({
        error:
          'No puedes dejar una comunidad que eres propietario. Transfiere la propiedad o elimina la comunidad.',
      });
    }

    const membership = await UserCommunity.findOne({
      where: { user_id: userId, community_id: id },
    });
    if (!membership) {
      return response
        .status(404)
        .json({ error: 'No eres miembro de esta comunidad' });
    }

    await membership.destroy();
    response.status(200).json({ message: 'Has salido de la comunidad' });
  } catch (error) {
    console.error(error);
    response.status(500).json({ error: 'Error al salir de la comunidad' });
  }
};

export const getCommunityBySlug = async (req, response) => {
  const { slug } = req.params;
  const userId = req.userId;

  try {
    const community = await Community.findOne({ where: { slug } });

    if (!community) {
      return response.status(404).json({ error: 'Comunidad no encontrada' });
    }

    const membership = await UserCommunity.findOne({
      where: { user_id: userId, community_id: community.id },
      attributes: ['status', 'role'],
    });

    if (community.is_private) {
      if (!hasCommunityAccess(community, userId, membership?.status)) {
        return response
          .status(403)
          .json({ error: 'Acceso denegado a comunidad privada' });
      }
    }

    const memberCount = await UserCommunity.count({
      where: { community_id: community.id, status: 'active' },
    });
    const ownerHasActiveMembership = await UserCommunity.findOne({
      where: {
        user_id: community.owner_id,
        community_id: community.id,
        status: 'active',
      },
      attributes: ['id'],
    });

    response.status(200).json({
      ...community.toJSON(),
      memberCount: memberCount + (ownerHasActiveMembership ? 0 : 1),
      membershipStatus: isCommunityOwner(community, userId)
        ? 'active'
        : (membership?.status ?? null),
      membershipRole: isCommunityOwner(community, userId)
        ? 'owner'
        : membership?.status === 'active'
          ? membership.role
          : null,
    });
  } catch (error) {
    console.error(error);
    response.status(500).json({ error: 'Error al obtener la comunidad' });
  }
};

export const getCommunityMembers = async (req, response) => {
  const { id } = req.params;
  const userId = req.userId;

  try {
    const community = await Community.findByPk(id);
    if (!community) {
      return response.status(404).json({ error: 'Comunidad no encontrada' });
    }

    const membership = await UserCommunity.findOne({
      where: {
        user_id: userId,
        community_id: id,
        status: 'active',
      },
      attributes: ['id', 'status'],
    });

    // Si es privada, verificar membresía
    if (community.is_private) {
      if (!hasCommunityAccess(community, userId, membership?.status)) {
        return response.status(403).json({ error: 'Acceso denegado' });
      }
    }

    const members = await UserCommunity.findAll({
      where: { community_id: id, status: 'active' },
      include: [{ model: User, attributes: ['id', 'name'] }],
    });

    const serializedMembers = members.map(serializeCommunityMember);
    if (
      !serializedMembers.some(
        (member) => Number(member.user_id) === Number(community.owner_id),
      )
    ) {
      const owner = await User.findByPk(community.owner_id, {
        attributes: ['id', 'name'],
      });
      if (owner) {
        serializedMembers.push({
          user_id: owner.id,
          community_id: community.id,
          role: 'admin',
          status: 'active',
          joined_at: community.createdAt,
          User: owner,
        });
      }
    }

    response.status(200).json(serializedMembers);
  } catch (error) {
    console.error(error);
    response.status(500).json({ error: 'Error al obtener los miembros' });
  }
};

export const getCommunityJoinRequests = async (req, response) => {
  const { id } = req.params;

  try {
    const community = await Community.findByPk(id);
    if (!community) {
      return response.status(404).json({ error: 'Comunidad no encontrada' });
    }
    if (!isCommunityOwner(community, req.userId)) {
      return response
        .status(403)
        .json({ error: 'Solo el propietario puede revisar solicitudes' });
    }

    const requests = await UserCommunity.findAll({
      where: { community_id: id, status: 'pending' },
      attributes: [
        'id',
        'user_id',
        'community_id',
        'role',
        'status',
        'joined_at',
      ],
      include: [{ model: User, attributes: ['id', 'name'] }],
      order: [['joined_at', 'ASC']],
    });

    return response.status(200).json(requests.map(serializeCommunityMember));
  } catch (error) {
    console.error(error);
    return response
      .status(500)
      .json({ error: 'Error al obtener las solicitudes de ingreso' });
  }
};

export const reviewCommunityJoinRequest = async (req, response) => {
  const communityId = Number(req.params.id);
  const userId = Number(req.params.userId);
  const { action } = req.body;

  if (!Number.isInteger(communityId) || communityId <= 0) {
    return response.status(400).json({ error: 'Comunidad no válida' });
  }
  if (!Number.isInteger(userId) || userId <= 0) {
    return response.status(400).json({ error: 'Usuario no válido' });
  }
  if (action !== 'approve' && action !== 'reject') {
    return response
      .status(400)
      .json({ error: 'La acción debe ser approve o reject' });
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
      if (!isCommunityOwner(community, req.userId)) {
        return {
          status: 403,
          body: { error: 'Solo el propietario puede revisar solicitudes' },
        };
      }

      const membership = await UserCommunity.findOne({
        where: {
          user_id: userId,
          community_id: communityId,
          status: 'pending',
        },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!membership) {
        return {
          status: 404,
          body: { error: 'La solicitud ya no está pendiente' },
        };
      }

      if (action === 'approve') {
        await membership.update(
          { status: 'active', joined_at: new Date() },
          { transaction },
        );
        await Notification.create(
          {
            user_id: userId,
            actor_user_id: req.userId,
            type: 'community_request_approved',
            message: `Tu solicitud para unirte a ${community.name} fue aprobada.`,
            link: `/user/community/${encodeURIComponent(community.slug)}`,
          },
          { transaction },
        );
        return {
          status: 200,
          body: { message: 'Solicitud aprobada', status: 'active' },
        };
      }

      await membership.destroy({ transaction });
      await Notification.create(
        {
          user_id: userId,
          actor_user_id: req.userId,
          type: 'community_request_rejected',
          message: `Tu solicitud para unirte a ${community.name} fue rechazada.`,
        },
        { transaction },
      );
      return {
        status: 200,
        body: { message: 'Solicitud rechazada', status: 'rejected' },
      };
    });

    return response.status(result.status).json(result.body);
  } catch (error) {
    console.error(error);
    return response
      .status(500)
      .json({ error: 'Error al revisar la solicitud de ingreso' });
  }
};
