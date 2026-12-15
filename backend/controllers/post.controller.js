import {
  Post,
  User,
  Community,
  UserCommunity,
  PostVote,
  PostComment,
  Notification,
  sequelize,
} from '../models/index.js';
import { Op } from 'sequelize';
import slugify from 'slugify'; // Opcional: npm install slugify
import { hasCommunityAccess, isCommunityOwner } from '../utils/communityAccess.js';

const addUserVoteState = async (posts, userId) => {
  const postData = posts.map((post) => post.toJSON());
  if (postData.length === 0) return postData;

  const votes = await PostVote.findAll({
    where: {
      fk_user_id: userId,
      fk_post_id: { [Op.in]: postData.map((post) => post.id) },
    },
    attributes: ['fk_post_id', 'vote_type'],
  });
  const userVotes = new Map(
    votes.map((vote) => [vote.fk_post_id, vote.vote_type]),
  );

  return postData.map((post) => ({
    ...post,
    voteScore: post.vote_score ?? 0,
    commentCount: post.comment_count ?? 0,
    userVote: userVotes.get(post.id) ?? null,
  }));
};

const findAccessiblePost = async (
  postId,
  userId,
  transaction,
  requireActiveMembership = false,
) => {
  const post = await Post.findByPk(postId, {
    include: [
      {
        model: Community,
        attributes: ['id', 'is_private', 'owner_id', 'slug'],
      },
    ],
    transaction,
  });

  if (!post) return { post: null, forbidden: false };

  if (post.Community.is_private || requireActiveMembership) {
    const membership = await UserCommunity.findOne({
      where: {
        user_id: userId,
        community_id: post.Community.id,
        status: 'active',
      },
      attributes: ['id', 'status'],
      transaction,
    });

    if (
      (post.Community.is_private || requireActiveMembership) &&
      !hasCommunityAccess(post.Community, userId, membership?.status)
    ) {
      return { post, forbidden: true };
    }
  }

  return { post, forbidden: false };
};

// 1. Obtener el FEED PERSONALIZADO (Comunidades seguidas)
export const getFeedPosts = async (req, res) => {
  const userId = req.userId; // Viene del middleware de auth

  try {
    const sort = req.query.sort === 'popular' ? 'popular' : 'recent';
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 50);
    const offset = Math.max(Number(req.query.offset) || 0, 0);

    // Buscar IDs de comunidades donde el usuario es miembro activo
    const userCommunities = await UserCommunity.findAll({
      where: { user_id: userId, status: 'active' },
      attributes: ['community_id'],
    });

    const ownedCommunities = await Community.findAll({
      where: { owner_id: userId },
      attributes: ['id'],
    });
    const communityIds = [
      ...new Set([
        ...userCommunities.map((uc) => uc.community_id),
        ...ownedCommunities.map((community) => community.id),
      ]),
    ];

    const posts = await Post.findAll({
      where: { fk_community_id: { [Op.in]: communityIds } },
      include: [
        { model: User, attributes: ['id', 'name'] },
        { model: Community, attributes: ['id', 'name', 'slug'] },
      ],
      order:
        sort === 'popular'
          ? [
              ['vote_score', 'DESC'],
              ['createdAt', 'DESC'],
            ]
          : [['createdAt', 'DESC']],
      limit,
      offset,
    });

    res.status(200).json(await addUserVoteState(posts, userId));
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Error al obtener el feed', error: error.message });
  }
};

