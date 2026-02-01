import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import Cookies from "js-cookie";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import "react-toastify/dist/ReactToastify.css";
import "./ObjectEvent.css";
import { API_URL } from "./config";

function AggregationEvent() {

  //  STATE DEI CAMPI DEL FORM
  const [bizStep, setBizStep] = useState("packing"); // tipo di operazione
  const [disposition, setDisposition] = useState(""); // stato dell’oggetto
  const [readPoint, setReadPoint] = useState(""); // punto di lettura RFID
  const [eventTime, setEventTime] = useState(""); // data evento
  const [epcList, setEpcList] = useState(""); // eventuale lista EPC extra
  const [parentID, setParentID] = useState(""); // EPC contenitore
  const [bizLocation, setBizLocation] = useState(""); // posizione logica

  // gestione child EPC inseriti dinamicamente
  const [childEpcDraft, setChildEpcDraft] = useState(""); 
  const [childEpcs, setChildEpcs] = useState([]);

  // NUOVO: Stato per filtri attore
  const [allowedBizSteps, setAllowedBizSteps] = useState(null);
  const [allowedDispositions, setAllowedDispositions] = useState(null);

  //  LETTURA PARAMETRI URL
  const [searchParams] = useSearchParams();
  const domain = searchParams.get("domain"); 

  const navigate = useNavigate();

  //  OPZIONI MENU BizStep
  const bizStepOptions = [
    { value: "receiving", label: "📦 Ricezione Merce" },
    { value: "shipping", label: "🚚 Spedizione" },
    { value: "picking", label: "🛒 Prelievo Magazzino" },
    { value: "packing", label: "📦 Imballaggio" },
    { value: "inspecting", label: "🔍 Controllo Qualità" },
    { value: "sampling", label: "🧪 Prelievo Campione" },
    { value: "commissioning", label: "🏗️ Commissioning" },
    { value: "decommissioning", label: "❌ Dismessa" },
  ];

  // NUOVO: Opzioni disposition
  const dispositionOptions = [
    { value: "active", label: "✅ Attivo" },
    { value: "in_transit", label: "🚚 In Transito" },
    { value: "inactive", label: "❌ Inattivo" },
    { value: "defective", label: "🔴 Difettoso" }
  ];

  //  DATA DI DEFAULT (ORARIO ATTUALE) + CARICO ATTORE
  useEffect(() => {
    setEventTime(new Date().toISOString().slice(0, 16)); // yyyy-MM-ddTHH:mm
    
    // NUOVO: Recupera i permessi per l'attore
    const fetchActorPermissions = async () => {
      try {
        const token = Cookies.get('accessToken');
        const response = await axios.get(
          `${API_URL}/api/auth/getData`,
          {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true
          }
        );
        
        const userActor = response.data.user.actor;
        
        if (userActor === 'cooperativa') {
          // PER COOPERATIVA: AggregationEvent ha solo packing e shipping
          setAllowedBizSteps(['packing', 'shipping']);
          setAllowedDispositions(['active', 'in_transit']);
          setBizStep('packing');
          setDisposition('active');
        } else if (userActor === 'trasportatore') {
          // PER TRASPORTATORE: solo shipping e receiving + in_transit e active
          setAllowedBizSteps(['shipping', 'receiving']);
          setAllowedDispositions(['in_transit', 'active']);
          setBizStep('receiving');
          setDisposition('in_transit');
        } else {
          // FALLBACK: mostra tutte le opzioni
          const allBizSteps = ['receiving', 'shipping', 'picking', 'packing', 'inspecting', 'sampling', 'commissioning', 'decommissioning'];
          const allDispositions = ['active', 'in_transit', 'inactive', 'defective'];
          setAllowedBizSteps(allBizSteps);
          setAllowedDispositions(allDispositions);
        }
      } catch (err) {
        console.error('Errore caricamento permessi attore:', err);
        // Fallback: mostra tutte le opzioni
        const allBizSteps = ['receiving', 'shipping', 'picking', 'packing', 'inspecting', 'sampling', 'commissioning', 'decommissioning'];
        const allDispositions = ['active', 'in_transit', 'inactive', 'defective'];
        setAllowedBizSteps(allBizSteps);
        setAllowedDispositions(allDispositions);
      }
    };
    
    fetchActorPermissions();
  }, []);

  // Utility che divide una stringa in array
  const toArray = (value) =>
    typeof value === "string" && value.trim() !== ""
      ? value.split(",").map((s) => s.trim())
      : [];


  //  INVIO FORM
  const handleSubmit = (e) => {
    e.preventDefault();

    axios.post(
      `${API_URL}/api/epcis/insertAggregationEvent`,
      {
        type: "AggregationEvent",
        bizStep,
        disposition,
        readPoint,
        bizLocation,
        eventTime,
        parentID,
        childEPCs: childEpcs, // lista EPC figli
        epcList: toArray(epcList), // eventuali EPC extra
        domain
      },
      { withCredentials: true }
    )
      .then(() => {
        toast.success("AggregationEvent creato con successo!");
        // ritorna alla dashboard del dominio corretto
        setTimeout(
          () => navigate(`/dashboard?domain=${domain || "ortofrutta"}`),
          3000
        );
      })
      .catch((err) => {
        toast.error(
          "Errore creazione evento: " +
            (err.response?.data?.message || err.message)
        );
      });
  };

  //  AGGIUNTA EPC FIGLIO
  const handleAddChildEpc = () => {
    const raw = childEpcDraft.trim();
    if (!raw) return;

    // supporto lista separata da virgole
    const parts = raw
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    if (parts.length === 0) return;

    setChildEpcs((prev) => [...prev, ...parts]);
    setChildEpcDraft("");
  };


  //  RIMOZIONE EPC FIGLIO
  const handleRemoveChildEpc = (index) => {
    setChildEpcs((prev) => prev.filter((_, i) => i !== index));
  };

  //  RENDER COMPONENTE
  return (
    <div className="object-event-page py-5">
      <div className="container">
        <div className="card epcis-form-card p-4 p-md-5">
          
          {/* HEADER DELLA CARD */}
          <div className="d-flex align-items-center gap-3 mb-3">
            <div className="oe-icon-circle">📦</div>
            <div>
              <h1 className="oe-title mb-1">Nuovo AggregationEvent</h1>
              <p className="oe-subtitle mb-0">
                Compila i campi per creare un nuovo evento di aggregazione EPCIS.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>

            {/* LOADING STATE */}
            {allowedBizSteps === null && (
              <div className="alert alert-info mb-3">
                📋 Caricamento configurazione attore...
              </div>
            )}

            {/* BIZSTEP + DISPOSITION */}
            {allowedBizSteps !== null && (
            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label epcis-form-label">BizStep</label>
                <select
                  className="form-select epcis-form-control-select"
                  value={bizStep}
                  onChange={(e) => setBizStep(e.target.value)}
                  required
                >
                  {bizStepOptions
                    .filter(opt => allowedBizSteps.includes(opt.value))
                    .map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))
                  }
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label epcis-form-label">Disposition</label>
                <select
                  className="form-select epcis-form-control-select"
                  value={disposition}
                  onChange={(e) => setDisposition(e.target.value)}
                >
                  <option value="">-- Seleziona --</option>
                  {dispositionOptions
                    .filter(opt => allowedDispositions.includes(opt.value))
                    .map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))
                  }
                </select>
              </div>
            </div>
            )}

            {/* READPOINT / BIZLOCATION */}
            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label epcis-form-label">ReadPoint</label>
                <input
                  type="text"
                  className="form-control epcis-form-control-input"
                  placeholder="urn:epc:id:sgln:..."
                  value={readPoint}
                  onChange={(e) => setReadPoint(e.target.value)}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label epcis-form-label">BizLocation</label>
                <input
                  type="text"
                  className="form-control epcis-form-control-input"
                  placeholder="urn:epc:id:sgln:..."
                  value={bizLocation}
                  onChange={(e) => setBizLocation(e.target.value)}
                />
              </div>
            </div>

            {/* PARENT ID */}
            <div className="mb-3">
              <label className="form-label epcis-form-label">
                Parent ID <span className="text-primary">*</span>
              </label>
              <input
                type="text"
                className="form-control epcis-form-control-input"
                placeholder="EPC del contenitore"
                value={parentID}
                onChange={(e) => setParentID(e.target.value)}
                required
              />
              <div className="form-text">
                L’EPC che rappresenta il contenitore dell’aggregazione.
              </div>
            </div>

            {/* CHILD EPC LIST */}
            <div className="mb-3">
              <label className="form-label epcis-form-label">Child EPCs</label>

              <div className="input-group">
                <input
                  type="text"
                  className="form-control epcis-form-control-input"
                  placeholder="Inserisci EPC (anche multipli)"
                  value={childEpcDraft}
                  onChange={(e) => setChildEpcDraft(e.target.value)}
                />
                <button type="button" className="btn btn-primary" onClick={handleAddChildEpc}>
                  Aggiungi
                </button>
              </div>

              <div className="form-text">
                Supporta anche inserimento multiplo separato da virgole.
              </div>

              {/* Badge con EPC inseriti */}
              {childEpcs.length > 0 && (
                <div className="mt-2 d-flex flex-wrap gap-2">
                  {childEpcs.map((epc, idx) => (
                    <span key={idx} className="badge rounded-pill text-bg-light d-inline-flex gap-2">
                      <span>{epc}</span>
                      <button
                        type="button"
                        className="btn-close btn-close-sm"
                        onClick={() => handleRemoveChildEpc(idx)}
                      />
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* EPC LIST OPZIONALE */}
            <div className="mb-4">
              <label className="form-label epcis-form-label">EPC List (opzionale)</label>
              <input
                type="text"
                className="form-control epcis-form-control-input"
                placeholder="EPC aggiuntivi separati da virgola"
                value={epcList}
                onChange={(e) => setEpcList(e.target.value)}
              />
            </div>

            {/* BOTTONI FOOTER */}
            <div className="d-flex justify-content-between align-items-center">
              <Link to="/dashboard" className="oe-btn-secondary text-decoration-none">
                Annulla
              </Link>
              <button type="submit" className="oe-btn-primary">
                Salva AggregationEvent
              </button>
            </div>
          </form>

          <ToastContainer position="top-center" autoClose={5000} />
        </div>
      </div>
    </div>
  );
}

export default AggregationEvent;