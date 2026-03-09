import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../utils/api';
import { useAuthStore } from '../store/useAuthStore';
import { Zap, Eye, EyeOff, Sparkles } from 'lucide-react';

export default function Signup() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const loginAction = useAuthStore((state) => state.login);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await api.post('/auth/register', { name, email, password });
            loginAction(res.data.user, res.data.token);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.error || 'Signup failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
            <div
                className="absolute inset-0 pointer-events-none"
                style={{
                    background: 'radial-gradient(ellipse 50% 60% at 50% 50%, rgba(var(--color-primary, 108 99 255), 0.12) 0%, transparent 70%)',
                }}
            />

            <motion.div
                initial={{ opacity: 0, y: 40, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-md relative"
            >
                <div
                    className="relative rounded-3xl p-8"
                    style={{
                        background: 'rgba(15, 23, 42, 0.85)',
                        backdropFilter: 'blur(24px)',
                        border: '1px solid rgba(var(--color-primary, 108 99 255), 0.25)',
                        boxShadow: '0 25px 80px rgba(0,0,0,0.5), 0 0 60px rgba(var(--color-primary, 108 99 255), 0.1)',
                    }}
                >
                    {/* Top gradient bar */}
                    <div
                        className="absolute top-0 left-0 right-0 h-1 rounded-t-3xl"
                        style={{
                            background: 'linear-gradient(90deg, rgb(var(--color-primary, 108 99 255)), rgb(var(--color-secondary, 59 130 246)), rgb(var(--color-accent, 0 229 255)))',
                        }}
                    />

                    {/* Header */}
                    <div className="flex flex-col items-center mb-8">
                        <div className="relative mb-4">
                            <div
                                className="absolute inset-0 rounded-2xl"
                                style={{ boxShadow: '0 0 30px rgba(var(--color-primary, 108 99 255), 0.6)', borderRadius: '16px' }}
                            />
                            <img src="/logo.png" alt="Enhance IT Logo" className="w-16 h-16 rounded-2xl relative z-10" />
                        </div>
                        <h2 className="text-3xl font-extrabold text-white mb-1">Create Account</h2>
                        <div
                            className="flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold mt-2"
                            style={{
                                background: 'rgba(var(--color-accent, 0 229 255), 0.1)',
                                border: '1px solid rgba(var(--color-accent, 0 229 255), 0.3)',
                                color: `rgb(var(--color-accent, 0 229 255))`,
                            }}
                        >
                            <Zap className="w-4 h-4" />
                            Get 10 Free Credits
                        </div>
                    </div>

                    {error && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mb-5 p-3 rounded-xl text-sm text-red-400"
                            style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)' }}
                        >
                            {error}
                        </motion.div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {[
                            { label: 'Full Name', type: 'text', placeholder: 'John Doe', value: name, onChange: e => setName(e.target.value) },
                            { label: 'Email Address', type: 'email', placeholder: 'you@example.com', value: email, onChange: e => setEmail(e.target.value) },
                        ].map(field => (
                            <div key={field.label}>
                                <label className="block text-sm font-medium text-gray-400 mb-2">{field.label}</label>
                                <input
                                    type={field.type}
                                    required
                                    className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-500 input-glow transition-all"
                                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(var(--color-primary, 108 99 255), 0.2)' }}
                                    placeholder={field.placeholder}
                                    value={field.value}
                                    onChange={field.onChange}
                                />
                            </div>
                        ))}

                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Password</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    className="w-full px-4 py-3 pr-12 rounded-xl text-white placeholder-gray-500 input-glow transition-all"
                                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(var(--color-primary, 108 99 255), 0.2)' }}
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(v => !v)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        <motion.button
                            type="submit"
                            disabled={loading}
                            whileHover={{ scale: loading ? 1 : 1.02 }}
                            whileTap={{ scale: loading ? 1 : 0.98 }}
                            className="w-full btn-gradient py-3.5 rounded-xl text-base font-bold disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
                        >
                            {loading ? (
                                <><Spinner /> Creating Account...</>
                            ) : (
                                <><Sparkles className="w-5 h-5" /> Complete Sign Up</>
                            )}
                        </motion.button>
                    </form>

                    <p className="mt-6 text-center text-gray-400 text-sm">
                        Already have an account?{' '}
                        <Link
                            to="/login"
                            className="font-semibold hover:opacity-80 transition-opacity"
                            style={{ color: `rgb(var(--color-primary, 108 99 255))` }}
                        >
                            Log in
                        </Link>
                    </p>
                </div>
            </motion.div>
        </div>
    );
}

function Divider({ label }) {
    return (
        <div className="relative my-1">
            <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t" style={{ borderColor: 'rgba(var(--color-primary, 108 99 255), 0.15)' }} />
            </div>
            <div className="relative flex justify-center text-xs">
                <span className="px-3 text-gray-500" style={{ background: 'rgba(15, 23, 42, 0.85)' }}>{label}</span>
            </div>
        </div>
    );
}

function Spinner() {
    return (
        <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
    );
}
