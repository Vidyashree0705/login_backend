const mongoose = require('mongoose');

const CandidateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: String,
  phone: String
});

module.exports = mongoose.model('Candidate', CandidateSchema);
