const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const tournamentRoutes = require('./routes/tournaments');
const paymentRoutes = require('./routes/payments');
const userRoutes = require('./routes/users');

const app = express();
const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tournaments', tournamentRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/users', userRoutes);

// Health check pour Render
app.get('/health', (req, res) => {
  const mongoState = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  res.status(200).json({
    status: 'OK',
    mongo: mongoState,
    timestamp: new Date().toISOString()
  });
});

// Servir les fichiers statiques (frontend)
app.use(express.static('public'));

// Route par défaut pour le SPA
app.get('*', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

async function startServer() {
  if (!mongoUri) {
    console.error('❌ MONGO_URI (ou MONGODB_URI) manquant. Configurez la variable sur Render.');
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri);
    console.log('✅ Connecté à MongoDB');

    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
      console.log(`🚀 Serveur démarré sur le port ${PORT}`);
    });
  } catch (error) {
    console.error('❌ Erreur MongoDB au démarrage:', error.message);
    process.exit(1);
  }
}

startServer();
