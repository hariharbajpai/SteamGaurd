const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const http = require('http');
const connectDB = require('./config/db');
const socketService = require('./services/socketService');


const authRoutes = require('./routes/authRoutes');
const videoRoutes = require('./routes/videoRoutes');


dotenv.config();
connectDB();

const app = express();
const httpServer = http.createServer(app);

// Explicit CORS configuration (Must be first middleware)
const allowedOrigins = [
    'http://localhost:5173',
    'https://steamgaurd-frontend1.onrender.com'
];

const corsOptions = {
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
};

app.use(cors(corsOptions));

// Enable pre-flight requests for all routes (Fixed for Express 5 using Regex)
app.options(/.*/, cors(corsOptions));

socketService.initialize(httpServer);
app.set('io', socketService.getIO());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(helmet({
    contentSecurityPolicy: false
}));
app.use(morgan('dev'));


app.use('/uploads', express.static(path.join(__dirname, '../uploads')));


app.use('/api/auth', authRoutes);
app.use('/api/videos', videoRoutes);


app.get('/', (req, res) => {
    res.json({ status: 'Online', message: 'StreamGuard API is fully operational' });
});
app.use((err, req, res, next) => {
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    res.status(statusCode).json({
        message: err.message,
        stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    });
});

const PORT = process.env.PORT || 5000;

const cloudinaryConfig = require('./config/cloudinary');

// verify connection
cloudinaryConfig.cloudinary.api.ping()
    .then((result) => {
        console.log('✅ Cloudinary connected successfully:', result);
    })
    .catch((error) => {
        console.error('❌ Cloudinary connection failed:', error);
    });

httpServer.listen(PORT, () => {
    console.log(`Server is live in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

process.on('unhandledRejection', (err) => {
    console.error(`Fatal Error: ${err.message}`);
    httpServer.close(() => process.exit(1));
});
