const { Section, Course, Lecture } = require('../models');
const { asyncHandler } = require('../middleware/errorMiddleware');

/**
 * @desc    Get all sections for a course
 * @route   GET /api/sections/course/:courseId
 * @access  Public
 */
const getSectionsByCourse = asyncHandler(async (req, res) => {
  const { courseId } = req.params;

  const course = await Course.findByPk(courseId);
  if (!course) {
    res.status(404);
    throw new Error('Course not found');
  }

  const sections = await Section.findAll({
    where: { course_id: courseId },
    include: [
      {
        model: Lecture,
        as: 'lectures',
        order: [['order_index', 'ASC']]
      }
    ],
    order: [['order_index', 'ASC']]
  });

  res.json({
    success: true,
    data: { sections }
  });
});

/**
 * @desc    Get single section
 * @route   GET /api/sections/:id
 * @access  Public
 */
const getSectionById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const section = await Section.findByPk(id, {
    include: [
      {
        model: Lecture,
        as: 'lectures',
        order: [['order_index', 'ASC']]
      },
      {
        model: Course,
        as: 'course',
        attributes: ['id', 'title', 'instructor_id']
      }
    ]
  });

  if (!section) {
    res.status(404);
    throw new Error('Section not found');
  }

  res.json({
    success: true,
    data: { section }
  });
});

/**
 * @desc    Create a new section (Instructor only - own courses)
 * @route   POST /api/sections
 * @access  Private (Instructor)
 */
const createSection = asyncHandler(async (req, res) => {
  const { title, course_id, order_index } = req.body;

  // Check if course exists and belongs to the instructor
  const course = await Course.findByPk(course_id);
  if (!course) {
    res.status(404);
    throw new Error('Course not found');
  }

  if (course.instructor_id !== req.user.id && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Access denied. You can only add sections to your own courses.');
  }

  // Get the next order index if not provided
  let sectionOrder = order_index;
  if (sectionOrder === undefined) {
    const lastSection = await Section.findOne({
      where: { course_id },
      order: [['order_index', 'DESC']]
    });
    sectionOrder = lastSection ? lastSection.order_index + 1 : 0;
  }

  const section = await Section.create({
    title,
    course_id,
    order_index: sectionOrder
  });

  res.status(201).json({
    success: true,
    message: 'Section created successfully',
    data: { section }
  });
});

/**
 * @desc    Update section (Instructor only - own courses)
 * @route   PUT /api/sections/:id
 * @access  Private (Instructor)
 */
const updateSection = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { title, order_index } = req.body;

  const section = await Section.findByPk(id, {
    include: [{ model: Course, as: 'course' }]
  });

  if (!section) {
    res.status(404);
    throw new Error('Section not found');
  }

  // Check ownership
  if (section.course.instructor_id !== req.user.id && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Access denied. You can only update sections in your own courses.');
  }

  if (title) section.title = title;
  if (order_index !== undefined) section.order_index = order_index;

  await section.save();

  res.json({
    success: true,
    message: 'Section updated successfully',
    data: { section }
  });
});

/**
 * @desc    Delete section (Instructor only - own courses)
 * @route   DELETE /api/sections/:id
 * @access  Private (Instructor)
 */
const deleteSection = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const section = await Section.findByPk(id, {
    include: [{ model: Course, as: 'course' }]
  });

  if (!section) {
    res.status(404);
    throw new Error('Section not found');
  }

  // Check ownership
  if (section.course.instructor_id !== req.user.id && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Access denied. You can only delete sections in your own courses.');
  }

  await section.destroy();

  res.json({
    success: true,
    message: 'Section deleted successfully'
  });
});

module.exports = {
  getSectionsByCourse,
  getSectionById,
  createSection,
  updateSection,
  deleteSection
};
