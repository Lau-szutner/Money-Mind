import { DataTypes } from 'sequelize';
import sequelize from '../../config/database.js';

const CommunityModerationAction = sequelize.define(
  'CommunityModerationAction',
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
    },
    community_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: 'communities', key: 'id' },
    },
    actor_user_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      references: { model: 'users', key: 'id' },
    },
    subject_user_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      references: { model: 'users', key: 'id' },
    },
    target_type: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    target_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
    },
    action: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    reason: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
  },
  {
    tableName: 'community_moderation_actions',
    timestamps: true,
    underscored: true,
    indexes: [{ fields: ['community_id', 'created_at'] }],
  },
);

export default CommunityModerationAction;
