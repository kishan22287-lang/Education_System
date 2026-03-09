const express = require('express');
const router = express.Router();
const {
  enrollInCourse,
  getMyEnrollments,
  getEnrollmentProgress,
  unenrollFromCourse,
  checkEnrollment
} = require('../controllers/enrollmentController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { isStudent } = require('../middleware/roleMiddleware');

// All routes require authentication and student role
router.use(authMiddleware);
router.use(isStudent);

// Student enrollment routes
router.post('/enroll/:courseId', enrollInCourse);
router.get('/my-courses', getMyEnrollments);
router.get('/:courseId/progress', getEnrollmentProgress);
router.delete('/unenroll/:courseId', unenrollFromCourse);
router.get('/check/:courseId', checkEnrollment);

module.exports = router;
