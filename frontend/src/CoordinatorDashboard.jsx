import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import { 
  Users, DollarSign, Clock, MessageSquare, AlertTriangle, XCircle,
  Search, Filter, Mail, Printer, Trash2, CheckCircle, X, MapIcon,
  TrendingUp, Calendar, Download, Share2, Settings, UserCheck,
  UserX, Award, BarChart3, PieChart, Activity, Zap, Globe,
  Moon, Sun, ChevronDown, ChevronRight, Edit, Eye, EyeOff,
  Plus, Minus, Save, RefreshCw, Bell, BellOff, Grid, List,
  Thermometer, Wind, Droplets, Shield, ShieldAlert, ShieldCheck,
  QrCode, Ticket, MapPin, Clock3, CalendarDays, Wallet,
  ArrowUpRight, ArrowDownRight, MoreVertical, DownloadCloud,
  UploadCloud, Copy, Check, AlertCircle, Info, HelpCircle,
  Coffee, Utensils, Wifi, ParkingCircle, Accessibility,
  Star, StarHalf, Heart, Bookmark, Flag, ThumbsUp,
  Facebook, Twitter, Instagram, Linkedin, Youtube,
  Menu, Home, Layout, LogOut, UserCircle, Settings2, Send
} from 'lucide-react';

// =============================================
// COORDINATOR DASHBOARD STYLES - MODERN LUXURY DESIGN
// =============================================
const styles = `
  /* ===== RESET & VARIABLES ===== */
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  .coordinator-dashboard {
    --primary-50: #f5f3ff;
    --primary-100: #ede9fe;
    --primary-200: #ddd6fe;
    --primary-300: #c4b5fd;
    --primary-400: #a78bfa;
    --primary-500: #8b5cf6;
    --primary-600: #7c3aed;
    --primary-700: #6d28d9;
    --primary-800: #5b21b6;
    --primary-900: #4c1d95;
    
    --success-50: #f0fdf4;
    --success-500: #22c55e;
    --success-600: #16a34a;
    
    --warning-50: #fefce8;
    --warning-500: #eab308;
    --warning-600: #ca8a04;
    
    --error-50: #fef2f2;
    --error-500: #ef4444;
    --error-600: #dc2626;
    
    --gray-50: #f9fafb;
    --gray-100: #f3f4f6;
    --gray-200: #e5e7eb;
    --gray-300: #d1d5db;
    --gray-400: #9ca3af;
    --gray-500: #6b7280;
    --gray-600: #4b5563;
    --gray-700: #374151;
    --gray-800: #1f2937;
    --gray-900: #111827;
    
    --glass-bg: rgba(255, 255, 255, 0.95);
    --glass-border: rgba(255, 255, 255, 0.2);
    --glass-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
    
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  }

  /* ===== MAIN LAYOUT ===== */
  .dashboard {
    min-height: 100vh;
    background: #0f172a;
    position: relative;
    overflow-x: hidden;
  }

  /* Video Background */
  .dashboard-bg {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 0;
    overflow: hidden;
    pointer-events: none;
  }

  .dashboard-video {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .dashboard-video-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      180deg,
      rgba(10, 14, 26, 0.52) 0%,
      rgba(10, 14, 26, 0.7) 100%
    );
  }

  .bg-grid {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-image: 
      linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
    background-size: 50px 50px;
    pointer-events: none;
  }

  /* ===== CONTAINER ===== */
  .dashboard-container {
    position: relative;
    z-index: 1;
    max-width: 1600px;
    margin: 0 auto;
    padding: 2rem;
  }

  /* ===== HEADER ===== */
  .dashboard-header {
    margin-bottom: 2rem;
  }

  .header-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.5rem;
  }

  .header-left {
    display: flex;
    align-items: center;
    gap: 2rem;
  }

  .header-left h1 {
    font-size: 2rem;
    font-weight: 700;
    color: white;
    text-shadow: 0 2px 4px rgba(0,0,0,0.1);
  }

  .gradient-text {
    background: linear-gradient(135deg, #fff, #e0e7ff);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  /* Event Selector */
  .event-selector {
    position: relative;
  }

  .selector-btn {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem 1.5rem;
    background: rgba(255,255,255,0.1);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255,255,255,0.2);
    border-radius: 12px;
    color: white;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.3s;
  }

  .selector-btn:hover {
    background: rgba(255,255,255,0.15);
    transform: translateY(-2px);
  }

  .selector-dropdown {
    position: absolute;
    top: calc(100% + 10px);
    left: 0;
    width: 320px;
    background: white;
    border-radius: 16px;
    box-shadow: 0 20px 40px rgba(0,0,0,0.2);
    overflow: hidden;
    z-index: 100;
  }

  .event-option {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem;
    cursor: pointer;
    transition: all 0.2s;
    border-bottom: 1px solid var(--gray-100);
  }

  .event-option:last-child {
    border-bottom: none;
  }

  .event-option:hover {
    background: var(--primary-50);
  }

  .event-option.active {
    background: var(--primary-100);
    border-left: 4px solid var(--primary-600);
  }

  .event-option .event-icon {
    width: 40px;
    height: 40px;
    background: var(--primary-100);
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--primary-600);
  }

  .event-info h4 {
    font-weight: 600;
    color: var(--gray-900);
    margin-bottom: 0.25rem;
  }

  .event-info p {
    font-size: 0.85rem;
    color: var(--gray-500);
  }

  /* Header Actions */
  .header-actions {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .action-btn {
    position: relative;
    width: 44px;
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(255,255,255,0.1);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255,255,255,0.2);
    border-radius: 12px;
    color: white;
    cursor: pointer;
    transition: all 0.3s;
  }

  .action-btn:hover {
    background: rgba(255,255,255,0.2);
    transform: translateY(-2px);
  }

  .notification-badge {
    position: absolute;
    top: -4px;
    right: -4px;
    width: 18px;
    height: 18px;
    background: var(--error-500);
    border-radius: 50%;
    font-size: 0.7rem;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-weight: 600;
  }

  .user-profile {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 0.5rem 1rem 0.5rem 0.5rem;
    background: rgba(255,255,255,0.1);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255,255,255,0.2);
    border-radius: 30px;
    cursor: pointer;
    transition: all 0.3s;
  }

  .user-profile:hover {
    background: rgba(255,255,255,0.15);
  }

  .user-avatar {
    width: 36px;
    height: 36px;
    background: linear-gradient(135deg, var(--primary-400), var(--primary-600));
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-weight: 600;
  }

  .user-name {
    color: white;
    font-weight: 500;
  }

  /* Date Display */
  .date-display {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem 1.5rem;
    background: rgba(255,255,255,0.05);
    backdrop-filter: blur(10px);
    border-radius: 16px;
    color: white;
  }

  .date-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .date-item span {
    color: rgba(255,255,255,0.7);
    font-size: 0.9rem;
  }

  .date-item strong {
    font-size: 1.1rem;
  }

  /* ===== STATS GRID ===== */
  .stats-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 1.5rem;
    margin-bottom: 2rem;
  }

  .stat-card {
    background: rgba(2,2,2,0.5);
    backdrop-filter: blur(10px);
    border-radius: 24px;
    padding: 1.5rem;
    box-shadow: 0 10px 40px rgba(0,0,0,0.1);
    transition: all 0.3s;
    position: relative;
    overflow: hidden;
  }

  .stat-card::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 4px;
    background: linear-gradient(90deg, var(--primary-400), var(--primary-600));
  }

  .stat-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 20px 60px rgba(0,0,0,0.15);
  }

  .stat-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 1rem;
  }

  .stat-icon {
    width: 48px;
    height: 48px;
    background: var(--primary-100);
    border-radius: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--primary-600);
  }

  .stat-trend {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.25rem 0.75rem;
    background: var(--success-50);
    border-radius: 30px;
    color: var(--success-600);
    font-size: 0.85rem;
    font-weight: 600;
  }

  .stat-trend.negative {
    background: var(--error-50);
    color: var(--error-600);
  }

  .stat-value {
    font-size: 2.5rem;
    font-weight: 700;
    color: var(--gray-900);
    margin-bottom: 0.25rem;
  }

  .stat-label {
    color: var(--gray-500);
    font-size: 0.9rem;
  }

  /* ===== ALERTS SECTION ===== */
  .alerts-section {
    margin-bottom: 2rem;
  }

  .section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 1rem;
  }

  .section-header h2 {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    color: white;
    font-size: 1.25rem;
    font-weight: 600;
  }

  .alert-badge {
    padding: 0.25rem 0.75rem;
    background: rgba(239,68,68,0.2);
    border: 1px solid rgba(239,68,68,0.3);
    border-radius: 30px;
    color: #fecaca;
    font-size: 0.85rem;
  }

  .alerts-scroll {
    display: flex;
    gap: 1rem;
    overflow-x: auto;
    padding: 0.5rem 0;
    scrollbar-width: thin;
    scrollbar-color: rgba(255,255,255,0.3) transparent;
  }

  .alerts-scroll::-webkit-scrollbar {
    height: 4px;
  }

  .alerts-scroll::-webkit-scrollbar-track {
    background: transparent;
  }

  .alerts-scroll::-webkit-scrollbar-thumb {
    background: rgba(255,255,255,0.3);
    border-radius: 4px;
  }

  .alert-card {
    flex: 0 0 300px;
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem;
    background: rgba(2,2,2,0.09);
    border: 1px solid rgba(255,255,255,0.2);
    border-radius: 16px;
    box-shadow: 0 10px 30px rgba(0,0,0,0.1);
    transition: all 0.3s;
    
  }

  .alert-card.urgent {
    border-left: 4px solid var(--error-500);
  }

  .alert-card.warning {
    border-left: 4px solid var(--warning-500);
  }

  .alert-card.info {
    border-left: 4px solid var(--primary-500);
  }

  .alert-icon {
    width: 40px;
    height: 40px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .alert-card.urgent .alert-icon {
    background: var(--error-50);
    color: var(--error-500);
  }

  .alert-card.warning .alert-icon {
    background: var(--warning-50);
    color: var(--warning-500);
  }

  .alert-card.info .alert-icon {
    background: var(--primary-50);
    color: var(--primary-600);
  }

  .alert-content {
    flex: 1;
  }

  .alert-title {
    font-weight: 600;
    color: white;
    margin-bottom: 0.25rem;
  }

  .alert-desc {
    color: white;
    font-size: 0.85rem;
    margin-bottom: 0.25rem;
  }

  .alert-time {
    color:white;
    font-size: 0.75rem;
  }

  .alert-close {
    width: 28px;
    height: 28px;
    border-radius: 8px;
    background: var(--gray-100);
    border: none;
    color: black;
    cursor: pointer;
    transition: all 0.2s;
  }

  .alert-close:hover {
    background: var(--gray-200);
    color: var(--gray-700);
  }

  /* ===== MAIN CONTENT GRID ===== */
  .dashboard-grid {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 1.5rem;
    margin-bottom: 2rem;
  }

  /* ===== ATTENDEE SECTION ===== */
  .attendee-section {
    background: rgba(2,2,2,0.09);
    border-radius: 24px;
    padding: 1.5rem;
    box-shadow: 0 10px 40px rgba(0,0,0,0.1);
  }

  .attendee-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 1.5rem;
  }

  .attendee-header h3 {
    font-size: 1.25rem;
    font-weight: 600;
    color: white;
  }

  .attendee-stats {
    display: flex;
    gap: 1rem;
  }

  .stat-chip {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    background: var(--gray-50);
    border-radius: 30px;
    color: white;
    font-size: 0.9rem;
  }

  .stat-chip.checked-in {
    background: var(--success-50);
    color: black;
  }

  .stat-chip.pending {
    background: var(--warning-50);
    color: var(--warning-600);
  }

  /* Search & Filters */
  .search-filters {
    display: flex;
    gap: 1rem;
    margin-bottom: 1.5rem;
  }

  .search-box {
    flex: 1;
    position: relative;
  }

  .search-box input {
    width: 100%;
    padding: 0.875rem 1rem 0.875rem 2.75rem;
    background: rgba(2,2,2,0.09);
    transition: transform 0.3s ease-in-out;
    border-radius: 12px;
    color: white;
    font-size: 0.95rem;
  }
.search-box input:hover {transition: transform 0.5s ease-in-out;
transform: scale(1.02);
     border: 1px solid white;
}
  .search-box input:focus {
    outline: none;
    border-color: var(--primary-400);
    background: rgba(2,2,2,0.2);
    box-shadow: 0 0 0 4px var(--primary-100);
  }

  .search-box svg {
    position: absolute;
    left: 1rem;
    top: 50%;
    transform: translateY(-50%);
    color: var(--gray-400);
  }

  .filter-group {
    display: flex;
    gap: 0.5rem;
  }

  .filter-btn {
    padding: 0.875rem 1.25rem;
    background: var(--gray-50);
    border: 1px solid var(--gray-200);
    border-radius: 12px;
    color: var(--gray-700);
    font-size: 0.9rem;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .filter-btn:hover {
    background: var(--gray-100);
  }

  .filter-btn.active {
    background: var(--primary-600);
    border-color: var(--primary-600);
    color: white;
  }

  /* Bulk Actions */
  .bulk-actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1rem;
    background: var(--primary-50);
    border: 1px solid var(--primary-200);
    border-radius: 12px;
    margin-bottom: 1.5rem;
  }

  .bulk-info {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .bulk-info span {
    color: var(--primary-700);
    font-weight: 600;
  }

  .bulk-buttons {
    display: flex;
    gap: 0.5rem;
  }

  .bulk-btn {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    background: white;
    border: 1px solid var(--primary-200);
    border-radius: 8px;
    color: var(--primary-700);
    font-size: 0.85rem;
    cursor: pointer;
    transition: all 0.2s;
  }

  .bulk-btn:hover {
    background: var(--primary-100);
  }

  .bulk-btn.danger {
    color: var(--error-600);
    border-color: var(--error-200);
  }

  .bulk-btn.danger:hover {
    background: var(--error-50);
  }

  /* Attendee Table */
  .table-container {
    max-height: 500px;
    overflow-y: auto;
    border-radius: 12px;
    border: 1px solid var(--gray-200);
  }

  .attendee-table {
    width: 100%;
    border-collapse: collapse;
  }

  .attendee-table th {
    position: sticky;
    top: 0;
    background: rgba(2,2,2,0.2);
    padding: 1rem;
    text-align: left;
    color: white;
    font-weight: 600;
    font-size: 0.85rem;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    border-bottom: 1px solid white;
  }

  .attendee-table td {
    padding: 1rem;
    border-bottom: 1px solid var(--gray-100);
  }

  .attendee-row {
    transition: all 0.2s;
    cursor: pointer;
  }

  .attendee-row:hover {
    background: var(--gray-50);
  }

  .attendee-row.selected {
    background: var(--primary-50);
  }

  .attendee-info {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .attendee-avatar {
    width: 40px;
    height: 40px;
    background: linear-gradient(135deg, var(--primary-400), var(--primary-600));
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-weight: 600;
  }

  .attendee-details {
    display: flex;
    flex-direction: column;
  }

  .attendee-name {
    font-weight: 600;
    color: var(--gray-900);
    margin-bottom: 0.25rem;
  }

  .attendee-email {
    color: var(--gray-500);
    font-size: 0.85rem;
  }

  .ticket-badge {
    display: inline-block;
    padding: 0.25rem 0.75rem;
    background: var(--primary-50);
    border-radius: 30px;
    color: var(--primary-700);
    font-size: 0.85rem;
    font-weight: 500;
  }

  .status-badge {
    display: inline-block;
    padding: 0.25rem 0.75rem;
    border-radius: 30px;
    font-size: 0.85rem;
    font-weight: 500;
  }

  .status-badge.checked-in {
    background: var(--success-50);
    color: var(--success-600);
  }

  .status-badge.pending {
    background: var(--warning-50);
    color: var(--warning-600);
  }

  .status-badge.cancelled {
    background: var(--error-50);
    color: var(--error-600);
  }

  .seat-number {
    font-family: monospace;
    font-weight: 600;
    color: var(--gray-700);
  }

  .row-actions {
    display: flex;
    gap: 0.5rem;
  }

  .row-btn {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: transparent;
    border: 1px solid var(--gray-200);
    color: var(--gray-600);
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .row-btn:hover {
    background: var(--primary-50);
    border-color: var(--primary-300);
    color: var(--primary-600);
  }

  /* ===== RIGHT SIDEBAR ===== */
  .dashboard-sidebar {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .sidebar-card {
    background: rgba(2,2,2,0.2);
    border-radius: 24px;
    padding: 1.5rem;
    box-shadow: 0 10px 40px rgba(0,0,0,0.1);
    transition: transform 0.3s ease-in-out;
  }
    .sidebar-card:hover{
      transform: scale(1.02);
          border:1px solid white;

    }

  .card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 1.5rem;
  }

  .card-header h3 {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: var(--gray-900);
    font-size: 1.1rem;
    font-weight: 600;
  }

  .card-header h3 svg {
    color: var(--primary-600);
  }

  .card-action {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    background: var(--gray-50);
    border: none;
    color: var(--gray-600);
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .card-action:hover {
    background: var(--primary-50);
    color: var(--primary-600);
  }

  /* Badge Generator */
  .badge-preview {
    background: linear-gradient(135deg, #667eea, #764ba2);
    border-radius: 16px;
    padding: 2rem 1.5rem;
    margin-bottom: 1rem;
    position: relative;
    overflow: hidden;
  }

  .badge-preview::before {
    content: '';
    position: absolute;
    top: -50%;
    right: -50%;
    width: 200%;
    height: 200%;
    background: radial-gradient(circle, rgba(255,255,255,0.2) 0%, transparent 70%);
    animation: rotate 20s linear infinite;
  }

  .badge-header {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-bottom: 1.5rem;
    position: relative;
  }

  .badge-avatar {
    width: 60px;
    height: 60px;
    background: rgba(255,255,255,0.2);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;
    font-weight: 700;
    color: white;
    border: 2px solid rgba(255,255,255,0.3);
  }

  .badge-info {
    flex: 1;
  }

  .badge-name {
    font-size: 1.25rem;
    font-weight: 700;
    color: white;
    margin-bottom: 0.25rem;
  }

  .badge-role {
    color: rgba(255,255,255,0.8);
    font-size: 0.9rem;
  }

  .badge-qr {
    width: 100px;
    height: 100px;
    background: white;
    margin: 1rem auto;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
  }

  .badge-qr svg {
    width: 80px;
    height: 80px;
    color: #000;
  }

  .badge-footer {
    display: flex;
    justify-content: space-between;
    color: rgba(255,255,255,0.6);
    font-size: 0.8rem;
    margin-top: 1rem;
  }

  .generate-btn {
    width: 100%;
    padding: 1rem;
    background: var(--primary-600);
    border: none;
    border-radius: 12px;
    color: white;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
  }

  .generate-btn:hover:not(:disabled) {
    background: var(--primary-700);
    transform: translateY(-2px);
    box-shadow: 0 10px 20px rgba(124,58,237,0.3);
  }

  .generate-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  /* Seating Chart */
  .venue-map {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    margin-bottom: 1rem;
  }

  .stage {
    text-align: center;
    padding: 1rem;
    background: var(--gray-100);
    border-radius: 12px;
    color: var(--gray-600);
    font-weight: 600;
    margin-bottom: 1rem;
  }

  .seating-grid {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .seat-row {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .row-label {
    width: 30px;
    color: var(--gray-500);
    font-weight: 600;
    font-size: 0.9rem;
  }

  .row-seats {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
  }

  .seat {
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--gray-50);
    border: 1px solid var(--gray-200);
    border-radius: 8px;
    font-size: 0.8rem;
    color: var(--gray-600);
    cursor: pointer;
    transition: all 0.2s;
  }

  .seat:hover {
    background: var(--primary-50);
    border-color: var(--primary-300);
  }

  .seat.occupied {
    background: var(--primary-600);
    border-color: var(--primary-600);
    color: white;
  }

  .seat.vip {
    background: linear-gradient(135deg, #fbbf24, #f59e0b);
    border-color: #f59e0b;
    color: white;
  }

  .seat.accessible {
    background: var(--success-500);
    border-color: var(--success-500);
    color: white;
  }

  .seat.reserved {
    background: var(--error-500);
    border-color: var(--error-500);
    color: white;
  }

  .seat-legend {
    display: flex;
    gap: 1rem;
    margin-top: 1rem;
    padding-top: 1rem;
    border-top: 1px solid var(--gray-200);
  }

  .legend-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.85rem;
    color: var(--gray-600);
  }

  .legend-color {
    width: 16px;
    height: 16px;
    border-radius: 4px;
  }

  /* Event Analytics */
  .analytics-section {
    margin-top: 2rem;
  }

  .analytics-card {
    background: rgba(2, 2, 2, 0.2);
    border-radius: 28px;
    padding: 1.75rem;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.12);
    overflow: hidden;
  }

  .analytics-card-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 1.5rem;
  }

  .analytics-card-title {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }

  .analytics-card-title h3 {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    margin: 0;
    color: white;
    font-size: 1.35rem;
    font-weight: 700;
  }

  .analytics-card-title p {
    margin: 0;
    color: rgba(255, 255, 255, 0.72);
    font-size: 0.95rem;
    line-height: 1.5;
    max-width: 720px;
  }

  .analytics-chart-layout {
    display: grid;
    grid-template-columns: minmax(0, 1.8fr) minmax(260px, 0.9fr);
    gap: 1.5rem;
    align-items: stretch;
  }

  .analytics-graph-panel {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    min-height: 320px;
    padding: 1.5rem 1.25rem 1rem;
    border-radius: 24px;
    background:
      linear-gradient(180deg, rgba(99, 102, 241, 0.16), rgba(15, 23, 42, 0.04)),
      rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    overflow: hidden;
  }

  .analytics-grid-lines {
    position: absolute;
    inset: 1.25rem 1.25rem 3.25rem;
    display: grid;
    grid-template-rows: repeat(4, 1fr);
    pointer-events: none;
  }

  .analytics-grid-lines span {
    border-top: 1px dashed rgba(255, 255, 255, 0.12);
  }

  .analytics-bars {
    position: relative;
    z-index: 1;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(44px, 1fr));
    gap: 0.9rem;
    align-items: end;
    min-height: 260px;
  }

  .analytics-bar-column {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.75rem;
    min-width: 0;
  }

  .analytics-bar-value {
    font-size: 0.78rem;
    font-weight: 700;
    color: rgba(255, 255, 255, 0.88);
    min-height: 1rem;
  }

  .analytics-bar-track {
    width: 100%;
    max-width: 52px;
    height: 190px;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    padding: 0.35rem;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.08);
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.02);
  }

  .analytics-bar-fill {
    width: 100%;
    min-height: 10px;
    border-radius: 999px;
    background: linear-gradient(180deg, #7dd3fc 0%, #6366f1 55%, #4338ca 100%);
    box-shadow: 0 14px 30px rgba(79, 70, 229, 0.32);
  }

  .analytics-bar-meta {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.2rem;
    text-align: center;
  }

  .analytics-bar-day {
    color: white;
    font-size: 0.8rem;
    font-weight: 600;
  }

  .analytics-bar-date {
    color: rgba(255, 255, 255, 0.62);
    font-size: 0.72rem;
  }

  .analytics-insights {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .analytics-insight-card {
    padding: 1.15rem 1.1rem;
    border-radius: 20px;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.08);
  }

  .analytics-insight-label {
    display: block;
    margin-bottom: 0.55rem;
    color: rgba(255, 255, 255, 0.68);
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }

  .analytics-insight-value {
    color: white;
    font-size: 1.7rem;
    font-weight: 700;
    line-height: 1;
  }

  .analytics-insight-note {
    margin-top: 0.5rem;
    color: rgba(255, 255, 255, 0.66);
    font-size: 0.88rem;
    line-height: 1.45;
  }

  .analytics-empty-state {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 260px;
    padding: 1rem;
    text-align: center;
    color: rgba(255, 255, 255, 0.72);
    font-size: 0.95rem;
    border: 1px dashed rgba(255, 255, 255, 0.16);
    border-radius: 20px;
    background: rgba(255, 255, 255, 0.03);
  }

  /* Loading Overlay */
  .loading-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(255,255,255,0.9);
    backdrop-filter: blur(10px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
  }

  .loading-spinner {
    width: 60px;
    height: 60px;
    border: 4px solid var(--primary-200);
    border-top-color: var(--primary-600);
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  @keyframes rotate {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  /* Responsive */
  @media (max-width: 1400px) {
    .stats-grid {
      grid-template-columns: repeat(2, 1fr);
    }
    
    .dashboard-grid {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 1024px) {
    .dashboard-container {
      padding: 1rem;
    }
    
    .header-top {
      flex-direction: column;
      gap: 1rem;
    }
    
    .header-left {
      width: 100%;
      justify-content: space-between;
    }
    
    .header-actions {
      width: 100%;
      justify-content: space-between;
    }

    .analytics-chart-layout {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 768px) {
    .stats-grid {
      grid-template-columns: 1fr;
    }
    
    .search-filters {
      flex-direction: column;
    }
    
    .filter-group {
      justify-content: space-between;
    }
    
    .attendee-table th:nth-child(4),
    .attendee-table td:nth-child(4) {
      display: none;
    }

    .analytics-card {
      padding: 1.25rem;
    }

    .analytics-card-header {
      flex-direction: column;
      align-items: stretch;
    }

    .analytics-graph-panel {
      min-height: 280px;
      padding: 1.25rem 0.9rem 0.9rem;
    }

    .analytics-bars {
      gap: 0.55rem;
      grid-template-columns: repeat(auto-fit, minmax(36px, 1fr));
    }

    .analytics-bar-track {
      height: 160px;
      max-width: 44px;
    }
  }
`;

