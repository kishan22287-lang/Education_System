const { sequelize } = require('../config/database');
const User = require('./User');
const Course = require('./Course');
const Section = require('./Section');
const Lecture = require('./Lecture');
const Enrollment = require('./Enrollment');
const LectureProgress = require('./LectureProgress');

// User - Course Association (Instructor creates courses)
User.hasMany(Course, {
  foreignKey: 'instructor_id',
  as: 'courses'
});
Course.belongsTo(User, {
  foreignKey: 'instructor_id',
  as: 'instructor'
});

// Course - Section Association
Course.hasMany(Section, {
  foreignKey: 'course_id',
  as: 'sections',
  onDelete: 'CASCADE'
});
Section.belongsTo(Course, {
  foreignKey: 'course_id',
  as: 'course'
});

// Section - Lecture Association
Section.hasMany(Lecture, {
  foreignKey: 'section_id',
  as: 'lectures',
  onDelete: 'CASCADE'
});
Lecture.belongsTo(Section, {
  foreignKey: 'section_id',
  as: 'section'
});

// User - Enrollment - Course Association (Many-to-Many through Enrollment)
User.hasMany(Enrollment, {
  foreignKey: 'user_id',
  as: 'enrollments'
});
Enrollment.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

Course.hasMany(Enrollment, {
  foreignKey: 'course_id',
  as: 'enrollments'
});
Enrollment.belongsTo(Course, {
  foreignKey: 'course_id',
  as: 'course'
});

// User - LectureProgress - Lecture Association
User.hasMany(LectureProgress, {
  foreignKey: 'user_id',
  as: 'lectureProgress'
});
LectureProgress.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

Lecture.hasMany(LectureProgress, {
  foreignKey: 'lecture_id',
  as: 'progress'
});
LectureProgress.belongsTo(Lecture, {
  foreignKey: 'lecture_id',
  as: 'lecture'
});

// Sync database (use in development only)
const syncDatabase = async (force = false) => {
  try {
    await sequelize.sync({ force });
    console.log('✅ Database synchronized successfully.');
  } catch (error) {
    console.error('❌ Error synchronizing database:', error.message);
  }
};

module.exports = {
  sequelize,
  User,
  Course,
  Section,
  Lecture,
  Enrollment,
  LectureProgress,
  syncDatabase
};
