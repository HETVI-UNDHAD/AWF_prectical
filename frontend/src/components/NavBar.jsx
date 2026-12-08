import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation(); // Used to highlight the active route link in amber

  if (!token) return null;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="nav-brand">SwiftParcel</div>

      <div className="nav-links">
        <Link to="/book" className={pathname === '/book' ? 'active' : ''}>
          Book
        </Link>
        <Link to="/my-parcels" className={pathname === '/my-parcels' ? 'active' : ''}>
          My Parcels
        </Link>
        {role === 'agent' && (
          <Link to="/agent" className={pathname === '/agent' ? 'active' : ''}>
            Agent
          </Link>
        )}
        <button type="button" className="nav-logout" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
}