const CoordinatorDashboard = ({ user, onLogout }) => {
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [events, setEvents] = useState([]);
  const [attendees, setAttendees] = useState([]);
  const [filteredAttendees, setFilteredAttendees] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAttendees, setSelectedAttendees] = useState([]);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterTicket, setFilterTicket] = useState('all');
  const [alerts, setAlerts] = useState([]);
  const [showEventSelector, setShowEventSelector] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [selectedAttendeeForBadge, setSelectedAttendeeForBadge] = useState(null);
  const [generatingBadge, setGeneratingBadge] = useState(false);
  const [seatingChart, setSeatingChart] = useState([]);
  const [heatmapData, setHeatmapData] = useState([]);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Load styles
  useEffect(() => {
    const styleSheet = document.createElement("style");
    styleSheet.innerText = styles;
    document.head.appendChild(styleSheet);
    return () => document.head.removeChild(styleSheet);
  }, []);

  const parseStoredArray = useCallback((key) => {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, []);

  const getStorageKeysByPrefix = useCallback((prefix) => {
    const keys = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key && key.startsWith(prefix)) {
        keys.push(key);
      }
    }
    return keys;
  }, []);

  const getCombinedEvents = useCallback(() => {
    const publicEvents = parseStoredArray('unstop_created_events');
    const legacyHostEvents = parseStoredArray('host_events');
    const scopedHostEvents = getStorageKeysByPrefix('host_events::').flatMap((key) =>
      parseStoredArray(key)
    );

    const dedupeMap = new Map();
    [...publicEvents, ...legacyHostEvents, ...scopedHostEvents].forEach((event) => {
      if (!event || (!event.id && !event.title)) return;
      const dedupeKey =
        event.id || `${event.title || ''}-${event.date || ''}-${event.createdAt || ''}`;
      const existing = dedupeMap.get(dedupeKey);
      dedupeMap.set(dedupeKey, existing ? { ...existing, ...event } : event);
    });

    return Array.from(dedupeMap.values())
      .map((event) => ({
        ...event,
        registrationCount: Number(event?.registrationCount ?? event?.registrations ?? 0) || 0
      }))
      .sort((a, b) => {
        const aTime = new Date(a?.createdAt || a?.date || 0).getTime();
        const bTime = new Date(b?.createdAt || b?.date || 0).getTime();
        return bTime - aTime;
      });
  }, [getStorageKeysByPrefix, parseStoredArray]);

  const getCombinedRegistrations = useCallback(() => {
    const unifiedRegistrations = parseStoredArray('unstop_registrations');
    const legacyRegistrations = parseStoredArray('event_registrations');
    const legacyHostRegistrations = parseStoredArray('host_registrations');
    const scopedHostRegistrations = getStorageKeysByPrefix('host_registrations::').flatMap((key) =>
      parseStoredArray(key)
    );

    const dedupeMap = new Map();
    [...unifiedRegistrations, ...legacyRegistrations, ...legacyHostRegistrations, ...scopedHostRegistrations].forEach(
      (registration) => {
        if (!registration || !registration.eventId) return;
        const dedupeKey =
          registration.id ||
          `${registration.eventId}-${registration.attendeeId || registration.email || registration.userEmail || registration.name || ''}`;
        const existing = dedupeMap.get(dedupeKey);
        dedupeMap.set(dedupeKey, existing ? { ...existing, ...registration } : registration);
      }
    );

    return Array.from(dedupeMap.values());
  }, [getStorageKeysByPrefix, parseStoredArray]);

  const getEventMessagesCount = useCallback(
    (eventId) => {
      if (!eventId) return 0;
      const messages = parseStoredArray(`unstop_chat_${eventId}`);
      return messages.filter((message) => message && message.type !== 'system').length;
    },
    [parseStoredArray]
  );

  const getAlertsForEvent = useCallback(
    (eventId) => {
      const storedAlerts = parseStoredArray('event_alerts');
      return storedAlerts
        .filter((alert) => !eventId || alert.eventId === eventId || !alert.eventId)
        .map((alert) => ({
          ...alert,
          type: typeof alert?.type === 'string' ? alert.type : 'info'
        }));
    },
    [parseStoredArray]
  );

  const getAlertIcon = useCallback((alert) => {
    if (React.isValidElement(alert?.icon)) return alert.icon;
    const normalizedType = String(alert?.type || 'info').toLowerCase();

    if (normalizedType === 'success') return <CheckCircle size={20} />;
    if (normalizedType === 'warning') return <AlertTriangle size={20} />;
    if (normalizedType === 'urgent' || normalizedType === 'error') return <XCircle size={20} />;
    return <Info size={20} />;
  }, []);

  const generateSeatingChart = useCallback((attendeeList) => {
    const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
    const seatsPerRow = 12;
    const chart = [];

    rows.forEach((row) => {
      const rowSeats = [];
      for (let i = 1; i <= seatsPerRow; i++) {
        const seatNumber = `${row}${i}`;
        const attendee = attendeeList.find((a) => a.seatNumber === seatNumber);

        rowSeats.push({
          number: seatNumber,
          occupied: !!attendee,
          attendee: attendee || null,
          vip: attendee?.ticketType === 'VIP' || (row === 'A' && i <= 4),
          accessible: row === 'A' && i <= 2,
          reserved: false
        });
      }
      chart.push({ row, seats: rowSeats });
    });

    setSeatingChart(chart);
  }, []);

  const generateHeatmapData = useCallback(
    (eventId, registrationsForEvent = null) => {
      const sourceRegistrations = Array.isArray(registrationsForEvent)
        ? registrationsForEvent
        : getCombinedRegistrations().filter((registration) => registration.eventId === eventId);
    const days = 30;
    const data = [];

    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() - (days - i - 1));
      const dateStr = date.toISOString().split('T')[0];

      const dayRegistrations = sourceRegistrations.filter((registration) =>
        registration?.registeredAt?.startsWith(dateStr)
      );

      const sales = dayRegistrations.length;
      const revenue = dayRegistrations.reduce(
        (sum, registration) =>
          sum + (Number(registration?.ticketPrice ?? registration?.amount ?? 0) || 0),
        0
      );

      data.push({
        date: dateStr,
        sales,
        revenue,
        day: date.getDay(),
        week: Math.floor(i / 7)
      });
    }

    setHeatmapData(data);
    },
    [getCombinedRegistrations]
  );

  const loadEventData = useCallback(
    (eventId) => {
      const allRegistrations = getCombinedRegistrations();
      const eventRegistrations = allRegistrations.filter((registration) => registration.eventId === eventId);
      const users = parseStoredArray('eventHorizonUsers');

      const attendeeList = eventRegistrations
        .map((registration) => {
          const attendeeEmail = registration.email || registration.userEmail || '';
          const userRecord = users.find((storedUser) => storedUser.email === attendeeEmail);
          const registrationName =
            registration.name ||
            `${registration.firstName || ''} ${registration.lastName || ''}`.trim();
          const fallbackName = attendeeEmail
            ? attendeeEmail
                .split('@')[0]
                .replace(/[._-]/g, ' ')
                .replace(/\b\w/g, (char) => char.toUpperCase())
            : 'Participant';
          const normalizedStatus =
            registration.status === 'cancelled'
              ? 'cancelled'
              : registration.status === 'checked-in' || registration.checkedIn
              ? 'checked-in'
              : 'pending';

          return {
            id:
              registration.id ||
              `${registration.eventId}-${registration.attendeeId || attendeeEmail || Date.now()}`,
            attendeeId: registration.attendeeId || attendeeEmail,
            name: registrationName || userRecord?.name || fallbackName,
            email: attendeeEmail,
            ticketType:
              registration.ticketType ||
              ((Number(registration?.amount ?? registration?.ticketPrice ?? 0) || 0) > 0
                ? 'Paid'
                : 'Free'),
            status: normalizedStatus,
            registeredAt: registration.registeredAt || registration.createdAt || new Date().toISOString(),
            checkedInAt: registration.checkedInAt || null,
            checkedIn: Boolean(registration.checkedIn || registration.status === 'checked-in'),
            ticketPrice: Number(registration?.ticketPrice ?? registration?.amount ?? 0) || 0,
            seatNumber: registration.seatNumber || null,
            dietaryRestrictions: registration.dietaryRestrictions || null,
            company: registration.company || userRecord?.company || null,
            phone: registration.phone || null,
            specialRequests: registration.specialRequests || null
          };
        })
        .sort((a, b) => new Date(b.registeredAt).getTime() - new Date(a.registeredAt).getTime());

      setAttendees(attendeeList);
      setFilteredAttendees(attendeeList);
      setSelectedAttendees([]);
      setSelectedAttendeeForBadge(null);
      setAlerts(getAlertsForEvent(eventId));
      generateSeatingChart(attendeeList);
      generateHeatmapData(eventId, eventRegistrations);
    },
    [generateHeatmapData, generateSeatingChart, getAlertsForEvent, getCombinedRegistrations, parseStoredArray]
  );

  const loadDashboardData = useCallback(() => {
    const allCoordinatorEvents = getCombinedEvents();
    setEvents(allCoordinatorEvents);

    if (allCoordinatorEvents.length === 0) {
      setSelectedEvent(null);
      setAttendees([]);
      setFilteredAttendees([]);
      setSelectedAttendees([]);
      setSelectedAttendeeForBadge(null);
      setSeatingChart([]);
      setHeatmapData([]);
      setAlerts(getAlertsForEvent(null));
      return;
    }

    const activeEvent =
      allCoordinatorEvents.find((event) => event.id === selectedEvent?.id) || allCoordinatorEvents[0];
    setSelectedEvent(activeEvent);
    loadEventData(activeEvent.id);
  }, [getAlertsForEvent, getCombinedEvents, loadEventData, selectedEvent?.id]);

  // Load real data from localStorage
  useEffect(() => {
    loadDashboardData();
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, [loadDashboardData]);

  // Keep dashboard in sync when events, registrations, or community chats change.
  useEffect(() => {
    const handleStorageChange = (event) => {
      if (
        !event?.key ||
        event.key === 'unstop_created_events' ||
        event.key === 'host_events' ||
        event.key.startsWith('host_events::') ||
        event.key === 'unstop_registrations' ||
        event.key === 'event_registrations' ||
        event.key === 'host_registrations' ||
        event.key.startsWith('host_registrations::') ||
        event.key === 'event_alerts' ||
        event.key.startsWith('unstop_chat_')
      ) {
        loadDashboardData();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('events-updated', loadDashboardData);
    window.addEventListener('registrations-updated', loadDashboardData);
    window.addEventListener('community-chat-updated', loadDashboardData);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('events-updated', loadDashboardData);
      window.removeEventListener('registrations-updated', loadDashboardData);
      window.removeEventListener('community-chat-updated', loadDashboardData);
    };
  }, [loadDashboardData]);

  // Update time every minute
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Filter handlers
  useEffect(() => {
    let filtered = [...attendees];
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(a => 
        a.name.toLowerCase().includes(query) ||
        a.email.toLowerCase().includes(query) ||
        a.ticketType.toLowerCase().includes(query) ||
        (a.company && a.company.toLowerCase().includes(query))
      );
    }
    
    if (filterStatus !== 'all') {
      filtered = filtered.filter(a => a.status === filterStatus);
    }
    
    if (filterTicket !== 'all') {
      filtered = filtered.filter(a => a.ticketType === filterTicket);
    }
    
    setFilteredAttendees(filtered);
  }, [searchQuery, filterStatus, filterTicket, attendees]);

  const handleSelectAttendee = (attendeeId) => {
    setSelectedAttendees(prev => {
      const newSelection = prev.includes(attendeeId)
        ? prev.filter(id => id !== attendeeId)
        : [...prev, attendeeId];
      return newSelection;
    });
  };

  const handleSelectAll = () => {
    if (selectedAttendees.length === filteredAttendees.length) {
      setSelectedAttendees([]);
    } else {
      setSelectedAttendees(filteredAttendees.map(a => a.id));
    }
  };

  const updateRegistrationsInStorage = useCallback(
    (updater) => {
      const registrationKeys = Array.from(
        new Set([
          'unstop_registrations',
          'event_registrations',
          'host_registrations',
          ...getStorageKeysByPrefix('host_registrations::')
        ])
      );

      registrationKeys.forEach((key) => {
        const existingValue = localStorage.getItem(key);
        const registrations = parseStoredArray(key);
        if (!existingValue && registrations.length === 0) return;

        const updatedRegistrations = updater(registrations, key);
        if (Array.isArray(updatedRegistrations)) {
          localStorage.setItem(key, JSON.stringify(updatedRegistrations));
        }
      });

      window.dispatchEvent(new Event('registrations-updated'));
    },
    [getStorageKeysByPrefix, parseStoredArray]
  );

  const handleCheckIn = (attendeeId) => {
    const checkedInAt = new Date().toISOString();
    const updatedAttendees = attendees.map(a => 
      a.id === attendeeId 
        ? { ...a, status: 'checked-in', checkedIn: true, checkedInAt }
        : a
    );
    
    setAttendees(updatedAttendees);
    
    updateRegistrationsInStorage((registrations) =>
      registrations.map((registration) =>
        registration.id === attendeeId
          ? { ...registration, status: 'checked-in', checkedIn: true, checkedInAt }
          : registration
      )
    );

    // Add notification
    const attendee = updatedAttendees.find(a => a.id === attendeeId);
    addAlert({
      id: `alert-${Date.now()}`,
      type: 'success',
      title: 'Attendee Checked In',
      description: `${attendee.name} has successfully checked in`,
      time: 'Just now',
      icon: <CheckCircle size={20} />
    });
  };

  const handleBulkEmail = () => {
    const selected = attendees.filter(a => selectedAttendees.includes(a.id));
    alert(`Opening email composer for ${selected.length} attendees`);
  };

  const handleBulkPrint = () => {
    const selected = attendees.filter(a => selectedAttendees.includes(a.id));
    setSelectedAttendeeForBadge(selected[0]);
    alert(`Preparing to print ${selected.length} badges`);
  };

  const handleBulkCancel = () => {
    if (window.confirm(`Cancel ${selectedAttendees.length} registrations?`)) {
      const updatedAttendees = attendees.map(a => 
        selectedAttendees.includes(a.id) 
          ? { ...a, status: 'cancelled' }
          : a
      );
      
      setAttendees(updatedAttendees);
      
      updateRegistrationsInStorage((registrations) =>
        registrations.map((registration) =>
          selectedAttendees.includes(registration.id)
            ? { ...registration, status: 'cancelled', checkedIn: false }
            : registration
        )
      );
      
      setSelectedAttendees([]);
      
      addAlert({
        id: `alert-${Date.now()}`,
        type: 'warning',
        title: 'Registrations Cancelled',
        description: `${selectedAttendees.length} registrations have been cancelled`,
        time: 'Just now',
        icon: <XCircle size={20} />
      });
    }
  };

  const escapeBadgeHtml = (value) =>
    String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const handleGenerateBadge = (attendee) => {
    if (!attendee) {
      addAlert({
        id: `alert-${Date.now()}`,
        type: 'warning',
        title: 'Select an Attendee',
        description: 'Choose an attendee first so a badge can be generated.',
        time: 'Just now',
        icon: <AlertTriangle size={20} />
      });
      return;
    }

    setGeneratingBadge(true);
    setSelectedAttendeeForBadge(attendee);

    try {
      const badgeId = `badge-${Date.now()}`;
      const generatedAtIso = new Date().toISOString();
      const eventTitle = selectedEvent?.title || 'Event';
      const eventDate = selectedEvent?.date
        ? new Date(selectedEvent.date).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
          })
        : 'Date TBA';
      const attendeeId = String(attendee.id || '').slice(-6).toUpperCase() || 'BADGE';
      const ticketLabel = attendee.ticketType || 'General';
      const attendeeName = attendee.name || 'Participant';

      const badges = parseStoredArray('generated_badges');
      badges.push({
        id: badgeId,
        attendeeId: attendee.id,
        attendeeName,
        eventId: selectedEvent?.id,
        eventTitle,
        ticketType: ticketLabel,
        generatedAt: generatedAtIso,
        generatedBy: user?.email
      });
      localStorage.setItem('generated_badges', JSON.stringify(badges));

      const printWindow = window.open('', '_blank', 'width=900,height=700');
      if (printWindow) {
        const generatedAtLabel = new Date(generatedAtIso).toLocaleString();
        const badgeMarkup = `
          <!DOCTYPE html>
          <html lang="en">
            <head>
              <meta charset="UTF-8" />
              <meta name="viewport" content="width=device-width, initial-scale=1.0" />
              <title>${escapeBadgeHtml(attendeeName)} - Badge</title>
              <style>
                * { box-sizing: border-box; }
                body {
                  margin: 0;
                  min-height: 100vh;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  padding: 24px;
                  font-family: Arial, sans-serif;
                  background: linear-gradient(135deg, #0f172a, #312e81 55%, #0ea5e9);
                }
                .badge-sheet {
                  width: 100%;
                  max-width: 760px;
                  background: white;
                  border-radius: 28px;
                  overflow: hidden;
                  box-shadow: 0 24px 80px rgba(15, 23, 42, 0.35);
                }
                .badge-top {
                  padding: 28px 32px 18px;
                  background: linear-gradient(135deg, #312e81, #4f46e5, #06b6d4);
                  color: white;
                }
                .badge-kicker {
                  font-size: 12px;
                  letter-spacing: 0.18em;
                  text-transform: uppercase;
                  opacity: 0.8;
                }
                .badge-event {
                  margin-top: 10px;
                  font-size: 32px;
                  font-weight: 700;
                }
                .badge-body {
                  display: grid;
                  grid-template-columns: minmax(0, 1.5fr) 200px;
                  gap: 24px;
                  padding: 28px 32px 32px;
                }
                .badge-name {
                  margin: 0 0 8px;
                  font-size: 34px;
                  line-height: 1.1;
                  color: #0f172a;
                }
                .badge-role {
                  display: inline-flex;
                  align-items: center;
                  padding: 8px 14px;
                  border-radius: 999px;
                  background: #e0f2fe;
                  color: #0f172a;
                  font-weight: 700;
                  font-size: 14px;
                }
                .badge-meta {
                  margin-top: 24px;
                  display: grid;
                  grid-template-columns: repeat(2, minmax(0, 1fr));
                  gap: 14px;
                }
                .meta-card {
                  padding: 14px 16px;
                  border-radius: 16px;
                  background: #f8fafc;
                  border: 1px solid #e2e8f0;
                }
                .meta-label {
                  font-size: 11px;
                  text-transform: uppercase;
                  letter-spacing: 0.12em;
                  color: #64748b;
                  margin-bottom: 6px;
                }
                .meta-value {
                  font-size: 16px;
                  font-weight: 700;
                  color: #0f172a;
                  word-break: break-word;
                }
                .badge-qr {
                  display: flex;
                  flex-direction: column;
                  align-items: center;
                  justify-content: center;
                  gap: 14px;
                  padding: 18px;
                  border-radius: 22px;
                  background: #eff6ff;
                  border: 1px solid #bfdbfe;
                }
                .qr-box {
                  width: 148px;
                  height: 148px;
                  border-radius: 20px;
                  background:
                    linear-gradient(90deg, #0f172a 10px, transparent 10px) 0 0 / 37px 37px,
                    linear-gradient(#0f172a 10px, transparent 10px) 0 0 / 37px 37px,
                    linear-gradient(90deg, transparent 27px, #0f172a 27px) 0 0 / 37px 37px,
                    linear-gradient(transparent 27px, #0f172a 27px) 0 0 / 37px 37px,
                    #fff;
                  border: 10px solid white;
                  box-shadow: inset 0 0 0 1px #cbd5e1;
                }
                .qr-id {
                  font-size: 22px;
                  font-weight: 800;
                  letter-spacing: 0.12em;
                  color: #1e293b;
                }
                .badge-footer {
                  padding: 0 32px 28px;
                  color: #64748b;
                  font-size: 13px;
                }
                @media print {
                  body { padding: 0; background: white; }
                  .badge-sheet { box-shadow: none; max-width: none; border-radius: 0; }
                }
              </style>
            </head>
            <body>
              <div class="badge-sheet">
                <div class="badge-top">
                  <div class="badge-kicker">Coordinator Badge Pass</div>
                  <div class="badge-event">${escapeBadgeHtml(eventTitle)}</div>
                </div>
                <div class="badge-body">
                  <div>
                    <h1 class="badge-name">${escapeBadgeHtml(attendeeName)}</h1>
                    <div class="badge-role">${escapeBadgeHtml(ticketLabel)}</div>
                    <div class="badge-meta">
                      <div class="meta-card">
                        <div class="meta-label">Event Date</div>
                        <div class="meta-value">${escapeBadgeHtml(eventDate)}</div>
                      </div>
                      <div class="meta-card">
                        <div class="meta-label">Badge ID</div>
                        <div class="meta-value">#${escapeBadgeHtml(attendeeId)}</div>
                      </div>
                      <div class="meta-card">
                        <div class="meta-label">Email</div>
                        <div class="meta-value">${escapeBadgeHtml(attendee.email || 'Not provided')}</div>
                      </div>
                      <div class="meta-card">
                        <div class="meta-label">Seat</div>
                        <div class="meta-value">${escapeBadgeHtml(attendee.seatNumber || 'Unassigned')}</div>
                      </div>
                    </div>
                  </div>
                  <div class="badge-qr">
                    <div class="qr-box" aria-hidden="true"></div>
                    <div class="qr-id">${escapeBadgeHtml(attendeeId)}</div>
                  </div>
                </div>
                <div class="badge-footer">Generated on ${escapeBadgeHtml(generatedAtLabel)} by ${escapeBadgeHtml(user?.email || 'Coordinator')}</div>
              </div>
              <script>
                window.onload = function () {
                  setTimeout(function () {
                    window.print();
                  }, 200);
                };
              </script>
            </body>
          </html>
        `;

        printWindow.document.open();
        printWindow.document.write(badgeMarkup);
        printWindow.document.close();
      } else {
        addAlert({
          id: `alert-${Date.now()}`,
          type: 'warning',
          title: 'Popup Blocked',
          description: 'Allow popups for this site to open the printable badge window.',
          time: 'Just now',
          icon: <AlertTriangle size={20} />
        });
      }

      addAlert({
        id: `alert-${Date.now()}`,
        type: 'success',
        title: 'Badge Generated',
        description: `Printable badge ready for ${attendeeName}`,
        time: 'Just now',
        icon: <CheckCircle size={20} />
      });
    } catch {
      addAlert({
        id: `alert-${Date.now()}`,
        type: 'error',
        title: 'Badge Generation Failed',
        description: 'Something went wrong while preparing the badge.',
        time: 'Just now',
        icon: <XCircle size={20} />
      });
    } finally {
      setGeneratingBadge(false);
    }
  };

  const handleAssignSeat = (seatNumber, attendeeId) => {
    const updatedAttendees = attendees.map(a => {
      if (a.id === attendeeId) {
        return { ...a, seatNumber };
      }
      if (a.seatNumber === seatNumber) {
        return { ...a, seatNumber: null };
      }
      return a;
    });
    
    setAttendees(updatedAttendees);
    generateSeatingChart(updatedAttendees);
    
    updateRegistrationsInStorage((registrations) =>
      registrations.map((registration) =>
        registration.id === attendeeId
          ? { ...registration, seatNumber }
          : registration.seatNumber === seatNumber
          ? { ...registration, seatNumber: null }
          : registration
      )
    );
  };

  const addAlert = (alert) => {
    const normalizedAlert = {
      ...alert,
      type: typeof alert?.type === 'string' ? alert.type : 'info'
    };
    setAlerts((prev) => [normalizedAlert, ...prev].slice(0, 5));

    // Store only serializable alert data in localStorage.
    const { icon, ...serializableAlert } = normalizedAlert;
    const storedAlerts = parseStoredArray('event_alerts');
    localStorage.setItem('event_alerts', JSON.stringify([serializableAlert, ...storedAlerts].slice(0, 20)));
  };

  const dismissAlert = (alertId) => {
    setAlerts(prev => prev.filter(a => a.id !== alertId));
  };

  // Calculate stats
  const stats = useMemo(() => {
    const total = attendees.length;
    const checkedIn = attendees.filter(a => a.status === 'checked-in').length;
    const pending = attendees.filter(a => a.status === 'pending').length;
    const revenue = attendees.reduce((sum, a) => sum + (a.ticketPrice || 0), 0);
    const paidTickets = attendees.filter((a) => Number(a.ticketPrice || 0) > 0).length;
    const unreadMessages = selectedEvent?.id ? getEventMessagesCount(selectedEvent.id) : 0;
    const checkInRate = total > 0 ? ((checkedIn / total) * 100).toFixed(1) : 0;
    
    return {
      total,
      checkedIn,
      pending,
      revenue,
      paidTickets,
      unreadMessages,
      checkInRate
    };
  }, [attendees, getEventMessagesCount, selectedEvent?.id]);

  const heatmapSummary = useMemo(() => {
    const totalSales = heatmapData.reduce((sum, day) => sum + day.sales, 0);
    const totalRevenue = heatmapData.reduce((sum, day) => sum + day.revenue, 0);
    const peakDay =
      heatmapData.length > 0
        ? heatmapData.reduce(
            (maxDay, currentDay) => (currentDay.sales > maxDay.sales ? currentDay : maxDay),
            heatmapData[0]
          )
        : null;
    const peakDayDate = peakDay?.date ? new Date(`${peakDay.date}T00:00:00`) : null;

    return {
      totalSales,
      totalRevenue,
      peakDayLabel: peakDayDate
        ? peakDayDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
        : 'N/A',
      peakDaySales: peakDay?.sales || 0,
      avgPerDay: heatmapData.length > 0 ? Math.round(totalSales / heatmapData.length) : 0
    };
  }, [heatmapData]);

  const analyticsTrend = useMemo(() => {
    const recentData = heatmapData.slice(-10);
    const maxSales = recentData.reduce((max, day) => Math.max(max, day.sales), 0);

    return recentData.map((day) => {
      const parsedDate = new Date(`${day.date}T00:00:00`);
      const hasSales = day.sales > 0;
      const height =
        maxSales > 0
          ? Math.max((day.sales / maxSales) * 100, hasSales ? 14 : 6)
          : 6;

      return {
        ...day,
        height,
        dayLabel: parsedDate.toLocaleDateString(undefined, { weekday: 'short' }),
        dateLabel: parsedDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
      };
    });
  }, [heatmapData]);

  if (loading) {
    return (
      <div className="loading-overlay">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="coordinator-dashboard">
      {/* Video Background */}
      <div className="dashboard-bg">
        <video className="dashboard-video" autoPlay loop muted playsInline>
          <source src="/idkk.mp4" type="video/mp4" />
        </video>
        <div className="dashboard-video-overlay"></div>
        <div className="bg-grid"></div>
      </div>

      <div className="dashboard-container">
        {/* Header */}
        <div className="dashboard-header">
          <div className="header-top">
            <div className="header-left">
              <h1>
                Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0] || 'Coordinator'}</span>
              </h1>
              
              {/* Event Selector */}
              <div className="event-selector">
                <button 
                  className="selector-btn"
                  onClick={() => setShowEventSelector(!showEventSelector)}
                >
                  <Calendar size={18} />
                  <span>{selectedEvent?.title || 'Select Event'}</span>
                  <ChevronDown size={16} style={{ transform: showEventSelector ? 'rotate(180deg)' : 'none' }} />
                </button>
                
                <AnimatePresence>
                  {showEventSelector && (
                    <motion.div 
                      className="selector-dropdown"
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                    >
                      {events.length === 0 ? (
                        <div className="event-option" style={{ cursor: 'default', opacity: 0.8 }}>
                          <div className="event-info">
                            <h4>No host events found</h4>
                            <p>Create an event from host dashboard to see it here.</p>
                          </div>
                        </div>
                      ) : (
                        events.map(event => (
                          <div
                            key={event.id}
                            className={`event-option ${selectedEvent?.id === event.id ? 'active' : ''}`}
                            onClick={() => {
                              setSelectedEvent(event);
                              loadEventData(event.id);
                              setShowEventSelector(false);
                            }}
                          >
                            <div className="event-icon">
                              <Calendar size={20} />
                            </div>
                            <div className="event-info">
                              <h4>{event.title}</h4>
                              <p>{new Date(event.date).toLocaleDateString()} • {event.location}</p>
                            </div>
                          </div>
                        ))
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="header-actions">
              <button className="action-btn">
                <Search size={20} />
              </button>
              
              <button className="action-btn">
                <Bell size={20} />
                {alerts.length > 0 && <span className="notification-badge">{alerts.length}</span>}
              </button>
              
              <button className="action-btn">
                <Settings2 size={20} />
              </button>
              
              <div className="user-profile" onClick={onLogout}>
                <div className="user-avatar">
                  {user?.name?.charAt(0) || 'C'}
                </div>
                <span className="user-name">{user?.name || 'Coordinator'}</span>
                <ChevronDown size={16} />
              </div>
            </div>
          </div>

          {/* Date Display */}
          <div className="date-display">
            <div className="date-item">
              <CalendarDays size={18} />
              <span>Today</span>
              <strong>{currentTime.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</strong>
            </div>
            <div className="date-item">
              <Clock3 size={18} />
              <span>Current Time</span>
              <strong>{currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</strong>
            </div>
            <div className="date-item">
              <Wallet size={18} />
              <span>Event Budget</span>
              <strong>${stats.revenue.toLocaleString()}</strong>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="stats-grid">
          <motion.div 
            className="stat-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="stat-header">
              <div className="stat-icon">
                <Users size={24} />
              </div>
              <div className="stat-trend">
                <ArrowUpRight size={14} />
                +{stats.checkInRate}%
              </div>
            </div>
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Total Registrations</div>
          </motion.div>

          <motion.div 
            className="stat-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="stat-header">
              <div className="stat-icon">
                <DollarSign size={24} />
              </div>
              <div className="stat-trend">
                <Ticket size={14} />
                {stats.paidTickets} Paid
              </div>
            </div>
            <div className="stat-value">${stats.revenue.toLocaleString()}</div>
            <div className="stat-label">Revenue to Date</div>
          </motion.div>

          <motion.div 
            className="stat-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="stat-header">
              <div className="stat-icon">
                <Clock size={24} />
              </div>
              <div className="stat-trend negative">
                <ArrowDownRight size={14} />
                {stats.pending}
              </div>
            </div>
            <div className="stat-value">{stats.pending}</div>
            <div className="stat-label">Pending Tasks</div>
          </motion.div>

          <motion.div 
            className="stat-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="stat-header">
              <div className="stat-icon">
                <MessageSquare size={24} />
              </div>
              <div className="stat-trend">
                <ArrowUpRight size={14} />
                Live
              </div>
            </div>
            <div className="stat-value">{stats.unreadMessages}</div>
            <div className="stat-label">Community Messages</div>
          </motion.div>
        </div>

        {/* Alerts Section */}
        {alerts.length > 0 && (
          <div className="alerts-section">
            <div className="section-header">
              <h2>
                <Bell size={18} />
                Urgent Alerts
              </h2>
              <span className="alert-badge">{alerts.length} new</span>
            </div>

            <div className="alerts-scroll">
              {alerts.map(alert => (
                <motion.div
                  key={alert.id}
                  className={`alert-card ${alert.type}`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                >
                  <div className="alert-icon">
                    {getAlertIcon(alert)}
                  </div>
                  <div className="alert-content">
                    <div className="alert-title">{alert.title}</div>
                    <div className="alert-desc">{alert.description}</div>
                    <div className="alert-time">{alert.time}</div>
                  </div>
                  <button 
                    className="alert-close"
                    onClick={() => dismissAlert(alert.id)}
                  >
                    <X size={16} />
                  </button>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Main Grid */}
        <div className="dashboard-grid">
          {/* Attendee Management */}
          <div className="attendee-section">
            <div className="attendee-header">
              <h3>Attendee Management</h3>
              <div className="attendee-stats">
                <div className="stat-chip checked-in">
                  <UserCheck size={16} />
                  <span>{stats.checkedIn} Checked In</span>
                </div>
                <div className="stat-chip pending">
                  <Clock size={16} />
                  <span>{stats.pending} Pending</span>
                </div>
              </div>
            </div>

            {/* Search & Filters */}
            <div className="search-filters">
              <div className="search-box">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Search by name, email, ticket type..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              
              <div className="filter-group">
                <button 
                  className={`filter-btn ${filterStatus === 'all' ? 'active' : ''}`}
                  onClick={() => setFilterStatus('all')}
                >
                  All
                </button>
                <button 
                  className={`filter-btn ${filterStatus === 'checked-in' ? 'active' : ''}`}
                  onClick={() => setFilterStatus('checked-in')}
                >
                  <UserCheck size={16} />
                  Checked In
                </button>
                <button 
                  className={`filter-btn ${filterStatus === 'pending' ? 'active' : ''}`}
                  onClick={() => setFilterStatus('pending')}
                >
                  <Clock size={16} />
                  Pending
                </button>
              </div>
            </div>

            {/* Bulk Actions */}
            {selectedAttendees.length > 0 && (
              <motion.div 
                className="bulk-actions"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <div className="bulk-info">
                  <CheckCircle size={18} />
                  <span>{selectedAttendees.length} attendees selected</span>
                </div>
                <div className="bulk-buttons">
                  <button className="bulk-btn" onClick={handleBulkEmail}>
                    <Mail size={16} />
                    Email
                  </button>
                  <button className="bulk-btn" onClick={handleBulkPrint}>
                    <Printer size={16} />
                    Print Badges
                  </button>
                  <button className="bulk-btn danger" onClick={handleBulkCancel}>
                    <XCircle size={16} />
                    Cancel
                  </button>
                </div>
              </motion.div>
            )}

            {/* Attendee Table */}
            <div className="table-container">
              <table className="attendee-table">
                <thead>
                  <tr>
                    <th style={{ width: '40px' }}>
                      <input 
                        type="checkbox"
                        checked={selectedAttendees.length === filteredAttendees.length && filteredAttendees.length > 0}
                        onChange={handleSelectAll}
                      />
                    </th>
                    <th>Attendee</th>
                    <th>Ticket Type</th>
                    <th>Status</th>
                    <th>Seat</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAttendees.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--gray-500)' }}>
                        {selectedEvent ? 'No registrations yet for this event.' : 'Select an event to view registrations.'}
                      </td>
                    </tr>
                  ) : (
                    filteredAttendees.map(attendee => (
                      <motion.tr
                        key={attendee.id}
                        className={`attendee-row ${selectedAttendees.includes(attendee.id) ? 'selected' : ''}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        layout
                      >
                        <td>
                          <input 
                            type="checkbox"
                            checked={selectedAttendees.includes(attendee.id)}
                            onChange={() => handleSelectAttendee(attendee.id)}
                          />
                        </td>
                        <td>
                          <div className="attendee-info">
                            <div className="attendee-avatar">
                              {attendee.name.charAt(0)}
                            </div>
                            <div className="attendee-details">
                              <span className="attendee-name">{attendee.name}</span>
                              <span className="attendee-email">{attendee.email}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="ticket-badge">{attendee.ticketType}</span>
                        </td>
                        <td>
                          <span className={`status-badge ${attendee.status}`}>
                            {attendee.status === 'checked-in' ? '✓ Checked In' : 
                             attendee.status === 'pending' ? '⏳ Pending' : '✗ Cancelled'}
                          </span>
                        </td>
                        <td>
                          <span className="seat-number">{attendee.seatNumber || '—'}</span>
                        </td>
                        <td>
                          <div className="row-actions">
                            {attendee.status === 'pending' && (
                              <button 
                                className="row-btn"
                                onClick={() => handleCheckIn(attendee.id)}
                                title="Check In"
                              >
                                <UserCheck size={16} />
                              </button>
                            )}
                            <button 
                              className="row-btn"
                              onClick={() => setSelectedAttendeeForBadge(attendee)}
                              title="Generate Badge"
                            >
                              <QrCode size={16} />
                            </button>
                            <button className="row-btn" title="More">
                              <MoreVertical size={16} />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="dashboard-sidebar">
            {/* Badge Generator */}
            <div className="sidebar-card">
              <div className="card-header">
                <h3>
                  <QrCode size={20} />
                  Badge Generator
                </h3>
                <button
                  className="card-action"
                  onClick={() => handleGenerateBadge(selectedAttendeeForBadge)}
                  disabled={!selectedAttendeeForBadge || generatingBadge}
                  title="Download or print badge"
                >
                  <Download size={18} />
                </button>
              </div>

              {selectedAttendeeForBadge ? (
                <div className="badge-preview">
                  <div className="badge-header">
                    <div className="badge-avatar">
                      {selectedAttendeeForBadge.name.charAt(0)}
                    </div>
                    <div className="badge-info">
                      <div className="badge-name">{selectedAttendeeForBadge.name}</div>
                      <div className="badge-role">{selectedAttendeeForBadge.ticketType}</div>
                    </div>
                  </div>
                  
                  <div className="badge-qr">
                    <QrCode size={80} />
                  </div>
                  
                  <div className="badge-footer">
                    <span>{selectedEvent?.title || 'Event'}</span>
                    <span>#{selectedAttendeeForBadge.id.slice(-6)}</span>
                  </div>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--gray-400)' }}>
                  Select an attendee to generate badge
                </div>
              )}

              <button 
                className="generate-btn"
                onClick={() => handleGenerateBadge(selectedAttendeeForBadge)}
                disabled={!selectedAttendeeForBadge || generatingBadge}
              >
                {generatingBadge ? (
                  <>
                    <RefreshCw size={18} className="spinning" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Printer size={18} />
                    Generate Badge
                  </>
                )}
              </button>
            </div>

            {/* Seating Chart */}
            <div className="sidebar-card">
              <div className="card-header">
                <h3>
                  <MapIcon size={20} />
                  Seating Chart
                </h3>
                <button className="card-action">
                  <Edit size={18} />
                </button>
              </div>

              <div className="venue-map">
                <div className="stage">STAGE</div>
                
                <div className="seating-grid">
                  {seatingChart.slice(0, 5).map(row => (
                    <div key={row.row} className="seat-row">
                      <span className="row-label">{row.row}</span>
                      <div className="row-seats">
                        {row.seats.slice(0, 8).map(seat => (
                          <motion.div
                            key={seat.number}
                            className={`seat ${
                              seat.occupied ? 'occupied' : 
                              seat.vip ? 'vip' : 
                              seat.accessible ? 'accessible' : 
                              seat.reserved ? 'reserved' : ''
                            }`}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => {
                              if (!seat.occupied && selectedAttendees[0]) {
                                handleAssignSeat(seat.number, selectedAttendees[0]);
                              }
                            }}
                            title={seat.occupied ? seat.attendee?.name : 'Available'}
                          >
                            {seat.number}
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="seat-legend">
                  <div className="legend-item">
                    <div className="legend-color" style={{ background: 'var(--primary-600)' }}></div>
                    <span>Occupied</span>
                  </div>
                  <div className="legend-item">
                    <div className="legend-color" style={{ background: '#fbbf24' }}></div>
                    <span>VIP</span>
                  </div>
                  <div className="legend-item">
                    <div className="legend-color" style={{ background: 'var(--success-500)' }}></div>
                    <span>Accessible</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>

        <section className="analytics-section">
          <div className="analytics-card">
            <div className="analytics-card-header">
              <div className="analytics-card-title">
                <h3>
                  <BarChart3 size={22} />
                  Event Analytics
                </h3>
                <p>
                  A clearer view of how registrations are trending for{' '}
                  <strong>{selectedEvent?.title || 'your selected event'}</strong> over the last few days.
                </p>
              </div>
              <button className="card-action" aria-label="Analytics overview">
                <Activity size={18} />
              </button>
            </div>

            <div className="analytics-chart-layout">
              <div className="analytics-graph-panel">
                <div className="analytics-grid-lines">
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                </div>

                {analyticsTrend.some((day) => day.sales > 0) ? (
                  <div className="analytics-bars">
                    {analyticsTrend.map((day) => (
                      <div className="analytics-bar-column" key={day.date}>
                        <div className="analytics-bar-value">{day.sales}</div>
                        <div className="analytics-bar-track">
                          <motion.div
                            className="analytics-bar-fill"
                            initial={{ height: 0 }}
                            animate={{ height: `${day.height}%` }}
                            transition={{ duration: 0.45, ease: 'easeOut' }}
                            title={`${day.dateLabel}: ${day.sales} registrations, $${day.revenue}`}
                          />
                        </div>
                        <div className="analytics-bar-meta">
                          <span className="analytics-bar-day">{day.dayLabel}</span>
                          <span className="analytics-bar-date">{day.dateLabel}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="analytics-empty-state">
                    Registrations will show up here as a proper graph once attendees start signing up.
                  </div>
                )}
              </div>

              <div className="analytics-insights">
                <div className="analytics-insight-card">
                  <span className="analytics-insight-label">Peak Day</span>
                  <div className="analytics-insight-value">{heatmapSummary.peakDayLabel}</div>
                  <div className="analytics-insight-note">
                    Highest registration spike with {heatmapSummary.peakDaySales} signups in a single day.
                  </div>
                </div>

                <div className="analytics-insight-card">
                  <span className="analytics-insight-label">Total Registrations</span>
                  <div className="analytics-insight-value">{heatmapSummary.totalSales}</div>
                  <div className="analytics-insight-note">
                    Average of {heatmapSummary.avgPerDay} registrations per day across the tracked window.
                  </div>
                </div>

                <div className="analytics-insight-card">
                  <span className="analytics-insight-label">Revenue Captured</span>
                  <div className="analytics-insight-value">${heatmapSummary.totalRevenue.toLocaleString()}</div>
                  <div className="analytics-insight-note">
                    Combined ticket revenue recorded from your current event registrations.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default CoordinatorDashboard;
