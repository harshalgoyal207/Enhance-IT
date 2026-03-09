import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Download, Trash2, History as HistoryIcon } from 'lucide-react';
import api from '../utils/api';

export default function History() {
    const [historyItems, setHistoryItems] = useState([]);
    const [loading, setLoading] = useState(true);

    React.useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        try {
            const res = await api.get('/images/history');
            setHistoryItems(res.data.data.map(item => ({
                id: item._id,
                name: item.filename || 'enhanced_image.jpg',
                date: new Date(item.createdAt).toLocaleString(),
                original: item.originalImageUrl,
                enhanced: item.enhancedImageUrl
            })));
        } catch (error) {
            console.error("Failed to fetch history", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        try {
            await api.delete(`/images/history/${id}`);
            setHistoryItems(prev => prev.filter(item => item.id !== id));
        } catch (error) {
            console.error("Failed to delete", error);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2">Enhancement History</h1>
                <p className="text-gray-400">View and manage your previously enhanced images. Drag the slider to compare before & after.</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {loading && (
                    <div className="col-span-full py-20 text-center text-gray-400">
                        <div className="w-10 h-10 border-4 border-brand-cyan border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                        Loading your history...
                    </div>
                )}

                {!loading && historyItems.map((item) => (
                    <HistoryCard key={item.id} item={item} onDelete={() => handleDelete(item.id)} />
                ))}

                {!loading && historyItems.length === 0 && (
                    <div className="col-span-full py-20 text-center glass-card rounded-2xl">
                        <div className="inline-block p-4 bg-white/5 rounded-full mb-4">
                            <HistoryIcon className="w-8 h-8 text-gray-400" />
                        </div>
                        <p className="text-gray-400 text-lg">Your history is empty.</p>
                        <p className="text-gray-500 text-sm mt-2">Enhance your first image to see it here!</p>
                    </div>
                )}
            </div>
        </div>
    );
}

function HistoryCard({ item, onDelete }) {
    const [sliderPos, setSliderPos] = useState(50);
    const containerRef = useRef(null);
    const isDragging = useRef(false);

    const updateSlider = (clientX) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
        setSliderPos((x / rect.width) * 100);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-2xl overflow-hidden flex flex-col"
        >
            {/* Before/After Slider */}
            <div
                ref={containerRef}
                className="relative aspect-square bg-black/30 overflow-hidden select-none cursor-ew-resize"
                onMouseDown={(e) => { isDragging.current = true; updateSlider(e.clientX); }}
                onMouseMove={(e) => { if (isDragging.current) updateSlider(e.clientX); }}
                onMouseUp={() => { isDragging.current = false; }}
                onMouseLeave={() => { isDragging.current = false; }}
                onTouchMove={(e) => updateSlider(e.touches[0].clientX)}
            >
                {/* Original Image (full background) */}
                <img
                    src={item.original}
                    alt="Original (Before)"
                    className="absolute inset-0 w-full h-full object-cover"
                />

                {/* Enhanced Image (clipped to right of slider) */}
                <div
                    className="absolute inset-0 overflow-hidden"
                    style={{ clipPath: `inset(0 0 0 ${sliderPos}%)` }}
                >
                    <img
                        src={item.enhanced}
                        alt="Enhanced (After)"
                        className="w-full h-full object-cover"
                    />
                </div>

                {/* Slider Divider */}
                <div
                    className="absolute top-0 bottom-0 w-1 bg-white z-20 shadow-xl"
                    style={{ left: `${sliderPos}%`, transform: 'translateX(-50%)' }}
                >
                    <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 bg-white rounded-full flex items-center justify-center shadow-2xl border-2 border-gray-100">
                        <span className="text-gray-700 text-base font-bold">⟺</span>
                    </div>
                </div>

                {/* Labels */}
                <span className="absolute top-2 left-2 z-10 bg-black/60 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-bold text-white pointer-events-none">
                    Before
                </span>
                <span className="absolute top-2 right-2 z-10 bg-brand-cyan/90 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-bold text-white pointer-events-none">
                    After ✨
                </span>
            </div>

            {/* Card Footer */}
            <div className="p-4 flex items-center justify-between bg-dark-bg/40 backdrop-blur-xl">
                <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-white truncate text-sm" title={item.name}>{item.name}</h3>
                    <p className="text-xs text-gray-400 mt-0.5">{item.date}</p>
                </div>
                <div className="flex items-center gap-2 ml-3 flex-shrink-0">
                    <a
                        href={item.enhanced}
                        target="_blank"
                        rel="noopener noreferrer"
                        download={item.name}
                        className="p-2 bg-brand-cyan/10 hover:bg-brand-cyan/20 text-brand-cyan rounded-lg transition-colors"
                        title="Download enhanced image"
                    >
                        <Download className="w-4 h-4" />
                    </a>
                    <button
                        onClick={onDelete}
                        className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors border border-red-500/20"
                        title="Delete"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </motion.div>
    );
}
