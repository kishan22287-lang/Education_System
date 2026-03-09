const { Lecture, Section, Course, LectureProgress, Enrollment } = require('../models');
const { asyncHandler } = require('../middleware/errorMiddleware');
const { sequelize } = require('../config/database');

/**
 * @desc    Get all lectures for a section
 * @route   GET /api/lectures/section/:sectionId
 * @access  Public
 */
const getLecturesBySection = asyncHandler(async (req, res) => {
  const { sectionId } = req.params;

  const section = await Section.findByPk(sectionId);
  if (!section) {
    res.status(404);
    throw new Error('Section not found');
  }

  const lectures = await Lecture.findAll({
    where: { section_id: sectionId },
    order: [['order_index', 'ASC']]
  });

  res.json({
    success: true,
    data: { lectures }
  });
});

/**
 * @desc    Get single lecture
 * @route   GET /api/lectures/:id
 * @access  Public
 */
const getLectureById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const lecture = await Lecture.findByPk(id, {
    include: [
      {
        model: Section,
        as: 'section',
        include: [
          {
            model: Course,
            as: 'course',
            attributes: ['id', 'title', 'instructor_id']
          }
        ]
      }
    ]
  });

  if (!lecture) {
    res.status(404);
    throw new Error('Lecture not found');
  }

  res.json({
    success: true,
    data: { lecture }
  });
});

/**
 * @desc    Create a new lecture (Instructor only - own courses)
 * @route   POST /api/lectures
 * @access  Private (Instructor)
 */
const createLecture = asyncHandler(async (req, res) => {
  const { title, video_url, section_id, order_index } = req.body;

  // Check if section exists and belongs to instructor's course
  const section = await Section.findByPk(section_id, {
    include: [{ model: Course, as: 'course' }]
  });

  if (!section) {
    res.status(404);
    throw new Error('Section not found');
  }

  if (section.course.instructor_id !== req.user.id && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Access denied. You can only add lectures to your own courses.');
  }

  // Get the next order index if not provided
  let lectureOrder = order_index;
  if (lectureOrder === undefined) {
    const lastLecture = await Lecture.findOne({
      where: { section_id },
      order: [['order_index', 'DESC']]
    });
    lectureOrder = lastLecture ? lastLecture.order_index + 1 : 0;
  }

  const lecture = await Lecture.create({
    title,
    video_url,
    section_id,
    order_index: lectureOrder
  });

  res.status(201).json({
    success: true,
    message: 'Lecture created successfully',
    data: { lecture }
  });
});

/**
 * @desc    Update lecture (Instructor only - own courses)
 * @route   PUT /api/lectures/:id
 * @access  Private (Instructor)
 */
const updateLecture = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { title, video_url, order_index } = req.body;

  const lecture = await Lecture.findByPk(id, {
    include: [
      {
        model: Section,
        as: 'section',
        include: [{ model: Course, as: 'course' }]
      }
    ]
  });

  if (!lecture) {
    res.status(404);
    throw new Error('Lecture not found');
  }

  // Check ownership
  if (lecture.section.course.instructor_id !== req.user.id && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Access denied. You can only update lectures in your own courses.');
  }

  if (title) lecture.title = title;
  if (video_url !== undefined) lecture.video_url = video_url;
  if (order_index !== undefined) lecture.order_index = order_index;

  await lecture.save();

  res.json({
    success: true,
    message: 'Lecture updated successfully',
    data: { lecture }
  });
});

/**
 * @desc    Delete lecture (Instructor only - own courses)
 * @route   DELETE /api/lectures/:id
 * @access  Private (Instructor)
 */
const deleteLecture = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const lecture = await Lecture.findByPk(id, {
    include: [
      {
        model: Section,
        as: 'section',
        include: [{ model: Course, as: 'course' }]
      }
    ]
  });

  if (!lecture) {
    res.status(404);
    throw new Error('Lecture not found');
  }

  // Check ownership
  if (lecture.section.course.instructor_id !== req.user.id && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Access denied. You can only delete lectures in your own courses.');
  }

  await lecture.destroy();

  res.json({
    success: true,
    message: 'Lecture deleted successfully'
  });
});

/**
 * @desc    Mark lecture as completed (Student only)
 * @route   POST /api/lectures/:id/complete
 * @access  Private (Student)
 */
const markLectureComplete = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  // Get lecture with course info
  const lecture = await Lecture.findByPk(id, {
    include: [
      {
        model: Section,
        as: 'section',
        include: [{ model: Course, as: 'course' }]
      }
    ]
  });

  if (!lecture) {
    res.status(404);
    throw new Error('Lecture not found');
  }

  const courseId = lecture.section.course.id;

  // Check if user is enrolled in the course
  const enrollment = await Enrollment.findOne({
    where: { user_id: userId, course_id: courseId }
  });

  if (!enrollment) {
    res.status(403);
    throw new Error('You must be enrolled in this course to mark lectures as complete.');
  }

  // Mark lecture as complete
  const [progress, created] = await LectureProgress.findOrCreate({
    where: { user_id: userId, lecture_id: id },
    defaults: { completed: true }
  });

  if (!created && !progress.completed) {
    progress.completed = true;
    await progress.save();
  }

  // Calculate and update course progress
  const totalLectures = await Lecture.count({
    include: [
      {
        model: Section,
        as: 'section',
        where: { course_id: courseId }
      }
    ]
  });

  const completedLectures = await LectureProgress.count({
    where: { user_id: userId, completed: true },
    include: [
      {
        model: Lecture,
        as: 'lecture',
        include: [
          {
            model: Section,
            as: 'section',
            where: { course_id: courseId }
          }
        ]
      }
    ]
  });

  const progressPercentage = totalLectures > 0 
    ? Math.round((completedLectures / totalLectures) * 100) 
    : 0;

  enrollment.progress = progressPercentage;
  enrollment.completed = progressPercentage === 100;
  await enrollment.save();

  res.json({
    success: true,
    message: 'Lecture marked as complete',
    data: {
      lectureCompleted: true,
      courseProgress: progressPercentage,
      courseCompleted: enrollment.completed
    }
  });
});

module.exports = {
  getLecturesBySection,
  getLectureById,
  createLecture,
  updateLecture,
  deleteLecture,
  markLectureComplete
};
