import jwt from 'jsonwebtoken';

export const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token provided.' });
  }

  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = {
      _id: decoded.id,
      role: decoded.role
    };

    return next();
  } catch (error) {
    console.error('Token verification failed:', error.message);
    return res.status(401).json({ success: false, message: 'Not authorized, token validation failed.' });
  }
};

export const isVendor = (req, res, next) => {
  if (!req.user || req.user.role !== 'vendor') {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: vendor access required.'
    });
  }

  return next();
};

export const protect = async (req, res, next) => {
  let token;

  // Check if the authorization header exists and starts with "Bearer"
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Extract the raw token string (splitting "Bearer <token>")
      token = req.headers.authorization.split(' ')[1];

      // Decode and verify the token using your JWT_SECRET
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Attach the decoded user data (id and role) to the request object
      req.user = {
        id: decoded.id,
        role: decoded.role
      };

      // Pass control to the next controller function
      return next();
    } catch (error) {
      console.error("❌ Token Verification Failed:", error.message);
      return res.status(401).json({ success: false, message: 'Not authorized, token validation failed.' });
    }
  }

  // If no token exists at all
  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token provided.' });
  }
};

// Role-Based Access Control (RBAC) Middleware for Admin/Vendor sections
export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: `Role (${req.user?.role || 'Guest'}) is not authorized to access this resource.` 
      });
    }
    next();
  };
};