const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const LectureProgress = sequelize.define('LectureProgress', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  lecture_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'lectures',
      key: 'id'
    }
  },
  completed: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'lecture_progress',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      unique: true,
      fields: ['user_id', 'lecture_id']
    }
  ]
});

module.exports = LectureProgress;
