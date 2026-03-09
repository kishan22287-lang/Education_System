const express = require('express');
const router = express.Router();
const {
  getSectionsByCourse,
  getSectionById,
  createSection,
  updateSection,
  deleteSection
} = require('../controllers/sectionController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { isInstructor } = require('../middleware/roleMiddleware');
const { sectionValidation, idParamValidation } = require('../utils/validators');

// Public routes
router.get('/course/:courseId', getSectionsByCourse);
router.get('/:id', idParamValidation, getSectionById);

// Instructor routes
router.post('/', authMiddleware, isInstructor, sectionValidation, createSection);
router.put('/:id', authMiddleware, isInstructor, idParamValidation, updateSection);
router.delete('/:id', authMiddleware, isInstructor, idParamValidation, deleteSection);

module.exports = router;
