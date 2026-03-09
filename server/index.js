require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const imageRoutes = require('./routes/images');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));

// Request Logger
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

global.isMockDB = false;
const mockStore = require('./utils/mockStore');

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/enhance-it')
    .then(() => console.log('✅ MongoDB connected successfully'))
    .catch(err => {
        console.error('❌ MongoDB connection error. Switching to MOCK DATABASE (In-Memory).');
        global.isMockDB = true;
    });

// Middleware to inject mock models if DB is down
app.use((req, res, next) => {
    if (global.isMockDB) {
        req.models = mockStore;
    }
    next();
});

app.use('/api/auth', authRoutes);
app.use('/api/images', imageRoutes);

app.get('/', (req, res) => res.send(`Enhance IT API is running... ${global.isMockDB ? '(MOCK DB MODE)' : '(REAL DB MODE)'}`));

if (require.main === module) {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;
