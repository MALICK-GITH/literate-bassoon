const express = require('express');
const User = require('../models/User');
const Payout = require('../models/Payout');
const { auth } = require('../middleware/auth');

const router = express.Router();

// GET /api/me/wallet
router.get('/wallet', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('wallet_balance pseudo');
    
    // Récupérer l'historique des payouts
    const payouts = await Payout.find({ user_id: req.user._id })
      .populate('tournament_id', 'name')
      .sort({ created_at: -1 });

    res.json({
      user,
      payouts
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
