const EpcisEvent = require('../models/EpcisEvent'); 
// Import del modello MongoDB che rappresenta un evento EPCIS


//INSERT OBJECT EVENT
exports.insertObjectEvent = async (req, res) => {
  try {
    // Dati estratti dal body della richiesta
    const { bizStep, disposition, readPoint, epcList = [], domain } = req.body;

    // Nome dell'utente che effettua la chiamata (recuperato dal middleware di verifica token)
    const userName = req.name || "unknown-user";

    // Struttura dati dell'evento da salvare
    const eventData = {
      type: "ObjectEvent",               // Tipo di evento EPCIS
      domain,                            // Dominio: ortofrutticolo
      actor: userName,                   // Attore che genera l’evento
      dataOwner: userName,               // Proprietario dei dati
      eventTime: new Date(),             // Timestamp dell’evento
      eventTimeZoneOffset: "+01:00",     // Offset orario (Italia)
      bizStep,                           // Passo di business (shipping, packing…)
      disposition: disposition || "active", // Stato del prodotto
      readPoint: { id: readPoint },      // Punto di lettura EPC
      bizLocation: { id: readPoint },    // Posizione logica
      epcList,                           // Lista EPC osservati
      sourceSystem: "frontend-dashboard", // Sistema che ha generato l’evento
      version: "1.1.0",                  // Versione formato evento
    };

    // Salvataggio su MongoDB
    const saved = await EpcisEvent.create(eventData);

    // Risposta al client
    return res.status(201).json({ 
      success: true,
      message: "ObjectEvent creato correttamente",
      eventId: saved._id
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Errore durante il salvataggio dell'evento"
    });
  }
};


//INSERT TRANSFORMATION EVENT
exports.insertTransformationEvent = async (req, res) => {
  try {
    // Estrazione dati dalla richiesta
    const {
      bizStep, disposition, readPoint, bizLocation,
      inputEPCList = [], outputEPCList = [],
      inputQuantityList = [], outputQuantityList = [],
      domain
    } = req.body;

    const userName = req.name || "unknown-user";

    // Struttura evento TransformationEvent
    const eventData = {
      type: "TransformationEvent",
      domain,
      actor: userName,
      dataOwner: userName,
      eventTime: new Date(),
      eventTimeZoneOffset: "+01:00",
      bizStep,
      disposition: disposition || "active",
      readPoint: { id: readPoint },
      bizLocation: { id: bizLocation || readPoint },
      inputEPCList,          // EPC consumati o trasformati
      outputEPCList,         // EPC generati dal processo
      inputQuantityList,     // Quantità in ingresso
      outputQuantityList,    // Quantità in uscita
      sourceSystem: "frontend-dashboard",
      version: "1.1.0",
    };

    // Salvataggio su database
    const saved = await EpcisEvent.create(eventData);

    return res.status(201).json({
      success: true,
      message: "TransformationEvent creato correttamente",
      eventId: saved._id
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Errore durante il salvataggio dell'evento"
    });
  }
};


// INSERT AGGREGATION EVENT
exports.insertAggregationEvent = async (req, res) => {
  try {
    console.log("BODY AGGREGATION:", req.body);

    // Estrazione dati richiesta
    const {
      bizStep,
      disposition,
      readPoint,
      bizLocation,
      parentID,         // EPC del contenitore
      childEPCs = [],   // EPC dei prodotti figli
      epcList = [],     // EPC opzionali
      domain
    } = req.body;

    const userName = req.name || "unknown-user";

    // Creazione evento
    const eventData = {
      type: "AggregationEvent",
      domain,
      actor: userName,
      dataOwner: userName,
      eventTime: new Date(),
      eventTimeZoneOffset: "+01:00",
      bizStep,
      disposition: disposition || "active",
      readPoint: { id: readPoint },
      bizLocation: { id: bizLocation || readPoint },
      parentID,                       // EPC contenitore (pallet, collo…)
      childEPCs: Array.isArray(childEPCs) ? childEPCs : [],
      epcList: Array.isArray(epcList) ? epcList : [],
      sourceSystem: "frontend-dashboard",
      version: "1.1.0"
    };

    const saved = await EpcisEvent.create(eventData);

    return res.status(201).json({
      success: true,
      message: "AggregationEvent creato correttamente",
      eventId: saved._id
    });

  } catch (err) {
    console.error("ERRORE AGGREGATION:", err);
    return res.status(500).json({
      success: false,
      message: "Errore durante il salvataggio dell'evento"
    });
  }
};


