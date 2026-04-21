import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, ArrowRight, User, ShieldCheck, Mic, Mail, Lock, Eye, EyeOff, CheckCircle, Layers, Github, Twitter, Linkedin, Zap
} from 'lucide-react';
import { isValidPassword, PASSWORD_RULE_MESSAGE } from './utils/passwordValidation';

// =============================================
// LANDING PAGE STYLES
// =============================================
const landingStyles = `
  .landing-container {
    min-height: 100vh;
    background: #0f172a;
    color: #fff;
    font-family: 'Outfit', sans-serif;
    position: relative;
    overflow-x: hidden;
  }

  /* Liquid Background */
  /* Video Background */
.video-bg-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

.video-background {
  position: absolute;
  top: 50%;
  left: 50%;
  min-width: 100%;
  min-height: 100%;
  width: auto;
  height: auto;
  transform: translateX(-50%) translateY(-50%);
  object-fit: cover;
  z-index: 0;
}

.video-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(15, 23, 42, 0.6); /* Dark overlay to make content readable */
  z-index: 1;
}

  .blob {
    position: absolute;
    border-radius: 50%;
    filter: blur(80px);
    opacity: 0.4;
    transition: transform 0.5s ease-out;
  }

  .blob-1 {
    top: -10%;
    left: -10%;
    width: 50vw;
    height: 50vw;
    background: radial-gradient(circle, #6366f1, transparent);
  }

  .blob-2 {
    bottom: -10%;
    right: -10%;
    width: 50vw;
    height: 50vw;
    background: radial-gradient(circle, #ec4899, transparent);
  }

  .blob-3 {
    top: 40%;
    left: 30%;
    width: 40vw;
    height: 40vw;
    background: radial-gradient(circle, #06b6d4, transparent);
  }

  /* Navigation */
  .landing-nav {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    z-index: 50;
    padding: 1.5rem 2rem;
    backdrop-filter: blur(10px);
    background: rgba(15, 23, 42, 0.5);
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  }

  .landing-nav-inner {
    max-width: 1200px;
    margin: 0 auto;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .brand-icon {
    width: 36px;
    height: 36px;
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
  }

  .brand-text {
    font-size: 2rem;
    font-weight: 700;
    letter-spacing: -0.02em;
  }

  .brand-highlight {
    color: #8b5cf6;
  }

  .nav-help {
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: white;
    padding: 0.5rem 1rem;
    border-radius: 20px;
    font-size: 0.9rem;
    cursor: pointer;
    transition: all 0.2s;
  }

  .nav-help:hover {
    background: rgba(255, 255, 255, 0.2);
  }

  /* Main Content */
  .landing-main {
    position: relative;
    z-index: 1;
    padding-top: 8rem;
    min-height: 100vh;
    display: flex;
    align-items: center;
  }

  .landing-content-wrapper {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 2rem;
    display: grid;
    grid-template-columns: 1.2fr 0.8fr;
    gap: 4rem;
    align-items: center;
    width: 100%;
  }

  /* Left Column */
  .hero-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    background: rgba(99, 102, 241, 0.1);
    border: 1px solid rgba(99, 102, 241, 0.3);
    border-radius: 30px;
    color: #a5b4fc;
    font-size: 0.9rem;
    font-weight: 500;
    margin-bottom: 1.5rem;
  }

  .hero-title {
    font-size: 4rem;
    font-weight: 800;
    line-height: 1.1;
    margin-bottom: 1.5rem;
    font-family:Papyrus, fantasy;
  }

  .gradient-text {
    background: linear-gradient(135deg, #fff 0%, #94a3b8 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
        font-family:Papyrus, fantasy;

  }

  .hero-subtitle {
    font-size: 1.2rem;
    color: #94a3b8;
    line-height: 1.6;
    margin-bottom: 3rem;
    max-width: 90%;
    
  }

  .role-section {
    margin-top: 2rem;
  }

  .section-heading {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    font-size: 1.2rem;
    margin-bottom: 1.5rem;
    color: #fff;
  }

  .role-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1rem;
    margin-bottom: 2rem;
  }

  .role-card {
    background: rgba(0, 0, 0, 0.3);
    border: 1px solid rgba(255, 255, 255, 0.05);
    border-radius: 16px;
    padding: 1.25rem;
    cursor: pointer;
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;
  }

  .role-card:hover, .role-card-active {
    background: rgba(255, 255, 255, 0.08);
    border-color: rgba(139, 92, 246, 0.5);
    transform: translateY(-5px);
  }

  .role-icon {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 1rem;
    color: white;
  }

  .role-icon-attendee { background: linear-gradient(135deg, #3b82f6, #2563eb); }
  .role-icon-coordinator { background: linear-gradient(135deg, #10b981, #059669); }
  .role-icon-host { background: linear-gradient(135deg, #f59e0b, #d97706); }

  .role-card h3 {
    font-size: 1rem;
    margin-bottom: 0.5rem;
  }

  .role-card p {
    font-size: 0.8rem;
    color: #94a3b8;
    line-height: 1.4;
    margin-bottom: 1rem;
    display: none;
  }

  .role-card-active p {
    display: block;
  }

  .role-features {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .feature-dot {
    font-size: 0.7rem;
    padding: 0.2rem 0.5rem;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 10px;
    color: #cbd5e1;
  }

  .stats-card {
    display: flex;
    justify-content: space-between;
    background: rgba(15, 23, 42, 0.6);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 16px;
    padding: 1.5rem;
    backdrop-filter: blur(10px);
  }

  .stat-item {
    text-align: center;
  }

  .stat-num {
    font-size: 1.5rem;
    font-weight: 700;
    color: #fff;
  }

  .stat-label {
    font-size: 0.8rem;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .stat-divider {
    width: 1px;
    background: rgba(255, 255, 255, 0.1);
  }

  /* Right Column - Auth */
  .auth-card {
    background: rgba(30, 41, 59, 0.7);
    backdrop-filter: blur(20px);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 24px;
    padding: 2.5rem;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
  }

  .auth-tabs {
    display: flex;
    background: rgba(15, 23, 42, 0.5);
    padding: 0.25rem;
    border-radius: 12px;
    margin-bottom: 2rem;
    position: relative;
  }

  .tab-bg {
    position: absolute;
    top: 0.25rem;
    bottom: 0.25rem;
    width: calc(50% - 0.25rem);
    background: #334155;
    border-radius: 10px;
    transition: all 0.3s ease;
  }

  .tab-bg-left { left: 0.25rem; }
  .tab-bg-right { left: 50%; }

  .tab-btn {
    flex: 1;
    position: relative;
    z-index: 1;
    background: transparent;
    border: none;
    color: #94a3b8;
    padding: 0.75rem;
    font-weight: 600;
    cursor: pointer;
    transition: color 0.3s;
  }

  .tab-btn.active {
    color: #fff;
  }

  .input-group {
    margin-bottom: 1.25rem;
  }

  .input-group label {
    display: block;
    font-size: 0.9rem;
    color: #cbd5e1;
    margin-bottom: 0.5rem;
  }

  .input-wrapper {
    position: relative;
  }

  .input-icon {
    position: absolute;
    left: 1rem;
    top: 50%;
    transform: translateY(-50%);
    color: #94a3b8;
  }

  .input-wrapper input {
    width: 100%;
    background: rgba(15, 23, 42, 0.5);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    padding: 0.875rem 1rem 0.875rem 2.75rem;
    color: #fff;
    font-size: 1rem;
    transition: all 0.2s;
  }

  .input-wrapper input:focus {
    outline: none;
    border-color: #8b5cf6;
    background: rgba(15, 23, 42, 0.8);
  }

  .eye-toggle {
    position: absolute;
    right: 1rem;
    top: 50%;
    transform: translateY(-50%);
    background: transparent;
    border: none;
    color: #94a3b8;
    cursor: pointer;
  }

  .forgot-pass {
    text-align: right;
    margin-bottom: 1.5rem;
  }

  .forgot-pass a {
    color: #8b5cf6;
    font-size: 0.9rem;
    text-decoration: none;
  }

  .submit-btn {
    width: 100%;
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
    border: none;
    padding: 1rem;
    border-radius: 12px;
    color: white;
    font-weight: 600;
    font-size: 1rem;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    transition: transform 0.2s;
    font-family:Papyrus, fantasy;
  }

  .submit-btn:hover {
    transform: translateY(-2px);
  }

  .divider {
    display: flex;
    align-items: center;
    margin: 2rem 0;
    color: #64748b;
    font-size: 0.9rem;
  }

  .divider::before, .divider::after {
    content: '';
    flex: 1;
    height: 1px;
    background: rgba(255, 255, 255, 0.1);
  }

  .divider span {
    padding: 0 1rem;
  }

  .social-login {
    display: flex;
    gap: 1rem;
    justify-content: center;
  }

  .social-btn {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s;
  }

  .social-btn:hover {
    background: rgba(255, 255, 255, 0.1);
    transform: translateY(-2px);
  }

  /* Footer */
  .landing-footer {
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    padding: 1.5rem 2rem;
    display: flex;
    justify-content: space-between;
    color: #64748b;
    font-size: 0.9rem;
    z-index: 10;
  }

  .footer-links {
    display: flex;
    gap: 1.5rem;
  }

  .footer-links a {
    color: #64748b;
    text-decoration: none;
  }

  .footer-links a:hover {
    color: #94a3b8;
  }

  /* Responsive */
  @media (max-width: 1024px) {
    .landing-content-wrapper {
      grid-template-columns: 1fr;
      gap: 3rem;
      padding-top: 2rem;
      padding-bottom: 4rem;
    }
    
    .landing-left-col {
      text-align: center;
    }
    
    .hero-title {
      font-size: 3rem;
    }
    
    .section-heading {
      justify-content: center;
    }
    
    .landing-main {
      height: auto;
      padding-top: 6rem;
    }
    
    .landing-footer {
      position: relative;
    }
  }

  @media (max-width: 768px) {
    .role-grid {
      grid-template-columns: 1fr;
    }
    
    .hero-title {
      font-size: 2.5rem;
    }
  }
    /* Update the brand-icon to handle the image */
.brand-icon {
  width: 50px;
  height: 50px;
  /* Remove the gradient background */
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
}

.brand-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}



@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
`;

