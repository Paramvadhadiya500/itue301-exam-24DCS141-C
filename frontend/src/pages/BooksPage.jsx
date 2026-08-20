import React, { useState, useEffect } from 'react';
import BookCard from '../components/BookCard';

const BooksPage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Task 4: Fetch from Express API
  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/v1/books');
        if (!response.ok) {
          throw new Error('Failed to fetch books');
        }
        const result = await response.json();
        setData(result);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };
    
    fetchBooks();
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
      <div style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>Loading library catalog...</div>
    </div>
  );
  
  if (error) return (
    <div style={{ backgroundColor: 'var(--danger-bg)', color: 'var(--danger)', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
      Error loading books: {error}
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: '40px' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '10px' }}>Library Catalog</h1>
        <p style={{ color: 'var(--text-muted)' }}>Browse our collection of books and their availability.</p>
      </div>
      
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
        gap: '24px'
      }}>
        {data.map((book) => (
          <BookCard
            key={book._id || book.title}
            title={book.title}
            author={book.author}
            category={book.category}
            available={book.available}
          />
        ))}
      </div>
    </div>
  );
};

export default BooksPage;
