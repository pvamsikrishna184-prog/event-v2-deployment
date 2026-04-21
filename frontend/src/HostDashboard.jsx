import { useNavigate } from 'react-router-dom';
import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  motion, 
  AnimatePresence,
  useScroll,
  useTransform,
  useSpring
} from 'framer-motion';
import { 
  LayoutDashboard,
  Calendar,
  Users,
  Trophy,
  TrendingUp,
  DollarSign,
  Eye,
  Heart,
  Share2,
  MessageSquare,
  Star,
  Clock,
  MapPin,
  Tag,
  Filter,
  Search,
  PlusCircle,
  Edit,
  Trash2,
  Copy,
  Download,
  Upload,
  Settings,
  Bell,
  User,
  LogOut,
  Menu,
  X,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  MoreVertical,
  BarChart3,
  PieChart,
  LineChart,
  Activity,
  Award,
  Target,
  Zap,
  Globe,
  Shield,
  CheckCircle,
  AlertCircle,
  Info,
  HelpCircle,
  FileText,
  Image,
  Video,
  Link,
  Mail,
  Phone,
  Instagram,
  Twitter,
  Facebook,
  Linkedin,
  Github,
  ExternalLink,
  QrCode,
  Ticket,
  Gift,
  Coffee,
  Wifi,
  ParkingCircle,
  Accessibility,
  DownloadCloud,
  UploadCloud,
  RefreshCw,
  Save,
  Printer,
  Share,
  Bookmark,
  ThumbsUp,
  ThumbsDown,
  Flag,
  Lock,
  Unlock,
  EyeOff,
  Send
} from 'lucide-react';

// =============================================
// LIQUID GLASS THEME COMPONENTS
// =============================================

const LiquidGlassCard = ({ children, className = '', intensity = 0.15, blur = 10, onClick, hover = true }) => {
  return (
    <motion.div
      className={`host-liquid-glass-card ${className} ${hover ? 'hover-effect' : ''}`}
      style={{
        '--glass-intensity': intensity,
        '--glass-blur': `${blur}px`,
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, type: 'spring' }}
      whileHover={hover ? { y: -5, transition: { duration: 0.2 } } : {}}
      onClick={onClick}
    >
      <div className="host-liquid-glass-inner">
        <div className="host-liquid-reflections">
          <div className="host-reflection reflection-1"></div>
          <div className="host-reflection reflection-2"></div>
          <div className="host-reflection reflection-3"></div>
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
      className={`host-parallax-layer ${className}`}
      style={{ y }}
    >
      {children}
    </motion.div>
  );
};

const HostAnimatedBackground = () => {
  return (
    <div className="host-animated-background">
      <video
        className="host-background-video"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
      >
        <source src="/idkk.mp4" type="video/mp4" />
      </video>
      <div className="host-gradient-overlay"></div>
      <div className="host-noise-texture"></div>
    </div>
  );
};

// =============================================
// DATA MODELS & STORAGE UTILITIES
// =============================================

const EventStatus = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  LIVE: 'live',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

const EventCategory = {
  HACKATHON: 'Hackathon',
  CONFERENCE: 'Conference',
  WORKSHOP: 'Workshop',
  COMPETITION: 'Competition',
  WEBINAR: 'Webinar',
  MEETUP: 'Meetup',
  NETWORKING: 'Networking',
  CULTURAL: 'Cultural',
  SPORTS: 'Sports',
  OTHER: 'Other'
};

const EventFormat = {
  VIRTUAL: 'Virtual',
  IN_PERSON: 'In-Person',
  HYBRID: 'Hybrid'
};

const TicketType = {
  FREE: 'Free',
  PAID: 'Paid',
  DONATION: 'Donation'
};

// Local storage keys
const STORAGE_KEYS = {
  HOST_EVENTS: 'host_events',
  PUBLIC_EVENTS: 'unstop_created_events',
  EVENT_CREATION_NOTIFICATIONS: 'event_creation_notifications',
  HOST_STATS: 'host_stats',
  HOST_REGISTRATIONS: 'host_registrations'
};

const SCOPED_STORAGE_KEYS = new Set([
  STORAGE_KEYS.HOST_EVENTS,
  STORAGE_KEYS.HOST_STATS,
  STORAGE_KEYS.HOST_REGISTRATIONS
]);

const getHostIdentity = (user = {}) =>
  String(user?.email || user?.id || '').trim().toLowerCase();

const getHostScopedStorageKey = (key, user) => {
  if (!SCOPED_STORAGE_KEYS.has(key)) return key;
  const hostIdentity = getHostIdentity(user);
  return hostIdentity ? `${key}::${hostIdentity}` : key;
};

const getHostNotificationReadKey = (user) => {
  const hostIdentity = getHostIdentity(user);
  return hostIdentity ? `host_registration_notifications_read::${hostIdentity}` : 'host_registration_notifications_read';
};

