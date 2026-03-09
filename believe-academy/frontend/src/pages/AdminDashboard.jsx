import { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [error, setError] = useState('');
  
  // Filters
  const [userFilter, setUserFilter] = useState('');
  const [courseFilter, setCourseFilter] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, usersRes, coursesRes] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getUsers({ limit: 100 }),
        adminAPI.getCourses({ limit: 100 })
      ]);
      
      setStats(statsRes.data.data.stats);
      setUsers(usersRes.data.data.users);
      setCourses(coursesRes.data.data.courses);
    } catch (err) {
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCourseStatus = async (courseId, status) => {
    try {
      await adminAPI.updateCourseStatus(courseId, status);
      // Refresh data
      const coursesRes = await adminAPI.getCourses({ limit: 100 });
      setCourses(coursesRes.data.data.courses);
      
      // Update stats
      const statsRes = await adminAPI.getStats();
      setStats(statsRes.data.data.stats);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update course status');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      await adminAPI.deleteUser(userId);
      const usersRes = await adminAPI.getUsers({ limit: 100 });
      setUsers(usersRes.data.data.users);
      
      const statsRes = await adminAPI.getStats();
      setStats(statsRes.data.data.stats);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete user');
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (!confirm('Are you sure you want to delete this course?')) return;
    try {
      await adminAPI.deleteCourse(courseId);
      const coursesRes = await adminAPI.getCourses({ limit: 100 });
      setCourses(coursesRes.data.data.courses);
      
      const statsRes = await adminAPI.getStats();
      setStats(statsRes.data.data.stats);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete course');
    }
  };

  const filteredUsers = users.filter(u => {
    if (!userFilter) return true;
    return u.role === userFilter;
  });

  const filteredCourses = courses.filter(c => {
    if (!courseFilter) return true;
    return c.status === courseFilter;
  });

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard admin-dashboard">
      <div className="dashboard-header">
        <h1>Admin Dashboard</h1>
        <p>Welcome, {user?.name}! Manage users and courses.</p>
      </div>

      {/* Stats */}
      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-info">
              <h3>{stats.totalUsers}</h3>
              <p>Total Users</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🎓</div>
            <div className="stat-info">
              <h3>{stats.totalStudents}</h3>
              <p>Students</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">👨‍🏫</div>
            <div className="stat-info">
              <h3>{stats.totalInstructors}</h3>
              <p>Instructors</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📚</div>
            <div className="stat-info">
              <h3>{stats.totalCourses}</h3>
              <p>Total Courses</p>
            </div>
          </div>
          <div className="stat-card highlight">
            <div className="stat-icon">⏳</div>
            <div className="stat-info">
              <h3>{stats.pendingCourses}</h3>
              <p>Pending Approval</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📝</div>
            <div className="stat-info">
              <h3>{stats.totalEnrollments}</h3>
              <p>Enrollments</p>
            </div>
          </div>
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      {/* Tabs */}
      <div className="tabs">
        <button
          className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button
          className={`tab ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          Users ({users.length})
        </button>
        <button
          className={`tab ${activeTab === 'courses' ? 'active' : ''}`}
          onClick={() => setActiveTab('courses')}
        >
          Courses ({courses.length})
        </button>
        <button
          className={`tab ${activeTab === 'pending' ? 'active' : ''}`}
          onClick={() => setActiveTab('pending')}
        >
          Pending Courses ({stats?.pendingCourses || 0})
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'overview' && (
          <div className="overview-section">
            <div className="recent-section">
              <h3>Recent Activity</h3>
              <p>Quick overview of your platform activity</p>
              
              <div className="overview-grid">
                <div className="overview-card">
                  <h4>Platform Summary</h4>
                  <ul>
                    <li>Total registered users: <strong>{stats?.totalUsers}</strong></li>
                    <li>Active courses: <strong>{stats?.approvedCourses}</strong></li>
                    <li>Pending approval: <strong>{stats?.pendingCourses}</strong></li>
                    <li>Total enrollments: <strong>{stats?.totalEnrollments}</strong></li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="users-section">
            <div className="filter-bar">
              <select 
                value={userFilter} 
                onChange={(e) => setUserFilter(e.target.value)}
              >
                <option value="">All Roles</option>
                <option value="student">Students</option>
                <option value="instructor">Instructors</option>
                <option value="admin">Admins</option>
              </select>
            </div>

            <div className="data-table">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(u => (
                    <tr key={u.id}>
                      <td>{u.id}</td>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td>
                        <span className={`role-badge role-${u.role}`}>
                          {u.role}
                        </span>
                      </td>
                      <td>{new Date(u.created_at).toLocaleDateString()}</td>
                      <td>
                        {u.id !== user.id && (
                          <button 
                            className="btn btn-sm btn-danger"
                            onClick={() => handleDeleteUser(u.id)}
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'courses' && (
          <div className="courses-section">
            <div className="filter-bar">
              <select 
                value={courseFilter} 
                onChange={(e) => setCourseFilter(e.target.value)}
              >
                <option value="">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            <div className="data-table">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Title</th>
                    <th>Instructor</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Enrollments</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCourses.map(course => (
                    <tr key={course.id}>
                      <td>{course.id}</td>
                      <td>{course.title}</td>
                      <td>{course.instructor?.name}</td>
                      <td>${parseFloat(course.price || 0).toFixed(2)}</td>
                      <td>
                        <span className={`status-badge status-${course.status}`}>
                          {course.status}
                        </span>
                      </td>
                      <td>{course.enrollmentCount || 0}</td>
                      <td className="actions">
                        {course.status === 'pending' && (
                          <>
                            <button 
                              className="btn btn-sm btn-success"
                              onClick={() => handleUpdateCourseStatus(course.id, 'approved')}
                            >
                              Approve
                            </button>
                            <button 
                              className="btn btn-sm btn-warning"
                              onClick={() => handleUpdateCourseStatus(course.id, 'rejected')}
                            >
                              Reject
                            </button>
                          </>
                        )}
                        <button 
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDeleteCourse(course.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'pending' && (
          <div className="pending-section">
            <h3>Courses Pending Approval</h3>
            
            {courses.filter(c => c.status === 'pending').length === 0 ? (
              <div className="empty-state">
                <p>No courses pending approval.</p>
              </div>
            ) : (
              <div className="pending-courses">
                {courses.filter(c => c.status === 'pending').map(course => (
                  <div key={course.id} className="pending-card">
                    <div className="pending-info">
                      <h4>{course.title}</h4>
                      <p className="instructor">By: {course.instructor?.name}</p>
                      <p className="description">{course.description || 'No description'}</p>
                      <p className="price">Price: ${parseFloat(course.price || 0).toFixed(2)}</p>
                    </div>
                    <div className="pending-actions">
                      <button 
                        className="btn btn-success"
                        onClick={() => handleUpdateCourseStatus(course.id, 'approved')}
                      >
                        ✓ Approve
                      </button>
                      <button 
                        className="btn btn-danger"
                        onClick={() => handleUpdateCourseStatus(course.id, 'rejected')}
                      >
                        ✗ Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
