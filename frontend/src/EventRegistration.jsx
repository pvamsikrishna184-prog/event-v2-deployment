import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  motion, 
  useScroll, 
  useTransform, 
  useSpring, 
  AnimatePresence,
  useMotionValue,
  useMotionTemplate
} from 'framer-motion';
import { 
  X, 
  ArrowRight, 
  CheckCircle, 
  Calendar, 
  MapPin, 
  User, 
  Users,
  Mail, 
  Phone, 
  Linkedin, 
  Github, 
  CreditCard,
  Ticket as TicketIcon,
  ChevronDown,
  Globe,
  Briefcase,
  Sparkles,
  Clock,
  Camera,
  ScanLine,
  Share2,
  Download,
  ShieldCheck,
  Loader2,
  HardDrive,
  Cpu,
  Activity
} from 'lucide-react';
import QRCode from 'qrcode';

// =============================================
// LIQUID GLASS THEME & STYLES
// =============================================

const glassTheme = {
  background: 'rgba(15, 23, 42, 0.95)',
  surface: 'rgba(255, 255, 255, 0.03)',
  surfaceHover: 'rgba(255, 255, 255, 0.07)',
  border: 'rgba(255, 255, 255, 0.1)',
  borderHighlight: 'rgba(139, 92, 246, 0.5)',
  primary: '#8b5cf6',
  secondary: '#ec4899',
  accent: '#06b6d4',
  text: '#f8fafc',
  textSecondary: '#94a3b8',
  error: '#ef4444',
  success: '#10b981',
  blur: '24px'
};

const registrationStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Space+Grotesk:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;700&display=swap');

  .registration-modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    z-index: 1000;
    background: rgba(0, 0, 0, 0.6);
    backdrop-filter: blur(8px);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    perspective: 2000px; 
  }

  .modal-content-wrapper {
    width: 90%;
    max-width: 1000px;
    height: 90vh;
    max-height: 800px;
    position: relative;
    display: flex;
    transform-style: preserve-3d;
  }

  /* --- 3D Ticket Container --- */
  .liquid-ticket-container {
    width: 100%;
    height: 100%;
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.01) 100%);
    border-radius: 32px;
    border: 1px solid ${glassTheme.borderHighlight};
    box-shadow: 
      0 25px 50px -12px rgba(0, 0, 0, 0.5),
      0 0 0 1px rgba(255, 255, 255, 0.05) inset;
    display: grid;
    grid-template-columns: 40% 60%;
    overflow: hidden;
    backdrop-filter: blur(${glassTheme.blur});
    -webkit-backdrop-filter: blur(${glassTheme.blur});
  }

  @media (max-width: 900px) {
    .liquid-ticket-container {
      grid-template-columns: 1fr;
      overflow-y: auto;
    }
  }

  /* --- Left Panel --- */
  .ticket-showcase {
    position: relative;
    background-size: cover;
    background-position: center;
    overflow: hidden;
  }

  .showcase-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(to bottom, rgba(15, 23, 42, 0.3), rgba(15, 23, 42, 0.9));
    z-index: 1;
    padding: 2.5rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .event-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 50px;
    color: #fff;
    font-size: 0.8rem;
    font-weight: 600;
    width: fit-content;
    backdrop-filter: blur(4px);
  }

  .showcase-title {
    font-family: 'Outfit', sans-serif;
    font-size: 2.5rem;
    font-weight: 700;
    color: #fff;
    line-height: 1.1;
    margin: 1.5rem 0;
    text-shadow: 0 4px 20px rgba(0,0,0,0.5);
  }

  .showcase-meta-item {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    color: ${glassTheme.textSecondary};
    font-size: 0.95rem;
    margin-bottom: 0.75rem;
  }

  /* --- Right Panel --- */
  .ticket-form-container {
    padding: 3rem;
    position: relative;
    overflow-y: auto;
    scrollbar-width: none;
  }
  
  .ticket-form-container::-webkit-scrollbar { display: none; }

  .close-modal-btn {
    position: absolute;
    top: 1.5rem;
    right: 1.5rem;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid ${glassTheme.border};
    color: ${glassTheme.textSecondary};
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.3s ease;
    z-index: 10;
  }

  .close-modal-btn:hover {
    background: ${glassTheme.error};
    border-color: ${glassTheme.error};
    color: white;
    transform: rotate(90deg);
  }

  .form-header { margin-bottom: 2.5rem; }

  .form-header h2 {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 2rem;
    font-weight: 700;
    background: linear-gradient(to right, #fff, #cbd5e1);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    margin-bottom: 0.5rem;
  }

  /* --- Floating Inputs --- */
  .input-group {
    position: relative;
    margin-bottom: 2rem;
  }

  .glass-input {
    width: 100%;
    background: transparent;
    border: none;
    border-bottom: 2px solid ${glassTheme.border};
    padding: 1rem 0.5rem 0.5rem;
    font-size: 1rem;
    color: ${glassTheme.text};
    font-family: 'Outfit', sans-serif;
    transition: all 0.3s ease;
    border-radius: 4px 4px 0 0;
  }

  .glass-input:focus {
    outline: none;
    border-bottom-color: ${glassTheme.primary};
    background: rgba(139, 92, 246, 0.05);
  }

  .input-label {
    position: absolute;
    left: 0.5rem;
    top: 1rem;
    color: ${glassTheme.textSecondary};
    font-size: 1rem;
    pointer-events: none;
    transition: all 0.3s ease;
  }

  .glass-input:focus ~ .input-label,
  .glass-input:not(:placeholder-shown) ~ .input-label {
    top: -0.5rem;
    font-size: 0.75rem;
    color: ${glassTheme.primary};
    font-weight: 600;
  }

  .input-icon {
    position: absolute;
    right: 0.5rem;
    top: 1rem;
    color: ${glassTheme.textSecondary};
    opacity: 0.5;
    transition: all 0.3s ease;
  }

  .glass-input:focus ~ .input-icon {
    opacity: 1;
    color: ${glassTheme.primary};
    transform: translateY(-2px);
  }

  .form-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2rem;
  }

  @media (max-width: 600px) { .form-row { grid-template-columns: 1fr; gap: 0; } }

  .submit-btn {
    width: 100%;
    padding: 1.2rem;
    margin-top: 1rem;
    background: linear-gradient(135deg, ${glassTheme.primary}, ${glassTheme.secondary});
    border: none;
    border-radius: 16px;
    color: white;
    font-size: 1.1rem;
    font-weight: 600;
    font-family: 'Space Grotesk', sans-serif;
    cursor: pointer;
    position: relative;
    overflow: hidden;
    transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    box-shadow: 0 10px 20px -5px rgba(139, 92, 246, 0.4);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 1rem;
  }

  .submit-btn::before {
    content: '';
    position: absolute;
    top: 0; left: -100%; width: 100%; height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
    transition: 0.5s;
  }

  .submit-btn:hover {
    transform: translateY(-3px) scale(1.01);
    box-shadow: 0 15px 30px -5px rgba(236, 72, 153, 0.5);
  }

  .submit-btn:hover::before { left: 100%; }

  /* --- Success Ticket --- */
  .success-view {
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    padding: 2rem;
    position: relative;
  }

  .success-ticket {
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid ${glassTheme.borderHighlight};
    border-radius: 24px;
    padding: 2rem;
    width: 100%;
    max-width: 400px;
    position: relative;
    overflow: hidden;
    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
  }

  .success-ticket::after {
    content: '';
    position: absolute;
    inset: 0;
    background-image: radial-gradient(${glassTheme.primary} 1px, transparent 1px);
    background-size: 20px 20px;
    opacity: 0.1;
    pointer-events: none;
  }

  .qr-container {
    width: 150px;
    height: 150px;
    margin: 1.5rem auto;
    position: relative;
    cursor: pointer;
    transition: transform 0.3s ease;
  }

  .qr-container:hover {
    transform: scale(1.05);
  }

  .qr-code {
    width: 100%;
    height: 100%;
    border-radius: 12px;
    box-shadow: 0 0 20px rgba(255,255,255,0.1);
  }

  .scan-line {
    position: absolute;
    width: 100%;
    height: 2px;
    background: ${glassTheme.error};
    animation: scan 2s infinite linear;
    box-shadow: 0 0 10px ${glassTheme.error};
    pointer-events: none;
  }

  @keyframes scan {
    0% { top: 0; opacity: 0; }
    10% { opacity: 1; }
    90% { opacity: 1; }
    100% { top: 100%; opacity: 0; }
  }

  .qr-tooltip {
    position: absolute;
    bottom: -30px;
    left: 50%;
    transform: translateX(-50%);
    background: rgba(0,0,0,0.8);
    color: white;
    padding: 4px 8px;
    border-radius: 8px;
    font-size: 12px;
    white-space: nowrap;
    opacity: 0;
    transition: opacity 0.3s ease;
    pointer-events: none;
  }

  .qr-container:hover .qr-tooltip {
    opacity: 1;
  }

  .ticket-hologram {
    position: absolute;
    inset: 0;
    background: linear-gradient(45deg, transparent 40%, rgba(255,255,255,0.1) 50%, transparent 60%);
    z-index: 10;
    pointer-events: none;
    animation: hologram 3s infinite;
  }

  @keyframes hologram {
    0% { transform: translateX(-100%) skewX(-15deg); }
    100% { transform: translateX(100%) skewX(-15deg); }
  }

  /* --- Processing Overlay Styles --- */
  .processing-overlay {
    position: absolute;
    inset: 0;
    background: rgba(15, 23, 42, 0.95);
    backdrop-filter: blur(20px);
    z-index: 50;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    border-radius: 24px;
    color: white;
    font-family: 'JetBrains Mono', monospace;
  }

  .progress-container {
    width: 80%;
    height: 4px;
    background: rgba(255,255,255,0.1);
    border-radius: 4px;
    margin-top: 1.5rem;
    position: relative;
    overflow: hidden;
  }

  .progress-bar {
    height: 100%;
    background: linear-gradient(90deg, ${glassTheme.primary}, ${glassTheme.accent});
    width: 0%;
    transition: width 0.1s linear;
    box-shadow: 0 0 10px ${glassTheme.primary};
  }

  .system-text {
    font-size: 0.8rem;
    margin-top: 1rem;
    color: ${glassTheme.accent};
    text-transform: uppercase;
    letter-spacing: 1px;
  }

  /* Ticket View Modal */
  .ticket-view-modal {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: rgba(0, 0, 0, 0.9);
    z-index: 2000;
    display: flex;
    align-items: center;
    justify-content: center;
    backdrop-filter: blur(10px);
  }

  .ticket-view-content {
    max-width: 90%;
    max-height: 90%;
    position: relative;
  }

  .close-view-btn {
    position: absolute;
    top: 20px;
    right: 20px;
    background: rgba(255,255,255,0.1);
    border: none;
    border-radius: 50%;
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: white;
    transition: all 0.3s ease;
  }

  .close-view-btn:hover {
    background: ${glassTheme.error};
    transform: rotate(90deg);
  }
