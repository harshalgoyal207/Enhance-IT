const Image = require('../models/Image');
const sharp = require('sharp');
const cloudinary = require('cloudinary').v2;

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ─── Cloudinary Helpers ───────────────────────────────────────────────────────

async function uploadBufferToCloudinary(buffer, folder = 'enhance-it/enhanced') {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder, resource_type: 'image' },
            (error, result) => {
                if (error) return reject(error);
                resolve(result.secure_url);
            }
        );
        stream.end(buffer);
    });
}

async function uploadBase64ToCloudinary(base64DataUri, folder = 'enhance-it/originals') {
    const result = await cloudinary.uploader.upload(base64DataUri, {
        folder,
        resource_type: 'image',
    });
    return result.secure_url;
}

// ─── PRIMARY: Sharp AI-Style Enhancement ─────────────────────────────────────
//
// Multi-pass professional pipeline:
//  1. Normalize histogram (auto levels)
//  2. Denoise with median filter
//  3. 4x Lanczos3 upscale (sharpest available kernel)
//  4. Two-pass adaptive sharpening (edge + clarity)
//  5. Vibrance + contrast boost
//  6. Output JPEG 95% with MozJPEG optimizer + 4:4:4 chroma
//
// This runs entirely locally — no network required, always works.

async function enhanceWithSharp(inputBuffer) {
    console.log('⚡ Enhancing with Sharp (local AI pipeline)...');

    const metadata = await sharp(inputBuffer).metadata();
    const origW = metadata.width;
    const origH = metadata.height;

    // Target 4x, cap at 6000px to avoid OOM on huge images
    const newW = Math.min(origW * 4, 6000);
    const newH = Math.min(origH * 4, 6000);
    console.log(`   ${origW}x${origH} → ${newW}x${newH}`);

    // Step 1: Normalize + denoise the input first
    const preprocessed = await sharp(inputBuffer)
        .normalise()          // Auto stretch histogram to full range
        .median(1)            // Remove noise/artifacts before scaling
        .toBuffer();

    // Step 2: 4x upscale with best available kernel
    const upscaled = await sharp(preprocessed)
        .resize(newW, newH, {
            kernel: sharp.kernel.lanczos3,
            fit: 'fill',
            fastShrinkOnLoad: false,
        })
        .toBuffer();

    // Step 3: Sharpen + color correction + encode
    const enhanced = await sharp(upscaled)
        // Primary sharpening pass — strong edge definition
        .sharpen({ sigma: 1.5, m1: 2.5, m2: 0.5, x1: 2, y2: 20, y3: 20 })
        // Clarity pass — local contrast / micro-texture
        .sharpen({ sigma: 2.5, m1: 0.4, m2: 0.0 })
        // Vibrance and contrast
        .modulate({ saturation: 1.3, brightness: 1.0 })
        .linear(1.06, -6)
        .jpeg({ quality: 95, mozjpeg: true, chromaSubsampling: '4:4:4' })
        .toBuffer();

    console.log(`✅ Sharp done — ${(enhanced.length / 1024).toFixed(0)} KB output`);
    return enhanced;
}

// ─── SECONDARY: Hugging Face (optional, if available) ────────────────────────
// Uses HF Inference API with a compatible image-to-image model.
// Returns null if unavailable so we fall back to Sharp.

async function tryHuggingFace(inputBuffer) {
    const token = process.env.HF_API_TOKEN;
    if (!token || token.includes('YOUR_')) return null;         // Not configured

    // Use a model that actually works on the free HF Inference API
    const HF_URL = 'https://api-inference.huggingface.co/models/esrgan-tf2';

    try {
        console.log('🤖 Trying HuggingFace ESRGAN...');
        const response = await fetch(HF_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/octet-stream',
                'Accept': 'image/*',
            },
            body: inputBuffer,
            signal: AbortSignal.timeout(60000),              // 60s timeout
        });

        if (!response.ok) return null;                        // Fall through to Sharp

        const ct = response.headers.get('content-type') || '';
        if (!ct.startsWith('image/')) {
            console.log('⚠️  HF returned non-image:', ct);
            return null;
        }

        const buf = Buffer.from(await response.arrayBuffer());
        console.log('✅ HF enhanced:', (buf.length / 1024).toFixed(0), 'KB');
        return buf;

    } catch (err) {
        console.log('⚠️  HF unavailable:', err.message);
        return null;
    }
}

// ─── Main Controller ──────────────────────────────────────────────────────────

exports.enhanceImages = async (req, res) => {
    try {
        const { images, filenames = [] } = req.body;

        if (!images || images.length === 0) {
            return res.status(400).json({ success: false, error: 'Please provide images to enhance' });
        }

        const enhancedResults = await Promise.all(images.map(async (imgBase64, idx) => {
            // Decode base64 → Buffer
            const base64Data = imgBase64.includes(',') ? imgBase64.split(',')[1] : imgBase64;
            const inputBuffer = Buffer.from(base64Data, 'base64');

            console.log(`\n🖼️  Image ${idx + 1}/${images.length} — ${(inputBuffer.length / 1024).toFixed(0)} KB`);

            // 1. Upload original to Cloudinary
            const originalUrl = await uploadBase64ToCloudinary(imgBase64, 'enhance-it/originals');

            // 2. Try HF first (optional), fall back to Sharp (guaranteed)
            let enhancedBuffer = await tryHuggingFace(inputBuffer);
            if (!enhancedBuffer) {
                enhancedBuffer = await enhanceWithSharp(inputBuffer);
            }

            // 3. Upload enhanced to Cloudinary
            const enhancedUrl = await uploadBufferToCloudinary(enhancedBuffer, 'enhance-it/enhanced');
            console.log(`✅ Done: ${enhancedUrl}`);

            return { originalUrl, enhancedImageUrl: enhancedUrl };
        }));

        // Save to history
        const ImageModel = global.isMockDB ? req.models.Image : Image;
        const historyEntries = await Promise.all(enhancedResults.map(async (result, idx) => {
            return await ImageModel.create({
                userId: req.user.id,
                filename: filenames[idx] || `image_${idx + 1}.jpg`,
                originalImageUrl: result.originalUrl,
                enhancedImageUrl: result.enhancedImageUrl,
            });
        }));

        res.status(200).json({ success: true, data: historyEntries });

    } catch (error) {
        console.error('❌ Enhancement error:', error);
        res.status(500).json({ success: false, error: error.message || 'Enhancement failed' });
    }
};

exports.getHistory = async (req, res) => {
    try {
        const ImageModel = global.isMockDB ? req.models.Image : Image;
        let images;

        if (global.isMockDB) {
            images = await ImageModel.find({ userId: req.user.id });
            images = images.sort({ createdAt: -1 });
        } else {
            images = await ImageModel.find({ userId: req.user.id }).sort({ createdAt: -1 });
        }

        res.status(200).json({ success: true, data: images });
    } catch (error) {
        console.error("getHistory Error:", error);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

exports.deleteHistoryItem = async (req, res) => {
    try {
        const ImageModel = global.isMockDB ? req.models.Image : Image;
        const image = await ImageModel.findById(req.params.id);
        if (!image) return res.status(404).json({ success: false, error: 'Image not found' });
        if (image.userId.toString() !== req.user.id) return res.status(401).json({ success: false, error: 'Not authorized' });
        await image.deleteOne();
        res.status(200).json({ success: true, data: {} });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};
