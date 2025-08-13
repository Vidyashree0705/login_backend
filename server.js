
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const passport = require('passport');
const enquiriesRoute = require('./routes/enquiries'); // ✅ correct import
const session = require('express-session');
const googleAuthRoutes = require('./routes/googleAuth');
dotenv.config();
require('./config/passport'); // make sure this sets up the Google strategy

const app = express();

// CORS
app.use(cors({
  origin: 'http://localhost:3001',
  credentials: true
}));

// Body parser
app.use(express.json());

// Passport session
app.use(session({ secret: 'secretkey', resave: false, saveUninitialized: true }));
app.use(passport.initialize());
app.use(passport.session());

// DB connect
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB Connected'))
.catch(err => console.error('❌ MongoDB Error:', err));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/candidates', require('./routes/candidates'));
app.use('/api/auth', googleAuthRoutes);
app.use('/api/enquiries', enquiriesRoute);
// Start
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
