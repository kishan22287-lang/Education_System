/**
 * Role-Based Access Control Middleware
 * Restricts access based on user roles
 */

/**
 * Check if user has required role(s)
 * @param  {...string} roles - Allowed roles
 */
const roleMiddleware = (...roles) => {
  return (req, res, next) => {
    // Check if user exists (should be set by authMiddleware)
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.'
      });
    }

    // Check if user has the required role
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. This action requires ${roles.join(' or ')} role.`
      });
    }

    next();
  };
};

/**
 * Middleware to check if user is admin
 */
const isAdmin = roleMiddleware('admin');

/**
 * Middleware to check if user is instructor
 */
const isInstructor = roleMiddleware('instructor');

/**
 * Middleware to check if user is student
 */
const isStudent = roleMiddleware('student');

/**
 * Middleware to check if user is instructor or admin
 */
const isInstructorOrAdmin = roleMiddleware('instructor', 'admin');

module.exports = {
  roleMiddleware,
  isAdmin,
  isInstructor,
  isStudent,
  isInstructorOrAdmin
};
