
import TicketViewPage from './TicketViewPage';
import CoordinatorDashboard from './CoordinatorDashboard';
import { useTranslation } from 'react-i18next';
import CommunityChatPage from './CommunityChatPage'; 
import LoginPage from './LoginPage';
import { supabase } from './supabaseClient';
import HostDashboard from './HostDashboard'; 
import AIPage from './AIPage';
import AllEventsPage from './AllEventsPage';
import EventRegistration from './EventRegistration';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Routes, 
  Route, 
  Link, 
  Navigate,
  useLocation,
  useNavigate,
  useParams
} from 'react-router-dom';
import { 
  motion, 
  AnimatePresence,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue
} from 'framer-motion';
import { 
  Search, 
  Calendar, 
  MapPin, 
  Users, 
  Trophy, 
  Code, 
  Award,
  TrendingUp,
  Filter,
  Bell,
  User,
  Star,
  ChevronRight,
  Sparkles,
  Zap,
  Globe,
  Clock,
  Tag,
  Heart,
  Share2,
  MessageSquare,
  Mail,
  Phone,
  Bookmark,
  Eye,
  BarChart3,
  Settings,
  LogOut,
  PlusCircle,
  Edit,
  Trash2,
  CheckCircle,
  X,
  Menu,
  XCircle,
  Image, 
  Link2, 
  ArrowUp, 
  MoreHorizontal,
  LayoutGrid,
  List,
  Shield,
  Flame
} from 'lucide-react';
import './App.css';

// =============================================
// EXTENSIVE DATA MODELS AND UTILITIES
// =============================================

const EventCategories = {
  ALL: 'All Events',
  HACKATHON: 'Hackathons',
  COMPETITION: 'Competitions',
  WORKSHOP: 'Workshops',
  CONFERENCE: 'Conferences',
  WEBINAR: 'Webinars',
  INTERNSHIP: 'Internships',
  SCHOLARSHIP: 'Scholarships',
  JOB_FAIR: 'Job Fairs',
  CULTURAL: 'Cultural Events',
  SPORTS: 'Sports Events',
  NETWORKING: 'Networking Events'
};

const EventStatus = {
  UPCOMING: 'upcoming',
  LIVE: 'live',
  PAST: 'past',
  REGISTRATION_OPEN: 'registration_open',
  REGISTRATION_CLOSED: 'registration_closed'
};

const UserType = {
  PARTICIPANT: 'participant',
  ORGANIZER: 'organizer',
  ADMIN: 'admin'
};

const parseJson = (rawValue, fallback) => {
  if (!rawValue) return fallback;

  try {
    const parsed = JSON.parse(rawValue);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
};

const APP_STORAGE_KEYS = {
  PUBLIC_EVENTS: 'unstop_created_events',
  HOST_EVENTS: 'host_events',
  EVENT_CREATION_NOTIFICATIONS: 'event_creation_notifications',
  ATTENDEE_NOTIFICATIONS: 'attendee_notifications'
};

const getNotificationUserIdentity = (user = {}) =>
  String(user?.email || user?.id || 'guest').trim().toLowerCase() || 'guest';

const getAttendeeNotificationsStorageKey = (user = {}) =>
  `${APP_STORAGE_KEYS.ATTENDEE_NOTIFICATIONS}::${getNotificationUserIdentity(user)}`;

const formatNotificationTime = (value) => {
  const parsedTime = new Date(value || Date.now()).getTime();
  if (!Number.isFinite(parsedTime)) return 'Just now';

  const diffMs = Date.now() - parsedTime;
  if (diffMs < 60 * 1000) return 'Just now';
  if (diffMs < 60 * 60 * 1000) return `${Math.floor(diffMs / (60 * 1000))}m ago`;
  if (diffMs < 24 * 60 * 60 * 1000) return `${Math.floor(diffMs / (60 * 60 * 1000))}h ago`;
  if (diffMs < 7 * 24 * 60 * 60 * 1000) return `${Math.floor(diffMs / (24 * 60 * 60 * 1000))}d ago`;

  return new Date(parsedTime).toLocaleDateString();
};

const createDefaultNotifications = (t) => {
  const now = Date.now();

  return [
    {
      id: 'NOT-001',
      type: 'event',
      title: t('registrationConfirmed'),
      message: 'Your registration for Global AI Hackathon is confirmed',
      time: '2 hours ago',
      createdAt: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
      read: false
    },
    {
      id: 'NOT-002',
      type: 'reminder',
      title: t('eventStartingSoon'),
      message: 'Global AI Hackathon starts in 3 days',
      time: '1 day ago',
      createdAt: new Date(now - 24 * 60 * 60 * 1000).toISOString(),
      read: false
    },
    {
      id: 'NOT-003',
      type: 'achievement',
      title: t('newAchievementUnlocked'),
      message: 'You earned the "Hackathon Champion" badge',
      time: '2 days ago',
      createdAt: new Date(now - 2 * 24 * 60 * 60 * 1000).toISOString(),
      read: true
    }
  ];
};

const createEventPublishedNotification = (notification, t) => {
  const createdAt = notification?.createdAt || new Date().toISOString();

  return {
    id: `NOT-EVT-${notification?.eventId || Date.now()}`,
    sourceEventId: notification?.eventId || null,
    type: 'event',
    title: t('newEventPublished'),
    message: t('eventCreatedNotificationMessage', {
      eventTitle: notification?.title || 'Untitled event'
    }),
    time: formatNotificationTime(createdAt),
    createdAt,
    read: false
  };
};

// Mock data for events with extensive details
const generateMockEvents = () => {
  return [
    {
      id: 'EV-2024-001',
      title: 'Global AI Innovation Hackathon 2024',
      description: 'Join the world\'s most prestigious AI hackathon where innovators, developers, and AI enthusiasts come together to build groundbreaking solutions for real-world problems.',
      detailedDescription: `
        <h2>About the Hackathon</h2>
        <p>The Global AI Innovation Hackathon is a premier event that brings together AI enthusiasts, data scientists, and developers from around the world.</p>
        <h3>Prizes</h3>
        <ul><li>1st Place: $50,000</li><li>2nd Place: $25,000</li></ul>
      `,
      category: EventCategories.HACKATHON,
      status: EventStatus.LIVE,
      date: '2024-10-20',
      endDate: '2024-10-22',
      time: '09:00',
      timezone: 'UTC',
      location: 'Virtual & On-site (San Francisco, CA)',
      coordinates: { lat: 37.7749, lng: -122.4194 },
      organizer: 'AI Innovation Foundation',
      organizerId: 'ORG-AI-001',
      organizerLogo: 'https://picsum.photos/100/100?random=1',
      registrationCount: 2543,
      maxParticipants: 5000,
      registrationDeadline: '2024-10-15',
      fee: 0,
      prizePool: 100000,
      tags: ['AI', 'Machine Learning', 'Deep Learning', 'Computer Vision', 'NLP'],
      skills: ['Python', 'TensorFlow', 'PyTorch', 'Data Science', 'Cloud Computing'],
      difficulty: 'Advanced',
      duration: '48 hours',
      website: 'https://ai-hackathon.example.com',
      contactEmail: 'contact@ai-hackathon.example.com',
      socialLinks: {
        twitter: 'https://twitter.com/ai_hackathon',
        linkedin: 'https://linkedin.com/company/ai-hackathon',
        discord: 'https://discord.gg/ai-hackathon'
      },
      featured: true,
      rating: 4.8,
      reviewCount: 342,
      savedCount: 1250,
      views: 15432,
      requirements: ['Laptop', 'Stable Internet', 'Basic AI/ML Knowledge'],
      deliverables: ['GitHub Repository', 'Presentation Deck', 'Demo Video'],
      judgingPanel: [
        { name: 'Dr. Sarah Chen', role: 'AI Research Director at Google', avatar: 'https://picsum.photos/50/50?random=2' },
        { name: 'Michael Rodriguez', role: 'CTO at OpenAI', avatar: 'https://picsum.photos/50/50?random=3' }
      ],
      sponsors: [
        { name: 'Google Cloud', logo: 'https://picsum.photos/80/40?random=5', tier: 'Platinum' },
        { name: 'NVIDIA', logo: 'https://picsum.photos/80/40?random=6', tier: 'Platinum' }
      ]
    },
    {
        id: 'EV-2024-002',
        title: 'Web Dev Bootcamp 2024',
        description: 'An intensive example event for learning full stack web development.',
        detailedDescription: 'Learn React, Node.js, and databases in this comprehensive bootcamp.',
        category: EventCategories.WORKSHOP,
        status: EventStatus.UPCOMING,
        date: '2024-11-01',
        time: '10:00',
        timezone: 'EST',
        location: 'New York, NY',
        organizer: 'Tech Examples Inc.',
        organizerLogo: 'https://picsum.photos/100/100?random=9',
        registrationCount: 120,
        fee: 50,
        prizePool: 0,
        tags: ['Web Dev', 'React', 'Node.js'],
        rating: 4.5,
        reviewCount: 20,
        savedCount: 45,
        views: 300
    }
  ];
};

// =============================================
// LIQUID GLASS THEME COMPONENTS
// =============================================

const LiquidGlassCard = ({ children, className = '', intensity = 0.15, blur = 10, ...props }) => {
  return (
    <motion.div
      className={`liquid-glass-card ${className}`}
      style={{
        '--glass-intensity': intensity,
        '--glass-blur': `${blur}px`,
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, type: 'spring' }}
      {...props}
    >
      <div className="liquid-glass-inner">
        <div className="liquid-reflections">
          <div className="reflection reflection-1"></div>
          <div className="reflection reflection-2"></div>
          <div className="reflection reflection-3"></div>
        </div>
        {children}
      </div>
    </motion.div>
  );
};

const ParallaxLayer = ({ children, depth = 0, className = '' }) => {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 1000], [0, depth * 50]);
  
  return (
    <motion.div
      className={`parallax-layer ${className}`}
      style={{ y }}
    >
      {children}
    </motion.div>
  );
};

const AnimatedBackground = () => {
  return (
    <div className="video-background-container">
      <video 
        autoPlay 
        loop 
        muted 
        playsInline
        className="video-background"
      >
        <source src="/idkk.mp4" type="video/mp4" />
        <source src="/idkk.webm" type="video/webm" />
        Your browser does not support the video tag.
      </video>
      <div className="video-overlay"></div>
    </div>
  );
};

// =============================================
// UPDATED EVENT DETAIL PAGE COMPONENT
// =============================================

