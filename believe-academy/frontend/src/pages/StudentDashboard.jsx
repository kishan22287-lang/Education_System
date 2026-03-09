import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { enrollmentsAPI, coursesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import CourseCard from '../components/CourseCard';
import EnrollmentModal from '../components/EnrollmentModal';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [availableCourses, setAvailableCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('enrolled');
  const [error, setError] = useState('');
  
  // Enrollment modal state
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [enrollmentsRes, coursesRes] = await Promise.all([
        enrollmentsAPI.getMyCourses(),
        coursesAPI.getAll({ limit: 20 })
      ]);
      
      setEnrollments(enrollmentsRes.data.data.enrollments);
      setAvailableCourses(coursesRes.data.data.courses);
    } catch (err) {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = (course) => {
    setSelectedCourse(course);
    setIsModalOpen(true);
  };

  const handleConfirmEnrollment = async () => {
    if (!selectedCourse) return;
    
    try {
      await enrollmentsAPI.enroll(selectedCourse.id);
      setIsModalOpen(false);
      setSelectedCourse(null);
      fetchData(); // Refresh data
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to enroll in course');
      setIsModalOpen(false);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedCourse(null);
  };

  const getStats = () => {
    const completedCourses = enrollments.filter(e => e.completed).length;
    const inProgressCourses = enrollments.filter(e => !e.completed).length;
    const avgProgress = enrollments.length > 0
      ? Math.round(enrollments.reduce((sum, e) => sum + e.progress, 0) / enrollments.length)
      : 0;

    return { completedCourses, inProgressCourses, avgProgress };
  };

  const stats = getStats();
  const enrolledCourseIds = enrollments.map(e => e.course_id);

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Welcome, {user?.name}!</h1>
        <p>Track your learning progress and explore new courses</p>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📚</div>
          <div className="stat-info">
            <h3>{enrollments.length}</h3>
            <p>Enrolled Courses</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🎯</div>
          <div className="stat-info">
            <h3>{stats.inProgressCourses}</h3>
            <p>In Progress</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-info">
            <h3>{stats.completedCourses}</h3>
            <p>Completed</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-info">
            <h3>{stats.avgProgress}%</h3>
            <p>Avg. Progress</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button
          className={`tab ${activeTab === 'enrolled' ? 'active' : ''}`}
          onClick={() => setActiveTab('enrolled')}
        >
          My Courses ({enrollments.length})
        </button>
        <button
          className={`tab ${activeTab === 'browse' ? 'active' : ''}`}
          onClick={() => setActiveTab('browse')}
        >
          Browse Courses
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Content */}
      <div className="tab-content">
        {activeTab === 'enrolled' ? (
          <div className="enrolled-courses">
            {enrollments.length === 0 ? (
              <div className="empty-state">
                <p>You haven't enrolled in any courses yet.</p>
                <button 
                  className="btn btn-primary"
                  onClick={() => setActiveTab('browse')}
                >
                  Browse Courses
                </button>
              </div>
            ) : (
              <div className="courses-list">
                {enrollments.map(enrollment => (
                  <div key={enrollment.id} className="enrollment-card">
                    <div className="enrollment-info">
                      <h3>{enrollment.course?.title}</h3>
                      <p>By {enrollment.course?.instructor?.name}</p>
                      <div className="progress-bar">
                        <div 
                          className="progress-fill"
                          style={{ width: `${enrollment.progress}%` }}
                        ></div>
                      </div>
                      <span className="progress-text">
                        {enrollment.progress}% Complete
                        {enrollment.completed && ' ✅'}
                      </span>
                    </div>
                    <Link 
                      to={`/course/${enrollment.course_id}`}
                      className="btn btn-primary"
                    >
                      Continue Learning
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="browse-courses">
            {availableCourses.length === 0 ? (
              <div className="empty-state">
                <p>No courses available at the moment.</p>
              </div>
            ) : (
              <div className="courses-grid">
                {availableCourses.map(course => (
                  <CourseCard 
                    key={course.id} 
                    course={course}
                    isEnrolled={enrolledCourseIds.includes(course.id)}
                    onEnroll={handleEnroll}
                    showEnrollButton={true}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Enrollment Modal */}
      <EnrollmentModal
        course={selectedCourse}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onConfirm={handleConfirmEnrollment}
      />
    </div>
  );
};

export default StudentDashboard;
