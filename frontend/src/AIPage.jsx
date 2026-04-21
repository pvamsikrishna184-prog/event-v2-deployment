import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, Send, Bot, User, Globe, 
  Code, Brain, Rocket,
  Mic, Paperclip, Image,
  Copy, Check, ThumbsUp, ThumbsDown,
  Bookmark, Settings, X,
  ChevronRight, ChevronLeft,
  Calendar, Trophy,
  MessageSquare, RefreshCw, Loader,
  Users
} from 'lucide-react';

// Google Gemini API Configuration
const GEMINI_API_KEY = (import.meta.env.VITE_GEMINI_API_KEY || '').trim();
const GEMINI_MODEL = (import.meta.env.VITE_GEMINI_MODEL || 'gemini-2.5-flash').trim();
const GEMINI_FALLBACK_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.5-pro',
  'gemini-3.1-pro-preview',     // newest one – try it!
  'gemini-2.5-flash-001',       // explicit stable version
];
const AI_BG_VIDEO_SRC = '/idkk.mp4';
const AI_LOGO_SRC = '/Untitled design-modified.png';
let genAI = null;
const modelCache = new Map();

if (GEMINI_API_KEY) {
  try {
    genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
  } catch (error) {
    console.error('Gemini initialization error:', error);
  }
}

const getGeminiModel = (modelName) => {
  if (!genAI || !modelName) return null;
  if (modelCache.has(modelName)) return modelCache.get(modelName);
  const createdModel = genAI.getGenerativeModel({ model: modelName });
  modelCache.set(modelName, createdModel);
  return createdModel;
};

const extractGeminiError = (error) => {
  const status = error?.status || error?.code || error?.response?.status;
  const message =
    error?.message ||
    error?.error?.message ||
    (typeof error === 'string' ? error : 'Unknown Gemini error');
  return `${status ? `[${status}] ` : ''}${message}`.trim();
};

