import { DataTypes } from 'sequelize';
import sequelize from '../../config/database.js';

const Goal = sequelize.define(
  'Goal',
  {
    id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    target_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    saved_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    target_date: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
  },
  {
    tableName: 'goals',
    underscored: true,
  },
);

export default Goal;
