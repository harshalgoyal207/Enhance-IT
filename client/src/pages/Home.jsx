import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, Image as ImageIcon, Shield, Sparkles, ArrowRight, Star } from 'lucide-react';

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.15, delayChildren: 0.2 }
    }
};

const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } }
};

export default function Home() {
    return (
        <div className="flex flex-col items-center justify-center">

            {/* ── Hero ── */}
            <section className="w-full py-24 px-4 text-center relative overflow-hidden">
                {/* Spotlight */}
                <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                        background: 'radial-gradient(ellipse 60% 50% at 50% 0%, rgba(var(--color-primary, 108 99 255), 0.18) 0%, transparent 70%)',
                    }}
                />

                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="max-w-5xl mx-auto"
                >
                    {/* Badge */}
                    <motion.div variants={itemVariants} className="flex justify-center mb-8">
                        <div
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium"
                            style={{
                                background: 'rgba(var(--color-primary, 108 99 255), 0.1)',
                                border: '1px solid rgba(var(--color-primary, 108 99 255), 0.3)',
                                color: `rgb(var(--color-accent, 0 229 255))`,
                            }}
                        >
                            <Sparkles className="w-4 h-4" />
                            AI-Powered Image Enhancement
                            <span
                                className="ml-1 px-2 py-0.5 rounded-full text-xs font-bold"
                                style={{ background: 'rgba(var(--color-primary, 108 99 255), 0.2)' }}
                            >
                                NEW
                            </span>
                        </div>
                    </motion.div>

                    {/* Logo */}
                    <motion.div variants={itemVariants} className="flex justify-center mb-10">
                        <div className="relative float">
                            <div
                                className="absolute inset-0 rounded-3xl"
                                style={{
                                    boxShadow: '0 0 40px rgba(var(--color-primary, 108 99 255), 0.6), 0 0 80px rgba(var(--color-primary, 108 99 255), 0.3)',
                                    borderRadius: '20px',
                                }}
                            />
                            <img
                                src="/logo.png"
                                alt="Enhance IT Logo"
                                className="w-28 h-28 rounded-3xl shadow-2xl relative z-10"
                                style={{ transform: 'perspective(300px) rotateX(5deg)' }}
                            />
                        </div>
                    </motion.div>

                    {/* Headline */}
                    <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-extrabold mb-6 tracking-tight leading-tight">
                        Transform Your Images<br />
                        with{' '}
                        <span className="text-gradient">Next-Gen AI</span>
                    </motion.h1>

                    {/* Sub */}
                    <motion.p variants={itemVariants} className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed">
                        Upscale, sharpen, and restore your photos in seconds. Professional quality AI enhancement for creators and businesses.
                    </motion.p>

                    {/* CTA Buttons */}
                    <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-6">
                        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
                            <Link
                                to="/signup"
                                className="btn-gradient px-8 py-4 rounded-2xl text-lg font-bold flex items-center gap-3 w-full sm:w-auto justify-center"
                                style={{ boxShadow: '0 10px 40px rgba(var(--color-primary, 108 99 255), 0.4)' }}
                            >
                                <Zap className="w-5 h-5" />
                                Start Enhancing Free
                                <ArrowRight className="w-5 h-5" />
                            </Link>
                        </motion.div>

                        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
                            <Link
                                to="/signup"
                                className="px-8 py-4 rounded-2xl text-lg font-semibold border flex items-center gap-2 w-full sm:w-auto justify-center transition-all hover:bg-white/10"
                                style={{ border: '1px solid rgba(var(--color-primary, 108 99 255), 0.3)', color: 'rgba(255,255,255,0.8)' }}
                            >
                                Create Free Account
                            </Link>
                        </motion.div>
                    </motion.div>

                    <motion.p variants={itemVariants} className="text-sm text-gray-500 flex items-center justify-center gap-1">
                        <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                        Free to use. Sign up and enhance your images instantly.
                    </motion.p>

                    {/* Stats Row */}
                    <motion.div
                        variants={itemVariants}
                        className="mt-16 grid grid-cols-3 gap-6 max-w-lg mx-auto"
                    >
                        {[
                            { value: '50K+', label: 'Images Enhanced' },
                            { value: '4x', label: 'Resolution Boost' },
                            { value: '99%', label: 'Satisfaction' },
                        ].map(stat => (
                            <div key={stat.label} className="text-center">
                                <p className="text-2xl font-extrabold text-gradient">{stat.value}</p>
                                <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
                            </div>
                        ))}
                    </motion.div>
                </motion.div>
            </section>

            {/* ── Features ── */}
            <section className="w-full py-24 px-4 relative">
                <div
                    className="absolute inset-0 pointer-events-none"
                    style={{ background: 'rgba(0,0,0,0.2)' }}
                />

                <div className="max-w-7xl mx-auto relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="text-center mb-16"
                    >
                        <p
                            className="text-sm font-semibold uppercase tracking-widest mb-3"
                            style={{ color: `rgb(var(--color-accent, 0 229 255))` }}
                        >
                            Why choose us
                        </p>
                        <h2 className="text-4xl md:text-5xl font-extrabold mb-4">
                            Why Choose <span className="text-gradient">Enhance IT</span>?
                        </h2>
                        <p className="text-gray-400 max-w-2xl mx-auto text-lg">
                            Our cutting-edge AI models deliver unprecedented quality for all your image enhancement needs.
                        </p>
                    </motion.div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            {
                                icon: <ImageIcon className="w-8 h-8" />,
                                title: 'Crystal Clear Upscaling',
                                description: 'Increase resolution up to 4x without losing detail. Perfect for print or large displays.',
                                delay: 0,
                            },
                            {
                                icon: <Zap className="w-8 h-8" />,
                                title: 'Lightning Fast',
                                description: 'Process multiple images simultaneously with our optimized cloud infrastructure.',
                                delay: 0.1,
                            },
                            {
                                icon: <Shield className="w-8 h-8" />,
                                title: 'Secure & Private',
                                description: 'Your images are processed securely and automatically deleted after processing.',
                                delay: 0.2,
                            },
                        ].map((feat, i) => (
                            <FeatureCard key={i} {...feat} />
                        ))}
                    </div>
                </div>
            </section>

            {/* ── How it works ── */}
            <section className="w-full py-24 px-4 relative">
                <div className="max-w-5xl mx-auto text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-4xl font-extrabold mb-16">
                            Three Steps to <span className="text-gradient">Perfection</span>
                        </h2>
                    </motion.div>

                    <div className="grid md:grid-cols-3 gap-8 relative">
                        {/* Connector Line */}
                        <div
                            className="absolute top-12 left-1/6 right-1/6 h-px hidden md:block"
                            style={{ background: 'linear-gradient(90deg, transparent, rgba(var(--color-primary, 108 99 255), 0.4), transparent)' }}
                        />

                        {[
                            { step: '01', title: 'Upload', desc: 'Drop your image in — supports JPG, PNG, WEBP up to 20MB.' },
                            { step: '02', title: 'Enhance', desc: 'Our AI analyses and enhances every pixel in seconds.' },
                            { step: '03', title: 'Download', desc: 'Get your crystal-clear, upscaled image instantly.' },
                        ].map((s, i) => (
                            <motion.div
                                key={s.step}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.15 }}
                                className="glass-card p-8 rounded-3xl card-3d text-center"
                            >
                                <div
                                    className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black mx-auto mb-6"
                                    style={{
                                        background: `linear-gradient(135deg, rgba(var(--color-primary, 108 99 255), 0.2), rgba(var(--color-accent, 0 229 255), 0.2))`,
                                        border: `1px solid rgba(var(--color-primary, 108 99 255), 0.4)`,
                                        color: `rgb(var(--color-accent, 0 229 255))`,
                                    }}
                                >
                                    {s.step}
                                </div>
                                <h3 className="text-xl font-bold mb-3">{s.title}</h3>
                                <p className="text-gray-400">{s.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}

function FeatureCard({ icon, title, description, delay }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay }}
            whileHover={{ y: -8, scale: 1.02 }}
            className="glass-card p-8 rounded-3xl card-3d group"
        >
            <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6 transition-all duration-500 group-hover:scale-110"
                style={{
                    background: `linear-gradient(135deg, rgba(var(--color-primary, 108 99 255), 0.15), rgba(var(--color-secondary, 59 130 246), 0.15))`,
                    border: `1px solid rgba(var(--color-primary, 108 99 255), 0.3)`,
                    color: `rgb(var(--color-accent, 0 229 255))`,
                    boxShadow: '0 0 20px rgba(var(--color-primary, 108 99 255), 0.2)',
                }}
            >
                {icon}
            </div>
            <h3 className="text-xl font-bold mb-3 text-white">{title}</h3>
            <p className="text-gray-400 leading-relaxed">{description}</p>
        </motion.div>
    );
}
