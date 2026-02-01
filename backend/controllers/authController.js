require('dotenv').config();
const bcrypt = require("bcryptjs");
const jwt = require('jsonwebtoken');
const UserModel = require('../models/User');

// REGISTRAZIONE UTENTE
exports.register = async (req, res) => {
  try {
    // Recupero dei dati inviati dal client
    const { name, email, password, role, actor, gln } = req.body;

    // Verifica se esiste già un utente con lo stesso nome
    const user = await UserModel.findOne({ name });
    if (user) return res.status(409).json({ message: 'Nome già inserito' });

    // Verifica se esiste già un utente con la stessa mail
    const mail = await UserModel.findOne({email});
    if (mail) return res.status(409).json({ message: 'Email già inserita'});

    // Hash della password per sicurezza
    const hash = await bcrypt.hash(password, 10);

    // Creazione di un nuovo record utente nel database
    const newUser = await UserModel.create({ 
      name, 
      email, 
      password: hash, 
      role, 
      actor, 
      gln 
    });

    // Risposta al client con esito positivo
    return res.status(201).json({ message: 'Utente aggiunto', user: newUser });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Errore' });
  }
};


// LOGIN UTENTE
exports.login = async (req, res) => {
  try {
    const { name, password } = req.body;

    // Ricerca dell'utente tramite nome
    const user = await UserModel.findOne({ name });
    if (!user) {
      return res.status(404).json({ Login: false, Message: "Utente non Trovato" });
    }

    // Confronto della password ricevuta con quella registrata
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: 'Password non corretta' });

    // Creazione del token di accesso
    const accessToken = jwt.sign(
      { name },
      process.env.JWT_ACCESS_SECRET,
      { expiresIn: process.env.ACCESS_TOKEN_EXP }
    );

    // Creazione del token di refresh
    const refreshToken = jwt.sign(
      { name },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: process.env.REFRESH_TOKEN_EXP }
    );

    // Cookie contenente il token di accesso
    res.cookie('accessToken', accessToken, { maxAge: 240000 });

    // Cookie più sicuro contenente il refresh token
    res.cookie('refreshToken', refreshToken, {
      maxAge: 900000,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    });

    // Invio della risposta di login eseguito
    return res.json({ Login: true });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Errore server' });
  }
};


// LOGOUT UTENTE
exports.logout = (req, res) => {
  // Rimozione dei cookie che contengono i token
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');

  // Risposta al client
  res.status(200).json({ message: 'Logout effettuato con successo' });
};


// OTTENERE I DATI UTENTE TRAMITE TOKEN
exports.getData = async (req, res) => {
  try {
    // Estrazione del token dall'header Authorization
    const authHeader = req.headers['authorization'];
    if (!authHeader) {
      return res.status(401).json({ message: 'No token provided' });
    }

    // Estrazione del token vero e proprio dalla stringa "Bearer ..."
    const token = authHeader.split(' ')[1];

    // Decodifica del token per ottenere il nome utente
    const decoded = jwt.decode(token);
    if (!decoded?.name) {
      return res.status(401).json({ message: 'Token non valido' });
    }

    // Ricerca dell'utente tramite il nome contenuto nel token
    const user = await UserModel.findOne({ name: decoded.name });
    if (!user) {
      return res.status(404).json({ message: 'Utente non trovato' });
    }

    // Invio dei dati essenziali dell'utente
    return res.json({
      message: 'Token decodificato con successo',
      user: {
        name: user.name,
        email: user.email,
        role: user.role,
        actor: user.actor,
        gln: user.gln
      }
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Errore server interno' });
  }
};

exports.getAllUsers = async (req, res) => {
    try {
      // NIENTE lettura / verifica token
      const users = await UserModel.find(
        {},
        { name: 1, email: 1, role: 1 }  // solo i campi che ti servono
      );
  
      return res.json({
        message: 'Lista utenti caricata con successo',
        users,
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: 'Errore server interno' });
    }
  };