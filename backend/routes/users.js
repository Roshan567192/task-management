const express = require('express');
const User = require('../models/user');
const { auth, requiredRole } = require('../middleware/auth');
const router = express.Router();

router.get('/', auth, requiredRole(['admin', 'manager']), async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ name: 1 });
    res.status(200).json(users);
  } catch (err) {
    res.status(500).json({ message: 'internal server error' });
  }
});

router.post('/', auth, requiredRole(['admin']), async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ message: 'user already exists' });
    }

    const user = new User({ name, email, password, role: role || 'user' });
    await user.save();

    res.status(201).json({
      message: 'user created',
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ message: 'internal server error' });
  }
});

router.put('/:id', auth, requiredRole(['admin']), async (req, res) => {
  try {
    const { name, email, role, password } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'user not found' });
    }

    if (email && email !== user.email) {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ message: 'email already in use' });
      }
      user.email = email;
    }

    if (name) user.name = name;
    if (role) user.role = role;
    if (password) user.password = password;

    await user.save();
    res.status(200).json({
      message: 'user updated',
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ message: 'internal server error' });
  }
});

router.delete('/:id', auth, requiredRole(['admin']), async (req, res) => {
  try {
    if (req.params.id === req.userId) {
      return res.status(400).json({ message: 'cannot delete yourself' });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'user not found' });
    }

    res.status(200).json({ message: 'user deleted' });
  } catch (err) {
    res.status(500).json({ message: 'internal server error' });
  }
});

module.exports = router;
