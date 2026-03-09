const express = require('express');
const router = express.Router();
const {
  getLecturesBySection,
  getLectureById,
  createLecture,
  updateLecture,
  deleteLecture,
  markLectureComplete
} = require('../controllers/lectureController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { isInstructor, isStudent } = require('../middleware/roleMiddleware');
const { lectureValidation, idParamValidation } = require('../utils/validators');

// Public routes
router.get('/section/:sectionId', getLecturesBySection);
router.get('/:id', idParamValidation, getLectureById);

// Instructor routes
router.post('/', authMiddleware, isInstructor, lectureValidation, createLecture);
router.put('/:id', authMiddleware, isInstructor, idParamValidation, updateLecture);
router.delete('/:id', authMiddleware, isInstructor, idParamValidation, deleteLecture);

// Student routes
router.post('/:id/complete', authMiddleware, isStudent, idParamValidation, markLectureComplete);

module.exports = router;