export const getCommunityPosts = async (req, res) => {
  try {
    const sort = req.query.sort === 'popular' ? 'popular' : 'recent';
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 50);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const community = await Community.findOne({
      where: { slug: req.params.slug },
      attributes: ['id', 'is_private', 'owner_id'],
    });

    if (!community) {
      return res.status(404).json({ message: 'Comunidad no encontrada' });
    }

    if (community.is_private) {
      const membership = await UserCommunity.findOne({
        where: {
          user_id: req.userId,
          community_id: community.id,
          status: 'active',
        },
        attributes: ['id', 'status'],
      });

      if (!hasCommunityAccess(community, req.userId, membership?.status)) {
        return res
          .status(403)
          .json({ message: 'Acceso denegado a comunidad privada' });
      }
    }

    const posts = await Post.findAll({
      where: { fk_community_id: community.id },
      include: [
        { model: User, attributes: ['id', 'name'] },
        { model: Community, attributes: ['id', 'name', 'slug'] },
      ],
      order:
        sort === 'popular'
          ? [
              ['vote_score', 'DESC'],
              ['createdAt', 'DESC'],
            ]
          : [['createdAt', 'DESC']],
      limit,
      offset,
    });

    res.status(200).json(await addUserVoteState(posts, req.userId));
  } catch (error) {
    res.status(500).json({
      message: 'Error al obtener las publicaciones de la comunidad',
      error: error.message,
    });
  }
};

