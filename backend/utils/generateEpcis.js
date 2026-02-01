/**
 * export function generateEPCISEvent({ role, domain, data }) {

  // COSTRUZIONE BASE EPCIS 
  const baseEvent = {};

  baseEvent.domain = domain || "generico";
  baseEvent.role = role;

  baseEvent.eventTime = new Date().toISOString();
  baseEvent.eventTimeZoneOffset = "+01:00";

  baseEvent.readPoint = {
    id: data.readPoint || "urn:epc:id:sgln:000000.0.0"
  };

  baseEvent.bizLocation = {
    id: data.bizLocation || "urn:epc:id:sgln:000000.0.0"
  };

  // Tutti i campi personalizzati della filiera
  baseEvent.extension = data;

  //OBJECT EVENT
  if (data.eventType === "ObjectEvent") {
    const event = {};

    // Copia manuale dei campi di base
    event.domain = baseEvent.domain;
    event.role = baseEvent.role;
    event.eventTime = baseEvent.eventTime;
    event.eventTimeZoneOffset = baseEvent.eventTimeZoneOffset;
    event.readPoint = baseEvent.readPoint;
    event.bizLocation = baseEvent.bizLocation;
    event.extension = baseEvent.extension;

    // Campi specifici dell'ObjectEvent
    event.type = "ObjectEvent";
    event.action = data.action || "OBSERVE";
    event.bizStep = data.bizStep || "commissioning";
    event.disposition = data.disposition || "active";

    event.epcList = data.epcList || [
      `urn:epc:id:sgtin:1234.1.${data.lotto || "LOTTONULL"}`
    ];

    return event;
  }

  //AGGREGATION EVENT
  if (data.eventType === "AggregationEvent") {
    const event = {};

    // Copia manuale base
    event.domain = baseEvent.domain;
    event.role = baseEvent.role;
    event.eventTime = baseEvent.eventTime;
    event.eventTimeZoneOffset = baseEvent.eventTimeZoneOffset;
    event.readPoint = baseEvent.readPoint;
    event.bizLocation = baseEvent.bizLocation;
    event.extension = baseEvent.extension;

    event.type = "AggregationEvent";
    event.action = data.action || "ADD";

    event.parentID =
      data.parentID || `urn:epc:id:sscc:1234.${data.parent || "PARENT"}`;

    event.childEPCs = data.childEPCs || [];

    event.bizStep = data.bizStep || "packing";
    event.disposition = data.disposition || "active";

    return event;
  }

  //TRANSFORMATION EVENT
  if (data.eventType === "TransformationEvent") {
    const event = {};

    event.domain = baseEvent.domain;
    event.role = baseEvent.role;
    event.eventTime = baseEvent.eventTime;
    event.eventTimeZoneOffset = baseEvent.eventTimeZoneOffset;
    event.readPoint = baseEvent.readPoint;
    event.bizLocation = baseEvent.bizLocation;
    event.extension = baseEvent.extension;

    event.type = "TransformationEvent";
    event.bizStep = data.bizStep || "processing";

    event.inputEPCList = data.inputEPCList || [];
    event.outputEPCList = data.outputEPCList || [];

    event.inputQuantityList = data.inputQuantityList || [];
    event.outputQuantityList = data.outputQuantityList || [];

    event.transformationID =
      data.transformationID || "urn:epc:id:gdti:9999.1111";

    return event;
  }

  //TRANSACTION EVENT
  if (data.eventType === "TransactionEvent") {
    const event = {};

    event.domain = baseEvent.domain;
    event.role = baseEvent.role;
    event.eventTime = baseEvent.eventTime;
    event.eventTimeZoneOffset = baseEvent.eventTimeZoneOffset;
    event.readPoint = baseEvent.readPoint;
    event.bizLocation = baseEvent.bizLocation;
    event.extension = baseEvent.extension;

    event.type = "TransactionEvent";
    event.action = data.action || "OBSERVE";

    event.epcList = data.epcList || [];

    event.bizStep = data.bizStep || "shipping";
    event.disposition = data.disposition || "active";

    event.bizTransactionList = data.bizTransactionList || [
      {
        type: "po",
        id: `urn:epc:id:gdti:1234.${data.orderId || "ORD123"}`
      }
    ];

    return event;
  }

  // ASSOCIATION EVENT
  if (data.eventType === "AssociationEvent") {
    const event = {};

    event.domain = baseEvent.domain;
    event.role = baseEvent.role;
    event.eventTime = baseEvent.eventTime;
    event.eventTimeZoneOffset = baseEvent.eventTimeZoneOffset;
    event.readPoint = baseEvent.readPoint;
    event.bizLocation = baseEvent.bizLocation;
    event.extension = baseEvent.extension;

    event.type = "AssociationEvent";
    event.action = data.action || "OBSERVE";

    event.parentID =
      data.parentID || `urn:epc:id:sscc:1234.${data.parent || "PARENT"}`;

    event.childEPCs = data.childEPCs || [];

    event.bizStep = data.bizStep || "commissioning";
    event.disposition = data.disposition || "active";

    return event;
  }

  // QUANTITY EVENT
  if (data.eventType === "QuantityEvent") {
    const event = {};

    event.domain = baseEvent.domain;
    event.role = baseEvent.role;
    event.eventTime = baseEvent.eventTime;
    event.eventTimeZoneOffset = baseEvent.eventTimeZoneOffset;
    event.readPoint = baseEvent.readPoint;
    event.bizLocation = baseEvent.bizLocation;
    event.extension = baseEvent.extension;

    event.type = "QuantityEvent";
    event.bizStep = data.bizStep || "inventory";
    event.disposition = data.disposition || "active";

    event.quantityList = data.quantityList || [
      {
        epcClass:
          data.epcClass || "urn:epc:class:lgtin:4012345.012345.400",
        quantity: data.quantity || 1,
        uom: data.uom || "KGM"
      }
    ];

    return event;
  }
  // EVENTO NON RICONOSCIUTO
  return null;
}
 * 
 */

