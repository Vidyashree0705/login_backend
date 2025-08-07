const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

function authenticateToken(req, res, next) {
  // Get the Authorization header
  const authHeader = req.headers['authorization'];

  // Extract the token from the header
  const token = authHeader && authHeader.split(' ')[1]; // Expecting format: "Bearer <token>"

  // Check if token is missing
  if (!token) {
    return res.status(401).json({ message: 'No token provided, access denied' });
  }

  // Check if JWT_SECRET is loaded
  if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET is not defined in the environment variables');
    return res.status(500).json({ message: 'Server configuration error' });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Attach decoded user info to request
    next(); // Proceed to the next middleware or route
  } catch (err) {
    console.error('Token verification failed:', err.message);
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
}

module.exports = authenticateToken;
