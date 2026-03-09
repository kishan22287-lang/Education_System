import { useState, useEffect } from 'react';
import { coursesAPI } from '../services/api';
import CourseCard from '../components/CourseCard';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeLevel, setActiveLevel] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  const categories = ['All', 'Programming', 'Data Science', 'Web Development', 'Design', 'Business', 'Marketing'];
  const levels = ['All', 'Beginner', 'Intermediate', 'Advanced'];

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await coursesAPI.getAll({ limit: 50 });
      setCourses(response.data.data.courses);
    } catch (err) {
      setError('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    // Filter will happen client-side for now
  };

  // Filter and sort courses
  const filteredCourses = courses.filter(course => {
    const matchesSearch = !search || 
      course.title.toLowerCase().includes(search.toLowerCase()) ||
      course.description?.toLowerCase().includes(search.toLowerCase());
    
    const matchesCategory = activeCategory === 'All' || 
      course.category?.toLowerCase() === activeCategory.toLowerCase();
    
    const matchesLevel = activeLevel === 'All' || 
      course.level?.toLowerCase() === activeLevel.toLowerCase();
    
    return matchesSearch && matchesCategory && matchesLevel;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        return parseFloat(a.price) - parseFloat(b.price);
      case 'price-high':
        return parseFloat(b.price) - parseFloat(a.price);
      case 'title':
        return a.title.localeCompare(b.title);
      default:
        return new Date(b.createdAt) - new Date(a.createdAt);
    }
  });

  return (
    <div className="courses-page">
      {/* Page Header */}
      <div className="page-header">
        <h1>Explore Courses</h1>
        <p>Find the perfect course to advance your career</p>
      </div>

      {/* Filters Section */}
      <div className="filters-section">
        {/* Search */}
        <form onSubmit={handleSearch} className="search-form">
          <div className="search-icon">🔍</div>
          <input
            type="text"
            placeholder="Search courses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
        </form>

        {/* Filter Controls */}
        <div className="filter-controls">
          {/* Category Filter */}
          <div className="filter-group">
            <label>Category:</label>
            <select 
              value={activeCategory} 
              onChange={(e) => setActiveCategory(e.target.value)}
              className="filter-select"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Level Filter */}
          <div className="filter-group">
            <label>Level:</label>
            <select 
              value={activeLevel} 
              onChange={(e) => setActiveLevel(e.target.value)}
              className="filter-select"
            >
              {levels.map(level => (
                <option key={level} value={level}>{level}</option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div className="filter-group">
            <label>Sort by:</label>
            <select 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
              className="filter-select"
            >
              <option value="newest">Newest First</option>
              <option value="title">Title A-Z</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Info */}
      <div className="results-info">
        <span className="results-count">
          {filteredCourses.length} course{filteredCourses.length !== 1 ? 's' : ''} found
        </span>
        {(activeCategory !== 'All' || activeLevel !== 'All' || search) && (
          <button 
            className="btn btn-text" 
            onClick={() => { setSearch(''); setActiveCategory('All'); setActiveLevel('All'); }}
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Course Grid */}
      {loading ? (
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Loading courses...</p>
        </div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : filteredCourses.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">📭</span>
          <h3>No courses found</h3>
          <p>Try adjusting your filters or search term</p>
          <button 
            className="btn btn-primary" 
            onClick={() => { setSearch(''); setActiveCategory('All'); setActiveLevel('All'); }}
          >
            View All Courses
          </button>
        </div>
      ) : (
        <div className="courses-grid">
          {filteredCourses.map(course => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Courses;
