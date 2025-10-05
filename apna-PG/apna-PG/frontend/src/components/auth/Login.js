import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FaHome, FaEye, FaEyeSlash } from 'react-icons/fa';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    // Only clear field-specific error, not submit error
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    try {
      const result = await login(formData);
      console.log(" login result:", result);

      if (result.success) {
        navigate('/dashboard');
      } else {
        setErrors({
          submit: result.error || 'Login failed. Please check your credentials.',
        });
      }
    } catch (err) {
      console.error('Unexpected login error:', err);
      setErrors({
        submit: 'Something went wrong. Please try again later.',
      });
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div
          className="auth-header"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div
            className="logo"
            style={{ fontSize: '3rem', color: '#007bff', marginBottom: '10px' }}
          >
            <FaHome />
          </div>
          <h2>Welcome back to Apna PG</h2>
          <p>Sign in to your account to manage your PG listings</p>
        </div>

        {/* Display global error */}
        {errors.submit && (
          <div
            style={{
              padding: '12px',
              background: '#ffebee',
              border: '1px solid #ef5350',
              borderRadius: '5px',
              marginBottom: '15px',
              color: '#c62828',
              fontSize: '14px',
              fontWeight: '500',
              textAlign: 'center',
            }}
          >
            ⚠️ {errors.submit}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="owner@example.com"
              value={formData.email}
              onChange={handleChange}
              style={{
                borderColor: errors.email ? '#f44336' : '#ddd',
              }}
              disabled={loading}
            />
            {errors.email && (
              <span style={{ color: '#f44336', fontSize: '14px', marginTop: '5px', display: 'block' }}>
                {errors.email}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="password-input-container">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                style={{
                  borderColor: errors.password ? '#f44336' : '#ddd',
                }}
                disabled={loading}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                disabled={loading}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
            {errors.password && (
              <span style={{ color: '#f44336', fontSize: '14px', marginTop: '5px', display: 'block' }}>
                {errors.password}
              </span>
            )}
          </div>

          <button type="submit" disabled={loading} className="auth-button">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Don't have an account? <Link to="/register">Register as PG Owner</Link>
          </p>
          <Link to="/" className="back-link">
            ← Back to PG Search
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
