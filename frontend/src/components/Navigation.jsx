import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navigation = () => {
  const location = useLocation();

  const getLinkStyle = (path) => ({
    textDecoration: 'none',
    color: location.pathname === path ? 'var(--primary)' : 'var(--text-muted)',
    fontWeight: '600',
    fontSize: '16px',
    padding: '8px 16px',
    borderRadius: '6px',
    backgroundColor: location.pathname === path ? 'rgba(79, 70, 229, 0.1)' : 'transparent',
    transition: 'all 0.2s ease',
  });

  return (
    <header style={{
      backgroundColor: 'var(--surface)',
      borderBottom: '1px solid var(--border)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
    }}>
      <nav style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '16px 20px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <div style={{ 
          marginRight: 'auto', 
          fontWeight: '800', 
          fontSize: '1.25rem',
          color: 'var(--text-main)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span style={{ 
            backgroundColor: 'var(--primary)', 
            color: 'white', 
            width: '32px', 
            height: '32px', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            borderRadius: '8px'
          }}>L</span>
          Library
        </div>
        <Link to="/" style={getLinkStyle('/')}>Home</Link>
        <Link to="/books" style={getLinkStyle('/books')}>Books</Link>
        <Link to="/borrow" style={getLinkStyle('/borrow')}>Borrow</Link>
      </nav>
    </header>
  );
};

export default Navigation;