const EventDetailPage = ({ events, onRegister, user, onSave }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  
  const event = events.find(e => e.id === id);

  if (!event) {
    return <Navigate to="/" replace />;
  }

  const savedEventIds = Array.isArray(user?.savedEvents) ? user.savedEvents : [];
  const registeredEventIds = Array.isArray(user?.registeredEvents) ? user.registeredEvents : [];
  const isSaved = savedEventIds.includes(event.id);
  const isRegistered = registeredEventIds.includes(event.id);

  return (
    <motion.div 
      className="detail-page-container"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="detail-header-back">
        <button onClick={() => navigate(-1)} className="back-button">
          <ArrowUp size={20} style={{transform: 'rotate(-90deg)'}} />
          {t('back')}
        </button>
      </div>

      <div className="detail-layout">
        <div className="detail-main-content">
          <LiquidGlassCard intensity={0.1} blur={15}>
            <div className="detail-content-inner">
              <div className="detail-title-section">
                <div className="detail-badges">
                  <span className={`badge badge-${event.status}`}>
                    {event.status.replace('_', ' ').toUpperCase()}
                  </span>
                  <span className="badge badge-category">{event.category}</span>
                </div>
                <h1 className="detail-title">{event.title}</h1>
                <p className="detail-subtitle">{event.description}</p>
              </div>

              <div className="detail-info-grid">
                <div className="info-card">
                  <div className="info-icon"><User size={24} /></div>
                  <div className="info-text">
                    <span className="info-label">{t('createdBy')}</span>
                    <span className="info-value">{event.organizer}</span>
                  </div>
                </div>
                <div className="info-card">
                  <div className="info-icon"><Calendar size={24} /></div>
                  <div className="info-text">
                    <span className="info-label">{t('dateAndTime')}</span>
                    <span className="info-value">{event.date} • {event.time} ({event.timezone})</span>
                  </div>
                </div>
                <div className="info-card">
                  <div className="info-icon"><MapPin size={24} /></div>
                  <div className="info-text">
                    <span className="info-label">{t('venue')}</span>
                    <span className="info-value">{event.location}</span>
                  </div>
                </div>
                 <div className="info-card">
                  <div className="info-icon"><Users size={24} /></div>
                  <div className="info-text">
                    <span className="info-label">{t('participants')}</span>
                    <span className="info-value">{event.registrationCount.toLocaleString()} {t('registeredCount')}</span>
                  </div>
                </div>
              </div>

              <hr className="detail-divider" />

              <div className="detail-description-section">
                <h3>{t('aboutEvent')}</h3>
                <div dangerouslySetInnerHTML={{ __html: event.detailedDescription || event.description }} />
              </div>

              <div className="detail-tags">
                {event.tags.map(tag => (
                  <span key={tag} className="tag">{tag}</span>
                ))}
              </div>
            </div>
          </LiquidGlassCard>
        </div>

        <div className="detail-sidebar">
          <motion.div 
            className="detail-action-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="action-card-header">
              {event.fee === 0 ? (
                <span className="price-tag free">{t('free')}</span>
              ) : (
                <span className="price-tag paid">${event.fee}</span>
              )}
              
              <motion.button 
                className={`action-button-save ${isSaved ? 'saved' : ''}`}
                onClick={() => onSave(event.id)}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <Bookmark size={20} />
              </motion.button>
            </div>

            <motion.button 
              className={`register-button-large ${isRegistered ? 'registered' : ''}`}
              onClick={() => onRegister(event.id)}
              whileHover={{ scale: isRegistered ? 1 : 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {isRegistered ? `✓ ${t('registered')}` : t('registerNow')}
            </motion.button>

            <div className="action-footer">
              <div className="stat-mini">
                <Eye size={16} />
                <span>{event.views}</span>
              </div>
              <div className="stat-mini">
                <Star size={16} fill="#fbbf24" stroke="none" />
                <span>{event.rating}</span>
              </div>
            </div>
          </motion.div>

          <LiquidGlassCard className="organizer-card-side">
            <h4>{t('organizer')}</h4>
            <div className="organizer-mini-row">
              <img src={event.organizerLogo} alt={event.organizer} />
              <div>
                <div className="org-name">{event.organizer}</div>
                <div className="org-type">{t('officialOrganizer')}</div>
              </div>
            </div>
          </LiquidGlassCard>
        </div>
      </div>
    </motion.div>
  );
};

// =============================================
// MAIN APPLICATION COMPONENT
// =============================================

const App = ({ user: initialUser = null, onLogout: onLogoutFromRoot = null }) => {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const [events, setEvents] = useState([]);
  const [activeEvent, setActiveEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(Boolean(initialUser));
  const [user, setUser] = useState(initialUser);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(EventCategories.ALL);
  const [notifications, setNotifications] = useState([]);
  const [notificationsReady, setNotificationsReady] = useState(false);
  
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showEventModal, setShowEventModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showAIPage, setShowAIPage] = useState(false);
  const [selectedEventForChat, setSelectedEventForChat] = useState(null);
  const [selectedEventForRegistration, setSelectedEventForRegistration] = useState(null);
  const navigate = useNavigate(); 
  const notificationStorageKey = getAttendeeNotificationsStorageKey(user || initialUser || {});
  const hydratedNotificationStorageKeyRef = useRef('');

  useEffect(() => {
    const injectedStylesheet = document.createElement('style');
    injectedStylesheet.setAttribute('data-app-styles', 'true');
    injectedStylesheet.innerText = styles;
    document.head.appendChild(injectedStylesheet);

    return () => {
      if (document.head.contains(injectedStylesheet)) {
        document.head.removeChild(injectedStylesheet);
      }
    };
  }, []);

  const normalizeNumber = (value, fallback = 0) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  };

  const getEventDedupeKey = (event = {}) =>
    event?.id || `${event?.title || ''}-${event?.date || ''}-${event?.createdAt || ''}`;

  const syncEventCreationNotifications = useCallback(() => {
    const storedEventNotifications = parseJson(
      localStorage.getItem(APP_STORAGE_KEYS.EVENT_CREATION_NOTIFICATIONS),
      []
    );
    const eventNotifications = Array.isArray(storedEventNotifications) ? storedEventNotifications : [];

    if (eventNotifications.length === 0) return;

    const sortedNotifications = [...eventNotifications].sort((a, b) => {
      const aTime = new Date(a?.createdAt || 0).getTime();
      const bTime = new Date(b?.createdAt || 0).getTime();
      return bTime - aTime;
    });

    setNotifications((prevNotifications) => {
      const existingEventIds = new Set(
        prevNotifications
          .map((notification) => notification?.sourceEventId)
          .filter(Boolean)
      );

      const nextNotifications = sortedNotifications
        .filter((notification) => notification?.eventId && !existingEventIds.has(notification.eventId))
        .map((notification) => createEventPublishedNotification(notification, t))
        .slice(0, 10);

      if (nextNotifications.length === 0) {
        return prevNotifications;
      }

      return [...nextNotifications, ...prevNotifications].slice(0, 50);
    });
  }, [t]);

  const normalizeEvent = (event = {}) => ({
    ...event,
    status: typeof event.status === 'string' && event.status ? event.status : EventStatus.UPCOMING,
    description: typeof event.description === 'string' ? event.description : '',
    registrationCount: normalizeNumber(event.registrationCount ?? event.registrations ?? 0),
    prizePool: normalizeNumber(event.prizePool ?? 0),
    views: normalizeNumber(event.views ?? 0),
    savedCount: normalizeNumber(event.savedCount ?? 0),
    reviewCount: normalizeNumber(event.reviewCount ?? event.reviews?.length ?? 0),
    rating: normalizeNumber(event.rating ?? 0),
    tags: Array.isArray(event.tags) ? event.tags : [],
    sponsors: Array.isArray(event.sponsors) ? event.sponsors : []
  });

  const loadEvents = () => {
    setLoading(true);
    try {
      const mockEvents = generateMockEvents();
      const createdEventsRaw = parseJson(localStorage.getItem(APP_STORAGE_KEYS.PUBLIC_EVENTS), []);
      const dashboardEventsRaw = parseJson(localStorage.getItem(APP_STORAGE_KEYS.HOST_EVENTS), []);
      const createdEvents = Array.isArray(createdEventsRaw) ? createdEventsRaw : [];
      const dashboardEvents = Array.isArray(dashboardEventsRaw) ? dashboardEventsRaw : [];
      const seenEventIds = new Set();
      const hostEvents = [...createdEvents, ...dashboardEvents].filter((event) => {
        const dedupeKey = getEventDedupeKey(event);
        if (seenEventIds.has(dedupeKey)) return false;
        seenEventIds.add(dedupeKey);
        return true;
      });

      const allEvents = [...hostEvents, ...mockEvents].map(normalizeEvent);

      setEvents(allEvents);
      setActiveEvent(allEvents[0] || null);
    } catch (error) {
      console.error('Error loading events:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();

    const handleStorageChange = (e) => {
      if (e.key === 'unstop_created_events' || e.key === 'host_events') {
        loadEvents();
      }
    };
    const handleEventsUpdated = () => loadEvents();

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('events-updated', handleEventsUpdated);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('events-updated', handleEventsUpdated);
    };
  }, []);

  useEffect(() => {
    setNotificationsReady(false);
    const storedNotifications = parseJson(localStorage.getItem(notificationStorageKey), null);

    if (Array.isArray(storedNotifications) && storedNotifications.length > 0) {
      setNotifications(storedNotifications);
    } else {
      setNotifications(createDefaultNotifications(t));
    }

    hydratedNotificationStorageKeyRef.current = notificationStorageKey;
    setNotificationsReady(true);
  }, [notificationStorageKey, t]);

  useEffect(() => {
    if (!notificationsReady || hydratedNotificationStorageKeyRef.current !== notificationStorageKey) return;

    localStorage.setItem(notificationStorageKey, JSON.stringify(notifications.slice(0, 50)));
  }, [notificationStorageKey, notifications, notificationsReady]);

  useEffect(() => {
    if (!notificationsReady || user?.userType === 'host') return;

    syncEventCreationNotifications();

    const handleStorageChange = (event) => {
      if (event.key === APP_STORAGE_KEYS.EVENT_CREATION_NOTIFICATIONS) {
        syncEventCreationNotifications();
      }
    };
    const handleEventsUpdated = () => syncEventCreationNotifications();

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('events-updated', handleEventsUpdated);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('events-updated', handleEventsUpdated);
    };
  }, [notificationsReady, syncEventCreationNotifications, user?.userType]);

useEffect(() => {
  if (initialUser) {
    setUser(initialUser);
    setIsAuthenticated(true);
    return;
  }

  const savedUser = localStorage.getItem('eventHorizonCurrentUser');
  if (savedUser) {
    const parsedUser = parseJson(savedUser, null);
    if (parsedUser && typeof parsedUser === 'object') {
      setUser(parsedUser);
      setIsAuthenticated(true);
      console.log('User loaded:', parsedUser.userType);
    } else {
      localStorage.removeItem('eventHorizonCurrentUser');
      setUser(null);
      setIsAuthenticated(false);
    }
  } else {
    setUser(null);
    setIsAuthenticated(false);
  }
}, [initialUser]);

  useEffect(() => {
    if (isAuthenticated && user?.userType !== 'host') {
      loadEvents();
    }
  }, [isAuthenticated, user?.userType]);

  useEffect(() => {
    setShowUserMenu(false);
  }, [location.pathname]);

  const handleLogin = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
    localStorage.setItem('eventHorizonCurrentUser', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('eventHorizonCurrentUser');
    if (typeof onLogoutFromRoot === 'function') {
      onLogoutFromRoot();
    }
  };

  const handleEventRegistration = (eventId) => {
    const targetEvent = events.find((event) => event.id === eventId);
    if (!targetEvent) return;
    setSelectedEventForRegistration(targetEvent);
  };

  const handleRegistrationComplete = ({ eventId, isAlreadyRegistered }) => {
    if (!eventId) return;

    if (!isAlreadyRegistered) {
      setEvents((prevEvents) =>
        prevEvents.map((event) =>
          event.id === eventId
            ? {
                ...event,
                registrationCount: normalizeNumber(event.registrationCount ?? event.registrations ?? 0) + 1
              }
            : event
        )
      );
    }

    if (!user?.registeredEvents?.includes(eventId)) {
      const updatedUser = {
        ...user,
        registeredEvents: [...(user?.registeredEvents || []), eventId]
      };
      setUser(updatedUser);
      localStorage.setItem('eventHorizonCurrentUser', JSON.stringify(updatedUser));
    }
  };
  
  const handleSaveEvent = (eventId) => {
    if (!user) return;
    
    if (user.savedEvents?.includes(eventId)) {
      setUser(prevUser => ({
        ...prevUser,
        savedEvents: prevUser.savedEvents.filter(id => id !== eventId)
      }));
      
      setEvents(prevEvents => 
        prevEvents.map(event => 
          event.id === eventId 
            ? { ...event, savedCount: Math.max(0, normalizeNumber(event.savedCount) - 1) }
            : event
        )
      );
      
      const updatedUser = {
        ...user,
        savedEvents: user.savedEvents.filter(id => id !== eventId)
      };
      localStorage.setItem('eventHorizonCurrentUser', JSON.stringify(updatedUser));
    } else {
      setUser(prevUser => ({
        ...prevUser,
        savedEvents: [...(prevUser?.savedEvents || []), eventId]
      }));
      
      setEvents(prevEvents => 
        prevEvents.map(event => 
          event.id === eventId 
            ? { ...event, savedCount: normalizeNumber(event.savedCount) + 1 }
            : event
        )
      );
      
      const updatedUser = {
        ...user,
        savedEvents: [...(user?.savedEvents || []), eventId]
      };
      localStorage.setItem('eventHorizonCurrentUser', JSON.stringify(updatedUser));
    }
  };
  
  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  const handleLogoutFromMenu = () => {
    setShowUserMenu(false);
    handleLogout();
  };

  const searchResults = events.filter(event => {
    const query = searchQuery.toLowerCase();
    return event.title.toLowerCase().includes(query) || 
           event.description.toLowerCase().includes(query) ||
           event.tags.some(tag => tag.toLowerCase().includes(query));
  });

  const filteredEvents = events.filter(event => {
    if (selectedCategory !== EventCategories.ALL && event.category !== selectedCategory) {
      return false;
    }
    if (searchQuery && !event.title.toLowerCase().includes(searchQuery.toLowerCase()) && 
        !event.description.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !event.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))) {
      return false;
    }
    return true;
  });

  const handleSearchResultClick = (eventId) => {
    setSearchQuery(''); 
    navigate(`/event/${eventId}`); 
  };

  if (!isAuthenticated) {
    return <LoginPage onLogin={handleLogin} />;
  }

if (user?.userType === 'host') {
  return (
    <Routes>
      <Route path="/host/*" element={<HostDashboard user={user} onLogout={handleLogout} />} />
      <Route path="/ai" element={<AIPage user={user} onClose={() => navigate('/host')} />} />
      <Route path="/community/:eventId" element={<CommunityChatPage />} />
      <Route path="*" element={<Navigate to="/host" replace />} />
    </Routes>
  );
}

