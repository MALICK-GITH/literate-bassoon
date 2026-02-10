const express = require('express');
const Tournament = require('../models/Tournament');
const Registration = require('../models/Registration');
const Payment = require('../models/Payment');
const Payout = require('../models/Payout');
const AuditLog = require('../models/AuditLog');
const User = require('../models/User');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// Fonction pour générer un code unique
async function generateUniqueCode() {
  let uniqueCode;
  let exists = true;

  while (exists) {
    uniqueCode = 'EFOOT-' + Math.floor(1000 + Math.random() * 9000);
    exists = await Payment.exists({ unique_code: uniqueCode });
  }

  return uniqueCode;
}

// GET /api/tournaments
router.get('/', async (req, res) => {
  try {
    const tournaments = await Tournament.find()
      .populate('confirmed_user_ids', 'pseudo')
      .populate('pending_user_ids', 'pseudo');

    res.json(tournaments);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// POST /api/tournaments (admin)
router.post('/', adminAuth, async (req, res) => {
  try {
    const { name, max_players, entry_fee = 1000 } = req.body;

    const tournament = new Tournament({
      name,
      max_players,
      entry_fee
    });

    await tournament.save();

    // Log audit
    await AuditLog.create({
      type: 'TOURNAMENT_CREATED',
      tournament_id: tournament._id,
      user_id: req.user._id,
      details: { name, max_players, entry_fee }
    });

    res.status(201).json(tournament);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// GET /api/tournaments/:id
router.get('/:id', async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.id)
      .populate('confirmed_user_ids', 'pseudo')
      .populate('pending_user_ids', 'pseudo');

    if (!tournament) {
      return res.status(404).json({ error: 'Tournoi non trouvé' });
    }

    res.json(tournament);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// POST /api/tournaments/:id/join
router.post('/:id/join', auth, async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.id);

    if (!tournament) {
      return res.status(404).json({ error: 'Tournoi non trouvé' });
    }

    if (tournament.status !== 'REGISTRATION') {
      return res.status(400).json({ error: 'Les inscriptions sont fermées' });
    }

    if (tournament.confirmed_user_ids.length + tournament.pending_user_ids.length >= tournament.max_players) {
      return res.status(400).json({ error: 'Tournoi complet' });
    }

    // Vérifier si déjà inscrit
    const existingRegistration = await Registration.findOne({
      tournament_id: tournament._id,
      user_id: req.user._id
    });

    if (existingRegistration) {
      return res.status(400).json({ error: 'Déjà inscrit à ce tournoi' });
    }

    // Générer code unique
    const unique_code = await generateUniqueCode();

    // Créer l'inscription
    const registration = new Registration({
      tournament_id: tournament._id,
      user_id: req.user._id,
      status: 'PENDING'
    });

    await registration.save();

    // Créer le paiement
    const payment = new Payment({
      tournament_id: tournament._id,
      user_id: req.user._id,
      amount: tournament.entry_fee,
      unique_code
    });

    await payment.save();

    // Ajouter aux pending
    tournament.pending_user_ids.push(req.user._id);
    await tournament.save();

    // Log audit
    await AuditLog.create({
      type: 'USER_REGISTERED',
      tournament_id: tournament._id,
      user_id: req.user._id,
      details: { unique_code, amount: tournament.entry_fee }
    });

    res.json({
      registration,
      payment,
      unique_code,
      wave_number: '+225 01 50 58 81 36',
      amount: tournament.entry_fee
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// POST /api/tournaments/:id/submit
router.post('/:id/submit', auth, async (req, res) => {
  try {
    const { unique_code, tx_ref } = req.body;

    if (!unique_code || !tx_ref) {
      return res.status(400).json({ error: 'Code unique et ID de paiement requis' });
    }

    // Vérifier que le tx_ref n'existe pas déjà
    const existingPayment = await Payment.findOne({ tx_ref });
    if (existingPayment) {
      return res.status(400).json({ error: 'Cet ID de paiement a déjà été utilisé' });
    }

    // Trouver le paiement correspondant au tournoi
    const payment = await Payment.findOne({
      tournament_id: req.params.id,
      unique_code,
      user_id: req.user._id,
      status: 'PENDING'
    }).populate('tournament_id');

    if (!payment) {
      return res.status(404).json({ error: 'Code invalide ou paiement déjà traité' });
    }

    // Mettre à jour le paiement
    payment.tx_ref = tx_ref;
    payment.status = 'SUBMITTED';
    await payment.save();

    // Log audit
    await AuditLog.create({
      type: 'PAYMENT_SUBMITTED',
      tournament_id: payment.tournament_id._id,
      user_id: req.user._id,
      details: { unique_code, tx_ref }
    });

    res.json({
      message: 'Paiement soumis avec succès. En attente de validation.',
      payment
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// POST /api/admin/tournaments/:id/finish (admin)
router.post('/:id/finish', adminAuth, async (req, res) => {
  try {
    const { first_place, second_place, third_place } = req.body;

    const tournament = await Tournament.findById(req.params.id);
    if (!tournament) {
      return res.status(404).json({ error: 'Tournoi non trouvé' });
    }

    if (tournament.status !== 'RUNNING') {
      return res.status(400).json({ error: 'Le tournoi n\'est pas en cours' });
    }

    const winners = [first_place, second_place, third_place].filter(Boolean);

    if (winners.length === 0) {
      return res.status(400).json({ error: 'Au moins un gagnant doit être renseigné' });
    }

    if (new Set(winners.map(String)).size !== winners.length) {
      return res.status(400).json({ error: 'Un joueur ne peut pas occuper plusieurs positions' });
    }

    const confirmedSet = new Set(tournament.confirmed_user_ids.map(id => String(id)));
    const invalidWinner = winners.find(userId => !confirmedSet.has(String(userId)));
    if (invalidWinner) {
      return res.status(400).json({ error: 'Tous les gagnants doivent être des joueurs confirmés du tournoi' });
    }

    // Calculer les gains
    const totalPrize = tournament.prize_pool_total;
    const firstPrize = Math.floor(totalPrize * tournament.prize_percent.first / 100);
    const secondPrize = Math.floor(totalPrize * tournament.prize_percent.second / 100);
    const thirdPrize = Math.floor(totalPrize * tournament.prize_percent.third / 100);

    // Créer les payouts
    const payouts = [];

    if (first_place) {
      payouts.push(new Payout({
        tournament_id: tournament._id,
        user_id: first_place,
        amount: firstPrize,
        position: 1
      }));
    }

    if (second_place) {
      payouts.push(new Payout({
        tournament_id: tournament._id,
        user_id: second_place,
        amount: secondPrize,
        position: 2
      }));
    }

    if (third_place) {
      payouts.push(new Payout({
        tournament_id: tournament._id,
        user_id: third_place,
        amount: thirdPrize,
        position: 3
      }));
    }

    await Payout.insertMany(payouts);

    // Mettre à jour les wallets des gagnants
    for (const payout of payouts) {
      await User.findByIdAndUpdate(payout.user_id, {
        $inc: { wallet_balance: payout.amount }
      });
    }

    // Mettre à jour le statut du tournoi
    tournament.status = 'FINISHED';
    await tournament.save();

    // Log audit
    await AuditLog.create({
      type: 'TOURNAMENT_FINISHED',
      tournament_id: tournament._id,
      user_id: req.user._id,
      details: {
        totalPrize,
        winners: [
          { position: 1, user_id: first_place, amount: firstPrize },
          { position: 2, user_id: second_place, amount: secondPrize },
          { position: 3, user_id: third_place, amount: thirdPrize }
        ]
      }
    });

    res.json({
      message: 'Tournoi terminé avec succès',
      payouts: payouts.map(p => ({
        position: p.position,
        amount: p.amount
      }))
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
