import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Image as ImageIcon, History as HistoryIcon, Zap, TrendingUp, ArrowUpRight } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};
const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } }
};

export default function Dashboard() {
    const { user } = useAuthStore();

    const quickActions = [
        { icon: <Zap className="w-6 h-6" />, title: 'Enhance Images', desc: 'Upload & enhance your photos with AI', to: '/enhance', color: 'primary' },
        { icon: <HistoryIcon className="w-6 h-6" />, title: 'View History', desc: 'See all your previously enhanced images', to: '/history', color: 'secondary' },
        { icon: <ImageIcon className="w-6 h-6" />, title: 'Bulk Enhance', desc: 'Upload multiple images at once', to: '/enhance', color: 'accent' },
    ];

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="absolute left-0 right-0 top-16 h-64 pointer-events-none"
                style={{ background: 'radial-gradient(ellipse 60% 100% at 50% 0%, rgba(var(--color-primary, 108 99 255), 0.1) 0%, transparent 80%)' }}
            />

            <motion.div variants={containerVariants} initial="hidden" animate="visible" className="relative z-10">

                {/* Header */}
                <motion.div variants={itemVariants} className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-10 gap-4">
                    <div>
                        <p className="text-sm font-semibold uppercase tracking-widest mb-2" style={{ color: `rgb(var(--color-accent, 0 229 255))` }}>Dashboard</p>
                        <h1 className="text-3xl md:text-4xl font-extrabold mb-1">
                            Welcome back, <span className="text-gradient">{user?.name || 'Creator'}</span> 👋
                        </h1>
                        <p className="text-gray-400">Ready to enhance your images with AI?</p>
                    </div>
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
                        <Link to="/enhance" className="btn-gradient px-6 py-3 rounded-2xl font-semibold flex items-center gap-2 text-sm"
                            style={{ boxShadow: '0 8px 30px rgba(var(--color-primary, 108 99 255), 0.4)' }}>
                            <Zap className="w-4 h-4" /> Enhance Now
                        </Link>
                    </motion.div>
                </motion.div>

                {/* Quick Actions Grid */}
                <motion.div variants={itemVariants} className="grid md:grid-cols-3 gap-6 mb-10">
                    {quickActions.map((action, i) => (
                        <QuickActionCard key={i} {...action} />
                    ))}
                </motion.div>

                {/* Info Card */}
                <motion.div variants={itemVariants} className="rounded-3xl p-8"
                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(var(--color-primary, 108 99 255), 0.15)', backdropFilter: 'blur(20px)' }}
                >
                    <h2 className="text-2xl font-extrabold mb-4">How It Works</h2>
                    <div className="grid md:grid-cols-3 gap-6">
                        {[
                            { step: '01', title: 'Upload', desc: 'Drop any JPG, PNG or WEBP image into the Enhance page.' },
                            { step: '02', title: 'AI Enhances', desc: 'Real-ESRGAN AI upscales your image 4x with stunning clarity.' },
                            { step: '03', title: 'Download', desc: 'Get your enhanced image instantly — saved to your History.' },
                        ].map(s => (
                            <div key={s.step} className="flex gap-4">
                                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-black flex-shrink-0"
                                    style={{ background: `rgba(var(--color-primary, 108 99 255), 0.15)`, border: `1px solid rgba(var(--color-primary, 108 99 255), 0.3)`, color: `rgb(var(--color-accent, 0 229 255))` }}>
                                    {s.step}
                                </div>
                                <div><h3 className="font-bold text-white mb-1">{s.title}</h3><p className="text-gray-400 text-sm">{s.desc}</p></div>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </motion.div>
        </div>
    );
}

function QuickActionCard({ icon, title, desc, to, color }) {
    const colorMap = {
        primary: 'var(--color-primary, 108 99 255)',
        secondary: 'var(--color-secondary, 59 130 246)',
        accent: 'var(--color-accent, 0 229 255)',
    };
    const c = colorMap[color];
    return (
        <motion.div whileHover={{ y: -6, scale: 1.02 }} className="rounded-3xl p-6 relative overflow-hidden group"
            style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid rgba(${c}, 0.2)`, backdropFilter: 'blur(20px)' }}>
            <div className="absolute top-0 right-0 w-24 h-24 rounded-full pointer-events-none"
                style={{ background: `rgb(${c})`, opacity: 0.06, filter: 'blur(20px)', transform: 'translate(30%, -30%)' }} />
            <div className="p-2.5 rounded-xl inline-block mb-4" style={{ background: `rgba(${c}, 0.1)`, border: `1px solid rgba(${c}, 0.3)`, color: `rgb(${c})` }}>
                {icon}
            </div>
            <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
            <p className="text-gray-400 text-sm mb-4">{desc}</p>
            <Link to={to} className="flex items-center gap-1 text-sm font-semibold transition-opacity hover:opacity-80" style={{ color: `rgb(${c})` }}>
                Get started <ArrowUpRight className="w-4 h-4" />
            </Link>
        </motion.div>
    );
}