if (user?.userType === 'coordinator') {
  return (
    <Routes>
      <Route path="/coordinator" element={
        <CoordinatorDashboard 
          user={user} 
          onLogout={handleLogout}
        />
      } />
      <Route path="/community/:eventId" element={<CommunityChatPage />} />
      <Route path="*" element={<Navigate to="/coordinator" replace />} />
    </Routes>
  );
}


  return (
    <>
      <div className="app-container">
        <AnimatedBackground />
        
        <header className="main-header">
          <ParallaxLayer depth={0.5}>
            <nav className="navbar">
             <div className="nav-brand">
              <Link to="/" className="brand-link">
                <motion.div 
                  className="brand-logo-image"
                  whileHover={{ scale: 1.05 }}
                  transition={{ duration: 0.3 }}
                >
                  <img 
                    src="/Untitled design-modified.png" 
                    alt="Evntsphere"
                    className="logo-image"
                  />
                </motion.div>
              </Link>
            </div> 
              <div className="nav-search" style={{ position: 'relative' }}>
                <div className="search-container">
                  <Search size={20} className="search-icon" />
                  <input
                    type="text"
                    placeholder={t('searchPlaceholder')}
                    value={searchQuery}
                    onChange={(e) => handleSearch(e.target.value)}
                    className="search-input"
                    onFocus={(e) => e.target.parentNode.classList.add('focused')}
                    onBlur={(e) => {
                      setTimeout(() => e.target.parentNode.classList.remove('focused'), 200);
                    }}
                  />
                  <motion.button 
                    className="filter-toggle"
                    onClick={() => setShowFilters(!showFilters)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Filter size={18} />
                    <span>{t('filters')}</span>
                  </motion.button>
                </div>
                
                <AnimatePresence>
                  {searchQuery && (
                    <motion.div 
                      className="search-results-dropdown"
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                    >
                      {searchResults.length > 0 ? (
                        searchResults.slice(0, 5).map(event => (
                          <div 
                            key={event.id} 
                            className="search-result-item"
                            onClick={() => handleSearchResultClick(event.id)}
                          >
                            <div className="result-main">
                              <div className="result-title">{event.title}</div>
                              <div className="result-meta">
                                <Calendar size={12} /> {event.date} • <MapPin size={12} /> {event.location}
                              </div>
                            </div>
                            <div className="result-action">
                              <ChevronRight size={16} />
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="search-no-results">
                          {t('noEventsFound')} "{searchQuery}"
                        </div>
                      )}
                      {searchResults.length > 5 && (
                        <div className="search-view-all" onClick={() => {setSearchQuery(''); navigate('/all-events');}}>
                          {t('viewAllResults')}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              
              <div className="nav-actions">
                <motion.button 
                  className="nav-button chatbot-button"
                  onClick={() => setShowAIPage(true)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  title="AI Assistant"
                >
                  <MessageSquare size={22} />
                  <span className="chatbot-button-glow"></span>
                </motion.button>
                <div className="lang-switcher" style={{ marginLeft: '1rem' }}>
                  <button 
                    onClick={() => i18n.changeLanguage('en')}
                    style={{ background: i18n.language === 'en' ? '#6366f1' : 'transparent', color: 'white', border: '1px solid white', padding: '6px 12px', borderRadius: '6px', marginRight: '8px' }}
                  >
                    English
                  </button>
                  <button 
                    onClick={() => i18n.changeLanguage('te')}
                    style={{ background: i18n.language === 'te' ? '#6366f1' : 'transparent', color: 'white', border: '1px solid white', padding: '6px 12px', borderRadius: '6px' }}
                  >
                    తెలుగు
                  </button>
                </div>
                
                <motion.button 
                  className="nav-button notification-button"
                  onClick={() => setShowNotifications(!showNotifications)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  title={notifications.find(n => !n.read)?.message || t('notifications')}
                >
                  <Bell size={22} />
                  {notifications.filter(n => !n.read).length > 0 && (
                    <span className="notification-badge">
                      {notifications.filter(n => !n.read).length}
                    </span>
                  )}
                </motion.button>
                
                {user?.userType === 'organizer' && (
                  <motion.button 
                    className="nav-button create-event-button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowEventModal(true)}
                  >
                    <PlusCircle size={22} />
                    <span>{t('createEvent')}</span>
                  </motion.button>
                )}
                
                <div className="user-menu-container">
                  <motion.button 
                    className="user-avatar-button"
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <img src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email}`} alt={user?.name} className="user-avatar" />
                    <ChevronRight size={16} className={`menu-chevron ${showUserMenu ? 'open' : ''}`} />
                  </motion.button>
                </div>
              </div>
            </nav>
          </ParallaxLayer>

          <AnimatePresence>
            {showUserMenu && (
              <motion.div
                className="user-menu-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setShowUserMenu(false)}
              >
                <motion.aside
                  className="user-menu-sidebar"
                  initial={{ x: -360 }}
                  animate={{ x: 0 }}
                  exit={{ x: -360 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 36 }}
                  onClick={(event) => event.stopPropagation()}
                >
                  <div className="user-menu-sidebar-top">
                    <div className="user-menu-header">
                      <img src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email}`} alt={user?.name} />
                      <div>
                        <h4>{user?.name}</h4>
                        <p className="user-email">{user?.email}</p>
                      </div>
                    </div>
                    <button
                      className="user-menu-close"
                      onClick={() => setShowUserMenu(false)}
                      aria-label="Close menu"
                    >
                      <X size={18} />
                    </button>
                  </div>
                  <div className="user-menu-stats">
                    <div className="stat-item">
                      <Calendar size={16} />
                      <span>{user?.stats?.eventsAttended || 0} {t('eventsLabel')}</span>
                    </div>
                    <div className="stat-item">
                      <Trophy size={16} />
                      <span>{user?.stats?.prizesWon || 0} {t('growth')}</span>
                    </div>
                  </div>
                  <div className="user-menu-actions">
                    <Link to="/all-events" className="menu-action primary-action" onClick={() => setShowUserMenu(false)}>
                      <LayoutGrid size={18} />
                      <span>{t('viewAllEvents')}</span>
                    </Link>
                    <Link to="/profile" className="menu-action" onClick={() => setShowUserMenu(false)}>
                      <User size={18} />
                      <span>{t('myProfile')}</span>
                    </Link>
                    <Link to="/community" className="menu-action" onClick={() => setShowUserMenu(false)}>
                      <Users size={18} />
                      <span>{t('communityHub')}</span>
                    </Link>
                    <Link to="/saved" className="menu-action" onClick={() => setShowUserMenu(false)}>
                      <Bookmark size={18} />
                      <span>{t('savedEvents')}</span>
                    </Link>
                    <Link to="/registered" className="menu-action" onClick={() => setShowUserMenu(false)}>
                      <CheckCircle size={18} />
                      <span>{t('registeredEvents')}</span>
                    </Link>
                    <div className="menu-divider"></div>
                    <button className="menu-action logout-action" onClick={handleLogoutFromMenu}>
                      <LogOut size={18} />
                      <span>{t('logout')}</span>
                    </button>
                  </div>
                </motion.aside>
              </motion.div>
            )}
          </AnimatePresence>
          
          {showFilters && (
            <motion.div 
              className="advanced-filters-panel"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="filters-header">
                <h3>{t('advancedFilters')}</h3>
                <button onClick={() => setShowFilters(false)}><X size={20} /></button>
              </div>
              <div className="filters-grid">
                <div className="filter-group">
                  <label>{t('dateRange')}</label>
                  <div className="date-inputs">
                    <input type="date" placeholder={t('startDate')} />
                    <span>{t('to')}</span>
                    <input type="date" placeholder={t('endDate')} />
                  </div>
                </div>
                <div className="filter-group">
                  <label>{t('location')}</label>
                  <select>
                    <option value="">{t('anyLocation')}</option>
                    <option value="virtual">{t('virtual')}</option>
                    <option value="in-person">{t('inPerson')}</option>
                    <option value="hybrid">{t('hybrid')}</option>
                  </select>
                </div>
                <div className="filter-group">
                  <label>{t('eventType')}</label>
                  <div className="checkbox-group">
                    {Object.values(EventCategories).map(category => (
                      <label key={category} className="checkbox-label">
                        <input type="checkbox" />
                        <span>{category}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              <div className="filters-footer">
                <button className="clear-filters">{t('clearAll')}</button>
                <button className="apply-filters">{t('applyFilters')}</button>
              </div>
            </motion.div>
          )}
        </header>
        
        <main className="main-content">
          <Routes>
            <Route path="/" element={
              <HomePage 
                events={filteredEvents}
                activeEvent={activeEvent}
                setActiveEvent={setActiveEvent}
                user={user}
                onRegister={handleEventRegistration}
                onSave={handleSaveEvent}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
              />
            } />
            <Route path="/community" element={<CommunityPage user={user} />} />
            <Route
              path="/all-events"
              element={
                <AllEventsPage
                  events={events}
                  currentUser={user}
                  onRegistrationComplete={handleRegistrationComplete}
                />
              }
            />
            <Route path="/event/:id" element={
              <EventDetailPage 
                events={events} 
                user={user} 
                onRegister={handleEventRegistration} 
                onSave={handleSaveEvent}
              />
            } />
            <Route path="/ticket/:ticketId" element={<TicketViewPage />} />
            <Route path="/profile" element={
              <ProfilePage 
                user={user} 
                events={events} 
                onRegister={handleEventRegistration}
              />} 
            />
            <Route path="/saved" element={
              <SavedEventsPage 
                user={user} 
                events={events} 
                onSave={handleSaveEvent}
                onRegister={handleEventRegistration}
              />} 
            />
            <Route path="/registered" element={
              <RegisteredEventsPage 
                user={user} 
                events={events} 
              />} 
            />

            <Route path="/discover" element={<DiscoverPage />} />
            <Route path="/leaderboard" element={<LeaderboardPage events={events} />} />
            <Route path="/ai" element={<AIPage user={user} onClose={() => navigate('/')} />} />
            <Route path="/community/:eventId" element={<CommunityChatPage />} />
            <Route path="/host/community" element={<CommunityPage user={user} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
            <Route path="/about" element={<AboutPage initialTab="about" />} />
            <Route path="/help" element={<AboutPage initialTab="help" />} />
            <Route path="/privacy" element={<AboutPage initialTab="privacy" />} />
            <Route path="/terms" element={<AboutPage initialTab="terms" />} />
          </Routes>
        </main>
        
        {showNotifications && (
          <NotificationsPanel 
            notifications={notifications}
            onClose={() => setShowNotifications(false)}
            onMarkAsRead={(id) => {
              setNotifications(prev => 
                prev.map(notif => 
                  notif.id === id ? { ...notif, read: true } : notif
                )
              );
            }}
          />
        )}
        
        {showEventModal && (
          <CreateEventModal onClose={() => setShowEventModal(false)} />
        )}
        
        <Footer />
      </div>
      <AnimatePresence>
        {selectedEventForRegistration && (
          <EventRegistration
            event={selectedEventForRegistration}
            currentUser={user}
            onRegistered={handleRegistrationComplete}
            onClose={() => setSelectedEventForRegistration(null)}
          />
        )}
        {showAIPage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="chatbot-modal-overlay"
          >
            <AIPage 
              onClose={() => setShowAIPage(false)} 
              user={user}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

// =============================================
// PAGE COMPONENTS
// =============================================

const HomePage = ({ events, activeEvent, setActiveEvent, user, onRegister, onSave, selectedCategory, setSelectedCategory }) => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });
  
  const y = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const savedEventIds = Array.isArray(user?.savedEvents) ? user.savedEvents : [];
  const registeredEventIds = Array.isArray(user?.registeredEvents) ? user.registeredEvents : [];
  const featuredEvent = activeEvent || events[0] || null;
  
  return (
    <div className="home-page">
      <section ref={heroRef} className="hero-section">
        <ParallaxLayer depth={0.2}>
          <motion.div className="hero-content" style={{ y, opacity }}>
            <motion.h1 
              className="hero-title"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              {t('heroTitle', { 
                returnObjects: true, 
                defaultValue: 'Discover <1>Extraordinary</1> Events Around the <1>Globe</1>' 
              }).split('<1>').map((part, i) => 
                i % 2 === 1 ? <span key={i} className="gradient-text">{part}</span> : part
              )}
            </motion.h1>
            
            <motion.p 
              className="hero-subtitle"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              {t('heroSubtitle')}
            </motion.p>
            
            <motion.div 
              className="hero-stats"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              <div className="stat">
                <span className="stat-number">10,000+</span>
                <span className="stat-label">{t('eventsLabel')}</span>
              </div>
              <div className="stat">
                <span className="stat-number">500K+</span>
                <span className="stat-label">{t('participants')}</span>
              </div>
              <div className="stat">
                <span className="stat-number">$5M+</span>
                <span className="stat-label">{t('prizePool')}</span>
              </div>
              <div className="stat">
                <span className="stat-number">150+</span>
                <span className="stat-label">{t('countries')}</span>
              </div>
            </motion.div>
          </motion.div>
        </ParallaxLayer>
      </section>
      
      <section className="featured-event-section">
        <div className="section-header">
          <h2 className="section-title">
            <Sparkles size={24} />
            <span>{t('featuredEvent')}</span>
          </h2>
         <Link to="/all-events" className="view-all-link">
          {t('viewAllEvents')} <ChevronRight size={16} />
        </Link>
        </div>
        
        {featuredEvent && (
          <FeaturedEventCard
            event={featuredEvent}
            onRegister={onRegister}
            onSave={onSave}
            isSaved={savedEventIds.includes(featuredEvent.id)}
            isRegistered={registeredEventIds.includes(featuredEvent.id)}
          />
        )}
      </section>
      
      <section className="categories-section">
        <h2 className="section-title">{t('browseByCategory')}</h2>
        <div className="categories-grid">
          {Object.values(EventCategories).map(category => (
            <motion.button
              key={category}
              className={`category-card ${selectedCategory === category ? 'active' : ''}`}
              onClick={() => {
                setSelectedCategory(category);
                navigate('/all-events', { state: { category } });
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <div className="category-icon">
                {category === EventCategories.HACKATHON && <Code size={24} />}
                {category === EventCategories.COMPETITION && <Trophy size={24} />}
                {category === EventCategories.WORKSHOP && <Users size={24} />}
                {category === EventCategories.CONFERENCE && <Globe size={24} />}
              </div>
              <span className="category-name">{category}</span>
              <span className="category-count">248</span>
            </motion.button>
          ))}
        </div>
      </section>
      
      <section className="events-grid-section">
        <div className="section-header">
          <h2 className="section-title">{t('upcomingEvents')}</h2>
          <div className="view-options">
            <button className="view-option active">{t('listView')}</button>
            <button className="view-option">{t('calendarView')}</button>
          </div>
        </div>
        
        <div className="events-grid">
          {events.slice(0, 6).map(event => (
            <EventCard 
              key={event.id}
              event={event}
              onSelect={() => setActiveEvent(event)}
              onRegister={onRegister}
              onSave={onSave}
              isSaved={savedEventIds.includes(event.id)}
              isRegistered={registeredEventIds.includes(event.id)}
              onJoinCommunity={(eventId) => navigate(`/community/${eventId}`)} 
            />
          ))}
        </div>
        
        <div className="load-more-container">
          <button
            className="load-more-button"
            onClick={() => navigate('/all-events', { state: { category: selectedCategory } })}
          >
            {t('loadMoreEvents')} <ChevronRight size={18} />
          </button>
        </div>
      </section>
      
      <section className="analytics-section">
        <LiquidGlassCard intensity={0.1} blur={15}>
          <div className="analytics-content">
            <h3 className="analytics-title">{t('globalParticipationInsights')}</h3>
            <div className="analytics-grid">
              <div className="analytics-card">
                <TrendingUp size={32} className="analytics-icon" />
                <div>
                  <h4>245% {t('growth')}</h4>
                  <p>{t('growth')}</p>
                </div>
              </div>
              <div className="analytics-card">
                <Globe size={32} className="analytics-icon" />
                <div>
                  <h4>156 {t('countries')}</h4>
                  <p>{t('growth')}</p>
                </div>
              </div>
              <div className="analytics-card">
                <Users size={32} className="analytics-icon" />
                <div>
                  <h4>2.1M {t('participants')}</h4>
                  <p>{t('activeMembers')}</p>
                </div>
              </div>
              <div className="analytics-card">
                <Award size={32} className="analytics-icon" />
                <div>
                  <h4>$15M {t('distributed')}</h4>
                  <p>{t('prizePool')}</p>
                </div>
              </div>
            </div>
          </div>
        </LiquidGlassCard>
      </section>
    </div>
  );
};

const FeaturedEventCard = ({ event, onRegister, onSave, isSaved, isRegistered }) => {
  const { t } = useTranslation();
  return (
    <LiquidGlassCard className="featured-event-card" intensity={0.12} blur={12}>
      <div className="featured-event-content">
        <div className="featured-event-header">
          <div className="event-badges">
            <span className="badge badge-live"><Zap size={12} /> {t('liveNow')}</span>
            <span className="badge badge-featured"><Star size={12} /> {t('featured')}</span>
            <span className="badge badge-category">{event.category}</span>
          </div>
          
          <div className="event-actions">
            <motion.button 
              className={`action-button ${isSaved ? 'saved' : ''}`}
              onClick={() => onSave(event.id)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Bookmark size={18} />
            </motion.button>
            <motion.button 
              className={`action-button ${isRegistered ? 'registered' : ''}`}
              onClick={() => onRegister(event.id)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <CheckCircle size={18} />
              <span>{isRegistered ? t('registered') : t('registerNow')}</span>
            </motion.button>
          </div>
        </div>
        
        <div className="featured-event-body">
          <div className="event-main-info">
            <h3 className="event-title">{event.title}</h3>
            <p className="event-description">{event.description}</p>
            
            <div className="event-meta">
              <div className="meta-item">
                <Calendar size={16} />
                <span>{event.date} • {event.time} ({event.timezone})</span>
              </div>
              <div className="meta-item">
                <MapPin size={16} />
                <span>{event.location}</span>
              </div>
              <div className="meta-item">
                <Users size={16} />
                <span>{event.registrationCount.toLocaleString()} {t('registeredCount')}</span>
              </div>
              <div className="meta-item">
                <Trophy size={16} />
                <span>${event.prizePool.toLocaleString()} {t('prizePool')}</span>
              </div>
            </div>
            
            <div className="event-tags">
              {event.tags.map(tag => (
                <span key={tag} className="tag">{tag}</span>
              ))}
            </div>
          </div>
          
          <div className="event-side-info">
            <div className="organizer-info">
              <img src={event.organizerLogo} alt={event.organizer} />
              <div>
                <h4>{t('organizer')}</h4>
                <p>{event.organizer}</p>
              </div>
            </div>
            
            <div className="event-stats">
              <div className="stat">
                <Eye size={16} />
                <span>{event.views.toLocaleString()} {t('views')}</span>
              </div>
              <div className="stat">
                <Heart size={16} />
                <span>{event.savedCount.toLocaleString()} {t('saved')}</span>
              </div>
              <div className="stat">
                <Star size={16} />
                <span>{event.rating} ({event.reviewCount})</span>
              </div>
            </div>
            
            <div className="event-countdown">
              <h4>{t('registrationEndsIn')}</h4>
              <div className="countdown-timer">
                <div className="countdown-unit">
                  <span className="unit-value">15</span>
                  <span className="unit-label">{t('days')}</span>
                </div>
                <div className="countdown-unit">
                  <span className="unit-value">08</span>
                  <span className="unit-label">{t('hours')}</span>
                </div>
                <div className="countdown-unit">
                  <span className="unit-value">42</span>
                  <span className="unit-label">{t('minutes')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="featured-event-footer">
          <div className="sponsors">
            <span>{t('sponsoredBy')}:</span>
            <div className="sponsor-logos">
              {event.sponsors.slice(0, 3).map((sponsor, index) => (
                <img key={index} src={sponsor.logo} alt={sponsor.name} title={sponsor.name} />
              ))}
            </div>
          </div>
          <Link to={`/event/${event.id}`} className="view-details-link">
            {t('viewFullDetails')} <ChevronRight size={16} />
          </Link>
        </div>
      </div>
    </LiquidGlassCard>
  );
};

const EventCard = ({ event, onSelect, onRegister, onSave, isSaved, isRegistered, onJoinCommunity }) => {
  const { t } = useTranslation();
  const eventStatus = typeof event.status === 'string' && event.status ? event.status : EventStatus.UPCOMING;

  return (
    <motion.div
      className="event-card"
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      onClick={() => onSelect()}
    >
      <LiquidGlassCard className="event-card-inner">
        <div className="event-card-header">
          <div className="event-card-badges">
            <span className={`badge badge-${eventStatus}`}>
              {eventStatus.replace('_', ' ').toUpperCase()}
            </span>
            <span className="badge badge-category">{event.category}</span>
          </div>
          
          <motion.button 
            className={`save-button ${isSaved ? 'saved' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onSave(event.id);
            }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <Bookmark size={18} />
          </motion.button>
        </div>
        
        <div className="event-card-content">
          <h3 className="event-card-title">{event.title}</h3>
          <p className="event-card-description">{event.description.substring(0, 120)}...</p>
          
          <div className="event-card-meta">
            <div className="meta-row">
              <Calendar size={14} />
              <span>{event.date}</span>
            </div>
            <div className="meta-row">
              <MapPin size={14} />
              <span>{event.location}</span>
            </div>
            <div className="meta-row">
              <Users size={14} />
              <span>{event.registrationCount.toLocaleString()} {t('participants')}</span>
            </div>
          </div>
          
          <div className="event-card-tags">
            {event.tags.slice(0, 3).map(tag => (
              <span key={tag} className="tag">{tag}</span>
            ))}
            {event.tags.length > 3 && (
              <span className="tag-more">+{event.tags.length - 3}</span>
            )}
          </div>
        </div>
        
        <div className="event-card-footer">
          <div className="event-card-footer-left">
            <div className="organizer-mini">
              <img src={event.organizerLogo} alt={event.organizer} />
              <span>{event.organizer}</span>
            </div>
            <div className="event-rating">
              <Star size={14} fill="currentColor" />
              <span>{event.rating}</span>
            </div>

            <motion.button 
              className="community-btn"
              onClick={(e) => {
                e.stopPropagation();
                onJoinCommunity(event.id);
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Users size={14} />
              {t('joinCommunity')}
            </motion.button>
          </div>
          
          <motion.button 
            className={`register-button ${isRegistered ? 'registered' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onRegister(event.id);
            }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {isRegistered ? t('registered') : t('registerNow')}
          </motion.button>
        </div>
      </LiquidGlassCard>
    </motion.div>
  );
};

// =============================================
// AESTHETIC PROFILE & SAVED/REGISTERED PAGES
// =============================================

const ProfilePage = ({ user, events, onRegister }) => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const registeredEvents = events.filter(e => user?.registeredEvents?.includes(e.id));

  return (
    <motion.div 
      className="profile-page-aesthetic"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {/* Profile Hero Section */}
      <div className="profile-hero">
        <LiquidGlassCard className="profile-glass-card" intensity={0.2} blur={20}>
          <div className="profile-header-content">
            <div className="profile-avatar-container">
              <div className="avatar-glow"></div>
              <img 
                src={`https://i.pinimg.com/736x/5c/71/a3/5c71a38e122c9a80dbdfaba8845f9382.jpg`} 
                alt="Profile" 
                className="profile-avatar-large"
              />
              <div className="avatar-status"></div>
            </div>
            
            <div className="profile-info">
              <h1 className="profile-name">
                {user?.name}
                <span className="verify-badge"><Shield size={18} /></span>
              </h1>
              <p className="profile-email">{user?.email}</p>
              
              <div className="profile-badges-row">
                <span className="role-badge">{t('wantingToParticipate')}</span>
                <span className="role-badge">{t('programmer')}</span>
              </div>
            </div>

            <div className="profile-stats-grid">
              <motion.div whileHover={{ scale: 1.05 }} className="stat-box">
                <div className="stat-icon-bg" style={{background: 'rgba(99, 102, 241, 0.2)'}}>
                  <Calendar size={24} className="text-indigo-400" />
                </div>
                <div className="stat-number">{user?.stats?.eventsAttended || registeredEvents.length}</div>
                <div className="stat-label">{t('eventsLabel')}</div>
              </motion.div>
              
              
              <motion.div whileHover={{ scale: 1.05 }} className="stat-box">
                <div className="stat-icon-bg" style={{background: 'rgba(16, 185, 129, 0.2)'}}>
                  <Flame size={24} className="text-green-400" />
                </div>
                <div className="stat-number">0</div>
                <div className="stat-label">{t('streak')}</div>
              </motion.div>
            </div>
          </div>
        </LiquidGlassCard>
      </div>

      {/* Registered Events Timeline */}
      <div className="profile-content-section">
        <div className="section-header-profile">
          <h2 className="gradient-text">{t('myJourney')}</h2>
          <Link to="/registered" className="view-all-link">{t('viewAllRegistered')}</Link>
        </div>

        {registeredEvents.length > 0 ? (
          <div className="events-timeline">
            {registeredEvents.map((event, index) => (
              <motion.div 
                key={event.id}
                className="timeline-item"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => navigate(`/event/${event.id}`)}
              >
                <div className="timeline-date">
                  <span>{event.date}</span>
                </div>
                <div className="timeline-dot"></div>
                <LiquidGlassCard className="timeline-card" intensity={0.05}>
                  <div className="timeline-card-content">
                    <div className="timeline-card-header">
                      <span className="badge badge-category">{event.category}</span>
                      {event.status === 'live' && <span className="pulse-badge">{t('liveNow')}</span>}
                    </div>
                    <h3>{event.title}</h3>
                    <div className="timeline-meta">
                      <MapPin size={14} /> {event.location}
                    </div>
                  </div>
                </LiquidGlassCard>
              </motion.div>
            ))}
          </div>
        ) : (
          <LiquidGlassCard className="empty-state" intensity={0.05}>
            <Calendar size={48} className="empty-icon" />
            <h3>{t('noEventsYet')}</h3>
            <p>{t('startYourJourney')}</p>
            <button onClick={() => navigate('/')} className="glass-button">{t('exploreEvents')}</button>
          </LiquidGlassCard>
        )}
      </div>
    </motion.div>
  );
};

const SavedEventsPage = ({ user, events, onSave, onRegister }) => {
  const { t } = useTranslation();
  const savedEvents = events.filter(e => user?.savedEvents?.includes(e.id));

  return (
    <div className="page-container-aesthetic">
      <div className="page-header-aesthetic">
        <div className="header-icon-bg">
          <Bookmark size={32} />
        </div>
        <div>
          <h1 className="page-title-aesthetic">{t('savedEvnts')}</h1>
          <p className="page-subtitle-aesthetic">{t('yourListOfOpportunities')}</p>
        </div>
      </div>

      {savedEvents.length > 0 ? (
        <div className="events-grid-aesthetic">
          {savedEvents.map((event) => (
            <EventCard 
              key={event.id}
              event={event}
              onSelect={() => {}} 
              onRegister={onRegister}
              onSave={onSave}
              isSaved={true}
              isRegistered={user?.registeredEvents?.includes(event.id)}
              onJoinCommunity={() => {}}
            />
          ))}
        </div>
      ) : (
        <LiquidGlassCard className="empty-state-grid" intensity={0.1}>
          <Heart size={48} className="empty-icon" />
          <h3>{t('yourCollectionIsEmpty')}</h3>
          <p>{t('saveEventsToTrack')}</p>
        </LiquidGlassCard>
      )}
    </div>
  );
};

const RegisteredEventsPage = ({ user, events }) => {
  const { t } = useTranslation();
  const registeredEvents = events.filter(e => user?.registeredEvents?.includes(e.id));
  
  const upcomingEvents = registeredEvents.filter(e => new Date(e.date) >= new Date());
  const pastEvents = registeredEvents.filter(e => new Date(e.date) < new Date());

  return (
    <div className="page-container-aesthetic">
      <div className="page-header-aesthetic">
        <div className="header-icon-bg">
          <CheckCircle size={32} />
        </div>
        <div>
          <h1 className="page-title-aesthetic">{t('myRegistrations')}</h1>
          <p className="page-subtitle-aesthetic">{t('eventsYouAreParticipating')}</p>
        </div>
      </div>

      <div className="tabs-container">
        <button className="tab-active">{t('upcomingCount', { count: upcomingEvents.length })}</button>
        <button className="tab-inactive">{t('pastHistoryCount', { count: pastEvents.length })}</button>
      </div>

      {upcomingEvents.length > 0 ? (
        <div className="registered-list">
          {upcomingEvents.map((event) => (
            <LiquidGlassCard key={event.id} className="registered-item-card" intensity={0.1}>
              <div className="registered-item-layout">
                <div className="registered-date-box">
                  <div className="date-day">{new Date(event.date).getDate()}</div>
                  <div className="date-month">{new Date(event.date).toLocaleString('default', { month: 'short' })}</div>
                </div>
                <div className="registered-details">
                  <h3>{event.title}</h3>
                  <div className="registered-meta">
                    <span className="meta-pill"><MapPin size={14}/> {event.location}</span>
                    <span className="meta-pill"><Clock size={14}/> {event.time}</span>
                  </div>
                </div>
                <div className="registered-status">
                  <span className="status-registered">{t('confirmed')}</span>
                </div>
              </div>
            </LiquidGlassCard>
          ))}
        </div>
      ) : (
        <LiquidGlassCard className="empty-state-grid" intensity={0.1}>
          <Calendar size={48} className="empty-icon" />
          <h3>{t('noUpcomingEvents')}</h3>
          <p>{t('notRegisteredForUpcoming')}</p>
        </LiquidGlassCard>
      )}
    </div>
  );
};

// =============================================
// ADDITIONAL COMPONENTS
// =============================================

const NotificationsPanel = ({ notifications, onClose, onMarkAsRead }) => {
  const { t } = useTranslation();
  return (
    <motion.div 
      className="notifications-panel"
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
    >
      <div className="notifications-header">
        <h3>{t('notifications')}</h3>
        <button onClick={onClose}><X size={20} /></button>
      </div>
      <div className="notifications-list">
        {notifications.map(notif => (
          <div key={notif.id} className={`notification-item ${notif.read ? 'read' : 'unread'}`}>
            <div className="notification-icon">
              {notif.type === 'event' && <Calendar size={18} />}
              {notif.type === 'reminder' && <Bell size={18} />}
              {notif.type === 'achievement' && <Trophy size={18} />}
            </div>
            <div className="notification-content">
              <h4>{notif.title}</h4>
              <p>{notif.message}</p>
              <span className="notification-time">{notif.time}</span>
            </div>
            {!notif.read && (
              <                  button 
                    className="mark-read-button"
                    onClick={() => onMarkAsRead(notif.id)}
                  >
                    {t('markAsRead')}
                  </button>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      );
};

const CreateEventModal = ({ onClose }) => {
  const { t } = useTranslation();
  return (
    <motion.div 
      className="modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div 
        className="create-event-modal"
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>{t('createNewEvent')}</h2>
          <button onClick={onClose}><X size={24} /></button>
        </div>
        <div className="modal-content">
          <p>{t('eventCreationForm')}</p>
        </div>
      </motion.div>
    </motion.div>
  );
};

const Footer = () => {
  const { t } = useTranslation();
  return (
    <footer className="main-footer">
      <div className="footer-content">
        <div className="footer-section">
          <h3>{t('brandName')}</h3>
          <p>{t('footerDescription')}</p>
        </div>
        <div className="footer-links">
          <div className="link-column">
            <h4>{t('platform')}</h4>
            <a href="/discover">{t('discoverEvents')}</a>
            <a href="/host">{t('hostEvents')}</a>
            <a href="/leaderboard">{t('leaderboard')}</a>
          </div>
          <div className="link-column">
            <h4>{t('resources')}</h4>
            <a href="/blog">{t('blog')}</a>
            <a href="/help">{t('helpCenter')}</a>
          </div>
          <div className="link-column">
            <h4>{t('legal')}</h4>
            <a href="/privacy">{t('privacyPolicy')}</a>
            <a href="/terms">{t('termsOfService')}</a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>{t('footerCopyright')}</p>
      </div>
    </footer>
  );
};

// =============================================
// OTHER PAGES
// =============================================

const DiscoverPage = () => {
  const { t } = useTranslation();
  return (
    <div className="discover-page">
      <h1>{t('discoverEvents')}</h1>
      <p>{t('advancedEventDiscovery')}</p>
    </div>
  );
};

const LeaderboardPage = ({ events }) => {
  const { t } = useTranslation();
  // Sort events by registration count (Descending) using real data
  const sortedEvents = [...events].sort((a, b) => b.registrationCount - a.registrationCount);

  return (
    <div className="leaderboard-page-wrapper">
      <div className="page-header-aesthetic">
        <div className="header-icon-bg" style={{ background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(217, 70, 239, 0.2))' }}>
          <Trophy size={32} style={{ color: '#fbbf24' }} />
        </div>
        <div>
          <h1 className="page-title-aesthetic">{t('topEvents')}</h1>
          <p className="page-subtitle-aesthetic">{t('rankedByEngagement')}</p>
        </div>
      </div>

      <div className="leaderboard-list">
        <AnimatePresence>
          {sortedEvents.map((event, index) => {
            const rank = index + 1;
            let rankClass = 'rank-standard';
            if (rank === 1) rankClass = 'rank-gold';
            else if (rank === 2) rankClass = 'rank-silver';
            else if (rank === 3) rankClass = 'rank-bronze';

            return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
              >
                <LiquidGlassCard 
                  className={`leaderboard-item ${rankClass}`}
                  intensity={0.05} 
                  blur={10}
                >
                  <div className="leaderboard-rank">
                    <span className="rank-number">{rank}</span>
                  </div>

                  <div className="leaderboard-info">
                    <div className="event-header-row">
                      <h3 className="leaderboard-event-title">{event.title}</h3>
                      <span className={`badge badge-category`}>{event.category}</span>
                    </div>
                    <div className="leaderboard-meta">
                      <div className="meta-pill">
                        <Calendar size={14} />
                        {event.date}
                      </div>
                      <div className="meta-pill">
                        <MapPin size={14} />
                        {event.location}
                      </div>
                      <div className="meta-pill">
                        <User size={14} />
                        {event.organizer}
                      </div>
                    </div>
                  </div>

                  <div className="leaderboard-stats">
                    <div className="registrations-count">
                      {event.registrationCount.toLocaleString()}
                    </div>
                    <div className="registrations-label">{t('registeredCount')}</div>
                  </div>
                </LiquidGlassCard>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
};

const CommunityPage = ({ user }) => {
  const { t } = useTranslation();
  const [posts, setPosts] = useState([]);
  const [composerType, setComposerType] = useState('text');
  const [textPost, setTextPost] = useState('');

  useEffect(() => {
    const savedPosts = localStorage.getItem('community_posts');
    const parsedPosts = parseJson(savedPosts, null);
    if (Array.isArray(parsedPosts)) {
      setPosts(parsedPosts);
    } else {
      const welcomePost = {
        id: 'welcome-post',
        author: {
          name: 'Evnt Sphere Team',
          avatar: 'https://picsum.photos/seed/admin/100/100',
          type: 'admin',
          id: 'admin'
        },
        content: t('welcomeToCommunity'),
        type: 'text',
        timestamp: Date.now(),
        likes: 42,
        likedBy: [],
        comments: 0
      };
      setPosts([welcomePost]);
      localStorage.setItem('community_posts', JSON.stringify([welcomePost]));
    }
  }, [t]);

  const savePosts = (newPosts) => {
    localStorage.setItem('community_posts', JSON.stringify(newPosts));
    setPosts(newPosts);
  };

  const handleCreatePost = () => {
    if (!textPost.trim()) return;

    const newPost = {
      id: Date.now().toString(),
      author: {
        name: user.name,
        avatar: user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`,
        type: user.userType === 'host' ? 'host' : 'attendee',
        id: user.email
      },
      content: textPost,
      type: composerType,
      timestamp: Date.now(),
      likes: 0,
      likedBy: [],
      comments: 0
    };

    savePosts([newPost, ...posts]);
    setTextPost('');
    setComposerType('text');
  };

  const handleLike = (postId) => {
    const updatedPosts = posts.map(post => {
      if (post.id === postId) {
        const hasLiked = post.likedBy?.includes(user.email);
        if (hasLiked) {
          return {
            ...post,
            likes: post.likes - 1,
            likedBy: post.likedBy.filter(id => id !== user.email)
          };
        } else {
          return {
            ...post,
            likes: post.likes + 1,
            likedBy: [...(post.likedBy || []), user.email]
          };
        }
      }
      return post;
    });
    savePosts(updatedPosts);
  };

  return (
    <div className="community-page">
      <div className="community-layout">
        <div className="left-sidebar sidebar-section">
          <h3 className="sidebar-title">{t('trendingTopics')}</h3>
          <div className="topic-list">
            {['Hackathons', 'Web Development', 'AI', 'Design', 'Networking'].map((topic, idx) => (
              <div key={idx} className="topic-item">
                <span className="topic-name"># {topic}</span>
                <span className="topic-count">{Math.floor(Math.random() * 500) + 50}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="community-feed-container">
          <div className="community-composer">
            <div className="composer-header">
              <img src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`} alt="User" className="composer-avatar" />
              <div className="composer-input-wrapper">
                <textarea
                  className="composer-input"
                  placeholder={t('whatDoYouWantToShare')}
                  value={textPost}
                  onChange={(e) => setTextPost(e.target.value)}
                />
              </div>
            </div>

            <div className="composer-tabs">
              <button 
                className={`composer-tab ${composerType === 'text' ? 'active' : ''}`} 
                onClick={() => setComposerType('text')}
              >
                {t('text')}
              </button>
              <button 
                className={`composer-tab ${composerType === 'image' ? 'active' : ''}`} 
                onClick={() => setComposerType('image')}
              >
                {t('image')}
              </button>
            </div>

            <div className="composer-actions">
              <div className="composer-tools">
                <button className="tool-btn" title={t('image')}><Image size={18} /></button>
                <button className="tool-btn" title="Link"><Link2 size={18} /></button>
              </div>
              <button className="post-submit-btn" onClick={handleCreatePost}>{t('post')}</button>
            </div>
          </div>

          <div className="community-feed">
            <AnimatePresence>
              {posts.map(post => (
                <motion.div 
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4 }}
                >
                  <CommunityPostCard post={post} user={user} onLike={handleLike} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        <div className="right-sidebar sidebar-section">
          <h3 className="sidebar-title">{t('communityStats')}</h3>
          <div className="stat-item" style={{marginBottom: '1rem'}}>
            <TrendingUp size={16} style={{color: '#10b981'}} />
            <span style={{fontSize: '0.9rem', color: 'var(--text-secondary)'}}>{t('activeMembersCount')}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const CommunityPostCard = ({ post, user, onLike }) => {
  const { t } = useTranslation();
  const hasLiked = post.likedBy?.includes(user.email);
  return (
    <div className="community-post">
      <div className="post-header">
        <img src={post.author.avatar} alt={post.author.name} className="composer-avatar" style={{width: '48px', height: '48px'}} />
        <div className="post-author-info">
          <div className="post-author-name">
            {post.author.name}
            {post.author.type === 'host' && <span className="author-badge badge-host">{t('host')}</span>}
          </div>
          <div className="post-meta">
            {new Date(post.timestamp).toLocaleDateString()} • {new Date(post.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
          </div>
        </div>
      </div>

      <div className="post-content">
        {post.content}
      </div>

      <div className="post-actions">
        <button 
          className={`action-btn ${hasLiked ? 'liked' : ''}`} 
          onClick={() => onLike(post.id)}
        >
          <ArrowUp size={20} />
          <span>{post.likes > 0 ? post.likes : t('upvote')}</span>
        </button>
      </div>
    </div>
  );
};

const AboutPage = ({ initialTab = 'about' }) => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState(initialTab);

  const tabs = [
    { id: 'about', label: t('aboutUs') },
    { id: 'help', label: t('helpCenter') },
    { id: 'privacy', label: t('privacyPolicy') },
    { id: 'terms', label: t('termsOfService') },
  ];

  return (
    <div className="about-page-wrapper">
      <div className="about-hero">
        <h1 className="about-title">
          {activeTab === 'about' && t('aboutEvntsphere')}
          {activeTab === 'help' && t('helpCenter')}
          {activeTab === 'privacy' && t('privacyPolicy')}
          {activeTab === 'terms' && t('termsOfService')}
        </h1>
        <p className="about-subtitle">
          {activeTab === 'about' && t('empoweringConnections')}
          {activeTab === 'help' && t('howCanWeHelp')}
          {activeTab === 'privacy' && t('yourPrivacyIsPriority')}
          {activeTab === 'terms' && t('rulesAndGuidelines')}
        </p>
      </div>

      <div className="about-tabs-container">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`about-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <motion.div 
        className="about-content-area"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        key={activeTab}
        transition={{ duration: 0.3 }}
      >
        {activeTab === 'about' && (
          <LiquidGlassCard className="content-card" intensity={0.05}>
            <div className="prose">
              <h2>{t('ourMission')}</h2>
              <p>{t('ourMissionText')}</p>
              <br />
              <h2>{t('ourVision')}</h2>
              <p>{t('ourVisionText')}</p>
            </div>
          </LiquidGlassCard>
        )}

        {activeTab === 'help' && (
          <div className="help-grid">
            <LiquidGlassCard className="content-card" intensity={0.05}>
              <h3>{t('contactUs')}</h3>
              <p className="help-intro">{t('supportTeamAvailable')}</p>
              
              <div className="contact-list">
                <div className="contact-item">
                  <Mail size={20} className="contact-icon" />
                  <div>
                    <span className="contact-label">{t('emailSupport')}</span>
                    <a href="mailto:support@evntsphere.com" className="contact-value">support@evntsphere.com</a>
                  </div>
                </div>
                <div className="contact-item">
                  <Phone size={20} className="contact-icon" />
                  <div>
                    <span className="contact-label">{t('phone')}</span>
                    <span className="contact-value">+1 (555) 123-4567</span>
                  </div>
                </div>
                <div className="contact-item">
                  <MapPin size={20} className="contact-icon" />
                  <div>
                    <span className="contact-label">{t('headquarters')}</span>
                    <span className="contact-value">123 Innovation Dr, Tech City, CA 94000</span>
                  </div>
                </div>
              </div>
            </LiquidGlassCard>

            <LiquidGlassCard className="content-card" intensity={0.05}>
              <h3>{t('frequentlyAskedQuestions')}</h3>
              <div className="faq-item">
                <h4>{t('faq1Question')}</h4>
                <p>{t('faq1Answer')}</p>
              </div>
              <div className="faq-item">
                <h4>{t('faq2Question')}</h4>
                <p>{t('faq2Answer')}</p>
              </div>
            </LiquidGlassCard>
          </div>
        )}

        {activeTab === 'privacy' && (
          <LiquidGlassCard className="content-card legal-text" intensity={0.05}>
            <h2>{t('privacyPolicy')}</h2>
            <p><strong>{t('startDate')}:</strong> October 24, 2024</p>
            <br />
            <p>{t('ourMissionText').substring(0, 150)}...</p>
            <br />
            <h3>1. {t('ourMission').replace('మా', '')}</h3>
            <p>{t('ourMissionText').substring(0, 200)}...</p>
            <br />
            <h3>2. {t('howCanWeHelp').replace('మీకు ఈ రోజు ఎలా సహాయం చేయగలం?', '')}</h3>
            <p>{t('ourMissionText').substring(0, 150)}...</p>
            <br />
            <h3>3. {t('yourPrivacyIsPriority').replace('మీ గోప్యత ', '')}</h3>
            <p>{t('ourMissionText').substring(0, 150)}...</p>
          </LiquidGlassCard>
        )}

        {activeTab === 'terms' && (
          <LiquidGlassCard className="content-card legal-text" intensity={0.05}>
            <h2>{t('termsOfService')}</h2>
            <p><strong>Last Updated:</strong> October 24, 2024</p>
            <br />
            <p>{t('rulesAndGuidelines')}</p>
            <br />
            <h3>1. {t('aboutUs').replace('మా ', '')}</h3>
            <p>{t('rulesAndGuidelines')}</p>
            <br />
            <h3>2. {t('myProfile').replace('నా ', '')}</h3>
            <p>{t('rulesAndGuidelines')}</p>
            <br />
            <h3>3. {t('resources').replace('రిసోర్సెస్', '')}</h3>
            <p>{t('rulesAndGuidelines')}</p>
          </LiquidGlassCard>
        )}
      </motion.div>
    </div>
  );
};

export default App;

// =============================================
// STYLES (Includes new Profile, Saved, Registered styles)
// =============================================

const styles = `
/* Reset and Base Styles */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  --primary-color: #6366f1;
  --primary-gradient: linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #d946ef 100%);
  --glass-bg: rgba(255, 255, 255, 0.1);
  --glass-border: rgba(255, 255, 255, 0.2);
  --glass-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  --text-primary: #ffffff;
  --text-secondary: rgba(255, 255, 255, 0.8);
  --text-tertiary: rgba(255, 255, 255, 0.6);
  --bg-primary: #0f172a;
  --bg-secondary: #1e293b;
  --bg-tertiary: #334155;
  --success-color: #10b981;
  --warning-color: #f59e0b;
  --danger-color: #ef4444;
  --info-color: #3b82f6;
  --border-radius: 16px;
  --border-radius-lg: 24px;
  --border-radius-sm: 12px;
  --transition-speed: 0.3s;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
  background: var(--bg-primary);
  color: var(--text-primary);
  overflow-x: hidden;
  min-height: 100vh;
}

.app-container {
  position: relative;
  min-height: 100vh;
  overflow-x: hidden;
}

/* Video Background */
.video-background-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
  overflow: hidden;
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
  z-index: -1;
}

.video-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
  background: rgba(15, 23, 42, 0.6);
  backdrop-filter: blur(2px);
}

/* Liquid Glass Card */
.liquid-glass-card {
  background: var(--glass-bg);
  backdrop-filter: blur(var(--glass-blur));
  -webkit-backdrop-filter: blur(var(--glass-blur));
  border-radius: var(--border-radius);
  border: 1px solid var(--glass-border);
  box-shadow: var(--glass-shadow);
  position: relative;
  overflow: hidden;
}

.liquid-glass-inner {
  position: relative;
  z-index: 1;
}

.liquid-reflections {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  pointer-events: none;
}

.reflection {
  position: absolute;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
  transform: skewX(-20deg);
}

.reflection-1 {
  top: 0;
  left: -100%;
  width: 50%;
  height: 100%;
  animation: slideReflection 3s infinite;
}

.reflection-2 {
  top: 0;
  left: -100%;
  width: 30%;
  height: 100%;
  animation: slideReflection 3s infinite 1s;
}

.reflection-3 {
  top: 0;
  left: -100%;
  width: 20%;
  height: 100%;
  animation: slideReflection 3s infinite 2s;
}

@keyframes slideReflection {
  0% { left: -100%; }
  100% { left: 200%; }
}

/* Header & Navigation */
.main-header {
  position: sticky;
  top: 0;
  z-index: 100;
  padding: 1rem 2rem;
  background: rgba(15, 23, 42, 0.8);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.navbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2rem;
}

.nav-brand {
  flex-shrink: 0;
}

.brand-link {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  text-decoration: none;
  color: var(--text-primary);
}

.brand-logo-image {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.logo-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.brand-name {
  font-size: 1.75rem;
  font-weight: 800;
  background: linear-gradient(135deg, #ffffff 0%, rgba(255, 255, 255, 0.8) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.brand-highlight {
  background-color:#F8C8DC;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.nav-search {
  flex: 1;
  max-width: 600px;
  position: relative;
}

.search-container {
  position: relative;
  display: flex;
  gap: 0.5rem;
}

.search-input {
  flex: 1;
  padding: 0.75rem 1rem 0.75rem 2.5rem;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-sm);
  color: var(--text-primary);
  font-size: 0.95rem;
  transition: all var(--transition-speed);
}

.search-input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.2);
}

.search-icon {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-tertiary);
}

.filter-toggle {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  background: rgba(99, 102, 241, 0.2);
  border: 1px solid rgba(99, 102, 241, 0.4);
  border-radius: var(--border-radius-sm);
  color: var(--text-primary);
  font-size: 0.9rem;
  cursor: pointer;
  transition: all var(--transition-speed);
}

.filter-toggle:hover {
  background: rgba(99, 102, 241, 0.3);
}

.search-results-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  right: 0;
  background: rgba(30, 41, 59, 0.95);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4);
  max-height: 400px;
  overflow-y: auto;
  z-index: 1000;
  padding: 0.5rem 0;
}

.search-result-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  cursor: pointer;
  transition: background 0.2s;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.search-result-item:hover {
  background: rgba(255, 255, 255, 0.08);
}

.result-main {
  flex: 1;
}

.result-title {
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.result-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.85rem;
  color: var(--text-tertiary);
}

.result-action {
  color: var(--text-tertiary);
  transition: transform 0.2s;
}

.search-result-item:hover .result-action {
  color: var(--primary-color);
  transform: translateX(3px);
}

.search-no-results {
  padding: 16px;
  text-align: center;
  color: var(--text-tertiary);
  font-size: 0.9rem;
}

.search-view-all {
  padding: 10px 16px;
  text-align: center;
  font-size: 0.85rem;
  color: var(--primary-color);
  cursor: pointer;
  font-weight: 500;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
}

.search-view-all:hover {
  background: rgba(99, 102, 241, 0.1);
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.nav-button {
  position: relative;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--border-radius-sm);
  color: var(--text-primary);
  cursor: pointer;
  transition: all var(--transition-speed);
}

.nav-button:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: translateY(-2px);
}

.notification-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--danger-color);
  color: white;
  font-size: 0.7rem;
  font-weight: 600;
  border-radius: 50%;
}

.create-event-button {
  width: auto;
  padding: 0 1.25rem;
  gap: 0.5rem;
  background: var(--primary-gradient);
  border: none;
}

.create-event-button span {
  font-weight: 500;
}

.user-avatar-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.25rem;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: var(--border-radius-sm);
  cursor: pointer;
  transition: all var(--transition-speed);
}

.user-avatar-button:hover {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 255, 255, 0.28);
}

.user-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid var(--primary-color);
}

.menu-chevron {
  transition: transform var(--transition-speed);
}

.menu-chevron.open {
  transform: rotate(180deg);
}

.user-menu-overlay {
  position: fixed;
  inset: 0;
  z-index: 1200;
  background: rgba(15, 23, 42, 0.55);
  backdrop-filter: blur(4px);
}

.user-menu-sidebar {
  width: min(360px, 90vw);
  height: 100vh;
  background: linear-gradient(180deg, rgba(30, 41, 59, 0.96) 0%, rgba(15, 23, 42, 0.98) 100%);
  border-right: 1px solid rgba(255, 255, 255, 0.15);
  box-shadow: 24px 0 46px rgba(0, 0, 0, 0.45);
  overflow-y: auto;
}

.user-menu-sidebar-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.25rem 1.25rem 0.8rem;
}

.user-menu-close {
  width: 36px;
  height: 36px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.06);
  color: var(--text-primary);
  cursor: pointer;
  transition: all var(--transition-speed);
}

.user-menu-close:hover {
  background: rgba(255, 255, 255, 0.14);
  transform: translateY(-1px);
}

.user-menu-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0;
  background: transparent;
}

.user-menu-header img {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  object-fit: cover;
}

.user-menu-header h4 {
  font-size: 1.1rem;
  margin-bottom: 0.25rem;
}

.user-email {
  color: var(--text-tertiary);
  font-size: 0.9rem;
}

.user-menu-stats {
  display: flex;
  margin: 0 1.25rem;
  padding: 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.04);
  border-radius: var(--border-radius-sm);
}

.stat-item {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  color: var(--text-secondary);
}

.user-menu-actions {
  padding: 0.9rem;
}

.menu-action {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.75rem 1rem;
  background: transparent;
  border: none;
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 0.95rem;
  border-radius: var(--border-radius-sm);
  cursor: pointer;
  transition: all var(--transition-speed);
}

.menu-action.primary-action {
  margin-bottom: 0.5rem;
  color: #c4b5fd;
  border: 1px solid rgba(196, 181, 253, 0.35);
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.22), rgba(139, 92, 246, 0.18));
}

.menu-action.primary-action:hover {
  color: #ede9fe;
  border-color: rgba(196, 181, 253, 0.6);
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.35), rgba(139, 92, 246, 0.26));
}

.menu-action:hover {
  background: rgba(255, 255, 255, 0.05);
  color: var(--text-primary);
}

.menu-divider {
  height: 1px;
  background: rgba(255, 255, 255, 0.1);
  margin: 0.5rem 0;
}

.logout-action {
  color: var(--danger-color);
}

/* Main Content */
.main-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
  padding-bottom: 6rem;
}

/* Hero Section */
.hero-section {
  min-height: 80vh;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 4rem 2rem;
  position: relative;
  overflow: hidden;
}

.hero-content {
  max-width: 800px;
  margin: 0 auto;
}

.hero-title {
  font-size: 3.5rem;
  font-weight: 800;
  line-height: 1.1;
  margin-bottom: 1.5rem;
  background: linear-gradient(135deg, #ffffff 0%, rgba(255, 255, 255, 0.7) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.gradient-text {
  background-color:#F8C8DC;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-subtitle {
  font-size: 1.25rem;
  color: var(--text-secondary);
  margin-bottom: 3rem;
  line-height: 1.6;
}

.hero-stats {
  display: flex;
  justify-content: center;
  gap: 3rem;
  margin-top: 3rem;
}

.stat {
  text-align: center;
}

.stat-number {
  display: block;
  font-size: 2.5rem;
  font-weight: 800;
  background-color: #F8C8DC;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 0.25rem;
}

.stat-label {
  color: var(--text-tertiary);
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

/* Section Styles */
.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 2rem;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 1.75rem;
  font-weight: 700;
}

.view-all-link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--primary-color);
  text-decoration: none;
  font-weight: 500;
  transition: all var(--transition-speed);
}

.view-all-link:hover {
  gap: 0.75rem;
}

/* Featured Event Card */
.featured-event-card {
  margin-bottom: 4rem;
   background: rgba(99, 102, 241, 0.1);
  border-color: rgba(99, 102, 241, 0.3);
}

.featured-event-content {
  padding: 2rem;
}

.featured-event-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 2rem;
}

.event-badges {
  display: flex;
  gap: 0.75rem;
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.375rem 0.75rem;
  border-radius: 100px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.badge-live {
  background: rgba(239, 68, 68, 0.2);
  color: #fecaca;
  border: 1px solid rgba(239, 68, 68, 0.4);
}

.badge-featured {
  background: rgba(245, 158, 11, 0.2);
  color: #fde68a;
  border: 1px solid rgba(245, 158, 11, 0.4);
}

.badge-category {
  background: rgba(99, 102, 241, 0.2);
  color: #c7d2fe;
  border: 1px solid rgba(99, 102, 241, 0.4);
}

.event-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.action-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border-radius: var(--border-radius-sm);
  font-weight: 500;
  cursor: pointer;
  transition: all var(--transition-speed);
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.1);
  color: var(--text-primary);
}

.action-button.saved {
  background: rgba(16, 185, 129, 0.2);
  border-color: rgba(16, 185, 129, 0.4);
}

.action-button.registered {
  background: var(--primary-gradient);
  border: none;
}

.featured-event-body {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 3rem;
  margin-bottom: 2rem;
}

.event-title {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 1rem;
  line-height: 1.2;
}

.event-description {
  color: var(--text-secondary);
  line-height: 1.6;
  margin-bottom: 2rem;
}

.event-meta {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: var(--text-secondary);
  font-size: 0.95rem;
}

.event-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.tag {
  padding: 0.375rem 0.75rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 100px;
  font-size: 0.85rem;
  color: var(--text-secondary);
}

.organizer-info {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: var(--border-radius);
  margin-bottom: 1.5rem;
}

.organizer-info img {
  width: 50px;
  height: 50px;
  border-radius: 12px;
  object-fit: cover;
}

.organizer-info h4 {
  font-size: 0.9rem;
  color: var(--text-tertiary);
  margin-bottom: 0.25rem;
}

.event-stats {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.event-stats .stat {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.9rem;
  color: var(--text-secondary);
}

.event-countdown {
  padding: 1.5rem;
  background: rgba(99, 102, 241, 0.1);
  border-radius: var(--border-radius);
  border: 1px solid rgba(99, 102, 241, 0.2);
}

.event-countdown h4 {
  font-size: 1rem;
  margin-bottom: 1rem;
  text-align: center;
}

.countdown-timer {
  display: flex;
  justify-content: space-around;
}

.countdown-unit {
  text-align: center;
}

.unit-value {
  display: block;
  font-size: 1.75rem;
  font-weight: 800;
  background: var(--primary-gradient);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.unit-label {
  font-size: 0.75rem;
  color: var(--text-tertiary);
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

.featured-event-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 1.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.sponsors {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.sponsor-logos {
  display: flex;
  gap: 1rem;
}

.sponsor-logos img {
  height: 24px;
  opacity: 0.8;
  transition: opacity var(--transition-speed);
}

.sponsor-logos img:hover {
  opacity: 1;
}

.view-details-link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--primary-color);
  text-decoration: none;
  font-weight: 500;
}

/* Categories Section */
.categories-section {
  margin-bottom: 4rem;
}

.categories-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1.5rem;
}

.category-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  padding: 2rem 1.5rem;
  background: rgba(2, 2, 2, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--border-radius);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--transition-speed);
}

.category-card:hover,
.category-card.active {
  background: rgba(99, 102, 241, 0.1);
  border-color: rgba(99, 102, 241, 0.3);
  color: var(--text-primary);
  transform: translateY(-5px);
}

.category-icon {
  width: 64px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(2, 2, 2, 0.5);
  border-radius: 50%;
}

.category-name {
  font-weight: 500;
  text-align: center;
}

.category-count {
  font-size: 0.875rem;
  color: var(--text-tertiary);
}

/* Events Grid */
.events-grid-section {
  margin-bottom: 4rem;
}

.view-options {
  display: flex;
  gap: 0.5rem;
  padding: 0.25rem;
  background: rgba(2, 2, 2, 0.5);
  border-radius: var(--border-radius-sm);
}

.view-option {
  padding: 0.5rem 1rem;
  background: transparent;
  border: none;
  border-radius: var(--border-radius-sm);
  color: var(--text-secondary);
  font-size: 0.9rem;
  cursor: pointer;
  transition: all var(--transition-speed);
}

.view-option:hover,
.view-option.active {
  background: rgba(255, 255, 255, 0.1);
  color: var(--text-primary);
}

.events-grid {
  display: grid;
  gap: 2rem;
  margin-bottom: 3rem;
  
}

.event-card {
  cursor: pointer;
   background: rgba(99, 102, 241, 0.1);
  border-color: rgba(99, 102, 241, 0.3);
    border-radius:12px;
}

.event-card-inner {
  padding: 1.5rem;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.event-card-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 1.5rem;
}

.event-card-badges {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.save-button {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--transition-speed);
}

.save-button.saved {
  background: rgba(16, 185, 129, 0.2);
  border-color: rgba(16, 185, 129, 0.4);
  color: #10b981;
}

.event-card-content {
  flex: 1;
  margin-bottom: 1.5rem;
}

.event-card-title {
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 0.75rem;
  line-height: 1.3;
}

.event-card-description {
  color: var(--text-secondary);
  font-size: 0.95rem;
  line-height: 1.5;
  margin-bottom: 1.5rem;
}

.event-card-meta {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}

.meta-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.9rem;
  color: var(--text-secondary);
}

.event-card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.tag-more {
  padding: 0.375rem 0.75rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 100px;
  font-size: 0.85rem;
  color: var(--text-tertiary);
}

.event-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 1.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.event-card-footer-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.organizer-mini {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.organizer-mini img {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  object-fit: cover;
}

.organizer-mini span {
  font-size: 0.85rem;
  color: var(--text-secondary);
}

.event-rating {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.85rem;
  color: #fbbf24;
}

.community-btn {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.4rem 0.8rem;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  border: 1px solid rgba(16, 185, 129, 0.3);
  border-radius: 8px;
  color: white;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.2);
}

.community-btn:hover {
  box-shadow: 0 6px 16px rgba(16, 185, 129, 0.4);
  transform: translateY(-2px);
}

.register-button {
  padding: 0.5rem 1.25rem;
  background: rgba(99, 102, 241, 0.2);
  border: 1px solid rgba(99, 102, 241, 0.4);
  border-radius: var(--border-radius-sm);
  color: var(--text-primary);
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--transition-speed);
}

.register-button:hover {
  background: rgba(99, 102, 241, 0.3);
}

.register-button.registered {
  background: rgba(16, 185, 129, 0.2);
  border-color: rgba(16, 185, 129, 0.4);
}

.load-more-container {
  text-align: center;
}

.load-more-button {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem 2rem;
  background: var(--primary-gradient);
  border: none;
  border-radius: var(--border-radius);
  color: white;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-speed);
}

