import User from '../models/User.js';
import Admin from '../models/admin.js';
import jwt from 'jsonwebtoken';

const ADMIN_ROLES = new Set(['admin', 'super_admin']);
const isAdminRole = (role) => ADMIN_ROLES.has(role);

// @route   POST /api/auth/register
// @desc    Register a new user account
export const registerUser = async (req, res) => {
  const { name, email, password, phoneNumber, role } = req.body;

  try {
    const adminRole = isAdminRole(role);
    const existingUser = await User.findOne({ email });
    const existingAdmin = await Admin.findOne({ email });

    if (existingUser || existingAdmin) {
      return res.status(400).json({ success: false, message: 'Email is already registered.' });
    }

    const user = adminRole
      ? await Admin.create({
          name,
          email,
          password,
          phoneNumber,
          role
        })
      : await User.create({
          name,
          email,
          password,
          phoneNumber,
          role: 'customer'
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
    const admin = await Admin.findOne({ email });
    const account = admin || (await User.findOne({ email }));
    if (!account) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const isMatch = await account.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    // 3. Issue fresh security JWT
    const token = jwt.sign({ id: account._id, role: account.role }, process.env.JWT_SECRET, {
      expiresIn: '1d',
    });

    res.status(200).json({
      success: true,
      message: 'Login verification successful!',
      token: `Bearer ${token}`,
      user: { id: account._id, name: account.name, email: account.email, role: account.role }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};