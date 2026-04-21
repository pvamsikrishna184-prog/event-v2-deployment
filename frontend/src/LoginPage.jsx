import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mail, Lock, User, Sparkles, Eye, EyeOff, 
  Github, Twitter, Facebook, ArrowRight, CheckCircle,
  Calendar, Users, Trophy, Code, Zap, Globe,
  ChevronRight, X, AlertCircle
} from 'lucide-react';
import { isValidPassword, PASSWORD_RULE_MESSAGE } from './utils/passwordValidation';
import { supabase } from './supabaseClient';

const LoginPage = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [userType, setUserType] = useState('attendee'); // 'attendee' or 'host'
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    // Supabase handles session natively
  }, []);

  const validateForm = () => {
    const newErrors = {};

    if (!isLogin) {
      if (!formData.name.trim()) {
        newErrors.name = 'Name is required';
      } else if (formData.name.length < 2) {
        newErrors.name = 'Name must be at least 2 characters';
      }
    }

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (!isValidPassword(formData.password)) {
      newErrors.password = PASSWORD_RULE_MESSAGE;
    }

    if (!isLogin && formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!isLogin && !formData.agreeTerms) {
      newErrors.agreeTerms = 'You must agree to the terms';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setIsLoading(true);
    setErrors({});
    
    if (isLogin) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      });

      if (error) {
        setErrors({ general: error.message });
      } else {
        setSuccessMessage('Login successful! Redirecting...');
        setTimeout(() => {
          onLogin({
            ...data.user,
            type: data.user.user_metadata?.userType || 'attendee'
          });
        }, 1500);
      }
    } else {
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            full_name: formData.name,
            userType: userType
          }
        }
      });
      
      if (error) {
        setErrors({ general: error.message });
      } else {
        setSuccessMessage('Account created successfully! Check your email or try logging in.');
        setTimeout(() => {
          setIsLogin(true);
          setFormData(prev => ({ ...prev, password: '', confirmPassword: '', agreeTerms: false }));
          setSuccessMessage('');
        }, 3000);
      }
    }
    
    setIsLoading(false);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  return (
    <div className="login-container">
      <div className="login-background">
        <div className="liquid-blob blob-1"></div>
        <div className="liquid-blob blob-2"></div>
        <div className="liquid-blob blob-3"></div>
        <div className="gradient-overlay"></div>
        <div className="noise-texture"></div>
      </div>
      <div className="login-wrapper">
        <motion.div className="login-brand-section" initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }}>
          <div className="brand-header">
            <motion.div className="brand-logo-large" whileHover={{ rotate: 360 }} transition={{ duration: 0.8 }}><Sparkles size={48} /></motion.div>
            <h1 className="brand-name-large">Evnt<span className="brand-highlight">Sphere</span></h1>
          </div>
          <p className="brand-tagline">Your gateway to extraordinary events, competitions, and opportunities worldwide</p>
          <div className="feature-grid">
            {[
              { icon: <Calendar />, title: '10,000+ Events', desc: 'Global opportunities' },
              { icon: <Users />, title: '500K+ Participants', desc: 'Growing community' },
              { icon: <Trophy />, title: '$5M+ Prize Pool', desc: 'Win big' },
              { icon: <Code />, title: 'All Categories', desc: 'Hackathons to workshops' }
            ].map((feature, index) => (
              <motion.div key={index} className="feature-item" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + index * 0.1 }}>
                <div className="feature-icon">{feature.icon}</div>
                <div><h4>{feature.title}</h4><p>{feature.desc}</p></div>
              </motion.div>
            ))}
          </div>
          <div className="testimonial-card">
            <p className="testimonial-text">"EventHorizon helped me discover the hackathon that changed my career. The platform is absolutely stunning!"</p>
            <div className="testimonial-author">
              <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Alex" alt="User" />
              <div><strong>Alex Chen</strong><span>3x Hackathon Winner</span></div>
            </div>
          </div>
        </motion.div>
        <motion.div className="login-form-section" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }}>
          <div className="form-container">
            <div className="form-toggle">
              <motion.button className={`toggle-btn ${isLogin ? 'active' : ''}`} onClick={() => setIsLogin(true)} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>Login</motion.button>
              <motion.button className={`toggle-btn ${!isLogin ? 'active' : ''}`} onClick={() => setIsLogin(false)} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>Sign Up</motion.button>
            </div>
            <AnimatePresence mode="wait">
              {!isLogin && (
                <motion.div className="user-type-selector" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                  <p className="selector-label">Join as:</p>
                  <div className="user-type-options">
                    <motion.button className={`user-type-card ${userType === 'attendee' ? 'active' : ''}`} onClick={() => setUserType('attendee')} whileHover={{ y: -5 }} whileTap={{ scale: 0.98 }}>
                      <Users size={24} /><div><h4>Attendee</h4><p>Discover & join events</p></div>{userType === 'attendee' && <CheckCircle size={20} className="selected-icon" />}
                    </motion.button>
                    <motion.button className={`user-type-card ${userType === 'host' ? 'active' : ''}`} onClick={() => setUserType('host')} whileHover={{ y: -5 }} whileTap={{ scale: 0.98 }}>
                      <Calendar size={24} /><div><h4>Host</h4><p>Create & manage events</p></div>{userType === 'host' && <CheckCircle size={20} className="selected-icon" />}
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <AnimatePresence>{successMessage && <motion.div className="success-message" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}><CheckCircle size={20} /><span>{successMessage}</span></motion.div>}</AnimatePresence>
            <AnimatePresence>{errors.general && <motion.div className="error-message" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}><AlertCircle size={20} /><span>{errors.general}</span></motion.div>}</AnimatePresence>
            <form onSubmit={handleSubmit} className="auth-form">
              <AnimatePresence mode="wait">
                {!isLogin && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                    <div className="form-group"><label><User size={18} /><span>Full Name</span></label><input type="text" name="name" value={formData.name} onChange={handleInputChange} placeholder="Enter your full name" className={errors.name ? 'error' : ''} />{errors.name && <span className="field-error">{errors.name}</span>}</div>
                  </motion.div>
                )}
              </AnimatePresence>
              <div className="form-group"><label><Mail size={18} /><span>Email Address</span></label><input type="email" name="email" value={formData.email} onChange={handleInputChange} placeholder="Enter your email" className={errors.email ? 'error' : ''} />{errors.email && <span className="field-error">{errors.email}</span>}</div>
              <div className="form-group"><label><Lock size={18} /><span>Password</span></label><div className="password-input-wrapper"><input type={showPassword ? 'text' : 'password'} name="password" value={formData.password} onChange={handleInputChange} minLength={8} title={PASSWORD_RULE_MESSAGE} placeholder="Enter your password" className={errors.password ? 'error' : ''} /><button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>{errors.password && <span className="field-error">{errors.password}</span>}</div>
              <AnimatePresence mode="wait">
                {!isLogin && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                    <div className="form-group"><label><Lock size={18} /><span>Confirm Password</span></label><input type={showPassword ? 'text' : 'password'} name="confirmPassword" value={formData.confirmPassword} onChange={handleInputChange} minLength={8} title={PASSWORD_RULE_MESSAGE} placeholder="Confirm your password" className={errors.confirmPassword ? 'error' : ''} />{errors.confirmPassword && <span className="field-error">{errors.confirmPassword}</span>}</div>
                  </motion.div>
                )}
              </AnimatePresence>
              <AnimatePresence mode="wait">
                {!isLogin && (
                  <motion.div className="terms-checkbox" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <label className="checkbox-label"><input type="checkbox" name="agreeTerms" checked={formData.agreeTerms} onChange={handleInputChange} /><span className="checkmark"></span><span>I agree to the <a href="/terms" target="_blank">Terms of Service</a> and <a href="/privacy" target="_blank">Privacy Policy</a></span></label>
                    {errors.agreeTerms && <span className="field-error">{errors.agreeTerms}</span>}
                  </motion.div>
                )}
              </AnimatePresence>
              {isLogin && <div className="forgot-password"><a href="/forgot-password">Forgot Password?</a></div>}
              <motion.button type="submit" className="submit-button" disabled={isLoading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                {isLoading ? <div className="loader"></div> : <><span>{isLogin ? 'Login' : 'Create Account'}</span><ArrowRight size={20} /></>}
              </motion.button>
            </form>
            <div className="social-login">
              <p className="social-text">Or continue with</p>
              <div className="social-buttons">
                {[ { icon: <Github />, name: 'github', color: '#333' }, { icon: <Twitter />, name: 'twitter', color: '#1DA1F2' }, { icon: <Facebook />, name: 'facebook', color: '#4267B2' }].map((social) => (
                  <motion.button key={social.name} className="social-button" style={{ '--social-color': social.color }} whileHover={{ y: -3 }} whileTap={{ scale: 0.95 }}>{social.icon}</motion.button>
                ))}
              </div>
            </div>
            <div className="form-footer-mobile">
              {isLogin ? <p>Don't have an account? <button onClick={() => setIsLogin(false)}>Sign up</button></p> : <p>Already have an account? <button onClick={() => setIsLogin(true)}>Login</button></p>}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
export default LoginPage;
