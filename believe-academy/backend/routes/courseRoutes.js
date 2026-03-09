const express = require('express');
const router = express.Router();
const {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  getInstructorCourses
} = require('../controllers/courseController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { isInstructor } = require('../middleware/roleMiddleware');
const { courseValidation, courseUpdateValidation, idParamValidation } = require('../utils/validators');

// Public routes
router.get('/', getAllCourses);
router.get('/:id', idParamValidation, getCourseById);

// Instructor routes
router.get('/instructor/my-courses', authMiddleware, isInstructor, getInstructorCourses);
router.post('/', authMiddleware, isInstructor, courseValidation, createCourse);
router.put('/:id', authMiddleware, isInstructor, idParamValidation, courseUpdateValidation, updateCourse);
router.delete('/:id', authMiddleware, isInstructor, idParamValidation, deleteCourse);

module.exports = router;
