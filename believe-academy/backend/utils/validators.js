const { body, param, validationResult } = require('express-validator');

/**
 * Validation Result Handler
 * Returns validation errors if any
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    });
  }
  next();
};

/**
 * User Registration Validation Rules
 */
const registerValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role')
    .optional()
    .isIn(['student', 'instructor']).withMessage('Role must be student or instructor'),
  validate
];

/**
 * User Login Validation Rules
 */
const loginValidation = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required'),
  validate
];

/**
 * Course Validation Rules
 */
const courseValidation = [
  body('title')
    .trim()
    .notEmpty().withMessage('Course title is required')
    .isLength({ min: 3, max: 255 }).withMessage('Title must be between 3 and 255 characters'),
  body('description')
    .optional()
    .trim(),
  body('price')
    .optional()
    .isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  validate
];

/**
 * Course Update Validation Rules
 */
const courseUpdateValidation = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 255 }).withMessage('Title must be between 3 and 255 characters'),
  body('description')
    .optional()
    .trim(),
  body('price')
    .optional()
    .isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  validate
];

/**
 * Section Validation Rules
 */
const sectionValidation = [
  body('title')
    .trim()
    .notEmpty().withMessage('Section title is required')
    .isLength({ min: 2, max: 255 }).withMessage('Title must be between 2 and 255 characters'),
  body('course_id')
    .notEmpty().withMessage('Course ID is required')
    .isInt({ min: 1 }).withMessage('Course ID must be a valid number'),
  validate
];

/**
 * Lecture Validation Rules
 */
const lectureValidation = [
  body('title')
    .trim()
    .notEmpty().withMessage('Lecture title is required')
    .isLength({ min: 2, max: 255 }).withMessage('Title must be between 2 and 255 characters'),
  body('video_url')
    .optional()
    .trim()
    .isURL().withMessage('Please provide a valid URL'),
  body('section_id')
    .notEmpty().withMessage('Section ID is required')
    .isInt({ min: 1 }).withMessage('Section ID must be a valid number'),
  validate
];

/**
 * ID Parameter Validation
 */
const idParamValidation = [
  param('id')
    .isInt({ min: 1 }).withMessage('ID must be a valid number'),
  validate
];

/**
 * Course Status Update Validation
 */
const courseStatusValidation = [
  body('status')
    .notEmpty().withMessage('Status is required')
    .isIn(['pending', 'approved', 'rejected']).withMessage('Status must be pending, approved, or rejected'),
  validate
];

module.exports = {
  validate,
  registerValidation,
  loginValidation,
  courseValidation,
  courseUpdateValidation,
  sectionValidation,
  lectureValidation,
  idParamValidation,
  courseStatusValidation
};
