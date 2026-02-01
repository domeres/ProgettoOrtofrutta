const express = require('express');
const router = express.Router();
const authCtrl = require('../controllers/authController');

/**
 *AUTH ROUTES
 * Questo file definisce tutte le rotte relative
 * all'autenticazione utenti:
 * - registrazione
 * - login
 * - logout
 * - recupero dati utente tramite token
 *
 * Ogni rotta delega la logica al rispettivo metodo
 * definito nel controller authController.js
 */


/**
 * REGISTRAZIONE UTENTE
 * Metodo: POST
 * URL: /api/auth/registrazione
 * Permette di creare un nuovo utente nel database.
 */
router.post('/registrazione', authCtrl.register);


/**
 * LOGIN UTENTE
 * Metodo: POST
 * URL: /api/auth/login
 * Verifica credenziali, genera accessToken + refreshToken
 * e li inserisce come cookie.
 */
router.post('/login', authCtrl.login);


/**
 * LOGOUT UTENTE
 * Metodo: POST
 * URL: /api/auth/logout
 * Cancella i cookie contenenti i token JWT.
 */
router.post('/logout', authCtrl.logout);


/**
 * GET DATA UTENTE
 * Metodo: GET
 * URL: /api/auth/getData
 * Restituisce i dati dell'utente decodificando
 * l'access token presente nell'header Authorization.
 *
 */
router.get('/getData', authCtrl.getData);


router.get('/getAllUsers', authCtrl.getAllUsers)

/**
 * Esporta il router per essere usato nel file server
 * (app.use('/api/auth', authRoutes))
 */
module.exports = router;