//  GET ALL EVENTS

exports.getEvents = async (req, res) => {
  try {
    // Recupero eventi ordinati dal più recente
    const events = await EpcisEvent.find({}).sort({ eventTime: -1 });

    return res.json({
      success: true,
      events,
      count: events.length
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Errore nel recupero degli eventi"
    });
  }
};


//GET EVENT BY ID
exports.getEventById = async (req, res) => {
  try {
    const id = req.params.id;

    // Ricerca evento specifico
    const event = await EpcisEvent.findById(id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Evento non trovato"
      });
    }

    return res.json({ success: true, event });

  } catch (err) {
    console.error("Errore getEventById:", err);
    return res.status(500).json({
      success: false,
      message: "Errore durante il recupero dell'evento",
      error: err.message
    });
  }
};


// DELETE EVENT

exports.deleteEvent = async (req, res) => {
  try {
    const id = req.params.id;

    // Eliminazione da MongoDB
    const deleted = await EpcisEvent.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Evento non trovato"
      });
    }

    return res.json({
      success: true,
      message: "Evento eliminato correttamente",
      id
    });

  } catch (err) {
    console.error("Errore deleteEvent:", err);
    return res.status(500).json({
      success: false,
      message: "Errore durante l'eliminazione dell'evento",
      error: err.message
    });
  }
};


//UPDATE EPC LISTS OF EVENT

exports.updateEventEPC = async (req, res) => {
  try {
    const eventId = req.params.id;

    // Liste EPC ammesse all'aggiornamento
    const allowedFields = [
      "epcList",
      "inputEPCList",
      "outputEPCList",
      "childEPCs"
    ];

    const updateData = {};

    // Validazione campi presenti nella richiesta
    for (let field of allowedFields) {
      if (field in req.body) {
        if (!Array.isArray(req.body[field])) {
          return res.status(400).json({
            success: false,
            message: `Il campo ${field} deve essere un array`
          });
        }
        updateData[field] = req.body[field];
      }
    }

    // Nessun campo valido inviato
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Nessuna lista EPC valida inviata"
      });
    }

    // Aggiornamento effettivo nel DB
    const updated = await EpcisEvent.findByIdAndUpdate(
      eventId,
      { $set: updateData },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Evento non trovato"
      });
    }

    return res.json({
      success: true,
      message: "Liste EPC aggiornate correttamente",
      event: updated
    });

  } catch (err) {
    console.error("Errore updateEventEPC:", err);
    return res.status(500).json({
      success: false,
      message: "Errore durante aggiornamento EPC"
    });
  }
};


// EXPORT EVENTS AS JSON
exports.exportEventsJSON = async (req, res) => {
  try {
    // Verifica che l'utente sia admin
    if (req.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: "Solo gli admin possono esportare il database"
      });
    }

    // Recupera tutti gli eventi dal database
    const events = await EpcisEvent.find({}).sort({ eventTime: -1 });

    // Prepara il JSON con metadata
    const exportData = {
      exportDate: new Date().toISOString(),
      exportedBy: req.name || "unknown-user",
      totalEvents: events.length,
      events: events
    };

    // Imposta gli header per il download
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="epcis-events-${new Date().getTime()}.json"`);

    // Ritorna il JSON
    return res.status(200).json(exportData);

  } catch (err) {
    console.error("Errore exportEventsJSON:", err);
    return res.status(500).json({
      success: false,
      message: "Errore durante l'esportazione"
    });
  }
};