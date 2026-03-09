import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardLink = () => {
    switch (user?.role) {
      case 'admin':
        return '/admin/dashboard';
      case 'instructor':
        return '/instructor/dashboard';
      default:
        return '/student/dashboard';
    }
  };

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <div className="brand-logo">🎓</div>
          <span className="brand-text">Believe Academy</span>
        </Link>

        <div className="navbar-menu">
          {/* Navigation Links */}
          <div className="nav-links">
            <Link 
              to="/" 
              className={`nav-link ${isActive('/') && !isActive('/courses') ? 'active' : ''}`}
            >
              Home
            </Link>
            <Link 
              to="/courses" 
              className={`nav-link ${isActive('/courses') ? 'active' : ''}`}
            >
              Explore Courses
            </Link>
            
            {isAuthenticated && (
              <Link 
                to={getDashboardLink()} 
                className={`nav-link ${isActive(getDashboardLink()) ? 'active' : ''}`}
              >
                My Learning
              </Link>
            )}
          </div>

          {/* Auth Section */}
          {isAuthenticated ? (
            <div className="user-menu">
              <div className="user-info">
                <span className="user-name">{user?.name}</span>
                <span className="user-role">{user?.role}</span>
              </div>
              <div 
                className="user-avatar" 
                title={user?.name}
                onClick={() => navigate(getDashboardLink())}
              >
                {getInitials(user?.name)}
              </div>
              <button onClick={handleLogout} className="btn btn-outline btn-sm">
                Logout
              </button>
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-outline btn-sm">Log In</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Join for Free</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
