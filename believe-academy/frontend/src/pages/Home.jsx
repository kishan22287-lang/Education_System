import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { coursesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import CourseCard from '../components/CourseCard';

const Home = () => {
  const { isAuthenticated, user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = ['All', 'Programming', 'Data Science', 'Web Development', 'Design', 'Business'];

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async (searchTerm = '', category = '') => {
    try {
      setLoading(true);
      const params = { limit: 12 };
      if (searchTerm) params.search = searchTerm;
      if (category && category !== 'All') params.category = category;
      const response = await coursesAPI.getAll(params);
      setCourses(response.data.data.courses);
    } catch (err) {
      setError('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchCourses(search, activeCategory !== 'All' ? activeCategory : '');
  };

  const handleCategoryClick = (category) => {
    setActiveCategory(category);
    fetchCourses(search, category !== 'All' ? category : '');
  };

  const getDashboardLink = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'admin':
        return '/admin/dashboard';
      case 'instructor':
        return '/instructor/dashboard';
      default:
        return '/student/dashboard';
    }
  };

  const stats = [
    { value: '50K+', label: 'Students' },
    { value: '200+', label: 'Courses' },
    { value: '95%', label: 'Success Rate' },
    { value: '4.8', label: 'Avg Rating' }
  ];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-badge">🎓 #1 Online Learning Platform</div>
          <h1>Build Skills for Today, Tomorrow, and Beyond</h1>
          <p className="hero-subtitle">
            Education to future-proof your career. Join over 50,000 students learning
            from industry experts and transform your potential into success.
          </p>
          
          {!isAuthenticated ? (
            <div className="hero-buttons">
              <Link to="/register" className="btn btn-primary btn-lg">
                Start Learning for Free
              </Link>
              <Link to="/courses" className="btn btn-outline btn-lg">
                Explore Courses
              </Link>
            </div>
          ) : (
            <div className="hero-buttons">
              <Link to={getDashboardLink()} className="btn btn-primary btn-lg">
                Continue Learning
              </Link>
              <Link to="/courses" className="btn btn-outline btn-lg">
                Explore More Courses
              </Link>
            </div>
          )}

          {/* Hero Stats */}
          <div className="hero-stats">
            {stats.map((stat, index) => (
              <div key={index} className="hero-stat">
                <span className="stat-value">{stat.value}</span>
                <span className="stat-label">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="hero-image">
          <div className="hero-image-container">
            <div className="floating-card card-1">
              <span className="card-icon">🎯</span>
              <span className="card-text">Goal Oriented</span>
            </div>
            <div className="floating-card card-2">
              <span className="card-icon">📊</span>
              <span className="card-text">Track Progress</span>
            </div>
            <div className="floating-card card-3">
              <span className="card-icon">🏆</span>
              <span className="card-text">Get Certified</span>
            </div>
            <div className="hero-graphic">
              <div className="graphic-circle"></div>
              <div className="graphic-element elem-1">💻</div>
              <div className="graphic-element elem-2">📚</div>
              <div className="graphic-element elem-3">🎓</div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Filter */}
      <section className="category-section">
        <div className="category-tabs">
          {categories.map(category => (
            <button
              key={category}
              className={`category-tab ${activeCategory === category ? 'active' : ''}`}
              onClick={() => handleCategoryClick(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      {/* Search Section */}
      <section className="search-section">
        <form onSubmit={handleSearch} className="search-form">
          <div className="search-icon">🔍</div>
          <input
            type="text"
            placeholder="What do you want to learn today?"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
          <button type="submit" className="btn btn-primary">Search</button>
        </form>
      </section>

      {/* Courses Section */}
      <section className="courses-section">
        <div className="section-header">
          <h2>Featured Courses</h2>
          <p className="section-subtitle">
            Explore our most popular courses designed by industry experts
          </p>
        </div>
        
        {loading ? (
          <div className="loading">
            <div className="loading-spinner"></div>
            <p>Loading courses...</p>
          </div>
        ) : error ? (
          <div className="error-message">{error}</div>
        ) : courses.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">📭</span>
            <p>No courses found matching your criteria.</p>
            <button 
              className="btn btn-outline" 
              onClick={() => { setSearch(''); setActiveCategory('All'); fetchCourses(); }}
            >
              View All Courses
            </button>
          </div>
        ) : (
          <div className="courses-grid">
            {courses.map(course => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}

        <div className="section-footer">
          <Link to="/courses" className="btn btn-outline btn-lg">
            View All Courses →
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="section-header">
          <h2>Why Choose Believe Academy?</h2>
          <p className="section-subtitle">
            We're committed to providing the best learning experience
          </p>
        </div>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🎯</div>
            <h3>Industry-Aligned Curriculum</h3>
            <p>Courses designed in collaboration with industry leaders to ensure relevance and practical application</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">👨‍🏫</div>
            <h3>Expert Instructors</h3>
            <p>Learn from professionals with real-world experience at top companies like Google, Amazon, and Microsoft</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Progress Tracking</h3>
            <p>Monitor your learning journey with detailed progress analytics and personalized recommendations</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🏆</div>
            <h3>Recognized Certificates</h3>
            <p>Earn certificates upon completion that are valued by employers worldwide</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">💼</div>
            <h3>Career Support</h3>
            <p>Get access to job placement assistance, resume reviews, and interview preparation</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🌐</div>
            <h3>Learn Anywhere</h3>
            <p>Access courses on any device, anytime, with flexible schedules that fit your lifestyle</p>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="testimonials-section">
        <div className="section-header">
          <h2>What Our Students Say</h2>
          <p className="section-subtitle">
            Join thousands of satisfied learners achieving their goals
          </p>
        </div>
        <div className="testimonials-grid">
          <div className="testimonial-card">
            <div className="testimonial-rating">★★★★★</div>
            <p className="testimonial-text">
              "Believe Academy transformed my career. The courses are well-structured 
              and the instructors are incredibly knowledgeable. I landed my dream job 
              after completing the web development program!"
            </p>
            <div className="testimonial-author">
              <div className="author-avatar">RS</div>
              <div className="author-info">
                <span className="author-name">Rahul Sharma</span>
                <span className="author-title">Software Developer at TechCorp</span>
              </div>
            </div>
          </div>
          <div className="testimonial-card">
            <div className="testimonial-rating">★★★★★</div>
            <p className="testimonial-text">
              "The quality of content and teaching methodology is exceptional. 
              I've tried many online platforms, but Believe Academy stands out 
              with its practical approach and industry-relevant curriculum."
            </p>
            <div className="testimonial-author">
              <div className="author-avatar">PK</div>
              <div className="author-info">
                <span className="author-name">Priya Kapoor</span>
                <span className="author-title">Data Analyst at Analytics Inc</span>
              </div>
            </div>
          </div>
          <div className="testimonial-card">
            <div className="testimonial-rating">★★★★★</div>
            <p className="testimonial-text">
              "As a working professional, I needed flexible learning options. 
              Believe Academy provided exactly that, along with top-notch content 
              that helped me upskill and get promoted!"
            </p>
            <div className="testimonial-author">
              <div className="author-avatar">AV</div>
              <div className="author-info">
                <span className="author-name">Amit Verma</span>
                <span className="author-title">Product Manager at StartupHub</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-content">
          <h2>Ready to Start Your Learning Journey?</h2>
          <p>Join 50,000+ students already learning on Believe Academy</p>
          {!isAuthenticated ? (
            <Link to="/register" className="btn btn-primary btn-lg">
              Get Started for Free
            </Link>
          ) : (
            <Link to="/courses" className="btn btn-primary btn-lg">
              Explore Courses
            </Link>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-brand">
            <div className="brand-logo">🎓</div>
            <span className="brand-text">Believe Academy</span>
            <p className="footer-tagline">Empowering learners worldwide</p>
          </div>
          <div className="footer-links">
            <div className="footer-column">
              <h4>Company</h4>
              <Link to="/">About Us</Link>
              <Link to="/">Careers</Link>
              <Link to="/">Contact</Link>
            </div>
            <div className="footer-column">
              <h4>Resources</h4>
              <Link to="/courses">All Courses</Link>
              <Link to="/">Blog</Link>
              <Link to="/">Help Center</Link>
            </div>
            <div className="footer-column">
              <h4>Legal</h4>
              <Link to="/">Privacy Policy</Link>
              <Link to="/">Terms of Service</Link>
              <Link to="/">Cookie Policy</Link>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} Believe Academy. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
