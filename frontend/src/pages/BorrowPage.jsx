import React, { useState } from 'react';

const BorrowPage = () => {
  const [formData, setFormData] = useState({
    memberName: '',
    bookTitle: '',
    borrowDate: '',
    returnDate: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Form Submitted', formData);
    alert('Borrowing request submitted! (See console for details)');
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ marginBottom: '40px', textAlign: 'center' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '10px' }}>Borrow a Book</h1>
        <p style={{ color: 'var(--text-muted)' }}>Fill out the form below to request a book from the library.</p>
      </div>
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
        gap: '30px'
      }}>
        
        {/* Form Container */}
        <div style={{
          backgroundColor: 'var(--surface)',
          padding: '40px',
          borderRadius: '16px',
          border: '1px solid var(--border)',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05)'
        }}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Member Name</label>
              <input 
                className="form-input"
                type="text" 
                name="memberName"
                value={formData.memberName}
                onChange={handleChange}
                placeholder="e.g. John Doe"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Book Title</label>
              <input 
                className="form-input"
                type="text" 
                name="bookTitle"
                value={formData.bookTitle}
                onChange={handleChange}
                placeholder="e.g. The Great Gatsby"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Borrow Date</label>
              <input 
                className="form-input"
                type="date" 
                name="borrowDate"
                value={formData.borrowDate}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group" style={{ marginBottom: '30px' }}>
              <label className="form-label">Return Date</label>
              <input 
                className="form-input"
                type="date" 
                name="returnDate"
                value={formData.returnDate}
                onChange={handleChange}
                required
              />
            </div>
            <button type="submit" className="btn-primary">
              Submit Request
            </button>
          </form>
        </div>

        {/* Live Preview Container */}
        <div style={{
          backgroundColor: 'var(--primary)',
          color: 'white',
          padding: '40px',
          borderRadius: '16px',
          boxShadow: '0 20px 25px -5px rgba(79, 70, 229, 0.3)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          backgroundImage: 'linear-gradient(135deg, var(--primary) 0%, #4338ca 100%)'
        }}>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '24px', color: 'rgba(255,255,255,0.9)' }}>
            Live Preview
          </h3>
          
          <div style={{ marginBottom: '24px' }}>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem', marginBottom: '4px' }}>Member</p>
            <p style={{ fontSize: '1.25rem', fontWeight: '600', wordBreak: 'break-word' }}>{formData.memberName || 'Not provided'}</p>
          </div>
          
          <div style={{ marginBottom: '24px' }}>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem', marginBottom: '4px' }}>Book</p>
            <p style={{ fontSize: '1.25rem', fontWeight: '600', wordBreak: 'break-word' }}>{formData.bookTitle || 'Not selected'}</p>
          </div>

          <div style={{ display: 'flex', gap: '20px' }}>
            <div>
              <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem', marginBottom: '4px' }}>Borrow Date</p>
              <p style={{ fontWeight: '500' }}>{formData.borrowDate || '--/--/----'}</p>
            </div>
            <div>
              <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem', marginBottom: '4px' }}>Return Date</p>
              <p style={{ fontWeight: '500' }}>{formData.returnDate || '--/--/----'}</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default BorrowPage;
