// Données de test pour le développement
const tournaments = [
    {
        name: "Tournoi eFootball #1",
        max_players: 16,
        entry_fee: 1000,
        status: "REGISTRATION"
    },
    {
        name: "Championnat Mobile Elite",
        max_players: 32,
        entry_fee: 1000,
        status: "REGISTRATION"
    }
];

const users = [
    {
        pseudo: "player1",
        phone: "+2250101010101",
        password: "password123"
    },
    {
        pseudo: "player2", 
        phone: "+2250102020202",
        password: "password123"
    }
];

console.log("Données de test créées avec succès!");
console.log("Tournois:", tournaments.length);
console.log("Utilisateurs:", users.length);
