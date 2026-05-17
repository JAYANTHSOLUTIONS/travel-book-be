import User from '../models/User.js';
import jwt from 'jsonwebtoken';

// @route   POST /api/auth/register
// @desc    Register a new user account
export const registerUser = async (req, res) => {
  const { name, email, password, phoneNumber, role } = req.body;

  try {
    // 1. Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'Email is already registered.' });
    }

    // 2. Create user (Pre-save hook handles hashing automatically)
    const user = await User.create({
      name,
      email,
      password,
      phoneNumber,
      role
    });

    // 3. Generate access token
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: '1d',
    });

    res.status(201).json({
      success: true,
      message: 'Registration successful!',
      token: `Bearer ${token}`,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @route   POST /api/auth/login
// @desc    Authenticate user & return JWT token
export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    // 1. Find user by email and explicitly include password verification
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    // 2. Verify password accuracy
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    // 3. Issue fresh security JWT
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: '1d',
    });

    res.status(200).json({
      success: true,
      message: 'Login verification successful!',
      token: `Bearer ${token}`,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};