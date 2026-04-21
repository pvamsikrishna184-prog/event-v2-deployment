import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  motion, 
  AnimatePresence,
  useScroll,
  useTransform
} from 'framer-motion';
import { 
  ArrowLeft, 
  Send, 
  Users, 
  MoreVertical, 
  Info, 
  Paperclip, 
  Smile, 
  Phone, 
  Video, 
  Search,
  Star,
  Bell,
  Shield,
  Hash,
  AtSign
} from 'lucide-react';

// =============================================
// LIQUID GLASS CHAT COMPONENT
// =============================================

const CommunityChatPage = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);
  
  // State
  const [event, setEvent] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  // Scroll to bottom hook
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages, isTyping]);

  // Load Data
  useEffect(() => {
    // 1. Get Current User
    const userStr = localStorage.getItem('eventHorizonCurrentUser');
    if (userStr) {
      setCurrentUser(JSON.parse(userStr));
    } else {
      // Fallback if not logged in
      navigate('/'); 
      return;
    }

    // 2. Get Event Details
    const publicEvents = JSON.parse(localStorage.getItem('unstop_created_events') || '[]');
    // Prefer unified public events, use legacy dashboard key only as fallback.
    const dashboardEvents =
      publicEvents.length === 0 ? JSON.parse(localStorage.getItem('host_events') || '[]') : [];
    const seenEventIds = new Set();
    const allEvents = [...publicEvents, ...dashboardEvents].filter((evt) => {
      const dedupeKey = evt?.id || `${evt?.title || ''}-${evt?.date || ''}-${evt?.createdAt || ''}`;
      if (seenEventIds.has(dedupeKey)) return false;
      seenEventIds.add(dedupeKey);
      return true;
    });
    
    // Try finding in created events first, then mock data (simplified logic)
    const foundEvent = allEvents.find(e => e.id === eventId);
    
    // If not found in LS (because it was mock data in App.js), we might need to fetch it differently.
    // For this demo, we'll assume the event is passed or we create a fallback object
    let resolvedEvent;
    if (foundEvent) {
      resolvedEvent = foundEvent;
    } else {
      // Fallback for demo purposes if it's a mock event from App.js
      resolvedEvent = {
        id: eventId,
        title: 'Global AI Innovation Hackathon 2024',
        description: 'Discussion group for the hackathon.',
        image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        organizer: 'AI Innovation Foundation',
        participants: 2543
      };
    }
    setEvent(resolvedEvent);

    // 3. Load Messages
    loadMessages(eventId, resolvedEvent);

  }, [eventId, navigate]);

  useEffect(() => {
    const chatKey = `unstop_chat_${eventId}`;
    const handleStorageUpdate = (e) => {
      if (e.key === chatKey && e.newValue) {
        setMessages(JSON.parse(e.newValue));
      }
    };

    window.addEventListener('storage', handleStorageUpdate);
    return () => window.removeEventListener('storage', handleStorageUpdate);
  }, [eventId]);

  const loadMessages = (id, eventData) => {
    const storedMsgs = localStorage.getItem(`unstop_chat_${id}`);
    if (storedMsgs) {
      setMessages(JSON.parse(storedMsgs));
    } else {
      // Initial welcome message + first host message
      const hostId = eventData?.organizerId || `host-${id}`;
      const hostName = eventData?.organizer || 'Event Host';
      const hostAvatar = eventData?.organizerLogo || 'https://api.dicebear.com/7.x/avataaars/svg?seed=host';
      const now = Date.now();
      const welcomeMsg = [
        {
          id: 'sys-1',
          senderId: 'system',
          senderName: 'System',
          text: `Welcome to the community chat for this event! Be respectful and have fun.`,
          timestamp: new Date(now).toISOString(),
          type: 'system'
        },
        {
          id: `host-welcome-${id}`,
          senderId: hostId,
          senderName: hostName,
          senderAvatar: hostAvatar,
          text: `Hi everyone, I'm the host of ${eventData?.title || 'this event'}. Ask me anything here.`,
          timestamp: new Date(now + 1000).toISOString(),
          type: 'host'
        }
      ];
      setMessages(welcomeMsg);
      saveMessages(id, welcomeMsg);
    }
  };

  const saveMessages = (id, msgs) => {
    localStorage.setItem(`unstop_chat_${id}`, JSON.stringify(msgs));
    window.dispatchEvent(
      new CustomEvent('community-chat-updated', {
        detail: { eventId: id, totalMessages: msgs.length }
      })
    );
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || !currentUser) return;

    const newMessage = {
      id: `msg-${Date.now()}`,
      senderId: currentUser.id || currentUser.email, // Prefer id, fallback to email
      senderName: currentUser.name,
      senderAvatar: currentUser.avatar,
      text: inputMessage,
      timestamp: new Date().toISOString(),
      type: currentUser.userType === 'host' ? 'host' : 'attendee'
    };

    const updatedMessages = [...messages, newMessage];
    setMessages(updatedMessages);
    saveMessages(eventId, updatedMessages);
    setInputMessage('');
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    const today = new Date();
    if (date.toDateString() === today.toDateString()) return 'Today';
    return date.toLocaleDateString();
  };

  // Mock Participants for the sidebar
 

  if (!event || !currentUser) return <div className="loading-screen">Loading Community...</div>;

  return (
    <div className="community-chat-container">
      {/* Animated Background */}
      <div className="chat-bg-gradient"></div>
      <div className="chat-noise"></div>

      {/* Main Layout */}
      <div className="chat-layout">
        
        {/* Sidebar (Event Info & Participants) */}
        <motion.aside 
          className={`chat-sidebar ${sidebarOpen ? 'open' : 'closed'}`}
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
        >
          <div className="sidebar-header">
            <div className="event-cover" style={{ backgroundImage: `url(${event.image})` }}>
              <div className="cover-overlay"></div>
            </div>
            <div className="event-info-mini">
              <h3>{event.title}</h3>
              <div className="event-meta-mini">
                <Users size={14} />
                <span>{event.participants || 0} Members</span>
              </div>
            </div>
          </div>

          <div className="sidebar-section">
            <h4>Hosted By</h4>
            <div className="host-card-mini">
              <div className="avatar-ring">
                <img src="https://www.pngplay.com/wp-content/uploads/12/Aesthetic-Pfp-Transparent-Free-PNG.png" alt="Host" />
                <div className="status-dot online"></div>
              </div>
              <div>
                <strong>{event.organizer}</strong>
                <span>Event Organizer</span>
              </div>
            </div>
          </div>

          <div className="sidebar-section">
            <div className="section-header">
              <h4>Participants</h4>
              <button className="icon-btn"><Search size={14} /></button>
            </div>
           
          </div>
          
          <div className="sidebar-footer">
            <button className="leave-btn" onClick={() => navigate(-1)}>
              <ArrowLeft size={16} /> Leave Community
            </button>
          </div>
        </motion.aside>

        {/* Main Chat Area */}
        <main className="chat-main">
          {/* Chat Header */}
          <header className="chat-header">
            <div className="header-left">
              <button className="back-btn" onClick={() => navigate(-1)}>
                <ArrowLeft size={24} />
              </button>
              <div className="header-event-info">
                <div className="header-avatar-group">
                  <div className="avatar-stack">
                    <img src={event.image} alt="Event" />
                    <div className="more-indicator">+</div>
                  </div>
                </div>
                <div className="header-text">
                  <h2>{event.title}</h2>
                  <div className="typing-indicator">
                    <span className="pulse"></span>
                    <span className="pulse" style={{ animationDelay: '0.2s' }}></span>
                    <span className="pulse" style={{ animationDelay: '0.4s' }}></span>
                    <span style={{ marginLeft: '8px', color: 'rgba(255,255,255,0.6)' }}>Active Community</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="header-right">
              <button className="header-action-btn" title="Search Messages">
                <Search size={20} />
              </button>
              <button className="header-action-btn" title="Event Info">
                <Info size={20} />
              </button>
              <button className="header-action-btn" title="Pinned Messages">
                <Star size={20} />
              </button>
              <div className="header-divider"></div>
              <button className="header-action-btn primary" onClick={() => setSidebarOpen(!sidebarOpen)}>
                <Users size={20} />
              </button>
            </div>
          </header>

          {/* Messages Area */}
          <div className="messages-area">
            <div className="messages-container">
              <AnimatePresence initial={false}>
                {messages.map((msg, index) => {
                  const isMe = msg.senderId === currentUser.email;
                  const isHost = msg.type === 'host';
                  const isSystem = msg.type === 'system';
                  const showDate = index === 0 || formatDate(messages[index-1].timestamp) !== formatDate(msg.timestamp);

                  if (isSystem) {
                    return (
                      <motion.div 
                        key={msg.id} 
                        className="system-message-wrapper"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <span className="system-divider"></span>
                        <span className="system-text">{msg.text}</span>
                        <span className="system-divider"></span>
                      </motion.div>
                    );
                  }

                  return (
                    <div key={msg.id}>
                      {showDate && (
                        <div className="date-divider">
                          <span>{formatDate(msg.timestamp)}</span>
                        </div>
                      )}
                      <motion.div 
                        className={`message-row ${isMe ? 'outgoing' : 'incoming'}`}
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        {!isMe && (
                          <img 
                            src={msg.senderAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${msg.senderName}`} 
                            alt={msg.senderName} 
                            className="msg-avatar"
                          />
                        )}
                        <div className="message-content-wrapper">
                          {!isMe && (
                            <div className="msg-sender-name">
                              {msg.senderName} 
                              {isHost && <span className="host-badge"><Shield size={10} /> Host</span>}
                            </div>
                          )}
                          <div className={`message-bubble ${isMe ? 'outgoing' : 'incoming'} ${isHost && !isMe ? 'host-msg' : ''}`}>
                            <p>{msg.text}</p>
                            <div className="msg-meta">
                              <span className="msg-time">{formatTime(msg.timestamp)}</span>
                              {isMe && <Checkmark size={12} className="msg-status" />}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    </div>
                  );
                })}
              </AnimatePresence>
              {isTyping && (
                <div className="typing-indicator-bubble">
                  <div className="typing-dots">
                    <span></span><span></span><span></span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Input Area */}
          <div className="chat-input-area">
            <div className="input-container">
              <button className="input-action-btn">
                <PlusCircle size={22} />
              </button>
              
              <div className="input-wrapper">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(e)}
                  placeholder={`Message as ${currentUser.name}...`}
                  className="glass-input"
                />
                <div className="input-actions-right">
                  <button className="input-icon-btn"><Smile size={20} /></button>
                  <button className="input-icon-btn"><AtSign size={20} /></button>
                  <button className="input-icon-btn"><Hash size={20} /></button>
                </div>
              </div>

              <motion.button 
                className="send-btn"
                onClick={handleSendMessage}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                disabled={!inputMessage.trim()}
              >
                <Send size={20} className="send-icon" />
              </motion.button>
            </div>
          </div>
        </main>
      </div>

      {/* CSS Styles for Chat */}
      <style jsx>{`
        :root {
          --chat-bg: #0f172a;
          --glass-surface: rgba(255, 255, 255, 0.03);
          --glass-border: rgba(255, 255, 255, 0.08);
          --glass-highlight: rgba(255, 255, 255, 0.15);
          --primary-accent: #6366f1;
          --host-gradient: linear-gradient(135deg, #f59e0b 0%, #ef4444 100%);
          --me-gradient: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          --text-primary: #f8fafc;
          --text-secondary: #94a3b8;
        }

        .community-chat-container {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background: var(--chat-bg);
          z-index: 9999;
          overflow: hidden;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }

        .chat-bg-gradient {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: 
            radial-gradient(circle at 10% 20%, rgba(99, 102, 241, 0.15) 0%, transparent 40%),
            radial-gradient(circle at 90% 80%, rgba(139, 92, 246, 0.15) 0%, transparent 40%);
          z-index: 0;
        }

        .chat-noise {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.03'/%3E%3C/svg%3E");
          z-index: 0;
          pointer-events: none;
        }

        .chat-layout {
          position: relative;
          z-index: 1;
          display: flex;
          height: 100vh;
          width: 100%;
        }

        /* Sidebar */
        .chat-sidebar {
          width: 320px;
          background: rgba(15, 23, 42, 0.6);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border-right: 1px solid var(--glass-border);
          display: flex;
          flex-direction: column;
          transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .chat-sidebar.closed {
          width: 0;
          transform: translateX(-20px);
          opacity: 0;
        }

        .sidebar-header {
          position: relative;
          height: 160px;
        }

        .event-cover {
          width: 100%;
          height: 100%;
          background-size: cover;
          background-position: center;
        }

        .cover-overlay {
          width: 100%;
          height: 100%;
          background: linear-gradient(to bottom, transparent, var(--chat-bg));
        }

        .event-info-mini {
          position: absolute;
          bottom: 20px;
          left: 20px;
          right: 20px;
        }

        .event-info-mini h3 {
          font-size: 1.1rem;
          margin-bottom: 5px;
          text-shadow: 0 2px 4px rgba(0,0,0,0.5);
        }

        .event-meta-mini {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 0.85rem;
          color: var(--text-secondary);
        }

        .sidebar-section {
          padding: 20px;
          border-bottom: 1px solid var(--glass-border);
        }

        .sidebar-section h4 {
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: var(--text-secondary);
          margin-bottom: 15px;
        }

        .host-card-mini {
          display: flex;
          align-items: center;
          gap: 12px;
          background: var(--glass-surface);
          padding: 12px;
          border-radius: 12px;
          border: 1px solid var(--glass-border);
        }

        .avatar-ring {
          position: relative;
        }

        .avatar-ring img {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: 2px solid var(--primary-accent);
        }

        .status-dot {
          position: absolute;
          bottom: 2px;
          right: 2px;
          width: 10px;
          height: 10px;
          background: #10b981;
          border-radius: 50%;
          border: 2px solid var(--chat-bg);
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 15px;
        }

        .icon-btn {
          background: transparent;
          border: none;
          color: var(--text-secondary);
          cursor: pointer;
          padding: 4px;
          border-radius: 4px;
        }

        .icon-btn:hover {
          color: var(--text-primary);
          background: var(--glass-highlight);
        }

        .participants-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
          max-height: 300px;
          overflow-y: auto;
        }

        .participant-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 8px;
          border-radius: 8px;
          cursor: pointer;
          transition: background 0.2s;
        }

        .participant-item:hover {
          background: var(--glass-surface);
        }

        .avatar-container {
          position: relative;
        }

        .avatar-container img {
          width: 36px;
          height: 36px;
          border-radius: 50%;
        }

        .participant-info {
          display: flex;
          flex-direction: column;
        }

        .participant-info .name {
          font-size: 0.9rem;
          color: var(--text-primary);
        }

        .participant-info .role {
          font-size: 0.75rem;
          color: var(--text-secondary);
        }

        .sidebar-footer {
          margin-top: auto;
          padding: 20px;
        }

        .leave-btn {
          width: 100%;
          padding: 10px;
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.3);
          color: #fca5a5;
          border-radius: 8px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-size: 0.9rem;
          transition: all 0.2s;
        }

        .leave-btn:hover {
          background: rgba(239, 68, 68, 0.2);
        }

        /* Main Chat Area */
        .chat-main {
          flex: 1;
          display: flex;
          flex-direction: column;
          position: relative;
          background: rgba(15, 23, 42, 0.3);
        }

        .chat-header {
          height: 80px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 24px;
          background: rgba(15, 23, 42, 0.8);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid var(--glass-border);
          z-index: 10;
        }

        .back-btn {
          background: transparent;
          border: none;
          color: var(--text-secondary);
          margin-right: 16px;
          cursor: pointer;
        }

        .header-left {
          display: flex;
          align-items: center;
        }

        .header-event-info {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .header-avatar-group .avatar-stack {
          position: relative;
          width: 48px;
          height: 48px;
        }

        .header-avatar-group img {
          width: 100%;
          height: 100%;
          border-radius: 12px;
          object-fit: cover;
        }

        .more-indicator {
          position: absolute;
          bottom: -2px;
          right: -2px;
          background: var(--text-secondary);
          color: var(--chat-bg);
          font-size: 10px;
          font-weight: bold;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid var(--chat-bg);
        }

        .header-text h2 {
          font-size: 1.1rem;
          margin-bottom: 2px;
        }

        .typing-indicator {
          display: flex;
          align-items: center;
          font-size: 0.8rem;
          color: var(--text-secondary);
        }

        .pulse {
          width: 6px;
          height: 6px;
          background-color: #10b981;
          border-radius: 50%;
          animation: pulse 1.5s infinite ease-in-out;
        }

        @keyframes pulse {
          0%, 100% { transform: scale(0.8); opacity: 0.5; }
          50% { transform: scale(1.2); opacity: 1; }
        }

        .header-right {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .header-action-btn {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          background: var(--glass-surface);
          border: 1px solid var(--glass-border);
          color: var(--text-secondary);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s;
        }

        .header-action-btn:hover {
          background: var(--glass-highlight);
          color: var(--text-primary);
        }

        .header-divider {
          width: 1px;
          height: 24px;
          background: var(--glass-border);
          margin: 0 8px;
        }

        /* Messages */
        .messages-area {
          flex: 1;
          overflow-y: auto;
          position: relative;
          scroll-behavior: smooth;
        }

        .messages-area::-webkit-scrollbar {
          width: 6px;
        }
        
        .messages-area::-webkit-scrollbar-track {
          background: transparent;
        }
        
        .messages-area::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 3px;
        }

        .messages-container {
          padding: 24px;
          max-width: 1000px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .date-divider {
          display: flex;
          align-items: center;
          margin: 20px 0;
          color: var(--text-secondary);
          font-size: 0.75rem;
        }

        .date-divider::before, .date-divider::after {
          content: '';
          flex: 1;
          height: 1px;
          background: var(--glass-border);
        }

        .date-divider span {
          padding: 0 16px;
          background: rgba(15, 23, 42, 0.5);
          border-radius: 12px;
          backdrop-filter: blur(4px);
        }

        .message-row {
          display: flex;
          gap: 12px;
          max-width: 70%;
        }

        .message-row.incoming {
          align-self: flex-start;
        }

        .message-row.outgoing {
          align-self: flex-end;
          flex-direction: row-reverse;
        }

        .msg-avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          margin-top: 8px;
          border: 1px solid var(--glass-border);
        }

        .message-content-wrapper {
          display: flex;
          flex-direction: column;
        }

        .msg-sender-name {
          font-size: 0.8rem;
          color: var(--text-secondary);
          margin-bottom: 4px;
          margin-left: 4px;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .host-badge {
          display: flex;
          align-items: center;
          gap: 3px;
          background: rgba(245, 158, 11, 0.2);
          color: #fcd34d;
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 0.65rem;
          border: 1px solid rgba(245, 158, 11, 0.3);
        }

        .message-bubble {
          padding: 12px 16px;
          border-radius: 18px;
          font-size: 0.95rem;
          line-height: 1.5;
          position: relative;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }

        .message-bubble.incoming {
          background: var(--glass-surface);
          border: 1px solid var(--glass-border);
          border-bottom-left-radius: 4px;
          color: var(--text-primary);
        }

        .message-bubble.host-msg {
          border: 1px solid rgba(245, 158, 11, 0.3);
          background: rgba(245, 158, 11, 0.05);
        }

        .message-bubble.outgoing {
          background: var(--me-gradient);
          border: none;
          border-bottom-right-radius: 4px;
          color: white;
        }

        .msg-meta {
          display: flex;
          justify-content: flex-end;
          align-items: center;
          gap: 6px;
          margin-top: 4px;
          font-size: 0.7rem;
          opacity: 0.7;
        }

        .system-message-wrapper {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          margin: 20px 0;
        }

        .system-text {
          padding: 0 16px;
          font-size: 0.8rem;
          color: var(--text-secondary);
          background: rgba(15, 23, 42, 0.6);
          backdrop-filter: blur(4px);
          border-radius: 12px;
          z-index: 2;
        }

        .system-divider {
          flex: 1;
          height: 1px;
          background: var(--glass-border);
        }

        /* Input Area */
        .chat-input-area {
          padding: 24px;
          background: rgba(15, 23, 42, 0.8);
          backdrop-filter: blur(20px);
          border-top: 1px solid var(--glass-border);
        }

        .input-container {
          display: flex;
          align-items: flex-end;
          gap: 12px;
          max-width: 1000px;
          margin: 0 auto;
          background: var(--glass-surface);
          border: 1px solid var(--glass-border);
          border-radius: 24px;
          padding: 8px;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .input-container:focus-within {
          border-color: rgba(99, 102, 241, 0.5);
          box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1);
        }

        .input-action-btn {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: none;
          background: rgba(255, 255, 255, 0.05);
          color: var(--text-secondary);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
          flex-shrink: 0;
          margin-bottom: 2px;
        }

        .input-action-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          color: var(--text-primary);
          transform: rotate(90deg);
        }

        .input-wrapper {
          flex: 1;
          position: relative;
          display: flex;
          align-items: center;
          background: rgba(0, 0, 0, 0.2);
          border-radius: 18px;
          padding: 0 12px;
        }

        .glass-input {
          width: 100%;
          background: transparent;
          border: none;
          color: var(--text-primary);
          padding: 12px 0;
          font-size: 0.95rem;
          outline: none;
        }

        .glass-input::placeholder {
          color: var(--text-secondary);
        }

        .input-actions-right {
          display: flex;
          gap: 4px;
        }

        .input-icon-btn {
          background: transparent;
          border: none;
          color: var(--text-secondary);
          cursor: pointer;
          padding: 4px;
          border-radius: 4px;
          transition: color 0.2s;
        }

        .input-icon-btn:hover {
          color: var(--text-primary);
        }

        .send-btn {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          border: none;
          background: var(--me-gradient);
          color: white;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4);
          transition: all 0.2s;
          flex-shrink: 0;
        }

        .send-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none !important;
        }

        .send-btn:hover:not(:disabled) {
          box-shadow: 0 6px 16px rgba(99, 102, 241, 0.6);
        }
        
        @media (max-width: 768px) {
          .chat-sidebar {
            position: absolute;
            left: 0;
            top: 0;
            bottom: 0;
            z-index: 20;
            box-shadow: 10px 0 30px rgba(0,0,0,0.5);
          }
          
          .message-row {
            max-width: 85%;
          }
          
          .header-text h2 {
            font-size: 0.9rem;
          }
        }
      `}</style>
    </div>
  );
};

// Helper Icons
const MessageIcon = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
  </svg>
);

const Checkmark = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);

const PlusCircle = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <line x1="12" y1="8" x2="12" y2="16"></line>
    <line x1="8" y1="12" x2="16" y2="12"></line>
  </svg>
);

export default CommunityChatPage;
