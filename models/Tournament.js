const mongoose = require('mongoose');

const tournamentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  game: {
    type: String,
    default: 'eFootball'
  },
  status: {
    type: String,
    enum: ['REGISTRATION', 'RUNNING', 'FINISHED'],
    default: 'REGISTRATION'
  },
  max_players: {
    type: Number,
    required: true
  },
  entry_fee: {
    type: Number,
    default: 1000
  },
  prize_percent: {
    type: {
      first: { type: Number, default: 60 },
      second: { type: Number, default: 30 },
      third: { type: Number, default: 10 }
    },
    default: { first: 60, second: 30, third: 10 }
  },
  prize_pool_total: {
    type: Number,
    default: 0
  },
  confirmed_user_ids: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  pending_user_ids: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  created_at: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Tournament', tournamentSchema);
