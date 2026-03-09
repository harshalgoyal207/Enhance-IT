import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Info, Sparkles, Zap } from 'lucide-react';
import api from '../utils/api';
import { useAuthStore } from '../store/useAuthStore';
import { useNavigate } from 'react-router-dom';

const plans = [
    {
        id: 'starter',
        title: 'Starter',
        price: '49',
        credits: 20,
        features: [
            'Standard resolution upscaling',
            'Basic detail enhancement',
            'Standard processing speed',
            'Email support',
        ],
        highlighted: false,
    },
    {
        id: 'pro',
        title: 'Pro',
        price: '99',
        credits: 50,
        features: [
            'High resolution upscaling (4x)',
            'Advanced noise reduction',
            'Fast processing priority',
            'Bulk upload & enhance',
            'Priority support',
        ],
        highlighted: true,
    },
    {
        id: 'ultra',
        title: 'Ultra',
        price: '199',
        credits: 120,
        features: [
            'Max resolution upscaling (8x)',
            'Professional face restoration',
            'Top processing priority',
            'Bulk upload & enhance',
            'API access',
            'Dedicated support',
        ],
        highlighted: false,
    },
];

export default function Pricing() {
    const { isAuthenticated, updateCredits } = useAuthStore();
    const navigate = useNavigate();

    const handlePurchase = async (planId) => {
        if (!isAuthenticated) { navigate('/login'); return; }
        try {
            const { data } = await api.post('/payments/orders', { planId });
            const order = data.data;
            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY || 'rzp_test_YourTestKeyHere',
                amount: order.amount,
                currency: 'INR',
                name: 'Enhance IT',
                description: `Purchase ${planId} Plan`,
                order_id: order.id,
                handler: async (response) => {
                    try {
                        const verifyRes = await api.post('/payments/verify', {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                            planId,
                        });
                        if (verifyRes.data.success) {
                            updateCredits(verifyRes.data.credits);
                            alert('Payment successful! Credits added.');
                        }
                    } catch (err) {
                        alert('Payment verification failed.');
                    }
                },
                prefill: { name: 'User', email: 'user@example.com', contact: '9999999999' },
                theme: { color: '#6C63FF' },
            };
            const rzp1 = new window.Razorpay(options);
            rzp1.on('payment.failed', (r) => alert(r.error.description));
            rzp1.open();
        } catch (err) {
            alert('Error initializing payment');
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
            {/* Spotlight */}
            <div
                className="absolute left-0 right-0 top-0 h-96 pointer-events-none"
                style={{
                    background: 'radial-gradient(ellipse 60% 80% at 50% 0%, rgba(var(--color-primary, 108 99 255), 0.12) 0%, transparent 70%)',
                }}
            />

            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-center mb-20 relative z-10"
            >
                <div
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-6"
                    style={{
                        background: 'rgba(var(--color-primary, 108 99 255), 0.1)',
                        border: '1px solid rgba(var(--color-primary, 108 99 255), 0.3)',
                        color: `rgb(var(--color-accent, 0 229 255))`,
                    }}
                >
                    <Sparkles className="w-4 h-4" />
                    Simple Credit-Based Pricing
                </div>
                <h1 className="text-5xl md:text-6xl font-extrabold mb-4">
                    Choose Your <span className="text-gradient">Plan</span>
                </h1>
                <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                    Purchase credits as you need them. No subscriptions required.
                </p>
            </motion.div>

            {/* Pricing Cards */}
            <div className="grid md:grid-cols-3 gap-8 relative z-10">
                {plans.map((plan, i) => (
                    <PricingCard
                        key={plan.id}
                        {...plan}
                        delay={i * 0.1}
                        onPurchase={() => handlePurchase(plan.id)}
                    />
                ))}
            </div>

            {/* Note */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="mt-16 text-center relative z-10"
            >
                <p
                    className="text-gray-400 flex items-center justify-center gap-2 text-sm"
                >
                    <Info className="w-4 h-4" style={{ color: `rgb(var(--color-accent, 0 229 255))` }} />
                    Payments are securely processed via Razorpay.&nbsp;
                    <strong className="text-white">1 credit = 1 enhanced image.</strong>
                </p>
            </motion.div>
        </div>
    );
}

function PricingCard({ title, price, credits, features, highlighted, delay, onPurchase }) {
    const [hovered, setHovered] = useState(false);

    return (
        <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay }}
            whileHover={{ y: -10, scale: 1.02 }}
            onHoverStart={() => setHovered(true)}
            onHoverEnd={() => setHovered(false)}
            className="relative rounded-3xl p-8 flex flex-col"
            style={{
                background: highlighted
                    ? `linear-gradient(135deg, rgba(var(--color-primary, 108 99 255), 0.15), rgba(var(--color-secondary, 59 130 246), 0.08))`
                    : 'rgba(255,255,255,0.03)',
                border: highlighted
                    ? `1px solid rgba(var(--color-primary, 108 99 255), 0.5)`
                    : `1px solid rgba(var(--color-primary, 108 99 255), 0.12)`,
                backdropFilter: 'blur(20px)',
                boxShadow: highlighted
                    ? '0 0 0 1px rgba(var(--color-primary, 108 99 255), 0.3), 0 25px 60px rgba(var(--color-primary, 108 99 255), 0.25)'
                    : hovered ? '0 20px 60px rgba(0,0,0,0.4)' : 'none',
                transition: 'all 0.3s ease',
            }}
        >
            {/* Most Popular Badge */}
            {highlighted && (
                <div
                    className="absolute -top-4 left-1/2 -translate-x-1/2 px-5 py-1.5 rounded-full text-sm font-bold flex items-center gap-2"
                    style={{
                        background: 'linear-gradient(135deg, rgb(var(--color-primary, 108 99 255)), rgb(var(--color-accent, 0 229 255)))',
                        boxShadow: '0 4px 20px rgba(var(--color-primary, 108 99 255), 0.5)',
                    }}
                >
                    <Zap className="w-3.5 h-3.5" />
                    Most Popular
                </div>
            )}

            {/* Corner glow for highlighted */}
            {highlighted && (
                <div
                    className="absolute top-0 right-0 w-40 h-40 rounded-full pointer-events-none"
                    style={{
                        background: `rgb(var(--color-primary, 108 99 255))`,
                        opacity: 0.08,
                        filter: 'blur(40px)',
                        transform: 'translate(30%, -30%)',
                    }}
                />
            )}

            {/* Plan Info */}
            <div className="mb-8 relative z-10">
                <div
                    className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-4"
                    style={{
                        background: 'rgba(var(--color-primary, 108 99 255), 0.1)',
                        border: '1px solid rgba(var(--color-primary, 108 99 255), 0.2)',
                        color: `rgb(var(--color-accent, 0 229 255))`,
                    }}
                >
                    {title} Plan
                </div>
                <div className="flex items-end gap-2 mb-1">
                    <span className="text-5xl font-extrabold text-white">₹{price}</span>
                </div>
                <p
                    className="font-bold text-lg"
                    style={{ color: `rgb(var(--color-accent, 0 229 255))` }}
                >
                    {credits} Credits
                </p>
            </div>

            {/* Features */}
            <ul className="space-y-3 mb-8 flex-grow relative z-10">
                {features.map((feature, idx) => (
                    <motion.li
                        key={idx}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: delay + idx * 0.05 }}
                        className="flex items-start gap-3"
                    >
                        <div
                            className="flex-shrink-0 mt-0.5 w-5 h-5 rounded-full flex items-center justify-center"
                            style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.4)' }}
                        >
                            <Check className="w-3 h-3 text-emerald-400" />
                        </div>
                        <span className="text-gray-300 text-sm">{feature}</span>
                    </motion.li>
                ))}
            </ul>

            {/* CTA */}
            <motion.button
                onClick={onPurchase}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className={`w-full py-4 rounded-2xl font-bold text-base transition-all relative z-10 ${highlighted
                        ? 'btn-gradient text-white'
                        : 'text-white'
                    }`}
                style={!highlighted ? {
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(var(--color-primary, 108 99 255), 0.3)',
                } : {
                    boxShadow: '0 8px 30px rgba(var(--color-primary, 108 99 255), 0.4)',
                }}
            >
                Choose {title}
            </motion.button>
        </motion.div>
    );
}
