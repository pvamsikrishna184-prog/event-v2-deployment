import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

// Load environment variables
dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Supabase Connection
if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
  console.warn("WARNING: SUPABASE_URL or SUPABASE_ANON_KEY is missing. Database operations will fail. See .env file.");
}
const supabase = createClient(
  process.env.SUPABASE_URL || 'https://placeholder.supabase.co',
  process.env.SUPABASE_ANON_KEY || 'placeholder'
);

// Health check route
app.get('/', (req, res) => {
  res.json({ status: 'Platform API is running on Render' });
});

// 1. Create the Registration API Route
app.post('/api/register', async (req, res) => {
  try {
    const data = req.body || {};
    
    // Extract fields
    const {
      firstName, lastName, email, phone, college,
      linkedin, github, eventId, eventTitle
    } = data;
    
    // Generate unique ticket ID
    const ticketPrefix = (eventId || 'EVENT').toString().toUpperCase();
    const timestamp = Math.floor(Date.now() / 1000);
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const ticket_id = `${ticketPrefix}-${timestamp}-${randomNum}`;
    
    // Insert into Supabase
    const { data: insertedData, error } = await supabase
      .from('event_registrations')
      .insert([
        {
          ticket_id,
          first_name: firstName,
          last_name: lastName,
          email,
          phone,
          college,
          linkedin,
          github,
          event_id: String(eventId),
          event_title: eventTitle
        }
      ]);
      
    if (error) {
      console.error("Database Error:", error);
      return res.status(500).json({ success: false, message: error.message });
    }
    
    return res.status(200).json({
      success: true,
      message: 'Registration successful!',
      ticket_id
    });
    
  } catch (error) {
    console.error("General Error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

// 2. Ticket Retrieval API Route
app.get('/api/ticket/:ticket_id', async (req, res) => {
  try {
    const { ticket_id } = req.params;
    
    const { data: ticket, error } = await supabase
      .from('event_registrations')
      .select('*')
      .eq('ticket_id', ticket_id)
      .single();
      
    if (error) {
      if (error.code === 'PGRST116') {
         return res.status(404).json({ success: false, message: 'Ticket not found' });
      }
      return res.status(500).json({ success: false, message: error.message });
    }
    
    if (ticket) {
      return res.status(200).json({
        success: true,
        ticket: {
          ticketId: ticket.ticket_id || ticket_id,
          eventId: ticket.event_id || '',
          eventTitle: ticket.event_title || '',
          eventDate: ticket.event_date || 'Date TBD',
          eventLocation: ticket.event_location || 'Location TBD',
          attendeeName: `${ticket.first_name || ''} ${ticket.last_name || ''}`.trim(),
          email: ticket.email || '',
          phone: ticket.phone || '',
          college: ticket.college || '',
          linkedin: ticket.linkedin || '',
          github: ticket.github || '',
          registrationDate: ticket.registration_date || ''
        }
      });
    }
    
    return res.status(404).json({ success: false, message: 'Ticket not found' });
    
  } catch (error) {
    console.error("General Error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

app.listen(port, () => {
  console.log(`Backend server is running on port ${port}`);
});
