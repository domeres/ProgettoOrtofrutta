const mongoose = require("mongoose");

/**
 *USER SCHEMA
 * Rappresenta un utente del sistema EPCIS Dashboard.
 * Contiene ruoli, attori della filiera e informazioni
 * necessarie per autenticazione e tracciabilità.
 */
const UserSchema = new mongoose.Schema({

  /**
   * Nome utente (username)
   * Usato per login e identificazione interna.
   */
  name: { type: String, required: true },

  /**
   * Email dell’utente
   * Deve essere unica nel database.
   */
  email: { type: String, required: true, unique: true },

  /**
   * Password hashed (mai in chiaro)
   * Hash generato tramite bcrypt al momento della registrazione.
   */
  password: { type: String, required: true },

  /**
   * Ruolo applicativo dell’utente
   * Determina i permessi sulla piattaforma:
   * - basic       → sola consultazione
   * - operator    → può creare eventi EPCIS
   * - admin       → accesso completo
   */
  role: { 
    type: String, 
    enum: ["basic", "operator", "admin"],
    required: true 
  },

  /**
   * Attore della filiera agroalimentare
   * Serve per identificare chi genera gli eventi EPCIS:
   * - produttore
   * - cooperativa
   * - frantoio
   * - imbottigliatore
   * - trasportatore
   * - gdo (grande distribuzione organizzata)
   */
  actor: {
    type: String,
    enum: [
      "produttore",
      "cooperativa",
      "trasportatore",
      "gdo",
      "admin"
    ],
    required: true
  },

  /**
   * GLN = Global Location Number
   * Identificativo GS1 univoco dell’azienda.
   * Serve per generare correttamente EPC SGLN negli eventi.
   */
  gln: { type: String, required: true },

  /**
   * Sistema di origine dell’utente (web, script, api, ecc.)
   * Utile per tracciabilità e audit.
   */
  sourceSystem: { type: String, default: "webapp" }
});

/**
 * Esporta il modello User basato sullo schema definito sopra.
 */
module.exports = mongoose.model("User", UserSchema);