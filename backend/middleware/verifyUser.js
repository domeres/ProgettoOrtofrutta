require('dotenv').config();
const jwt = require('jsonwebtoken');
const UserModel = require('../models/User');

/**
 *   Funzione renewToken
 *   - Si attiva quando l'access token è scaduto o non presente
 *   - Usa il refresh token per generarne uno nuovo
 */
const renewToken = async (req, res, next) => {

  // Legge il refresh token dai cookie
  const refreshToken = req.cookies.refreshToken;

  // Se manca il refresh token → l’utente non è autenticato
  if (!refreshToken)
    return res.status(401).json({ valid: false, message: "No refresh token" });

  // Verifica del refresh token
  jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET, async (err, decoded) => {
    if (err)
      return res.status(401).json({ valid: false, message: "Invalid refresh token" });

    try {
      // Recupero i dati dell'utente dal database per ottenere il ruolo
      const user = await UserModel.findOne({ name: decoded.name });
      if (!user) {
        return res.status(404).json({ valid: false, message: "Utente non trovato" });
      }

    // Se il refresh token è valido → genero un nuovo access token
      const newAccessToken = jwt.sign(
        { name: decoded.name, role: user.role },
        process.env.JWT_ACCESS_SECRET,
        { expiresIn: process.env.ACCESS_TOKEN_EXP }
      );

      // Salvo il nuovo access token nel cookie
      res.cookie('accessToken', newAccessToken, { maxAge: 240000 });

      // Salvo i dati nella request
      req.name = decoded.name;
      req.role = user.role;

      // Procedo con la richiesta
      next();
    } catch (error) {
      return res.status(500).json({ valid: false, message: "Errore server" });
    }
  });
};

/**
 *   Funzione verifyUser
 *   - Verifica la validità dell'access token
 *   - Se è scaduto → prova a rinnovarlo tramite renewToken()
 */
const verifyUser = async (req, res, next) => {

  // Recupero l'access token dai cookie
  const accessToken = req.cookies?.accessToken;

  // Se non esiste → passo direttamente al rinnovo tramite refresh token
  if (!accessToken) return renewToken(req, res, next);

  // Verifico validità dell'access token
  jwt.verify(accessToken, process.env.JWT_ACCESS_SECRET, async (err, decoded) => {

    // Se non valido/scaduto → tento il rinnovo con refresh token
    if (err) return renewToken(req, res, next);

    try {
      // Recupero il ruolo dell'utente dal database
      const user = await UserModel.findOne({ name: decoded.name });
      if (!user) {
        return res.status(404).json({ valid: false, message: "Utente non trovato" });
      }

      // Access token valido → salvo i dati nella request
      req.name = decoded.name;
      req.role = user.role;

      // Procedo verso il controller
      next();
    } catch (error) {
      return res.status(500).json({ valid: false, message: "Errore server" });
    }
  });
};

// Esporto il middleware
module.exports = verifyUser;