const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/reviewer', require('./routes/reviewerRoutes')); // Handles both reviewer and supervisor
app.use('/api/student', require('./routes/studentRoutes'));
// app.use('/api/supervisor', require('./routes/supervisorRoutes')); // Deprecated - merged into reviewer routes

// Health check route
app.get('/', (req, res) => {
  res.json({ message: 'SPRMMS Backend API is running!' });
});

// Only connect to MongoDB and start server if not in test mode
if (process.env.NODE_ENV !== 'test') {
  // Connect to MongoDB
  mongoose.connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.error('❌ MongoDB Connection Error:', err));

  const PORT = process.env.PORT || 7000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
}

module.exports = app;