// =============================================
// AI PAGE STYLES - LIQUID GLASS THEME
// =============================================
const aiPageStyles = `
  /* AI Page Container */
  .ai-page {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100vh;
    height: 100dvh;
    min-height: 100vh;
    min-height: 100dvh;
    background: #04070d;
    z-index: 10000;
    display: flex;
    overflow: hidden;
    overscroll-behavior: contain;
    font-family: 'Outfit', sans-serif;
    isolation: isolate;
  }

  .ai-bg {
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
  }

  .ai-video-bg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    filter: brightness(0.35) saturate(0.9);
    transform: scale(1.04);
  }

  .ai-bg-overlay {
    position: absolute;
    inset: 0;
    background:
      radial-gradient(circle at top right, rgba(99, 102, 241, 0.2), transparent 32%),
      radial-gradient(circle at bottom left, rgba(236, 72, 153, 0.16), transparent 28%),
      linear-gradient(135deg, rgba(3, 6, 12, 0.78), rgba(7, 10, 18, 0.58));
  }

  .ai-orb {
    position: absolute;
    border-radius: 50%;
    filter: blur(120px);
    opacity: 0.3;
    animation: aiFloat 25s infinite alternate;
  }

  .ai-orb-1 {
    top: -20%;
    right: -10%;
    width: 800px;
    height: 800px;
    background: radial-gradient(circle, #6366f1, #8b5cf6);
  }

  .ai-orb-2 {
    bottom: -20%;
    left: -10%;
    width: 700px;
    height: 700px;
    background: radial-gradient(circle, #ec4899, #d946ef);
    animation-delay: -8s;
  }

  .ai-orb-3 {
    top: 40%;
    left: 30%;
    width: 500px;
    height: 500px;
    background: radial-gradient(circle, #06b6d4, #3b82f6);
    animation-delay: -15s;
  }

  @keyframes aiFloat {
    0% { transform: translate(0, 0) scale(1); }
    100% { transform: translate(100px, -50px) scale(1.2); }
  }

  .noise-overlay {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.05'/%3E%3C/svg%3E");
    pointer-events: none;
    z-index: 1;
  }

  /* Main Layout */
  .ai-layout {
    display: flex;
    width: 100%;
    height: 100%;
    min-width: 0;
    min-height: 0;
    position: relative;
    z-index: 2;
    backdrop-filter: blur(10px);
  }

  /* Side Toggle Menu */
  .ai-side-menu {
    width: 280px;
    background: rgba(7, 10, 18, 0.28);
    backdrop-filter: blur(26px) saturate(160%);
    -webkit-backdrop-filter: blur(26px) saturate(160%);
    border-right: 1px solid rgba(255, 255, 255, 0.1);
    display: flex;
    flex-direction: column;
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;
    min-height: 0;
    box-shadow: inset -1px 0 0 rgba(255, 255, 255, 0.05), 18px 0 40px rgba(0, 0, 0, 0.18);
  }

  .ai-side-menu::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.02));
    pointer-events: none;
  }

  .ai-side-menu.collapsed {
    width: 80px;
  }

  .ai-menu-header {
    padding: 2rem 1.5rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  }

  .ai-menu-logo {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .ai-logo-icon {
    width: 40px;
    height: 40px;
    
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    overflow: hidden;
  }

  .ai-logo-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    position: relative;
    z-index: 1;
  }

  .ai-logo-icon::after {
    content: '';
    position: absolute;
    top: -50%;
    left: -50%;
    width: 200%;
    height: 200%;
    background: linear-gradient(45deg, transparent, rgba(255,255,255,0.2), transparent);
    animation: shine 3s infinite;
  }

  @keyframes shine {
    0% { transform: translateX(-100%) translateY(-100%) rotate(45deg); }
    100% { transform: translateX(100%) translateY(100%) rotate(45deg); }
  }

  .ai-logo-text {
    font-size: 1.2rem;
    font-weight: 700;
    background: linear-gradient(135deg, #fff, #94a3b8);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .ai-menu-toggle {
    width: 32px;
    height: 32px;
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: #94a3b8;
    transition: all 0.2s ease;
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
  }

  .ai-menu-toggle:hover {
    background: rgba(255, 255, 255, 0.1);
    color: #fff;
  }

  /* Menu Items */
  .ai-menu-items {
    flex: 1;
    padding: 2rem 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .ai-menu-item {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem;
    border-radius: 12px;
    color: #94a3b8;
    cursor: pointer;
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;
  }

  .ai-menu-item::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(99, 102, 241, 0.1), transparent);
    transform: translateX(-100%);
    transition: transform 0.5s ease;
  }

  .ai-menu-item:hover::before {
    transform: translateX(100%);
  }

  .ai-menu-item:hover {
    background: rgba(255, 255, 255, 0.05);
    color: #fff;
  }

  .ai-menu-item.active {
    background: linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(139, 92, 246, 0.2));
    border: 1px solid rgba(99, 102, 241, 0.3);
    color: #fff;
  }

  .ai-menu-item.active .ai-menu-icon {
    color: #8b5cf6;
  }

  .ai-menu-icon {
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .ai-menu-label {
    flex: 1;
    font-size: 0.95rem;
    font-weight: 500;
  }

  .ai-menu-badge {
    background: #ec4899;
    color: white;
    font-size: 0.7rem;
    padding: 0.2rem 0.5rem;
    border-radius: 20px;
  }

  /* Menu Footer */
  .ai-menu-footer {
    padding: 1.5rem;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
  }

  .ai-user-profile {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .ai-user-avatar-small {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    object-fit: cover;
    border: 2px solid #8b5cf6;
  }

  .ai-user-info-small h4 {
    font-size: 0.9rem;
    margin-bottom: 0.2rem;
  }

  .ai-user-info-small p {
    font-size: 0.75rem;
    color: #94a3b8;
  }

  /* Main AI Chat Area */
  .ai-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
    background: transparent;
    backdrop-filter: blur(50px);
    -webkit-backdrop-filter: blur(40px);
    position: relative;
    overflow: hidden;
  }

  /* AI Header */
  .ai-header {
    padding: 1.5rem 2rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    flex-shrink: 0;
  }

  .ai-title {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .ai-title-icon {
    width: 48px;
    height: 48px;
 
    border-radius: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    animation: pulse 2s infinite;
  }

  .ai-title-logo {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: inherit;
    display: block;
    position: relative;
    z-index: 1;
  }


  .ai-title h2 {
    font-size: 1.5rem;
    font-weight: 700;
    background: linear-gradient(135deg, #fff, #94a3b8);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .ai-title p {
    color: #94a3b8;
    font-size: 0.9rem;
  }

  .ai-actions {
    display: flex;
    gap: 0.5rem;
  }

  .ai-action-btn {
    width: 44px;
    height: 44px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #94a3b8;
    cursor: pointer;
    transition: all 0.2s ease;
    position: relative;
  }

  .ai-action-btn:hover {
    background: rgba(255, 255, 255, 0.1);
    color: #fff;
    transform: translateY(-2px);
  }

  /* Chat Messages Area */
  .ai-chat-messages {
    flex: 1;
    overflow-y: auto;
    padding: 2rem;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    min-height: 0;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
  }

  .ai-message-wrapper {
    display: flex;
    gap: 1rem;
    max-width: 80%;
    animation: slideIn 0.3s ease;
  }

  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .ai-message-wrapper.user {
    margin-left: auto;
    flex-direction: row-reverse;
  }

  .ai-message-avatar {
    width: 40px;
    height: 40px;
    border-radius: 12px;
    background: linear-gradient(135deg, #6366f1, black);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .ai-message-avatar.bot {
    background: linear-gradient(135deg, #ec4899, #d946ef);
  }

  .ai-message-content {
    background: rgba(2, 2, 2, 0.5);
    border: 1px solid rgba(255, 255, 255, 0.05);
    border-radius: 20px;
    padding: 1.2rem 1.5rem;
    position: relative;
    backdrop-filter: blur(10px);
  }

  .ai-message-wrapper.user .ai-message-content {
    background: linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(139, 92, 246, 0.2));
    border-color: rgba(99, 102, 241, 0.3);
  }

  .ai-message-text {
    color: #fff;
    line-height: 1.6;
    font-size: 0.95rem;
  }

  .ai-message-text p {
    margin-bottom: 0.5rem;
  }

  .ai-message-text code {
    background: rgba(0, 0, 0, 0.3);
    padding: 0.2rem 0.4rem;
    border-radius: 6px;
    font-family: 'Fira Code', monospace;
    font-size: 0.85rem;
    color: #8b5cf6;
  }

  .ai-message-text pre {
    background: rgba(0, 0, 0, 0.3);
    padding: 1rem;
    border-radius: 12px;
    overflow-x: auto;
    margin: 0.5rem 0;
  }

  .ai-message-time {
    font-size: 0.7rem;
    color: #94a3b8;
    margin-top: 0.5rem;
    text-align: right;
  }

  .ai-message-actions {
    display: flex;
    gap: 0.5rem;
    margin-top: 0.5rem;
    opacity: 0;
    transition: opacity 0.2s ease;
  }

  .ai-message-wrapper:hover .ai-message-actions {
    opacity: 1;
  }

  .ai-message-action-btn {
    width: 28px;
    height: 28px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #94a3b8;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .ai-message-action-btn:hover {
    background: rgba(255, 255, 255, 0.1);
    color: #fff;
  }

  /* Typing Indicator */
  .ai-typing-indicator {
    display: flex;
    gap: 0.5rem;
    padding: 1rem 1.5rem;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.05);
    border-radius: 20px;
    width: fit-content;
  }

  .ai-typing-dot {
    width: 8px;
    height: 8px;
    background: #333;
    border-radius: 50%;
    animation: typingBounce 1.4s infinite ease-in-out;
  }

  .ai-typing-dot:nth-child(1) { animation-delay: -0.32s; }
  .ai-typing-dot:nth-child(2) { animation-delay: -0.16s; }

  @keyframes typingBounce {
    0%, 80%, 100% { transform: scale(0); }
    40% { transform: scale(1); }
  }

  /* Input Area */
  .ai-chat-input-area {
    padding: 1.5rem 2rem calc(1.5rem + env(safe-area-inset-bottom, 0px));
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    background: rgba(10, 12, 20, 0.8);
    flex-shrink: 0;
  }

  .ai-input-container {
    display: flex;
    gap: 1rem;
    align-items: flex-end;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 24px;
    padding: 0.5rem 0.5rem 0.5rem 1.5rem;
    transition: all 0.3s ease;
    min-width: 0;
  }

  .ai-input-container:focus-within {
    border-color: #8b5cf6;
    box-shadow: 0 0 0 4px rgba(139, 92, 246, 0.1);
  }

  .ai-input-tools {
    display: flex;
    gap: 0.5rem;
    align-items: center;
  }

  .ai-tool-btn {
    width: 40px;
    height: 40px;
    background: transparent;
    border: none;
    border-radius: 12px;
    color: #94a3b8;
    cursor: pointer;
    transition: all 0.2s ease;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .ai-tool-btn:hover {
    background: rgba(255, 255, 255, 0.05);
    color: #fff;
  }

  .ai-chat-input {
    flex: 1;
    background: transparent;
    border: none;
    color: #fff;
    font-size: 1rem;
    padding: 0.75rem 0;
    max-height: 120px;
    min-height: 24px;
    resize: none;
    overflow-y: auto;
    font-family: 'Outfit', sans-serif;
  }

  .ai-chat-input:focus {
    outline: none;
  }

  .ai-chat-input::placeholder {
    color: #4a5568;
  }

  .ai-send-btn {
    width: 48px;
    height: 48px;
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
    border: none;
    border-radius: 16px;
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;
  }

  .ai-send-btn::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    width: 0;
    height: 0;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.3);
    transform: translate(-50%, -50%);
    transition: width 0.3s, height 0.3s;
  }

  .ai-send-btn:hover::before {
    width: 100px;
    height: 100px;
  }

  .ai-send-btn:hover {
    transform: scale(1.05);
    box-shadow: 0 10px 30px rgba(139, 92, 246, 0.4);
  }

  .ai-send-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  /* Suggestions */
  .ai-suggestions {
    display: flex;
    gap: 0.75rem;
    margin-top: 1rem;
    flex-wrap: wrap;
  }

  .ai-suggestion-chip {
    padding: 0.6rem 1.2rem;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 30px;
    color: #94a3b8;
    font-size: 0.85rem;
    cursor: pointer;
    transition: all 0.2s ease;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .ai-suggestion-chip:hover {
    background: rgba(139, 92, 246, 0.1);
    border-color: rgba(139, 92, 246, 0.3);
    color: #fff;
    transform: translateY(-2px);
  }

  /* Welcome Screen */
  .ai-welcome-screen {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 2rem;
    text-align: center;
  }

  .ai-welcome-icon {
    width: 120px;
    height: 120px;
    background: linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(139, 92, 246, 0.2));
    border-radius: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 2rem;
    position: relative;
    animation: float 3s infinite ease-in-out;
  }

  @keyframes float {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-20px); }
  }

  .ai-welcome-title {
    font-size: 2.5rem;
    font-weight: 800;
    margin-bottom: 1rem;
    background: linear-gradient(135deg, #fff, #8b5cf6);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .ai-welcome-subtitle {
    color: #94a3b8;
    font-size: 1.1rem;
    margin-bottom: 3rem;
    max-width: 600px;
  }

  .ai-feature-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1.5rem;
    max-width: 800px;
  }

  .ai-feature-card {
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.05);
    border-radius: 20px;
    padding: 1.5rem;
    transition: all 0.3s ease;
  }

  .ai-feature-card:hover {
    transform: translateY(-5px);
    border-color: rgba(139, 92, 246, 0.3);
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
  }

  .ai-feature-icon {
    width: 48px;
    height: 48px;
    background: linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(139, 92, 246, 0.2));
    border-radius: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 1rem;
    color: #8b5cf6;
  }

  .ai-feature-card h4 {
    font-size: 1rem;
    margin-bottom: 0.5rem;
  }

  .ai-feature-card p {
    color: #94a3b8;
    font-size: 0.85rem;
    line-height: 1.5;
  }

  /* Responsive */
  @media (max-width: 768px) {
    .ai-side-menu {
      position: absolute;
      left: 0;
      top: 0;
      height: 100%;
      z-index: 10;
    }

    .ai-side-menu.collapsed {
      transform: translateX(-100%);
    }

    .ai-header {
      padding: 1.25rem;
      align-items: flex-start;
    }

    .ai-title {
      min-width: 0;
    }

    .ai-title h2 {
      font-size: 1.15rem;
    }

    .ai-title p {
      font-size: 0.8rem;
    }

    .ai-chat-messages {
      padding: 1.25rem;
    }

    .ai-chat-input-area {
      padding: 1rem 1rem calc(1rem + env(safe-area-inset-bottom, 0px));
    }

    .ai-input-container {
      padding-left: 1rem;
    }

    .ai-feature-grid {
      grid-template-columns: 1fr;
    }

    .ai-message-wrapper {
      max-width: 100%;
    }

    .ai-suggestions {
      flex-wrap: nowrap;
      overflow-x: auto;
      padding-bottom: 0.25rem;
    }

    .ai-suggestion-chip {
      white-space: nowrap;
    }
  }

  /* Loading Spinner Animation */
  .ai-loading-spinner {
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
`;

