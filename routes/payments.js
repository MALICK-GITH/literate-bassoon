const express = require('express');
const Payment = require('../models/Payment');
const Registration = require('../models/Registration');
const Tournament = require('../models/Tournament');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const { adminAuth } = require('../middleware/auth');

const router = express.Router();

// POST /api/admin/payments/:paymentId/verify
router.post('/:paymentId/verify', adminAuth, async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.paymentId)
      .populate('tournament_id')
      .populate('user_id');

    if (!payment) {
      return res.status(404).json({ error: 'Paiement non trouvé' });
    }

    if (payment.status !== 'SUBMITTED') {
      return res.status(400).json({ error: 'Paiement déjà traité' });
    }

    // Mettre à jour le paiement
    payment.status = 'VERIFIED';
    await payment.save();

    // Mettre à jour l'inscription
    await Registration.findOneAndUpdate(
      {
        tournament_id: payment.tournament_id._id,
        user_id: payment.user_id._id
      },
      { status: 'CONFIRMED' }
    );

    // Mettre à jour le tournoi
    const tournament = payment.tournament_id;
    
    // Retirer des pending et ajouter aux confirmed
    tournament.pending_user_ids.pull(payment.user_id._id);
    tournament.confirmed_user_ids.push(payment.user_id._id);
    
    // Augmenter le prize pool
    tournament.prize_pool_total += payment.amount;
    
    await tournament.save();

    // Vérifier si le tournoi doit démarrer
    if (tournament.confirmed_user_ids.length >= tournament.max_players) {
      tournament.status = 'RUNNING';
      await tournament.save();

      // Log audit
      await AuditLog.create({
        type: 'TOURNAMENT_STARTED',
        tournament_id: tournament._id,
        details: { 
          players_count: tournament.confirmed_user_ids.length,
          prize_pool: tournament.prize_pool_total
        }
      });
    }

    // Log audit
    await AuditLog.create({
      type: 'PAYMENT_VERIFIED',
      tournament_id: payment.tournament_id._id,
      user_id: payment.user_id._id,
      details: { 
        amount: payment.amount,
        unique_code: payment.unique_code,
        tx_ref: payment.tx_ref
      }
    });

    res.json({
      message: 'Paiement validé avec succès',
      payment,
      tournament_status: tournament.status
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// POST /api/admin/payments/:paymentId/reject
router.post('/:paymentId/reject', adminAuth, async (req, res) => {
  try {
    const { reason } = req.body;

    const payment = await Payment.findById(req.params.paymentId)
      .populate('tournament_id')
      .populate('user_id');

    if (!payment) {
      return res.status(404).json({ error: 'Paiement non trouvé' });
    }

    if (payment.status !== 'SUBMITTED') {
      return res.status(400).json({ error: 'Paiement déjà traité' });
    }

    // Mettre à jour le paiement
    payment.status = 'REJECTED';
    await payment.save();

    // Mettre à jour l'inscription
    await Registration.findOneAndUpdate(
      {
        tournament_id: payment.tournament_id._id,
        user_id: payment.user_id._id
      },
      { status: 'REJECTED' }
    );

    // Retirer des pending du tournoi
    const tournament = payment.tournament_id;
    tournament.pending_user_ids.pull(payment.user_id._id);
    await tournament.save();

    // Log audit
    await AuditLog.create({
      type: 'PAYMENT_REJECTED',
      tournament_id: payment.tournament_id._id,
      user_id: payment.user_id._id,
      details: { 
        reason: reason || 'Paiement rejeté',
        unique_code: payment.unique_code,
        tx_ref: payment.tx_ref
      }
    });

    res.json({
      message: 'Paiement rejeté avec succès',
      payment
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// GET /api/admin/payments/pending
router.get('/pending', adminAuth, async (req, res) => {
  try {
    const pendingPayments = await Payment.find({ status: 'SUBMITTED' })
      .populate('tournament_id', 'name')
      .populate('user_id', 'pseudo phone')
      .sort({ created_at: 1 });

    res.json(pendingPayments);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
