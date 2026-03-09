const { User, Course, Enrollment, Section, Lecture } = require('../models');
const { asyncHandler } = require('../middleware/errorMiddleware');
const { Op } = require('sequelize');

/**
 * @desc    Get all users (Admin only)
 * @route   GET /api/admin/users
 * @access  Private (Admin)
 */
const getAllUsers = asyncHandler(async (req, res) => {
  const { role, search, page = 1, limit = 10 } = req.query;

  const where = {};

  if (role) {
    where.role = role;
  }

  if (search) {
    where[Op.or] = [
      { name: { [Op.like]: `%${search}%` } },
      { email: { [Op.like]: `%${search}%` } }
    ];
  }

  const offset = (page - 1) * limit;

  const { count, rows: users } = await User.findAndCountAll({
    where,
    attributes: { exclude: ['password'] },
    order: [['created_at', 'DESC']],
    limit: parseInt(limit),
    offset: parseInt(offset)
  });

  res.json({
    success: true,
    data: {
      users,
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
 * @desc    Get user by ID (Admin only)
 * @route   GET /api/admin/users/:id
 * @access  Private (Admin)
 */
const getUserById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const user = await User.findByPk(id, {
    attributes: { exclude: ['password'] },
    include: [
      {
        model: Course,
        as: 'courses',
        attributes: ['id', 'title', 'status']
      },
      {
        model: Enrollment,
        as: 'enrollments',
        include: [
          {
            model: Course,
            as: 'course',
            attributes: ['id', 'title']
          }
        ]
      }
    ]
  });

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  res.json({
    success: true,
    data: { user }
  });
});

/**
 * @desc    Delete user (Admin only)
 * @route   DELETE /api/admin/users/:id
 * @access  Private (Admin)
 */
const deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Prevent admin from deleting themselves
  if (parseInt(id) === req.user.id) {
    res.status(400);
    throw new Error('You cannot delete your own account');
  }

  const user = await User.findByPk(id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  await user.destroy();

  res.json({
    success: true,
    message: 'User deleted successfully'
  });
});

/**
 * @desc    Update user role (Admin only)
 * @route   PUT /api/admin/users/:id/role
 * @access  Private (Admin)
 */
const updateUserRole = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;

  // Prevent admin from changing their own role
  if (parseInt(id) === req.user.id) {
    res.status(400);
    throw new Error('You cannot change your own role');
  }

  if (!['student', 'instructor', 'admin'].includes(role)) {
    res.status(400);
    throw new Error('Invalid role');
  }

  const user = await User.findByPk(id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  user.role = role;
  await user.save();

  res.json({
    success: true,
    message: 'User role updated successfully',
    data: { user: user.toJSON() }
  });
});

/**
 * @desc    Get all courses (Admin only)
 * @route   GET /api/admin/courses
 * @access  Private (Admin)
 */
const getAllCoursesAdmin = asyncHandler(async (req, res) => {
  const { status, search, page = 1, limit = 10 } = req.query;

  const where = {};

  if (status) {
    where.status = status;
  }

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

  // Add enrollment count
  const coursesWithCount = courses.map(course => ({
    ...course.toJSON(),
    enrollmentCount: course.enrollments.length
  }));

  res.json({
    success: true,
    data: {
      courses: coursesWithCount,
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
 * @desc    Update course status (Admin only)
 * @route   PUT /api/admin/courses/:id/status
 * @access  Private (Admin)
 */
const updateCourseStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['pending', 'approved', 'rejected'].includes(status)) {
    res.status(400);
    throw new Error('Invalid status. Must be pending, approved, or rejected.');
  }

  const course = await Course.findByPk(id, {
    include: [
      {
        model: User,
        as: 'instructor',
        attributes: ['id', 'name', 'email']
      }
    ]
  });

  if (!course) {
    res.status(404);
    throw new Error('Course not found');
  }

  course.status = status;
  await course.save();

  res.json({
    success: true,
    message: `Course ${status} successfully`,
    data: { course }
  });
});

/**
 * @desc    Delete course (Admin only)
 * @route   DELETE /api/admin/courses/:id
 * @access  Private (Admin)
 */
const deleteCourseAdmin = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const course = await Course.findByPk(id);

  if (!course) {
    res.status(404);
    throw new Error('Course not found');
  }

  await course.destroy();

  res.json({
    success: true,
    message: 'Course deleted successfully'
  });
});

/**
 * @desc    Get dashboard statistics (Admin only)
 * @route   GET /api/admin/stats
 * @access  Private (Admin)
 */
const getDashboardStats = asyncHandler(async (req, res) => {
  const totalUsers = await User.count();
  const totalStudents = await User.count({ where: { role: 'student' } });
  const totalInstructors = await User.count({ where: { role: 'instructor' } });
  const totalCourses = await Course.count();
  const pendingCourses = await Course.count({ where: { status: 'pending' } });
  const approvedCourses = await Course.count({ where: { status: 'approved' } });
  const totalEnrollments = await Enrollment.count();

  // Recent users
  const recentUsers = await User.findAll({
    attributes: { exclude: ['password'] },
    order: [['created_at', 'DESC']],
    limit: 5
  });

  // Recent courses
  const recentCourses = await Course.findAll({
    include: [
      {
        model: User,
        as: 'instructor',
        attributes: ['id', 'name']
      }
    ],
    order: [['created_at', 'DESC']],
    limit: 5
  });

  res.json({
    success: true,
    data: {
      stats: {
        totalUsers,
        totalStudents,
        totalInstructors,
        totalCourses,
        pendingCourses,
        approvedCourses,
        totalEnrollments
      },
      recentUsers,
      recentCourses
    }
  });
});

module.exports = {
  getAllUsers,
  getUserById,
  deleteUser,
  updateUserRole,
  getAllCoursesAdmin,
  updateCourseStatus,
  deleteCourseAdmin,
  getDashboardStats
};
