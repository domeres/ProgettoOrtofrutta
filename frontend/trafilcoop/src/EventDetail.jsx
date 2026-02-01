import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import "./EventDetail.css";
import { API_URL } from "./config";

const API_BASE = "http://localhost:3001/api/epcis";

function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [searchParams] = useSearchParams();
  const domain = searchParams.get("domain") || "ortofrutta";

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  // 🔥 STATO ROLE — UTENTE LOGGATO
  const [role, setRole] = useState("basic");
  const [currentUserName, setCurrentUserName] = useState(null);

  const [editingSectionKey, setEditingSectionKey] = useState(null);
  const [epcDrafts, setEpcDrafts] = useState({
    epcList: [],
    inputEPCList: [],
    outputEPCList: [],
    childEPCs: [],
  });
  const [newEpcValue, setNewEpcValue] = useState("");

  // FETCH USER ROLE
  useEffect(() => {
    const token = document.cookie
      .split("; ")
      .find((r) => r.startsWith("accessToken="))
      ?.split("=")[1];

    if (token) {
      axios
        .get(`${API_URL}/api/auth/getData`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          setRole(res.data.user.role);
          setCurrentUserName(res.data.user.name);
        });
    }
  }, []);

  // FETCH EVENT
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await axios.get(`${API_BASE}/event/${id}`, {
          withCredentials: true,
        });
        setEvent(res.data.event);
      } catch (err) {
        console.error("Errore caricamento evento:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  useEffect(() => {
    if (event) {
      setEpcDrafts({
        epcList: event.epcList || [],
        inputEPCList: event.inputEPCList || [],
        outputEPCList: event.outputEPCList || [],
        childEPCs: event.childEPCs || [],
      });
    }
  }, [event]);

  const goBack = () => navigate(`/dashboard?domain=${domain}`);

  // 🔐 CONTROLLA SE UTENTE PUÒ MODIFICARE L'EVENTO
  const canEditEvent = () => {
    if (role === "admin") return true; // Admin può sempre modificare
    if (role === "operator" && event && event.actor === currentUserName) return true; // Operator solo proprio evento
    return false; // Basic user o operator di altro evento: NO
  };

  if (loading) {
    return (
      <div className="container mt-4">
        <h4>Caricamento...</h4>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="container mt-4">
        <h4>Evento non trovato.</h4>
        <button className="btn btn-primary mt-3" onClick={goBack}>
          ← Torna alla Dashboard
        </button>
      </div>
    );
  }

  // LISTE EPC
  const epcSections = [
    { key: "epcList", label: "EPC List", values: event.epcList || [] },
    { key: "inputEPCList", label: "Input EPC List", values: event.inputEPCList || [] },
    { key: "outputEPCList", label: "Output EPC List", values: event.outputEPCList || [] },
    { key: "childEPCs", label: "Child EPCs", values: event.childEPCs || [] },
  ];

  const hasAnyEPC = epcSections.some((s) => s.values.length > 0);

  const currentSection =
    editingSectionKey && epcSections.find((s) => s.key === editingSectionKey);

  const currentDraftList = currentSection
    ? epcDrafts[editingSectionKey] || []
    : [];

  // HANDLERS EPC
  const handleChangeDraftEpc = (index, value) => {
    if (!editingSectionKey) return;

    setEpcDrafts((prev) => {
      const updated = { ...prev };
      const arr = [...updated[editingSectionKey]];
      arr[index] = value;
      updated[editingSectionKey] = arr;
      return updated;
    });
  };

  const handleRemoveDraftEpc = (index) => {
    if (!editingSectionKey) return;

    setEpcDrafts((prev) => {
      const updated = { ...prev };
      const arr = [...updated[editingSectionKey]];
      arr.splice(index, 1);
      updated[editingSectionKey] = arr;
      return updated;
    });
  };

  const handleAddDraftEpc = () => {
    if (!editingSectionKey) return;
    const trimmed = newEpcValue.trim();
    if (!trimmed) return;

    setEpcDrafts((prev) => {
      const updated = { ...prev };
      updated[editingSectionKey] = [...updated[editingSectionKey], trimmed];
      return updated;
    });

    setNewEpcValue("");
  };

  const handleSaveEpcChanges = async () => {
    if (!editingSectionKey) return;

    try {
      await axios.put(
        `${API_BASE}/event/${id}/epc`,
        { [editingSectionKey]: epcDrafts[editingSectionKey] },
        { withCredentials: true }
      );

      setEvent({
        ...event,
        [editingSectionKey]: epcDrafts[editingSectionKey],
      });

      setEditingSectionKey(null);
    } catch (error) {
      console.error("Errore salvataggio EPC:", error);
    }
  };

  return (
    <div className="container mt-4 event-detail-page">

      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-start mb-4">
        <button className="back-button" onClick={goBack}>
          <span className="back-icon">←</span>
          <span>Dashboard</span>
        </button>

        <div className="flex-grow-1 px-3">
          <h1 className="event-title mb-1">Dettagli Evento</h1>
          <p className="event-subtitle mb-0">ID: {event._id}</p>
        </div>

        <span className={`event-type-chip event-type-chip-${event.type}`}>
          {event.type}
        </span>
      </div>

      {/* INFO + COUNTERS */}
      <div className="row">
        
        {/* INFO BASE */}
        <div className="col-lg-7 mb-4">
          <div className="card event-card h-100">
            <div className="card-header d-flex align-items-center">
              📄 <span className="fw-semibold ms-2">Informazioni Base</span>
            </div>

            <div className="card-body p-0">
              <table className="table mb-0 event-info-table">
                <tbody>
                  <tr><td>Tipo Evento</td><td className="text-end">{event.type}</td></tr>
                  <tr><td>Domain</td><td className="text-end">{event.domain}</td></tr>
                  <tr><td>BizStep</td><td className="text-end">{event.bizStep}</td></tr>
                  <tr><td>Disposition</td><td className="text-end">{event.disposition}</td></tr>
                  <tr><td>Event Time</td><td className="text-end">{new Date(event.eventTime).toLocaleString()}</td></tr>
                  <tr><td>ReadPoint</td><td className="text-end">{event.readPoint?.id}</td></tr>
                  <tr><td>BizLocation</td><td className="text-end">{event.bizLocation?.id}</td></tr>
                  <tr><td>Actor</td><td className="text-end">{event.actor}</td></tr>
                  <tr><td>Data Owner</td><td className="text-end">{event.dataOwner}</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* COUNTERS */}
        <div className="col-lg-5 mb-4">
          <div className="card event-card mb-4">
            <div className="card-header d-flex align-items-center">
              📦 <span className="fw-semibold ms-2">EPC & Quantità</span>
            </div>

            <div className="card-body">
              <div className="epc-row"><span>EPC List</span><span className="epc-chip epc-chip-green">{event.epcList?.length || 0}</span></div>
              <div className="epc-row"><span>Input EPC List</span><span className="epc-chip epc-chip-blue">{event.inputEPCList?.length || 0}</span></div>
              <div className="epc-row"><span>Output EPC List</span><span className="epc-chip epc-chip-yellow">{event.outputEPCList?.length || 0}</span></div>
              <div className="epc-row"><span>Child EPCs</span><span className="epc-chip epc-chip-purple">{event.childEPCs?.length || 0}</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* LISTA EPC */}
      <div className="card event-card mt-4">
        <div className="card-header d-flex align-items-center">
          📋 <span className="fw-semibold ms-2">Lista Completa EPC</span>
        </div>

        <div className="card-body p-0">
          <table className="table mb-0 event-info-table">
            <thead style={{ background: "#eee" }}>
              <tr>
                <th
                  style={{
                    paddingLeft: "20px",
                    color: "#6c757d",
                    fontWeight: 600
                  }}
                >
                  Categoria
                </th>

                <th
                  style={{
                    textAlign: "right",
                    paddingRight: "20px",
                    color: "black",
                    fontWeight: 600
                  }}
                >
                  EPC
                </th>
              </tr>
            </thead>

            <tbody>
              {hasAnyEPC ? (
                epcSections.map((section) =>
                  section.values.map((epc, index) => (
                    <tr key={`${section.key}-${index}`}>

                      {/* Categoria */}
                      {index === 0 && (
                        <td
                          rowSpan={section.values.length}
                          style={{ 
                            paddingLeft: "20px", 
                            fontWeight: 600,
                            color: "#6c757d" 
                          }}
                        >
                          <div className="d-flex align-items-center justify-content-between">
                            <span>{section.label}</span>

                            {canEditEvent() && (
                              <button
                                className="btn btn-sm btn-outline-secondary ms-2"
                                onClick={() => {
                                  setEditingSectionKey(section.key);
                                  setNewEpcValue("");
                                }}
                              >
                                Gestisci
                              </button>
                            )}
                          </div>
                        </td>
                      )}

                      {/* EPC */}
                      <td style={{ 
                        textAlign: "right", 
                        paddingRight: "20px",
                        color: "black" 
                      }}>
                        {epc}
                      </td>
                    </tr>
                  ))
                )
              ) : (
                <tr>
                  <td colSpan="2" className="text-center py-3 text-muted">
                    Nessun EPC disponibile
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* EDIT PANEL — SOLO ADMIN O PROPRIETARIO */}
      {editingSectionKey && currentSection && canEditEvent() && (
        <div className="card event-card mt-3">
          <div className="card-header d-flex justify-content-between">
            ✏️ <span className="fw-semibold">Modifica {currentSection.label}</span>
            <button className="btn btn-sm btn-outline-secondary" onClick={() => setEditingSectionKey(null)}>
              Chiudi
            </button>
          </div>

          <div className="card-body">
            {currentDraftList.map((value, index) => (
              <div className="d-flex mb-2" key={index}>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  value={value}
                  onChange={(e) => handleChangeDraftEpc(index, e.target.value)}
                />
                <button
                  className="btn btn-sm btn-outline-danger ms-2"
                  onClick={() => handleRemoveDraftEpc(index)}
                >
                  ✕
                </button>
              </div>
            ))}

            {/* AGGIUNGI EPC */}
            <div className="d-flex gap-2 mt-3">
              <input
                type="text"
                className="form-control form-control-sm epc-input-pill"
                placeholder="Nuovo EPC..."
                value={newEpcValue}
                onChange={(e) => setNewEpcValue(e.target.value)}
              />
              <button className="btn btn-sm epc-add-btn" onClick={handleAddDraftEpc}>
                + Aggiungi EPC
              </button>
            </div>

            {/* AZIONI */}
            <div className="d-flex justify-content-end gap-2 mt-3">
              <button className="btn btn-sm epc-secondary-btn" onClick={() => setEditingSectionKey(null)}>
                Annulla
              </button>
              <button className="btn btn-sm epc-primary-btn" onClick={handleSaveEpcChanges}>
                Salva modifiche
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default EventDetail;