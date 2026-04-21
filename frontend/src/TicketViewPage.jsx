import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle, Calendar, MapPin, User, Mail, Phone, Briefcase, Download, X } from 'lucide-react';
import QRCode from 'qrcode';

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

const TicketViewPage = () => {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  const [ticketData, setTicketData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Retrieve ticket data from localStorage or backend
    const loadTicket = async () => {
      try {
        // First try to get from localStorage
        const registrations = JSON.parse(localStorage.getItem('unstop_registrations')) || [];
        const ticket = registrations.find(reg => reg.id === ticketId || 
          `${reg.eventId.toUpperCase()}-${reg.id.slice(0, 6)}` === ticketId);
        
        if (ticket) {
          setTicketData({
            ticketId: `${ticket.eventId.toUpperCase()}-${ticket.id.slice(0, 6)}`,
            eventId: ticket.eventId,
            eventTitle: ticket.eventTitle,
            eventDate: ticket.eventDate,
            eventLocation: ticket.eventLocation || ticket.location,
            eventOrganizer: ticket.hostEmail || 'Event Organizer',
            attendeeName: ticket.name || `${ticket.firstName} ${ticket.lastName}`,
            email: ticket.email,
            phone: ticket.phone,
            college: ticket.college || '',
            registeredAt: ticket.registeredAt,
            status: ticket.status || 'confirmed'
          });
        } else {
          // If not found in localStorage, try to fetch from backend
          const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
          const response = await fetch(`${API_BASE_URL}/api/ticket/${ticketId}`);
          const data = await response.json();
          if (data.success) {
            setTicketData(data.ticket);
          } else {
            setError('Ticket not found');
          }
        }
        setLoading(false);
      } catch (err) {
        console.error('Error loading ticket:', err);
        setError('Failed to load ticket');
        setLoading(false);
      }
    };

    loadTicket();
  }, [ticketId]);

  const handleDownload = async () => {
    if (!ticketData) return;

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

    if (ticketData.phone) {
      y += 50;
      ctx.fillText(`PHONE: ${ticketData.phone}`, 80, y);
    }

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
      
      // Convert canvas to image and trigger download
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `Ticket-${ticketData.ticketId}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };
    qrImage.src = qrDataUrl;
  };

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #1e1b4b, #0f172a)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '60px',
            height: '60px',
            border: '3px solid rgba(255,255,255,0.1)',
            borderTopColor: '#8b5cf6',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 20px'
          }} />
          <p>Loading your ticket...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #1e1b4b, #0f172a)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white'
      }}>
        <div style={{ textAlign: 'center' }}>
          <X size={48} style={{ color: '#ef4444', marginBottom: '20px' }} />
          <h2>Ticket Not Found</h2>
          <p>{error}</p>
          <button
            onClick={() => navigate('/')}
            style={{
              marginTop: '20px',
              padding: '12px 24px',
              background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
              border: 'none',
              borderRadius: '12px',
              color: 'white',
              cursor: 'pointer'
            }}
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #1e1b4b, #0f172a)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      fontFamily: "'Outfit', sans-serif"
    }}>
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
      
      <div style={{
        maxWidth: '500px',
        width: '100%',
        background: 'rgba(255, 255, 255, 0.05)',
        backdropFilter: 'blur(20px)',
        borderRadius: '32px',
        border: `1px solid ${glassTheme.borderHighlight}`,
        padding: '40px',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <CheckCircle size={48} style={{ color: glassTheme.success, marginBottom: '16px' }} />
          <h1 style={{ fontSize: '28px', marginBottom: '8px', color: 'white' }}>Valid Ticket</h1>
          <p style={{ color: glassTheme.textSecondary }}>This ticket is confirmed and ready for entry</p>
        </div>

        <div style={{
          background: 'rgba(0, 0, 0, 0.3)',
          borderRadius: '20px',
          padding: '24px',
          marginBottom: '24px'
        }}>
          <h2 style={{ fontSize: '20px', marginBottom: '16px', color: glassTheme.accent }}>
            {ticketData.eventTitle}
          </h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: glassTheme.textSecondary }}>
              <Calendar size={18} />
              <span>{ticketData.eventDate}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: glassTheme.textSecondary }}>
              <MapPin size={18} />
              <span>{ticketData.eventLocation}</span>
            </div>
          </div>
        </div>

        <div style={{
          background: 'rgba(0, 0, 0, 0.3)',
          borderRadius: '20px',
          padding: '24px',
          marginBottom: '24px'
        }}>
          <h3 style={{ fontSize: '16px', marginBottom: '16px', color: glassTheme.textSecondary }}>Attendee Information</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'white' }}>
              <User size={18} />
              <span style={{ fontWeight: 500 }}>{ticketData.attendeeName}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: glassTheme.textSecondary }}>
              <Mail size={18} />
              <span>{ticketData.email}</span>
            </div>
            {ticketData.phone && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: glassTheme.textSecondary }}>
                <Phone size={18} />
                <span>{ticketData.phone}</span>
              </div>
            )}
            {ticketData.college && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: glassTheme.textSecondary }}>
                <Briefcase size={18} />
                <span>{ticketData.college}</span>
              </div>
            )}
          </div>
        </div>

        <div style={{
          textAlign: 'center',
          padding: '16px',
          background: 'rgba(139, 92, 246, 0.1)',
          borderRadius: '12px',
          marginBottom: '24px'
        }}>
          <p style={{ fontSize: '12px', color: glassTheme.textSecondary, marginBottom: '8px' }}>Ticket ID</p>
          <p style={{ fontFamily: 'monospace', fontSize: '14px', color: glassTheme.accent }}>{ticketData.ticketId}</p>
        </div>

        <button
          onClick={handleDownload}
          style={{
            width: '100%',
            padding: '16px',
            background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
            border: 'none',
            borderRadius: '16px',
            color: 'white',
            fontSize: '16px',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            transition: 'transform 0.3s ease'
          }}
          onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
          onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
        >
          <Download size={20} />
          Download Ticket
        </button>
      </div>
    </div>
  );
};

export default TicketViewPage;