import { DataTypes } from 'sequelize';
import sequelize from '../../config/database.js';

const EconomicCalendar = sequelize.define(
  'EconomicCalendar',
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    event_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    event_time: {
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: '10:30',
    },
    impact: {
      type: DataTypes.ENUM('alta', 'media', 'baja'),
      allowNull: false,
      defaultValue: 'media',
    },
    country: {
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: 'US',
    },
  },
  {
    tableName: 'economic_calendar',
    timestamps: true,
  },
);

export default EconomicCalendar;