// Role Data
const USER_ROLES = {
  ATTENDEE: {
    id: 'attendee',
    title: 'Attendee',
    icon: <User size={32} />,
    description: 'Discover hackathons, competitions, and workshops. Build your profile.',
    features: ['Event Discovery', 'Skill Tracking', 'Networking', 'Certificates']
  },
  COORDINATOR: {
    id: 'coordinator',
    title: 'Coordinator',
    icon: <ShieldCheck size={32} />,
    description: 'Manage volunteers, oversee logistics, and ensure smooth execution.',
    features: ['Volunteer Mgmt', 'Logistics', 'Real-time Chat', 'Check-ins']
  },
  HOST: {
    id: 'host',
    title: 'Event Host',
    icon: <Mic size={32} />,
    description: 'Create events, manage registrations, and reach a global audience.',
    features: ['Event Builder', 'Ticketing', 'Analytics', 'Sponsor Mgmt']
  }
};

const LandingPage = ({ onLoginSuccess }) => {
  const [authMode, setAuthMode] = useState('login');
  const [selectedRole, setSelectedRole] = useState('attendee');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  
  const [formData, setFormData] = useState({
    fullName: '', email: '', password: '', confirmPassword: ''
  });

  // Parallax Logic
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 500], [0, 200]);
  const y2 = useTransform(scrollY, [0, 500], [0, -150]);

  useEffect(() => {
    const styleSheet = document.createElement("style");
    styleSheet.innerText = landingStyles;
    document.head.appendChild(styleSheet);
    return () => document.head.removeChild(styleSheet);
  }, []);

  const handleInputChange = (e) => {
    setAuthError('');
    setAuthSuccess('');
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const switchAuthMode = (mode) => {
    setAuthMode(mode);
    setAuthError('');
    setAuthSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');

    const email = formData.email.trim().toLowerCase();
    const password = formData.password;
    const fullName = formData.fullName.trim();

    if (!email || !password) {
      setAuthError('Email and password are required.');
      return;
    }

    if (!isValidPassword(password)) {
      setAuthError(PASSWORD_RULE_MESSAGE);
      return;
    }

    if (authMode === 'signup') {
      if (!fullName) {
        setAuthError('Full name is required.');
        return;
      }
      if (password !== formData.confirmPassword) {
        setAuthError('Passwords do not match.');
        return;
      }
    }

    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 600));

    let users = [];
    try {
      const storedUsers = localStorage.getItem('eventHorizonUsers');
      users = storedUsers ? JSON.parse(storedUsers) : [];
      if (!Array.isArray(users)) users = [];
    } catch (error) {
      users = [];
    }

    if (authMode === 'signup') {
      const exists = users.some((u) => String(u?.email || '').toLowerCase() === email);
      if (exists) {
        setAuthError('Email already registered. Please login.');
        setIsLoading(false);
        return;
      }

      const newUser = {
        id: `USER-${Date.now()}`,
        name: fullName,
        email,
        password,
        userType: selectedRole,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
        savedEvents: [],
        registeredEvents: [],
        stats: { eventsAttended: 0, prizesWon: 0 }
      };

      localStorage.setItem('eventHorizonUsers', JSON.stringify([...users, newUser]));
      setAuthSuccess('Account created successfully. Please login.');
      setAuthMode('login');
      setFormData({
        fullName: '',
        email,
        password: '',
        confirmPassword: ''
      });
      setIsLoading(false);
      return;
    }

    const existingUser = users.find((u) => String(u?.email || '').toLowerCase() === email);
    if (!existingUser || existingUser.password !== password) {
      setAuthError('Invalid email or password.');
      setIsLoading(false);
      return;
    }

    const { password: _ignoredPassword, ...safeUser } = existingUser;

    if (safeUser.userType === 'coordinator') {
    // Store user in localStorage
    localStorage.setItem('eventHorizonCurrentUser', JSON.stringify(safeUser));
    // Redirect to coordinator dashboard
    window.location.href = '/coordinator';
  } else {
    onLoginSuccess(safeUser);
  }
  
  setIsLoading(false);
  };

  return (
    <div className="landing-container">
      <LiquidBackground />

      {/* Navigation */}
      <nav className="landing-nav">
        <div className="landing-nav-inner">
         <div className="brand">
  <div className="brand-icon">
    <img 
      src="/Untitled design-modified.png"  // If image is in public folder
      // OR
      // src={yourLogo}  // If you import it
      alt="Logo"
      className="brand-image"
    />
  </div>
  <span className="brand-text">Evnt<span className="brand-highlight">Sphere</span></span>
</div>
          <button className="nav-help">Help Center</button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="landing-main">
        <div className="landing-content-wrapper">
          
          {/* Left Side: Hero & Roles */}
          <motion.div style={{ y: y1 }} className="landing-left-col">
            <motion.div className="hero-badge" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
              <Zap size={14} /> <span>The Future of Events is Here</span>
            </motion.div>
            
            <h1 className="hero-title">
              Where Moments  <br />
              <span className="gradient-text">Matter.</span>
            </h1>
            <p className="hero-subtitle">
              Join the ultimate ecosystem for students, organizers, and industry leaders. 
              Whether you are here to compete, coordinate, or host.
            </p>

            <div className="role-section">
              <h2 className="section-heading">
                <Layers size={20} /> Choose Your Path
              </h2>
              <div className="role-grid">
                {Object.values(USER_ROLES).map((role) => (
                  <div
                    key={role.id}
                    onClick={() => setSelectedRole(role.id)}
                    className={`role-card ${selectedRole === role.id ? 'role-card-active' : ''}`}
                  >
                    <div className={`role-icon role-icon-${role.id}`}>{role.icon}</div>
                    <h3>{role.title}</h3>
                    <p>{role.description}</p>
                    <div className="role-features">
                      {role.features.map((f, i) => <div key={i} className="feature-dot">{f}</div>)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Stats Card */}
              <div className="stats-card">
                <div className="stat-item"><div className="stat-num">10k+</div><div className="stat-label">Events</div></div>
                <div className="stat-divider"></div>
                <div className="stat-item"><div className="stat-num">500k</div><div className="stat-label">Users</div></div>
                <div className="stat-divider"></div>
                <div className="stat-item"><div className="stat-num">$5M</div><div className="stat-label">Prizes</div></div>
              </div>
            </div>
          </motion.div>

          {/* Right Side: Auth Form */}
          <motion.div 
            initial={{ opacity: 0, x: 50 }} 
            animate={{ opacity: 1, x: 0 }} 
            style={{ y: y2 }} 
            className="landing-right-col"
          >
            <div className="auth-card">
              <div className="auth-tabs">
                <div className={`tab-bg ${authMode === 'login' ? 'tab-bg-left' : 'tab-bg-right'}`}></div>
                <button onClick={() => switchAuthMode('login')} className={`tab-btn ${authMode === 'login' ? 'active' : ''}`}>Login</button>
                <button onClick={() => switchAuthMode('signup')} className={`tab-btn ${authMode === 'signup' ? 'active' : ''}`}>Sign Up</button>
              </div>

              {authError && (
                <p style={{ color: '#f87171', marginBottom: '1rem', fontSize: '0.9rem' }}>{authError}</p>
              )}
              {authSuccess && (
                <p style={{ color: '#34d399', marginBottom: '1rem', fontSize: '0.9rem' }}>{authSuccess}</p>
              )}

              <form onSubmit={handleSubmit} className="auth-form">
                <AnimatePresence>
                  {authMode === 'signup' && (
                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="input-group">
                      <label>Full Name</label>
                      <div className="input-wrapper">
                        <User size={16} className="input-icon" />
                        <input type="text" name="fullName" placeholder="John Doe" onChange={handleInputChange} required />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="input-group">
                  <label>Email Address</label>
                  <div className="input-wrapper">
                    <Mail size={16} className="input-icon" />
                    <input type="email" name="email" placeholder="name@example.com" onChange={handleInputChange} required />
                  </div>
                </div>

                <div className="input-group">
                  <label>Password</label>
                  <div className="input-wrapper">
                    <Lock size={16} className="input-icon" />
                    <input type={showPassword ? "text" : "password"} name="password" placeholder="••••••••" onChange={handleInputChange} minLength={8} title={PASSWORD_RULE_MESSAGE} required />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="eye-toggle">
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <AnimatePresence>
                  {authMode === 'signup' && (
                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="input-group">
                      <label>Confirm Password</label>
                      <div className="input-wrapper">
                        <CheckCircle size={16} className="input-icon" />
                        <input type="password" name="confirmPassword" placeholder="••••••••" onChange={handleInputChange} minLength={8} title={PASSWORD_RULE_MESSAGE} required />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {authMode === 'login' && <div className="forgot-pass"><a href="#">Forgot password?</a></div>}

                <button type="submit" className="submit-btn" disabled={isLoading}>
                  {isLoading ? 'Authenticating...' : (authMode === 'login' ? 'Enter Sphere' : 'Join Community')}
                  <ArrowRight size={18} />
                </button>
              </form>

              <div className="divider">
                <span>Or continue with</span>
              </div>

              <div className="social-login">
                <button className="social-btn"><Github size={20} /></button>
                <button className="social-btn"><Twitter size={20} /></button>
                <button className="social-btn"><Linkedin size={20} /></button>
              </div>
            </div>
          </motion.div>
        </div>
      </main>
      
      <footer className="landing-footer">
        <span className="footer-brand">EvntSphere © 2024</span>
        <div className="footer-links">
          <a href="#">Privacy</a>
          <a href="#">Terms</a>
          <a href="#">Status</a>
        </div>
      </footer>
    </div>
  );
};

// Simple Background Component without Tailwind
// Simple Video Background Component
const LiquidBackground = () => {
  return (
    <div className="video-bg-container">
      <video 
        autoPlay 
        loop 
        muted 
        playsInline
        className="video-background"
      >
      
        <source src="/aesthetic.mp4" type="video/mp4" />
        
        
        
        Your browser does not support the video tag.
      </video>
      <div className="video-overlay"></div>
    </div>
  );
};

export default LandingPage;
