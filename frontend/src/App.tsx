import React, { useState, useEffect } from 'react';
import './App.css';
import MultiSearch from './components/MultiSearch';
import LinkGrid from './components/LinkGrid';
import useTheme from './hooks/useTheme';
import SettingsPanel from './components/SettingsPanel';
import AuthModal from './components/AuthModal';

import DateTimeWidget from './components/DateTimeWidget';
import WeatherWidget from './components/WeatherWidget';
import QuoteWidget from './components/QuoteWidget';

const App = () => {
  const { theme, toggleTheme } = useTheme();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [user, setUser] = useState<{ username: string; token: string } | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const username = localStorage.getItem('username');
    if (token && username) {
      setUser({ username, token });
    }
  }, []);

  const handleLoginSuccess = (token: string, username: string) => {
    localStorage.setItem('token', token);
    localStorage.setItem('username', username);
    setUser({ username, token });
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    setUser(null);
    window.location.reload(); // Reload to clear state
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>MiniH Dock</h1>
        <div className="header-actions">
          {user ? (
            <div className="user-info">
              <span>{user.username}</span>
              <button onClick={handleLogout} className="text-btn">退出</button>
            </div>
          ) : (
            <button onClick={() => setIsAuthOpen(true)} className="text-btn">登录/注册</button>
          )}
          <button onClick={() => setIsSettingsOpen(true)} className="icon-btn">
            ⚙️
          </button>
          <button onClick={toggleTheme} className="icon-btn">
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
        </div>
      </header>
      <main>
        <div className="fixed-content">
          <div className="widgets-container">
            <DateTimeWidget />
            <WeatherWidget />
          </div>
          <MultiSearch />
        </div>
        <div className="scrollable-content">
          <LinkGrid isLoggedIn={!!user} />
        </div>
        <QuoteWidget />
      </main>
      <SettingsPanel isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      <AuthModal 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)} 
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
};

export default App;
