import { useLocation } from 'react-router-dom';
import EventRegistration from './EventRegistration';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  motion, 
  useScroll, 
  useTransform, 
  useSpring, 
  AnimatePresence 
} from 'framer-motion';
import { 
  Search, 
  Filter, 
  Grid3X3, 
  List, 
  ArrowUpDown, 
  Calendar, 
  MapPin, 
  Clock, 
  Users, 
  Star,
  Heart,
  Bookmark,
  Share2,
  X,
  ChevronDown,
  Sparkles,
  TrendingUp,
  Flame,
  Award,
  Tag,
  Globe,
  Briefcase,
  Video,
  Code,
  GraduationCap,
  Microscope,
  Palette,
  Music,
  Gamepad2,
  DollarSign,
  ArrowRight,
  CheckCircle,
  ExternalLink,
  Bell,
  Settings,
  LayoutGrid,
  PlusCircle, // ADDED THIS
  ArrowUp     // ADDED THIS
} from 'lucide-react';

// =============================================
// LIQUID GLASS STYLES & THEME CONFIG
// =============================================

const glassTheme = {
  background: 'rgba(15, 23, 42, 0.6)',
  surface: 'rgba(255, 255, 255, 0.03)',
  surfaceHover: 'rgba(255, 255, 255, 0.07)',
  border: 'rgba(255, 255, 255, 0.08)',
  borderHighlight: 'rgba(99, 102, 241, 0.3)',
  primary: '#8b5cf6',
  secondary: '#ec4899',
  accent: '#06b6d4',
  text: '#f8fafc',
  textSecondary: '#94a3b8',
  blur: '16px'
};

const pageStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');

  .all-events-page-container {
    font-family: 'Outfit', sans-serif;
    min-height: 100vh;
    background:rgba(2,2,2,0.2);
    color: ${glassTheme.text};
    position: relative;
    overflow-x: hidden;
    padding-bottom: 100px;
  }

  /* --- Liquid Background Animation --- */
  .liquid-background {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    z-index: -1;
    overflow: hidden;
    pointer-events: none;
  }

  .orb {
    position: absolute;
    border-radius: 50%;
    filter: blur(80px);
    opacity: 0.4;
    animation: drift 20s infinite alternate cubic-bezier(0.4, 0, 0.2, 1);
  }

  .orb-1 {
    top: -10%;
    left: -10%;
    width: 50vw;
    height: 50vw;
    background: radial-gradient(circle, rgba(139, 92, 246, 0.4) 0%, transparent 70%);
    animation-delay: 0s;
  }

  .orb-2 {
    bottom: -10%;
    right: -10%;
    width: 60vw;
    height: 60vw;
    background: radial-gradient(circle, rgba(236, 72, 153, 0.3) 0%, transparent 70%);
    animation-delay: -5s;
  }

  .orb-3 {
    top: 40%;
    left: 40%;
    width: 40vw;
    height: 40vw;
    background: radial-gradient(circle, rgba(6, 182, 212, 0.2) 0%, transparent 70%);
    animation-delay: -10s;
  }

  .noise-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: -1;
    opacity: 0.05;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
    pointer-events: none;
  }

  @keyframes drift {
    0% { transform: translate(0, 0) scale(1); }
    50% { transform: translate(30px, -50px) scale(1.1); }
    100% { transform: translate(-20px, 20px) scale(0.95); }
  }

  /* --- Glass Components --- */
  .glass-header {
    position: sticky;
    top: 0;
    z-index: 50;
    background: rgba(2, 2, 2, 0.1);
    backdrop-filter: blur(${glassTheme.blur});
    -webkit-backdrop-filter: blur(${glassTheme.blur});
    border-bottom: 1px solid ${glassTheme.border};
    padding: 1rem 2rem;
    transition: all 0.3s ease;
  }

  .glass-header.scrolled {
    padding: 0.75rem 2rem;
    background: rgba(15, 23, 42, 0.85);
    box-shadow: 0 4px 30px rgba(0, 0, 0, 0.1);
  }

  .search-glass-container {
    position: relative;
    max-width: 600px;
    width: 100%;
  }

  .search-input {
    width: 100%;
    padding: 1rem 1rem 1rem 3.5rem;
    background: ${glassTheme.surface};
    border: 1px solid ${glassTheme.border};
    border-radius: 16px;
    color: white;
    font-size: 1rem;
    transition: all 0.3s ease;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  }

  .search-input:focus {
    outline: none;
    border-color: ${glassTheme.primary};
    background: rgba(255, 255, 255, 0.05);
    box-shadow: 0 0 0 4px rgba(139, 92, 246, 0.1);
  }

  .search-icon-wrapper {
    position: absolute;
    left: 1rem;
    top: 50%;
    transform: translateY(-50%);
    color: ${glassTheme.textSecondary};
  }

  .filter-pill-container {
    display: flex;
    gap: 0.75rem;
    overflow-x: auto;
    padding-bottom: 0.5rem;
    scrollbar-width: none; /* Firefox */
  }
  
  .filter-pill-container::-webkit-scrollbar {
    display: none; /* Chrome/Safari */
  }

  .filter-pill {
    flex-shrink: 0;
    padding: 0.6rem 1.2rem;
    border-radius: 100px;
    background: ${glassTheme.surface};
    border: 1px solid ${glassTheme.border};
    color: ${glassTheme.textSecondary};
    font-size: 0.9rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .filter-pill:hover {
    background: ${glassTheme.surfaceHover};
    border-color: rgba(255, 255, 255, 0.2);
    transform: translateY(-2px);
  }

  .filter-pill.active {
    background: linear-gradient(135deg, rgba(139, 92, 246, 0.2), rgba(236, 72, 153, 0.2));
    border-color: ${glassTheme.borderHighlight};
    color: #fff;
    box-shadow: 0 0 15px rgba(139, 92, 246, 0.2);
  }

  /* --- Masonry Grid Layout --- */
  .masonry-grid {
    column-count: 3;
    column-gap: 2rem;
    padding: 2rem;
    max-width: 1600px;
    margin: 0 auto;
  }

  @media (max-width: 1200px) {
    .masonry-grid { column-count: 2; }
  }
  @media (max-width: 768px) {
    .masonry-grid { column-count: 1; }
  }

  .event-card-wrapper {
    break-inside: avoid;
    margin-bottom: 2rem;
    position: relative;
  }

  /* --- Advanced Event Card --- */
  .glass-event-card {
    background: ${glassTheme.surface};
    border: 1px solid ${glassTheme.border};
    border-radius: 24px;
    overflow: hidden;
    backdrop-filter: blur(10px);
    transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    position: relative;
    cursor: pointer;
    display: flex;
    flex-direction: column;
  }

  .glass-event-card:hover {
    transform: translateY(-10px) scale(1.02);
    border-color: ${glassTheme.borderHighlight};
    box-shadow: 0 20px 40px -10px rgba(0, 0, 0, 0.5), 
                0 0 20px rgba(139, 92, 246, 0.1);
  }

  .card-image-container {
    position: relative;
    width: 100%;
    overflow: hidden;
  }

  .card-image {
    width: 100%;
    height: auto;
    display: block;
    transition: transform 0.7s ease;
  }

  .glass-event-card:hover .card-image {
    transform: scale(1.1);
  }

  .card-overlay {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: linear-gradient(to bottom, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.8) 100%);
    opacity: 0.6;
    transition: opacity 0.3s;
  }

  .glass-event-card:hover .card-overlay {
    opacity: 0.8;
  }

  .card-badges {
    position: absolute;
    top: 1rem;
    left: 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    z-index: 2;
  }

  .status-badge {
    padding: 0.4rem 0.8rem;
    border-radius: 8px;
    font-size: 0.75rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    backdrop-filter: blur(8px);
    box-shadow: 0 4px 6px rgba(0,0,0,0.2);
  }

  .status-live {
    background: rgba(239, 68, 68, 0.9);
    color: white;
  }
  
  .status-upcoming {
    background: rgba(6, 182, 212, 0.9);
    color: white;
  }

  .card-actions {
    position: absolute;
    top: 1rem;
    right: 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    z-index: 2;
    opacity: 0;
    transform: translateX(10px);
    transition: all 0.3s ease;
  }

  .glass-event-card:hover .card-actions {
    opacity: 1;
    transform: translateX(0);
  }

  .icon-btn {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.15);
    backdrop-filter: blur(8px);
    border: 1px solid rgba(255, 255, 255, 0.2);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s;
  }

  .icon-btn:hover {
    background: white;
    color: black;
    transform: scale(1.1);
  }

  .card-content {
    padding: 1.5rem;
    position: relative;
    z-index: 2;
  }

  .card-category {
    font-size: 0.8rem;
    color: ${glassTheme.secondary};
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    margin-bottom: 0.5rem;
  }

  .card-title {
    font-size: 1.25rem;
    font-weight: 700;
    line-height: 1.3;
    margin-bottom: 0.75rem;
    color: white;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .card-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    margin-bottom: 1rem;
    font-size: 0.85rem;
    color: ${glassTheme.textSecondary};
  }

  .meta-item {
    display: flex;
    align-items: center;
    gap: 0.35rem;
  }

  .card-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: auto;
    padding-top: 1rem;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
  }

  .organizer-info {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .organizer-avatar {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    object-fit: cover;
  }

  .organizer-name {
    font-size: 0.85rem;
    color: ${glassTheme.textSecondary};
  }

  .apply-btn {
    padding: 0.5rem 1rem;
    background: rgba(2,2,2,0.2);
    backdrop-filter: blur(10px);
    border: none;
    border-radius: 100px;
    color: white;
    font-size: 0.85rem;
    font-weight: 600;
    cursor: pointer;
    transition: transform 0.2s;
    
  }

  .apply-btn:hover {
    transform: scale(1.05);
    box-shadow: 0 0 15px rgba(139, 92, 246, 0.5);
  }

  .apply-btn.registered {
    background: rgba(16, 185, 129, 0.2);
    border: 1px solid rgba(16, 185, 129, 0.45);
    color: #a7f3d0;
    cursor: default;
    box-shadow: none;
  }

  .apply-btn.registered:hover {
    transform: none;
    box-shadow: none;
  }

  .card-footer-actions {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .community-inline-btn {
    padding: 0.5rem 0.85rem;
    background: rgba(6, 182, 212, 0.15);
    border: 1px solid rgba(6, 182, 212, 0.4);
    border-radius: 100px;
    color: #67e8f9;
    font-size: 0.8rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
  }

  .community-inline-btn:hover {
    background: rgba(6, 182, 212, 0.22);
    transform: translateY(-1px);
  }

  /* --- Parallax Hero Text --- */
  .hero-section {
    padding: 4rem 2rem 2rem;
    text-align: center;
    position: relative;
  }

  .hero-title {
    font-size: 4rem;
    font-weight: 800;
    line-height: 1.1;
    margin-bottom: 1rem;
    background: linear-gradient(to right, #fff, #94a3b8, #fff);
    background-size: 200% auto;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    animation: shine 5s linear infinite;
  }

  @keyframes shine {
    to { background-position: 200% center; }
  }

  .hero-subtitle {
    font-size: 1.2rem;
    color: ${glassTheme.textSecondary};
    max-width: 600px;
    margin: 0 auto 3rem;
  }

  /* --- Floating Controls --- */
  .floating-controls {
    position: fixed;
    bottom: 2rem;
    right: 2rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    z-index: 40;
  }

  .fab {
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background: linear-gradient(135deg, ${glassTheme.primary}, ${glassTheme.secondary});
    border: none;
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.5);
    transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  }

  .fab:hover {
    transform: scale(1.1) rotate(90deg);
  }
`;

// =============================================
// DATA GENERATION UTILITIES
// =============================================

const CATEGORIES = [
  { id: 'all', name: 'All Events', icon: <Globe size={16} /> },
  { id: 'hackathon', name: 'Hackathons', icon: <Code size={16} /> },
  { id: 'internship', name: 'Internships', icon: <Briefcase size={16} /> },
  { id: 'webinar', name: 'Webinars', icon: <Video size={16} /> },
  { id: 'workshop', name: 'Workshops', icon: <Users size={16} /> },
  { id: 'scholarship', name: 'Scholarships', icon: <GraduationCap size={16} /> },
  { id: 'cultural', name: 'Cultural', icon: <Music size={16} /> },
  { id: 'sports', name: 'Sports', icon: <Gamepad2 size={16} /> }
];

const generateEvents = (count) => {
  const types = ['hackathon', 'internship', 'webinar', 'workshop', 'cultural'];
  const images = [
    'https://picsum.photos/seed/tech1/600/400',
    'https://picsum.photos/seed/art2/600/800',
    'https://picsum.photos/seed/code3/600/500',
    'https://picsum.photos/seed/meet4/600/600',
    'https://picsum.photos/seed/hack5/600/450',
    'https://picsum.photos/seed/design6/600/750',
    'https://picsum.photos/seed/ai7/600/550'
  ];
  
  return Array.from({ length: count }, (_, i) => ({
    id: `ev-${i}`,
    title: [
      'Global AI Innovation Summit 2024',
      'Full Stack Developer Internship',
      'UI/UX Design Masterclass',
      'Cybersecurity CTF Challenge',
      'Sustainable Architecture Workshop',
      'Digital Marketing Bootcamp',
      'Investment Banking Virtual Fair',
      'Indie Game Jam Weekend'
    ][i % 8] + (i > 7 ? ` - Series ${i}` : ''),
    category: types[i % types.length],
    type: i % 3 === 0 ? 'live' : 'upcoming',
    date: `Oct ${10 + i}, 2024`,
    image: images[i % images.length],
    location: i % 2 === 0 ? 'San Francisco, CA' : 'Virtual Event',
    participants: 120 + i * 15,
    rating: (4.0 + Math.random()).toFixed(1),
    organizer: `TechCorp ${i + 1}`,
    organizerAvatar: `https://picsum.photos/seed/avatar${i}/50/50`,
    tags: ['AI', 'Remote', 'Paid', 'Free'][i % 4].split(','),
    description: 'Join thousands of participants in this premier event designed to accelerate your career and expand your network.'
  }));
};