export const togglePostUpvote = async (req, res) => {
  const postId = Number(req.params.id);
  const userId = req.userId;

  if (!Number.isInteger(postId) || postId < 1) {
    return res.status(400).json({ message: 'ID de publicación inválido' });
  }

  try {
    const result = await sequelize.transaction(async (transaction) => {
      const { post, forbidden } = await findAccessiblePost(
        postId,
        userId,
        transaction,
        true,
      );

      if (!post) return { notFound: true };
      if (forbidden) return { forbidden: true };

      await post.reload({
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      const currentScore = post.vote_score ?? 0;
      const existingVote = await PostVote.findOne({
        where: { fk_post_id: postId, fk_user_id: userId },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (existingVote?.vote_type === 'up') {
        await existingVote.destroy({ transaction });
        const voteScore = currentScore - 1;
        await post.update({ vote_score: voteScore }, { transaction });
        return { voteScore, userVote: null };
      }

      if (existingVote) {
        await existingVote.update({ vote_type: 'up' }, { transaction });
        const voteScore = currentScore + 2;
        await post.update({ vote_score: voteScore }, { transaction });
        return { voteScore, userVote: 'up' };
      }

      await PostVote.create(
        { fk_post_id: postId, fk_user_id: userId, vote_type: 'up' },
        { transaction },
      );
      const voteScore = currentScore + 1;
      await post.update({ vote_score: voteScore }, { transaction });
      return { voteScore, userVote: 'up' };
    });

    if (result.notFound) {
      return res.status(404).json({ message: 'Publicación no encontrada' });
    }
    if (result.forbidden) {
      return res
        .status(403)
        .json({ message: 'No tienes acceso a esta publicación' });
    }

    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({
      message: 'Error al registrar el voto positivo',
      error: error.message,
    });
  }
};

export const getPostComments = async (req, res) => {
  const postId = Number(req.params.id);

  if (!Number.isInteger(postId) || postId < 1) {
    return res.status(400).json({ message: 'ID de publicación inválido' });
  }

  try {
    const { post, forbidden } = await findAccessiblePost(postId, req.userId);
    if (!post) {
      return res.status(404).json({ message: 'Publicación no encontrada' });
    }
    if (forbidden) {
      return res
        .status(403)
        .json({ message: 'No tienes acceso a esta publicación' });
    }

    const comments = await PostComment.findAll({
      where: { fk_post_id: postId },
      include: [{ model: User, attributes: ['id', 'name'] }],
      order: [['createdAt', 'ASC']],
    });

    return res.status(200).json(comments);
  } catch (error) {
    return res.status(500).json({
      message: 'Error al cargar los comentarios',
      error: error.message,
    });
  }
};

export const createPostComment = async (req, res) => {
  const postId = Number(req.params.id);
  const body = typeof req.body.body === 'string' ? req.body.body.trim() : '';
  const parentCommentId =
    req.body.parentCommentId == null ? null : Number(req.body.parentCommentId);

  if (!Number.isInteger(postId) || postId < 1) {
    return res.status(400).json({ message: 'ID de publicación inválido' });
  }
  if (
    parentCommentId !== null &&
    (!Number.isInteger(parentCommentId) || parentCommentId < 1)
  ) {
    return res.status(400).json({ message: 'ID de comentario padre inválido' });
  }
  if (!body || body.length > 2000) {
    return res.status(400).json({
      message: 'El comentario debe tener entre 1 y 2000 caracteres',
    });
  }

  try {
    const comment = await sequelize.transaction(async (transaction) => {
      const { post, forbidden } = await findAccessiblePost(
        postId,
        req.userId,
        transaction,
        true,
      );
      if (!post) return { notFound: true };
      if (forbidden) return { forbidden: true };

      if (parentCommentId !== null) {
        const parentComment = await PostComment.findOne({
          where: { id: parentCommentId, fk_post_id: postId },
          attributes: ['id'],
          transaction,
          lock: transaction.LOCK.UPDATE,
        });

        if (!parentComment) return { invalidParent: true };
      }

      const createdComment = await PostComment.create(
        {
          fk_post_id: postId,
          fk_user_id: req.userId,
          parent_comment_id: parentCommentId,
          body,
        },
        { transaction },
      );
      await post.increment('comment_count', { by: 1, transaction });
      if (Number(post.fk_user_id) !== Number(req.userId)) {
        const actor = await User.findByPk(req.userId, {
          attributes: ['name'],
          transaction,
        });
        await Notification.create(
          {
            user_id: post.fk_user_id,
            actor_user_id: req.userId,
            type: 'post_commented',
            message: `${actor?.name ?? 'Alguien'} comentó en tu publicación "${post.title}".`,
            link: `/user/community/${encodeURIComponent(post.Community.slug)}/post/${post.id}`,
          },
          { transaction },
        );
      }
      return createdComment;
    });

    if (comment.notFound) {
      return res.status(404).json({ message: 'Publicación no encontrada' });
    }
    if (comment.forbidden) {
      return res
        .status(403)
        .json({ message: 'No tienes acceso a esta publicación' });
    }
    if (comment.invalidParent) {
      return res.status(400).json({
        message:
          'El comentario al que respondes no pertenece a esta publicación',
      });
    }

    const commentWithAuthor = await PostComment.findByPk(comment.id, {
      include: [{ model: User, attributes: ['id', 'name'] }],
    });
    return res.status(201).json(commentWithAuthor);
  } catch (error) {
    return res.status(500).json({
      message: 'Error al crear el comentario',
      error: error.message,
    });
  }
};

export const updatePostComment = async (req, res) => {
  const commentId = Number(req.params.commentId);
  const body =
    typeof req.body.body === 'string' ? req.body.body.trim() : '';

  if (!Number.isInteger(commentId) || commentId < 1) {
    return res.status(400).json({ message: 'ID de comentario inválido' });
  }
  if (!body || body.length > 2000) {
    return res.status(400).json({
      message: 'El comentario debe tener entre 1 y 2000 caracteres',
    });
  }

  try {
    const comment = await PostComment.findByPk(commentId, {
      include: [{ model: Post, attributes: ['id'] }],
    });
    if (!comment) {
      return res.status(404).json({ message: 'Comentario no encontrado' });
    }
    if (Number(comment.fk_user_id) !== Number(req.userId)) {
      return res
        .status(403)
        .json({ message: 'No tienes permiso para editar este comentario' });
    }

    await comment.update({ body });
    return res.status(200).json(await PostComment.findByPk(comment.id, {
      include: [{ model: User, attributes: ['id', 'name'] }],
    }));
  } catch (error) {
    return res.status(500).json({
      message: 'Error al actualizar el comentario',
      error: error.message,
    });
  }
};

export const deletePostComment = async (req, res) => {
  const commentId = Number(req.params.commentId);
  if (!Number.isInteger(commentId) || commentId < 1) {
    return res.status(400).json({ message: 'ID de comentario inválido' });
  }

  try {
    await sequelize.transaction(async (transaction) => {
      const comment = await PostComment.findByPk(commentId, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!comment) return { notFound: true };
      if (Number(comment.fk_user_id) !== Number(req.userId)) {
        return { forbidden: true };
      }

      const allComments = await PostComment.findAll({
        where: { fk_post_id: comment.fk_post_id },
        attributes: ['id', 'parent_comment_id'],
        transaction,
        lock: transaction.LOCK.SHARE,
      });
      const idsToDelete = new Set([commentId]);
      let changed = true;
      while (changed) {
        changed = false;
        for (const candidate of allComments) {
          if (
            candidate.parent_comment_id != null &&
            idsToDelete.has(candidate.parent_comment_id) &&
            !idsToDelete.has(candidate.id)
          ) {
            idsToDelete.add(candidate.id);
            changed = true;
          }
        }
      }

      await PostComment.destroy({
        where: { id: { [Op.in]: [...idsToDelete] } },
        transaction,
      });
      const post = await Post.findByPk(comment.fk_post_id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (post) {
        const nextCount = Math.max(
          0,
          (post.comment_count ?? 0) - idsToDelete.size,
        );
        await post.update({ comment_count: nextCount }, { transaction });
      }
      return { deleted: true };
    }).then((result) => {
      if (result?.notFound) {
        return res.status(404).json({ message: 'Comentario no encontrado' });
      }
      if (result?.forbidden) {
        return res
          .status(403)
          .json({ message: 'No tienes permiso para eliminar este comentario' });
      }
      return res.status(200).json({ message: 'Comentario eliminado' });
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Error al eliminar el comentario',
      error: error.message,
    });
  }
};

// 2. Obtener todos los posts (Global)
export const getAllPosts = async (req, res) => {
  try {
    const posts = await Post.findAll({
      include: [
        { model: User, attributes: ['id', 'name'] },
        {
          model: Community,
          attributes: ['name', 'slug'],
          where: { is_private: false },
          required: true,
        },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener las publicaciones', error });
  }
};

// 3. Obtener un post específico dentro de una comunidad
export const getCommunityPostById = async (req, res) => {
  const postId = Number(req.params.postId);
  if (!Number.isInteger(postId) || postId <= 0) {
    return res.status(400).json({ message: 'ID de publicación inválido' });
  }

  try {
    const community = await Community.findOne({
      where: { slug: req.params.slug },
      attributes: ['id', 'is_private', 'owner_id'],
    });

    if (!community) {
      return res.status(404).json({ message: 'Comunidad no encontrada' });
    }

    if (community.is_private) {
      const membership = await UserCommunity.findOne({
        where: {
          user_id: req.userId,
          community_id: community.id,
          status: 'active',
        },
        attributes: ['id', 'status'],
      });

      if (!hasCommunityAccess(community, req.userId, membership?.status)) {
        return res
          .status(403)
          .json({ message: 'Acceso denegado a comunidad privada' });
      }
    }

    const post = await Post.findOne({
      where: { id: postId, fk_community_id: community.id },
      include: [
        { model: User, attributes: ['id', 'name'] },
        { model: Community, attributes: ['id', 'name', 'slug'] },
      ],
    });

    if (!post) {
      return res.status(404).json({ message: 'Publicación no encontrada' });
    }

    const [postWithUserVote] = await addUserVoteState([post], req.userId);
    return res.status(200).json(postWithUserVote);
  } catch (error) {
    return res.status(500).json({
      message: 'Error al buscar la publicación',
      error: error.message,
    });
  }
};

// 4. Crear un nuevo post
export const createPost = async (req, res) => {
  const { title, body, post_type, url, fk_community_id } = req.body;
  const userId = req.userId;
  const normalizedTitle = typeof title === 'string' ? title.trim() : '';
  const normalizedBody =
    body === undefined || body === null
      ? ''
      : typeof body === 'string'
        ? body
        : null;
  const communityId = Number(fk_community_id);
  const postType = typeof post_type === 'string' ? post_type : 'text';

  if (
    !normalizedTitle ||
    normalizedTitle.length > 300 ||
    !Number.isInteger(communityId) ||
    communityId < 1
  ) {
    return res.status(400).json({
      message:
        'El título y la comunidad son obligatorios; el título no puede superar 300 caracteres',
    });
  }
  if (normalizedBody === null || normalizedBody.length > 10000) {
    return res.status(400).json({
      message: 'El contenido debe ser texto de hasta 10000 caracteres',
    });
  }
  if (!['text', 'link', 'image', 'video'].includes(postType)) {
    return res.status(400).json({ message: 'Tipo de publicación inválido' });
  }
  if (postType === 'image' || postType === 'video') {
    return res.status(400).json({
      message: 'Las publicaciones con imagen o video aún no están disponibles',
    });
  }
  if (postType === 'link') {
    if (typeof url !== 'string') {
      return res.status(400).json({ message: 'La URL del enlace es obligatoria' });
    }
    try {
      const parsedUrl = new URL(url);
      if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
        throw new Error('invalid protocol');
      }
    } catch {
      return res.status(400).json({ message: 'La URL del enlace no es válida' });
    }
  }

  try {
    const community = await Community.findByPk(communityId, {
      attributes: ['id', 'owner_id'],
    });
    if (!community) {
      return res.status(404).json({ error: 'Comunidad no encontrada' });
    }

    const membership = isCommunityOwner(community, userId)
      ? null
      : await UserCommunity.findOne({
          where: {
            user_id: userId,
            community_id: communityId,
            status: 'active',
          },
        });

    if (!isCommunityOwner(community, userId) && !membership) {
      return res
        .status(403)
        .json({ error: 'Debes seguir la comunidad para publicar' });
    }

    // Generar slug básico si no usas Hooks en el modelo
    const generatedSlug = `${slugify(normalizedTitle, { lower: true })}-${Date.now()}`;

    const result = await Post.create({
      fk_user_id: userId,
      fk_community_id: communityId,
      title: normalizedTitle,
      body: normalizedBody,
      slug: generatedSlug,
      post_type: postType,
      url: postType === 'link' ? url.trim() : null,
    });

    res.status(201).json({ message: 'Publicación creada', post: result });
  } catch (error) {
    res
      .status(500)
      .json({ error: 'Error al crear la publicación', message: error.message });
  }
};

// 5. Actualizar un post
export const updatePost = async (req, res) => {
  const postId = Number(req.params.id);
  const { title, body } = req.body;

  if (!Number.isInteger(postId) || postId < 1) {
    return res.status(400).json({ message: 'ID de publicación inválido' });
  }
  if (
    title !== undefined &&
    (typeof title !== 'string' || !title.trim() || title.trim().length > 300)
  ) {
    return res.status(400).json({
      message: 'El título debe tener entre 1 y 300 caracteres',
    });
  }
  if (body !== undefined && body !== null && typeof body !== 'string') {
    return res.status(400).json({ message: 'El contenido debe ser texto' });
  }
  if (body !== undefined && body !== null && body.length > 10000) {
    return res.status(400).json({
      message: 'El contenido no puede superar 10000 caracteres',
    });
  }
  if (title === undefined && body === undefined) {
    return res.status(400).json({ message: 'No hay cambios para guardar' });
  }

  try {
    const post = await Post.findByPk(postId);
    if (!post) {
      return res.status(404).json({ message: 'Publicación no encontrada' });
    }

    // Verificar que el usuario sea el dueño
    if (Number(post.fk_user_id) !== Number(req.userId)) {
      return res
        .status(403)
        .json({ message: 'No tienes permiso para editar esto' });
    }

    if (title !== undefined) post.title = title.trim();
    if (body !== undefined) post.body = body;

    await post.save();
    res.status(200).json(post);
  } catch (error) {
    res.status(500).json({
      message: 'Error al actualizar la publicación',
      error: error.message,
    });
  }
};

// 6. Eliminar un post
export const deletePost = async (req, res) => {
  const postId = Number(req.params.id);

  if (!Number.isInteger(postId) || postId < 1) {
    return res.status(400).json({ message: 'ID de publicación inválido' });
  }

  try {
    const post = await Post.findByPk(postId);
    if (!post) {
      return res.status(404).json({ message: 'Publicación no encontrada' });
    }

    if (Number(post.fk_user_id) !== Number(req.userId)) {
      return res
        .status(403)
        .json({ message: 'No tienes permiso para eliminar esto' });
    }

    // Borrado lógico (paranoid: true en el modelo hará el resto)
    await post.destroy();
    res.status(200).json({ message: 'Publicación eliminada correctamente' });
  } catch (error) {
    res.status(500).json({
      message: 'Error al eliminar la publicación',
      error: error.message,
    });
  }
};
