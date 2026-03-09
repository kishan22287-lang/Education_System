import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import Home from './pages/Home';
import Courses from './pages/Courses';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import InstructorDashboard from './pages/InstructorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import CourseDetails from './pages/CourseDetails';

// Component to redirect authenticated users away from auth pages
const AuthRoute = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  
  if (isAuthenticated && user) {
    const dashboardPath = user.role === 'admin' 
      ? '/admin/dashboard' 
      : user.role === 'instructor' 
        ? '/instructor/dashboard' 
        : '/student/dashboard';
    return <Navigate to={dashboardPath} replace />;
  }
  
  return children;
};

// Component to handle root path redirect
const RootRedirect = () => {
  const { isAuthenticated, user } = useAuth();
  
  if (isAuthenticated && user) {
    const dashboardPath = user.role === 'admin' 
      ? '/admin/dashboard' 
      : user.role === 'instructor' 
        ? '/instructor/dashboard' 
        : '/student/dashboard';
    return <Navigate to={dashboardPath} replace />;
  }
  
  return <Home />;
};

function App() {
  const { loading } = useAuth();
  const location = useLocation();
  
  // Hide navbar on auth pages for clean full-page design
  const hideNavbar = ['/login', '/register'].includes(location.pathname);

  if (loading) {
    return (
      <div className="app-loading">
        <div className="spinner"></div>
        <p>Loading Believe Academy...</p>
      </div>
    );
  }

  return (
    <div className="app">
      {!hideNavbar && <Navbar />}
      <main className={`main-content ${hideNavbar ? 'no-navbar' : ''}`}>
        <Routes>
          {/* Root redirects authenticated users to dashboard */}
          <Route path="/" element={<RootRedirect />} />
          
          {/* Auth Routes - redirect to dashboard if already logged in */}
          <Route path="/login" element={<AuthRoute><Login /></AuthRoute>} />
          <Route path="/register" element={<AuthRoute><Register /></AuthRoute>} />
          
          {/* Public Course Routes */}
          <Route path="/courses" element={<Courses />} />
          <Route path="/course/:id" element={<CourseDetails />} />

          {/* Student Routes */}
          <Route
            path="/student/dashboard"
            element={
              <PrivateRoute roles={['student']}>
                <StudentDashboard />
              </PrivateRoute>
            }
          />

          {/* Instructor Routes */}
          <Route
            path="/instructor/dashboard"
            element={
              <PrivateRoute roles={['instructor']}>
                <InstructorDashboard />
              </PrivateRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <PrivateRoute roles={['admin']}>
                <AdminDashboard />
              </PrivateRoute>
            }
          />

          {/* Catch all - redirect to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
