require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./config/db');

const eventRoutes = require('./routes/eventRoutes');
const visitorRoutes = require('./routes/visitorRoutes');
const checkinRoutes = require('./routes/checkinRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Explicit CORS options allowing all origins and preflight requests
const corsOptions = {
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
  credentials: true,
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// Explicit Header Fallback Middleware (ensures CORS headers even on 404/500)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Accept, Origin');
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  next();
});

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Middleware to ensure DB connection on serverless calls
app.use(async (req, res, next) => {
  try {
    await connectDB();
  } catch (err) {
    console.error('DB Middleware Connection Note:', err.message);
  }
  next();
});

// Request logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// API Routes mounted on both /api/* and /* for maximum route resilience
app.use('/api/events', eventRoutes);
app.use('/events', eventRoutes);

app.use('/api/visitors', visitorRoutes);
app.use('/visitors', visitorRoutes);

app.use('/api/checkin', checkinRoutes);
app.use('/checkin', checkinRoutes);

// Health check endpoint
app.get(['/api/health', '/health'], (req, res) => {
  res.json({
    status: 'OK',
    service: 'Event Registration & Visitor Database API',
    time: new Date().toISOString()
  });
});

// Start Server locally if not running on Vercel
if (!process.env.VERCEL) {
  const startServer = async () => {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`====================================================`);
      console.log(`🚀 Backend Express API running on http://localhost:${PORT}`);
      console.log(`====================================================`);
    });
  };
  startServer();
}

module.exports = app;
