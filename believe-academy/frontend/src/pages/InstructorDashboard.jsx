import { useState, useEffect } from 'react';
import { coursesAPI, sectionsAPI, lecturesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const InstructorDashboard = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('courses');
  
  // Form states
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [showSectionForm, setShowSectionForm] = useState(false);
  const [showLectureForm, setShowLectureForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedSection, setSelectedSection] = useState(null);
  
  const [courseForm, setCourseForm] = useState({
    title: '',
    description: '',
    price: ''
  });
  
  const [sectionForm, setSectionForm] = useState({
    title: '',
    course_id: ''
  });
  
  const [lectureForm, setLectureForm] = useState({
    title: '',
    video_url: '',
    section_id: ''
  });

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await coursesAPI.getInstructorCourses({ limit: 50 });
      setCourses(response.data.data.courses);
    } catch (err) {
      setError('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  // Course handlers
  const handleCourseSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCourse) {
        await coursesAPI.update(editingCourse.id, courseForm);
      } else {
        await coursesAPI.create(courseForm);
      }
      setCourseForm({ title: '', description: '', price: '' });
      setShowCourseForm(false);
      setEditingCourse(null);
      fetchCourses();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save course');
    }
  };

  const handleEditCourse = (course) => {
    setEditingCourse(course);
    setCourseForm({
      title: course.title,
      description: course.description || '',
      price: course.price || ''
    });
    setShowCourseForm(true);
  };

  const handleDeleteCourse = async (courseId) => {
    if (!confirm('Are you sure you want to delete this course?')) return;
    try {
      await coursesAPI.delete(courseId);
      fetchCourses();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete course');
    }
  };

  // Section handlers
  const handleSectionSubmit = async (e) => {
    e.preventDefault();
    try {
      await sectionsAPI.create({
        ...sectionForm,
        course_id: selectedCourse.id
      });
      setSectionForm({ title: '', course_id: '' });
      setShowSectionForm(false);
      fetchCourseDetails(selectedCourse.id);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create section');
    }
  };

  const handleDeleteSection = async (sectionId) => {
    if (!confirm('Are you sure you want to delete this section?')) return;
    try {
      await sectionsAPI.delete(sectionId);
      fetchCourseDetails(selectedCourse.id);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete section');
    }
  };

  // Lecture handlers
  const handleLectureSubmit = async (e) => {
    e.preventDefault();
    try {
      await lecturesAPI.create({
        ...lectureForm,
        section_id: selectedSection.id
      });
      setLectureForm({ title: '', video_url: '', section_id: '' });
      setShowLectureForm(false);
      fetchCourseDetails(selectedCourse.id);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create lecture');
    }
  };

  const handleDeleteLecture = async (lectureId) => {
    if (!confirm('Are you sure you want to delete this lecture?')) return;
    try {
      await lecturesAPI.delete(lectureId);
      fetchCourseDetails(selectedCourse.id);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete lecture');
    }
  };

  const fetchCourseDetails = async (courseId) => {
    try {
      const response = await coursesAPI.getById(courseId);
      setSelectedCourse(response.data.data.course);
    } catch (err) {
      alert('Failed to load course details');
    }
  };

  const getStats = () => {
    const approvedCourses = courses.filter(c => c.status === 'approved').length;
    const pendingCourses = courses.filter(c => c.status === 'pending').length;
    const totalEnrollments = courses.reduce((sum, c) => sum + (c.enrollmentsCount || 0), 0);
    return { approvedCourses, pendingCourses, totalEnrollments };
  };

  const stats = getStats();

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Instructor Dashboard</h1>
        <p>Welcome, {user?.name}! Manage your courses and content.</p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📚</div>
          <div className="stat-info">
            <h3>{courses.length}</h3>
            <p>Total Courses</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-info">
            <h3>{stats.approvedCourses}</h3>
            <p>Approved</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⏳</div>
          <div className="stat-info">
            <h3>{stats.pendingCourses}</h3>
            <p>Pending</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-info">
            <h3>{stats.totalEnrollments}</h3>
            <p>Enrollments</p>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Main Content */}
      {!selectedCourse ? (
        <div className="courses-management">
          <div className="section-header">
            <h2>My Courses</h2>
            <button 
              className="btn btn-primary"
              onClick={() => {
                setEditingCourse(null);
                setCourseForm({ title: '', description: '', price: '' });
                setShowCourseForm(true);
              }}
            >
              + Create Course
            </button>
          </div>

          {/* Course Form Modal */}
          {showCourseForm && (
            <div className="modal-overlay">
              <div className="modal">
                <h3>{editingCourse ? 'Edit Course' : 'Create New Course'}</h3>
                <form onSubmit={handleCourseSubmit}>
                  <div className="form-group">
                    <label>Title</label>
                    <input
                      type="text"
                      value={courseForm.title}
                      onChange={(e) => setCourseForm({...courseForm, title: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <textarea
                      value={courseForm.description}
                      onChange={(e) => setCourseForm({...courseForm, description: e.target.value})}
                      rows="4"
                    />
                  </div>
                  <div className="form-group">
                    <label>Price ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={courseForm.price}
                      onChange={(e) => setCourseForm({...courseForm, price: e.target.value})}
                    />
                  </div>
                  <div className="modal-actions">
                    <button type="button" className="btn btn-secondary" onClick={() => setShowCourseForm(false)}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary">
                      {editingCourse ? 'Update' : 'Create'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Courses List */}
          {courses.length === 0 ? (
            <div className="empty-state">
              <p>You haven't created any courses yet.</p>
            </div>
          ) : (
            <div className="courses-table">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Sections</th>
                    <th>Enrollments</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map(course => (
                    <tr key={course.id}>
                      <td>{course.title}</td>
                      <td>${parseFloat(course.price || 0).toFixed(2)}</td>
                      <td>
                        <span className={`status-badge status-${course.status}`}>
                          {course.status}
                        </span>
                      </td>
                      <td>{course.sectionsCount || 0}</td>
                      <td>{course.enrollmentsCount || 0}</td>
                      <td className="actions">
                        <button 
                          className="btn btn-sm btn-secondary"
                          onClick={() => fetchCourseDetails(course.id)}
                        >
                          Manage
                        </button>
                        <button 
                          className="btn btn-sm btn-secondary"
                          onClick={() => handleEditCourse(course)}
                        >
                          Edit
                        </button>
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
          )}
        </div>
      ) : (
        // Course Detail View
        <div className="course-detail-management">
          <div className="section-header">
            <button className="btn btn-secondary" onClick={() => setSelectedCourse(null)}>
              ← Back to Courses
            </button>
            <h2>{selectedCourse.title}</h2>
          </div>

          {/* Sections */}
          <div className="sections-management">
            <div className="section-header">
              <h3>Sections</h3>
              <button 
                className="btn btn-primary"
                onClick={() => setShowSectionForm(true)}
              >
                + Add Section
              </button>
            </div>

            {/* Section Form Modal */}
            {showSectionForm && (
              <div className="modal-overlay">
                <div className="modal">
                  <h3>Add New Section</h3>
                  <form onSubmit={handleSectionSubmit}>
                    <div className="form-group">
                      <label>Section Title</label>
                      <input
                        type="text"
                        value={sectionForm.title}
                        onChange={(e) => setSectionForm({...sectionForm, title: e.target.value})}
                        required
                      />
                    </div>
                    <div className="modal-actions">
                      <button type="button" className="btn btn-secondary" onClick={() => setShowSectionForm(false)}>
                        Cancel
                      </button>
                      <button type="submit" className="btn btn-primary">Add Section</button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Lecture Form Modal */}
            {showLectureForm && (
              <div className="modal-overlay">
                <div className="modal">
                  <h3>Add New Lecture</h3>
                  <form onSubmit={handleLectureSubmit}>
                    <div className="form-group">
                      <label>Lecture Title</label>
                      <input
                        type="text"
                        value={lectureForm.title}
                        onChange={(e) => setLectureForm({...lectureForm, title: e.target.value})}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Video URL</label>
                      <input
                        type="url"
                        value={lectureForm.video_url}
                        onChange={(e) => setLectureForm({...lectureForm, video_url: e.target.value})}
                        placeholder="https://..."
                      />
                    </div>
                    <div className="modal-actions">
                      <button type="button" className="btn btn-secondary" onClick={() => setShowLectureForm(false)}>
                        Cancel
                      </button>
                      <button type="submit" className="btn btn-primary">Add Lecture</button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Sections List */}
            {selectedCourse.sections?.length === 0 ? (
              <div className="empty-state">
                <p>No sections yet. Add a section to start building your course.</p>
              </div>
            ) : (
              <div className="sections-list">
                {selectedCourse.sections?.map((section, index) => (
                  <div key={section.id} className="section-item">
                    <div className="section-header-row">
                      <h4>Section {index + 1}: {section.title}</h4>
                      <div className="section-actions">
                        <button 
                          className="btn btn-sm btn-primary"
                          onClick={() => {
                            setSelectedSection(section);
                            setShowLectureForm(true);
                          }}
                        >
                          + Lecture
                        </button>
                        <button 
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDeleteSection(section.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                    
                    {/* Lectures */}
                    {section.lectures?.length > 0 && (
                      <ul className="lectures-list">
                        {section.lectures.map((lecture, lIndex) => (
                          <li key={lecture.id} className="lecture-item">
                            <span>{lIndex + 1}. {lecture.title}</span>
                            {lecture.video_url && (
                              <a href={lecture.video_url} target="_blank" rel="noopener noreferrer">
                                🎬
                              </a>
                            )}
                            <button 
                              className="btn btn-sm btn-danger"
                              onClick={() => handleDeleteLecture(lecture.id)}
                            >
                              ×
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default InstructorDashboard;
