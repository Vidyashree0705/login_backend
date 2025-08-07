const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Import your auth routes
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);  // ✅ This should match Postman URL
// Candidate Routes
const candidateRoutes = require('./routes/candidate');
app.use('/api/candidates', candidateRoutes); // For /add and /list

const enquiryRoutes = require('./routes/enquiry');
app.use('/api/enquiry', enquiryRoutes);

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => console.log('MongoDB connected'))
  .catch((err) => console.error('MongoDB connection error:', err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
