# Vue d’ensemble complète du projet

Ce document regroupe **tous les aspects clés** de la plateforme eFootball pour faciliter la reprise, l’audit et la livraison.

## 1) Objectif produit
- Créer une plateforme de tournois eFootball avec inscription payante.
- Gérer un flux de paiement Wave avec validation manuelle côté admin.
- Démarrer automatiquement les tournois quand le nombre de joueurs est atteint.
- Distribuer les gains dans un wallet interne.

## 2) Utilisateurs et rôles
- **Joueur (`user`)** : inscription, participation, soumission de paiement, consultation wallet.
- **Administrateur (`admin`)** : création de tournois, validation/rejet de paiements, clôture tournoi et attribution des gagnants.

## 3) Parcours métier (end-to-end)
1. Le joueur s’inscrit/ se connecte.
2. Il rejoint un tournoi et reçoit un code unique (`EFOOT-XXXX`).
3. Il effectue le paiement Wave et soumet l’ID de transaction.
4. L’admin valide ou rejette le paiement.
5. Si la capacité est atteinte, le tournoi passe à `RUNNING`.
6. À la fin, l’admin renseigne le podium et le système crédite les wallets.

## 4) Architecture technique
### Backend
- Node.js + Express
- MongoDB (Mongoose)
- JWT (authentification)
- Middleware sécurité: Helmet, CORS, rate limit

### Frontend
- HTML/CSS/JS vanilla
- SPA légère (pages publiques + panel admin)
- Responsive mobile-first

## 5) Modèle de données
- `User` : identité, rôle, wallet, identifiants.
- `Tournament` : configuration et état (`REGISTRATION`, `RUNNING`, `FINISHED`).
- `Registration` : lien joueur-tournoi + état d’inscription.
- `Payment` : transaction Wave et statut de vérification.
- `Payout` : distribution des gains.
- `AuditLog` : traçabilité administrative.

## 6) Sécurité et conformité applicative
- Mot de passe hashé avec bcrypt.
- JWT avec expiration.
- Contrôle d’accès basé sur rôle.
- Limitation de débit API.
- Validation et contraintes au niveau schémas Mongoose.

## 7) API disponible
### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Tournois
- `GET /api/tournaments`
- `POST /api/tournaments` (admin)
- `GET /api/tournaments/:id`
- `POST /api/tournaments/:id/join`
- `POST /api/tournaments/:id/submit`
- `POST /api/tournaments/:id/finish` (admin)

### Paiements
- `GET /api/payments/pending` (admin)
- `POST /api/payments/:id/verify` (admin)
- `POST /api/payments/:id/reject` (admin)

### Utilisateur
- `GET /api/users/wallet`

## 8) Exploitation et opérations
- Variables d’environnement à configurer: `MONGO_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `PORT`.
- Scripts utiles:
  - `npm start` : lancer le serveur.
  - `npm run seed` : créer/mettre à jour l’admin.
  - `npm run test-data` : injecter des données de test.

## 9) Déploiement
- Compatible Render (Web Service Node).
- Health check via `/health`.
- Déploiement standard `npm install` + `npm start`.

## 10) Points de contrôle qualité recommandés
- Vérifier le cycle complet de paiement (join → submit → verify/reject).
- Vérifier le changement d’état tournoi à capacité atteinte.
- Vérifier la distribution wallet en fin de tournoi.
- Vérifier les routes admin sans token/avec token non admin.
- Vérifier le comportement mobile (inscription, soumission paiement, statut).

## 11) Roadmap (améliorations possibles)
- Intégration webhook/automatisation partielle de validation paiement.
- Notifications (email/WhatsApp) pour chaque changement d’état.
- Dashboard analytics (conversion, taux d’abandon, revenu par tournoi).
- Internationalisation FR/EN.
- Suite de tests automatisés (API + E2E).
