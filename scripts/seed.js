const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

async function seedAdmin() {
  try {
    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/efoot_tournament');
    
    // Vérifier si l'admin existe déjà
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) {
      console.log('✅ Admin existe déjà:', existingAdmin.pseudo);
      process.exit(0);
    }

    // Créer l'admin
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash('admin123', salt);

    const admin = new User({
      pseudo: 'admin',
      email: 'admin@efoot.com',
      phone: '+22500000000',
      role: 'admin',
      password_hash
    });

    await admin.save();
    
    console.log('✅ Admin créé avec succès:');
    console.log('   Pseudo: admin');
    console.log('   Mot de passe: admin123');
    console.log('   Email: admin@efoot.com');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur lors de la création de l\'admin:', error);
    process.exit(1);
  }
}

seedAdmin();
