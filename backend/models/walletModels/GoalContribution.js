import { DataTypes } from 'sequelize';
import sequelize from '../../config/database.js';

const GoalContribution = sequelize.define(
  'GoalContribution',
  {
    id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
  },
  {
    tableName: 'goal_contributions',
    underscored: true,
  },
);

export default GoalContribution;
