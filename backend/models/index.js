// models/index.js
import sequelize from '../config/database.js';

import User from './User.js';
import Post from './communityModels/Post.js';
import Transaction from './walletModels/Transaction.js';
import PostVote from './communityModels/PostVote.js';
import PostComment from './communityModels/PostComment.js';
import Community from './communityModels/Community.js';
import Course from './coursesModels/Course.js';
import Category from './walletModels/Category.js';
import UserCommunity from './communityModels/UserCommunity.js';
import Goal from './walletModels/Goal.js';
import GoalContribution from './walletModels/GoalContribution.js';
import Notification from './Notification.js';
import CommunityReport from './communityModels/CommunityReport.js';
import CommunityModerationAction from './communityModels/CommunityModerationAction.js';
import EconomicCalendar from './communityModels/EconomicCalendar.js';

/**
 * RELACIONES DE USUARIO
 */

// Usuario - Transacciones (1:N)
User.hasMany(Transaction, { foreignKey: 'fk_user_id', onDelete: 'CASCADE' });
Transaction.belongsTo(User, { foreignKey: 'fk_user_id' });

// Usuario - Posts (1:N)
User.hasMany(Post, { foreignKey: 'fk_user_id', onDelete: 'CASCADE' });
Post.belongsTo(User, { foreignKey: 'fk_user_id' });

// Usuario - PostVotes (1:N)
User.hasMany(PostVote, { foreignKey: 'fk_user_id', onDelete: 'CASCADE' });
PostVote.belongsTo(User, { foreignKey: 'fk_user_id' });

// Usuario - Categorías (1:N) - Para categorías personalizadas de finanzas
User.hasMany(Category, { foreignKey: 'fk_user_id', onDelete: 'CASCADE' });
Category.belongsTo(User, { foreignKey: 'fk_user_id' });

/**
 * RELACIONES DE COMUNIDAD
 */

// Dueño de la comunidad (1:N)
User.hasMany(Community, { foreignKey: 'owner_id', as: 'ownedCommunities' });
Community.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });

// Relación N:M Usuario - Comunidad (Miembros)
User.belongsToMany(Community, {
  through: UserCommunity,
  foreignKey: 'user_id',
  otherKey: 'community_id',
});
Community.belongsToMany(User, {
  through: UserCommunity,
  foreignKey: 'community_id',
  otherKey: 'user_id',
});

// Relaciones directas con el modelo Pivot (Para consultas de roles/status)
User.hasMany(UserCommunity, { foreignKey: 'user_id' });
UserCommunity.belongsTo(User, { foreignKey: 'user_id' });
Community.hasMany(UserCommunity, { foreignKey: 'community_id' });
UserCommunity.belongsTo(Community, { foreignKey: 'community_id' });

/**
 * RELACIONES DE POSTS
 */

// Post - Community (N:1) - Todo post pertenece a una comunidad
Community.hasMany(Post, { foreignKey: 'fk_community_id', onDelete: 'CASCADE' });
Post.belongsTo(Community, { foreignKey: 'fk_community_id' });

// Post - PostVotes (1:N)
Post.hasMany(PostVote, { foreignKey: 'fk_post_id', onDelete: 'CASCADE' });
PostVote.belongsTo(Post, { foreignKey: 'fk_post_id' });

// Post comments
User.hasMany(PostComment, { foreignKey: 'fk_user_id', onDelete: 'CASCADE' });
PostComment.belongsTo(User, { foreignKey: 'fk_user_id' });
User.hasMany(Notification, {
  as: 'receivedNotifications',
  foreignKey: 'user_id',
  onDelete: 'CASCADE',
});
Notification.belongsTo(User, { as: 'recipient', foreignKey: 'user_id' });
User.hasMany(Notification, {
  as: 'sentNotifications',
  foreignKey: 'actor_user_id',
  onDelete: 'SET NULL',
});
Notification.belongsTo(User, { as: 'actor', foreignKey: 'actor_user_id' });
Community.hasMany(CommunityReport, { foreignKey: 'community_id' });
CommunityReport.belongsTo(Community, { foreignKey: 'community_id' });
User.hasMany(CommunityReport, {
  as: 'communityReports',
  foreignKey: 'reporter_user_id',
});
CommunityReport.belongsTo(User, { as: 'reporter', foreignKey: 'reporter_user_id' });
Community.hasMany(CommunityModerationAction, { foreignKey: 'community_id' });
CommunityModerationAction.belongsTo(Community, { foreignKey: 'community_id' });
User.hasMany(CommunityModerationAction, {
  as: 'performedCommunityActions',
  foreignKey: 'actor_user_id',
});
CommunityModerationAction.belongsTo(User, {
  as: 'actor',
  foreignKey: 'actor_user_id',
});
User.hasMany(CommunityModerationAction, {
  as: 'targetedCommunityActions',
  foreignKey: 'subject_user_id',
});
CommunityModerationAction.belongsTo(User, {
  as: 'subject',
  foreignKey: 'subject_user_id',
});
Post.hasMany(PostComment, { foreignKey: 'fk_post_id', onDelete: 'CASCADE' });
PostComment.belongsTo(Post, { foreignKey: 'fk_post_id' });
PostComment.hasMany(PostComment, {
  as: 'replies',
  foreignKey: 'parent_comment_id',
  onDelete: 'CASCADE',
});
PostComment.belongsTo(PostComment, {
  as: 'parent',
  foreignKey: 'parent_comment_id',
});

/**
 * RELACIONES DE TRANSACCIONES Y CURSOS
 */

// Transacción - Categoría (N:M)
Transaction.belongsToMany(Category, { through: 'Transaction_categories' });
Category.belongsToMany(Transaction, { through: 'Transaction_categories' });

User.hasMany(Goal, { foreignKey: 'fk_user_id', onDelete: 'CASCADE' });
Goal.belongsTo(User, { foreignKey: 'fk_user_id' });
Goal.hasMany(GoalContribution, {
  as: 'contributions',
  foreignKey: 'fk_goal_id',
  onDelete: 'CASCADE',
});
GoalContribution.belongsTo(Goal, { foreignKey: 'fk_goal_id' });
User.hasMany(GoalContribution, { foreignKey: 'fk_user_id', onDelete: 'CASCADE' });
GoalContribution.belongsTo(User, { foreignKey: 'fk_user_id' });

// Usuario - Cursos (1:N) - Asumiendo que un usuario crea cursos o es instructor
User.hasMany(Course, { foreignKey: 'fk_instructor_id', onDelete: 'SET NULL' });
Course.belongsTo(User, { foreignKey: 'fk_instructor_id', as: 'instructor' });

/**
 * EXPORTACIÓN DE MODELOS
 */
export {
  sequelize,
  User,
  Post,
  Transaction,
  PostVote,
  PostComment,
  Community,
  Course,
  Category,
  UserCommunity,
  Goal,
  GoalContribution,
  Notification,
  CommunityReport,
  CommunityModerationAction,
  EconomicCalendar,
};
