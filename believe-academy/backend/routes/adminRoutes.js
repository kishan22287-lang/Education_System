const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUserById,
  deleteUser,
  updateUserRole,
  getAllCoursesAdmin,
  updateCourseStatus,
  deleteCourseAdmin,
  getDashboardStats
} = require('../controllers/adminController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { isAdmin } = require('../middleware/roleMiddleware');
const { idParamValidation, courseStatusValidation } = require('../utils/validators');

// All routes require authentication and admin role
router.use(authMiddleware);
router.use(isAdmin);

// Dashboard
router.get('/stats', getDashboardStats);

// User management
router.get('/users', getAllUsers);
router.get('/users/:id', idParamValidation, getUserById);
router.delete('/users/:id', idParamValidation, deleteUser);
router.put('/users/:id/role', idParamValidation, updateUserRole);

// Course management
router.get('/courses', getAllCoursesAdmin);
router.put('/courses/:id/status', idParamValidation, courseStatusValidation, updateCourseStatus);
router.delete('/courses/:id', idParamValidation, deleteCourseAdmin);

module.exports = router;
