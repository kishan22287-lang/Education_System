import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { coursesAPI, enrollmentsAPI, lecturesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const CourseDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  
  const [course, setCourse] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [completedLectures, setCompletedLectures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedSections, setExpandedSections] = useState({});

  useEffect(() => {
    fetchCourseData();
  }, [id]);

  const fetchCourseData = async () => {
    try {
      setLoading(true);
      
      // Fetch course details
      const courseRes = await coursesAPI.getById(id);
      setCourse(courseRes.data.data.course);

      // If user is a student, check enrollment
      if (isAuthenticated && user?.role === 'student') {
        try {
          const progressRes = await enrollmentsAPI.getProgress(id);
          setEnrollment(progressRes.data.data.enrollment);
          
          // Extract completed lecture IDs
          const completed = [];
          progressRes.data.data.course.sections?.forEach(section => {
            section.lectures?.forEach(lecture => {
              if (lecture.completed) {
                completed.push(lecture.id);
              }
            });
          });
          setCompletedLectures(completed);
        } catch (err) {
          // Not enrolled, that's okay
          setEnrollment(null);
        }
      }
    } catch (err) {
      setError('Failed to load course details');
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      await enrollmentsAPI.enroll(id);
      fetchCourseData(); // Refresh data
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to enroll');
    }
  };

  const handleMarkComplete = async (lectureId) => {
    try {
      await lecturesAPI.markComplete(lectureId);
      // Update local state
      setCompletedLectures([...completedLectures, lectureId]);
      // Refresh enrollment data
      const progressRes = await enrollmentsAPI.getProgress(id);
      setEnrollment(progressRes.data.data.enrollment);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to mark as complete');
    }
  };

  const toggleSection = (sectionId) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }));
  };

  const getTotalLectures = () => {
    return course?.sections?.reduce((total, section) => 
      total + (section.lectures?.length || 0), 0
    ) || 0;
  };

  if (loading) {
    return <div className="loading">Loading course...</div>;
  }

  if (error || !course) {
    return <div className="error-message">{error || 'Course not found'}</div>;
  }

  const isEnrolled = !!enrollment;
  const isStudent = user?.role === 'student';

  return (
    <div className="course-details-page">
      {/* Course Header */}
      <div className="course-header">
        <div className="course-header-content">
          <h1>{course.title}</h1>
          <p className="instructor">By {course.instructor?.name}</p>
          <div className="course-meta">
            <span className="price">
              {parseFloat(course.price) > 0 
                ? `$${parseFloat(course.price).toFixed(2)}` 
                : 'Free'}
            </span>
            <span className="sections">{course.sections?.length || 0} Sections</span>
            <span className="lectures">{getTotalLectures()} Lectures</span>
          </div>
          
          {isStudent && !isEnrolled && (
            <button className="btn btn-primary btn-lg" onClick={handleEnroll}>
              Enroll Now
            </button>
          )}
          
          {isEnrolled && (
            <div className="enrollment-status">
              <div className="progress-bar large">
                <div 
                  className="progress-fill"
                  style={{ width: `${enrollment.progress}%` }}
                ></div>
              </div>
              <span className="progress-text">
                {enrollment.progress}% Complete
                {enrollment.completed && ' - Course Completed! 🎉'}
              </span>
            </div>
          )}
          
          {!isAuthenticated && (
            <button className="btn btn-primary btn-lg" onClick={() => navigate('/login')}>
              Login to Enroll
            </button>
          )}
        </div>
      </div>

      {/* Course Content */}
      <div className="course-content">
        <div className="course-main">
          {/* Description */}
          <section className="course-description">
            <h2>About This Course</h2>
            <p>{course.description || 'No description available.'}</p>
          </section>

          {/* Curriculum */}
          <section className="course-curriculum">
            <h2>Course Curriculum</h2>
            
            {course.sections?.length === 0 ? (
              <p className="no-content">No content available yet.</p>
            ) : (
              <div className="sections-accordion">
                {course.sections?.map((section, sIndex) => (
                  <div key={section.id} className="section-accordion">
                    <div 
                      className="section-header"
                      onClick={() => toggleSection(section.id)}
                    >
                      <div className="section-title">
                        <span className="expand-icon">
                          {expandedSections[section.id] ? '▼' : '▶'}
                        </span>
                        <h3>Section {sIndex + 1}: {section.title}</h3>
                      </div>
                      <span className="lecture-count">
                        {section.lectures?.length || 0} lectures
                      </span>
                    </div>
                    
                    {expandedSections[section.id] && (
                      <div className="section-content">
                        {section.lectures?.length === 0 ? (
                          <p className="no-lectures">No lectures in this section.</p>
                        ) : (
                          <ul className="lectures-list">
                            {section.lectures?.map((lecture, lIndex) => {
                              const isCompleted = completedLectures.includes(lecture.id);
                              return (
                                <li key={lecture.id} className={`lecture-item ${isCompleted ? 'completed' : ''}`}>
                                  <div className="lecture-info">
                                    <span className="lecture-number">{lIndex + 1}.</span>
                                    <span className="lecture-title">{lecture.title}</span>
                                    {isCompleted && <span className="completed-badge">✓</span>}
                                  </div>
                                  <div className="lecture-actions">
                                    {lecture.video_url && (
                                      <a 
                                        href={lecture.video_url} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="btn btn-sm btn-secondary"
                                      >
                                        Watch
                                      </a>
                                    )}
                                    {isEnrolled && !isCompleted && (
                                      <button
                                        className="btn btn-sm btn-primary"
                                        onClick={() => handleMarkComplete(lecture.id)}
                                      >
                                        Mark Complete
                                      </button>
                                    )}
                                  </div>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Sidebar */}
        <div className="course-sidebar">
          <div className="sidebar-card">
            <h3>Course Info</h3>
            <ul>
              <li>
                <strong>Instructor:</strong> {course.instructor?.name}
              </li>
              <li>
                <strong>Sections:</strong> {course.sections?.length || 0}
              </li>
              <li>
                <strong>Lectures:</strong> {getTotalLectures()}
              </li>
              <li>
                <strong>Price:</strong>{' '}
                {parseFloat(course.price) > 0 
                  ? `$${parseFloat(course.price).toFixed(2)}` 
                  : 'Free'}
              </li>
            </ul>
            
            {isStudent && !isEnrolled && (
              <button className="btn btn-primary btn-block" onClick={handleEnroll}>
                Enroll Now
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetails;
