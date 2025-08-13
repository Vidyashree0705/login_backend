const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: {
    type: String,
    required: function() { return !this.googleId; }
  },
  googleId: String,
  refreshToken: String,
});

module.exports = mongoose.model('User', userSchema);
