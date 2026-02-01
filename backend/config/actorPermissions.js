/**
 * ACTOR PERMISSIONS CONFIG
 * Configurazione: quali eventi e parametri ogni attore può creare
 * 
 * Struttura:
 * - allowedEventTypes: tipi di evento che l'attore può creare
 * - eventTypes: configurazione specifica PER OGNI event type
 *   - allowedBizSteps: bizStep permessi per questo event type
 *   - allowedDispositions: disposition permesse per questo event type
 */

const actorPermissions = {
  
  // ============== PRODUTTORE ==============
  produttore: {
    allowedEventTypes: ["ObjectEvent"],
    eventTypes: {
      ObjectEvent: {
        allowedBizSteps: ["receiving", "sampling", "inspecting"],
        allowedDispositions: ["active", "defective"]
      }
    }
  },

  // ============== COOPERATIVA ==============
  cooperativa: {
    allowedEventTypes: ["ObjectEvent", "AggregationEvent", "TransformationEvent"],
    eventTypes: {
      ObjectEvent: {
        // ObjectEvent: tutti i bizStep e disposition
        allowedBizSteps: ["receiving", "shipping", "picking", "packing", "inspecting", "sampling", "commissioning", "decommissioning"],
        allowedDispositions: ["active", "in_transit", "inactive", "defective"]
      },
      AggregationEvent: {
        // AggregationEvent: solo imballaggio (packing) e spedizione (shipping)
        allowedBizSteps: ["packing", "shipping"],
        allowedDispositions: ["active", "in_transit"]
      },
      TransformationEvent: {
        // TransformationEvent: commissioning e imballaggio (packing)
        allowedBizSteps: ["commissioning", "packing"],
        allowedDispositions: ["active", "defective"]
      }
    }
  },

  // ============== TRASPORTATORE ==============
  trasportatore: {
    allowedEventTypes: ["ObjectEvent", "AggregationEvent"],
    eventTypes: {
      ObjectEvent: {
        // ObjectEvent: solo shipping e receiving
        allowedBizSteps: ["shipping", "receiving"],
        allowedDispositions: ["in_transit", "active"]
      },
      AggregationEvent: {
        // AggregationEvent: solo shipping e receiving
        allowedBizSteps: ["shipping", "receiving"],
        allowedDispositions: ["in_transit", "active"]
      }
    }
  },

  // ============== GDO (CLIENTE) ==============
  gdo: {
    allowedEventTypes: ["ObjectEvent"],
    eventTypes: {
      ObjectEvent: {
        // ObjectEvent: receiving, inspecting (controllo qualità), sampling
        allowedBizSteps: ["receiving", "inspecting", "sampling"],
        allowedDispositions: ["active", "defective"]
      }
    }
  }

};

module.exports = actorPermissions;
