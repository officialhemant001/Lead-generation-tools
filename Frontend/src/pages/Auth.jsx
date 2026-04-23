import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, Sparkles, ArrowRight, User, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

export function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) return;
    setLoading(true);
    setError('');
    const result = await login(username, password);
    setLoading(false);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <div className="auth-orb orb-1" />
        <div className="auth-orb orb-2" />
      </div>
      <motion.div
        className="auth-card glass-strong"
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4 }}
        id="login-card"
      >
        <div className="auth-header">
          <Link to="/" className="auth-logo">
            <Sparkles size={20} /> Lead<span className="gradient-text">Genius</span>
          </Link>
          <h1>Welcome back</h1>
          <p>Sign in to access your dashboard</p>
        </div>

        {error && (
          <motion.div className="auth-error" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <AlertCircle size={16} /> {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="input-group">
            <User size={18} className="input-icon" />
            <input
              type="text" placeholder="Username" value={username}
              onChange={(e) => setUsername(e.target.value)} required id="login-username"
            />
          </div>
          <div className="input-group">
            <Lock size={18} className="input-icon" />
            <input
              type={showPass ? 'text' : 'password'} placeholder="Password" value={password}
              onChange={(e) => setPassword(e.target.value)} required id="login-password"
            />
            <button type="button" className="pass-toggle" onClick={() => setShowPass(!showPass)}>
              {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <button type="submit" className="btn-primary auth-submit" disabled={loading} id="login-submit">
            {loading ? 'Signing in...' : <>Sign In <ArrowRight size={16} /></>}
          </button>
        </form>

        <p className="auth-footer-text">
          Don't have an account? <Link to="/register" className="auth-link">Sign up free</Link>
        </p>
      </motion.div>
    </div>
  );
}

export function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) return;
    setLoading(true);
    setError('');
    const result = await signup(name, email, password);
    setLoading(false);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg"><div className="auth-orb orb-1" /><div className="auth-orb orb-2" /></div>
      <motion.div className="auth-card glass-strong" initial={{ opacity: 0, y: 30, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.4 }} id="register-card">
        <div className="auth-header">
          <Link to="/" className="auth-logo"><Sparkles size={20} /> Lead<span className="gradient-text">Genius</span></Link>
          <h1>Create your account</h1>
          <p>Start finding hiring leads with AI</p>
        </div>

        {error && (
          <motion.div className="auth-error" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <AlertCircle size={16} /> {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="input-group">
            <User size={18} className="input-icon" />
            <input type="text" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} required id="register-name" />
          </div>
          <div className="input-group">
            <Mail size={18} className="input-icon" />
            <input type="email" placeholder="Email (used as username)" value={email} onChange={(e) => setEmail(e.target.value)} required id="register-email" />
          </div>
          <div className="input-group">
            <Lock size={18} className="input-icon" />
            <input type={showPass ? 'text' : 'password'} placeholder="Create password (min 6 chars)" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} id="register-password" />
            <button type="button" className="pass-toggle" onClick={() => setShowPass(!showPass)}>
              {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <button type="submit" className="btn-primary auth-submit" disabled={loading} id="register-submit">
            {loading ? 'Creating account...' : <>Get Started <ArrowRight size={16} /></>}
          </button>
        </form>
        <p className="auth-footer-text">
          Already have an account? <Link to="/login" className="auth-link">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
}

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    setSent(true);
    setLoading(false);
  };

  return (
    <div className="auth-page">
      <div className="auth-bg"><div className="auth-orb orb-1" /><div className="auth-orb orb-2" /></div>
      <motion.div className="auth-card glass-strong" initial={{ opacity: 0, y: 30, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.4 }} id="forgot-card">
        <div className="auth-header">
          <Link to="/" className="auth-logo"><Sparkles size={20} /> Lead<span className="gradient-text">Genius</span></Link>
          <h1>{sent ? 'Check your email' : 'Reset password'}</h1>
          <p>{sent ? `We sent a reset link to ${email}` : 'Enter your email to receive a reset link'}</p>
        </div>
        {!sent ? (
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="input-group">
              <Mail size={18} className="input-icon" />
              <input type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} required id="forgot-email" />
            </div>
            <button type="submit" className="btn-primary auth-submit" disabled={loading} id="forgot-submit">
              {loading ? 'Sending...' : <>Send Reset Link <ArrowRight size={16} /></>}
            </button>
          </form>
        ) : (
          <div className="reset-success">
            <div className="success-icon">✉️</div>
            <Link to="/login" className="btn-primary auth-submit">Back to Sign In</Link>
          </div>
        )}
        <p className="auth-footer-text">
          Remember your password? <Link to="/login" className="auth-link">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
}
