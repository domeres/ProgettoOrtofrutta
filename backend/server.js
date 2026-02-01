require('dotenv').config(); 
// Carica le variabili d'ambiente dal file .env (MONGODB_URI, JWT secrets, ecc.)

const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const mongoose = require('mongoose');
const verifyUser = require('./middleware/verifyUser');

const app = express();
const PORT = process.env.PORT || 3001; 
// Porta del server (fallback 3001 se non definita nel .env)


//MIDDLEWARE GLOBALI
// Abilita CORS permettendo richieste dal frontend
app.use(cors({ 
  origin: [process.env.FRONTEND_ORIGIN],  // es: http://localhost:5173
  credentials: true                      // permette invio di cookie
}));

// Permette a Express di leggere JSON nel body delle richieste
app.use(express.json());

// Permette di leggere i cookie (es. accessToken, refreshToken)
app.use(cookieParser());


//CONNESSIONE A MONGO
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connesso a MongoDB'))
  .catch(err => console.error('Errore connessione MongoDB:', err));



// ROUTES
// Rotte per autenticazione (login, registrazione, logout)
const authRoutes = require('./routes/authRoutes');

// Rotte per gli eventi EPCIS (Object, Aggregation, Transformation)
const epcisRoutes = require('./routes/epcisRoutes');

// Monta i router
app.use('/api/auth', authRoutes);
app.use('/api/epcis', epcisRoutes);


//ROTTA PROTETTA DI TEST — DASHBOARD
// Se verifyUser convalida i token, l’utente è autorizzato.
app.get('/api/dashboard', verifyUser, (req, res) => {
  res.json({ valid: true, message: "Utente autorizzato" });
});


//ROTTA DI BASE PER TEST IMMEDIATO
app.get('/', (req, res) => res.send('Server funzionante con MongoDB'));


//AVVIO SERVER
app.listen(PORT, () => console.log(`Server avviato sulla porta ${PORT}`));