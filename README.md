# eFootball Tournament Platform

Plateforme complète de tournois eFootball avec inscription payante via Wave.

## 🚀 Démarrage Rapide

### Prérequis
- Node.js 18+
- MongoDB Atlas (gratuit)
- Git

### Installation

1. **Cloner le projet**
```bash
git clone <repository-url>
cd efoot-tournament
```

2. **Installer les dépendances**
```bash
npm install
```

3. **Configurer l'environnement**
```bash
cp .env.example .env
# Éditer .env avec vos configurations
```

4. **Créer l'admin**
```bash
npm run seed
```

5. **Démarrer le serveur**
```bash
npm start
# ou en développement
npm run dev
```

L'application sera disponible sur `http://localhost:3000`

## 📋 Configuration

### Variables d'environnement (.env)

```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/efoot_tournament
JWT_SECRET=votre_jwt_secret_tres_long_et_unique
ADMIN_EMAIL=admin@efoot.com
ADMIN_PASSWORD=admin123
PORT=3000
```

### MongoDB Atlas

1. Créer un compte sur [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Créer un cluster gratuit
3. Créer un utilisateur de base de données
4. Obtenir la chaîne de connexion
5. Ajouter l'IP `0.0.0.0/0` pour autoriser toutes les connexions

## 🏗️ Architecture

### Backend (Node.js + Express)
- **Authentification** : JWT avec bcrypt
- **Base de données** : MongoDB avec Mongoose
- **API REST** : Routes sécurisées avec middleware
- **Validation** : Manuelle par admin via WhatsApp

### Frontend (HTML/CSS/JS Vanilla)
- **Mobile-first** : Design responsive
- **SPA** : Navigation sans rechargement
- **PWA-ready** : Compatible mobile

### Workflow Métier

1. **Inscription** : Joueur s'inscrit → Code unique généré
2. **Paiement** : Wave (1000 FCFA) → Capture WhatsApp
3. **Soumission** : Code + ID paiement sur le site
4. **Validation** : Admin compare et valide/rejette
5. **Tournoi** : Démarrage automatique si complet
6. **Gains** : Distribution automatique dans wallet

## 📱 Pages

### Public
- `/` : Accueil avec présentation
- `/tournaments` : Liste des tournois disponibles
- `/register/:id` : Inscription à un tournoi
- `/submit-payment/:id` : Soumission de paiement
- `/status/:id` : Statut de l'inscription
- `/wallet` : Wallet interne du joueur

### Admin
- `/admin-login.html` : Connexion admin
- `/admin.html` : Tableau de bord administration

## 🔐 Sécurité

- **JWT** : Tokens d'authentification sécurisés
- **bcrypt** : Hashage des mots de passe
- **Rate limiting** : Protection contre les attaques
- **CORS** : Configuration des origines autorisées
- **Helmet** : Sécurisation des headers HTTP

## 💰 Paiements

### Configuration Wave
- **Numéro** : +225 01 50 58 81 36
- **Montant** : 1000 FCFA (fixe)
- **Validation** : Manuelle via WhatsApp
- **Unicité** : ID de paiement non réutilisable

### Processus
1. Joueur paie sur Wave
2. Envoie capture sur WhatsApp
3. Saisit code unique + ID paiement
4. Admin valide/rejette manuellement

## 🏆 Distribution des Gains

Par défaut :
- **1er** : 60% du prize pool
- **2ème** : 30% du prize pool  
- **3ème** : 10% du prize pool

Les gains sont crédités automatiquement dans le wallet interne des joueurs.

## 🚀 Déploiement sur Render

### 1. Préparer le déploiement

```bash
# Ajouter sur Git
git add .
git commit -m "Initial commit"
git push origin main
```

### 2. Configuration Render

1. Créer un compte sur [Render](https://render.com)
2. Créer un **Web Service**
3. Connecter votre repository GitHub
4. Configuration :

```
Build Command: npm install
Start Command: npm start
Instance Type: Free
Environment Variables:
  - MONGO_URI: votre_uri_mongodb
  - JWT_SECRET: votre_jwt_secret
  - ADMIN_EMAIL: admin@efoot.com
  - ADMIN_PASSWORD: votre_mot_de_passe_admin
```

### 3. Health Check

Render vérifie automatiquement `/health` pour maintenir le service actif.

## 📊 Modèles de données

### User
```javascript
{
  pseudo: String,
  phone: String,
  role: String, // 'user' | 'admin'
  password_hash: String,
  wallet_balance: Number,
  created_at: Date
}
```

### Tournament
```javascript
{
  name: String,
  status: String, // 'REGISTRATION' | 'RUNNING' | 'FINISHED'
  max_players: Number,
  entry_fee: Number,
  prize_pool_total: Number,
  confirmed_user_ids: [ObjectId],
  pending_user_ids: [ObjectId]
}
```

### Payment
```javascript
{
  tournament_id: ObjectId,
  user_id: ObjectId,
  amount: Number,
  status: String, // 'PENDING' | 'SUBMITTED' | 'VERIFIED' | 'REJECTED'
  unique_code: String,
  tx_ref: String
}
```

## 🔧 API Endpoints

### Authentification
- `POST /api/auth/login` - Connexion
- `POST /api/auth/register` - Inscription
- `GET /api/auth/me` - Profil utilisateur

### Tournois
- `GET /api/tournaments` - Lister les tournois
- `POST /api/tournaments` - Créer (admin)
- `GET /api/tournaments/:id` - Détails tournoi
- `POST /api/tournaments/:id/join` - Participer
- `POST /api/tournaments/:id/submit` - Soumettre paiement
- `POST /api/tournaments/:id/finish` - Terminer (admin)

### Paiements
- `GET /api/payments/pending` - Paiements en attente (admin)
- `POST /api/payments/:id/verify` - Valider paiement (admin)
- `POST /api/payments/:id/reject` - Rejeter paiement (admin)

### Utilisateurs
- `GET /api/users/wallet` - Wallet utilisateur

## 🐛 Débugage

### Logs
```bash
# Voir les logs Render
# Dans le dashboard Render > Logs
```

### Base de données
```bash
# Se connecter à MongoDB Atlas
# Vérifier les collections dans le dashboard
```

### Tests
```bash
# Tester l'API
curl http://localhost:3000/health
```

## 🤝 Support

### Problèmes courants

1. **Connexion MongoDB** : Vérifier l'URI et les IPs autorisées
2. **Token invalide** : Vérifier JWT_SECRET et la date d'expiration
3. **Paiement dupliqué** : L'ID de paiement est unique par construction
4. **Render sleep** : Le service se réveille automatiquement au premier accès

### Maintenance

- **Sauvegardes** : MongoDB Atlas inclut des sauvegardes automatiques
- **Monitoring** : Dashboard Render pour les métriques
- **Logs** : Consultables dans l'interface Render

## 📝 Notes importantes

- **Aucune API paiement** : Wave est manuel par design
- **Validation manuelle** : Sécurité renforcée via admin
- **Wallet interne** : Monnaie virtuelle pour les gains
- **Mobile-first** : Optimisé pour smartphones
- **Gratuit** : Utilise uniquement des services gratuits

---

**Développé avec ❤️ pour la communauté eFootball**
