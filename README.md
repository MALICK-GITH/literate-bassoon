# 🏆 eFootball Tournament Platform

Plateforme professionnelle de tournois eFootball avec inscription payante via Wave.

---

## 🧭 Vue globale

Pour une synthèse structurée de tous les aspects (produit, technique, sécurité, opérations), voir `PROJECT_ASPECTS.md`.

---

## 🚀 Démonstration Rapide

**URL Live :** [https://efoot-tournament.onrender.com](https://efoot-tournament.onrender.com)  
**Admin Panel :** [https://efoot-tournament.onrender.com/admin.html](https://efoot-tournament.onrender.com/admin.html)

**Accès Admin :**
- 📧 Email : `admin@efoot.com`
- 🔑 Password : `admin123`

---

## ⚡ Fonctionnalités Clés

### 👥 Gestion Joueurs
- ✅ Inscription sécurisée avec pseudo/téléphone
- ✅ Connexion JWT avec tokens
- ✅ Wallet interne pour les gains
- ✅ Interface mobile-first

### 🏆 Gestion Tournois
- ✅ Création de tournois (admin)
- ✅ États automatiques (REGISTRATION/RUNNING/FINISHED)
- ✅ Prize pool automatique
- ✅ Démarrage automatique

### 💰 Système de Paiement
- ✅ **Wave UNIQUEMENT** (+225 01 50 58 81 36)
- ✅ Code unique EFOOT-XXXX
- ✅ Validation MANUELLE par admin
- ✅ Anti-duplication ID paiement

### 📱 Interface Mobile
- ✅ Design responsive 100%
- ✅ Navigation SPA fluide
- ✅ Formulaires optimisés mobile
- ✅ Messages d'état clairs

---

## 🎯 Workflow Métier

### 1. **Inscription Joueur**
```
Joueur → "Participer" → Code unique généré → Instructions Wave
```

### 2. **Paiement Wave**
```
1000 FCFA → +225 01 50 58 81 36 → Capture WhatsApp
```

### 3. **Soumission Paiement**
```
Code unique + ID paiement → Soumission → "En attente validation"
```

### 4. **Validation Admin**
```
Dashboard admin → Compare WhatsApp → Valide/Rejette
```

### 5. **Démarrage Automatique**
```
Si joueurs confirmés = max_players → Tournoi démarre
```

### 6. **Distribution Gains**
```
Admin saisit 1er/2e/3e → Calcul automatique → Wallet crédité
```

---

## 🛠️ Installation Locale

### Prérequis
- Node.js 18+
- MongoDB Atlas (gratuit)

### Installation
```bash
# Cloner le projet
git clone https://github.com/VOTRE_USERNAME/efoot-tournament.git
cd efoot-tournament

# Installer les dépendances
npm install

# Configurer l'environnement
cp .env.example .env
# Éditer .env avec vos configurations

# Créer l'admin
npm run seed

# Démarrer le serveur
npm start
```

### Variables d'Environnement
Utilisez `MONGO_URI` (ou `MONGODB_URI` sur Render).
```env
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/efoot_tournament?retryWrites=true&w=majority
   # Alternative Render: MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/efoot_tournament?retryWrites=true&w=majority
JWT_SECRET=votre_jwt_secret_tres_long_et_unique_minimum_32_caracteres_pour_securite_absolue
ADMIN_EMAIL=admin@efoot.com
ADMIN_PASSWORD=changez_ce_mot_de_passe
PORT=3000
```

---

## 🚀 Déploiement sur Render

### 1. Configuration Repository
```bash
git add .
git commit -m "Deploy eFootball Tournament"
git push origin main
```

### 2. Configuration Render
1. Allez sur [Render.com](https://render.com)
2. "New" → "Web Service"
3. Connectez votre repository GitHub
4. **Build Settings** :
   - Build Command: `npm install`
   - Start Command: `npm start`
5. **Environment Variables** :
   ```
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/efoot_tournament?retryWrites=true&w=majority
   # Alternative Render: MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/efoot_tournament?retryWrites=true&w=majority
   JWT_SECRET=votre_jwt_secret_tres_long_et_unique_minimum_32_caracteres_pour_securite_absolue
   ADMIN_EMAIL=admin@efoot.com
   ADMIN_PASSWORD=changez_ce_mot_de_passe
   PORT=3000
   ```

### 3. Déploiement
Cliquez "Create Web Service" → **5 minutes** → **EN LIGNE !**

⚠️ Assurez-vous de définir au moins `MONGO_URI` ou `MONGODB_URI` dans Render.

---

## 📊 API REST Complète

### Authentification
```
POST /api/auth/login      # Connexion utilisateur
POST /api/auth/register   # Inscription utilisateur
GET  /api/auth/me        # Profil utilisateur
```

### Tournois
```
GET    /api/tournaments           # Lister tous les tournois
POST   /api/tournaments           # Créer tournoi (admin)
GET    /api/tournaments/:id       # Détails tournoi
POST   /api/tournaments/:id/join  # Participer à un tournoi
POST   /api/tournaments/:id/submit # Soumettre paiement
POST   /api/tournaments/:id/finish # Terminer tournoi (admin)
```

### Paiements
```
GET  /api/payments/pending          # Paiements en attente (admin)
POST /api/payments/:id/verify       # Valider paiement (admin)
POST /api/payments/:id/reject       # Rejeter paiement (admin)
```

### Utilisateurs
```
GET /api/users/wallet    # Wallet et gains utilisateur
```

---

## 🏗️ Architecture Technique

### Backend (Node.js)
- **Framework** : Express.js
- **Base de données** : MongoDB Atlas
- **Authentification** : JWT + bcrypt
- **Sécurité** : Helmet, CORS, Rate limiting
- **Validation** : Mongoose schemas

### Frontend (HTML/CSS/JS)
- **Approche** : Mobile-first responsive
- **Architecture** : SPA (Single Page Application)
- **Styles** : CSS Grid/Flexbox moderne
- **Interactions** : JavaScript vanilla

### Base de Données
- **7 collections** : Users, Tournaments, Payments, Registrations, Payouts, AuditLogs
- **Relations** : Populate automatique
- **Indexes** : Optimisés pour la performance
- **Validation** : Schémas Mongoose stricts

---

## 🔐 Sécurité

### Authentification
- ✅ JWT tokens avec expiration 7 jours
- ✅ bcrypt hashage mots de passe
- ✅ Rôles sécurisés (user/admin)

### Protection API
- ✅ Rate limiting (100 req/15min)
- ✅ Helmet headers sécurité
- ✅ CORS configuré
- ✅ Input validation

### Données
- ✅ Pas de log de mots de passe
- ✅ Tokens JWT sécurisés
- ✅ Variables d'environnement
- ✅ MongoDB Atlas sécurisé

---

## 📱 Pages Disponibles

### Publiques
- `/` : Accueil avec présentation
- `/tournaments` : Liste tournois disponibles
- `/register/:id` : Inscription avec code unique
- `/submit-payment/:id` : Soumission paiement
- `/status/:id` : Statut inscription
- `/wallet` : Wallet interne gains

### Administration
- `/admin-login.html` : Connexion admin
- `/admin.html` : Tableau de bord complet

---

## 💰 Configuration Paiement

### Wave Configuration
- **Numéro** : +225 01 50 58 81 36
- **Montant** : 1000 FCFA (fixe)
- **Validation** : Manuelle via WhatsApp
- **Unicité** : ID de paiement non réutilisable

### Distribution Gains
- **1er place** : 60% du prize pool
- **2ème place** : 30% du prize pool
- **3ème place** : 10% du prize pool

---

## 🎯 Fonctionnalités Uniques

### Code Unique
- Format : `EFOOT-XXXX` (4 chiffres aléatoires)
- Unique par tournoi
- Généré automatiquement à l'inscription

### Validation Manuelle
- Sécurité maximale via admin
- Comparaison avec captures WhatsApp
- Traçabilité complète des validations

### Wallet Interne
- Gains crédités automatiquement
- Historique détaillé des transactions
- Solde en temps réel

---

## 📈 Monitoring & Logs

### Audit Complet
- Toutes les actions loggées
- Traçabilité des paiements
- Historique des modifications
- Debug facilité

### Health Check
- Endpoint `/health` automatique
- Monitoring Render intégré
- Uptime automatique

---

## 🌟 Points Forts

### ✅ **MVP 100% Fonctionnel**
- Inscription payante opérationnelle
- Validation admin sécurisée
- Gains automatiques calculés
- Interface mobile professionnelle

### ✅ **Déploiement Gratuit**
- Render Free plan compatible
- MongoDB Atlas gratuit
- GitHub public gratuit
- Coût total : 0€/mois

### ✅ **Sécurité Niveau Pro**
- JWT + bcrypt
- Rate limiting
- Validation manuelle
- Traçabilité complète

### ✅ **Scalabilité**
- Architecture modulaire
- API REST complète
- Base de données optimisée
- Frontend responsive

---

## 🤝 Support & Maintenance

### Problèmes Communs
1. **Connexion MongoDB** : Vérifier URI et IPs autorisées
2. **Token invalide** : Vérifier JWT_SECRET et expiration
3. **Paiement dupliqué** : Protection par construction
4. **Render sleep** : Réveil automatique au premier accès

### Maintenance
- **Sauvegardes** : MongoDB Atlas automatiques
- **Monitoring** : Dashboard Render
- **Logs** : Consultables en temps réel

---

## 📝 Notes importantes

- **Aucune API paiement** : Wave est manuel par design
- **Validation manuelle** : Sécurité renforcée via admin
- **Wallet interne** : Monnaie virtuelle pour les gains
- **Mobile-first** : Optimisé pour smartphones
- **Gratuit** : Utilise uniquement des services gratuits

---

## 🏆 Conclusion

**eFootball Tournament Platform est une solution professionnelle complète pour organiser des tournois eFootball avec :**

- 💰 **Monétisation** via inscription payante
- 🔐 **Sécurité** niveau production
- 📱 **Accessibilité** mobile maximale
- 🚀 **Déploiement** gratuit immédiat
- 🎯 **Simplicité** d'utilisation

---

**Développé avec ❤️ pour la communauté eFootball**

---

## 📞 Contact

- **GitHub** : [Repository](https://github.com/VOTRE_USERNAME/efoot-tournament)
- **Live Demo** : [https://efoot-tournament.onrender.com](https://efoot-tournament.onrender.com)
- **Support** : admin@efoot.com

---

**🚀 PRÊT POUR UTILISATION PRODUCTION !**
