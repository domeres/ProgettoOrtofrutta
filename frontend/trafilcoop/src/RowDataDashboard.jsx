import React from "react";
import { Link } from "react-router-dom";
import "./RowDataDashboard.css";

function RowDataDashboard({ event, role, currentUserName, epcGroupId, onAskDelete }) {
  const rowClass = epcGroupId ? `epc-group epc-group-${epcGroupId}` : "";
  const epcCellClass = epcGroupId ? `epc-cell epc-cell-${epcGroupId}` : "epc-cell";

  const typeClass =
    event.type === "TransformationEvent"
      ? "epcis-type-chip epcis-type-chip-transformation"
      : event.type === "AggregationEvent"
      ? "epcis-type-chip epcis-type-chip-aggregation"
      : "epcis-type-chip epcis-type-chip-object";

  const getLabeledEpcs = (event) => {
    if (!event) return [];

    const labeled = [];

    if (event.type === "ObjectEvent" && Array.isArray(event.epcList)) {
      labeled.push(...event.epcList.map((e) => `[OBJ] ${e}`));
    }

    if (event.type === "AggregationEvent") {
      if (event.parentID) labeled.push(`[PARENT] ${event.parentID}`);
      if (Array.isArray(event.childEPCs)) {
        labeled.push(...event.childEPCs.map((e) => `[CHILD] ${e}`));
      }
    }

    if (event.type === "TransformationEvent") {
      if (Array.isArray(event.inputEPCList)) {
        labeled.push(...event.inputEPCList.map((e) => `[IN] ${e}`));
      }
      if (Array.isArray(event.outputEPCList)) {
        labeled.push(...event.outputEPCList.map((e) => `[OUT] ${e}`));
      }
    }

    return labeled;
  };

  const epcs = getLabeledEpcs(event);

  return (
    <tr className={rowClass}>
      <td><span className={typeClass}>{event.type}</span></td>
      <td>{event.bizStep}</td>
      <td>{event.disposition}</td>
      <td>{event.readPoint?.id}</td>
      <td>{event.bizLocation?.id}</td>
      <td>{event.dataOwner}</td>
      <td>{new Date(event.eventTime).toLocaleString()}</td>

      <td className={`${epcCellClass} epc-list-cell`}>
        {epcs.length > 0 ? (
          <div className="epc-list">
            {epcs.map((epc, index) => (
              <div key={index} className="epc-item">{epc}</div>
            ))}
          </div>
        ) : "-"}
      </td>

      <td className="text-center">
        <Link
          to={`/event/${event._id}?domain=${event.domain ?? "ortofrutta"}`}
          className="btn btn-sm btn-outline-primary rounded-pill px-3"
        >
          Dettagli
        </Link>
      </td>

      {/* ❌ ACCESSO LIMITATO AL DELETE */}
      {/* Mostra delete solo se: admin oppure operator proprietario dell'evento */}
      {(role === "admin" || (role === "operator" && event.actor === currentUserName)) && (
        <td className="text-center">
          <button
            type="button"
            className="delete-btn"
            onClick={() => onAskDelete(event)}
          >
            🗑️
          </button>
        </td>
      )}
    </tr>
  );
}

export default RowDataDashboard;