const mapEventCategoryId = (category) => {
  const normalized = String(category || '').toLowerCase();
  if (normalized.includes('hack')) return 'hackathon';
  if (normalized.includes('intern')) return 'internship';
  if (normalized.includes('webinar')) return 'webinar';
  if (normalized.includes('workshop')) return 'workshop';
  if (normalized.includes('scholar')) return 'scholarship';
  if (normalized.includes('cultur')) return 'cultural';
  if (normalized.includes('sport')) return 'sports';
  return 'all';
};

const mapEventType = (event) => {
  const normalized = String(event?.type || event?.status || '').toLowerCase();
  return normalized === 'live' ? 'live' : 'upcoming';
};

const mapIncomingEvent = (event, index) => {
  const categoryLabel = typeof event?.category === 'string' && event.category ? event.category : 'Event';
  return {
    ...event,
    id: event?.id || `event-${index}`,
    title: event?.title || 'Untitled Event',
    category: mapEventCategoryId(categoryLabel),
    categoryLabel,
    type: mapEventType(event),
    date: event?.date || 'TBA',
    image: event?.image || `https://picsum.photos/seed/all-events-${index}/600/450`,
    location: event?.location || 'Virtual Event',
    participants: Number(event?.participants ?? event?.registrationCount ?? 0) || 0,
    organizer: event?.organizer || 'Event Host',
    organizerAvatar: event?.organizerAvatar || event?.organizerLogo || `https://picsum.photos/seed/org-${index}/50/50`,
    description: event?.description || 'Join this event to learn and connect with the community.'
  };
};

