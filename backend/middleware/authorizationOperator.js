const EpcisEvent = require('../models/EpcisEvent');

/**
 * MIDDLEWARE DI AUTORIZZAZIONE PER OPERATOR
 * Verifica che:
 * 1. L'utente sia un Operator
 * 2. L'evento appartenga all'utente (actor === req.name)
 * 
 * Per Admin: accesso consentito a tutti gli eventi
 * Per Operator: accesso solo ai propri eventi
 * Per Basic: accesso negato
 */
const authorizationOperator = async (req, res, next) => {
  try {
    // Estrazione del ruolo e del nome dall'utente verificato dal middleware precedente
    const userRole = req.role;
    const userName = req.name;
    const eventId = req.params.id;

    // Admin può fare tutto
    if (userRole === 'admin') {
      return next();
    }

    // Basic non può fare nulla
    if (userRole !== 'operator') {
      return res.status(403).json({
        success: false,
        message: "Non hai i permessi per eseguire questa azione. Solo gli Operator possono modificare gli eventi."
      });
    }

    // Recupero l'evento dal database
    const event = await EpcisEvent.findById(eventId);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Evento non trovato"
      });
    }

    // Verifica che l'Operator sia il proprietario dell'evento
    if (event.actor !== userName) {
      return res.status(403).json({
        success: false,
        message: "Non puoi modificare gli eventi creati da altri utenti. Puoi modificare solo gli eventi da te creati."
      });
    }

    // Tutto ok → procedi
    next();

  } catch (err) {
    console.error("Errore in authorizationOperator:", err);
    return res.status(500).json({
      success: false,
      message: "Errore durante la verifica dei permessi",
      error: err.message
    });
  }
};

module.exports = authorizationOperator;
