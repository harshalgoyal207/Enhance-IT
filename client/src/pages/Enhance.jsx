import React, { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, Zap, Activity, CheckCircle, Download, AlertCircle } from 'lucide-react';
import api from '../utils/api';
import { useAuthStore } from '../store/useAuthStore';

export default function Enhance() {
    const [images, setImages] = useState([]);
    const [isEnhancing, setIsEnhancing] = useState(false);
    const [isDragOver, setIsDragOver] = useState(false);
    const [error, setError] = useState('');
    const { user } = useAuthStore();
    const fileInputRef = useRef(null);

    const addFiles = useCallback((files) => {
        const imageFiles = Array.from(files).filter(f => f.type.startsWith('image/'));
        const newImages = imageFiles.map(file => ({
            id: Math.random().toString(36).slice(2),
            file,
            originalUrl: URL.createObjectURL(file),
            enhancedUrl: null,
            status: 'pending', // pending | enhancing | done | error
            name: file.name,
        }));
        setImages(prev => [...prev, ...newImages]);
    }, []);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        setIsDragOver(false);
        addFiles(e.dataTransfer.files);
    }, [addFiles]);

    const handleDragOver = (e) => { e.preventDefault(); setIsDragOver(true); };
    const handleDragLeave = () => setIsDragOver(false);

    const handleRemove = (id) => {
        setImages(prev => prev.filter(img => img.id !== id));
    };

    // Convert image to base64 at high quality for server enhancement
    // Max 2048px to preserve detail; PNG (lossless) so no quality is lost before server processes it
    const compressToBase64 = (file) => new Promise((resolve, reject) => {
        const img = new Image();
        const objectUrl = URL.createObjectURL(file);
        img.onload = () => {
            const MAX = 2048; // Raised from 1024 → 2048 to preserve more detail
            let { width, height } = img;
            if (width > MAX || height > MAX) {
                if (width > height) { height = Math.round((height * MAX) / width); width = MAX; }
                else { width = Math.round((width * MAX) / height); height = MAX; }
            }
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(img, 0, 0, width, height);
            URL.revokeObjectURL(objectUrl);
            // Use PNG (lossless) so no quality is destroyed before server enhancement
            resolve(canvas.toDataURL('image/png'));
        };
        img.onerror = reject;
        img.src = objectUrl;
    });

    const handleEnhance = async () => {
        setError('');
        setIsEnhancing(true);

        // Capture pending images BEFORE updating status (React state is batched)
        const pendingImages = images.filter(img => img.status === 'pending');

        if (pendingImages.length === 0) {
            setIsEnhancing(false);
            return;
        }

        // Now mark as enhancing
        setImages(prev => prev.map(img => img.status === 'pending' ? { ...img, status: 'enhancing' } : img));

        try {
            // Compress & convert files to base64
            const base64List = await Promise.all(pendingImages.map(img => compressToBase64(img.file)));
            const filenames = pendingImages.map(img => img.name);

            const res = await api.post('/images/enhance', { images: base64List, filenames });

            const enhancedData = res.data.data;

            setImages(prev => prev.map((img) => {
                const enhancedIdx = pendingImages.findIndex(p => p.id === img.id);
                if (enhancedIdx !== -1 && enhancedData[enhancedIdx]) {
                    return { ...img, status: 'done', enhancedUrl: enhancedData[enhancedIdx].enhancedImageUrl };
                }
                return img;
            }));

        } catch (err) {
            console.error('Enhancement failed:', err);
            setError(err.response?.data?.error || 'Enhancement failed. Please try again.');
            setImages(prev => prev.map(img => img.status === 'enhancing' ? { ...img, status: 'error' } : img));
        } finally {
            setIsEnhancing(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2">Enhance Images</h1>
                <p className="text-gray-400">Upload images and our AI will upscale and enhance them 4x — completely free.</p>
            </div>

            {/* Upload Area */}
            <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={() => fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                className={`w-full h-64 border-2 border-dashed rounded-3xl flex flex-col items-center justify-center cursor-pointer group mb-10 relative overflow-hidden transition-all duration-300
                    ${isDragOver ? 'border-brand-cyan bg-brand-cyan/5 scale-[1.01]' : 'border-white/20 bg-white/5 hover:bg-white/10 hover:border-white/30'}`}
            >
                <div className="bg-white/5 p-4 rounded-full mb-4 group-hover:scale-110 transition-transform">
                    <Upload className={`w-8 h-8 ${isDragOver ? 'text-brand-cyan' : 'text-brand-blue'}`} />
                </div>
                <p className="text-xl font-medium mb-2">{isDragOver ? 'Drop images here!' : 'Drag & drop your images here'}</p>
                <p className="text-sm text-gray-500 mb-5">Supports JPG, PNG, WEBP up to 10MB</p>
                <span className="btn-gradient px-6 py-2.5 rounded-xl text-sm font-semibold shadow-lg">Browse Files</span>
                <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => addFiles(e.target.files)}
                />
            </motion.div>

            {/* Error */}
            {error && (
                <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {/* Images Grid */}
            <AnimatePresence>
                {images.length > 0 && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-8 rounded-3xl">
                        {/* Header */}
                        <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
                            <h2 className="text-2xl font-bold">{images.length} Image{images.length !== 1 ? 's' : ''}</h2>
                            <div className="flex items-center gap-4">
                                <button
                                    onClick={handleEnhance}
                                    disabled={isEnhancing || images.filter(i => i.status === 'pending').length === 0}
                                    className="btn-gradient px-8 py-4 rounded-xl font-bold text-lg flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed shadow-lg"
                                >
                                    {isEnhancing ? (
                                        <><Activity className="w-5 h-5 animate-pulse" /> Enhancing...</>
                                    ) : (
                                        <><Zap className="w-5 h-5" /> Enhance All</>
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {images.map((img) => (
                                <ImageCard key={img.id} img={img} onRemove={() => handleRemove(img.id)} />
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

function ImageCard({ img, onRemove }) {
    const [sliderPos, setSliderPos] = useState(50);
    const sliderRef = useRef(null);
    const isDragging = useRef(false);

    const handleMouseMove = (e) => {
        if (!isDragging.current || !sliderRef.current) return;
        const rect = sliderRef.current.getBoundingClientRect();
        const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
        setSliderPos((x / rect.width) * 100);
    };

    const handleTouchMove = (e) => {
        if (!sliderRef.current) return;
        const rect = sliderRef.current.getBoundingClientRect();
        const x = Math.max(0, Math.min(e.touches[0].clientX - rect.left, rect.width));
        setSliderPos((x / rect.width) * 100);
    };

    const statusColors = {
        pending: 'text-gray-400',
        enhancing: 'text-brand-cyan',
        done: 'text-green-400',
        error: 'text-red-400',
    };

    const statusLabels = {
        pending: 'Ready',
        enhancing: 'Enhancing...',
        done: '✓ Enhanced',
        error: 'Failed',
    };

    return (
        <motion.div layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
            className="glass-card rounded-2xl overflow-hidden">

            {/* Image Preview / Before-After Slider */}
            <div
                ref={sliderRef}
                className="relative aspect-square bg-black/30 overflow-hidden select-none"
                onMouseMove={handleMouseMove}
                onMouseUp={() => { isDragging.current = false; }}
                onMouseLeave={() => { isDragging.current = false; }}
                onTouchMove={handleTouchMove}
            >
                {/* Original Image (full width, background) */}
                <img src={img.originalUrl} alt="Original" className="absolute inset-0 w-full h-full object-cover" />

                {/* Enhanced Image - only shown when done, clipped from left moving slider right */}
                {img.status === 'done' && img.enhancedUrl && (
                    <>
                        <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 0 0 ${sliderPos}%)` }}>
                            <img src={img.enhancedUrl} alt="Enhanced" className="w-full h-full object-cover" />
                        </div>
                        {/* Slider divider */}
                        <div
                            className="absolute top-0 bottom-0 w-0.5 bg-white/80 cursor-ew-resize z-10"
                            style={{ left: `${sliderPos}%` }}
                            onMouseDown={(e) => { e.preventDefault(); isDragging.current = true; }}
                        >
                            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-xl">
                                <span className="text-gray-800 text-xs font-bold">⟺</span>
                            </div>
                        </div>
                        {/* Labels */}
                        <span className="absolute top-2 left-2 z-10 bg-black/60 backdrop-blur px-2 py-1 rounded-md text-xs font-bold text-white">Before</span>
                        <span className="absolute top-2 right-2 z-10 bg-brand-cyan/80 backdrop-blur px-2 py-1 rounded-md text-xs font-bold text-white">After</span>
                    </>
                )}

                {/* Enhancing overlay */}
                {img.status === 'enhancing' && (
                    <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center backdrop-blur-sm z-10 gap-3">
                        <div className="w-14 h-14 border-4 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'rgba(var(--color-accent, 0 229 255), 0.8)', borderTopColor: 'transparent' }} />
                        <p className="text-white font-bold text-sm">🤖 AI is enhancing...</p>
                        <p className="text-xs text-gray-300">Real-ESRGAN 4x upscale</p>
                        <p className="text-xs text-gray-400">This takes 20–60 seconds</p>
                        <div className="flex gap-1 mt-1">
                            {[0, 1, 2].map(i => (
                                <div key={i} className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ background: `rgb(var(--color-accent, 0 229 255))`, animationDelay: `${i * 0.15}s` }} />
                            ))}
                        </div>
                    </div>
                )}

                {/* Done checkmark */}
                {img.status === 'done' && (
                    <div className="absolute bottom-2 left-2 z-10">
                        <CheckCircle className="w-6 h-6 text-green-400 drop-shadow-lg" />
                    </div>
                )}

                {/* Remove button */}
                {img.status !== 'enhancing' && (
                    <button
                        onClick={onRemove}
                        className="absolute bottom-2 right-2 z-10 bg-black/50 hover:bg-red-500/80 p-1.5 rounded-full backdrop-blur transition-all text-white"
                    >
                        <X className="w-4 h-4" />
                    </button>
                )}
            </div>

            {/* Footer */}
            <div className="p-3 flex justify-between items-center">
                <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate" title={img.name}>{img.name}</p>
                    <p className={`text-xs ${statusColors[img.status]}`}>{statusLabels[img.status]}</p>
                </div>
                {img.status === 'done' && img.enhancedUrl && (
                    <a
                        href={img.enhancedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        download
                        className="ml-2 p-2 bg-brand-cyan/10 hover:bg-brand-cyan/20 text-brand-cyan rounded-lg transition-colors flex-shrink-0"
                        title="Download enhanced image"
                    >
                        <Download className="w-4 h-4" />
                    </a>
                )}
            </div>
        </motion.div>
    );
}
