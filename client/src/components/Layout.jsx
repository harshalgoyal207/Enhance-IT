import React, { useState, useEffect } from 'react';
import Navbar from './Navbar';

const THEMES = [
  { id: 'default', label: 'Cosmic', color: '#6c63ff' },
  { id: 'emerald', label: 'Emerald', color: '#10b981' },
  { id: 'rose', label: 'Rose', color: '#f43f5e' },
  { id: 'amber', label: 'Amber', color: '#f59e0b' },
  { id: 'mono', label: 'Mono', color: '#a0a0b4' },
];

// Floating particles config
const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${Math.random() * 100}%`,
  size: `${4 + Math.random() * 8}px`,
  duration: `${6 + Math.random() * 10}s`,
  delay: `${Math.random() * 8}s`,
  opacity: 0.3 + Math.random() * 0.5,
}));

export default function Layout({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('ui-theme') || 'default');

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'default') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', theme);
    }
    localStorage.setItem('ui-theme', theme);
  }, [theme]);

  return (
    <div className="min-h-screen flex flex-col relative" style={{ background: 'rgb(var(--color-bg, 15 23 42))' }}>
      {/* Aurora Animated Background */}
      <div className="aurora-bg" aria-hidden="true">
        <div className="aurora-blob aurora-blob-1" />
        <div className="aurora-blob aurora-blob-2" />
        <div className="aurora-blob aurora-blob-3" />
        <div className="aurora-blob aurora-blob-4" />
      </div>

      {/* Floating Particles */}
      <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
        {PARTICLES.map(p => (
          <div
            key={p.id}
            className="particle"
            style={{
              left: p.left,
              bottom: '-20px',
              width: p.size,
              height: p.size,
              animationDuration: p.duration,
              animationDelay: p.delay,
              opacity: p.opacity,
            }}
          />
        ))}
      </div>

      {/* Grid overlay */}
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(var(--color-primary, 108 99 255), 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(var(--color-primary, 108 99 255), 0.03) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
        aria-hidden="true"
      />

      {/* Navbar */}
      <Navbar theme={theme} themes={THEMES} onThemeChange={setTheme} />

      {/* Main Content */}
      <main className="flex-grow relative z-10">
        {children}
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t py-10" style={{ borderColor: 'rgba(var(--color-primary, 108 99 255), 0.15)', background: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(20px)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3 group">
            <div className="relative">
              <div className="absolute inset-0 rounded-lg pulse-glow" />
              <img src="/logo.png" alt="Enhance IT Logo" className="w-8 h-8 rounded-lg relative z-10 group-hover:scale-110 transition-transform duration-300" />
            </div>
            <span className="text-gray-400 group-hover:text-white transition-colors">
              &copy; {new Date().getFullYear()} <span className="text-gradient font-semibold">Enhance IT</span>. All rights reserved.
            </span>
          </div>

          <div className="flex items-center gap-6">
            {['Terms', 'Privacy', 'Contact'].map(link => (
              <a key={link} href="#" className="nav-link text-sm">
                {link}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
