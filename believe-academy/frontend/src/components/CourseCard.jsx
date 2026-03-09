import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';

const CourseCard = ({ course, isEnrolled = false, onEnroll, showEnrollButton = false }) => {
  const formatPrice = (price) => {
    const numPrice = parseFloat(price);
    if (numPrice === 0) return 'Free';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(numPrice);
  };

  const getDiscountedPrice = (price) => {
    const numPrice = parseFloat(price);
    if (numPrice === 0) return null;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(numPrice * 0.9);
  };

  const getLevelBadgeClass = (level) => {
    switch (level?.toLowerCase()) {
      case 'beginner': return 'level-beginner';
      case 'intermediate': return 'level-intermediate';
      case 'advanced': return 'level-advanced';
      default: return '';
    }
  };

  const instructorName = course.Instructor?.User?.name || course.instructor?.name || 'Instructor';

  return (
    <div className="course-card">
      {/* Thumbnail */}
      <div className="course-thumbnail">
        {course.thumbnail ? (
          <img src={course.thumbnail} alt={course.title} />
        ) : (
          <div className="thumbnail-placeholder">
            <span className="thumbnail-icon">📚</span>
            <span className="thumbnail-category">{course.category || 'Course'}</span>
          </div>
        )}
        {course.level && (
          <span className={`level-badge ${getLevelBadgeClass(course.level)}`}>
            {course.level}
          </span>
        )}
      </div>

      {/* Course Info */}
      <div className="course-card-body">
        <div className="course-category-tag">{course.category || 'Technology'}</div>
        <h3 className="course-title">{course.title}</h3>
        
        <p className="course-instructor">
          <span className="instructor-avatar">👨‍🏫</span>
          {instructorName}
        </p>
        
        <p className="course-description">
          {course.description 
            ? (course.description.length > 80 
                ? course.description.substring(0, 80) + '...' 
                : course.description)
            : 'Learn industry-relevant skills with hands-on projects'}
        </p>

        {/* Course Stats */}
        <div className="course-stats">
          <span className="stat">
            <span className="stat-icon">⏱️</span>
            {course.duration || '8'} weeks
          </span>
          <span className="stat">
            <span className="stat-icon">📊</span>
            {course.level || 'All Levels'}
          </span>
        </div>

        {/* Rating */}
        <div className="course-rating">
          <span className="rating-stars">★★★★★</span>
          <span className="rating-value">4.7</span>
          <span className="rating-count">(2.3k reviews)</span>
        </div>
      </div>
      
      {/* Footer */}
      <div className="course-card-footer">
        <div className="price-section">
          {parseFloat(course.price) > 0 ? (
            <>
              <span className="original-price">{formatPrice(course.price)}</span>
              <span className="discounted-price">{getDiscountedPrice(course.price)}</span>
            </>
          ) : (
            <span className="free-badge">Free</span>
          )}
        </div>
        
        <div className="action-buttons">
          <Link to={`/course/${course.id}`} className="btn btn-outline btn-sm">
            Details
          </Link>
          
          {showEnrollButton && !isEnrolled && onEnroll && (
            <button 
              className="btn btn-primary btn-sm"
              onClick={() => onEnroll(course)}
            >
              Enroll Now
            </button>
          )}
          
          {isEnrolled && (
            <span className="enrolled-badge">
              <span className="check-icon">✓</span> Enrolled
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

CourseCard.propTypes = {
  course: PropTypes.object.isRequired,
  isEnrolled: PropTypes.bool,
  onEnroll: PropTypes.func,
  showEnrollButton: PropTypes.bool
};

export default CourseCard;