const parseStorageValue = (value, fallback = null) => {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const getRegistrationDisplayName = (registration = {}) => {
  const composedName =
    typeof registration?.name === 'string' && registration.name.trim()
      ? registration.name.trim()
      : `${registration?.firstName || ''} ${registration?.lastName || ''}`.trim();

  return composedName || registration?.email || 'A participant';
};

const formatRegistrationNotificationTime = (value) => {
  const parsedTime = new Date(value || Date.now()).getTime();
  if (!Number.isFinite(parsedTime)) return 'Just now';

  const diffMs = Date.now() - parsedTime;
  if (diffMs < 60 * 1000) return 'Just now';
  if (diffMs < 60 * 60 * 1000) return `${Math.floor(diffMs / (60 * 1000))}m ago`;
  if (diffMs < 24 * 60 * 60 * 1000) return `${Math.floor(diffMs / (60 * 60 * 1000))}h ago`;
  if (diffMs < 7 * 24 * 60 * 60 * 1000) return `${Math.floor(diffMs / (24 * 60 * 60 * 1000))}d ago`;

  return new Date(parsedTime).toLocaleDateString();
};

const getCommunityMessages = (eventId) => {
  if (!eventId) return [];
  const storedMessages = parseStorageValue(localStorage.getItem(`unstop_chat_${eventId}`), []);
  return Array.isArray(storedMessages) ? storedMessages : [];
};

const formatCommunityActivityTime = (value) => {
  const parsedTime = new Date(value || 0).getTime();
  if (!Number.isFinite(parsedTime) || parsedTime <= 0) return 'No activity yet';

  const diffMs = Date.now() - parsedTime;
  if (diffMs < 60 * 1000) return 'Just now';
  if (diffMs < 60 * 60 * 1000) return `${Math.floor(diffMs / (60 * 1000))}m ago`;
  if (diffMs < 24 * 60 * 60 * 1000) return `${Math.floor(diffMs / (60 * 60 * 1000))}h ago`;
  if (diffMs < 7 * 24 * 60 * 60 * 1000) return `${Math.floor(diffMs / (24 * 60 * 60 * 1000))}d ago`;

  return new Date(parsedTime).toLocaleDateString();
};

const formatCommunityEventDate = (value) => {
  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) return 'Date TBD';

  return parsedDate.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

const truncateCommunityText = (value, maxLength = 72) => {
  if (typeof value !== 'string') return '';

  const trimmedValue = value.trim();
  if (trimmedValue.length <= maxLength) return trimmedValue;
  return `${trimmedValue.slice(0, maxLength - 3)}...`;
};

const getEventHostIdentity = (event = {}) =>
  String(event?.hostEmail || event?.organizerEmail || '').trim().toLowerCase();

// Generate unique ID
const generateId = () => `EVT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

const mapHostStatusToAppStatus = (status) => {
  const normalized = typeof status === 'string' ? status.toLowerCase() : '';
  if (normalized === EventStatus.LIVE) return 'live';
  if (normalized === EventStatus.COMPLETED || normalized === EventStatus.CANCELLED) return 'past';
  return 'upcoming';
};

const toPublicEvent = (event, user) => ({
  ...event,
  status: mapHostStatusToAppStatus(event?.status),
  description: typeof event?.description === 'string' ? event.description : '',
  organizer: event?.organizer || user?.name || 'Event Host',
  organizerId: event?.organizerId || user?.id || 'HOST-USER',
  organizerEmail: event?.organizerEmail || getHostIdentity(user),
  hostEmail: event?.hostEmail || getHostIdentity(user),
  hostId: event?.hostId || user?.id || '',
  organizerLogo: event?.organizerLogo || user?.avatar || 'https://picsum.photos/100/100?random=999',
  registrationCount: Number(event?.registrationCount ?? event?.registrations ?? 0) || 0,
  prizePool: Number(event?.prizePool ?? 0) || 0,
  tags: Array.isArray(event?.tags) ? event.tags : [],
  sponsors: Array.isArray(event?.sponsors) ? event.sponsors : []
});

// Load host data from localStorage
const loadHostData = (user) => {
  try {
    const hostEventsKey = getHostScopedStorageKey(STORAGE_KEYS.HOST_EVENTS, user);
    const hostStatsKey = getHostScopedStorageKey(STORAGE_KEYS.HOST_STATS, user);
    const hostRegistrationsKey = getHostScopedStorageKey(STORAGE_KEYS.HOST_REGISTRATIONS, user);
    const hostIdentity = getHostIdentity(user);

    let events = parseStorageValue(localStorage.getItem(hostEventsKey), []);
    if (!Array.isArray(events)) {
      events = [];
    }

    // Legacy migration path for events that already contain host ownership metadata.
    if (events.length === 0 && hostEventsKey !== STORAGE_KEYS.HOST_EVENTS) {
      const legacyEvents = parseStorageValue(localStorage.getItem(STORAGE_KEYS.HOST_EVENTS), []);
      if (Array.isArray(legacyEvents)) {
        const ownedLegacyEvents = legacyEvents.filter((event) => getEventHostIdentity(event) === hostIdentity);
        if (ownedLegacyEvents.length > 0) {
          events = ownedLegacyEvents;
          localStorage.setItem(hostEventsKey, JSON.stringify(ownedLegacyEvents));
        }
      }
    }

    let stats = parseStorageValue(localStorage.getItem(hostStatsKey), null);
    if (!stats || typeof stats !== 'object') {
      stats = {
      totalEvents: events.length,
      totalRegistrations: events.reduce((sum, e) => sum + (e.registrations || 0), 0),
      totalRevenue: events.reduce((sum, e) => sum + (e.revenue || 0), 0),
      averageRating: 4.5,
      views: events.reduce((sum, e) => sum + (e.views || 0), 0)
      };
    }

    let registrations = parseStorageValue(localStorage.getItem(hostRegistrationsKey), []);
    if (!Array.isArray(registrations)) {
      registrations = [];
    }
    
    return { events, stats, registrations };
  } catch (error) {
    console.error('Error loading host data:', error);
    return { events: [], stats: {}, registrations: [] };
  }
};

// Save host data to localStorage
const saveHostData = (key, data, user) => {
  try {
    const storageKey = getHostScopedStorageKey(key, user);
    localStorage.setItem(storageKey, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving host data:', error);
  }
};

const storeEventCreationNotification = (event) => {
  if (!event?.id) return;

  try {
    const storedNotifications = parseStorageValue(
      localStorage.getItem(STORAGE_KEYS.EVENT_CREATION_NOTIFICATIONS),
      []
    );
    const notifications = Array.isArray(storedNotifications) ? storedNotifications : [];
    const nextNotification = {
      eventId: event.id,
      title: event.title || 'Untitled event',
      organizer: event.organizer || 'Event Host',
      createdAt: event.createdAt || new Date().toISOString()
    };
    const dedupedNotifications = notifications.filter(
      (notification) => notification?.eventId !== nextNotification.eventId
    );

    localStorage.setItem(
      STORAGE_KEYS.EVENT_CREATION_NOTIFICATIONS,
      JSON.stringify([nextNotification, ...dedupedNotifications].slice(0, 50))
    );
  } catch (error) {
    console.error('Error storing event creation notification:', error);
  }
};

// =============================================
// MAIN HOST DASHBOARD COMPONENT
// =============================================

const HostDashboard = ({ user, onLogout }) => {
  const navigate = useNavigate(); 
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('overview');
  const [showSidebar, setShowSidebar] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEventModal, setShowEventModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showAnalyticsModal, setShowAnalyticsModal] = useState(false);
  const [showRegistrationModal, setShowRegistrationModal] = useState(false);
  const [showMessageModal, setShowMessageModal] = useState(false);
  
  // Data states
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState({});
  const [registrations, setRegistrations] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  
  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [viewMode, setViewMode] = useState('grid');
  
  // UI states
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState(null);
  const [selectedRegistrations, setSelectedRegistrations] = useState([]);
  const [showNotification, setShowNotification] = useState(false);
  const [showRegistrationNotifications, setShowRegistrationNotifications] = useState(false);
  const [readNotificationIds, setReadNotificationIds] = useState([]);
  
  // Chart states
  const [chartPeriod, setChartPeriod] = useState('week');
  const [chartType, setChartType] = useState('line');
  
  // Refs
  const fileInputRef = useRef(null);
  const scrollRef = useRef(null);
  const notificationsDropdownRef = useRef(null);

  const hostNotificationReadKey = getHostNotificationReadKey(user);
  const registrationNotifications = [...registrations]
    .map((registration) => {
      const notificationId =
        registration?.id ||
        `${registration?.eventId || 'event'}-${registration?.attendeeId || registration?.email || registration?.createdAt || registration?.registeredAt || 'registration'}`;
      const registeredAt = registration?.registeredAt || registration?.createdAt || registration?.timestamp;
      const eventTitle =
        registration?.eventTitle ||
        events.find((event) => event.id === registration?.eventId)?.title ||
        t('yourEvents');

      return {
        id: notificationId,
        attendeeName: getRegistrationDisplayName(registration),
        eventTitle,
        timeLabel: formatRegistrationNotificationTime(registeredAt),
        registeredAtMs: new Date(registeredAt || 0).getTime() || 0
      };
    })
    .sort((a, b) => b.registeredAtMs - a.registeredAtMs)
    .slice(0, 8);
  const unreadNotificationCount = registrationNotifications.filter(
    (item) => !readNotificationIds.includes(item.id)
  ).length;

  const markNotificationsAsRead = () => {
    if (registrationNotifications.length === 0) return;
    const nextReadIds = Array.from(
      new Set([...readNotificationIds, ...registrationNotifications.map((item) => item.id)])
    );
    setReadNotificationIds(nextReadIds);
    localStorage.setItem(hostNotificationReadKey, JSON.stringify(nextReadIds));
  };

  const handleNotificationBellClick = () => {
    setShowRegistrationNotifications((prev) => {
      const nextIsOpen = !prev;
      if (nextIsOpen) {
        markNotificationsAsRead();
      }
      return nextIsOpen;
    });
  };
  
  // Load data on mount
  useEffect(() => {
    loadData();
  }, [user?.email, user?.id]);

  useEffect(() => {
    const storedReadIds = parseStorageValue(localStorage.getItem(hostNotificationReadKey), []);
    setReadNotificationIds(Array.isArray(storedReadIds) ? storedReadIds : []);
  }, [hostNotificationReadKey]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        notificationsDropdownRef.current &&
        !notificationsDropdownRef.current.contains(event.target)
      ) {
        setShowRegistrationNotifications(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);
  
  // Load data from localStorage
  const loadData = () => {
    setIsLoading(true);
    try {
      const { events: loadedEvents, stats: loadedStats, registrations: loadedRegistrations } = loadHostData(user);
      setEvents(loadedEvents);
      setStats(loadedStats);
      setRegistrations(loadedRegistrations);
      setFilteredEvents(loadedEvents);
    } catch (error) {
      showNotificationMessage('error', t('failedToLoadData'));
    } finally {
      setIsLoading(false);
    }
  };

  // Refresh dashboard data when events/registrations change from other tabs or flows.
  useEffect(() => {
    const hostEventsKey = getHostScopedStorageKey(STORAGE_KEYS.HOST_EVENTS, user);
    const hostRegistrationsKey = getHostScopedStorageKey(STORAGE_KEYS.HOST_REGISTRATIONS, user);

    const handleStorageChange = (e) => {
      if (
        e.key === hostEventsKey ||
        e.key === hostRegistrationsKey ||
        e.key === STORAGE_KEYS.PUBLIC_EVENTS
      ) {
        loadData();
      }
    };
    const handleLocalDataUpdate = () => loadData();

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('events-updated', handleLocalDataUpdate);
    window.addEventListener('registrations-updated', handleLocalDataUpdate);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('events-updated', handleLocalDataUpdate);
      window.removeEventListener('registrations-updated', handleLocalDataUpdate);
    };
  }, [user?.email, user?.id]);
  
  // Save events to localStorage
  const saveEvents = (newEvents) => {
    const currentHostIdentity = getHostIdentity(user);
    const scopedEvents = newEvents.map((event) => ({
      ...event,
      organizer: event?.organizer || user?.name || t('eventHost'),
      organizerId: event?.organizerId || user?.id || 'HOST-USER',
      organizerEmail: event?.organizerEmail || currentHostIdentity,
      organizerLogo: event?.organizerLogo || user?.avatar || 'https://picsum.photos/100/100?random=999',
      hostEmail: event?.hostEmail || currentHostIdentity,
      hostId: event?.hostId || user?.id || ''
    }));

    setEvents(scopedEvents);
    setFilteredEvents(scopedEvents);
    saveHostData(STORAGE_KEYS.HOST_EVENTS, scopedEvents, user);

    const existingPublicEventsRaw = parseStorageValue(localStorage.getItem(STORAGE_KEYS.PUBLIC_EVENTS), []);
    const existingPublicEvents = Array.isArray(existingPublicEventsRaw) ? existingPublicEventsRaw : [];
    const preservedPublicEvents = existingPublicEvents.filter(
      (event) => getEventHostIdentity(event) !== currentHostIdentity
    );
    const scopedPublicEvents = scopedEvents.map((event) => toPublicEvent(event, user));

    saveHostData(
      STORAGE_KEYS.PUBLIC_EVENTS,
      [...scopedPublicEvents, ...preservedPublicEvents],
      user
    );
    window.dispatchEvent(new Event('events-updated'));
    updateStats(scopedEvents);
  };
  
  // Update stats based on events
  const updateStats = (eventsList) => {
    const newStats = {
      totalEvents: eventsList.length,
      totalRegistrations: eventsList.reduce((sum, e) => sum + (e.registrations || 0), 0),
      totalRevenue: eventsList.reduce((sum, e) => sum + (e.revenue || 0), 0),
      averageRating: eventsList.reduce((sum, e) => sum + (e.rating || 4.5), 0) / (eventsList.length || 1),
      views: eventsList.reduce((sum, e) => sum + (e.views || 0), 0),
      liveEvents: eventsList.filter(e => e.status === EventStatus.LIVE).length,
      draftEvents: eventsList.filter(e => e.status === EventStatus.DRAFT).length,
      completedEvents: eventsList.filter(e => e.status === EventStatus.COMPLETED).length,
      publishedEvents: eventsList.filter(e => e.status === EventStatus.PUBLISHED).length
    };
    setStats(newStats);
    saveHostData(STORAGE_KEYS.HOST_STATS, newStats, user);
  };
  
  // Show notification
  const showNotificationMessage = (type, message) => {
    setNotification({ type, message });
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 3000);
  };
  
  // Filter events based on search and filters
  useEffect(() => {
    let filtered = [...events];
    
    if (searchQuery) {
      filtered = filtered.filter(event => 
        event.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        event.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        event.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(event => event.status === statusFilter);
    }
    
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(event => event.category === categoryFilter);
    }
    
    if (dateFilter !== 'all') {
      const now = new Date();
      filtered = filtered.filter(event => {
        const eventDate = new Date(event.date);
        switch(dateFilter) {
          case 'today':
            return eventDate.toDateString() === now.toDateString();
          case 'week':
            const weekFromNow = new Date(now.setDate(now.getDate() + 7));
            return eventDate <= weekFromNow;
          case 'month':
            const monthFromNow = new Date(now.setMonth(now.getMonth() + 1));
            return eventDate <= monthFromNow;
          default:
            return true;
        }
      });
    }
    
    filtered.sort((a, b) => {
      switch(sortBy) {
        case 'date':
          return new Date(b.date) - new Date(a.date);
        case 'registrations':
          return (b.registrations || 0) - (a.registrations || 0);
        case 'revenue':
          return (b.revenue || 0) - (a.revenue || 0);
        case 'title':
          return (a.title || '').localeCompare(b.title || '');
        default:
          return 0;
      }
    });
    
    setFilteredEvents(filtered);
  }, [events, searchQuery, statusFilter, categoryFilter, dateFilter, sortBy]);

  const communitySummaries = events
    .map((event) => {
      const chatMessages = getCommunityMessages(event.id);
      const visibleMessages = chatMessages.filter((message) => message && message.type !== 'system');
      const lastMessage = visibleMessages[visibleMessages.length - 1] || null;
      const registrationCount = registrations.filter(
        (registration) => registration?.eventId === event.id
      ).length;
      const memberCount =
        registrationCount || Number(event?.registrations ?? event?.registrationCount ?? 0) || 0;

      return {
        id: event.id,
        title: event.title || t('untitledEvent'),
        image:
          event.image ||
          'https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        dateLabel: formatCommunityEventDate(event.date),
        location: event.location || t('locationTbd'),
        memberCount,
        messageCount: visibleMessages.length,
        previewText: lastMessage
          ? `${lastMessage.senderName || 'Someone'}: ${truncateCommunityText(lastMessage.text)}`
          : t('noMessagesYet'),
        lastActivityLabel: formatCommunityActivityTime(lastMessage?.timestamp),
        lastActivityMs: lastMessage ? new Date(lastMessage.timestamp).getTime() || 0 : 0
      };
    })
    .sort((a, b) => {
      if (b.lastActivityMs !== a.lastActivityMs) {
        return b.lastActivityMs - a.lastActivityMs;
      }

      return a.title.localeCompare(b.title);
    });

  const totalCommunityMessages = communitySummaries.reduce(
    (sum, community) => sum + community.messageCount,
    0
  );
  const totalCommunityMembers = communitySummaries.reduce(
    (sum, community) => sum + community.memberCount,
    0
  );
  const mostActiveCommunity = communitySummaries.reduce((activeCommunity, community) => {
    if (!activeCommunity) return community;
    if (community.messageCount > activeCommunity.messageCount) return community;
    if (
      community.messageCount === activeCommunity.messageCount &&
      community.memberCount > activeCommunity.memberCount
    ) {
      return community;
    }
    return activeCommunity;
  }, null);
  
  // Create new event
  const handleCreateEvent = (eventData) => {
    const currentHostIdentity = getHostIdentity(user);
    const newEvent = {
      id: generateId(),
      ...eventData,
      organizer: user?.name || t('eventHost'),
      organizerId: user?.id || 'HOST-USER',
      organizerEmail: currentHostIdentity,
      organizerLogo: user?.avatar || 'https://picsum.photos/100/100?random=999',
      hostEmail: currentHostIdentity,
      hostId: user?.id || '',
      createdAt: new Date().toISOString(),
      registrations: 0,
      revenue: 0,
      views: 0,
      rating: 0,
      reviews: [],
      attendees: []
    };
    
    const updatedEvents = [newEvent, ...events];
    storeEventCreationNotification(newEvent);
    saveEvents(updatedEvents);
    setShowCreateModal(false);
    showNotificationMessage('success', t('eventCreatedSuccess'));
  };
  
  // Update event
  const handleUpdateEvent = (eventId, updatedData) => {
    const updatedEvents = events.map(event => 
      event.id === eventId ? { ...event, ...updatedData } : event
    );
    saveEvents(updatedEvents);
    setShowEventModal(false);
    showNotificationMessage('success', t('eventUpdatedSuccess'));
  };
  
  // Delete event
  const handleDeleteEvent = (eventId) => {
    if (window.confirm(t('deleteEventConfirm'))) {
      const updatedEvents = events.filter(event => event.id !== eventId);
      saveEvents(updatedEvents);
      showNotificationMessage('success', t('eventDeletedSuccess'));
    }
  };
  
  // Duplicate event
  const handleDuplicateEvent = (event) => {
    const { id, ...eventData } = event;
    const duplicatedEvent = {
      ...eventData,
      id: generateId(),
      title: `${event.title} (Copy)`,
      createdAt: new Date().toISOString(),
      registrations: 0,
      revenue: 0,
      views: 0,
      status: EventStatus.DRAFT
    };
    
    const updatedEvents = [duplicatedEvent, ...events];
    saveEvents(updatedEvents);
    showNotificationMessage('success', t('eventDuplicatedSuccess'));
  };
  
  // Export events data
  const handleExportData = (format) => {
    try {
      let data;
      let filename;
      let mimeType;
      
      switch(format) {
        case 'csv':
          data = convertToCSV(events);
          filename = `events-export-${new Date().toISOString().split('T')[0]}.csv`;
          mimeType = 'text/csv';
          break;
        case 'json':
          data = JSON.stringify(events, null, 2);
          filename = `events-export-${new Date().toISOString().split('T')[0]}.json`;
          mimeType = 'application/json';
          break;
        case 'pdf':
          showNotificationMessage('info', t('pdfExportComingSoon'));
          return;
        default:
          return;
      }
      
      const blob = new Blob([data], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      
      showNotificationMessage('success', `${t('dataExportedAs')} ${format.toUpperCase()}!`);
    } catch (error) {
      showNotificationMessage('error', t('failedToExportData'));
    }
  };
  
  // Convert events to CSV
  const convertToCSV = (eventsList) => {
    const headers = ['Title', 'Category', 'Date', 'Location', 'Status', 'Registrations', 'Revenue', 'Views'];
    const rows = eventsList.map(event => [
      event.title || '',
      event.category || '',
      event.date || '',
      event.location || '',
      event.status || '',
      event.registrations || 0,
      event.revenue || 0,
      event.views || 0
    ]);
    
    return [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');
  };
  
  // Handle registration check-in
  const handleCheckIn = (registrationId) => {
    const updatedRegistrations = registrations.map(reg => 
      reg.id === registrationId ? { ...reg, checkedIn: true, checkedInAt: new Date().toISOString() } : reg
    );
    setRegistrations(updatedRegistrations);
    saveHostData(STORAGE_KEYS.HOST_REGISTRATIONS, updatedRegistrations, user);
    showNotificationMessage('success', t('attendeeCheckedInSuccess'));
  };
  
  // Send bulk message to attendees
  const handleBulkMessage = (message) => {
    showNotificationMessage('success', `${t('messageSentTo')} ${selectedRegistrations.length} ${t('attendeesSuffix')}`);
    setSelectedRegistrations([]);
    setShowMessageModal(false);
  };
  
  // Toggle registration selection
  const toggleRegistrationSelection = (registrationId) => {
    setSelectedRegistrations(prev => 
      prev.includes(registrationId)
        ? prev.filter(id => id !== registrationId)
        : [...prev, registrationId]
    );
  };
  
  // Select all registrations
  const selectAllRegistrations = () => {
    if (selectedRegistrations.length === registrations.length) {
      setSelectedRegistrations([]);
    } else {
      setSelectedRegistrations(registrations.map(r => r.id));
    }
  };
  
  // Get chart data
  const getChartData = () => {
    const now = new Date();
    const data = [];
    
    switch(chartPeriod) {
      case 'week':
        for (let i = 6; i >= 0; i--) {
          const date = new Date(now);
          date.setDate(date.getDate() - i);
          const dateStr = date.toISOString().split('T')[0];
          const registrationsCount = registrations.filter(r => 
            r.createdAt?.startsWith(dateStr)
          ).length;
          data.push({
            label: date.toLocaleDateString('en-US', { weekday: 'short' }),
            registrations: registrationsCount,
            revenue: registrationsCount * 50
          });
        }
        break;
        
      case 'month':
        for (let i = 29; i >= 0; i--) {
          const date = new Date(now);
          date.setDate(date.getDate() - i);
          const dateStr = date.toISOString().split('T')[0];
          const registrationsCount = registrations.filter(r => 
            r.createdAt?.startsWith(dateStr)
          ).length;
          if (i % 5 === 0) {
            data.push({
              label: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
              registrations: registrationsCount,
              revenue: registrationsCount * 50
            });
          }
        }
        break;
        
      case 'year':
        for (let i = 11; i >= 0; i--) {
          const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
          const monthStr = month.toISOString().slice(0, 7);
          const registrationsCount = registrations.filter(r => 
            r.createdAt?.startsWith(monthStr)
          ).length;
          data.push({
            label: month.toLocaleDateString('en-US', { month: 'short' }),
            registrations: registrationsCount,
            revenue: registrationsCount * 50
          });
        }
        break;
    }
    
    return data;
  };
  
  return (
    <div className="host-dashboard-container">
      <HostAnimatedBackground />
      
      {/* Notification Toast */}
      <AnimatePresence>
        {showNotification && notification && (
          <motion.div 
            className={`notification-toast ${notification.type}`}
            initial={{ x: 300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
          >
            {notification.type === 'success' && <CheckCircle size={20} />}
            {notification.type === 'error' && <AlertCircle size={20} />}
            {notification.type === 'info' && <Info size={20} />}
            <span>{notification.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Sidebar */}
      <motion.aside 
        className={`host-sidebar ${!showSidebar ? 'collapsed' : ''}`}
        initial={{ x: -300 }}
        animate={{ x: 0 }}
        transition={{ type: 'spring', damping: 25 }}
      >
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <div className="brand-icon">
              <img
                src="/Untitled design-modified.png"
                alt="EvntSphere"
                className="brand-logo-image"
              />
            </div>
            {showSidebar && <h2>Host<span className="brand-highlight">{t('hostDash')}</span></h2>}
          </div>
          <button 
            className="sidebar-toggle"
            onClick={() => setShowSidebar(!showSidebar)}
          >
            {showSidebar ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
          </button>
        </div>
        
        <div className="sidebar-user">
          <img src={user?.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80'} alt={user?.name || 'Host'} />
          {showSidebar && (
            <div className="user-info">
              <h4>{user?.name || t('eventHost')}</h4>
              <p>{user?.email || t('hostEmail')}</p>
            </div>
          )}
        </div>
        
        <nav className="sidebar-nav">
          <button 
            className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <LayoutDashboard size={20} />
            {showSidebar && <span>{t('overview')}</span>}
          </button>
          
          <button 
            className={`nav-item ${activeTab === 'events' ? 'active' : ''}`}
            onClick={() => setActiveTab('events')}
          >
            <Calendar size={20} />
            {showSidebar && <span>{t('myEvents')}</span>}
            {showSidebar && events.length > 0 && (
              <span className="nav-badge">{events.length}</span>
            )}
          </button>
          
          <button 
            className={`nav-item ${activeTab === 'registrations' ? 'active' : ''}`}
            onClick={() => setActiveTab('registrations')}
          >
            <Users size={20} />
            {showSidebar && <span>{t('registrationsTab')}</span>}
            {showSidebar && registrations.length > 0 && (
              <span className="nav-badge">{registrations.length}</span>
            )}
          </button>
          
          <button 
            className={`nav-item ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            <BarChart3 size={20} />
            {showSidebar && <span>{t('analyticsTab')}</span>}
          </button>
          
          <button 
            className={`nav-item ${activeTab === 'messages' ? 'active' : ''}`}
            onClick={() => setActiveTab('messages')}
          >
            <MessageSquare size={20} />
            {showSidebar && <span>{t('messagesTab')}</span>}
            {showSidebar && events.length > 0 && (
              <span className="nav-badge">{events.length}</span>
            )}
          </button>
          
          <div className="nav-divider"></div>
          
          <button 
            className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <Settings size={20} />
            {showSidebar && <span>{t('settingsTab')}</span>}
          </button>
          
          <button 
            className="nav-item logout"
            onClick={onLogout}
          >
            <LogOut size={20} />
            {showSidebar && <span>{t('logout')}</span>}
          </button>
        </nav>
      </motion.aside>
      
      {/* Main Content */}
      <main className={`host-main-content ${!showSidebar ? 'expanded' : ''}`}>
        {/* Header */}
        <header className="host-header">
          <ParallaxLayer depth={0.3}>
            <div className="header-content">
              <div className="header-left">
                <h1 className="page-title">
                  {activeTab === 'overview' && t('dashboardOverview')}
                  {activeTab === 'events' && t('eventManagement')}
                  {activeTab === 'registrations' && t('attendeeManagement')}
                  {activeTab === 'analytics' && t('analyticsInsights')}
                  {activeTab === 'messages' && t('eventCommunities')}
                  {activeTab === 'settings' && t('settingsTab')}
                </h1>
                <p className="page-subtitle">
                  {activeTab === 'overview' && t('welcomeBackMessage')}
                  {activeTab === 'events' && t('eventManagementDesc')}
                  {activeTab === 'registrations' && t('attendeeManagementDesc')}
                  {activeTab === 'analytics' && t('analyticsInsightsDesc')}
                  {activeTab === 'messages' && t('eventCommunitiesDesc')}
                  {activeTab === 'settings' && t('hostSettingsDesc')}
                </p>
              </div>
              
              <div className="header-right">
                <button
                  className="header-action ai-chat-action"
                  onClick={() => navigate('/ai')}
                  title="AI Assistant"
                >
                  <MessageSquare size={20} />
                  <span>{t('aiChat')}</span>
                  <span className="chatbot-button-glow"></span>
                </button>

                <button className="header-action" onClick={() => setShowCreateModal(true)}>
                  <PlusCircle size={20} />
                  <span>{t('createEvent')}</span>
                </button>
                
                <button className="header-action icon" onClick={() => setShowExportModal(true)}>
                  <Download size={20} />
                </button>
                
                <div className="notifications-dropdown" ref={notificationsDropdownRef}>
                  <button
                    className={`header-action icon ${showRegistrationNotifications ? 'active' : ''}`}
                    onClick={handleNotificationBellClick}
                    type="button"
                    title="Registration notifications"
                  >
                    <Bell size={20} />
                    {unreadNotificationCount > 0 && (
                      <span className="action-badge">{unreadNotificationCount}</span>
                    )}
                  </button>

                  <AnimatePresence>
                    {showRegistrationNotifications && (
                      <motion.div
                        className="notifications-menu"
                        initial={{ opacity: 0, y: -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -12 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="notifications-menu-header">
                          <div>
                            <strong>{t('registrationAlerts')}</strong>
                            <span>{registrationNotifications.length} {t('recentUpdates')}</span>
                          </div>
                        </div>

                        <div className="notifications-menu-list">
                          {registrationNotifications.length > 0 ? (
                            registrationNotifications.map((item) => (
                              <div key={item.id} className="notifications-menu-item">
                                <div className="notifications-menu-icon">
                                  <Users size={16} />
                                </div>
                                <div className="notifications-menu-copy">
                                  <p>
                                    <strong>{item.attendeeName}</strong> {t('registeredFor')}{' '}
                                    <span>{item.eventTitle}</span>
                                  </p>
                                  <small>{item.timeLabel}</small>
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="notifications-empty-state">
                              {t('noRegistrationsYet')}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                
                <div className="header-date">
                  <Clock size={16} />
                  <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
              </div>
            </div>
          </ParallaxLayer>
        </header>
        
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="overview-tab">
            {/* Stats Cards */}
            <div className="stats-grid">
              <LiquidGlassCard className="stat-card">
                <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                  <Calendar size={24} />
                </div>
                <div className="stat-details">
                  <h3>{t('totalEvents')}</h3>
                  <div className="stat-value">{stats.totalEvents || 0}</div>
                  <div className="stat-change positive">
                    <TrendingUp size={14} />
                    <span>+12% {t('fromLastMonth')}</span>
                  </div>
                </div>
              </LiquidGlassCard>
              
              <LiquidGlassCard className="stat-card">
                <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #10b981, #3b82f6)' }}>
                  <Users size={24} />
                </div>
                <div className="stat-details">
                  <h3>{t('totalRegistrations')}</h3>
                  <div className="stat-value">{stats.totalRegistrations || 0}</div>
                  <div className="stat-change positive">
                    <TrendingUp size={14} />
                    <span>+8% {t('fromLastMonth')}</span>
                  </div>
                </div>
              </LiquidGlassCard>
              
              <LiquidGlassCard className="stat-card">
                <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #f59e0b, #ef4444)' }}>
                  <DollarSign size={24} />
                </div>
                <div className="stat-details">
                  <h3>{t('totalRevenue')}</h3>
                  <div className="stat-value">${(stats.totalRevenue || 0).toLocaleString()}</div>
                  <div className="stat-change positive">
                    <TrendingUp size={14} />
                    <span>+15% {t('fromLastMonth')}</span>
                  </div>
                </div>
              </LiquidGlassCard>
              
              <LiquidGlassCard className="stat-card">
                <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #ec4899, #8b5cf6)' }}>
                  <Eye size={24} />
                </div>
                <div className="stat-details">
                  <h3>{t('totalViews')}</h3>
                  <div className="stat-value">{(stats.views || 0).toLocaleString()}</div>
                  <div className="stat-change positive">
                    <TrendingUp size={14} />
                    <span>+23% {t('fromLastMonth')}</span>
                  </div>
                </div>
              </LiquidGlassCard>
            </div>
            
            {/* Charts Section */}
            <div className="charts-section">
              <LiquidGlassCard className="chart-card">
                <div className="chart-header">
                  <h3>{t('registrationTrends')}</h3>
                  <div className="chart-controls">
                    <select value={chartPeriod} onChange={(e) => setChartPeriod(e.target.value)}>
                      <option value="week">{t('last7Days')}</option>
                      <option value="month">{t('last30Days')}</option>
                      <option value="year">{t('last12Months')}</option>
                    </select>
                    <div className="chart-type-toggle">
                      <button 
                        className={`type-btn ${chartType === 'line' ? 'active' : ''}`}
                        onClick={() => setChartType('line')}
                      >
                        <LineChart size={16} />
                      </button>
                      <button 
                        className={`type-btn ${chartType === 'bar' ? 'active' : ''}`}
                        onClick={() => setChartType('bar')}
                      >
                        <BarChart3 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
                
                <div className="chart-container">
                  {chartType === 'line' ? (
                    <LineChartComponent data={getChartData()} />
                  ) : (
                    <BarChartComponent data={getChartData()} />
                  )}
                </div>
              </LiquidGlassCard>
              
              <LiquidGlassCard className="stats-card">
                <h3>{t('quickStats')}</h3>
                <div className="quick-stats">
                  <div className="quick-stat-item">
                    <div className="quick-stat-label">
                      <Zap size={16} />
                      <span>{t('liveEvents')}</span>
                    </div>
                    <div className="quick-stat-value">{stats.liveEvents || 0}</div>
                  </div>
                  <div className="quick-stat-item">
                    <div className="quick-stat-label">
                      <Clock size={16} />
                      <span>{t('drafts')}</span>
                    </div>
                    <div className="quick-stat-value">{stats.draftEvents || 0}</div>
                  </div>
                  <div className="quick-stat-item">
                    <div className="quick-stat-label">
                      <CheckCircle size={16} />
                      <span>{t('completed')}</span>
                    </div>
                    <div className="quick-stat-value">{stats.completedEvents || 0}</div>
                  </div>
                  <div className="quick-stat-item">
                    <div className="quick-stat-label">
                      <Star size={16} />
                      <span>{t('avgRating')}</span>
                    </div>
                    <div className="quick-stat-value">{stats.averageRating?.toFixed(1) || '4.5'}</div>
                  </div>
                </div>
              </LiquidGlassCard>
            </div>
            
            {/* Recent Events */}
            <LiquidGlassCard className="recent-events-card">
              <div className="card-header">
                <h3>{t('recentEvents')}</h3>
                <button className="view-all" onClick={() => setActiveTab('events')}>
                  {t('viewAllEvents')} <ChevronRight size={16} />
                </button>
              </div>
              
              <div className="recent-events-list">
                {events.slice(0, 5).map(event => (
                  <div key={event.id} className="recent-event-item">
                    <div className="recent-event-info">
                      <h4>{event.title}</h4>
                      <div className="recent-event-meta">
                        <span><Calendar size={14} /> {new Date(event.date).toLocaleDateString()}</span>
                        <span><Users size={14} /> {event.registrations || 0} {t('attendees')}</span>
                      </div>
                    </div>
                    <div className="recent-event-status">
                      <span className={`status-badge ${event.status}`}>{event.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </LiquidGlassCard>
          </div>
        )}
        
        {/* Events Tab */}
        {activeTab === 'events' && (
          <div className="events-tab">
            {/* Filters Bar */}
            <LiquidGlassCard className="filters-bar">
              <div className="search-wrapper">
                <Search size={18} className="search-icon" />
                <input 
                  type="text"
                  placeholder={t('searchEvents')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              
              <div className="filters-wrapper">
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  <option value="all">{t('allStatus')}</option>
                  <option value={EventStatus.DRAFT}>{t('draft')}</option>
                  <option value={EventStatus.PUBLISHED}>{t('published')}</option>
                  <option value={EventStatus.LIVE}>{t('live')}</option>
                  <option value={EventStatus.COMPLETED}>{t('completed')}</option>
                  <option value={EventStatus.CANCELLED}>{t('cancelled')}</option>
                </select>
                
                <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                  <option value="all">{t('allCategories')}</option>
                  {Object.values(EventCategory).map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  <option value="date">{t('sortByDate')}</option>
                  <option value="registrations">{t('sortByRegistrations')}</option>
                  <option value="revenue">{t('sortByRevenue')}</option>
                  <option value="title">{t('sortByTitle')}</option>
                </select>
                
                <div className="view-toggle">
                  <button 
                    className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                    onClick={() => setViewMode('grid')}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
                      <rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" />
                    </svg>
                  </button>
                  <button 
                    className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                    onClick={() => setViewMode('list')}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" />
                      <line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" />
                      <line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" />
                    </svg>
                  </button>
                </div>
              </div>
            </LiquidGlassCard>
            
            {/* Events Grid/List */}
            {isLoading ? (
              <div className="loading-state">
                <div className="spinner"></div>
                <p>{t('loadingEvents')}</p>
              </div>
            ) : filteredEvents.length === 0 ? (
              <div className="empty-state">
                <Calendar size={48} className="empty-icon" />
                <h3>{t('noEventsFoundHost')}</h3>
                <p>{t('createFirstEvent')}</p>
                <button className="create-btn" onClick={() => setShowCreateModal(true)}>
                  <PlusCircle size={20} />
                  {t('createEvent')}
                </button>
              </div>
            ) : (
              <div className={`events-${viewMode}`}>
                {filteredEvents.map(event => (
                  <motion.div
                    key={event.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    {viewMode === 'grid' ? (
                      
                      <LiquidGlassCard className="event-grid-card">
                        <div className="event-card-header">
                          <div className="event-card-badges">
                            <span className={`event-status ${event.status}`}>{event.status}</span>
                            <span className="event-category">{event.category}</span>
                          </div>
                          <div className="event-card-actions">
                            <button className="action-icon" onClick={() => handleDuplicateEvent(event)}>
                              <Copy size={16} />
                            </button>
                            <button className="action-icon" onClick={() => {
                              setSelectedEvent(event);
                              setShowEventModal(true);
                            }}>
                              <Edit size={16} />
                            </button>
                            <button className="action-icon" onClick={() => handleDeleteEvent(event.id)}>
                              <trash2 size={16} />
                            </button>
                          </div>
                        </div>
                        
                        <div className="event-card-image" style={{ backgroundImage: `url(${event.image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'})` }}>
                          <div className="event-card-overlay"></div>
                        </div>
                        
                        <div className="event-card-content">
                          <h3 className="event-title">{event.title}</h3>
                          <p className="event-description">{event.description?.substring(0, 100)}...</p>
                          
                          <div className="event-meta">
                            <div className="meta-item">
                              <Calendar size={14} />
                              <span>{new Date(event.date).toLocaleDateString()}</span>
                            </div>
                            <div className="meta-item">
                              <MapPin size={14} />
                              <span>{event.location}</span>
                            </div>
                          </div>
                          
                          <div className="event-stats">
                            <div className="stat">
                              <Users size={14} />
                              <span>{event.registrations || 0} {t('registeredLower')}</span>
                            </div>
                            <div className="stat">
                              <Eye size={14} />
                              <span>{event.views || 0} {t('viewsLower')}</span>
                            </div>
                            {event.revenue > 0 && (
                              <div className="stat">
                                <DollarSign size={14} />
                                <span>${event.revenue}</span>
                              </div>
                            )}
                          </div>
                          
                          {event.tags && (
                            <div className="event-tags">
                              {event.tags.slice(0, 3).map(tag => (
                                <span key={tag} className="tag">{tag}</span>
                              ))}
                            </div>
                          )}
                        </div>
                        
                        <div className="event-card-footer">
                          <button className="view-details" onClick={() => {
            setSelectedEvent(event);
            setShowStatsModal(true);
          }}>
                            {t('viewDetails')}
                          </button>
                          
                          <button className="manage-attendees" onClick={() => {
                            setSelectedEvent(event);
                            setShowRegistrationModal(true);
                          }}>
                            <Users size={16} />
                            {t('manage')}
                          </button>
                          <button 
          className="start-community-btn" 
          onClick={() => navigate(`/community/${event.id}`)}
        >
          <Users size={16} />
          {t('startCommunity')}
        </button>
                        </div>
                      </LiquidGlassCard>
                    ) : (
                      <LiquidGlassCard className="event-list-card">
                        <div className="list-card-content">
                          <div className="list-card-image" style={{ backgroundImage: `url(${event.image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'})` }}></div>
                          
                          <div className="list-card-info">
                            <div className="list-card-header">
                              <div>
                                <h3>{event.title}</h3>
                                <div className="list-badges">
                                  <span className={`event-status ${event.status}`}>{event.status}</span>
                                  <span className="event-category">{event.category}</span>
                                </div>
                              </div>
                              <div className="list-stats">
                                <div><Users size={14} /> {event.registrations || 0}</div>
                                <div><Eye size={14} /> {event.views || 0}</div>
                                {event.revenue > 0 && <div><DollarSign size={14} /> ${event.revenue}</div>}
                              </div>
                            </div>
                            
                            <p>{event.description?.substring(0, 150)}...</p>
                            
                            <div className="list-meta">
                              <span><Calendar size={14} /> {new Date(event.date).toLocaleDateString()}</span>
                              <span><MapPin size={14} /> {event.location}</span>
                              <span><Clock size={14} /> {event.time}</span>
                            </div>
                          </div>
                          
                          <div className="list-card-actions">
                            <button className="action-btn" onClick={() => {
                              setSelectedEvent(event);
                              setShowEventModal(true);
                            }}>
                              <Edit size={16} />
                            </button>
                            <button className="action-btn" onClick={() => handleDuplicateEvent(event)}>
                              <Copy size={16} />
                            </button>
                            <button className="action-btn" onClick={() => handleDeleteEvent(event.id)}>
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </LiquidGlassCard>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}
        
        {/* Registrations Tab */}
        {activeTab === 'registrations' && (
          <div className="registrations-tab">
            <LiquidGlassCard className="registrations-card">
              <div className="registrations-header">
                <h3>{t('attendeeRegistrations')}</h3>
                <div className="registrations-actions">
                  <button 
                    className="action-btn"
                    onClick={selectAllRegistrations}
                  >
                    {selectedRegistrations.length === registrations.length ? t('deselectAll') : t('selectAll')}
                  </button>
                  <button 
                    className="action-btn primary"
                    onClick={() => setShowMessageModal(true)}
                    disabled={selectedRegistrations.length === 0}
                  >
                    <MessageSquare size={16} />
                    {t('messageSelected')} ({selectedRegistrations.length})
                  </button>
                  <button className="action-btn">
                    <Download size={16} />
                    {t('export')}
                  </button>
                </div>
              </div>
              
              <div className="registrations-table">
                <table>
                  <thead>
                    <tr>
                      <th style={{ width: '40px' }}>
                        <input 
                          type="checkbox"
                          checked={selectedRegistrations.length === registrations.length}
                          onChange={selectAllRegistrations}
                        />
                      </th>
                      <th>{t('attendeeColumn')}</th>
                      <th>{t('eventColumn')}</th>
                      <th>{t('registrationDate')}</th>
                      <th>{t('ticketType')}</th>
                      <th>{t('amount')}</th>
                      <th>{t('status')}</th>
                      <th>{t('checkIn')}</th>
                      <th>{t('actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {registrations.map(reg => (
                      <tr key={reg.id}>
                        <td>
                          <input 
                            type="checkbox"
                            checked={selectedRegistrations.includes(reg.id)}
                            onChange={() => toggleRegistrationSelection(reg.id)}
                          />
                        </td>
                        <td>
                          <div className="attendee-info">
                            <img src={reg.avatar || 'https://images.unsplash.com/photo-1494790108777-466fd6c79e49?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80'} alt={reg.name} />
                            <div>
                              <strong>{reg.name}</strong>
                              <span>{reg.email}</span>
                            </div>
                          </div>
                        </td>
                        <td>{reg.eventTitle}</td>
                        <td>{new Date(reg.registeredAt).toLocaleDateString()}</td>
                        <td>
                          <span className={`ticket-type ${reg.ticketType?.toLowerCase()}`}>
                            {reg.ticketType || t('free')}
                          </span>
                        </td>
                        <td>${reg.amount || 0}</td>
                        <td>
                          <span className={`registration-status ${reg.status || 'confirmed'}`}>
                            {reg.status || t('confirmed')}
                          </span>
                        </td>
                        <td>
                          {reg.checkedIn ? (
                            <span className="checked-in">
                              <CheckCircle size={16} />
                              {t('checkedIn')}
                            </span>
                          ) : (
                            <button 
                              className="check-in-btn"
                              onClick={() => handleCheckIn(reg.id)}
                            >
                              {t('checkInBtn')}
                            </button>
                          )}
                        </td>
                        <td>
                          <button className="table-action">
                            <MoreVertical size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </LiquidGlassCard>
          </div>
        )}
        
        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="analytics-tab">
            <div className="analytics-grid">
              <LiquidGlassCard className="analytics-card large">
                <h3>{t('performanceOverview')}</h3>
                <div className="analytics-chart"></div>
              </LiquidGlassCard>
              
              <LiquidGlassCard className="analytics-card">
                <h3>{t('topEventsHost')}</h3>
                <div className="top-events-list">
                  {events.sort((a, b) => (b.registrations || 0) - (a.registrations || 0)).slice(0, 5).map(event => (
                    <div key={event.id} className="top-event-item">
                      <div className="top-event-info">
                        <h4>{event.title}</h4>
                        <span>{event.registrations || 0} {t('registrationsTab')}</span>
                      </div>
                      <div className="top-event-progress">
                        <div className="progress-bar" style={{ width: `${((event.registrations || 0) / (event.maxParticipants || 100)) * 100}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </LiquidGlassCard>
              
              <LiquidGlassCard className="analytics-card">
                <h3>{t('categoryDistribution')}</h3>
                <div className="category-distribution">
                  {Object.values(EventCategory).map(cat => {
                    const count = events.filter(e => e.category === cat).length;
                    const percentage = (count / events.length) * 100;
                    return count > 0 && (
                      <div key={cat} className="category-item">
                        <span>{cat}</span>
                        <div className="category-bar">
                          <div className="category-fill" style={{ width: `${percentage}%` }}></div>
                        </div>
                        <span className="category-count">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </LiquidGlassCard>
              
              <LiquidGlassCard className="analytics-card">
                <h3>{t('revenueTrends')}</h3>
                <div className="revenue-stats">
                  <div className="revenue-total">
                    <span>{t('totalRevenue')}</span>
                    <strong>${(stats.totalRevenue || 0).toLocaleString()}</strong>
                  </div>
                  <div className="revenue-growth">
                    <span>{t('growth')}</span>
                    <strong className="positive">+15.3%</strong>
                  </div>
                  <div className="revenue-average">
                    <span>{t('avgPerEvent')}</span>
                    <strong>${((stats.totalRevenue || 0) / (events.length || 1)).toFixed(2)}</strong>
                  </div>
                </div>
              </LiquidGlassCard>
            </div>
          </div>
        )}
        
        {/* Messages Tab */}
        {activeTab === 'messages' && (
          <div className="messages-tab">
            {communitySummaries.length === 0 ? (
              <LiquidGlassCard className="message-thread community-launchpad">
                <div className="message-header community-launchpad-header">
                  <div>
                    <p className="section-kicker">{t('communityHubHost')}</p>
                    <h4>{t('noEventCommunities')}</h4>
                    <span>{t('noEventCommunitiesDesc')}</span>
                  </div>
                </div>

                <div className="community-empty-state">
                  <Users size={36} />
                  <p>
                    {t('eachEventCommunityDesc')}
                  </p>
                  <button
                    type="button"
                    className="open-community-btn"
                    onClick={() => setShowCreateModal(true)}
                  >
                    <PlusCircle size={16} />
                    {t('createFirstEventBtn')}
                  </button>
                </div>
              </LiquidGlassCard>
            ) : (
              <div className="messages-container">
                <LiquidGlassCard className="conversations-list">
                  <div className="community-selector-header">
                    <div>
                      <h3>{t('eventCommunities')}</h3>
                      <p className="community-list-caption">
                        {t('clickEventBelowDesc')}
                      </p>
                    </div>
                    <span className="community-selector-count">{communitySummaries.length}</span>
                  </div>

                  {communitySummaries.map((community) => (
                    <button
                      key={community.id}
                      type="button"
                      className="conversation-item community-option"
                      onClick={() => navigate(`/community/${community.id}`)}
                    >
                      <img src={community.image} alt={community.title} />
                      <div className="conversation-info">
                        <h4>{community.title}</h4>
                        <p>{community.previewText}</p>
                        <span className="time">{community.lastActivityLabel}</span>
                      </div>
                      <div className="community-option-meta">
                        <span>{community.messageCount} {t('msgs')}</span>
                        <span>{community.memberCount} {t('members')}</span>
                      </div>
                    </button>
                  ))}
                </LiquidGlassCard>

                <LiquidGlassCard className="message-thread community-launchpad">
                  <div className="message-header community-launchpad-header">
                    <div>
                      <p className="section-kicker">{t('communityHubHost')}</p>
                      <h4></h4>
                      <span>
                        {t('everyEventCommunityDesc')}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="open-community-btn secondary"
                      onClick={() => navigate(`/community/${communitySummaries[0].id}`)}
                    >
                      <ExternalLink size={16} />
                      {t('openLatestCommunity')}
                    </button>
                  </div>

                  <div className="community-overview-grid">
                    <div className="community-overview-stat">
                      <span>{t('totalCommunities')}</span>
                      <strong>{communitySummaries.length}</strong>
                      <small>{t('onePerEvent')}</small>
                    </div>
                    <div className="community-overview-stat">
                      <span>{t('totalMembersHost')}</span>
                      <strong>{totalCommunityMembers}</strong>
                      <small>{t('registeredAttendeesDesc')}</small>
                    </div>
                    <div className="community-overview-stat">
                      <span>{t('mostActive')}</span>
                      <strong>{mostActiveCommunity?.messageCount || 0} {t('msgs')}</strong>
                      <small>{mostActiveCommunity?.title || t('noActivityYet')}</small>
                    </div>
                  </div>

                  <div className="messages-list community-highlights-list">
                    <div className="community-overview-stat">
                      <span>{t('communityMessages')}</span>
                      <strong>{totalCommunityMessages}</strong>
                      <small>{t('totalNonSystemMessages')}</small>
                    </div>

                    {communitySummaries.slice(0, 2).map((community) => (
                      <button
                        key={community.id}
                        type="button"
                        className="community-highlight-card"
                        onClick={() => navigate(`/community/${community.id}`)}
                      >
                        <div className="community-highlight-top">
                          <strong>{community.title}</strong>
                          <ExternalLink size={16} />
                        </div>

                        <div className="community-event-meta">
                          <span>
                            <Calendar size={14} />
                            {community.dateLabel}
                          </span>
                          <span>
                            <MapPin size={14} />
                            {community.location}
                          </span>
                        </div>

                        <p>{community.previewText}</p>

                        <div className="community-highlight-footer">
                          <span>
                            <MessageSquare size={14} />
                            {community.messageCount} {t('msgs')}
                          </span>
                          <span>
                            <Users size={14} />
                            {community.memberCount} {t('members')}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </LiquidGlassCard>
              </div>
            )}
          </div>
        )}
        
        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="settings-tab">
            <LiquidGlassCard className="settings-card">
              <h3>{t('hostProfile')}</h3>
              <div className="settings-form">
                <div className="form-group">
                  <label>{t('displayName')}</label>
                  <input type="text" defaultValue={user?.name || t('eventHost')} />
                </div>
                
                <div className="form-group">
                  <label>{t('emailAddress')}</label>
                  <input type="email" defaultValue={user?.email || t('hostEmail')} />
                </div>
                
                <div className="form-group">
                  <label>{t('bio')}</label>
                  <textarea rows="3" placeholder={t('tellAboutYourself')}></textarea>
                </div>
                
                <div className="form-group">
                  <label>{t('organization')}</label>
                  <input type="text" placeholder={t('organizationName')} />
                </div>
                
                <div className="form-group">
                  <label>{t('socialLinks')}</label>
                  <div className="social-inputs">
                    <input type="url" placeholder={t('twitterUrl')} />
                    <input type="url" placeholder={t('linkedinUrl')} />
                    <input type="url" placeholder={t('githubUrl')} />
                  </div>
                </div>
                
                <button className="save-settings">{t('saveChanges')}</button>
              </div>
            </LiquidGlassCard>
            
            <LiquidGlassCard className="settings-card">
              <h3>{t('notificationPreferences')}</h3>
              <div className="settings-form">
                <div className="checkbox-group">
                  <label>
                    <input type="checkbox" defaultChecked />
                    {t('newRegistrationAlerts')}
                  </label>
                  <label>
                    <input type="checkbox" defaultChecked />
                    {t('dailySummaryEmails')}
                  </label>
                  <label>
                    <input type="checkbox" defaultChecked />
                    {t('eventReminders')}
                  </label>
                  <label>
                    <input type="checkbox" />
                    {t('marketingUpdates')}
                  </label>
                </div>
              </div>
            </LiquidGlassCard>
            
            <LiquidGlassCard className="settings-card">
              <h3>{t('paymentSettings')}</h3>
              <div className="settings-form">
                <div className="form-group">
                  <label>{t('stripeAccount')}</label>
                  <input type="text" placeholder="acct_..." />
                </div>
                
                <div className="form-group">
                  <label>{t('defaultCurrency')}</label>
                  <select>
                    <option>USD ($)</option>
                    <option>EUR (€)</option>
                    <option>GBP (£)</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>{t('payoutMethod')}</label>
                  <select>
                    <option>{t('bankTransfer')}</option>
                    <option>{t('paypal')}</option>
                    <option>{t('stripe')}</option>
                  </select>
                </div>
              </div>
            </LiquidGlassCard>
          </div>
        )}
      </main>
      
      {/* Create Event Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <CreateEventModal 
            onClose={() => setShowCreateModal(false)}
            onCreate={handleCreateEvent}
          />
        )}
      </AnimatePresence>
      
      {/* Edit Event Modal */}
      <AnimatePresence>
        {showEventModal && selectedEvent && (
          <EditEventModal 
            event={selectedEvent}
            onClose={() => {
              setShowEventModal(false);
              setSelectedEvent(null);
            }}
            onUpdate={handleUpdateEvent}
          />
        )}
      </AnimatePresence>
      
      {/* Export Modal */}
      <AnimatePresence>
        {showExportModal && (
          <ExportModal 
            onClose={() => setShowExportModal(false)}
            onExport={handleExportData}
          />
        )}
      </AnimatePresence>
      
      {/* Message Modal */}
      <AnimatePresence>
        {showMessageModal && (
          <MessageModal 
            recipientCount={selectedRegistrations.length}
            onClose={() => setShowMessageModal(false)}
            onSend={handleBulkMessage}
          />
        )}
      </AnimatePresence>
      
      {/* Registrations Modal */}
      <AnimatePresence>
        {showRegistrationModal && selectedEvent && (
          <RegistrationsModal 
            event={selectedEvent}
            registrations={registrations.filter(r => r.eventId === selectedEvent.id)}
            onClose={() => {
              setShowRegistrationModal(false);
              setSelectedEvent(null);
            }}
            onCheckIn={handleCheckIn}
          />
        )}
      </AnimatePresence>
      
      {/* Add CSS (Keep your existing <style jsx> block here exactly as it is, no changes needed) */}
     
      <style jsx>{`
        .host-dashboard-container {
          position: relative;
          min-height: 100vh;
          background: var(--bg-primary);
          color: var(--text-primary);
          display: flex;
          overflow: hidden;
        }
        
        /* Animated Background */
        .host-animated-background {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          z-index: 0;
          overflow: hidden;
        }

        .host-background-video {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          z-index: 0;
        }
        
      
        
      
        
        /* Liquid Glass Card */
        .host-liquid-glass-card {
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(var(--glass-blur, 10px));
          -webkit-backdrop-filter: blur(var(--glass-blur, 10px));
          border-radius: 16px;
          border: 1px solid rgba(255, 255, 255, 0.2);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
          position: relative;
          overflow: hidden;
        }
        
        .host-liquid-glass-card.hover-effect {
          transition: all 0.3s ease;
        }
        
        .host-liquid-glass-card.hover-effect:hover {
          transform: translateY(-5px);
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.2);
        }
        
        .host-liquid-glass-inner {
          position: relative;
          z-index: 1;
        }
        
        .host-liquid-reflections {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          overflow: hidden;
          pointer-events: none;
        }
        
        .host-reflection {
          position: absolute;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
          transform: skewX(-20deg);
        }
        
        .host-reflection.reflection-1 {
          top: 0;
          left: -100%;
          width: 50%;
          height: 100%;
          animation: hostSlideReflection 3s infinite;
        }
        
        .host-reflection.reflection-2 {
          top: 0;
          left: -100%;
          width: 30%;
          height: 100%;
          animation: hostSlideReflection 3s infinite 1s;
        }
        
        .host-reflection.reflection-3 {
          top: 0;
          left: -100%;
          width: 20%;
          height: 100%;
          animation: hostSlideReflection 3s infinite 2s;
        }
        
        @keyframes hostSlideReflection {
          0% { left: -100%; }
          100% { left: 200%; }
        }
        
        /* Notification Toast */
        .notification-toast {
          position: fixed;
          top: 20px;
          right: 20px;
          z-index: 10000;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem 1.5rem;
          background: rgba(15, 23, 42, 0.9);
          backdrop-filter: blur(10px);
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        }
        
        .notification-toast.success {
          border-left: 4px solid #10b981;
        }
        
        .notification-toast.error {
          border-left: 4px solid #ef4444;
        }
        
        .notification-toast.info {
          border-left: 4px solid #3b82f6;
        }
        
        /* Sidebar */
        .host-sidebar {
          position: relative;
          z-index: 10;
          width: 280px;
          background: rgba(2, 2, 2, 0.5);
          backdrop-filter: blur(20px);
          border-right: 1px solid rgba(255, 255, 255, 0.1);
          display: flex;
          flex-direction: column;
          transition: width 0.3s ease;
        }
        
        .host-sidebar.collapsed {
          width: 80px;
        }
        
        .sidebar-header {
          padding: 1.5rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid rgba(2, 2, 2, 0.5);
        }
        
        .sidebar-brand {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        
        .brand-icon {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          background: rgba(255, 255, 255, 0.08);
        }

        .brand-logo-image {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
        }
        
        .sidebar-brand h2 {
          font-size: 1.25rem;
          font-weight: 700;
        }
        
        .brand-highlight {
          color: #8b5cf6;
        }
        
        .sidebar-toggle {
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(2, 2, 2, 0.5);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 8px;
          color: var(--text-secondary);
          cursor: pointer;
          transition: all 0.3s;
        }
        
        .sidebar-toggle:hover {
          background: rgba(255, 255, 255, 0.15);
          color: var(--text-primary);
        }
        
        .sidebar-user {
          padding: 1.5rem;
          display: flex;
          align-items: center;
          gap: 1rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        .sidebar-user img {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          object-fit: cover;
        }
        
        .user-info h4 {
          font-size: 0.95rem;
          margin-bottom: 0.25rem;
        }
        
        .user-info p {
          font-size: 0.8rem;
          color: var(--text-tertiary);
        }
        
       .sidebar-nav {
  flex: 1;
  padding: 1.5rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  
  /* 1. The PNG (Top layer) | 2. The Color (Bottom layer) */
  background: url('idk.png') no-repeat center;
              
  /* Use 'cover' if you want it to fill the whole sidebar */
}
        
        .nav-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 0.75rem 1rem;
          background: transparent;
          border: none;
          border-radius: 12px;
          color: rgb(255,255,255);
          font-size: 0.95rem;
          cursor: pointer;
          transition: all 0.3s;
          position: relative;
        }
        
        .nav-item:hover {
          background: rgba(2, 2, 2, 0.5);
          color: var(--text-primary);
        }
        
        .nav-item.active {
          background: rgba(99, 102, 241, 0.2);
          color: #a5b4fc;
          border: 1px solid rgba(99, 102, 241, 0.3);
        }
        
        .nav-item.logout {
          margin-top: auto;
          color: #ef4444;
        }
        
        .nav-item.logout:hover {
          background: rgba(239, 68, 68, 0.1);
        }
        
        .nav-badge {
          margin-left: auto;
          padding: 0.25rem 0.5rem;
          background: rgba(99, 102, 241, 0.2);
          border-radius: 100px;
          font-size: 0.7rem;
          color: #a5b4fc;
        }
        
        .nav-divider {
          height: 1px;
          background: rgba(255, 255, 255, 0.1);
          margin: 1rem 0;
        }
        
        /* Main Content */
        .host-main-content {
          flex: 1;
          position: relative;
          z-index: 10;
          overflow-y: auto;
          padding: 2rem;
          transition: margin-left 0.3s ease;
        }
        
        .host-main-content.expanded {
          margin-left: -200px;
        }
        
        /* Header */
        .host-header {
          margin-bottom: 2rem;
        }
        
        .header-content {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        
        .page-title {
          font-size: 2rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
        }
        
        .page-subtitle {
          color: var(--text-secondary);
          font-size: 0.95rem;
        }
        
        .header-right {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .notifications-dropdown {
          position: relative;
        }
        
        .header-action {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1.25rem;
          background: rgba(99, 102, 241, 0.2);
          border: 1px solid rgba(99, 102, 241, 0.3);
          border-radius: 10px;
          color: var(--text-primary);
          font-size: 0.9rem;
          cursor: pointer;
          transition: all 0.3s;
        }
        
        .header-action:hover {
          background: rgba(99, 102, 241, 0.3);
        }

        .header-action.ai-chat-action {
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          border: none;
        }

        .header-action.ai-chat-action:hover {
          background: linear-gradient(135deg, #5b5ff6 0%, #7c3aed 100%);
          transform: translateY(-1px);
        }
        
        .header-action.icon {
          padding: 0.5rem;
          background: rgba(255, 255, 255, 0.1);
          border-color: rgba(255, 255, 255, 0.2);
          position: relative;
        }

        .chatbot-button-glow {
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: radial-gradient(circle, rgba(255, 255, 255, 0.3) 0%, transparent 70%);
          opacity: 0;
          animation: chatbotGlow 3s infinite;
          pointer-events: none;
        }

        @keyframes chatbotGlow {
          0%, 100% { opacity: 0; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.2); }
        }
        
        .action-badge {
          position: absolute;
          top: -5px;
          right: -5px;
          width: 18px;
          height: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #ef4444;
          border-radius: 50%;
          font-size: 0.7rem;
          font-weight: 600;
        }

        .notifications-menu {
          position: absolute;
          top: calc(100% + 0.75rem);
          right: 0;
          width: min(360px, 85vw);
          max-height: 420px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          background: rgba(15, 23, 42, 0.96);
          border: 1px solid rgba(148, 163, 184, 0.24);
          border-radius: 18px;
          box-shadow: 0 20px 45px rgba(15, 23, 42, 0.35);
          backdrop-filter: blur(20px);
          z-index: 40;
        }

        .notifications-menu-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1rem 1rem 0.85rem;
          border-bottom: 1px solid rgba(148, 163, 184, 0.16);
        }

        .notifications-menu-header strong {
          display: block;
          color: #f8fafc;
          font-size: 0.95rem;
          margin-bottom: 0.2rem;
        }

        .notifications-menu-header span {
          color: rgba(226, 232, 240, 0.72);
          font-size: 0.8rem;
        }

        .notifications-menu-list {
          display: flex;
          flex-direction: column;
          overflow-y: auto;
          padding: 0.35rem;
        }

        .notifications-menu-item {
          display: flex;
          align-items: flex-start;
          gap: 0.9rem;
          padding: 0.85rem;
          border-radius: 14px;
          transition: background 0.2s ease;
        }

        .notifications-menu-item:hover {
          background: rgba(99, 102, 241, 0.12);
        }

        .notifications-menu-icon {
          width: 34px;
          height: 34px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 10px;
          background: rgba(99, 102, 241, 0.18);
          color: #c4b5fd;
          flex-shrink: 0;
        }

        .notifications-menu-copy p {
          margin: 0 0 0.3rem;
          color: #e2e8f0;
          font-size: 0.92rem;
          line-height: 1.45;
        }

        .notifications-menu-copy strong {
          color: #ffffff;
        }

        .notifications-menu-copy span {
          color: #cbd5e1;
        }

        .notifications-menu-copy small {
          color: rgba(148, 163, 184, 0.9);
          font-size: 0.78rem;
        }

        .notifications-empty-state {
          padding: 1rem;
          text-align: center;
          color: rgba(226, 232, 240, 0.72);
          font-size: 0.9rem;
        }
        
        .header-date {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
          color: var(--text-secondary);
          font-size: 0.9rem;
        }
        
        /* Stats Grid */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.5rem;
          margin-bottom: 2rem;
        }
        
        .stat-card {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1.5rem;
          background:rgba(2,2,2,0.5);

        }
        
        .stat-icon {
          width: 60px;
          height: 60px;
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
        }
        
        .stat-details h3 {
          font-size: 0.9rem;
          color: var(--text-secondary);
          margin-bottom: 0.5rem;
        }
        
        .stat-value {
          font-size: 2rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
        }
        
        .stat-change {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.8rem;
        }
        
        .stat-change.positive {
          color: #10b981;
        }
        
        .stat-change.negative {
          color: #ef4444;
        }
        
        /* Charts Section */
        .charts-section {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 1.5rem;
          margin-bottom: 2rem;
        }
        
        .chart-card {
          padding: 1.5rem;
          background:rgba(2,2,2,0.5);
        }
        
        .chart-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1.5rem;
        }
        
        .chart-header h3 {
          font-size: 1.1rem;
        }
        
        .chart-controls {
          display: flex;
          gap: 0.75rem;
        }
        
        .chart-controls select {
          padding: 0.5rem 1rem;
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 8px;
          color: var(--text-primary);
          font-size: 0.85rem;
        }
        
        .chart-type-toggle {
          display: flex;
          gap: 0.25rem;
          padding: 0.25rem;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 8px;
        }
        
        .type-btn {
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: transparent;
          border: none;
          border-radius: 6px;
          color: var(--text-secondary);
          cursor: pointer;
          transition: all 0.3s;
        }
        
        .type-btn:hover {
          color: var(--text-primary);
        }
        
        .type-btn.active {
          background: rgba(255, 255, 255, 0.15);
          color: var(--text-primary);
        }
        
        .chart-container {
          height: 300px;
        }
        
        /* Quick Stats */
        .stats-card {
          padding: 1.5rem;
          background:rgba(2,2,2,0.5);
        }
        
        .stats-card h3 {
          font-size: 1.1rem;
          margin-bottom: 1.5rem;
        }
        
        .quick-stats {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        
        .quick-stat-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.75rem;
          background: rgba(2, 2, 2, 0.5);
          border-radius: 10px;
        }
        
        .quick-stat-label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: var(--text-secondary);
          font-size: 0.9rem;
        }
        
        .quick-stat-value {
          font-weight: 600;
        }
        
        /* Recent Events */
        .recent-events-card {
          padding: 1.5rem;
          background:rgba(2,2,2,0.5);
        }
        
        .card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1.5rem;
        }
        
        .card-header h3 {
          font-size: 1.1rem;
        }
        
        .view-all {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          background: transparent;
          border: none;
          color: #a5b4fc;
          font-size: 0.9rem;
          cursor: pointer;
          transition: all 0.3s;
        }
        
        .view-all:hover {
          gap: 0.5rem;
        }
        
        .recent-events-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        
        .recent-event-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1rem;
          background: rgba(2, 2, 2, 0.5);
          border-radius: 12px;
        }
        
        .recent-event-info h4 {
          font-size: 1rem;
          margin-bottom: 0.5rem;
        }
        
        .recent-event-meta {
          display: flex;
          gap: 1rem;
          color: var(--text-secondary);
          font-size: 0.85rem;
        }
        
        .recent-event-meta span {
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }
        
        .status-badge {
          padding: 0.25rem 0.75rem;
          border-radius: 100px;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
        }
        
        .status-badge.draft {
          background: rgba(156, 163, 175, 0.2);
          color: #d1d5db;
          border: 1px solid rgba(156, 163, 175, 0.4);
        }
        
        .status-badge.published {
          background: rgba(59, 130, 246, 0.2);
          color: #bfdbfe;
          border: 1px solid rgba(59, 130, 246, 0.4);
        }
        
        .status-badge.live {
          background: rgba(239, 68, 68, 0.2);
          color: #fecaca;
          border: 1px solid rgba(239, 68, 68, 0.4);
        }
        
        .status-badge.completed {
          background: rgba(16, 185, 129, 0.2);
          color: #a7f3d0;
          border: 1px solid rgba(16, 185, 129, 0.4);
        }
        
        .status-badge.cancelled {
          background: rgba(107, 114, 128, 0.2);
          color: #9ca3af;
          border: 1px solid rgba(107, 114, 128, 0.4);
        }
        
        /* Filters Bar */
        .filters-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1rem 1.5rem;
          margin-bottom: 2rem;
          background:rgba(2,2,2,0.5);
        }
        
        .search-wrapper {
          position: relative;
          flex: 1;
          max-width: 300px;
        }
        
        .search-icon {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-tertiary);
        }
        
        .search-wrapper input {
          width: 100%;
          padding: 0.75rem 1rem 0.75rem 2.5rem;
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 10px;
          color: var(--text-primary);
          font-size: 0.9rem;
        }
        
        .search-wrapper input:focus {
          outline: none;
          border-color: rgba(99, 102, 241, 0.5);
        }
        
        .filters-wrapper {
          display: flex;
          gap: 0.75rem; 
        }
        
        .filters-wrapper select {
          padding: 0.75rem 2rem 0.75rem 1rem;
          background: rgba(2, 2, 2, 0.5);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 10px;
          color: var(--text-primary);
          font-size: 0.9rem;
          cursor: pointer;
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 8px center;
        }
        
        .view-toggle {
          display: flex;
          gap: 0.25rem;
          padding: 0.25rem;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        
        .view-btn {
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: transparent;
          border: none;
          border-radius: 8px;
          color: var(--text-secondary);
          cursor: pointer;
          transition: all 0.3s;
        }
        
        .view-btn:hover {
          color: var(--text-primary);
        }
        
        .view-btn.active {
          background: rgba(255, 255, 255, 0.15);
          color: var(--text-primary);
        }
        
        /* Loading State */
        .loading-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 4rem;
          color: var(--text-secondary);
        }
        
        .spinner {
          width: 40px;
          height: 40px;
          border: 3px solid rgba(255, 255, 255, 0.1);
          border-top-color: #6366f1;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 1rem;
        }
        
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        
        /* Empty State */
        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 4rem;
          text-align: center;
        }
        
        .empty-icon {
          color: var(--text-tertiary);
          margin-bottom: 1rem;
          opacity: 0.5;
        }
        
        .empty-state h3 {
          font-size: 1.25rem;
          margin-bottom: 0.5rem;
        }
        
        .empty-state p {
          color: var(--text-tertiary);
          margin-bottom: 2rem;
        }
        
        .create-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 2rem;
          background: rgba(2,2,2,0.5);
          border: none;
          border-radius: 12px;
          color: white;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
        }
        
        .create-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 30px rgba(99, 102, 241, 0.4);
        }
        
        /* Events Grid */
        .events-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 1.5rem;
        }
        
        .event-grid-card {
          height: 100%;
          display: flex;
          flex-direction: column;
        }
        
        .event-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1rem 1rem 0.5rem;
        }
        
        .event-card-badges {
          display: flex;
          gap: 0.5rem;
        }
        
        .event-status {
          padding: 0.25rem 0.75rem;
          border-radius: 100px;
          font-size: 0.7rem;
          font-weight: 600;
          text-transform: uppercase;
        }
        
        .event-status.draft {
          background: rgba(156, 163, 175, 0.2);
          color: #d1d5db;
          border: 1px solid rgba(156, 163, 175, 0.4);
        }
        
        .event-status.published {
          background: rgba(59, 130, 246, 0.2);
          color: #bfdbfe;
          border: 1px solid rgba(59, 130, 246, 0.4);
        }
        
        .event-status.live {
          background: rgba(239, 68, 68, 0.2);
          color: #fecaca;
          border: 1px solid rgba(239, 68, 68, 0.4);
        }
        
        .event-category {
          padding: 0.25rem 0.75rem;
          background: rgba(99, 102, 241, 0.2);
          color: #c7d2fe;
          border: 1px solid rgba(99, 102, 241, 0.4);
          border-radius: 100px;
          font-size: 0.7rem;
          font-weight: 600;
        }
        
        .event-card-actions {
          display: flex;
          gap: 0.25rem;
        }
        
        .action-icon {
          width: 28px;
          height: 28px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: transparent;
          border: none;
          border-radius: 6px;
          color: var(--text-secondary);
          cursor: pointer;
          transition: all 0.3s;
        }
        
        .action-icon:hover {
          background: rgba(255, 255, 255, 0.1);
          color: var(--text-primary);
        }
        
        .event-card-image {
          height: 160px;
          background-size: cover;
          background-position: center;
          position: relative;
          margin: 0 1rem 1rem;
          border-radius: 12px;
        }
        
        .event-card-overlay {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(2,2 , 2, 0.5) ;
          border-radius: 12px;
        }
        
        .event-card-content {
          flex: 1;
          padding: 0 1rem 1rem;
        }
        
        .event-title {
          font-size: 1.1rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
          line-height: 1.3;
        }
        
        .event-description {
          color: var(--text-secondary);
          font-size: 0.9rem;
          margin-bottom: 1rem;
          line-height: 1.5;
        }
        
        .event-meta {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          margin-bottom: 1rem;
        }
        
        .meta-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: var(--text-secondary);
          font-size: 0.85rem;
        }
        
        .event-stats {
          display: flex;
          gap: 1rem;
          margin-bottom: 1rem;
        }
        
        .event-stats .stat {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          color: var(--text-secondary);
          font-size: 0.85rem;
        }
        
        .event-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }
        
        .event-tags .tag {
          padding: 0.2rem 0.6rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 100px;
          font-size: 0.7rem;
          color: var(--text-tertiary);
        }
        
        .event-card-footer {
          display: flex;
          gap: 0.5rem;
          padding: 1rem;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        .view-details {
          flex: 1;
          padding: 0.5rem;
          background: transparent;
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 8px;
          color: var(--text-secondary);
          font-size: 0.85rem;
          cursor: pointer;
          transition: all 0.3s;
        }
        
        .view-details:hover {
          background: rgba(255, 255, 255, 0.05);
          color: var(--text-primary);
        }
        
        .manage-attendees {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.25rem;
          padding: 0.5rem;
          background: rgba(2, 2, 2, 0.5);
          border: 1px solid rgba(99, 102, 241, 0.3);
          border-radius: 8px;
          color: #a5b4fc;
          font-size: 0.85rem;
          cursor: pointer;
          transition: all 0.3s;
        }
        
        .manage-attendees:hover {
          background: rgba(99, 102, 241, 0.3);
        }
        
        /* Events List */
        .events-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        
        .event-list-card {
          padding: 1rem;

        }
        
        .list-card-content {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          
        }
        
        .list-card-image {
          width: 120px;
          height: 120px;
          background-size: cover;
          background-position: center;
          border-radius: 12px;
          flex-shrink: 0;
        }
        
        .list-card-info {
          flex: 1;
        }
        
        .list-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 0.5rem;
        }
        
        .list-card-header h3 {
          font-size: 1.1rem;
          margin-bottom: 0.25rem;
        }
        
        .list-badges {
          display: flex;
          gap: 0.5rem;
        }
        
        .list-stats {
          display: flex;
          gap: 1rem;
          color: rgba(2,2,2,0.5);
          font-size: 0.85rem;
        }
        
        .list-stats div {
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }
        
        .list-meta {
          display: flex;
          gap: 1.5rem;
          margin-top: 1rem;
          color: rgba(2,2,2,0.5);
          font-size: 0.85rem;
        }
        
        .list-meta span {
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }
        
        .list-card-actions {
          display: flex;
          gap: 0.5rem;
        }
        
        .list-card-actions .action-btn {
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          color: var(--text-secondary);
          cursor: pointer;
          transition: all 0.3s;
        }
        
        .list-card-actions .action-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          color: var(--text-primary);
        }
        
        /* Registrations Table */
        .registrations-card {
          padding: 1.5rem;
        }
        
        .registrations-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1.5rem;
        }
        
        .registrations-header h3 {
          font-size: 1.2rem;
        }
        
        .registrations-actions {
          display: flex;
          gap: 0.75rem;
        }
        
        .registrations-actions .action-btn {
          padding: 0.5rem 1rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          color: var(--text-secondary);
          font-size: 0.85rem;
          cursor: pointer;
          transition: all 0.3s;
        }
        
        .registrations-actions .action-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          color: var(--text-primary);
        }
        
        .registrations-actions .action-btn.primary {
          background: rgba(99, 102, 241, 0.2);
          border-color: rgba(99, 102, 241, 0.3);
          color: #a5b4fc;
        }
        
        .registrations-actions .action-btn.primary:hover {
          background: rgba(99, 102, 241, 0.3);
        }
        
        .registrations-actions .action-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        
        .registrations-table {
          overflow-x: auto;
        }
        
        .registrations-table table {
          width: 100%;
          border-collapse: collapse;
        }
        
        .registrations-table th {
          text-align: left;
          padding: 1rem 0.5rem;
          color: var(--text-secondary);
          font-weight: 500;
          font-size: 0.85rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        .registrations-table td {
          padding: 1rem 0.5rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }
        
        .attendee-info {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          background:rgba(2,2,2,0.5);
        }
        
        .attendee-info img {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          object-fit: cover;
        }
        
        .attendee-info div {
          display: flex;
          flex-direction: column;
        }
        
        .attendee-info strong {
          font-size: 0.9rem;
          margin-bottom: 0.25rem;
        }
        
        .attendee-info span {
          font-size: 0.8rem;
          color: var(--text-tertiary);
        }
        
        .ticket-type {
          padding: 0.25rem 0.75rem;
          border-radius: 100px;
          font-size: 0.75rem;
          font-weight: 600;
        }
        
        .ticket-type.free {
          background: rgba(16, 185, 129, 0.2);
          color: #a7f3d0;
          border: 1px solid rgba(16, 185, 129, 0.4);
        }
        
        .ticket-type.paid {
          background: rgba(245, 158, 11, 0.2);
          color: #fde68a;
          border: 1px solid rgba(245, 158, 11, 0.4);
        }
        
        .registration-status {
          padding: 0.25rem 0.75rem;
          border-radius: 100px;
          font-size: 0.75rem;
          font-weight: 600;
        }
        
        .registration-status.confirmed {
          background: rgba(16, 185, 129, 0.2);
          color: #a7f3d0;
          border: 1px solid rgba(16, 185, 129, 0.4);
        }
        
        .registration-status.pending {
          background: rgba(245, 158, 11, 0.2);
          color: #fde68a;
          border: 1px solid rgba(245, 158, 11, 0.4);
        }
        
        .checked-in {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          color: #10b981;
          font-size: 0.85rem;
        }
        
        .check-in-btn {
          padding: 0.25rem 0.75rem;
          background: rgba(99, 102, 241, 0.2);
          border: 1px solid rgba(99, 102, 241, 0.3);
          border-radius: 6px;
          color: #a5b4fc;
          font-size: 0.75rem;
          cursor: pointer;
          transition: all 0.3s;
        }
        
        .check-in-btn:hover {
          background: rgba(99, 102, 241, 0.3);
        }
        
        .table-action {
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: transparent;
          border: none;
          border-radius: 6px;
          color: var(--text-secondary);
          cursor: pointer;
          transition: all 0.3s;
        }
        
        .table-action:hover {
          background: rgba(255, 255, 255, 0.05);
          color: var(--text-primary);
        }
        
        /* Analytics Grid */
        .analytics-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 1.5rem;
        }
        
        .analytics-card {
          padding: 1.5rem;
        }
        
        .analytics-card.large {
          grid-column: 1 / -1;
        }
        
        .analytics-card h3 {
          font-size: 1.1rem;
          margin-bottom: 1.5rem;
        }
        
        .top-events-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        
        .top-event-item {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        
        .top-event-info {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        
        .top-event-info h4 {
          font-size: 0.9rem;
        }
        
        .top-event-info span {
          color: var(--text-tertiary);
          font-size: 0.85rem;
        }
        
        .top-event-progress {
          height: 6px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 3px;
          overflow: hidden;
        }
        
        .progress-bar {
          height: 100%;
          background: linear-gradient(90deg, #6366f1, #8b5cf6);
          border-radius: 3px;
        }
        
        .category-distribution {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        
        .category-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        
        .category-item span:first-child {
          width: 100px;
          font-size: 0.85rem;
          color: var(--text-secondary);
        }
        
        .category-bar {
          flex: 1;
          height: 8px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 4px;
          overflow: hidden;
        }
        
        .category-fill {
          height: 100%;
          background: linear-gradient(90deg, #6366f1, #8b5cf6);
          border-radius: 4px;
        }
        
        .category-count {
          font-size: 0.85rem;
          color: var(--text-tertiary);
        }
        
        .revenue-stats {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        
        .revenue-total,
        .revenue-growth,
        .revenue-average {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1rem;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        
        .revenue-total span,
        .revenue-growth span,
        .revenue-average span {
          color: var(--text-secondary);
          font-size: 0.9rem;
        }
        
        .revenue-total strong,
        .revenue-growth strong,
        .revenue-average strong {
          font-size: 1.25rem;
        }
        
        .revenue-growth strong.positive {
          color: #10b981;
        }
        
        /* Messages */
        .messages-container {
          display: grid;
          grid-template-columns: minmax(320px, 380px) 1fr;
          gap: 1.5rem;
          min-height: calc(100vh - 220px);
        }
        
        .conversations-list {
          padding: 1.5rem;
          overflow-y: auto;
        }
        
        .conversations-list h3 {
          font-size: 1.1rem;
          margin-bottom: 0.35rem;
        }

        .community-selector-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 1rem;
          margin-bottom: 1.25rem;
        }

        .community-list-caption {
          color: var(--text-tertiary);
          font-size: 0.85rem;
          line-height: 1.55;
        }

        .community-selector-count {
          min-width: 40px;
          height: 40px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: rgba(99, 102, 241, 0.16);
          border: 1px solid rgba(99, 102, 241, 0.32);
          border-radius: 999px;
          color: #c7d2fe;
          font-weight: 700;
        }
        
        .conversation-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.3s;
          position: relative;
          margin-bottom: 0.5rem;
        }
        
        .conversation-item:hover {
          background: rgba(255, 255, 255, 0.05);
        }
        
        .conversation-item.active {
          background: rgba(99, 102, 241, 0.1);
          border: 1px solid rgba(99, 102, 241, 0.3);
        }

        .community-option {
          width: 100%;
          border: 1px solid transparent;
          background: transparent;
          text-align: left;
        }

        .community-option:hover {
          background: rgba(255, 255, 255, 0.05);
          border-color: rgba(99, 102, 241, 0.22);
        }
        
        .conversation-item img {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          object-fit: cover;
        }
        
        .conversation-info {
          flex: 1;
        }
        
        .conversation-info h4 {
          font-size: 0.95rem;
          margin-bottom: 0.25rem;
        }
        
        .conversation-info p {
          font-size: 0.8rem;
          color: var(--text-tertiary);
          margin-bottom: 0.25rem;
        }
        
        .conversation-info .time {
          font-size: 0.7rem;
          color: var(--text-tertiary);
        }

        .community-option-meta {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.35rem;
          color: var(--text-secondary);
          font-size: 0.72rem;
          white-space: nowrap;
        }

        .community-option-meta span {
          padding: 0.28rem 0.55rem;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 999px;
        }
        
        .message-thread {
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }
        
        .message-header {
          padding-bottom: 1rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          margin-bottom: 1rem;
        }
        
        .message-header h4 {
          font-size: 1.1rem;
          margin-bottom: 0.25rem;
        }
        
        .message-header span {
          font-size: 0.8rem;
          color: var(--text-tertiary);
        }

        .community-launchpad {
          justify-content: flex-start;
        }

        .community-launchpad-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 1rem;
          margin-bottom: 0;
          padding-bottom: 0;
          border-bottom: none;
        }

        .section-kicker {
          margin-bottom: 0.5rem;
          color: #c4b5fd;
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }

        .community-launchpad-header h4 {
          font-size: 1.35rem;
          margin-bottom: 0.45rem;
        }

        .community-launchpad-header span {
          display: block;
          max-width: 34rem;
          line-height: 1.65;
        }

        .open-community-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.85rem 1.15rem;
          border: none;
          border-radius: 12px;
          background: linear-gradient(135deg, #8b5cf6 0%, #d946ef 100%);
          color: #fff;
          font-size: 0.9rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 14px 30px rgba(139, 92, 246, 0.22);
        }

        .open-community-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 18px 34px rgba(139, 92, 246, 0.28);
        }

        .open-community-btn.secondary {
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.12);
          box-shadow: none;
          color: var(--text-primary);
        }

        .open-community-btn.secondary:hover {
          background: rgba(255, 255, 255, 0.1);
        }

        .open-community-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        .community-overview-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 1rem;
        }

        .community-overview-stat {
          padding: 1rem 1.1rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 16px;
        }

        .community-overview-stat span {
          display: block;
          color: var(--text-secondary);
          font-size: 0.8rem;
          margin-bottom: 0.45rem;
        }

        .community-overview-stat strong {
          display: block;
          font-size: 1.45rem;
          margin-bottom: 0.35rem;
        }

        .community-overview-stat small {
          color: var(--text-tertiary);
          line-height: 1.5;
        }
        
        .messages-list {
          flex: 1;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin-bottom: 1rem;
        }

        .community-highlights-list {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 1rem;
          overflow: visible;
          margin-bottom: 0;
        }

        .community-highlight-card {
          width: 100%;
          min-height: 220px;
          padding: 1rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 18px;
          color: var(--text-primary);
          text-align: left;
          display: flex;
          flex-direction: column;
          gap: 0.9rem;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .community-highlight-card:hover {
          transform: translateY(-3px);
          border-color: rgba(139, 92, 246, 0.28);
          background: rgba(139, 92, 246, 0.08);
        }

        .community-highlight-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
        }

        .community-highlight-top strong {
          font-size: 1rem;
        }

        .community-event-meta,
        .community-highlight-footer {
          display: flex;
          flex-wrap: wrap;
          gap: 0.85rem;
        }

        .community-event-meta span,
        .community-highlight-footer span {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          color: var(--text-secondary);
          font-size: 0.78rem;
        }

        .community-highlight-card p {
          color: var(--text-secondary);
          font-size: 0.9rem;
          line-height: 1.65;
        }

        .community-empty-state {
          min-height: 320px;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: center;
          gap: 1rem;
          color: var(--text-secondary);
        }

        .community-empty-state p {
          max-width: 42rem;
          line-height: 1.7;
        }
        
        /* Settings */
        .settings-tab {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
          gap: 1.5rem;
        }
        
        .settings-card {
          padding: 1.5rem;
        }
        
        .settings-card h3 {
          font-size: 1.1rem;
          margin-bottom: 1.5rem;
        }
        
        .settings-form {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }
        
        .form-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        
        .form-group label {
          font-size: 0.85rem;
          color: var(--text-secondary);
        }
        
        .form-group input,
        .form-group textarea,
        .form-group select {
          padding: 0.75rem 1rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 10px;
          color: var(--text-primary);
          font-size: 0.9rem;
        }
        
        .form-group input:focus,
        .form-group textarea:focus,
        .form-group select:focus {
          outline: none;
          border-color: rgba(99, 102, 241, 0.5);
        }
        
        .social-inputs {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        
        .checkbox-group {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        
        .checkbox-group label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: var(--text-primary);
          font-size: 0.9rem;
        }
        
        .checkbox-group input[type="checkbox"] {
          width: 18px;
          height: 18px;
          accent-color: #6366f1;
        }
        
        .save-settings {
          padding: 0.75rem;
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          border: none;
          border-radius: 10px;
          color: white;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
        }
        
        .save-settings:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 30px rgba(99, 102, 241, 0.4);
        }
        
        /* Responsive */
        @media (max-width: 1200px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          
          .charts-section {
            grid-template-columns: 1fr;
          }
        }
        
        @media (max-width: 992px) {
          .host-sidebar {
            position: fixed;
            left: 0;
            top: 0;
            bottom: 0;
            z-index: 100;
          }
          
          .host-main-content {
            margin-left: 0;
          }
          
          .header-content {
            flex-direction: column;
            align-items: flex-start;
            gap: 1rem;
          }
        }
        
        @media (max-width: 768px) {
          .filters-bar {
            flex-direction: column;
            gap: 1rem;
          }
          
          .search-wrapper {
            max-width: 100%;
          }
          
          .filters-wrapper {
            flex-wrap: wrap;
          }
          
          .events-grid {
            grid-template-columns: 1fr;
          }
          
          .messages-container {
            grid-template-columns: 1fr;
          }

          .community-launchpad-header {
            flex-direction: column;
          }

          .community-overview-grid,
          .community-highlights-list {
            grid-template-columns: 1fr;
          }

          .community-option {
            align-items: flex-start;
          }

          .community-option-meta {
            align-items: flex-start;
          }
          
          .settings-tab {
            grid-template-columns: 1fr;
          }
        }
          /* Host Dashboard Community Button */
.start-community-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.5rem;
  background: linear-gradient(135deg, #8b5cf6 0%, #d946ef 100%);
  border: 1px solid rgba(139, 92, 246, 0.3);
  border-radius: 8px;
  color: #fff;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 4px 12px rgba(139, 92, 246, 0.2);
}

.start-community-btn:hover {
  background: linear-gradient(135deg, #9d74ff 0%, #e059ff 100%);
  box-shadow: 0 6px 16px rgba(139, 92, 246, 0.4);
  transform: translateY(-2px);
}
      `}</style>
    </div>
  );
};

// =============================================
// CHART COMPONENTS
// =============================================

const LineChartComponent = ({ data }) => {
  const maxValue = Math.max(...data.map(d => d.registrations), 1);
  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * 100;
    const y = 100 - (d.registrations / maxValue) * 80;
    return `${x},${y}`;
  }).join(' ');
  
  return (
    <div className="line-chart">
      <svg width="100%" height="200" viewBox="0 0 100 100" preserveAspectRatio="none">
        <polyline
          points={points}
          fill="none"
          stroke="#6366f1"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {data.map((d, i) => {
          const x = (i / (data.length - 1)) * 100;
          const y = 100 - (d.registrations / maxValue) * 80;
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="2"
              fill="#6366f1"
              stroke="white"
              strokeWidth="1"
            />
          );
        })}
      </svg>
      <div className="chart-labels">
        {data.map((d, i) => (
          <div key={i} className="chart-label">{d.label}</div>
        ))}
      </div>
    </div>
  );
};

const BarChartComponent = ({ data }) => {
  const maxValue = Math.max(...data.map(d => d.registrations), 1);
  
  return (
    <div className="bar-chart">
      <div className="bars-container">
        {data.map((d, i) => {
          const height = (d.registrations / maxValue) * 100;
          return (
            <div key={i} className="bar-wrapper">
              <div 
                className="bar"
                style={{ height: `${height}%` }}
              >
                <span className="bar-value">{d.registrations}</span>
              </div>
              <div className="bar-label">{d.label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// =============================================
// CREATE EVENT MODAL
// =============================================

const CreateEventModal = ({ onClose, onCreate }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: EventCategory.HACKATHON,
    format: EventFormat.VIRTUAL,
    date: '',
    endDate: '',
    time: '',
    location: '',
    maxParticipants: 100,
    prizePool: 0,
    ticketType: TicketType.FREE,
    price: 0,
    image: '',
    tags: [],
    requirements: [],
    speakers: [],
    sponsors: []
  });
  
  const [currentTag, setCurrentTag] = useState('');
  const [currentRequirement, setCurrentRequirement] = useState('');
  
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  
  const addTag = () => {
    if (currentTag && !formData.tags.includes(currentTag)) {
      setFormData({ ...formData, tags: [...formData.tags, currentTag] });
      setCurrentTag('');
    }
  };
  
  const removeTag = (tag) => {
    setFormData({ ...formData, tags: formData.tags.filter(t => t !== tag) });
  };
  
  const addRequirement = () => {
    if (currentRequirement && !formData.requirements.includes(currentRequirement)) {
      setFormData({ ...formData, requirements: [...formData.requirements, currentRequirement] });
      setCurrentRequirement('');
    }
  };
  
  const removeRequirement = (req) => {
    setFormData({ ...formData, requirements: formData.requirements.filter(r => r !== req) });
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    onCreate(formData);
  };
  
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
          <h2>Create New Event</h2>
          <button className="close-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>
        
        <div className="modal-progress">
          <div className="progress-steps">
            <div className={`step ${step >= 1 ? 'active' : ''}`}>
              <span className="step-number">1</span>
              <span className="step-label">Basic Info</span>
            </div>
            <div className={`step ${step >= 2 ? 'active' : ''}`}>
              <span className="step-number">2</span>
              <span className="step-label">Details</span>
            </div>
            <div className={`step ${step >= 3 ? 'active' : ''}`}>
              <span className="step-number">3</span>
              <span className="step-label">Pricing</span>
            </div>
            <div className={`step ${step >= 4 ? 'active' : ''}`}>
              <span className="step-number">4</span>
              <span className="step-label">Media</span>
            </div>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="modal-form">
          {step === 1 && (
            <div className="form-step">
              <div className="form-group">
                <label>Event Title*</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g., Global AI Hackathon 2024"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Description*</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="5"
                  placeholder="Describe your event in detail..."
                  required
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Category*</label>
                  <select name="category" value={formData.category} onChange={handleChange}>
                    {Object.values(EventCategory).map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Format*</label>
                  <select name="format" value={formData.format} onChange={handleChange}>
                    {Object.values(EventFormat).map(f => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Start Date*</label>
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>End Date*</label>
                  <input
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Time*</label>
                  <input
                    type="time"
                    name="time"
                    value={formData.time}
                    onChange={handleChange}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Location*</label>
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder={formData.format === EventFormat.VIRTUAL ? 'Virtual Event URL' : 'Venue Address'}
                    required
                  />
                </div>
              </div>
            </div>
          )}
          
          {step === 2 && (
            <div className="form-step">
              <div className="form-group">
                <label>Maximum Participants</label>
                <input
                  type="number"
                  name="maxParticipants"
                  value={formData.maxParticipants}
                  onChange={handleChange}
                  min="1"
                />
              </div>
              
              <div className="form-group">
                <label>Tags</label>
                <div className="tag-input">
                  <input
                    type="text"
                    value={currentTag}
                    onChange={(e) => setCurrentTag(e.target.value)}
                    placeholder="Add tags (e.g., AI, Web3, Design)"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  />
                  <button type="button" onClick={addTag}>Add</button>
                </div>
                <div className="tags-list">
                  {formData.tags.map(tag => (
                    <span key={tag} className="tag">
                      {tag}
                      <button type="button" onClick={() => removeTag(tag)}>
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
              
              <div className="form-group">
                <label>Requirements</label>
                <div className="tag-input">
                  <input
                    type="text"
                    value={currentRequirement}
                    onChange={(e) => setCurrentRequirement(e.target.value)}
                    placeholder="e.g., Laptop required"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addRequirement())}
                  />
                  <button type="button" onClick={addRequirement}>Add</button>
                </div>
                <div className="tags-list">
                  {formData.requirements.map(req => (
                    <span key={req} className="tag">
                      {req}
                      <button type="button" onClick={() => removeRequirement(req)}>
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
          
          {step === 3 && (
            <div className="form-step">
              <div className="form-group">
                <label>Ticket Type*</label>
                <select name="ticketType" value={formData.ticketType} onChange={handleChange}>
                  {Object.values(TicketType).map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              
              {formData.ticketType === TicketType.PAID && (
                <div className="form-group">
                  <label>Price ($)*</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
              )}
              
              <div className="form-group">
                <label>Prize Pool ($)</label>
                <input
                  type="number"
                  name="prizePool"
                  value={formData.prizePool}
                  onChange={handleChange}
                  min="0"
                />
              </div>
            </div>
          )}
          
          {step === 4 && (
            <div className="form-step">
              <div className="form-group">
                <label>Event Image URL</label>
                <input
                  type="url"
                  name="image"
                  value={formData.image}
                  onChange={handleChange}
                  placeholder="https://example.com/image.jpg"
                />
              </div>
            </div>
          )}
          
          <div className="modal-footer">
            {step > 1 && (
              <button type="button" className="prev-btn" onClick={() => setStep(step - 1)}>
                Previous
              </button>
            )}
            {step < 4 ? (
              <button type="button" className="next-btn" onClick={() => setStep(step + 1)}>
                Next Step
              </button>
            ) : (
              <button type="submit" className="submit-btn">
                Create Event
              </button>
            )}
          </div>
        </form>
        
        <style jsx>{`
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
            z-index: 10000;
          }
          
          .create-event-modal {
            width: 90%;
            max-width: 600px;
            max-height: 90vh;
            background: rgba(15, 23, 42, 0.95);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 24px;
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
          
          .modal-header h2 {
            font-size: 1.5rem;
            font-weight: 700;
          }
          
          .close-btn {
            width: 40px;
            height: 40px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(255, 255, 255, 0.1);
            border: 1px solid rgba(255, 255, 255, 0.2);
            border-radius: 10px;
            color: var(--text-secondary);
            cursor: pointer;
            transition: all 0.3s;
          }
          
          .close-btn:hover {
            background: rgba(239, 68, 68, 0.2);
            border-color: rgba(239, 68, 68, 0.4);
            color: #ef4444;
          }
          
          .modal-progress {
            padding: 1.5rem 2rem;
            background: rgba(0, 0, 0, 0.2);
          }
          
          .progress-steps {
            display: flex;
            justify-content: space-between;
            position: relative;
          }
          
          .progress-steps::before {
            content: '';
            position: absolute;
            top: 16px;
            left: 0;
            right: 0;
            height: 2px;
            background: rgba(255, 255, 255, 0.1);
            z-index: 0;
          }
          
          .step {
            position: relative;
            z-index: 1;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 0.5rem;
          }
          
          .step-number {
            width: 32px;
            height: 32px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(255, 255, 255, 0.1);
            border: 1px solid rgba(255, 255, 255, 0.2);
            border-radius: 50%;
            font-weight: 600;
            transition: all 0.3s;
          }
          
          .step.active .step-number {
            background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
            border-color: transparent;
          }
          
          .step-label {
            font-size: 0.8rem;
            color: var(--text-secondary);
          }
          
          .modal-form {
            flex: 1;
            padding: 2rem;
            overflow-y: auto;
          }
          
          .form-step {
            display: flex;
            flex-direction: column;
            gap: 1.5rem;
          }
          
          .form-group {
            display: flex;
            flex-direction: column;
            gap: 0.5rem;
          }
          
          .form-group label {
            font-size: 0.85rem;
            color: var(--text-secondary);
          }
          
          .form-group input,
          .form-group textarea,
          .form-group select {
            padding: 0.75rem 1rem;
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 10px;
            color: var(--text-primary);
            font-size: 0.9rem;
          }
          
          .form-group input:focus,
          .form-group textarea:focus,
          .form-group select:focus {
            outline: none;
            border-color: rgba(99, 102, 241, 0.5);
          }
          
          .form-row {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 1rem;
          }
          
          .tag-input {
            display: flex;
            gap: 0.5rem;
          }
          
          .tag-input input {
            flex: 1;
          }
          
          .tag-input button {
            padding: 0.75rem 1.5rem;
            background: rgba(99, 102, 241, 0.2);
            border: 1px solid rgba(99, 102, 241, 0.3);
            border-radius: 10px;
            color: #a5b4fc;
            font-weight: 500;
            cursor: pointer;
            transition: all 0.3s;
          }
          
          .tag-input button:hover {
            background: rgba(99, 102, 241, 0.3);
          }
          
          .tags-list {
            display: flex;
            flex-wrap: wrap;
            gap: 0.5rem;
            margin-top: 0.5rem;
          }
          
          .tags-list .tag {
            display: flex;
            align-items: center;
            gap: 0.25rem;
            padding: 0.25rem 0.75rem;
            background: rgba(99, 102, 241, 0.1);
            border: 1px solid rgba(99, 102, 241, 0.2);
            border-radius: 100px;
            font-size: 0.8rem;
          }
          
          .tags-list .tag button {
            display: flex;
            align-items: center;
            justify-content: center;
            background: transparent;
            border: none;
            color: var(--text-tertiary);
            cursor: pointer;
            padding: 0;
          }
          
          .tags-list .tag button:hover {
            color: #ef4444;
          }
          
          .modal-footer {
            display: flex;
            justify-content: space-between;
            margin-top: 2rem;
          }
          
          .prev-btn,
          .next-btn,
          .submit-btn {
            padding: 0.75rem 2rem;
            border-radius: 10px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s;
          }
          
          .prev-btn {
            background: transparent;
            border: 1px solid rgba(255, 255, 255, 0.2);
            color: var(--text-secondary);
          }
          
          .prev-btn:hover {
            background: rgba(255, 255, 255, 0.05);
            color: var(--text-primary);
          }
          
          .next-btn,
          .submit-btn {
            background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
            border: none;
            color: white;
          }
          
          .next-btn:hover,
          .submit-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 30px rgba(99, 102, 241, 0.4);
          }
        `}</style>
      </motion.div>
    </motion.div>
  );
};

// =============================================
// EDIT EVENT MODAL
// =============================================

const EditEventModal = ({ event, onClose, onUpdate }) => {
  const [formData, setFormData] = useState(event);
  
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    onUpdate(event.id, formData);
  };
  
  return (
    <motion.div 
      className="modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div 
        className="edit-event-modal"
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>Edit Event</h2>
          <button className="close-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label>Event Title</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              required
            />
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>Category</label>
              <select name="category" value={formData.category} onChange={handleChange}>
                {Object.values(EventCategory).map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            
            <div className="form-group">
              <label>Status</label>
              <select name="status" value={formData.status} onChange={handleChange}>
                {Object.values(EventStatus).map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>Start Date</label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
              />
            </div>
            
            <div className="form-group">
              <label>End Date</label>
              <input
                type="date"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                required
              />
            </div>
          </div>
          
          <div className="form-group">
            <label>Location</label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              required
            />
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>Max Participants</label>
              <input
                type="number"
                name="maxParticipants"
                value={formData.maxParticipants}
                onChange={handleChange}
                min="1"
              />
            </div>
            
            <div className="form-group">
              <label>Price ($)</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                min="0"
                step="0.01"
              />
            </div>
          </div>
          
          <div className="modal-footer">
            <button type="button" className="cancel-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="save-btn">
              Save Changes
            </button>
          </div>
        </form>
        
        <style jsx>{`
          .edit-event-modal {
            width: 90%;
            max-width: 500px;
            max-height: 90vh;
            background: rgba(15, 23, 42, 0.95);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 24px;
            overflow: hidden;
          }
          
          .modal-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 1.5rem 2rem;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          }
          
          .modal-header h2 {
            font-size: 1.5rem;
          }
          
          .close-btn {
            width: 40px;
            height: 40px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(255, 255, 255, 0.1);
            border: 1px solid rgba(255, 255, 255, 0.2);
            border-radius: 10px;
            color: var(--text-secondary);
            cursor: pointer;
          }
          
          .close-btn:hover {
            background: rgba(239, 68, 68, 0.2);
            color: #ef4444;
          }
          
          .modal-form {
            padding: 2rem;
            max-height: calc(90vh - 80px);
            overflow-y: auto;
          }
          
          .form-group {
            margin-bottom: 1.5rem;
          }
          
          .form-group label {
            display: block;
            margin-bottom: 0.5rem;
            color: var(--text-secondary);
            font-size: 0.9rem;
          }
          
          .form-group input,
          .form-group textarea,
          .form-group select {
            width: 100%;
            padding: 0.75rem 1rem;
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 10px;
            color: var(--text-primary);
            font-size: 0.95rem;
          }
          
          .form-group input:focus,
          .form-group textarea:focus,
          .form-group select:focus {
            outline: none;
            border-color: rgba(99, 102, 241, 0.5);
          }
          
          .form-row {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 1rem;
          }
          
          .modal-footer {
            display: flex;
            justify-content: flex-end;
            gap: 1rem;
            margin-top: 2rem;
          }
          
          .cancel-btn,
          .save-btn {
            padding: 0.75rem 2rem;
            border-radius: 10px;
            font-weight: 600;
            cursor: pointer;
          }
          
          .cancel-btn {
            background: transparent;
            border: 1px solid rgba(255, 255, 255, 0.2);
            color: var(--text-secondary);
          }
          
          .cancel-btn:hover {
            background: rgba(255, 255, 255, 0.05);
          }
          
          .save-btn {
            background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
            border: none;
            color: white;
          }
          
          .save-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 30px rgba(99, 102, 241, 0.4);
          }
        `}</style>
      </motion.div>
    </motion.div>
  );
};

// =============================================
// EXPORT MODAL
// =============================================

const ExportModal = ({ onClose, onExport }) => {
  const [format, setFormat] = useState('csv');
  
  return (
    <motion.div 
      className="modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div 
        className="export-modal"
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>Export Data</h2>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        
        <div className="export-options">
          <div className="format-options">
            <label className={`format-option ${format === 'csv' ? 'selected' : ''}`}>
              <input
                type="radio"
                name="format"
                value="csv"
                checked={format === 'csv'}
                onChange={(e) => setFormat(e.target.value)}
              />
              <div className="option-content">
                <Download size={24} />
                <strong>CSV</strong>
                <span>Comma-separated values</span>
              </div>
            </label>
            
            <label className={`format-option ${format === 'json' ? 'selected' : ''}`}>
              <input
                type="radio"
                name="format"
                value="json"
                checked={format === 'json'}
                onChange={(e) => setFormat(e.target.value)}
              />
              <div className="option-content">
                <FileText size={24} />
                <strong>JSON</strong>
                <span>JavaScript Object Notation</span>
              </div>
            </label>
            
            <label className={`format-option ${format === 'pdf' ? 'selected' : ''}`}>
              <input
                type="radio"
                name="format"
                value="pdf"
                checked={format === 'pdf'}
                onChange={(e) => setFormat(e.target.value)}
              />
              <div className="option-content">
                <FileText size={24} />
                <strong>PDF</strong>
                <span>Portable Document Format</span>
              </div>
            </label>
          </div>
          
          <div className="modal-actions">
            <button className="cancel-btn" onClick={onClose}>
              Cancel
            </button>
            <button className="export-btn" onClick={() => onExport(format)}>
              <Download size={16} />
              Export as {format.toUpperCase()}
            </button>
          </div>
        </div>
        
        <style jsx>{`
          .export-modal {
            width: 400px;
            background: rgba(15, 23, 42, 0.95);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 24px;
            overflow: hidden;
          }
          
          .modal-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 1.5rem;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          }
          
          .modal-header h2 {
            font-size: 1.25rem;
          }
          
          .close-btn {
            width: 32px;
            height: 32px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(255, 255, 255, 0.1);
            border: 1px solid rgba(255, 255, 255, 0.2);
            border-radius: 8px;
            color: var(--text-secondary);
            cursor: pointer;
          }
          
          .export-options {
            padding: 1.5rem;
          }
          
          .format-options {
            display: flex;
            flex-direction: column;
            gap: 1rem;
            margin-bottom: 2rem;
          }
          
          .format-option {
            position: relative;
            cursor: pointer;
          }
          
          .format-option input {
            position: absolute;
            opacity: 0;
          }
          
          .option-content {
            padding: 1rem;
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 12px;
            display: flex;
            align-items: center;
            gap: 1rem;
            transition: all 0.3s;
          }
          
          .format-option.selected .option-content {
            background: rgba(99, 102, 241, 0.2);
            border-color: rgba(99, 102, 241, 0.4);
          }
          
          .option-content strong {
            display: block;
            margin-bottom: 0.25rem;
          }
          
          .option-content span {
            font-size: 0.8rem;
            color: var(--text-tertiary);
          }
          
          .modal-actions {
            display: flex;
            gap: 1rem;
          }
          
          .cancel-btn,
          .export-btn {
            flex: 1;
            padding: 0.75rem;
            border-radius: 10px;
            font-weight: 600;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 0.5rem;
          }
          
          .cancel-btn {
            background: transparent;
            border: 1px solid rgba(255, 255, 255, 0.2);
            color: var(--text-secondary);
          }
          
          .export-btn {
            background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
            border: none;
            color: white;
          }
        `}</style>
      </motion.div>
    </motion.div>
  );
};

// =============================================
// MESSAGE MODAL
// =============================================

const MessageModal = ({ recipientCount, onClose, onSend }) => {
  const [message, setMessage] = useState('');
  
  const handleSubmit = (e) => {
    e.preventDefault();
    onSend(message);
  };
  
  return (
    <motion.div 
      className="modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div 
        className="message-modal"
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>Send Message</h2>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="modal-content">
            <p className="recipient-info">
              Sending to <strong>{recipientCount}</strong> recipient{recipientCount !== 1 ? 's' : ''}
            </p>
            
            <div className="form-group">
              <label>Message</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows="6"
                placeholder="Type your message here..."
                required
              />
            </div>
          </div>
          
          <div className="modal-actions">
            <button type="button" className="cancel-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="send-btn">
              <Send size={16} />
              Send Message
            </button>
          </div>
        </form>
        
        <style jsx>{`
          .message-modal {
            width: 500px;
            background: rgba(15, 23, 42, 0.95);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 24px;
            overflow: hidden;
          }
          
          .modal-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 1.5rem;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          }
          
          .modal-header h2 {
            font-size: 1.25rem;
          }
          
          .close-btn {
            width: 32px;
            height: 32px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(255, 255, 255, 0.1);
            border: 1px solid rgba(255, 255, 255, 0.2);
            border-radius: 8px;
            color: var(--text-secondary);
            cursor: pointer;
          }
          
          .modal-content {
            padding: 1.5rem;
          }
          
          .recipient-info {
            margin-bottom: 1.5rem;
            color: var(--text-secondary);
            font-size: 0.9rem;
          }
          
          .form-group {
            display: flex;
            flex-direction: column;
            gap: 0.5rem;
          }
          
          .form-group label {
            color: var(--text-secondary);
            font-size: 0.9rem;
          }
          
          .form-group textarea {
            padding: 0.75rem 1rem;
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 10px;
            color: var(--text-primary);
            font-size: 0.95rem;
            resize: vertical;
          }
          
          .form-group textarea:focus {
            outline: none;
            border-color: rgba(99, 102, 241, 0.5);
          }
          
          .modal-actions {
            display: flex;
            gap: 1rem;
            padding: 1.5rem;
            border-top: 1px solid rgba(255, 255, 255, 0.1);
          }
          
          .cancel-btn,
          .send-btn {
            flex: 1;
            padding: 0.75rem;
            border-radius: 10px;
            font-weight: 600;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 0.5rem;
          }
          
          .cancel-btn {
            background: transparent;
            border: 1px solid rgba(255, 255, 255, 0.2);
            color: var(--text-secondary);
          }
          
          .send-btn {
            background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
            border: none;
            color: white;
          }
        `}</style>
      </motion.div>
    </motion.div>
  );
};

// =============================================
// REGISTRATIONS MODAL
// =============================================

const RegistrationsModal = ({ event, registrations, onClose, onCheckIn }) => {
  const [searchQuery, setSearchQuery] = useState('');
  
  const filteredRegistrations = registrations.filter(reg => 
    reg.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    reg.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  return (
    <motion.div 
      className="modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div 
        className="registrations-modal"
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2>{event.title}</h2>
            <p className="event-subtitle">Registrations Management</p>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>
        
        <div className="modal-content">
          <div className="search-bar">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search attendees..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="registrations-stats">
            <div className="stat">
              <span>Total</span>
              <strong>{registrations.length}</strong>
            </div>
            <div className="stat">
              <span>Checked In</span>
              <strong>{registrations.filter(r => r.checkedIn).length}</strong>
            </div>
            <div className="stat">
              <span>Pending</span>
              <strong>{registrations.filter(r => !r.checkedIn).length}</strong>
            </div>
          </div>
          
          <div className="registrations-list">
            {filteredRegistrations.map(reg => (
              <div key={reg.id} className="registration-item">
                <img src={reg.avatar || 'https://images.unsplash.com/photo-1494790108777-466fd6c79e49?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80'} alt={reg.name} />
                <div className="reg-info">
                  <h4>{reg.name}</h4>
                  <p>{reg.email}</p>
                  <span className="reg-date">Registered: {new Date(reg.registeredAt).toLocaleDateString()}</span>
                </div>
                <div className="reg-status">
                  {reg.checkedIn ? (
                    <span className="checked-in">
                      <CheckCircle size={16} />
                      Checked In
                    </span>
                  ) : (
                    <button className="check-in-btn" onClick={() => onCheckIn(reg.id)}>
                      Check In
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <style jsx>{`
          .registrations-modal {
            width: 90%;
            max-width: 700px;
            max-height: 80vh;
            background: rgba(2, 2, 2, 0.5);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 24px;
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
          
          .modal-header h2 {
            font-size: 1.25rem;
            margin-bottom: 0.25rem;
          }
          
          .event-subtitle {
            color: var(--text-tertiary);
            font-size: 0.85rem;
          }
          
          .close-btn {
            width: 40px;
            height: 40px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(255, 255, 255, 0.1);
            border: 1px solid rgba(255, 255, 255, 0.2);
            border-radius: 10px;
            color: var(--text-secondary);
            cursor: pointer;
          }
          
          .modal-content {
            flex: 1;
            padding: 1.5rem 2rem;
            overflow-y: auto;
          }
          
          .search-bar {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            padding: 0.75rem 1rem;
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 12px;
            margin-bottom: 1.5rem;
          }
          
          .search-bar input {
            flex: 1;
            background: transparent;
            border: none;
            color: var(--text-primary);
            font-size: 0.95rem;
          }
          
          .search-bar input:focus {
            outline: none;
          }
          
          .registrations-stats {
            display: flex;
            gap: 1.5rem;
            margin-bottom: 1.5rem;
            padding: 1rem;
            background: rgba(255, 255, 255, 0.05);
            border-radius: 12px;
          }
          
          .stat {
            flex: 1;
            display: flex;
            flex-direction: column;
            align-items: center;
            text-align: center;
          }
          
          .stat span {
            color: var(--text-tertiary);
            font-size: 0.8rem;
            margin-bottom: 0.25rem;
          }
          
          .stat strong {
            font-size: 1.5rem;
          }
          
          .registrations-list {
            display: flex;
            flex-direction: column;
            gap: 1rem;
          }
          
          .registration-item {
            display: flex;
            align-items: center;
            gap: 1rem;
            padding: 1rem;
            background: rgba(255, 255, 255, 0.05);
            border-radius: 12px;
          }
          
          .registration-item img {
            width: 48px;
            height: 48px;
            border-radius: 12px;
            object-fit: cover;
          }
          
          .reg-info {
            flex: 1;
          }
          
          .reg-info h4 {
            font-size: 0.95rem;
            margin-bottom: 0.25rem;
          }
          
          .reg-info p {
            font-size: 0.85rem;
            color: var(--text-tertiary);
            margin-bottom: 0.25rem;
          }
          
          .reg-date {
            font-size: 0.75rem;
            color: var(--text-tertiary);
          }
          
          .reg-status {
            min-width: 100px;
            text-align: right;
          }
          
          .checked-in {
            display: inline-flex;
            align-items: center;
            gap: 0.25rem;
            color: #10b981;
            font-size: 0.85rem;
          }
          
          .check-in-btn {
            padding: 0.5rem 1rem;
            background: rgba(99, 102, 241, 0.2);
            border: 1px solid rgba(99, 102, 241, 0.3);
            border-radius: 8px;
            color: #a5b4fc;
            font-size: 0.85rem;
            cursor: pointer;
          }
          
          .check-in-btn:hover {
            background: rgba(99, 102, 241, 0.3);
          }
        `}</style>
      </motion.div>
    </motion.div>
  );
};

export default HostDashboard;
