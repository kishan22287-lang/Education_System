const { Enrollment, Course, User, Section, Lecture, LectureProgress } = require('../models');
const { asyncHandler } = require('../middleware/errorMiddleware');

/**
 * @desc    Enroll in a course (Student only)
 * @route   POST /api/enrollments/enroll/:courseId
 * @access  Private (Student)
 */
const enrollInCourse = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  const userId = req.user.id;

  // Check if course exists and is approved
  const course = await Course.findByPk(courseId);
  if (!course) {
    res.status(404);
    throw new Error('Course not found');
  }

  if (course.status !== 'approved') {
    res.status(400);
    throw new Error('Course is not available for enrollment');
  }

  // Check if already enrolled
  const existingEnrollment = await Enrollment.findOne({
    where: { user_id: userId, course_id: courseId }
  });

  if (existingEnrollment) {
    res.status(400);
    throw new Error('You are already enrolled in this course');
  }

  // Create enrollment
  const enrollment = await Enrollment.create({
    user_id: userId,
    course_id: courseId,
    progress: 0,
    completed: false
  });

  const enrollmentWithDetails = await Enrollment.findByPk(enrollment.id, {
    include: [
      {
        model: Course,
        as: 'course',
        include: [
          {
            model: User,
            as: 'instructor',
            attributes: ['id', 'name']
          }
        ]
      }
    ]
  });

  res.status(201).json({
    success: true,
    message: 'Successfully enrolled in the course',
    data: { enrollment: enrollmentWithDetails }
  });
});

/**
 * @desc    Get student's enrolled courses
 * @route   GET /api/enrollments/my-courses
 * @access  Private (Student)
 */
const getMyEnrollments = asyncHandler(async (req, res) => {
  const { completed, page = 1, limit = 10 } = req.query;
  const userId = req.user.id;

  const where = { user_id: userId };
  
  if (completed !== undefined) {
    where.completed = completed === 'true';
  }

  const offset = (page - 1) * limit;

  const { count, rows: enrollments } = await Enrollment.findAndCountAll({
    where,
    include: [
      {
        model: Course,
        as: 'course',
        include: [
          {
            model: User,
            as: 'instructor',
            attributes: ['id', 'name', 'email']
          },
          {
            model: Section,
            as: 'sections',
            attributes: ['id']
          }
        ]
      }
    ],
    order: [['created_at', 'DESC']],
    limit: parseInt(limit),
    offset: parseInt(offset)
  });

  res.json({
    success: true,
    data: {
      enrollments,
      pagination: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / limit),
        limit: parseInt(limit)
      }
    }
  });
});

/**
 * @desc    Get enrollment details with progress
 * @route   GET /api/enrollments/:courseId/progress
 * @access  Private (Student)
 */
const getEnrollmentProgress = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  const userId = req.user.id;

  const enrollment = await Enrollment.findOne({
    where: { user_id: userId, course_id: courseId },
    include: [
      {
        model: Course,
        as: 'course',
        include: [
          {
            model: Section,
            as: 'sections',
            include: [
              {
                model: Lecture,
                as: 'lectures',
                order: [['order_index', 'ASC']]
              }
            ],
            order: [['order_index', 'ASC']]
          }
        ]
      }
    ]
  });

  if (!enrollment) {
    res.status(404);
    throw new Error('Enrollment not found');
  }

  // Get completed lectures for this user
  const completedLectures = await LectureProgress.findAll({
    where: { user_id: userId, completed: true },
    attributes: ['lecture_id']
  });

  const completedLectureIds = completedLectures.map(lp => lp.lecture_id);

  // Add completion status to each lecture
  const courseData = enrollment.course.toJSON();
  courseData.sections = courseData.sections.map(section => ({
    ...section,
    lectures: section.lectures.map(lecture => ({
      ...lecture,
      completed: completedLectureIds.includes(lecture.id)
    }))
  }));

  res.json({
    success: true,
    data: {
      enrollment: {
        id: enrollment.id,
        progress: enrollment.progress,
        completed: enrollment.completed,
        created_at: enrollment.created_at
      },
      course: courseData
    }
  });
});

/**
 * @desc    Unenroll from a course (Student only)
 * @route   DELETE /api/enrollments/unenroll/:courseId
 * @access  Private (Student)
 */
const unenrollFromCourse = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  const userId = req.user.id;

  const enrollment = await Enrollment.findOne({
    where: { user_id: userId, course_id: courseId }
  });

  if (!enrollment) {
    res.status(404);
    throw new Error('Enrollment not found');
  }

  // Delete lecture progress for this course
  const lectures = await Lecture.findAll({
    include: [
      {
        model: Section,
        as: 'section',
        where: { course_id: courseId }
      }
    ]
  });

  const lectureIds = lectures.map(l => l.id);
  
  await LectureProgress.destroy({
    where: {
      user_id: userId,
      lecture_id: lectureIds
    }
  });

  await enrollment.destroy();

  res.json({
    success: true,
    message: 'Successfully unenrolled from the course'
  });
});

/**
 * @desc    Check if user is enrolled in a course
 * @route   GET /api/enrollments/check/:courseId
 * @access  Private
 */
const checkEnrollment = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  const userId = req.user.id;

  const enrollment = await Enrollment.findOne({
    where: { user_id: userId, course_id: courseId }
  });

  res.json({
    success: true,
    data: {
      isEnrolled: !!enrollment,
      enrollment: enrollment || null
    }
  });
});

module.exports = {
  enrollInCourse,
  getMyEnrollments,
  getEnrollmentProgress,
  unenrollFromCourse,
  checkEnrollment
};