`;

// =============================================
// SUB-COMPONENTS
// =============================================

const TiltCard = ({ children, mouseX, mouseY }) => {
  const ref = useRef(null);
  
  const rotateX = useTransform(mouseY, [-0.5, 0.5], [5, -5]);
  const rotateY = useTransform(mouseX, [-0.5, 0.5], [-5, 5]);

  return (
    <motion.div
      ref={ref}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      className="modal-content-wrapper"
    >
      {children}
    </motion.div>
  );
};

// High-Fidelity Processing Overlay Component
const ProcessingOverlay = ({ progress, status, onComplete }) => {
  return (
    <div className="processing-overlay">
      <div style={{ position: 'relative', width: 60, height: 60, marginBottom: '20px' }}>
        <motion.div
          style={{
            position: 'absolute', inset: 0,
            border: '2px solid rgba(255,255,255,0.1)',
            borderTopColor: glassTheme.primary,
            borderRadius: '50%'
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
        />
        <div style={{ position: 'absolute', inset: 12, background: glassTheme.secondary, borderRadius: '50%', opacity: 0.2 }} />
      </div>

      <h2 style={{ fontSize: '1.2rem', fontWeight: '700', margin: 0 }}>{Math.round(progress)}%</h2>
      
      <div className="progress-container">
        <motion.div 
          className="progress-bar" 
          initial={{ width: "0%" }}
          animate={{ width: `${progress}%` }}
        />
      </div>

      <div className="system-text">
        <Activity size={12} style={{ display: 'inline', marginRight: '5px' }} />
        {status}
      </div>
    </div>
  );
};

// QR Code Component with Tooltip
// QR Code Component with URL-based scanning
const QRCodeDisplay = ({ ticketData, onQRClick }) => {
  const [qrCodeUrl, setQrCodeUrl] = useState('');

  useEffect(() => {
    // Generate QR code with URL to ticket view page
    const generateQR = async () => {
      try {
        // Create URL that points to the ticket view page
        const ticketViewUrl = `${window.location.origin}/ticket/${ticketData.ticketId}`;
        
        // Generate QR code as data URL
        const qrDataUrl = await QRCode.toDataURL(ticketViewUrl, {
          width: 200,
          margin: 2,
          errorCorrectionLevel: 'H', // High error correction for better scanning
          color: {
            dark: '#000000',
            light: '#ffffff'
          }
        });
        setQrCodeUrl(qrDataUrl);
      } catch (error) {
        console.error('Error generating QR code:', error);
      }
    };

    if (ticketData) {
      generateQR();
    }
  }, [ticketData]);

  return (
    <div className="qr-container" onClick={() => onQRClick(ticketData)}>
      {qrCodeUrl && (
        <img src={qrCodeUrl} alt="Scan to view ticket" className="qr-code" />
      )}
      <div className="scan-line"></div>
      <div className="qr-tooltip">
        Scan with phone camera to view ticket
      </div>
    </div>
  );
};
// Ticket View Modal Component
const TicketViewModal = ({ ticketData, onClose }) => {
  const [ticketImageUrl, setTicketImageUrl] = useState('');

  useEffect(() => {
    // Generate the full ticket image when modal opens
    const generateTicketImage = async () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      const width = 800;
      const height = 1200;
      canvas.width = width;
      canvas.height = height;

      // Draw ticket background
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, '#1e1b4b');
      gradient.addColorStop(1, '#0f172a');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // Draw decorative elements
      ctx.globalAlpha = 0.1;
      ctx.beginPath();
      ctx.arc(100, 100, 200, 0, Math.PI * 2);
      ctx.fillStyle = '#ec4899';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(700, 1100, 300, 0, Math.PI * 2);
      ctx.fillStyle = '#8b5cf6';
      ctx.fill();
      ctx.globalAlpha = 1.0;

      // Draw border
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 20;
      ctx.strokeRect(40, 40, width - 80, height - 80);

      // Header
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 60px "Outfit", sans-serif';
      ctx.fillText('ADMIT ONE', 80, 120);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '30px "Outfit", sans-serif';
      ctx.fillText('DIGITAL PASS', 80, 170);

      // Event Title
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 50px "Outfit", sans-serif';
      const titleWords = ticketData.eventTitle.split(' ');
      let line = '';
      let y = 350;
      for(let n = 0; n < titleWords.length; n++) {
          const testLine = line + titleWords[n] + ' ';
          const metrics = ctx.measureText(testLine);
          if (metrics.width > width - 160 && n > 0) {
              ctx.fillText(line, 80, y);
              line = titleWords[n] + ' ';
              y += 70;
          } else {
              line = testLine;
          }
      }
      ctx.fillText(line, 80, y);

      // Attendee Details
      y += 120;
      ctx.fillStyle = glassTheme.accent;
      ctx.font = '30px "Outfit", sans-serif';
      ctx.fillText(`ATTENDEE: ${ticketData.attendeeName}`, 80, y);
      
      y += 50;
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText(`EMAIL: ${ticketData.email}`, 80, y);

      // Generate QR code for the ticket
      const qrDataUrl = await QRCode.toDataURL(JSON.stringify(ticketData), {
        width: 200,
        margin: 2
      });
      
      // Load and draw QR code
      const qrImage = new Image();
      qrImage.onload = () => {
        ctx.drawImage(qrImage, 80, y + 60, 200, 200);
        
        // Footer
        ctx.fillStyle = '#64748b';
        ctx.font = '24px "JetBrains Mono", monospace';
        ctx.fillText(`DATE: ${ticketData.eventDate}`, 80, height - 100);
        ctx.fillText(`LOC: ${ticketData.eventLocation}`, 80, height - 60);
        ctx.fillText(`ID: ${ticketData.ticketId}`, 80, height - 20);
        
        // Convert to data URL
        setTicketImageUrl(canvas.toDataURL('image/png'));
      };
      qrImage.src = qrDataUrl;
    };

    if (ticketData) {
      generateTicketImage();
    }
  }, [ticketData]);

  return (
    <div className="ticket-view-modal" onClick={onClose}>
      <div className="ticket-view-content" onClick={(e) => e.stopPropagation()}>
        {ticketImageUrl && (
          <img src={ticketImageUrl} alt="Full Ticket" style={{ maxWidth: '100%', maxHeight: '90vh', borderRadius: '16px' }} />
        )}
        <button className="close-view-btn" onClick={onClose}>
          <X size={24} />
        </button>
      </div>
    </div>
  );
};

const SuccessTicket = ({ event, userData, onDownload, onClose, isProcessing, processingStatus, processingProgress }) => {
  const [showTicketView, setShowTicketView] = useState(false);
  const [ticketData, setTicketData] = useState(null);

  // Generate ticket data when component mounts
  useEffect(() => {
    const resolvedTicketId =
      userData.ticketId || `${event.id.toUpperCase()}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

    setTicketData({
      ticketId: resolvedTicketId,
      eventId: event.id,
      eventTitle: event.title,
      eventDate: event.date,
      eventLocation: event.location,
      eventOrganizer: event.organizer,
      attendeeName: `${userData.firstName} ${userData.lastName}`,
      email: userData.email,
      phone: userData.phone,
      college: userData.college || '',
      registeredAt: userData.registeredAt || new Date().toISOString()
    });
  }, [event, userData]);

  const handleQRClick = (data) => {
    setShowTicketView(true);
  };

  return (
    <>
      <div className="success-view">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", duration: 0.8 }}
          className="success-ticket"
        >
          {/* Processing Layer */}
          <AnimatePresence>
            {isProcessing && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }}
                className="processing-overlay"
              >
                <ProcessingOverlay 
                  progress={processingProgress} 
                  status={processingStatus} 
                />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="ticket-hologram"></div>
          <div style={{ position: 'relative', zIndex: 2 }}>
            <div style={{ color: glassTheme.success, marginBottom: '1rem' }}>
              <CheckCircle size={48} />
            </div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>You're Registered!</h2>
            <p style={{ color: glassTheme.textSecondary, marginBottom: '1.5rem' }}>
              Ticket Issued: <strong>{userData.firstName} {userData.lastName}</strong>
            </p>
            
            {ticketData && (
              <QRCodeDisplay 
                ticketData={ticketData} 
                onQRClick={handleQRClick}
              />
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: glassTheme.text, marginBottom: '0.5rem', marginTop: '1rem' }}>
              <span>{event.date}</span>
              <span style={{ fontWeight: 700 }}>CONFIRMED</span>
            </div>
            <div style={{ fontSize: '0.8rem', color: glassTheme.textSecondary, textAlign: 'center', marginTop: '1rem' }}>
              ID: {ticketData?.ticketId || `${event.id.toUpperCase()}-${Math.floor(Math.random() * 10000)}`}
            </div>
            <div style={{ fontSize: '0.7rem', color: glassTheme.textSecondary, textAlign: 'center', marginTop: '0.5rem' }}>
              Scan QR code to view full ticket
            </div>
          </div>
        </motion.div>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem', width: '100%', maxWidth: '400px' }}>
          <button onClick={onClose} className="submit-btn" style={{ background: 'rgba(255,255,255,0.1)' }}>
            Close
          </button>
          <button onClick={onDownload} className="submit-btn" style={{ background: 'rgba(255,255,255,0.1)' }}>
            <Download size={20} /> Save Ticket
          </button>
        </div>
      </div>

      {showTicketView && ticketData && (
        <TicketViewModal 
          ticketData={ticketData}
          onClose={() => setShowTicketView(false)}
        />
      )}
    </>
  );
};

