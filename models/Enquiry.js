const mongoose = require('mongoose');

const enquirySchema = new mongoose.Schema({
  name: { type: String, required: true },
  company: { type: String, required: true },
  requirement: { type: String, required: true },
  candidates: { type: Number, required: true },
  workType: { type: String, required: true },
  mobile: { type: String, required: true },
  email: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model('Enquiry', enquirySchema);
