import React from 'react';

const BookCard = ({ title, author, category, available }) => {
  return (
    <div style={{
      backgroundColor: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: '16px',
      padding: '24px',
      transition: 'all 0.3s ease',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
      position: 'relative',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      height: '100%'
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = 'translateY(-4px)';
      e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)';
      e.currentTarget.style.borderColor = 'var(--primary)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)';
      e.currentTarget.style.borderColor = 'var(--border)';
    }}
    >
      {/* Top indicator line based on availability */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '4px',
        backgroundColor: available ? 'var(--success)' : 'var(--danger)'
      }}></div>

      <div style={{
        display: 'inline-block',
        padding: '4px 12px',
        backgroundColor: 'var(--bg-color)',
        borderRadius: '20px',
        fontSize: '12px',
        fontWeight: '600',
        color: 'var(--text-muted)',
        marginBottom: '16px',
        alignSelf: 'flex-start'
      }}>
        {category}
      </div>
      
      <h3 style={{
        fontSize: '1.25rem',
        marginBottom: '8px',
        color: 'var(--text-main)',
        lineHeight: '1.4'
      }}>{title}</h3>
      
      <p style={{
        color: 'var(--text-muted)',
        marginBottom: '24px',
        fontSize: '0.95rem',
        flexGrow: 1
      }}>By {author}</p>
      
      <div style={{
        display: 'flex',
        alignItems: 'center',
        padding: '12px',
        borderRadius: '8px',
        backgroundColor: available ? 'var(--success-bg)' : 'var(--danger-bg)',
        border: `1px solid ${available ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`
      }}>
        <span style={{
          display: 'inline-block',
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          backgroundColor: available ? 'var(--success)' : 'var(--danger)',
          marginRight: '8px'
        }}></span>
        <span style={{ 
          color: available ? '#065f46' : '#991b1b', 
          fontWeight: '600',
          fontSize: '0.9rem'
        }}>
          {available ? 'Available Now →' : 'Currently Unavailable'}
        </span>
      </div>
    </div>
  );
};

export default BookCard;