const buildEventsForPage = (incomingEvents) => {
  if (!Array.isArray(incomingEvents)) {
    return generateEvents(24);
  }
  return incomingEvents.map(mapIncomingEvent);
};

// =============================================
// SUB-COMPONENTS
// =============================================

const ParallaxText = ({ children, className = '' }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });
  
  const y = useTransform(scrollYProgress, [0, 1], [50, -50]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);

  return (
    <motion.div ref={ref} style={{ y, opacity }} className={className}>
      {children}
    </motion.div>
  );
};

const EventCard = ({ event, onSave, onShare, onRegister, onJoinCommunity, isRegistered, index }) => {
  return (
    <motion.div
      className="event-card-wrapper"
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.05 }}
      whileHover={{ zIndex: 10 }}
    >
      <div className="glass-event-card">
        <div className="card-image-container">
          <img src={event.image} alt={event.title} className="card-image" />
          <div className="card-overlay"></div>
          
          <div className="card-badges">
            <span className={`status-badge ${event.type === 'live' ? 'status-live' : 'status-upcoming'}`}>
              {event.type === 'live' ? <Flame size={12} style={{display:'inline', marginRight:4}}/> : <Clock size={12} style={{display:'inline', marginRight:4}}/>}
              {event.type.toUpperCase()}
            </span>
            <span className="status-badge" style={{background: 'rgba(0,0,0,0.5)', color: '#fff', backdropFilter: 'blur(4px)'}}>
              {event.categoryLabel || event.category}
            </span>
          </div>

          <div className="card-actions">
            <motion.button 
              className="icon-btn"
              whileTap={{ scale: 0.9 }}
              onClick={(e) => { e.stopPropagation(); onSave(event.id); }}
            >
              <Bookmark size={16} />
            </motion.button>
            <motion.button 
              className="icon-btn"
              whileTap={{ scale: 0.9 }}
              onClick={(e) => { e.stopPropagation(); onShare(event.id); }}
            >
              <Share2 size={16} />
            </motion.button>
            <motion.button 
              className="icon-btn"
              whileTap={{ scale: 0.9 }}
            >
              <ExternalLink size={16} />
            </motion.button>
          </div>
        </div>

        <div className="card-content">
          <div className="card-category">{event.categoryLabel || event.category}</div>
          <h3 className="card-title">{event.title}</h3>
          
          <div className="card-meta">
            <div className="meta-item">
              <Calendar size={14} />
              {event.date}
            </div>
            <div className="meta-item">
              <MapPin size={14} />
              {event.location}
            </div>
            <div className="meta-item">
              <Users size={14} />
              {event.participants}+
            </div>
          </div>

          <div className="card-footer">
            <div className="organizer-info">
              <img src={event.organizerAvatar} alt="Org" className="organizer-avatar" />
              <span className="organizer-name">{event.organizer}</span>
            </div>
            <div className="card-footer-actions">
              <button
                className="community-inline-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onJoinCommunity(event.id);
                }}
              >
                Join Community
              </button>
              <button
                className={`apply-btn ${isRegistered ? 'registered' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  if (isRegistered) return;
                  onRegister();
                }}
              >
                {isRegistered ? 'Registered' : 'Register'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const FilterControls = ({ activeCategory, setActiveCategory, viewMode, setViewMode, sortBy, setSortBy }) => {
  return (
    <div className="glass-header">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '1600px', margin: '0 auto' }}>
        
        {/* Top Row: Search & View Options */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' }}>
          <div className="search-glass-container">
            <div className="search-icon-wrapper">
              <Search size={20} />
            </div>
            <input 
              type="text" 
              className="search-input" 
              placeholder="Search for events, organizers, or skills..." 
            />
          </div>

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div style={{ 
              display: 'flex', 
              background: glassTheme.surface, 
              padding: '4px', 
              borderRadius: '12px', 
              border: `1px solid ${glassTheme.border}` 
            }}>
              <motion.button 
                onClick={() => setViewMode('grid')}
                style={{ 
                  padding: '8px 16px', 
                  borderRadius: '8px', 
                  background: viewMode === 'grid' ? 'rgba(255,255,255,0.1)' : 'transparent', 
                  color: viewMode === 'grid' ? '#fff' : glassTheme.textSecondary,
                  border: 'none', cursor: 'pointer'
                }}
              >
                <LayoutGrid size={18} />
              </motion.button>
              <motion.button 
                onClick={() => setViewMode('list')}
                style={{ 
                  padding: '8px 16px', 
                  borderRadius: '8px', 
                  background: viewMode === 'list' ? 'rgba(255,255,255,0.1)' : 'transparent', 
                  color: viewMode === 'list' ? '#fff' : glassTheme.textSecondary,
                  border: 'none', cursor: 'pointer'
                }}
              >
                <List size={18} />
              </motion.button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: glassTheme.textSecondary, fontSize: '0.9rem' }}>
              <ArrowUpDown size={16} />
              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'inherit',
                  cursor: 'pointer',
                  outline: 'none',
                  fontWeight: 500
                }}
              >
                <option value="trending" style={{color: '#000'}}>Trending</option>
                <option value="newest" style={{color: '#000'}}>Newest</option>
                <option value="deadline" style={{color: '#000'}}>Deadline</option>
              </select>
            </div>
          </div>
        </div>

        {/* Bottom Row: Categories */}
        <div className="filter-pill-container">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`filter-pill ${activeCategory === cat.id ? 'active' : ''}`}
            >
              {cat.icon}
              {cat.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// =============================================
// MAIN COMPONENT: AllEventsPage
// =============================================

const AllEventsPage = ({ events: propEvents, currentUser, onRegistrationComplete }) => {
const location = useLocation();
const incomingCategory = location.state?.category || 'All Events';
const initialCategoryId = mapEventCategoryId(incomingCategory);
const [selectedEvent, setSelectedEvent] = useState(null);
  const [events, setEvents] = useState(buildEventsForPage(propEvents));
  const [registeredEventIds, setRegisteredEventIds] = useState(
    Array.isArray(currentUser?.registeredEvents) ? currentUser.registeredEvents : []
  );
const [activeCategory, setActiveCategory] = useState(initialCategoryId);
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('trending');
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  // Parallax ref for background
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 500], [0, 200]);
  const y2 = useTransform(scrollY, [0, 500], [0, -150]);

  // Handle Scroll
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setEvents(buildEventsForPage(propEvents));
  }, [propEvents]);

  useEffect(() => {
    setRegisteredEventIds(Array.isArray(currentUser?.registeredEvents) ? currentUser.registeredEvents : []);
  }, [currentUser]);

  // Handlers
  const handleSave = (id) => {
    console.log(`Saved event ${id}`);
    // Add visual feedback logic here
  };

  const handleShare = (id) => {
    console.log(`Shared event ${id}`);
  };

  const handleRegistrationComplete = ({ eventId, isAlreadyRegistered, registration }) => {
    if (eventId && !registeredEventIds.includes(eventId)) {
      setRegisteredEventIds((prev) => [...prev, eventId]);
    }

    if (eventId && !isAlreadyRegistered) {
      setEvents((prev) =>
        prev.map((event) =>
          event.id === eventId
            ? { ...event, participants: Number(event.participants || 0) + 1 }
            : event
        )
      );
    }

    if (typeof onRegistrationComplete === 'function') {
      onRegistrationComplete({ eventId, isAlreadyRegistered, registration });
    }
  };

  // Filter Logic
  const filteredEvents = useMemo(() => {
    let result = events;
    if (activeCategory !== 'all') {
      result = result.filter(e => e.category === activeCategory);
    }
    
    // Sort Logic (Simulated)
    if (sortBy === 'trending') {
      result = [...result].sort((a, b) => b.participants - a.participants);
    }
    
    return result;
  }, [events, activeCategory, sortBy]);

  return (
    <>
      <style>{pageStyles}</style>
      <div className="all-events-page-container">
        
        {/* Liquid Background Layers */}
        <div className="liquid-background">
          <motion.div className="orb orb-1" style={{ y: y1 }} />
          <motion.div className="orb orb-2" style={{ y: y2 }} />
          <div className="orb orb-3" />
          <div className="noise-overlay" />
        </div>

        {/* Header Controls */}
        <FilterControls 
          activeCategory={activeCategory} 
          setActiveCategory={setActiveCategory}
          viewMode={viewMode}
          setViewMode={setViewMode}
          sortBy={sortBy}
          setSortBy={setSortBy}
        />

        {/* Hero Section with Parallax Text */}
        <section className="hero-section">
          <ParallaxText>
            <motion.h1 
              className="hero-title"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8 }}
            >
              Explore <span style={{ color: glassTheme.primary }}>Possibilities</span>
            </motion.h1>
          </ParallaxText>
          <ParallaxText>
            <motion.p 
              className="hero-subtitle"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.8 }}
            >
              Curated opportunities from the world's most innovative organizations. 
              Discover your next breakthrough moment.
            </motion.p>
          </ParallaxText>
        </section>

        {/* Content Grid */}
        <div className="masonry-grid">
          <AnimatePresence>
{filteredEvents.map((event, index) => (
  <EventCard 
    key={event.id} 
    event={event} 
    index={index}
    onSave={handleSave} 
    onShare={handleShare} 
    isRegistered={registeredEventIds.includes(event.id)}
    onRegister={() => setSelectedEvent(event)} 
    onJoinCommunity={(eventId) => navigate(`/community/${eventId}`)}
  />
  
))}          </AnimatePresence>
        </div>

        {/* Empty State */}
        {filteredEvents.length === 0 && (
          <div style={{ textAlign: 'center', padding: '4rem', color: glassTheme.textSecondary }}>
            <Sparkles size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
            <h3>No events found in this category</h3>
            <p>Try selecting a different category or check back later.</p>
          </div>
        )}

        {/* Floating Action Button */}
        <div className="floating-controls">
          <motion.button 
            className="fab"
            whileHover={{ rotate: 90 }}
            onClick={() => console.log("Create Event Clicked")}
            title="Create Event"
          >
            <PlusCircle size={24} />
          </motion.button>
          <motion.button 
            className="fab" 
            style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)' }}
            whileHover={{ y: -5 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            title="Back to Top"
          >
            <ArrowUp size={20} />
          </motion.button>
        </div>
<AnimatePresence>
  {selectedEvent && (
    <EventRegistration 
      event={selectedEvent} 
      currentUser={currentUser}
      onRegistered={handleRegistrationComplete}
      onClose={() => setSelectedEvent(null)} 
    />
  )}
</AnimatePresence>
      </div>
    </>
  );
};

export default AllEventsPage;
