/**
 * MIDDLEWARE: Validate Actor Permissions
 * Verifica che l'attore stia creando un evento con parametri permessi
 */

const actorPermissions = require('../config/actorPermissions');
const UserModel = require('../models/User');

async function validateActorPermissions(req, res, next) {
  try {
    const userName = req.name;
    
    // Recupera l'utente per ottenere l'attore
    const user = await UserModel.findOne({ name: userName });
    if (!user) {
      return res.status(404).json({ success: false, message: "Utente non trovato" });
    }

    const actor = user.actor;
    const permissions = actorPermissions[actor];

    // Se non ci sono permessi configurati, permetti tutto
    if (!permissions) {
      return next();
    }

    // Valida il tipo di evento
    const eventType = req.body.type;
    if (eventType && !permissions.allowedEventTypes.includes(eventType)) {
      return res.status(403).json({
        success: false,
        message: `L'attore '${actor}' non può creare eventi di tipo '${eventType}'`,
        allowedTypes: permissions.allowedEventTypes
      });
    }

    // Ottiene la configurazione specifica per questo event type
    const eventTypeConfig = permissions.eventTypes && permissions.eventTypes[eventType];
    
    if (!eventTypeConfig) {
      // Se non c'è config specifica, permetti
      return next();
    }

    // Valida bizStep
    const bizStep = req.body.bizStep;
    if (bizStep && !eventTypeConfig.allowedBizSteps.includes(bizStep)) {
      return res.status(403).json({
        success: false,
        message: `L'attore '${actor}' non può usare il bizStep '${bizStep}' per ${eventType}`,
        allowedBizSteps: eventTypeConfig.allowedBizSteps
      });
    }

    // Valida disposition
    const disposition = req.body.disposition;
    if (disposition && !eventTypeConfig.allowedDispositions.includes(disposition)) {
      return res.status(403).json({
        success: false,
        message: `L'attore '${actor}' non può usare la disposition '${disposition}' per ${eventType}`,
        allowedDispositions: eventTypeConfig.allowedDispositions
      });
    }

    next();
  } catch (error) {
    console.error("Errore validateActorPermissions:", error);
    res.status(500).json({ success: false, message: "Errore server" });
  }
}

module.exports = validateActorPermissions;
