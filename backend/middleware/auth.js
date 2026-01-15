const jwt = require('jsonwebtoken');
require('dotenv').config();

/**
 * Auth Middleware with optional role-based access
 * @param {Array} allowedRoles - Array of roles allowed to access the route.
 */
const authMiddleware = (allowedRoles = []) => {
  return (req, res, next) => {
    // Get token from headers
    const authHeader = req.headers.authorization;
   
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Unauthorized: No token provided' });
    }

    const token = authHeader.split(' ')[1];

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log("DECODED USER:", decoded);
      // Attach user info to request
      req.user = decoded;

      // Role-based authorization
      if (allowedRoles.length && !allowedRoles.includes(decoded.role)) {
        return res.status(403).json({ message: 'Forbidden: Insufficient role' });
      }

      // Everything passed
      next();
    } catch (error) {
      // Token invalid or expired
      return res.status(401).json({ message: 'Unauthorized: Invalid token' });
    }
  };
};


module.exports = authMiddleware;