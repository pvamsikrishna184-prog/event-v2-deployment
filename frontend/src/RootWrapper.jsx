import React, { useState } from 'react';
import LandingPage from './LandingPage'; // The new file provided above
import App from './App'; // Your existing App.jsx file

const parseStoredUser = () => {
  try {
    const rawValue = localStorage.getItem('eventHorizonCurrentUser');
    if (!rawValue) return null;

    const parsed = JSON.parse(rawValue);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    console.warn('Invalid stored user data. Resetting session.');
    localStorage.removeItem('eventHorizonCurrentUser');
    return null;
  }
};

const RootWrapper = () => {
  // State to control if the user has logged in
  const [user, setUser] = useState(parseStoredUser);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    localStorage.setItem('eventHorizonCurrentUser', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('eventHorizonCurrentUser');
  };

  // If not authenticated, show Landing Page
  if (!user) {
    return <LandingPage onLoginSuccess={handleLoginSuccess} />;
  }

  // If authenticated, show the Main App
  return <App user={user} onLogout={handleLogout} />;
};

export default RootWrapper;
