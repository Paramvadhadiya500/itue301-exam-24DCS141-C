import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? (role === 'agent' ? '/agent' : '/my-parcels') : '/'} className="brand">
          <span className="brand-icon">📦</span> SwiftParcel
        </Link>
        <nav className="nav-links">
          {!token && <NavLink to="/">Login</NavLink>}
          {token && role === 'customer' && (
            <>
              <NavLink to="/book">Book Parcel</NavLink>
              <NavLink to="/my-parcels">My Parcels</NavLink>
            </>
          )}
          {token && role === 'agent' && <NavLink to="/agent">Agent Panel</NavLink>}
          {token && (
            <>
              <span className="nav-user">
                {customer?.name} <small className="role-chip">{role}</small>
              </span>
              <button className="btn btn-ghost" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
