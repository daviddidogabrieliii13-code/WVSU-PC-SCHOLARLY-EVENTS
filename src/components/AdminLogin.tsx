import React, { useState } from 'react';

interface AdminLoginProps {
  onLoginSuccess: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(false);

    // Artificial delay for realism
    setTimeout(() => {
      if (username === 'admin' && password === 'wvsu2025') {
        onLoginSuccess();
      } else {
        setError(true);
        setLoading(false);
        // Reset error after animation
        setTimeout(() => setError(false), 2000);
      }
    }, 800);
  };

  return (
    <div className={`w-full max-w-[420px] glass-card p-8 md:p-12 ${error ? 'animate-shake border-error' : ''}`}>
      <div className="flex flex-col items-center mb-8">
        <div className="w-16 h-16 bg-primary-dark rounded-2xl flex items-center justify-center text-gold mb-4 shadow-xl">
          <span className="material-symbols-outlined text-[40px]">shield</span>
        </div>
        <h2 className="font-headline font-extrabold text-2xl text-primary dark:text-white text-center leading-tight">
          WVSU-PC ADMIN Portal
        </h2>
        <p className="text-sm text-text-muted dark:text-gold/60 mt-1">
          Scholarly Events Management System
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-1">
          <label className="text-[10px] font-bold uppercase tracking-[0.1em] text-text-muted dark:text-white/40 ml-1">
            System Username
          </label>
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-[20px]">
              person
            </span>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full input-glass pl-10"
              placeholder="Username"
              autoFocus
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-bold uppercase tracking-[0.1em] text-text-muted dark:text-white/40 ml-1">
            Portal Password
          </label>
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-[20px]">
              lock
            </span>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full input-glass pl-10 pr-10"
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-primary dark:hover:text-gold transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">
                {showPassword ? 'visibility_off' : 'visibility'}
              </span>
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-error text-xs font-bold justify-center bg-error/10 py-2 rounded-lg">
            <span className="material-symbols-outlined text-[16px]">error</span>
            Invalid credentials. Please try again.
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full btn-gold h-12 relative overflow-hidden"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-primary-dark border-t-transparent rounded-full animate-spin"></div>
          ) : (
            'Login'
          )}
        </button>
      </form>

      <div className="mt-8 pt-6 border-t border-border/50 text-center">
        <p className="text-[10px] font-medium text-text-muted">
          WVSU Pototan Campus © 2025
        </p>
      </div>
    </div>
  );
};
