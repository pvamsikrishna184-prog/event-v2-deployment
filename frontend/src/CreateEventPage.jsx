import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  motion, 
  useScroll, 
  useTransform, 
  AnimatePresence,
  useSpring,
  useMotionValue
} from 'framer-motion';
import { 
  ArrowLeft, 
  ArrowRight, 
  Save, 
  Upload, 
  X, 
  Star, 
  Sparkles, 
  Check, 
  Calendar, 
  MapPin, 
  DollarSign, 
  Users, 
  Clock, 
  Globe, 
  Code, 
  Trophy, 
  GraduationCap, 
  Music, 
  Briefcase, 
  Camera, 
  FileText, 
  Image as ImageIcon,
  Tag,
  Plus,
  Trash2,
  Settings,
  Eye,
  Zap,
  ChevronDown,
  Layout,
  Type,
  BarChart3,
  ShieldCheck, // <--- THIS WAS MISSING, NOW ADDED
  Ticket
} from 'lucide-react';

// =============================================
// LIQUID GLASS THEME & STYLES
// =============================================

const glassTheme = {
  background: 'rgba(15, 23, 42, 1)',
  surface: 'rgba(255, 255, 255, 0.03)',
  surfaceHover: 'rgba(255, 255, 255, 0.08)',
  border: 'rgba(255, 255, 255, 0.1)',
  borderHighlight: 'rgba(236, 72, 153, 0.4)',
  primary: '#8b5cf6',
  secondary: '#ec4899',
  accent: '#06b6d4',
  text: '#f8fafc',
  textSecondary: '#94a3b8',
  blur: '20px',
  radius: '16px'
};

const createPageStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Space+Grotesk:wght@300;400;500;600;700&display=swap');

  .create-event-wrapper {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: #0f172a;
    color: ${glassTheme.text};
    font-family: 'Outfit', sans-serif;
    overflow: hidden;
    z-index: 2000;
  }

  /* --- Parallax Background --- */
  .parallax-bg {
    position: absolute;
    inset: 0;
    z-index: -1;
    overflow: hidden;
  }

  .orb {
    position: absolute;
    border-radius: 50%;
    filter: blur(100px);
    opacity: 0.4;
    animation: drift 25s infinite alternate cubic-bezier(0.4, 0, 0.2, 1);
  }

  .orb-1 { top: -10%; left: -10%; width: 50vw; height: 50vw; background: radial-gradient(circle, rgba(236, 72, 153, 0.4), transparent); }
  .orb-2 { bottom: -10%; right: -10%; width: 40vw; height: 40vw; background: radial-gradient(circle, rgba(139, 92, 246, 0.4), transparent); animation-delay: -5s; }

  @keyframes drift {
    0% { transform: translate(0, 0) scale(1); }
    100% { transform: translate(50px, 30px) scale(1.1); }
  }

  /* --- Layout --- */
  .creation-layout {
    display: grid;
    grid-template-columns: 1.2fr 0.8fr;
    height: 100%;
    overflow: hidden;
  }

  @media (max-width: 1024px) {
    .creation-layout { grid-template-columns: 1fr; }
    .preview-panel { display: none; } /* Hide preview on mobile or make toggleable */
  }

  /* --- Left Panel: Form --- */
  .form-panel {
    padding: 3rem 4rem;
    overflow-y: auto;
    position: relative;
  }

  .step-container {
    max-width: 800px;
    margin: 0 auto;
  }

  .header-nav {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 3rem;
  }

  .back-btn {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.1);
    color: ${glassTheme.textSecondary};
    padding: 0.6rem 1.2rem;
    border-radius: 50px;
    cursor: pointer;
    transition: 0.3s;
  }
  .back-btn:hover { background: rgba(255,255,255,0.1); color: #fff; }

  .progress-steps {
    display: flex;
    gap: 1rem;
  }
  
  .step-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: rgba(255,255,255,0.1);
    transition: 0.3s;
  }
  .step-dot.active { background: ${glassTheme.secondary}; box-shadow: 0 0 10px ${glassTheme.secondary}; }

  .step-title {
    font-size: 2.5rem;
    font-weight: 800;
    margin-bottom: 0.5rem;
    font-family: 'Space Grotesk', sans-serif;
    background: linear-gradient(to right, #fff, #94a3b8);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .step-subtitle {
    color: ${glassTheme.textSecondary};
    margin-bottom: 3rem;
    font-size: 1.1rem;
  }

  /* --- Inputs --- */
  .glass-input-group {
    margin-bottom: 2rem;
    position: relative;
  }

  .glass-input {
    width: 100%;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    padding: 1.2rem 1rem;
    color: #fff;
    font-size: 1.1rem;
    transition: all 0.3s ease;
    font-family: 'Outfit', sans-serif;
  }

  .glass-input:focus {
    outline: none;
    border-color: ${glassTheme.primary};
    background: rgba(139, 92, 246, 0.05);
    box-shadow: 0 0 20px rgba(139, 92, 246, 0.1);
  }

  .input-label {
    position: absolute;
    left: 1rem;
    top: 1.2rem;
    color: ${glassTheme.textSecondary};
    pointer-events: none;
    transition: all 0.3s ease;
    background: transparent;
    padding: 0 5px;
  }

  .glass-input:focus ~ .input-label,
  .glass-input:not(:placeholder-shown) ~ .input-label {
    top: -0.6rem;
    left: 0.8rem;
    font-size: 0.8rem;
    color: ${glassTheme.primary};
    background: #0f172a; /* Mask line */
  }

  /* --- Drag & Drop Area --- */
  .drag-drop-zone {
    border: 2px dashed rgba(255,255,255,0.2);
    border-radius: 20px;
    padding: 3rem;
    text-align: center;
    background: rgba(255,255,255,0.02);
    transition: all 0.3s;
    cursor: pointer;
    position: relative;
    overflow: hidden;
  }

  .drag-drop-zone:hover, .drag-drop-zone.drag-over {
    border-color: ${glassTheme.secondary};
    background: rgba(236, 72, 153, 0.05);
  }

  .scan-line {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 2px;
    background: ${glassTheme.secondary};
    box-shadow: 0 0 10px ${glassTheme.secondary};
    opacity: 0;
    animation: scan 3s infinite linear;
  }
  
  .drag-drop-zone:hover .scan-line { opacity: 1; }

  @keyframes scan {
    0% { top: 0; }
    100% { top: 100%; }
  }

  /* --- Category Grid --- */
  .category-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    gap: 1rem;
  }

  .cat-card {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 16px;
    padding: 1.5rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.8rem;
    cursor: pointer;
    transition: 0.3s;
  }

  .cat-card:hover { transform: translateY(-5px); background: rgba(255,255,255,0.08); }
  .cat-card.selected { 
    background: rgba(139, 92, 246, 0.2); 
    border-color: ${glassTheme.primary}; 
    box-shadow: 0 0 20px rgba(139, 92, 246, 0.2);
  }

  /* --- Right Panel: Live Preview --- */
  .preview-panel {
    background: rgba(0,0,0,0.3);
    border-left: 1px solid rgba(255,255,255,0.1);
    backdrop-filter: blur(10px);
    padding: 2rem;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .preview-label {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: ${glassTheme.secondary};
    font-size: 0.9rem;
    text-transform: uppercase;
    letter-spacing: 2px;
    margin-bottom: 2rem;
  }

  /* --- Ticket Tier Builder --- */
  .tier-builder {
    background: rgba(255,255,255,0.03);
    border-radius: 16px;
    padding: 1.5rem;
    margin-bottom: 1rem;
    display: grid;
    grid-template-columns: 2fr 1fr 40px;
    gap: 1rem;
    align-items: center;
  }

  .tier-delete {
    color: ${glassTheme.error};
    cursor: pointer;
    opacity: 0.5;
    transition: 0.2s;
  }
  .tier-delete:hover { opacity: 1; transform: scale(1.1); }

  /* --- Action Buttons --- */
  .actions-container {
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    padding: 2rem 4rem;
    background: linear-gradient(to top, #0f172a, transparent);
    display: flex;
    justify-content: flex-end;
    gap: 1rem;
  }

  .next-btn {
    background: linear-gradient(135deg, ${glassTheme.primary}, ${glassTheme.secondary});
    border: none;
    color: white;
    padding: 1rem 3rem;
    border-radius: 50px;
    font-weight: 600;
    font-size: 1rem;
    cursor: pointer;
    box-shadow: 0 10px 30px rgba(236, 72, 153, 0.3);
    transition: 0.3s;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .next-btn:hover { transform: translateY(-3px) scale(1.02); box-shadow: 0 15px 40px rgba(236, 72, 153, 0.4); }
`;

// =============================================
// SUB-COMPONENTS
// =============================================

const CategorySelector = ({ selected, onSelect }) => {
  const categories = [
    { id: 'hackathon', icon: <Code size={24} />, name: 'Hackathon' },
    { id: 'workshop', icon: <Users size={24} />, name: 'Workshop' },
    { id: 'competition', icon: <Trophy size={24} />, name: 'Competition' },
    { id: 'webinar', icon: <Layout size={24} />, name: 'Webinar' },
    { id: 'scholarship', icon: <GraduationCap size={24} />, name: 'Scholarship' },
    { id: 'cultural', icon: <Music size={24} />, name: 'Cultural' },
  ];

  return (
    <div className="category-grid">
      {categories.map(cat => (
        <motion.div 
          key={cat.id} 
          className={`cat-card ${selected === cat.id ? 'selected' : ''}`}
          onClick={() => onSelect(cat.id)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <div style={{ color: selected === cat.id ? '#fff' : '#94a3b8' }}>
            {cat.icon}
          </div>
          <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{cat.name}</span>
        </motion.div>
      ))}
    </div>
  );
};

const LivePreview = ({ data }) => {
  // Fallback image if none uploaded
  const displayImage = data.image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80';

  return (
    <div style={{ width: '100%', maxWidth: '400px' }}>
      <div className="preview-label">
        <Sparkles size={16} /> Magic Mirror Preview
      </div>
      
      <motion.div
        style={{
          borderRadius: '20px',
          overflow: 'hidden',
          background: '#1e293b',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
          transformStyle: 'preserve-3d',
        }}
        whileHover={{ rotateY: 5, rotateX: 5 }}
        transition={{ type: "spring", stiffness: 200 }}
      >
        {/* Image Section */}
        <div style={{ height: '200px', position: 'relative' }}>
          <img src={displayImage} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)'
          }} />
          <div style={{ position: 'absolute', bottom: '15px', left: '15px', color: 'white' }}>
            <span style={{
              background: 'rgba(236, 72, 153, 0.9)',
              padding: '4px 10px', borderRadius: '6px',
              fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase'
            }}>
              {data.category || 'CATEGORY'}
            </span>
          </div>
        </div>

        {/* Content */}
        <div style={{ padding: '1.5rem' }}>
          <h3 style={{ 
            fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem', 
            color: '#fff', lineHeight: '1.3' 
          }}>
            {data.title || 'Event Title...'}
          </h3>
          
          <div style={{ display: 'flex', gap: '0.8rem', marginBottom: '1rem', color: '#94a3b8', fontSize: '0.85rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Calendar size={14} /> {data.date || 'Date'}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <MapPin size={14} /> {data.location || 'Location'}
            </span>
          </div>

          <p style={{ color: '#64748b', fontSize: '0.85rem', lineHeight: '1.5', marginBottom: '1.5rem' }}>
            {data.description || 'Event description will appear here...'}
          </p>

          {/* Price Preview */}
          <div style={{ 
            borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1rem', 
            display: 'flex', justifyContent: 'space-between', alignItems: 'center'
          }}>
            <span style={{ fontSize: '0.85rem', color: '#fff', fontWeight: 600 }}>
              {data.tiers && data.tiers.length > 0 ? `$${data.tiers[0].price}` : 'Free'}
            </span>
            <button style={{
              background: 'rgba(255,255,255,0.1)', border: 'none',
              color: '#fff', padding: '6px 16px', borderRadius: '20px',
              fontSize: '0.8rem', fontWeight: 600, cursor: 'default'
            }}>
              Register
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// =============================================
// MAIN COMPONENT: CreateEventPage
// =============================================

const CreateEventPage = ({ onBack, user }) => {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // --- Form State ---
  const [eventData, setEventData] = useState({
    title: '',
    category: '',
    date: '',
    location: '',
    description: '',
    image: null,
    tiers: [{ name: 'Standard', price: 0 }],
    tags: []
  });

  const handleNext = () => {
    if (step < 4) setStep(prev => prev + 1);
    if (step === 4) handleSubmit();
  };

  const handleBack = () => {
    if (step > 1) setStep(prev => prev - 1);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setEventData(prev => ({ ...prev, image: url }));
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setEventData(prev => ({ ...prev, image: url }));
    }
  };

  const addTier = () => {
    setEventData(prev => ({ ...prev, tiers: [...prev.tiers, { name: 'VIP', price: 50 }] }));
  };

  const updateTier = (index, field, value) => {
    const newTiers = [...eventData.tiers];
    newTiers[index][field] = value;
    setEventData(prev => ({ ...prev, tiers: newTiers }));
  };

const handleSubmit = () => {
  setIsSubmitting(true);
  
  // 1. Construct the new Event Object to match App.jsx structure
  const newEvent = {
    id: `EV-${Date.now()}`,
    title: eventData.title,
    description: eventData.description || 'No description provided.',
    category: eventData.category || 'Competition',
    status: 'upcoming',
    date: eventData.date,
    endDate: eventData.date,
    time: '09:00',
    timezone: 'UTC',
    location: eventData.location || 'Virtual',
    coordinates: { lat: 0, lng: 0 },
    organizer: user?.name || 'You',
    organizerId: user?.id || 'USER-CREATED',
    organizerLogo: user?.avatar || 'https://picsum.photos/100/100?random=999',
    registrationCount: 0,
    maxParticipants: 5000,
    registrationDeadline: eventData.date,
    fee: eventData.tiers[0].price,
    prizePool: eventData.tiers[0].price > 0 ? eventData.tiers[0].price * 50 : 0,
    tags: ['New', 'Featured'],
    skills: [],
    difficulty: 'Intermediate',
    duration: 'TBD',
    website: '#',
    contactEmail: user?.email || 'organizer@example.com',
    socialLinks: {},
    featured: true,
    rating: 0,
    reviewCount: 0,
    savedCount: 0,
    views: 0,
    requirements: [],
    deliverables: [],
    judgingPanel: [],
    sponsors: [],
    image: eventData.image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'
  };

  // 2. Create a chat for the event
  const newChat = {
    id: `chat-${newEvent.id}`,
    eventId: newEvent.id,
    name: newEvent.title,
    avatar: newEvent.image || newEvent.organizerLogo,
    lastMessage: '🎉 Event created! Start chatting with the host and other participants.',
    time: new Date().toISOString(),
    unread: 0,
    members: [
      {
        id: user?.id || 'host-1',
        name: user?.name || 'Event Host',
        avatar: user?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=host',
        role: 'host',
        online: true
      }
    ],
    tags: [newEvent.category || 'General', 'Live']
  };

  // 3. Simulate Network Delay
  setTimeout(() => {
    setIsSubmitting(false);
    
    try {
      // 4. Save Event to LocalStorage
      const existingEvents = JSON.parse(localStorage.getItem('unstop_created_events')) || [];
      existingEvents.unshift(newEvent);
      localStorage.setItem('unstop_created_events', JSON.stringify(existingEvents));
      window.dispatchEvent(new Event('events-updated'));
      
      // 5. Save Chat to LocalStorage
      const existingChats = JSON.parse(localStorage.getItem('eventChats')) || [];
      existingChats.unshift(newChat);
      localStorage.setItem('eventChats', JSON.stringify(existingChats));

      // 6. Initialize empty messages for this chat
      const welcomeMessages = [
        {
          id: 'welcome-1',
          senderId: 'system',
          senderName: 'System',
          senderAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=system',
          content: `🎉 Welcome to the ${newEvent.title} group chat!`,
          timestamp: new Date().toISOString(),
          status: 'read'
        },
        {
          id: 'welcome-2',
          senderId: user?.id || 'host-1',
          senderName: user?.name || 'Event Host',
          senderAvatar: user?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=host',
          content: `Hello everyone! I'm the host. Feel free to ask any questions about the event. The hackathon starts on ${newEvent.date}. Can't wait to see you all there! 🚀`,
          timestamp: new Date(Date.now() + 1000).toISOString(),
          status: 'read'
        }
      ];
      localStorage.setItem(`chatMessages-${newChat.id}`, JSON.stringify(welcomeMessages));
      
      alert("🎉 Event Created Successfully! A group chat has been created for this event.");
      onBack(); // Go back to dashboard
    } catch (error) {
      console.error("Failed to save event", error);
      alert("Error saving event. Please try again.");
    }
  }, 2000);
};

  return (
    <>
      <style>{createPageStyles}</style>
      <div className="create-event-wrapper">
        <div className="parallax-bg">
          <div className="orb orb-1"></div>
          <div className="orb orb-2"></div>
        </div>

        <div className="creation-layout">
          
          {/* --- LEFT PANEL: THE FORM --- */}
          <div className="form-panel">
            <div className="header-nav">
              <button className="back-btn" onClick={onBack}>
                <ArrowLeft size={18} /> Discard
              </button>
              <div className="progress-steps">
                {[1, 2, 3, 4].map(s => (
                  <div key={s} className={`step-dot ${step >= s ? 'active' : ''}`}></div>
                ))}
              </div>
              <div style={{ width: '100px' }}></div> {/* Spacer for balance */}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4 }}
                className="step-container"
              >
                {step === 1 && (
                  <>
                    <h2 className="step-title">The Basics</h2>
                    <p className="step-subtitle">Let's give your event an identity.</p>

                    <div className="glass-input-group">
                      <input 
                        type="text" 
                        className="glass-input" 
                        placeholder=" " 
                        value={eventData.title}
                        onChange={e => setEventData({...eventData, title: e.target.value})}
                      />
                      <label className="input-label">Event Title</label>
                    </div>

                    <div style={{ marginBottom: '2rem' }}>
                      <label className="input-label" style={{ marginBottom: '1rem', display: 'block', left: '0' }}>Select Category</label>
                      <CategorySelector selected={eventData.category} onSelect={c => setEventData({...eventData, category: c})} />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                      <div className="glass-input-group">
                        <input type="date" className="glass-input" placeholder=" " value={eventData.date} onChange={e => setEventData({...eventData, date: e.target.value})} />
                        <label className="input-label">Date</label>
                      </div>
                      <div className="glass-input-group">
                        <input type="text" className="glass-input" placeholder=" " value={eventData.location} onChange={e => setEventData({...eventData, location: e.target.value})} />
                        <label className="input-label">Location / Platform</label>
                      </div>
                    </div>
                  </>
                )}

                {step === 2 && (
                  <>
                    <h2 className="step-title">Visuals & Story</h2>
                    <p className="step-subtitle">Make it look stunning.</p>

                    <div 
                      className={`drag-drop-zone ${eventData.image ? 'drag-over' : ''}`}
                      onDragOver={handleDrag}
                      onDrop={handleDrop}
                      onClick={() => document.getElementById('fileInput').click()}
                    >
                      <input type="file" id="fileInput" hidden accept="image/*" onChange={handleImageUpload} />
                      <div className="scan-line"></div>
                      
                      {eventData.image ? (
                        <img src={eventData.image} alt="Uploaded" style={{ maxHeight: '200px', borderRadius: '10px', zIndex: 2 }} />
                      ) : (
                        <div style={{ position: 'relative', zIndex: 2 }}>
                          <Upload size={48} style={{ color: glassTheme.primary, marginBottom: '1rem' }} />
                          <h3 style={{ marginBottom: '0.5rem' }}>Drag & Drop Cover Image</h3>
                          <p style={{ color: glassTheme.textSecondary, fontSize: '0.9rem' }}>or click to browse (Recommended 16:9)</p>
                        </div>
                      )}
                    </div>

                    <div className="glass-input-group" style={{ marginTop: '2rem' }}>
                      <textarea 
                        className="glass-input" 
                        placeholder=" " 
                        rows="5"
                        value={eventData.description}
                        onChange={e => setEventData({...eventData, description: e.target.value})}
                      ></textarea>
                      <label className="input-label">Event Description</label>
                    </div>
                  </>
                )}

                {step === 3 && (
                  <>
                    <h2 className="step-title">Ticketing</h2>
                    <p className="step-subtitle">Define access and pricing.</p>

                    <div style={{ marginBottom: '2rem' }}>
                      {eventData.tiers.map((tier, idx) => (
                        <div key={idx} className="tier-builder">
                          <input 
                            type="text" 
                            className="glass-input" 
                            placeholder="Tier Name (e.g. VIP)"
                            value={tier.name}
                            onChange={e => updateTier(idx, 'name', e.target.value)}
                          />
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{ color: glassTheme.textSecondary }}>$</span>
                            <input 
                              type="number" 
                              className="glass-input" 
                              placeholder="0" 
                              value={tier.price}
                              onChange={e => updateTier(idx, 'price', e.target.value)}
                            />
                          </div>
                          {eventData.tiers.length > 1 && (
                            <Trash2 size={20} className="tier-delete" onClick={() => {
                              const newTiers = eventData.tiers.filter((_, i) => i !== idx);
                              setEventData({...eventData, tiers: newTiers});
                            }} />
                          )}
                        </div>
                      ))}
                      
                      <button 
                        onClick={addTier}
                        style={{
                          width: '100%', padding: '1rem', background: 'transparent', 
                          border: '1px dashed rgba(255,255,255,0.3)', color: glassTheme.textSecondary,
                          borderRadius: '12px', cursor: 'pointer', transition: '0.3s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.borderColor = glassTheme.primary}
                        onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.3)'}
                      >
                        <Plus size={18} style={{display:'inline', marginRight:'8px'}} /> Add Another Tier
                      </button>
                    </div>
                  </>
                )}

                {step === 4 && (
                  <>
                    <h2 className="step-title">Review & Launch</h2>
                    <p className="step-subtitle">You're ready to go live.</p>

                    <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '16px', padding: '2rem', border: '1px solid rgba(255,255,255,0.1)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                        <span style={{ color: glassTheme.textSecondary }}>Event Title</span>
                        <span style={{ fontWeight: 700 }}>{eventData.title || 'Untitled'}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                        <span style={{ color: glassTheme.textSecondary }}>Date</span>
                        <span>{eventData.date || 'Not set'}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: glassTheme.textSecondary }}>Base Price</span>
                        <span>${eventData.tiers[0]?.price || 0}</span>
                      </div>
                    </div>

                    <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                      <ShieldCheck size={20} style={{ color: glassTheme.success }} />
                      <p style={{ fontSize: '0.9rem', color: glassTheme.textSecondary }}>
                        By clicking "Launch Event", you agree to our community guidelines and content policies.
                      </p>
                    </div>
                  </>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="actions-container">
              {step > 1 && (
                <button className="back-btn" onClick={handleBack}>
                  Back
                </button>
              )}
              <button className="next-btn" onClick={handleNext} disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <div className="spinner"></div> Processing...
                  </>
                ) : step === 4 ? (
                  <>
                    <Zap size={20} /> Launch Event
                  </>
                ) : (
                  <>
                    Continue <ArrowRight size={20} />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* --- RIGHT PANEL: LIVE PREVIEW --- */}
          <div className="preview-panel">
            <LivePreview data={eventData} />
            
            {/* Extra aesthetic elements */}
            <div style={{ marginTop: '3rem', textAlign: 'center', color: glassTheme.textSecondary, fontSize: '0.8rem' }}>
              <p>Previewing on Desktop View</p>
              <div style={{ marginTop: '0.5rem', display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#fff' }}></div>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)' }}></div>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)' }}></div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </>
  );
};

export default CreateEventPage;
