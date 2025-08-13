const mongoose = require('mongoose');

const CandidateSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  address: { type: String, required: true, trim: true },
  status: { type: String, enum: ['Pending', 'Ongoing', 'Closed'], default: 'Pending' },
  createdBy: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date },
  deletedAt: { type: Date, default: null } // soft delete
});

CandidateSchema.index({ name: 'text', email: 'text', phone: 'text' });

// Add this transform to remove deletedAt if null in JSON output
CandidateSchema.set('toJSON', {
  transform: (doc, ret) => {
    if (ret.deletedAt === null) {
      delete ret.deletedAt;
    }
    return ret;
  }
});

module.exports = mongoose.model('Candidate', CandidateSchema);
