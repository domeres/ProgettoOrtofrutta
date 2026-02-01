const express = require('express');
const router = express.Router();
const epcisCtrl = require('../controllers/epcisController');
const verifyUser = require('../middleware/verifyUser');
const authorizationOperator = require('../middleware/authorizationOperator');
const validateActorPermissions = require('../middleware/validateActorPermissions');

/**
 *EPCIS EVENT ROUTES
 * Questo file contiene tutte le rotte responsabili
 * della gestione degli eventi EPCIS:
 *
 *  - ObjectEvent
 *  - TransformationEvent
 *  - AggregationEvent
 *
 * Include inoltre:
 *  - recupero degli eventi
 *  - recupero evento singolo
 *  - cancellazione
 *  - aggiornamento dinamico delle EPC list
 *
 * Tutte le rotte sono protette da verifyUser,
 * che valida accessToken o refreshToken.
 * 
 * Le rotte di CREAZIONE sono protette da validateActorPermissions,
 * che verifica i permessi dell'attore.
 */


/**
 * CREATE — OBJECT EVENT
 * POST /api/epcis/insertObjectEvent
 * Richiede autenticazione e validazione permessi attore.
 */
router.post('/insertObjectEvent', verifyUser, validateActorPermissions, epcisCtrl.insertObjectEvent);


/**
 * CREATE — TRANSFORMATION EVENT
 * POST /api/epcis/insertTransformationEvent
 */
router.post('/insertTransformationEvent', verifyUser, validateActorPermissions, epcisCtrl.insertTransformationEvent);


/**
 * CREATE — AGGREGATION EVENT
 * POST /api/epcis/insertAggregationEvent
 */
router.post('/insertAggregationEvent', verifyUser, validateActorPermissions, epcisCtrl.insertAggregationEvent);


/**
 * GET ALL EVENTS
 * GET /api/epcis/epcis-events
 * Restituisce tutti gli eventi EPCIS ordinati per data.
 */
router.get('/epcis-events', verifyUser, epcisCtrl.getEvents);


/**
 * GET SINGLE EVENT BY ID
 * GET /api/epcis/event/:id
 * Recupera un singolo evento EPCIS tramite ID.
 */
router.get('/event/:id', verifyUser, epcisCtrl.getEventById);


/**
 * DELETE EVENT
 * DELETE /api/epcis/delete/:id
 * Cancella un evento tramite ID.
 * Solo l'Operator creatore dell'evento o l'Admin possono cancellare.
 */
const { deleteEvent } = require("../controllers/epcisController");
router.delete("/delete/:id", verifyUser, authorizationOperator, deleteEvent);


/**
 * UPDATE EPC LISTS FOR ANY EVENT
 * PUT /api/epcis/event/:id/epc
 * Permette di aggiornare:
 *  - epcList
 *  - inputEPCList
 *  - outputEPCList
 *  - childEPCs
 *
 * Solo l'Operator creatore dell'evento o l'Admin possono aggiornare.
 */
router.put("/event/:id/epc", verifyUser, authorizationOperator, epcisCtrl.updateEventEPC);


/**
 * EXPORT EVENTS (JSON)
 * GET /api/epcis/export
 * Esporta tutti gli eventi EPCIS in formato JSON.
 * Solo admin possono esportare.
 */
router.get('/export', verifyUser, epcisCtrl.exportEventsJSON);


/**
 * Esporta il router per poterlo usare in server.js:
 * app.use('/api/epcis', epcisRoutes)
 */
module.exports = router;