.load-more-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 30px rgba(99, 102, 241, 0.4);
}

/* Analytics Section */
.analytics-section {
  margin-bottom: 4rem;
}

.analytics-content {
  padding: 2.5rem;
}

.analytics-title {
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 2rem;
  text-align: center;
}

.analytics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
}

.analytics-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
   background: rgba(99, 102, 241, 0.1);
  border-color: rgba(99, 102, 241, 0.3);
    border-radius: var(--border-radius);
  transition: all var(--transition-speed);
}

.analytics-card:hover {
  background: rgba(255, 255, 255, 0.08);
  transform: translateY(-5px);
}

.analytics-icon {
  color: var(--primary-color);
}

.analytics-card h4 {
  font-size: 1.25rem;
  font-weight: 700;
  margin-bottom: 0.25rem;
  background: rgba(2,2,2,0.4);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.analytics-card p {
  color: var(--text-tertiary);
  font-size: 0.9rem;
}

/* Notifications Panel */
.notifications-panel {
  position: fixed;
  top: 0;
  right: 0;
  width: 400px;
  height: 100vh;
  background: var(--bg-secondary);
  border-left: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: -10px 0 40px rgba(0, 0, 0, 0.3);
  z-index: 1001;
  display: flex;
  flex-direction: column;
}

.notifications-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.notifications-list {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
}

.notification-item {
  display: flex;
  gap: 1rem;
  padding: 1rem;
  border-radius: var(--border-radius-sm);
  margin-bottom: 0.75rem;
  background: rgba(255, 255, 255, 0.05);
  transition: all var(--transition-speed);
}

.notification-item.unread {
  background: rgba(99, 102, 241, 0.1);
  border-left: 3px solid var(--primary-color);
}

.notification-item:hover {
  background: rgba(255, 255, 255, 0.08);
}

.notification-icon {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
}

.notification-content {
  flex: 1;
}

.notification-content h4 {
  font-size: 0.95rem;
  margin-bottom: 0.25rem;
}

.notification-content p {
  color: var(--text-secondary);
  font-size: 0.85rem;
  margin-bottom: 0.25rem;
}

.notification-time {
  color: var(--text-tertiary);
  font-size: 0.75rem;
}

.mark-read-button {
  align-self: flex-start;
  padding: 0.25rem 0.75rem;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 100px;
  color: var(--text-secondary);
  font-size: 0.75rem;
  cursor: pointer;
  transition: all var(--transition-speed);
}

.mark-read-button:hover {
  background: rgba(255, 255, 255, 0.1);
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.create-event-modal {
  width: 90%;
  max-width: 800px;
  max-height: 90vh;
  background: var(--bg-secondary);
  border-radius: var(--border-radius-lg);
  border: 1px solid rgba(255, 255, 255, 0.1);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem 2rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.modal-content {
  flex: 1;
  padding: 2rem;
  overflow-y: auto;
}

/* Footer */
.main-footer {
  margin-top: 6rem;
  padding: 3rem 2rem 2rem;
  background: rgba(0, 0, 0, 0.3);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.footer-content {
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 4rem;
  margin-bottom: 2rem;
}

.footer-links {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 3rem;
}

.link-column {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.link-column h4 {
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: var(--text-primary);
}

.link-column a {
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 0.9rem;
  transition: all var(--transition-speed);
}

.link-column a:hover {
  color: var(--text-primary);
  transform: translateX(5px);
}

.footer-bottom {
  text-align: center;
  padding-top: 2rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  color: var(--text-tertiary);
  font-size: 0.9rem;
}

/* Responsive Design */
@media (max-width: 1200px) {
  .featured-event-body {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
  
  .events-grid {
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  }
}

@media (max-width: 992px) {
  .navbar {
    flex-wrap: wrap;
  }
  
  .nav-search {
    order: 3;
    max-width: 100%;
    margin-top: 1rem;
  }
  
  .hero-title {
    font-size: 2.75rem;
  }
  
  .footer-content {
    grid-template-columns: 1fr;
    gap: 3rem;
  }
}

@media (max-width: 768px) {
  .main-header {
    padding: 1rem;
  }
  
  .main-content {
    padding: 1rem;
  }
  
  .hero-title {
    font-size: 2.25rem;
  }
  
  .hero-stats {
    flex-wrap: wrap;
    gap: 2rem;
  }
  
  .event-meta {
    grid-template-columns: 1fr;
  }
  
  .filters-grid {
    grid-template-columns: 1fr;
  }
  
  .categories-grid {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  }
  
  .events-grid {
    grid-template-columns: 1fr;
  }
  
  .footer-links {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
  
  .notifications-panel {
    width: 100%;
  }
}

.chatbot-button {
  position: relative;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  border: none;
  overflow: hidden;
}

.chatbot-button-glow {
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255,255,255,0.3) 0%, transparent 70%);
  opacity: 0;
  animation: chatbotGlow 3s infinite;
}

@keyframes chatbotGlow {
  0%, 100% { opacity: 0; transform: scale(1); }
  50% { opacity: 1; transform: scale(1.2); }
}

.chatbot-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 10000;
}

/* =========================================
   AESTHETIC PROFILE & SAVED/REGISTERED PAGES
   ========================================= */

.profile-page-aesthetic {
  max-width: 1000px;
  margin: 0 auto;
}

.profile-hero {
  margin-bottom: 3rem;
}

.profile-glass-card {
  padding: 0;
  overflow: visible;
  background: rgba(30, 41, 59, 0.4);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.profile-header-content {
  padding: 3rem;
  display: flex;
  align-items: center;
  gap: 2rem;
  position: relative;
}

.profile-avatar-container {
  position: relative;
}

.profile-avatar-large {
  width: 140px;
  height: 140px;
  border-radius: 50%;
  border: 4px solid rgba(99, 102, 241, 0.5);
  object-fit: cover;
  z-index: 2;
  position: relative;
}

.avatar-glow {
  position: absolute;
  top: -10px;
  left: -10px;
  width: 160px;
  height: 160px;
  background: radial-gradient(circle, rgba(99, 102, 241, 0.4) 0%, transparent 70%);
  border-radius: 50%;
  z-index: 1;
  animation: pulse-glow 3s infinite;
}

@keyframes pulse-glow {
  0% { transform: scale(1); opacity: 0.6; }
  50% { transform: scale(1.1); opacity: 0.8; }
  100% { transform: scale(1); opacity: 0.6; }
}

.avatar-status {
  position: absolute;
  bottom: 10px;
  right: 10px;
  width: 20px;
  height: 20px;
  background: #10b981;
  border: 3px solid #1e293b;
  border-radius: 50%;
  z-index: 3;
}

.profile-info {
  flex: 1;
}

.profile-name {
  font-size: 2.5rem;
  font-weight: 800;
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.verify-badge {
  color: #3b82f6;
}

.profile-email {
  color: var(--text-secondary);
  font-size: 1.1rem;
  margin-bottom: 1rem;
}

.profile-badges-row {
  display: flex;
  gap: 0.5rem;
}

.role-badge {
  padding: 4px 12px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  font-weight: 600;
}

.profile-stats-grid {
  display: flex;
  gap: 1.5rem;
}

.stat-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1.5rem;
  min-width: 120px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  transition: all 0.3s;
}

.stat-icon-bg {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 0.5rem;
}

.stat-number {
  font-size: 1.75rem;
  font-weight: 800;
  color: var(--text-primary);
  margin-bottom: 0.25rem;
}

.stat-label {
  font-size: 0.85rem;
  color: var(--text-tertiary);
  text-transform: uppercase;
}

/* Profile Timeline */
.profile-content-section {
  padding: 0 1rem;
}

.section-header-profile {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.section-header-profile h2 {
  font-size: 1.8rem;
  font-weight: 700;
}

.events-timeline {
  position: relative;
  padding-left: 2rem;
  border-left: 2px solid rgba(255, 255, 255, 0.1);
  margin-left: 1rem;
}

.timeline-item {
  position: relative;
  margin-bottom: 2rem;
  padding-left: 2rem;
  cursor: pointer;
}

.timeline-date {
  position: absolute;
  left: -3.5rem;
  top: 0;
  width: 80px;
  text-align: right;
  font-size: 0.85rem;
  color: var(--text-tertiary);
  font-weight: 600;
}

.timeline-dot {
  position: absolute;
  left: -0.6rem;
  top: 0.5rem;
  width: 1.2rem;
  height: 1.2rem;
  border-radius: 50%;
  background: var(--primary-color);
  box-shadow: 0 0 10px var(--primary-color);
  z-index: 2;
}

.timeline-card {
  padding: 1.5rem;
  background: rgba(30, 41, 59, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.05);
  transition: transform 0.2s, background 0.2s;
}

.timeline-card:hover {
  transform: translateX(5px);
  background: rgba(99, 102, 241, 0.1);
  border-color: rgba(99, 102, 241, 0.3);
}

.timeline-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.pulse-badge {
  background: rgba(239, 68, 68, 0.2);
  color: #fca5a5;
  border: 1px solid rgba(239, 68, 68, 0.4);
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 0.7rem;
  font-weight: 700;
  animation: pulse-red 2s infinite;
}

@keyframes pulse-red {
  0% { opacity: 1; }
  50% { opacity: 0.5; }
  100% { opacity: 1; }
}

.timeline-card h3 {
  font-size: 1.25rem;
  margin-bottom: 0.5rem;
}

.timeline-meta {
  display: flex;
  align-items: center;
  gap: 1rem;
  color: var(--text-tertiary);
  font-size: 0.9rem;
}

/* Saved/Registered Pages */
.page-container-aesthetic {
  max-width: 1200px;
  margin: 0 auto;
}

.page-header-aesthetic {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  margin-bottom: 2.5rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.header-icon-bg {
  width: 60px;
  height: 60px;
  border-radius: 16px;
  background: rgba(2,2,2,0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: 0 10px 20px rgba(99, 102, 241, 0.3);
}

.page-title-aesthetic {
  font-size: 2rem;
  font-weight: 700;
  margin: 0;
}

.page-subtitle-aesthetic {
  margin: 0.25rem 0 0 0;
  color: var(--text-secondary);
}

.events-grid-aesthetic {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 2rem;
}

/* Registered Page Specific */
.tabs-container {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
}

.tab-active {
  padding: 0.75rem 1.5rem;
  background: var(--primary-gradient);
  border: none;
  border-radius: 8px;
  color: white;
  font-weight: 600;
  cursor: default;
}

.tab-inactive {
  padding: 0.75rem 1.5rem;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  color: var(--text-secondary);
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.tab-inactive:hover {
  background: rgba(255, 255, 255, 0.05);
  color: white;
}

.registered-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.registered-item-card {
  padding: 0;
  overflow: hidden;
}

.registered-item-layout {
  display: flex;
  align-items: center;
  padding: 1.5rem;
  gap: 1.5rem;
}

.registered-date-box {
  width: 70px;
  height: 70px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.date-day {
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1;
}

.date-month {
  font-size: 0.85rem;
  text-transform: uppercase;
  color: var(--text-tertiary);
  margin-top: 4px;
}

.registered-details {
  flex: 1;
}

.registered-details h3 {
  font-size: 1.1rem;
  margin-bottom: 0.5rem;
}

.registered-meta {
  display: flex;
  gap: 1rem;
}

.meta-pill {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.85rem;
  color: var(--text-secondary);
  background: rgba(0,0,0,0.2);
  padding: 4px 8px;
  border-radius: 4px;
}

.registered-status {
  text-align: right;
}

.status-registered {
  color: #10b981;
  border: 1px solid rgba(16, 185, 129, 0.3);
  background: rgba(16, 185, 129, 0.1);
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.5px;
}

/* Empty State */
.empty-state, .empty-state-grid {
  text-align: center;
  padding: 4rem 2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 300px;
}

.empty-icon {
  margin-bottom: 1.5rem;
  opacity: 0.3;
}

.empty-state h3 {
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
}

.empty-state p {
  color: var(--text-secondary);
  margin-bottom: 2rem;
}

.glass-button {
  padding: 0.75rem 2rem;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.glass-button:hover {
  background: rgba(255, 255, 255, 0.2);
}

/* =========================================
   DETAIL PAGE STYLES
   ========================================= */

.detail-page-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.detail-header-back {
  margin-bottom: 1.5rem;
}

.back-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s;
}

.back-button:hover {
  background: rgba(255, 255, 255, 0.1);
  color: var(--text-primary);
}

.detail-layout {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 2rem;
  align-items: start;
}

.detail-main-content {
  width: 100%;
}

.detail-content-inner {
  padding: 2rem;
}

.detail-title-section {
  margin-bottom: 2rem;
}

.detail-title {
  font-size: 2.5rem;
  font-weight: 800;
  line-height: 1.1;
  margin: 1rem 0;
  background: linear-gradient(135deg, #ffffff 0%, rgba(255, 255, 255, 0.7) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.detail-subtitle {
  font-size: 1.1rem;
  color: var(--text-secondary);
  line-height: 1.6;
}

.detail-info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  margin-bottom: 2rem;
}

.info-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.info-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(99, 102, 241, 0.1);
  color: var(--primary-color);
  border-radius: 8px;
  flex-shrink: 0;
}

.info-text {
  display: flex;
  flex-direction: column;
}

.info-label {
  font-size: 0.75rem;
  color: var(--text-tertiary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.info-value {
  font-size: 0.95rem;
  font-weight: 500;
  color: var(--text-primary);
}

.detail-divider {
  border: 0;
  height: 1px;
  background: rgba(255, 255, 255, 0.1);
  margin: 2rem 0;
}

.detail-description-section h3 {
  margin-bottom: 1rem;
  color: var(--text-primary);
}

.detail-description-section p, .detail-description-section li {
  color: var(--text-secondary);
  line-height: 1.7;
  margin-bottom: 1rem;
}

.detail-description-section ul {
  margin-left: 1.5rem;
  margin-bottom: 1.5rem;
}

.detail-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 2rem;
}

/* Detail Sidebar */
.detail-action-card {
  position: sticky;
  top: 100px;
  background: rgba(30, 41, 59, 0.8);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 1.5rem;
  text-align: center;
  margin-bottom: 1.5rem;
}

.action-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
}

.price-tag {
  font-size: 1.5rem;
  font-weight: 700;
  padding: 0.5rem 1rem;
  border-radius: 8px;
}

.price-tag.free {
  background: rgba(16, 185, 129, 0.1);
  color: #10b981;
}

.price-tag.paid {
  background: rgba(245, 158, 11, 0.1);
  color: #fbbf24;
}

.action-button-save {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s;
}

.action-button-save.saved {
  color: #10b981;
}

.register-button-large {
  width: 100%;
  padding: 1rem;
  font-size: 1.1rem;
  font-weight: 600;
  border-radius: 12px;
  background: var(--primary-gradient);
  color: white;
  border: none;
  cursor: pointer;
  margin-bottom: 1.5rem;
  transition: all 0.3s;
}

.register-button-large:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(99, 102, 241, 0.3);
}

.register-button-large.registered {
  background: rgba(16, 185, 129, 0.2);
  border: 1px solid rgba(16, 185, 129, 0.4);
  color: #10b981;
}

.action-footer {
  display: flex;
  justify-content: center;
  gap: 2rem;
  color: var(--text-tertiary);
}

.stat-mini {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
}

.organizer-card-side {
  padding: 1.5rem;
}

.organizer-card-side h4 {
  margin-bottom: 1rem;
  font-size: 0.9rem;
  color: var(--text-tertiary);
  text-transform: uppercase;
}

.organizer-mini-row {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.organizer-mini-row img {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  object-fit: cover;
}

.org-name {
  font-weight: 600;
  color: var(--text-primary);
}

.org-type {
  font-size: 0.85rem;
  color: var(--text-tertiary);
}

/* Responsive for Detail Page */
@media (max-width: 900px) {
  .detail-layout {
    grid-template-columns: 1fr;
  }
  
  .detail-info-grid {
    grid-template-columns: 1fr;
  }
}

/* =========================================
   COMMUNITY PAGE STYLES
   ========================================= */

.community-page {
  max-width: 1200px;
  margin: 0 auto;
}

.community-layout {
  display: grid;
  grid-template-columns: 260px 1fr 280px;
  gap: 2rem;
  align-items: start;
}

.sidebar-section {
  background: rgba(30, 41, 59, 0.4);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 1.5rem;
  position: sticky;
  top: 100px;
}

.sidebar-title {
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 1rem;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.topic-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.topic-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  color: var(--text-secondary);
}

.topic-item:hover {
  background: rgba(255, 255, 255, 0.05);
  color: var(--text-primary);
}

.topic-count {
  font-size: 0.8rem;
  color: var(--text-tertiary);
  background: rgba(255, 255, 255, 0.05);
  padding: 2px 8px;
  border-radius: 12px;
}

/* Feed & Composer */
.community-feed-container {
  min-width: 0; /* Prevent flex/grid overflow */
}

.community-composer {
  background: rgba(30, 41, 59, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  backdrop-filter: blur(10px);
}

.composer-header {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}

.composer-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid var(--primary-color);
}

.composer-input-wrapper {
  flex: 1;
}

.composer-input {
  width: 100%;
  min-height: 80px;
  background: rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 1rem;
  color: var(--text-primary);
  resize: vertical;
  font-family: inherit;
  font-size: 0.95rem;
}

.composer-input:focus {
  outline: none;
  border-color: var(--primary-color);
  background: rgba(0, 0, 0, 0.3);
}

.composer-tabs {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.composer-tab {
  background: transparent;
  border: none;
  color: var(--text-tertiary);
  padding: 0.5rem 1rem;
  font-weight: 500;
  cursor: pointer;
  border-radius: 8px;
  transition: all 0.2s;
}

.composer-tab:hover {
  background: rgba(255, 255, 255, 0.05);
  color: var(--text-secondary);
}

.composer-tab.active {
  background: rgba(99, 102, 241, 0.1);
  color: var(--primary-color);
}

.composer-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.composer-tools {
  display: flex;
  gap: 0.5rem;
}

.tool-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  background: transparent;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s;
}

.tool-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: var(--text-primary);
}

.post-submit-btn {
  padding: 0.6rem 1.5rem;
  background: var(--primary-gradient);
  border: none;
  border-radius: 8px;
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.post-submit-btn:hover {
  filter: brightness(1.1);
  transform: translateY(-1px);
}

/* Posts */
.community-feed {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.community-post {
  background: rgba(30, 41, 59, 0.4);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  padding: 1.5rem;
}

.post-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.post-author-info {
  display: flex;
  flex-direction: column;
}

.post-author-name {
  font-weight: 600;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.author-badge {
  font-size: 0.7rem;
  padding: 2px 6px;
  border-radius: 4px;
  background: rgba(99, 102, 241, 0.2);
  color: #c7d2fe;
}

.post-meta {
  font-size: 0.8rem;
  color: var(--text-tertiary);
}

.post-content {
  color: var(--text-secondary);
  line-height: 1.6;
  margin-bottom: 1.5rem;
  white-space: pre-wrap;
}

.post-actions {
  display: flex;
  gap: 1rem;
  padding-top: 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 8px;
  color: var(--text-tertiary);
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn:hover {
  background: rgba(255, 255, 255, 0.05);
  color: var(--text-secondary);
}

.action-btn.liked {
  color: #ef4444;
  background: rgba(239, 68, 68, 0.1);
}

/* Responsive for Community */
@media (max-width: 1024px) {
  .community-layout {
    grid-template-columns: 1fr 280px;
  }
  .left-sidebar {
    display: none;
  }
}

@media (max-width: 768px) {
  .community-layout {
    grid-template-columns: 1fr;
  }
  .right-sidebar {
    display: none;
  }
  
  .profile-header-content {
    flex-direction: column;
    text-align: center;
  }
  
  .profile-stats-grid {
    width: 100%;
    justify-content: space-between;
  }
  
  .events-timeline {
    padding-left: 1rem;
    margin-left: 0.5rem;
  }
  
  .timeline-date {
    position: relative;
    left: 0;
    text-align: left;
    margin-bottom: 0.5rem;
  }
  
  .timeline-item {
    padding-left: 1.5rem;
  }
}
  /* =========================================
   LEADERBOARD PAGE STYLES
   ========================================= */

.leaderboard-page-wrapper {
  max-width: 1000px;
  margin: 0 auto;
  padding: 2rem 0;
}

.leaderboard-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.leaderboard-item {
  display: grid;
  grid-template-columns: 80px 1fr 150px;
  align-items: center;
  padding: 1.5rem;
  position: relative;
  transition: all 0.3s ease;
  cursor: default;
  background: rgba(30, 41, 59, 0.4);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.leaderboard-item:hover {
  transform: scale(1.01) translateX(5px);
  background: rgba(40, 50, 70, 0.6);
  border-color: rgba(255, 255, 255, 0.15);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
}

/* Special styling for Top 3 */
.leaderboard-item.rank-gold {
  background: linear-gradient(90deg, rgba(255, 215, 0, 0.1), rgba(30, 41, 59, 0.6));
  border: 1px solid rgba(255, 215, 0, 0.3);
}

.leaderboard-item.rank-gold .rank-number {
  color: #FFD700;
  text-shadow: 0 0 15px rgba(255, 215, 0, 0.6);
  font-size: 2.5rem;
}

.leaderboard-item.rank-silver {
  background: linear-gradient(90deg, rgba(192, 192, 192, 0.08), rgba(30, 41, 59, 0.5));
  border: 1px solid rgba(192, 192, 192, 0.25);
}

.leaderboard-item.rank-silver .rank-number {
  color: #E0E0E0;
  text-shadow: 0 0 10px rgba(255, 255, 255, 0.4);
  font-size: 2.2rem;
}

.leaderboard-item.rank-bronze {
  background: linear-gradient(90deg, rgba(205, 127, 50, 0.08), rgba(30, 41, 59, 0.5));
  border: 1px solid rgba(205, 127, 50, 0.25);
}

.leaderboard-item.rank-bronze .rank-number {
  color: #CD7F32;
  text-shadow: 0 0 10px rgba(205, 127, 50, 0.4);
  font-size: 2rem;
}

/* Rank Column */
.leaderboard-rank {
  display: flex;
  align-items: center;
  justify-content: center;
  border-right: 1px solid rgba(255, 255, 255, 0.05);
}

.rank-number {
  font-size: 1.5rem;
  font-weight: 800;
  font-style: italic;
  color: rgba(255, 255, 255, 0.3);
  transition: all 0.3s;
}

/* Info Column */
.leaderboard-info {
  padding: 0 1.5rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.5rem;
}

.event-header-row {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.leaderboard-event-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
  line-height: 1.2;
}

.leaderboard-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

/* Stats Column */
.leaderboard-stats {
  text-align: right;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  justify-content: center;
  padding-left: 1rem;
  border-left: 1px solid rgba(255, 255, 255, 0.05);
}

.registrations-count {
  font-size: 1.75rem;
  font-weight: 800;
  background: linear-gradient(135deg, #ffffff 0%, #a5b4fc 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  line-height: 1;
}

.registrations-label {
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-tertiary);
  margin-top: 0.25rem;
}

/* Responsive Adjustments */
@media (max-width: 768px) {
  .leaderboard-item {
    grid-template-columns: 50px 1fr;
    grid-template-rows: auto auto;
    gap: 1rem;
  }

  .leaderboard-stats {
    grid-column: 2;
    flex-direction: row;
    align-items: baseline;
    justify-content: flex-end;
    gap: 0.5rem;
    border-left: none;
    padding-left: 0;
    border-top: 1px solid rgba(255, 255, 255, 0.05);
    padding-top: 0.5rem;
    margin-top: 0.5rem;
  }

  .registrations-count {
    font-size: 1.4rem;
  }

  .rank-number {
    font-size: 1.25rem !important;
  }
}
  /* =========================================
   ABOUT / HELP CENTER PAGE STYLES
   ========================================= */

.about-page-wrapper {
  max-width: 900px;
  margin: 0 auto;
  padding: 3rem 1rem 6rem;
}

.about-hero {
  text-align: center;
  margin-bottom: 3rem;
}

.about-title {
  font-size: 3rem;
  font-weight: 800;
  margin-bottom: 0.75rem;
  background: linear-gradient(135deg, #ffffff 0%, rgba(255, 255, 255, 0.7) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.about-subtitle {
  font-size: 1.2rem;
  color: var(--text-secondary);
  max-width: 600px;
  margin: 0 auto;
  line-height: 1.5;
}

/* Tab Navigation - Segmented Control Style */
.about-tabs-container {
  display: flex;
  justify-content: center;
  gap: 0.5rem;
  background: rgba(255, 255, 255, 0.05);
  padding: 0.5rem;
  border-radius: 100px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  margin-bottom: 2.5rem;
  backdrop-filter: blur(10px);
}

.about-tab {
  padding: 0.75rem 2rem;
  border-radius: 100px;
  background: transparent;
  border: none;
  color: var(--text-secondary);
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 0.95rem;
}

.about-tab:hover {
  color: var(--text-primary);
  background: rgba(255, 255, 255, 0.05);
}

.about-tab.active {
  background: var(--primary-gradient);
  color: white;
  box-shadow: 0 4px 15px rgba(99, 102, 241, 0.3);
}

/* Content Cards */
.content-card {
  padding: 3rem;
  border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.prose h2 {
  font-size: 1.75rem;
  margin-bottom: 1rem;
  color: var(--text-primary);
}

.prose p {
  font-size: 1.05rem;
  line-height: 1.8;
  color: var(--text-secondary);
  margin-bottom: 1.5rem;
}

/* Help Center Specifics */
.help-grid {
  display: grid;
  gap: 2rem;
}

.help-intro {
  font-size: 1.1rem;
  margin-bottom: 2rem;
  color: var(--text-secondary);
}

.contact-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.contact-item {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1.5rem;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.contact-icon {
  color: var(--primary-color);
  margin-top: 4px;
  flex-shrink: 0;
}

.contact-label {
  display: block;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-tertiary);
  margin-bottom: 0.25rem;
}

.contact-value {
  font-size: 1.1rem;
  color: var(--text-primary);
  text-decoration: none;
  font-weight: 500;
}

.contact-value:hover {
  color: var(--primary-color);
}

/* FAQ Style */
.faq-item {
  margin-bottom: 2rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.faq-item:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.faq-item h4 {
  font-size: 1.2rem;
  margin-bottom: 0.5rem;
  color: var(--text-primary);
}

.faq-item p {
  color: var(--text-secondary);
  line-height: 1.6;
}

/* Legal Text */
.legal-text h2 {
  font-size: 1.75rem;
  margin-top: 2rem;
  margin-bottom: 1rem;
  color: var(--text-primary);
}
.legal-text h2:first-child {
  margin-top: 0;
}

.legal-text h3 {
  font-size: 1.4rem;
  margin-top: 1.5rem;
  margin-bottom: 0.75rem;
  color: var(--text-primary);
}

.legal-text p {
  line-height: 1.8;
  color: var(--text-secondary);
  margin-bottom: 1.5rem;
}

.legal-text strong {
  color: var(--text-primary);
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .about-title {
    font-size: 2rem;
  }

  .about-tabs-container {
    flex-wrap: wrap;
    border-radius: 16px;
  }

  .about-tab {
    flex: 1;
    min-width: 45%;
    padding: 0.75rem 1rem;
    font-size: 0.9rem;
  }

  .content-card {
    padding: 1.5rem;
  }

  .contact-item {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
}
`;