// =============================================
// AI PAGE COMPONENT
// =============================================
const AIPage = ({ onClose, user }) => {
  const navigate = useNavigate();
  const [menuCollapsed, setMenuCollapsed] = useState(false);
  const [activeMenuItem, setActiveMenuItem] = useState('ai-chat');
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState(null);
  const messagesEndRef = useRef(null);
  const chatInputRef = useRef(null);
  const chatStorageKey = `aiChatHistory_${user?.id || user?.email || 'guest'}`;

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Focus input on mount
  useEffect(() => {
    chatInputRef.current?.focus();
  }, []);

  useEffect(() => {
    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
    };
  }, []);

  // Load chat history from localStorage
  useEffect(() => {
    const defaultWelcomeMessage = {
      id: 'welcome',
      role: 'assistant',
      content: '👋 Hello! I\'m your AI assistant powered by EvntSphere. I can help you with event recommendations, answer questions about hackathons, provide coding help, and much more. What would you like to know?',
      timestamp: new Date().toISOString()
    };

    try {
      const savedMessages = localStorage.getItem(chatStorageKey);
      if (savedMessages) {
        setMessages(JSON.parse(savedMessages));
      } else {
        setMessages([defaultWelcomeMessage]);
      }
    } catch (error) {
      console.error('Failed to load AI chat history:', error);
      setMessages([
        defaultWelcomeMessage
      ]);
    }
  }, [chatStorageKey]);

  // Save messages to localStorage
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem(chatStorageKey, JSON.stringify(messages));
    }
  }, [messages, chatStorageKey]);

 const sendMessageToGemini = async (message, history, file = null) => {
    if (!GEMINI_API_KEY) {
      return '⚠️ Gemini API key is missing. Add VITE_GEMINI_API_KEY in your .env and restart the dev server.';
    }

    if (!genAI) {
      return '⚠️ Gemini model failed to initialize. Verify your API key and model configuration.';
    }

    // Prepare history for Gemini
    // 1. Exclude the last message (current user input) because we send it via chat.sendMessage()
    // 2. Filter out invalid messages
    // 3. Map to Gemini format
    let formattedHistory = history
      .slice(0, -1)
      .filter((m) => (m?.role === 'user' || m?.role === 'assistant') && m?.content)
      .map((m) => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.content }]
      }));

    // 4. Ensure history starts with a 'user' role
    // Gemini requires the first message in history to be from the user.
    // We skip leading model messages (like the welcome message).
    while (formattedHistory.length > 0 && formattedHistory[0].role !== 'user') {
      formattedHistory.shift();
    }

    const modelCandidates = [...new Set([GEMINI_MODEL, ...GEMINI_FALLBACK_MODELS].filter(Boolean))];
    let lastError = null;
    let preferredError = null;

    for (const modelName of modelCandidates) {
      try {
        const currentModel = getGeminiModel(modelName);
        if (!currentModel) continue;

        const chat = currentModel.startChat({ history: formattedHistory });
        const result = await chat.sendMessage(message);
        const responseText = result?.response?.text?.();
        return responseText || 'I could not generate a response right now. Please try again.';
      } catch (error) {
        lastError = error;
        const details = extractGeminiError(error);
        const lowerDetails = details.toLowerCase();
        console.error(`Gemini API Error (${modelName}):`, error);

        if (/401|403|unauthorized|permission|api key/.test(lowerDetails)) {
          return `⚠️ Gemini rejected the request. Check key permissions. (${details})`;
        }

        if (/429|quota|rate limit/.test(lowerDetails)) {
          console.warn(`Rate limit reached for ${modelName}, trying next model...`);
          preferredError = error;
          continue;
        }

        if (/404|not found|model/.test(lowerDetails)) {
          console.warn(`Model ${modelName} not found, trying next...`);
          continue;
        }

        return `⚠️ AI connection error. ${details}`;
      }
    }

    const finalError = preferredError || lastError;
    if (finalError) {
      return `⚠️ Gemini model unavailable. Tried: ${modelCandidates.join(', ')}. ${extractGeminiError(finalError)}`;
    }

    return '⚠️ Gemini request failed for an unknown reason.';
    
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputMessage,
      timestamp: new Date().toISOString()
    };

    const conversationHistory = [...messages, userMessage];
    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);
    setIsTyping(true);

    // Get response from Gemini
    const geminiResponse = await sendMessageToGemini(inputMessage, conversationHistory);

    setIsTyping(false);

    const assistantMessage = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: geminiResponse,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, assistantMessage]);
    setIsLoading(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleCopyMessage = (content, messageId) => {
    navigator.clipboard.writeText(content);
    setCopiedMessageId(messageId);
    setTimeout(() => setCopiedMessageId(null), 2000);
  };

  const handleNewChat = () => {
    setMessages([
      {
        id: 'welcome-' + Date.now(),
        role: 'assistant',
        content: '👋 Hello! I\'m your AI assistant powered by Gemini. How can I help you today?',
        timestamp: new Date().toISOString()
      }
    ]);
    localStorage.removeItem(chatStorageKey);
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Menu items
  const menuItems = [
    { id: 'home', icon: <Rocket size={20} />, label: 'Home', path: '/' },
    { id: 'all-events', icon: <Calendar size={20} />, label: 'All Events', badge: 24, path: '/all-events' },
    { id: 'ai-chat', icon: <Bot size={20} />, label: 'AI Assistant', badge: 'New' },
    { id: 'discover', icon: <Globe size={20} />, label: 'Discover', path: '/' },
    { id: 'leaderboard', icon: <Trophy size={20} />, label: 'Leaderboard', path: '/leaderboard' },
    { id: 'community', icon: <Users size={20} />, label: 'Community', path: '/community' },
    { id: 'saved', icon: <Bookmark size={20} />, label: 'Saved', path: '/saved' },
    { id: 'settings', icon: <Settings size={20} />, label: 'Settings' },
  ];

  // Suggestion chips
  const suggestions = [
    { icon: <Trophy size={16} />, text: 'Find hackathons near me' },
    { icon: <Code size={16} />, text: 'Help with React code' },
    { icon: <Calendar size={16} />, text: 'Upcoming tech events' },
    { icon: <Brain size={16} />, text: 'AI project ideas' },
  ];

  return (
    <>
      <style>{aiPageStyles}</style>
      <div className="ai-page">
        {/* Animated Background */}
        <div className="ai-bg">
          <video
            className="ai-video-bg"
            autoPlay
            muted
            loop
            playsInline
          >
            <source src={AI_BG_VIDEO_SRC} type="video/mp4" />
          </video>
          <div className="ai-bg-overlay"></div>
          <div className="ai-orb ai-orb-1"></div>
          <div className="ai-orb ai-orb-2"></div>
          <div className="ai-orb ai-orb-3"></div>
          <div className="noise-overlay"></div>
        </div>

        <div className="ai-layout">
          {/* Side Toggle Menu */}
          <motion.div 
            className={`ai-side-menu ${menuCollapsed ? 'collapsed' : ''}`}
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            <div className="ai-menu-header">
              <div className="ai-menu-logo">
                <div className="ai-logo-icon">
                  <img src={AI_LOGO_SRC} alt="EvntSphere AI logo" className="ai-logo-image" />
                </div>
                {!menuCollapsed && <span className="ai-logo-text">EventHorizon</span>}
              </div>
              <button 
                className="ai-menu-toggle"
                onClick={() => setMenuCollapsed(!menuCollapsed)}
              >
                {menuCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
              </button>
            </div>

            <div className="ai-menu-items">
              {menuItems.map(item => (
                <motion.div
                  key={item.id}
                  className={`ai-menu-item ${activeMenuItem === item.id ? 'active' : ''}`}
                  onClick={() => {
                    setActiveMenuItem(item.id);
                    if (item.path) {
                      navigate(item.path);
                      onClose();
                    }
                  }}
                  whileHover={{ x: 5 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <span className="ai-menu-icon">{item.icon}</span>
                  {!menuCollapsed && (
                    <>
                      <span className="ai-menu-label">{item.label}</span>
                      {item.badge && (
                        <span className="ai-menu-badge">{item.badge}</span>
                      )}
                    </>
                  )}
                </motion.div>
              ))}
            </div>

            <div className="ai-menu-footer">
              {!menuCollapsed ? (
                <div className="ai-user-profile">
                  <img 
                    src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email}`} 
                    alt={user?.name}
                    className="ai-user-avatar-small"
                  />
                  <div className="ai-user-info-small">
                    <h4>{user?.name || 'User'}</h4>
                    <p>Premium Member</p>
                  </div>
                </div>
              ) : (
                <img 
                  src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email}`} 
                  alt={user?.name}
                  className="ai-user-avatar-small"
                  style={{ margin: '0 auto' }}
                />
              )}
            </div>
          </motion.div>

          {/* Main AI Chat Area */}
          <div className="ai-main">
            {/* AI Header */}
            <div className="ai-header">
              <div className="ai-title">
                <div className="ai-title-icon">
                  <img src={AI_LOGO_SRC} alt="EvntSphere AI logo" className="ai-title-logo" />
                </div>
                <div>
                  <h2>EvntSphere Assistant</h2>
                  <p>Ai assistant</p>
                </div>
              </div>
              <div className="ai-actions">
                <button className="ai-action-btn" onClick={handleNewChat} title="New Chat">
                  <MessageSquare size={18} />
                </button>
                <button className="ai-action-btn" title="Voice Input">
                  <Mic size={18} />
                </button>
                <button className="ai-action-btn" onClick={onClose} title="Close">
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="ai-chat-messages">
              {messages.length === 1 && messages[0].role === 'assistant' ? (
                <div className="ai-welcome-screen">
                  <div className="ai-welcome-icon">
                    <Sparkles size={48} color="#8b5cf6" />
                  </div>
                  <h1 className="ai-welcome-title">AI Assistant</h1>
                  <p className="ai-welcome-subtitle">
                    Ask me anything about events, hackathons, coding, or get personalized recommendations
                  </p>
                  
                  <div className="ai-feature-grid">
                    <div className="ai-feature-card">
                      <div className="ai-feature-icon">
                        <Trophy size={24} />
                      </div>
                      <h4>Event Discovery</h4>
                      <p>Find the perfect hackathon or competition for your skills</p>
                    </div>
                    <div className="ai-feature-card">
                      <div className="ai-feature-icon">
                        <Code size={24} />
                      </div>
                      <h4>Coding Help</h4>
                      <p>Get assistance with programming challenges</p>
                    </div>
                    <div className="ai-feature-card">
                      <div className="ai-feature-icon">
                        <Rocket size={24} />
                      </div>
                      <h4>Project Ideas</h4>
                      <p>Generate innovative project concepts</p>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {messages.map(message => (
                    <div key={message.id} className={`ai-message-wrapper ${message.role}`}>
                      <div className={`ai-message-avatar ${message.role}`}>
                        {message.role === 'user' ? <User size={18} /> : <Bot size={18} />}
                      </div>
                      <div className="ai-message-content">
                        <div className="ai-message-text">
                          {message.content.split('\n').map((paragraph, idx) => (
                            <p key={idx}>{paragraph}</p>
                          ))}
                        </div>
                        <div className="ai-message-time">
                          {formatTime(message.timestamp)}
                        </div>
                        <div className="ai-message-actions">
                          <button 
                            className="ai-message-action-btn"
                            onClick={() => handleCopyMessage(message.content, message.id)}
                          >
                            {copiedMessageId === message.id ? <Check size={14} /> : <Copy size={14} />}
                          </button>
                          <button className="ai-message-action-btn">
                            <ThumbsUp size={14} />
                          </button>
          
                          <button className="ai-message-action-btn">
                            <ThumbsDown size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {isTyping && (
                    <div className="ai-message-wrapper bot">
                      <div className="ai-message-avatar bot">
                        <Bot size={18} />
                      </div>
                      <div className="ai-typing-indicator">
                        <div className="ai-typing-dot"></div>
                        <div className="ai-typing-dot"></div>
                        <div className="ai-typing-dot"></div>
                      </div>
                    </div>
                  )}
                  
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Input Area */}
            <div className="ai-chat-input-area">
              <div className="ai-input-container">
                <div className="ai-input-tools">
                  <button className="ai-tool-btn">
                    <Paperclip size={18} />
                  </button>
                  <button className="ai-tool-btn">
                    <Image size={18} />
                  </button>
                </div>
                
                <textarea
                  ref={chatInputRef}
                  className="ai-chat-input"
                  placeholder="Ask me anything about events, coding, or get recommendations..."
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  rows="1"
                />
                
                <button 
                  className="ai-send-btn"
                  onClick={handleSendMessage}
                  disabled={!inputMessage.trim() || isLoading}
                >
                  {isLoading ? <Loader size={20} className="ai-loading-spinner" /> : <Send size={20} />}
                </button>
              </div>

              {/* Suggestions */}
              <div className="ai-suggestions">
                {suggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    className="ai-suggestion-chip"
                    onClick={() => setInputMessage(suggestion.text)}
                  >
                    {suggestion.icon}
                    {suggestion.text}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AIPage;