// =============================================
// MAIN COMPONENT: EventRegistration
// =============================================

const EventRegistration = ({ event, onClose, currentUser, onRegistered }) => {
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Download State
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [processingStatus, setProcessingStatus] = useState("Initializing...");
  
  // Store user data locally for the ticket display
  const [userData, setUserData] = useState({});

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const handleMouseMove = ({ clientX, clientY, currentTarget }) => {
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    const xPct = (clientX - left) / width - 0.5;
    const yPct = (clientY - top) / height - 0.5;
    mouseX.set(xPct);
    mouseY.set(yPct);
  };

  const handleReset = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  // --- 1. DATA STORAGE LOGIC ---
  const handleStoreData = (formData, providedTicketId = null) => {
    try {
      const existingRegistrations = JSON.parse(localStorage.getItem('unstop_registrations')) || [];
      const ticketId =
        providedTicketId || `${event.id.toUpperCase()}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
      const hostEmailIdentity = String(event?.hostEmail || event?.organizerEmail || '').trim().toLowerCase();
      const hostIdIdentity = String(event?.hostId || event?.organizerId || '').trim().toLowerCase();
      const hostIdentities = [hostEmailIdentity, hostIdIdentity].filter(
        (value, index, self) => value && self.indexOf(value) === index
      );
      const hostRegistrationsKeys =
        hostIdentities.length > 0
          ? hostIdentities.map((identity) => `host_registrations::${identity}`)
          : ['host_registrations'];
      const primaryHostRegistrationsKey = hostRegistrationsKeys[0];
      const existingHostRegistrations =
        JSON.parse(localStorage.getItem(primaryHostRegistrationsKey)) || [];
      const attendeeName = `${formData.firstName || ''} ${formData.lastName || ''}`.trim();
      const attendeeId = currentUser?.id || currentUser?.email || formData.email;
      const now = new Date().toISOString();
      const ticketPrice = Number(event?.fee ?? event?.price ?? 0) || 0;
      
      const newRegistration = {
        id: crypto.randomUUID(),
        ticketId,
        attendeeId,
        name: attendeeName,
        avatar: currentUser?.avatar || '',
        eventId: event.id,
        eventTitle: event.title,
        eventDate: event.date,
        registeredAt: now,
        createdAt: now,
        ticketType: ticketPrice > 0 ? 'Paid' : 'Free',
        amount: ticketPrice,
        status: 'confirmed',
        checkedIn: false,
        hostEmail: hostEmailIdentity,
        hostId: hostIdIdentity,
        ...formData,
        timestamp: now
      };

      const isAlreadyRegistered = existingRegistrations.some(
        (reg) =>
          reg.eventId === event.id &&
          (reg.attendeeId === attendeeId || reg.email === formData.email)
      );

      if (!isAlreadyRegistered) {
        existingRegistrations.push(newRegistration);
      }
      localStorage.setItem('unstop_registrations', JSON.stringify(existingRegistrations));

      const hostAlreadyHasRegistration = existingHostRegistrations.some(
        (reg) =>
          reg.eventId === event.id &&
          (reg.attendeeId === attendeeId || reg.email === formData.email)
      );
      if (!hostAlreadyHasRegistration) {
        existingHostRegistrations.push(newRegistration);
      }
      hostRegistrationsKeys.forEach((storageKey) => {
        localStorage.setItem(storageKey, JSON.stringify(existingHostRegistrations));
      });

      const countForEvent = existingHostRegistrations.filter((reg) => reg.eventId === event.id).length;
      const syncEventCount = (storageKey) => {
        const savedEvents = JSON.parse(localStorage.getItem(storageKey)) || [];
        if (!Array.isArray(savedEvents) || savedEvents.length === 0) return;
        const updatedEvents = savedEvents.map((savedEvent) => {
          if (savedEvent.id !== event.id) return savedEvent;
          return {
            ...savedEvent,
            registrations: countForEvent,
            registrationCount: countForEvent
          };
        });
        localStorage.setItem(storageKey, JSON.stringify(updatedEvents));
      };

      if (hostIdentities.length > 0) {
        hostIdentities.forEach((identity) => syncEventCount(`host_events::${identity}`));
      } else {
        syncEventCount('host_events');
      }
      syncEventCount('unstop_created_events');

      window.dispatchEvent(new Event('events-updated'));
      window.dispatchEvent(new Event('registrations-updated'));

      console.log("✅ Data securely stored in LocalStorage:", newRegistration);
      return { registration: newRegistration, isAlreadyRegistered };
    } catch (error) {
      console.error("❌ Error storing data:", error);
      return { registration: null, isAlreadyRegistered: false };
    }
  };

   const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    // 1. Capture form data
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    // 2. Prepare the payload
    const payload = {
      ...data, // includes firstName, lastName, email, etc.
      eventId: event.id,
      eventTitle: event.title
    };

    try {
      // 3. Send data to the PYTHON Backend (Port 5000)
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
      const response = await fetch(`${API_BASE_URL}/api/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (response.ok && result.success) {
        // SUCCESS! Data is in MySQL via Python.
        setIsLoading(false);
        
        // Optional: Keep local storage logic
        const localResult = handleStoreData(data, result.ticket_id);
        const resolvedTicketId =
          result.ticket_id ||
          localResult?.registration?.ticketId ||
          `${event.id.toUpperCase()}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

        setUserData({
          ...data,
          ticketId: resolvedTicketId,
          registeredAt: localResult?.registration?.registeredAt || new Date().toISOString()
        });
        
        if (typeof onRegistered === 'function') {
          onRegistered({
            eventId: event.id,
            registration: localResult?.registration || null,
            isAlreadyRegistered: Boolean(localResult?.isAlreadyRegistered)
          });
        }
        setIsSuccess(true);
      } else {
        // Error handling
        alert('Registration failed: ' + (result.message || 'Unknown error'));
        setIsLoading(false);
      }

    } catch (error) {
      console.error('Network error:', error);
      alert('Could not connect to the Python server. Make sure "python app.py" is running!');
      setIsLoading(false);
    }
  };
  
  // --- 2. CANVAS DOWNLOAD LOGIC ---
  const handleDownload = () => {
    setIsProcessing(true);
    setProcessingProgress(0);
    const steps = [
      { pct: 20, text: "Encrypting User Data..." },
      { pct: 45, text: "Rendering Vector Graphics..." },
      { pct: 70, text: "Generating High-Res QR..." },
      { pct: 90, text: "Finalizing Ticket..." },
      { pct: 100, text: "Complete" }
    ];

    let currentStep = 0;

    const interval = setInterval(() => {
      if (currentStep < steps.length) {
        setProcessingProgress(steps[currentStep].pct);
        setProcessingStatus(steps[currentStep].text);
        currentStep++;
      } else {
        clearInterval(interval);
        generateTicketImage(); // Trigger Canvas Draw
        setTimeout(() => {
            setIsProcessing(false);
        }, 500);
      }
    }, 600); // 3 seconds total processing time
  };

  const generateTicketImage = () => {
    // Create a temporary canvas element
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    // Set high resolution for print quality
    const width = 800;
    const height = 1200;
    canvas.width = width;
    canvas.height = height;

    // 1. Draw Background (Liquid Glass Gradient)
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, '#1e1b4b'); // Deep Indigo
    gradient.addColorStop(1, '#0f172a'); // Slate 900
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // 2. Draw decorative circles/orbs (Aesthetic touch)
    ctx.globalAlpha = 0.1;
    ctx.beginPath();
    ctx.arc(100, 100, 200, 0, Math.PI * 2);
    ctx.fillStyle = '#ec4899'; // Pink orb
    ctx.fill();
    ctx.beginPath();
    ctx.arc(700, 1100, 300, 0, Math.PI * 2);
    ctx.fillStyle = '#8b5cf6'; // Purple orb
    ctx.fill();
    ctx.globalAlpha = 1.0;

    // 3. Draw Border
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 20;
    ctx.strokeRect(40, 40, width - 80, height - 80);

    // 4. Draw Header Text
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 60px "Outfit", sans-serif';
    ctx.fillText('ADMIT ONE', 80, 120);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '30px "Outfit", sans-serif';
    ctx.fillText('DIGITAL PASS', 80, 170);

    // 5. Draw Event Title
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 50px "Outfit", sans-serif';
    // Simple word wrap logic
    const titleWords = event.title.split(' ');
    let line = '';
    let y = 350;
    for(let n = 0; n < titleWords.length; n++) {
        const testLine = line + titleWords[n] + ' ';
        const metrics = ctx.measureText(testLine);
        if (metrics.width > width - 160 && n > 0) {
            ctx.fillText(line, 80, y);
            line = titleWords[n] + ' ';
            y += 70;
        } else {
            line = testLine;
        }
    }
    ctx.fillText(line, 80, y);

    // 6. Draw User Details
    y += 120;
    ctx.fillStyle = glassTheme.accent;
    ctx.font = '30px "Outfit", sans-serif';
    ctx.fillText(`ATTENDEE: ${userData.firstName} ${userData.lastName}`, 80, y);
    
    y += 50;
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(`EMAIL: ${userData.email}`, 80, y);

    // 7. Generate and Draw QR Code
    const ticketId =
      userData.ticketId || `${event.id.toUpperCase()}-${Math.floor(Math.random() * 1000000)}`;
    const ticketData = {
      ticketId,
      eventId: event.id,
      eventTitle: event.title,
      eventDate: event.date,
      eventLocation: event.location,
      attendeeName: `${userData.firstName} ${userData.lastName}`,
      email: userData.email,
      phone: userData.phone,
      college: userData.college || '',
      registeredAt: userData.registeredAt || new Date().toISOString()
    };

    // Generate QR code asynchronously and draw it
    QRCode.toDataURL(JSON.stringify(ticketData), {
      width: 200,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#ffffff'
      }
    }).then(qrDataUrl => {
      const qrImage = new Image();
      qrImage.onload = () => {
        ctx.drawImage(qrImage, 80, y + 60, 200, 200);

        // 8. Draw Footer Info
        ctx.fillStyle = '#64748b';
        ctx.font = '24px "JetBrains Mono", monospace';
        ctx.fillText(`DATE: ${event.date}`, 80, height - 100);
        ctx.fillText(`LOC: ${event.location}`, 80, height - 60);
        ctx.fillText(`ID: ${ticketId}`, 80, height - 20);

        // Convert canvas to image and trigger download
        const dataUrl = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.download = `Ticket-${event.id}.png`;
        link.href = dataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      };
      qrImage.src = qrDataUrl;
    });
  };

  return (
    <>
      <style>{registrationStyles}</style>
      <AnimatePresence>
        <motion.div 
          className="registration-modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleReset}
        >
          
          <TiltCard mouseX={mouseX} mouseY={mouseY}>
            <motion.div 
              className="liquid-ticket-container"
              initial={{ y: 50, opacity: 0, rotateX: 10 }}
              animate={{ y: 0, opacity: 1, rotateX: 0 }}
              exit={{ y: 50, opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.5, type: "spring" }}
            >
              {/* Left Panel: Event Showcase */}
              <div 
                className="ticket-showcase"
                style={{ backgroundImage: `url(${event.image})` }}
              >
                <div className="showcase-overlay">
                  <div>
                    <span className="event-badge">
                      <Sparkles size={14} /> Featured Event
                    </span>
                    <h1 className="showcase-title">{event.title}</h1>
                    <div className="showcase-meta-item">
                      <MapPin size={18} />
                      {event.location}
                    </div>
                    <div className="showcase-meta-item">
                      <Calendar size={18} />
                      {event.date}
                    </div>
                    <div className="showcase-meta-item">
                      <Users size={18} />
                      Hosted by {event.organizer}
                    </div>
                  </div>
                  
                  <div style={{ opacity: 0.6, fontSize: '0.8rem' }}>
                    <Globe size={16} style={{display:'inline', marginRight:'8px'}} />
                    Unstop Community Verified
                  </div>
                </div>
                
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(90deg, transparent, rgba(15,23,42,1))',
                  zIndex: 0
                }} />
              </div>

              {/* Right Panel: Form or Success */}
              <div className="ticket-form-container">
                <button className="close-modal-btn" onClick={onClose}>
                  <X size={20} />
                </button>

                {!isSuccess ? (
                  <>
                    <div className="form-header">
                      <h2>Secure Your Spot</h2>
                      <p style={{ color: glassTheme.textSecondary }}>
                        Fill in your details to register for {event.category}. 
                        Limited seats available.
                      </p>
                    </div>

                    <form onSubmit={handleSubmit}>
                      <div className="form-row">
                        <div className="input-group">
                          <input
                            name="firstName"
                            type="text"
                            className="glass-input"
                            placeholder=" "
                            defaultValue={currentUser?.name?.split(' ')?.[0] || ''}
                            required
                          />
                          <label className="input-label">First Name</label>
                          <User size={18} className="input-icon" />
                        </div>
                        <div className="input-group">
                          <input
                            name="lastName"
                            type="text"
                            className="glass-input"
                            placeholder=" "
                            defaultValue={currentUser?.name?.split(' ')?.slice(1).join(' ') || ''}
                            required
                          />
                          <label className="input-label">Last Name</label>
                          <User size={18} className="input-icon" />
                        </div>
                      </div>

                      <div className="form-row">
                        <div className="input-group">
                          <input
                            name="email"
                            type="email"
                            className="glass-input"
                            placeholder=" "
                            defaultValue={currentUser?.email || ''}
                            required
                          />
                          <label className="input-label">Email Address</label>
                          <Mail size={18} className="input-icon" />
                        </div>
                        <div className="input-group">
                          <input name="phone" type="tel" className="glass-input" placeholder=" " required />
                          <label className="input-label">Phone Number</label>
                          <Phone size={18} className="input-icon" />
                        </div>
                      </div>

                      <div className="input-group">
                        <input name="college" type="text" className="glass-input" placeholder=" " />
                        <label className="input-label">College / Organization Name</label>
                        <Briefcase size={18} className="input-icon" />
                      </div>

                      <div className="form-row">
                        <div className="input-group">
                          <input name="linkedin" type="url" className="glass-input" placeholder=" " />
                          <label className="input-label">LinkedIn Profile (Optional)</label>
                          <Linkedin size={18} className="input-icon" />
                        </div>
                        <div className="input-group">
                          <input name="github" type="url" className="glass-input" placeholder=" " />
                          <label className="input-label">GitHub / Portfolio</label>
                          <Github size={18} className="input-icon" />
                        </div>
                      </div>
                      
                      <div style={{ 
                        display: 'flex', 
                        gap: '1rem', 
                        margin: '1.5rem 0', 
                        padding: '1rem', 
                        background: 'rgba(0,0,0,0.2)', 
                        borderRadius: '12px',
                        alignItems: 'center',
                        border: '1px solid rgba(255,255,255,0.05)'
                      }}>
                        <ShieldCheck size={20} style={{ color: glassTheme.success }} />
                        <p style={{ fontSize: '0.8rem', color: glassTheme.textSecondary, lineHeight: '1.4' }}>
                          Your data is encrypted and secure. By registering, you agree to share your basic profile with the event organizers.
                        </p>
                      </div>

                      <button type="submit" className="submit-btn" disabled={isLoading}>
                        {isLoading ? (
                          <>
                            <Loader2 size={20} className="animate-spin" /> Processing...
                          </>
                        ) : (
                          <>
                            Complete Registration <ArrowRight size={20} />
                          </>
                        )}
                      </button>
                    </form>
                  </>
                ) : (
                  <SuccessTicket 
                    event={event} 
                    userData={userData}
                    onClose={onClose}
                    onDownload={handleDownload}
                    isProcessing={isProcessing}
                    processingStatus={processingStatus}
                    processingProgress={processingProgress}
                  />
                )}
              </div>
            </motion.div>
          </TiltCard>
        </motion.div>
      </AnimatePresence>
    </>
  );
};

export default EventRegistration;
