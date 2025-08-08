const mongoose = require('mongoose');

const CandidateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: String,
  phone: String,
  refreshToken: {  // ✅ Add this field
    type: String,
    default: null
  }
}, { timestamps: true }); // ✅ Also track createdAt, updatedAt

module.exports = mongoose.model('Candidate', CandidateSchema);
