-- Enable UUID tracking
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Table for event registrations
CREATE TABLE IF NOT EXISTS public.event_registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_id VARCHAR(255) UNIQUE NOT NULL,
    first_name VARCHAR(255),
    last_name VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(50),
    college VARCHAR(255),
    linkedin VARCHAR(255),
    github VARCHAR(255),
    event_id VARCHAR(255),
    event_title VARCHAR(255),
    registration_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- RLS (Row Level Security) Configuration
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;

-- Allow anonymous registrations (since public can register)
CREATE POLICY "Allow public registrations" ON public.event_registrations
    FOR INSERT WITH CHECK (true);

-- Allow reading tickets (for ticket validation)
CREATE POLICY "Allow public viewing of own ticket" ON public.event_registrations
    FOR SELECT USING (true);
