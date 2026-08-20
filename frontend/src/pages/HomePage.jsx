import React from 'react';
import { Link } from 'react-router-dom';

const HomePage = () => {
  return (
    <div style={{
      textAlign: 'center',
      padding: '80px 20px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '60vh'
    }}>
      <div style={{
        display: 'inline-block',
        padding: '8px 16px',
        backgroundColor: 'rgba(79, 70, 229, 0.1)',
        color: 'var(--primary)',
        borderRadius: '20px',
        fontWeight: '600',
        fontSize: '14px',
        marginBottom: '24px'
      }}>
        ITUE301 Practical Exam
      </div>
      <h1 style={{
        fontSize: 'clamp(2.5rem, 5vw, 4.5rem)',
        fontWeight: '800',
        letterSpacing: '-0.02em',
        color: 'var(--text-main)',
        marginBottom: '24px',
        maxWidth: '900px',
        lineHeight: '1.1'
      }}>
        Library Book <br/>
        <span style={{
          background: 'linear-gradient(135deg, var(--primary) 0%, #a855f7 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          Management System
        </span>
      </h1>
      <p style={{
        fontSize: '1.25rem',
        color: 'var(--text-muted)',
        maxWidth: '600px',
        marginBottom: '40px',
        lineHeight: '1.6'
      }}>
        A modern digital solution to seamlessly manage books, members, and track borrowing records efficiently.
      </p>
      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link to="/books" style={{
          padding: '16px 32px',
          backgroundColor: 'var(--primary)',
          color: 'white',
          textDecoration: 'none',
          borderRadius: '8px',
          fontWeight: '600',
          fontSize: '1.1rem',
          transition: 'all 0.2s',
          boxShadow: '0 4px 6px -1px rgba(79, 70, 229, 0.2)'
        }}>
          View Catalog
        </Link>
        <Link to="/borrow" style={{
          padding: '16px 32px',
          backgroundColor: 'var(--surface)',
          color: 'var(--text-main)',
          textDecoration: 'none',
          borderRadius: '8px',
          fontWeight: '600',
          fontSize: '1.1rem',
          transition: 'all 0.2s',
          border: '1px solid var(--border)',
          boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
        }}>
          Borrow a Book
        </Link>
      </div>
    </div>
  );
};

export default HomePage;
