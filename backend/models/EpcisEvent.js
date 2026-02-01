const mongoose = require("mongoose");

/**
 *  SCHEMA EPCIS EVENT – supporta Object, Aggregation, Transformation
 */
const EventSchema = new mongoose.Schema({

  /**
   * Tipo di evento EPCIS
   * - ObjectEvent
   * - AggregationEvent
   * - TransformationEvent
   */
  type: {
    type: String,
    enum: ["ObjectEvent", "AggregationEvent", "TransformationEvent"],
    required: true
  },

  /**
   * Dominio di appartenenza dell’evento
   * Settore ortofrutticolo
   */
  domain: {
    type: String,
    enum: ["ortofrutta"],
    required: true
  },

  /**
   * Attore che ha generato l’evento (utente loggato)
   */
  actor: { type: String, required: true },

  /**
   * Data e ora dell’evento (ISO 8601)
   */
  eventTime: { type: Date, required: true },

  /**
   * Offset del fuso orario (tipico EPCIS)
   */
  eventTimeZoneOffset: { type: String, default: "+01:00" },

  /**
   * Fase del processo (shipping, packing, receiving, etc.)
   */
  bizStep: { type: String, required: true },

  /**
   * Stato dell’oggetto (active, in_transit, defective, etc.)
   */
  disposition: { type: String, default: "active" },

  /**
   * Punto di lettura EPC (lettore RFID / posizione fisica)
   */
  readPoint: {
    id: { type: String, required: true }
  },

  /**
   * Posizione commerciale (stabilimento, deposito, azienda)
   */
  bizLocation: {
    id: { type: String, required: true }
  },

  /**
   *OBJECT EVENT
   */

  // Lista EPC osservati nell’evento
  epcList: [String],

  // Quantità associate agli EPC (opzionale)
  quantityList: [
    {
      epcClass: String,
      quantity: Number,
      uom: String        // Unità di misura
    }
  ],

  /**
   *AGGREGATION EVENT
   */

  // EPC padre (pallet, collo, container)
  parentID: String,

  // Lista EPC figli aggregati
  childEPCs: [String],

  /**
   *TRANSFORMATION EVENT
   */

  // Input EPC (materie prime / prodotti entranti)
  inputEPCList: [String],

  // Output EPC (prodotti trasformati / derivati)
  outputEPCList: [String],

  // Quantità input
  inputQuantityList: [
    {
      epcClass: String,
      quantity: Number,
      uom: String
    }
  ],

  // Quantità output
  outputQuantityList: [
    {
      epcClass: String,
      quantity: Number,
      uom: String
    }
  ],

  /**
   * Lista transazioni (documenti, ordini, fatture, ecc.)
   */
  bizTransactionList: [
    {
      type: String,
      id: String
    }
  ],

  /**
   * Proprietario del dato (utente / azienda che lo genera)
   */
  dataOwner: { type: String, required: true },

  /**
   * Sistema che ha generato l’evento (dashboard, IoT device, ecc.)
   */
  sourceSystem: { type: String, required: true },

  /**
   * Versione dello schema EPCIS utilizzato
   */
  version: { type: String, default: "1.1.0" },

  /**
   * Estensioni opzionali EPCIS
   * Usato per aggiungere campi futuri senza modificare lo schema
   */
  extensions: { type: Object, default: {} }
});

module.exports = mongoose.model("Event", EventSchema);