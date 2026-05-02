import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { StudentPortal } from './components/StudentPortal.tsx';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import { AdminLogin } from './components/AdminLogin.tsx';
import { useData } from './hooks/useData.ts';

type View = 'STUDENT' | 'LOGIN' | 'ADMIN';

export default function App() {
  const [view, setView] = useState<View>('STUDENT');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const {
    events,
    registrations,
    isLoaded,
    addEvent,
    updateEvent,
    deleteEvent,
    addRegistration,
    updateRegistration,
  } = useData();

  useEffect(() => {
    document.body.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  const handleLogout = () => {
    setView('STUDENT');
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-primary">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin"></div>
          <p className="font-headline font-bold text-primary dark:text-gold animate-pulse tracking-widest text-[10px] uppercase">
            Initializing WVSU Portal
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${theme}`}>
      {/* Header */}
      <header className="glass-header h-16 px-4 md:px-8 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setView('STUDENT')}>
          <div className="w-10 h-10 bg-primary-dark dark:bg-gold rounded-xl flex items-center justify-center text-gold dark:text-primary-dark shadow-lg group-hover:scale-110 transition-transform">
            <span className="material-symbols-outlined text-[28px]">school</span>
          </div>
          <div>
            <h1 className="font-headline font-extrabold text-lg md:text-xl text-primary dark:text-white leading-none">
              Scholarly Events
            </h1>
            <p className="text-[10px] md:text-xs text-text-muted dark:text-gold-light/80 font-medium tracking-tight">
              WVSU POTOTAN CAMPUS
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-6">
          <button 
            onClick={toggleTheme}
            className="p-2 hover:bg-gold/10 dark:hover:bg-primary-light/10 rounded-full text-text-primary dark:text-gold transition-all active:scale-90"
            title="Toggle Theme"
          >
            <span className="material-symbols-outlined">
              {theme === 'light' ? 'dark_mode' : 'light_mode'}
            </span>
          </button>

          {view === 'STUDENT' ? (
            <button 
              onClick={() => setView('LOGIN')}
              className="text-sm font-semibold text-primary dark:text-gold hover:underline underline-offset-4 transition-all"
            >
              Admin Login
            </button>
          ) : view === 'LOGIN' ? (
            <button 
              onClick={() => setView('STUDENT')}
              className="text-sm font-semibold text-primary dark:text-gold hover:underline underline-offset-4 transition-all"
            >
              Back to Portal
            </button>
          ) : (
            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-gold font-bold text-xs ring-2 ring-gold/30">
                  WA
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-primary dark:text-white leading-none">WVSU-PC ADMIN</p>
                  <p className="text-[10px] text-text-muted leading-none mt-1 uppercase tracking-widest">Administrator</p>
                </div>
              </div>
              <button 
                onClick={handleLogout}
                className="p-2 hover:bg-error/10 text-error rounded-lg flex items-center gap-1 transition-all group"
                title="Logout"
              >
                <span className="material-symbols-outlined text-[20px] group-hover:translate-x-1 transition-transform">logout</span>
              </button>
            </div>
          )}
        </div>
        
        {/* Accent gold line */}
        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-gold to-transparent opacity-40"></div>
      </header>

      <main className="relative">
        <AnimatePresence mode="wait">
          {view === 'STUDENT' && (
            <motion.div
              key="student"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <StudentPortal 
                events={events} 
                onRegister={addRegistration} 
              />
            </motion.div>
          )}

          {view === 'LOGIN' && (
            <motion.div
              key="login"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.3 }}
              className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4"
            >
              <AdminLogin onLoginSuccess={() => setView('ADMIN')} />
            </motion.div>
          )}

          {view === 'ADMIN' && (
            <motion.div
              key="admin"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <AdminDashboard 
                events={events}
                registrations={registrations}
                onAddEvent={addEvent}
                onUpdateEvent={updateEvent}
                onDeleteEvent={deleteEvent}
                onUpdateRegistration={updateRegistration}
                onLogout={handleLogout}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Grid Overlay for High-Tech feel */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] dark:opacity-[0.05] z-[-1]" 
           style={{ backgroundImage: 'radial-gradient(circle, #2563eb 0.5px, transparent 0.5px)', backgroundSize: '24px 24px' }}>
      </div>
    </div>
  );
}
