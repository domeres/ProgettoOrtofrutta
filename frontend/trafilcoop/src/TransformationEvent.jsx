// Import librerie principali di React e Bootstrap
import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

// Gestione cookie lato client
import Cookies from "js-cookie";

// HTTP client
import axios from "axios";

// Notifiche toast
import { toast, ToastContainer } from "react-toastify";

// Router React
import { Link, useNavigate, useSearchParams } from "react-router-dom";

// Stile personalizzato
import "react-toastify/dist/ReactToastify.css";
import "./ObjectEvent.css";

import { API_URL } from "./config";

function TransformationEvent() {

  // Stati principali dell'evento
  const [bizStep, setBizStep] = useState("commissioning");
  const [disposition, setDisposition] = useState("active");
  const [readPoint, setReadPoint] = useState("");
  const [bizLocation, setBizLocation] = useState("");
  const [eventTime, setEventTime] = useState("");

  // Liste quantità
  const [inputQuantityList, setInputQuantityList] = useState("");
  const [outputQuantityList, setOutputQuantityList] = useState("");

  // Draft per aggiungere EPC uno alla volta
  const [inputEpcDraft, setInputEpcDraft] = useState("");
  const [outputEpcDraft, setOutputEpcDraft] = useState("");

  // Liste finali EPC input/output
  const [inputEpcs, setInputEpcs] = useState([]);
  const [outputEpcs, setOutputEpcs] = useState([]);

  // NUOVO: Stato per filtri attore
  const [allowedBizSteps, setAllowedBizSteps] = useState(null);
  const [allowedDispositions, setAllowedDispositions] = useState(null);

  // Recupero del dominio dalla query string (?domain=xxx)
  const [searchParams] = useSearchParams();
  const domain = searchParams.get("domain");

  // Opzioni possibili EPCIS per bizStep / disposition
  const bizStepOptions = [
    { value: "commissioning", label: "🏗️ Commissioning" },
    { value: "packing", label: "📦 Imballaggio" },
    { value: "shipping", label: "🚚 Spedizione" },
    { value: "receiving", label: "📥 Ricezione" },
    { value: "inspecting", label: "🔍 Controllo Qualità" },
    { value: "sampling", label: "🧪 Prelievo Campione" },
  ];

  const dispositionOptions = [
    { value: "active", label: "✅ Attivo" },
    { value: "in_transit", label: "🚚 In Transito" },
    { value: "inactive", label: "❌ Inattivo" },
    { value: "defective", label: "🔴 Difettoso" },
  ];

  // Hook navigazione
  const navigate = useNavigate();

  // Imposta data/ora iniziali al caricamento del componente
  useEffect(() => {
    setEventTime(new Date().toISOString().slice(0, 16));
    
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
          // PER COOPERATIVA: TransformationEvent ha commissioning e packing
          setAllowedBizSteps(['commissioning', 'packing']);
          setAllowedDispositions(['active', 'defective']);
          setBizStep('commissioning');
          setDisposition('active');
        } else {
          // FALLBACK: mostra tutte le opzioni
          const allBizSteps = ['commissioning', 'packing', 'shipping', 'receiving', 'inspecting', 'sampling'];
          const allDispositions = ['active', 'in_transit', 'inactive', 'defective'];
          setAllowedBizSteps(allBizSteps);
          setAllowedDispositions(allDispositions);
        }
      } catch (err) {
        console.error('Errore caricamento permessi attore:', err);
        // Fallback: mostra tutte le opzioni
        const allBizSteps = ['commissioning', 'packing', 'shipping', 'receiving', 'inspecting', 'sampling'];
        const allDispositions = ['active', 'in_transit', 'inactive', 'defective'];
        setAllowedBizSteps(allBizSteps);
        setAllowedDispositions(allDispositions);
      }
    };
    
    fetchActorPermissions();
  }, []);

  // --- Funzioni per la gestione degli EPC INPUT ---
  const handleAddInputEpc = () => {
    const raw = inputEpcDraft.trim();
    if (!raw) return;

    // Separazione per virgola e aggiunta all'array
    const parts = raw.split(",").map((s) => s.trim()).filter(Boolean);
    setInputEpcs((prev) => [...prev, ...parts]);
    setInputEpcDraft("");
  };

  const handleRemoveInputEpc = (index) => {
    setInputEpcs((prev) => prev.filter((_, i) => i !== index));
  };

  // --- Funzioni per la gestione degli EPC OUTPUT ---
  const handleAddOutputEpc = () => {
    const raw = outputEpcDraft.trim();
    if (!raw) return;

    const parts = raw.split(",").map((s) => s.trim()).filter(Boolean);
    setOutputEpcs((prev) => [...prev, ...parts]);
    setOutputEpcDraft("");
  };

  const handleRemoveOutputEpc = (index) => {
    setOutputEpcs((prev) => prev.filter((_, i) => i !== index));
  };

  // SUBMIT FORM
  const handleSubmit = (e) => {
    e.preventDefault();

    // Converte stringhe in array EPC
    const toArray = (value) =>
      typeof value === "string" && value.trim() !== ""
        ? value.split(",").map((s) => s.trim())
        : [];

    // Converte stringhe tipo "epcClass,qty,uom;..."
    const parseQuantityList = (value) =>
      typeof value === "string" && value.trim() !== ""
        ? value.split(";").map((item) => {
            const [epcClass, quantity, uom] = item.split(",").map((s) => s.trim());
            return { epcClass, quantity: Number(quantity), uom };
          })
        : [];

    // Chiamata API al backend EPCIS
    axios
      .post(
        `${API_URL}/api/epcis/insertTransformationEvent`,
        {
          type: "TransformationEvent",
          bizStep,
          disposition,
          readPoint,
          bizLocation,
          eventTime,
          inputEPCList: inputEpcs,
          outputEPCList: outputEpcs,
          inputQuantityList: parseQuantityList(inputQuantityList),
          outputQuantityList: parseQuantityList(outputQuantityList),
          domain,
        },
        { withCredentials: true }
      )
      .then(() => {
        toast.success("TransformationEvent creato con successo!");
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

  // UI DEL FORM
  return (
    <div className="object-event-page py-5">
      <div className="container">
        <div className="card epcis-form-card p-4 p-md-5">

          {/* Header grafico della card */}
          <div className="d-flex align-items-center gap-3 mb-3">
            <div className="oe-icon-circle">🔄</div>
            <div>
              <h1 className="oe-title mb-1">Nuovo TransformationEvent</h1>
              <p className="oe-subtitle mb-0">
                Compila i campi per creare un nuovo evento di trasformazione EPCIS.
              </p>
            </div>
          </div>

          {/* FORM PRINCIPALE */}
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
              {/* BizStep */}
              <div className="col-md-6">
                <label className="form-label epcis-form-label">
                  BizStep *
                </label>
                <select
                  className="form-select epcis-form-control-select"
                  value={bizStep}
                  onChange={(e) => setBizStep(e.target.value)}
                  required
                >
                  {bizStepOptions
                    .filter(opt => allowedBizSteps.includes(opt.value))
                    .map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))
                  }
                </select>
              </div>

              {/* Disposition */}
              <div className="col-md-6">
                <label className="form-label epcis-form-label">Disposition</label>
                <select
                  className="form-select epcis-form-control-select"
                  value={disposition}
                  onChange={(e) => setDisposition(e.target.value)}
                >
                  {dispositionOptions
                    .filter(opt => allowedDispositions.includes(opt.value))
                    .map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))
                  }
                </select>
              </div>
            </div>
            )}

            {/* READPOINT + BIZLOCATION */}
            {allowedBizSteps !== null && (
            <div className="row g-3 mb-3">

              <div className="col-md-6">
                <label className="form-label epcis-form-label">
                  ReadPoint *
                </label>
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
                <label className="form-label epcis-form-label">
                  BizLocation *
                </label>
                <input
                  type="text"
                  className="form-control epcis-form-control-input"
                  placeholder="urn:epc:id:sgln:..."
                  value={bizLocation}
                  onChange={(e) => setBizLocation(e.target.value)}
                  required
                />
              </div>
            </div>
            )}

            {/* INPUT EPC LISTA */}
            <div className="mb-3">
              <label className="form-label epcis-form-label">
                Input EPC List *
              </label>

              {/* input + bottone aggiungi */}
              <div className="input-group">
                <input
                  type="text"
                  className="form-control epcis-form-control-input"
                  value={inputEpcDraft}
                  onChange={(e) => setInputEpcDraft(e.target.value)}
                />
                <button type="button" className="btn btn-primary" onClick={handleAddInputEpc}>
                  Aggiungi
                </button>
              </div>

              {/* Mostra gli EPC inseriti */}
              {inputEpcs.length > 0 && (
                <div className="mt-2 d-flex flex-wrap gap-2">
                  {inputEpcs.map((epc, idx) => (
                    <span key={idx} className="badge rounded-pill text-bg-light d-inline-flex gap-2">
                      {epc}
                      <button className="btn-close btn-close-sm" onClick={() => handleRemoveInputEpc(idx)} />
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* OUTPUT EPC LISTA */}
            <div className="mb-3">
              <label className="form-label epcis-form-label">
                Output EPC List *
              </label>

              <div className="input-group">
                <input
                  type="text"
                  className="form-control epcis-form-control-input"
                  value={outputEpcDraft}
                  onChange={(e) => setOutputEpcDraft(e.target.value)}
                />
                <button type="button" className="btn btn-primary" onClick={handleAddOutputEpc}>
                  Aggiungi
                </button>
              </div>

              {outputEpcs.length > 0 && (
                <div className="mt-2 d-flex flex-wrap gap-2">
                  {outputEpcs.map((epc, idx) => (
                    <span key={idx} className="badge rounded-pill text-bg-light d-inline-flex gap-2">
                      {epc}
                      <button className="btn-close btn-close-sm" onClick={() => handleRemoveOutputEpc(idx)} />
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* QUANTITY LIST INPUT */}
            <div className="mb-3">
              <label className="form-label epcis-form-label">
                Input Quantity List
              </label>
              <input
                type="text"
                className="form-control epcis-form-control-input"
                placeholder="epcClass,quantità,uom;..."
                value={inputQuantityList}
                onChange={(e) => setInputQuantityList(e.target.value)}
              />
            </div>

            {/* QUANTITY LIST OUTPUT */}
            <div className="mb-4">
              <label className="form-label epcis-form-label">
                Output Quantity List
              </label>
              <input
                type="text"
                className="form-control epcis-form-control-input"
                placeholder="epcClass,quantità,uom;..."
                value={outputQuantityList}
                onChange={(e) => setOutputQuantityList(e.target.value)}
              />
            </div>

            {/* BOTTONI FINALi */}
            <div className="d-flex justify-content-between">
              <Link to={`/dashboard?domain=${domain || "ortofrutta"}`} className="oe-btn-secondary text-decoration-none">
                Annulla
              </Link>
              <button type="submit" className="oe-btn-primary">
                Salva TransformationEvent
              </button>
            </div>
          </form>

          {/* Container toast notifiche */}
          <ToastContainer position="top-center" autoClose={5000} pauseOnHover />
        </div>
      </div>
    </div>
  );
}

export default TransformationEvent;