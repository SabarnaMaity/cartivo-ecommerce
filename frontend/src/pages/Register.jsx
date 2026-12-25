import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import CartivoLogo from '../components/CartivoLogo';
import '../styles/auth.css';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useContext(AuthContext);
  const toast = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      const data = await res.json();
      if (res.ok) {
        toast.success('Registration successful! Please check your email for the Welcome OTP.', {
          title: 'Welcome to Cartivo',
          duration: 4600
        });
        login(data);
        navigate('/');
      } else {
        toast.error(data.message || 'Registration failed', { title: 'Could Not Register' });
      }
    } catch (error) {
      console.error(error);
      toast.error('Unable to reach server. Please check that the backend is running.', { title: 'Connection Error' });
    }
  };

  return (
    <div className="auth-container">
      <form onSubmit={handleSubmit} className="auth-form">
        <div className="auth-brand-header">
          <CartivoLogo size={42} textSize="1.6rem" />
        </div>
        <h2>Create Account</h2>
        <p className="auth-subtitle">Join Cartivo — Everything You Love, Just a Click Away.</p>
        <input type="text" placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit" className="btn">Register</button>
        <p className="auth-footer-text">Already have an account? <Link to="/login">Login</Link></p>
      </form>
    </div>
  );
};

export default Register;
