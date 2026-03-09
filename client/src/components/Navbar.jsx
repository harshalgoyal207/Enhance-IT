import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, LogIn, LayoutDashboard, LogOut, Palette } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { useNavigate } from 'react-router-dom';

const THEMES = [
    { id: 'default', label: 'Cosmic', color: '#6c63ff' },
    { id: 'emerald', label: 'Emerald', color: '#10b981' },
    { id: 'rose', label: 'Rose', color: '#f43f5e' },
    { id: 'amber', label: 'Amber', color: '#f59e0b' },
    { id: 'mono', label: 'Mono', color: '#a0a0b4' },
];

export default function Navbar({ theme, themes, onThemeChange }) {
    const { isAuthenticated, user, logout } = useAuthStore();
    const navigate = useNavigate();
    const [showPalette, setShowPalette] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const themesList = themes || THEMES;

    React.useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleLogout = () => { logout(); navigate('/'); };

    return (
        <nav
            className="sticky top-0 z-50 transition-all duration-500"
            style={{
                background: scrolled ? 'rgba(10, 15, 30, 0.85)' : 'rgba(10, 15, 30, 0.5)',
                backdropFilter: 'blur(24px)',
                WebkitBackdropFilter: 'blur(24px)',
                borderBottom: '1px solid rgba(var(--color-primary, 108 99 255), 0.15)',
                boxShadow: scrolled ? '0 4px 30px rgba(0,0,0,0.4)' : 'none',
            }}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">

                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-3 group">
                        <div className="relative">
                            <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                                style={{ boxShadow: '0 0 20px rgba(var(--color-primary, 108 99 255), 0.8), 0 0 40px rgba(var(--color-primary, 108 99 255), 0.4)', borderRadius: '12px' }} />
                            <motion.img src="/logo.png" alt="Enhance IT Logo" className="w-10 h-10 rounded-xl shadow-lg relative z-10"
                                whileHover={{ scale: 1.1, rotate: 5 }} transition={{ type: 'spring', stiffness: 300 }} />
                        </div>
                        <span className="text-xl font-bold tracking-tight"><span className="text-shimmer">Enhance IT</span></span>
                    </Link>

                    {/* Nav Links */}
                    <div className="hidden md:flex items-center space-x-8">
                        <Link to="/enhance" className="nav-link text-sm font-medium">Enhance</Link>
                        {isAuthenticated && <Link to="/history" className="nav-link text-sm font-medium">History</Link>}
                    </div>

                    {/* Right Side */}
                    <div className="flex items-center space-x-3">

                        {/* Color Theme Switcher */}
                        <div className="relative">
                            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                                onClick={() => setShowPalette(v => !v)}
                                className="p-2 rounded-xl transition-all"
                                style={{ background: 'rgba(var(--color-primary, 108 99 255), 0.1)', border: '1px solid rgba(var(--color-primary, 108 99 255), 0.3)' }}
                                title="Change color theme"
                            >
                                <Palette className="w-5 h-5" style={{ color: `rgb(var(--color-accent, 0 229 255))` }} />
                            </motion.button>

                            <AnimatePresence>
                                {showPalette && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: -10, scale: 0.9 }}
                                        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                                        className="absolute right-0 top-12 rounded-2xl p-4 z-50"
                                        style={{ background: 'rgba(15, 23, 42, 0.95)', backdropFilter: 'blur(20px)', border: '1px solid rgba(var(--color-primary, 108 99 255), 0.3)', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', minWidth: '160px' }}
                                    >
                                        <p className="text-xs text-gray-400 font-medium uppercase tracking-widest mb-3">Color Theme</p>
                                        <div className="space-y-2">
                                            {themesList.map(t => (
                                                <button key={t.id} onClick={() => { onThemeChange?.(t.id); setShowPalette(false); }}
                                                    className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all hover:bg-white/10"
                                                    style={{ color: theme === t.id ? 'white' : 'rgba(255,255,255,0.6)' }}
                                                >
                                                    <div className={`color-swatch flex-shrink-0 ${theme === t.id ? 'active' : ''}`} style={{ background: t.color }} />
                                                    {t.label}
                                                    {theme === t.id && <span className="ml-auto text-xs opacity-60">✓</span>}
                                                </button>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {isAuthenticated ? (
                            <>
                                <Link to="/dashboard" className="hidden sm:flex items-center gap-2 nav-link text-sm font-medium">
                                    <LayoutDashboard className="w-4 h-4" /> Dashboard
                                </Link>
                                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                                    onClick={handleLogout}
                                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-gray-300 hover:text-red-400 hover:bg-red-500/10 transition-all"
                                >
                                    <LogOut className="w-4 h-4" />
                                    <span className="hidden sm:inline">Log out</span>
                                </motion.button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="nav-link text-sm font-medium flex items-center gap-2">
                                    <LogIn className="w-4 h-4" /><span className="hidden sm:inline">Log in</span>
                                </Link>
                                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                                    <Link to="/signup" className="btn-gradient px-4 py-2 rounded-xl flex items-center gap-2 text-sm">
                                        <Zap className="w-4 h-4" /> Sign up
                                    </Link>
                                </motion.div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}
