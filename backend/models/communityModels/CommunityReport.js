import { DataTypes } from 'sequelize';
import sequelize from '../../config/database.js';

const CommunityReport = sequelize.define(
  'CommunityReport',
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
    reporter_user_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: 'users', key: 'id' },
    },
    target_type: {
      type: DataTypes.ENUM('post', 'comment'),
      allowNull: false,
    },
    target_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
    },
    reason: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    details: {
      type: DataTypes.STRING(1000),
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('pending', 'resolved', 'dismissed'),
      allowNull: false,
      defaultValue: 'pending',
    },
    reviewed_by_user_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      references: { model: 'users', key: 'id' },
    },
    reviewed_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'community_reports',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['community_id', 'status', 'created_at'] },
      {
        unique: true,
        fields: ['reporter_user_id', 'target_type', 'target_id'],
      },
    ],
  },
);

export default CommunityReport;
