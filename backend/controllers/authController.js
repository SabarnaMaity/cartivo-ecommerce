const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');
const { escapeHtml, buildCartivoEmail } = sendEmail;

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({ name, email, password: hashedPassword });
    if (user) {
      
      // Generate a 6-digit demo OTP
      const otp = crypto.randomInt(100000, 1000000);

      // Send Welcome / OTP Email
      const message = buildCartivoEmail({
        title: `Welcome to Cartivo, ${name}!`,
        subtitle: 'Your account has been created successfully.',
        bodyHtml: `
          <p style="margin:0 0 16px;">Hi <strong>${escapeHtml(name)}</strong>,</p>
          <p style="margin:0 0 20px;">Thank you for joining Cartivo! Here is your one-time welcome verification code:</p>
          <div style="background:#fff7ed;border:1.5px dashed #f97316;border-radius:12px;padding:18px;text-align:center;margin:0 0 20px;">
            <div style="font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#ea580c;margin-bottom:6px;">Your OTP Code</div>
            <div style="font-size:30px;font-weight:800;letter-spacing:6px;color:#0f172a;">${otp}</div>
          </div>
          <p style="margin:0;color:#64748b;font-size:14px;">Happy shopping with Cartivo!</p>
        `
      });

      await sendEmail({
        email: user.email,
        subject: 'Welcome to Cartivo — Your Verification OTP',
        message
      });

      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id)
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (user && (await bcrypt.compare(password, user.password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id)
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { registerUser, loginUser, getUsers };
