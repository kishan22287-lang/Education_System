const { Course, User, Section, Lecture, Enrollment } = require('../models');
const { asyncHandler } = require('../middleware/errorMiddleware');
const { Op } = require('sequelize');

/**
 * @desc    Get all approved courses (for students/public)
 * @route   GET /api/courses
 * @access  Public
 */
const getAllCourses = asyncHandler(async (req, res) => {
  const { search, page = 1, limit = 10 } = req.query;
  
  const where = { status: 'approved' };
  
  if (search) {
    where[Op.or] = [
      { title: { [Op.like]: `%${search}%` } },
      { description: { [Op.like]: `%${search}%` } }
    ];
  }

  const offset = (page - 1) * limit;
  
  const { count, rows: courses } = await Course.findAndCountAll({
    where,
    include: [
      {
        model: User,
        as: 'instructor',
        attributes: ['id', 'name', 'email']
      }
    ],
    order: [['created_at', 'DESC']],
    limit: parseInt(limit),
    offset: parseInt(offset)
  });

  res.json({
    success: true,
    data: {
      courses,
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
 * @desc    Get single course with details
 * @route   GET /api/courses/:id
 * @access  Public (approved courses) / Private (own courses for instructors)
 */
const getCourseById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  const course = await Course.findByPk(id, {
    include: [
      {
        model: User,
        as: 'instructor',
        attributes: ['id', 'name', 'email']
      },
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
  });

  if (!course) {
    res.status(404);
    throw new Error('Course not found');
  }

  // If course is not approved, only allow instructor or admin to view
  if (course.status !== 'approved') {
    if (!req.user || (req.user.role !== 'admin' && req.user.id !== course.instructor_id)) {
      res.status(403);
      throw new Error('Access denied. Course is not yet approved.');
    }
  }

  res.json({
    success: true,
    data: { course }
  });
});

/**
 * @desc    Create a new course (Instructor only)
 * @route   POST /api/courses
 * @access  Private (Instructor)
 */
const createCourse = asyncHandler(async (req, res) => {
  const { title, description, price } = req.body;
  
  const course = await Course.create({
    title,
    description,
    price: price || 0,
    instructor_id: req.user.id,
    status: 'pending'
  });

  const courseWithInstructor = await Course.findByPk(course.id, {
    include: [
      {
        model: User,
        as: 'instructor',
        attributes: ['id', 'name', 'email']
      }
    ]
  });

  res.status(201).json({
    success: true,
    message: 'Course created successfully. Awaiting admin approval.',
    data: { course: courseWithInstructor }
  });
});

/**
 * @desc    Update course (Instructor - own courses only)
 * @route   PUT /api/courses/:id
 * @access  Private (Instructor)
 */
const updateCourse = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { title, description, price } = req.body;

  const course = await Course.findByPk(id);

  if (!course) {
    res.status(404);
    throw new Error('Course not found');
  }

  // Check if user owns the course
  if (course.instructor_id !== req.user.id && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Access denied. You can only update your own courses.');
  }

  // Update course
  if (title) course.title = title;
  if (description !== undefined) course.description = description;
  if (price !== undefined) course.price = price;
  
  await course.save();

  const updatedCourse = await Course.findByPk(course.id, {
    include: [
      {
        model: User,
        as: 'instructor',
        attributes: ['id', 'name', 'email']
      }
    ]
  });

  res.json({
    success: true,
    message: 'Course updated successfully',
    data: { course: updatedCourse }
  });
});

/**
 * @desc    Delete course (Instructor - own courses only)
 * @route   DELETE /api/courses/:id
 * @access  Private (Instructor)
 */
const deleteCourse = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const course = await Course.findByPk(id);

  if (!course) {
    res.status(404);
    throw new Error('Course not found');
  }

  // Check if user owns the course
  if (course.instructor_id !== req.user.id && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Access denied. You can only delete your own courses.');
  }

  await course.destroy();

  res.json({
    success: true,
    message: 'Course deleted successfully'
  });
});

/**
 * @desc    Get instructor's own courses
 * @route   GET /api/courses/instructor/my-courses
 * @access  Private (Instructor)
 */
const getInstructorCourses = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  
  const where = { instructor_id: req.user.id };
  
  if (status) {
    where.status = status;
  }

  const offset = (page - 1) * limit;

  const { count, rows: courses } = await Course.findAndCountAll({
    where,
    include: [
      {
        model: Section,
        as: 'sections',
        attributes: ['id']
      },
      {
        model: Enrollment,
        as: 'enrollments',
        attributes: ['id']
      }
    ],
    order: [['created_at', 'DESC']],
    limit: parseInt(limit),
    offset: parseInt(offset)
  });

  // Add counts
  const coursesWithCounts = courses.map(course => ({
    ...course.toJSON(),
    sectionsCount: course.sections.length,
    enrollmentsCount: course.enrollments.length
  }));

  res.json({
    success: true,
    data: {
      courses: coursesWithCounts,
      pagination: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / limit),
        limit: parseInt(limit)
      }
    }
  });
});

module.exports = {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  getInstructorCourses
};
