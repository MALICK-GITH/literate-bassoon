// Configuration
const API_BASE = window.location.origin + '/api';
let currentUser = null;
let currentToken = null;

// Navigation
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    document.getElementById(pageId).classList.add('active');
    
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    const activeLink = document.querySelector(`[href="#${pageId}"]`);
    if (activeLink) activeLink.classList.add('active');
}

function showTournaments() {
    showPage('tournaments');
    loadTournaments();
}

function showLoginForm() {
    showPage('login');
}

function showRegisterForm() {
    showPage('register-user');
}

// Authentification
async function login(email, password) {
    try {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            currentUser = data.user;
            currentToken = data.token;
            localStorage.setItem('token', currentToken);
            localStorage.setItem('user', JSON.stringify(currentUser));
            updateUI();
            showTournaments();
            showMessage('Connexion réussie!', 'success');
        } else {
            showMessage(data.error || 'Erreur de connexion', 'error');
        }
    } catch (error) {
        showMessage('Erreur de connexion', 'error');
    }
}

async function register(pseudo, phone, password) {
    try {
        const response = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ pseudo, phone, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            currentUser = data.user;
            currentToken = data.token;
            localStorage.setItem('token', currentToken);
            localStorage.setItem('user', JSON.stringify(currentUser));
            updateUI();
            showTournaments();
            showMessage('Inscription réussie!', 'success');
        } else {
            showMessage(data.error || 'Erreur d\'inscription', 'error');
        }
    } catch (error) {
        showMessage('Erreur d\'inscription', 'error');
    }
}

function logout() {
    currentUser = null;
    currentToken = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    updateUI();
    showPage('home');
}

// Tournois
async function loadTournaments() {
    try {
        const response = await fetch(`${API_BASE}/tournaments`);
        const tournaments = await response.json();
        
        const container = document.getElementById('tournamentsList');
        container.innerHTML = '';
        
        if (tournaments.length === 0) {
            container.innerHTML = '<p>Aucun tournoi disponible pour le moment.</p>';
            return;
        }
        
        tournaments.forEach(tournament => {
            const card = createTournamentCard(tournament);
            container.appendChild(card);
        });
    } catch (error) {
        showMessage('Erreur de chargement des tournois', 'error');
    }
}

function createTournamentCard(tournament) {
    const card = document.createElement('div');
    card.className = 'tournament-card';
    
    const statusClass = `status-${tournament.status.toLowerCase()}`;
    const statusText = getStatusText(tournament.status);
    
    card.innerHTML = `
        <div class="tournament-header">
            <h3>${tournament.name}</h3>
            <span class="tournament-status ${statusClass}">${statusText}</span>
        </div>
        <div class="tournament-info">
            <p><strong>Joueurs:</strong> ${tournament.confirmed_user_ids.length}/${tournament.max_players}</p>
            <p><strong>Frais d'inscription:</strong> ${tournament.entry_fee} FCFA</p>
            <p><strong>Prize pool:</strong> ${tournament.prize_pool_total} FCFA</p>
        </div>
        <div class="tournament-actions">
            ${getTournamentActions(tournament)}
        </div>
    `;
    
    return card;
}

function getStatusText(status) {
    switch (status) {
        case 'REGISTRATION': return 'Inscriptions';
        case 'RUNNING': return 'En cours';
        case 'FINISHED': return 'Terminé';
        default: return status;
    }
}

function getTournamentActions(tournament) {
    if (!currentUser) {
        return '<button class="btn btn-primary" onclick="showLoginForm()">Connectez-vous pour participer</button>';
    }
    
    switch (tournament.status) {
        case 'REGISTRATION':
            if (tournament.confirmed_user_ids.length >= tournament.max_players) {
                return '<span class="status-warning">Tournoi complet</span>';
            }
            return `<button class="btn btn-primary" onclick="joinTournament('${tournament._id}')">Participer (1000 FCFA)</button>`;
        
        case 'RUNNING':
            return '<span class="status-success">Tournoi en cours</span>';
        
        case 'FINISHED':
            return '<span class="status-error">Tournoi terminé</span>';
        
        default:
            return '';
    }
}

async function joinTournament(tournamentId) {
    try {
        const response = await fetch(`${API_BASE}/tournaments/${tournamentId}/join`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showRegistrationInfo(data);
            showPage('submit-payment');
        } else {
            showMessage(data.error || 'Erreur lors de l\'inscription', 'error');
        }
    } catch (error) {
        showMessage('Erreur lors de l\'inscription', 'error');
    }
}

function showRegistrationInfo(data) {
    const container = document.getElementById('paymentInfo');
    container.innerHTML = `
        <div class="payment-info">
            <h4>📋 Instructions de Paiement</h4>
            <p><strong>Code Unique:</strong> ${data.unique_code}</p>
            <p><strong>Montant:</strong> ${data.amount} FCFA</p>
            <p><strong>Numéro Wave:</strong> ${data.wave_number}</p>
            <hr>
            <p><strong>Étapes:</strong></p>
            <ol>
                <li>Faites le paiement de ${data.amount} FCFA sur Wave</li>
                <li>Envoyez la capture sur WhatsApp</li>
                <li>Saisissez votre code unique et l'ID de paiement ci-dessous</li>
                <li>Attendez la validation de l'administrateur</li>
            </ol>
            <p><strong>⚠️ Important:</strong> Paiement UNIQUEMENT sur Wave au ${data.wave_number}</p>
        </div>
    `;
}

// Soumission de paiement
async function submitPayment(uniqueCode, txRef) {
    try {
        const response = await fetch(`${API_BASE}/tournaments/${currentTournamentId}/submit`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentToken}`
            },
            body: JSON.stringify({ unique_code: uniqueCode, tx_ref: txRef })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showMessage('Paiement soumis avec succès! En attente de validation...', 'success');
            showPage('status');
            checkRegistrationStatus();
        } else {
            showMessage(data.error || 'Erreur lors de la soumission', 'error');
        }
    } catch (error) {
        showMessage('Erreur lors de la soumission', 'error');
    }
}

// Wallet
async function loadWallet() {
    try {
        const response = await fetch(`${API_BASE}/users/wallet`, {
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showWalletInfo(data);
        } else {
            showMessage(data.error || 'Erreur de chargement du wallet', 'error');
        }
    } catch (error) {
        showMessage('Erreur de chargement du wallet', 'error');
    }
}

function showWalletInfo(data) {
    const container = document.getElementById('walletInfo');
    
    container.innerHTML = `
        <div class="wallet-info">
            <div class="wallet-balance">
                <h3>Solde Total</h3>
                <div class="amount">${data.user.wallet_balance} FCFA</div>
            </div>
        </div>
        
        <h3>Historique des Gains</h3>
        <div class="payouts-history">
            ${data.payouts.length === 0 ? 
                '<p>Aucun gain pour le moment.</p>' :
                data.payouts.map(payout => `
                    <div class="payout-item">
                        <p><strong>${payout.tournament_id.name}</strong></p>
                        <p>Position: ${payout.position}ème - ${payout.amount} FCFA</p>
                        <p>Date: ${new Date(payout.created_at).toLocaleDateString()}</p>
                    </div>
                `).join('')
            }
        </div>
    `;
}

// Utilitaires
function showMessage(message, type = 'info') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `status-message status-${type}`;
    messageDiv.textContent = message;
    
    const container = document.querySelector('.container');
    container.insertBefore(messageDiv, container.firstChild);
    
    setTimeout(() => {
        messageDiv.remove();
    }, 5000);
}

function updateUI() {
    const loginBtn = document.getElementById('loginBtn');
    
    if (currentUser) {
        loginBtn.textContent = 'Déconnexion';
        loginBtn.onclick = logout;
        
        if (currentUser.role === 'admin') {
            // Ajouter lien admin
            const nav = document.querySelector('.nav');
            const adminLink = document.createElement('a');
            adminLink.href = '/admin';
            adminLink.className = 'nav-link';
            adminLink.textContent = 'Admin';
            nav.appendChild(adminLink);
        }
    } else {
        loginBtn.textContent = 'Connexion';
        loginBtn.onclick = showLoginForm;
    }
}

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    // Vérifier si l'utilisateur est déjà connecté
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (token && user) {
        currentToken = token;
        currentUser = JSON.parse(user);
        updateUI();
    }
    
    // Configuration des formulaires
    document.getElementById('loginForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        login(email, password);
    });
    
    document.getElementById('registerForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const pseudo = document.getElementById('regPseudo').value;
        const phone = document.getElementById('regPhone').value;
        const password = document.getElementById('regPassword').value;
        register(pseudo, phone, password);
    });
    
    document.getElementById('paymentForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const uniqueCode = document.getElementById('uniqueCode').value;
        const txRef = document.getElementById('txRef').value;
        submitPayment(uniqueCode, txRef);
    });
    
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const pageId = this.getAttribute('href').substring(1);
            if (pageId !== 'login' || !currentUser) {
                showPage(pageId);
                
                if (pageId === 'tournaments') {
                    loadTournaments();
                } else if (pageId === 'wallet' && currentUser) {
                    loadWallet();
                }
            }
        });
    });
    
    // Page par défaut
    showPage('home');
});

// Variables globales
let currentTournamentId = null;

function checkRegistrationStatus() {
    // Implémenter la vérification du statut d'inscription
    // Cette fonction pourrait vérifier périodiquement le statut
}
