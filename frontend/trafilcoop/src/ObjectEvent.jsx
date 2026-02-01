// Import React, hook per stato ed effetti
import React, { useEffect, useState } from 'react';

// Import Bootstrap
import 'bootstrap/dist/css/bootstrap.min.css';

// Libreria per leggere cookie (token)
import Cookies from 'js-cookie';

// Axios per chiamate API
import axios from 'axios';

// Notifiche toast
import { toast, ToastContainer } from 'react-toastify';

// Per navigazione e link
import { Link, useNavigate } from 'react-router-dom';

// Stili aggiuntivi
import 'react-toastify/dist/ReactToastify.css';
import "./ObjectEvent.css";

// Hook per leggere parametri da URL (domain)
import { useSearchParams } from 'react-router-dom';
import { API_URL } from './config';

function ObjectEvent() {

  // -----------------------------
  // STATE MANAGEMENT
  // -----------------------------
  const [bizStep, setBizStep] = useState('receiving');     // fase del processo
  const [disposition, setDisposition] = useState('active'); // stato dell'oggetto
  const [readPoint, setReadPoint] = useState('');           // punto di lettura RFID
  const [eventTime, setEventTime] = useState('');           // timestamp dell'evento

  // Gestione EPC singolo + lista completa
  const [epcInput, setEpcInput] = useState('');
  const [epcList, setEpcList] = useState([]);

  // Legge il ?domain dall'URL
  const [searchParams] = useSearchParams();
  const domain = searchParams.get('domain');
  
  // STATO: Dati utente (per ottenere l'attore)
  const [actor, setActor] = useState(null);
  // INIZIALIZZA CON ARRAY VUOTO (nessuna opzione finché non carica)
  const [allowedBizSteps, setAllowedBizSteps] = useState(null);
  const [allowedDispositions, setAllowedDispositions] = useState(null);
  
  // OPZIONI MENU BIZSTEP (tutte disponibili)
  const bizStepOptions = [
    { value: 'receiving', label: '📦 Ricezione Merce' },
    { value: 'shipping', label: '🚚 Spedizione' },
    { value: 'picking', label: '🛒 Prelievo Magazzino' },
    { value: 'packing', label: '📦 Imballaggio' },
    { value: 'inspecting', label: '🔍 Controllo Qualità' },
    { value: 'sampling', label: '🧪 Prelievo Campione' },
    { value: 'commissioning', label: '🏗️ Commissioning' },
    { value: 'decommissioning', label: '❌ Dismessa' }
  ];

  // OPZIONI MENU DISPOSITION (tutte disponibili)
  const dispositionOptions = [
    { value: 'active', label: '✅ Attivo' },
    { value: 'in_transit', label: '🚚 In Transito' },
    { value: 'inactive', label: '❌ Inattivo' },
    { value: 'defective', label: '🔴 Difettoso' }
  ];

  // Token e navigazione
  const myCookie2 = Cookies.get('accessToken');
  const navigate = useNavigate();

  // SETTAGGIO DATA EVENTO AL MONTAGGIO + CARICO ATTORE
  useEffect(() => {
    setEventTime(new Date().toISOString().slice(0, 16)); // formato datetime-local
    console.log('🔍 Domain da URL:', searchParams.get('domain'));
    
    // Recupera dati utente per ottenere l'attore
    const fetchUserData = async () => {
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
        setActor(userActor);
        
        // Filtra i bizStep e disposition in base all'attore
        if (userActor === 'produttore') {
          // PER PRODUTTORE: MOSTRA SOLO receiving, sampling E inspecting
          setAllowedBizSteps(['receiving', 'sampling', 'inspecting']);
          setAllowedDispositions(['active', 'defective']);
          setBizStep('receiving');
          setDisposition('active');
        } else if (userActor === 'cooperativa') {
          // PER COOPERATIVA: su ObjectEvent mostra TUTTI
          const allBizSteps = ['receiving', 'shipping', 'picking', 'packing', 'inspecting', 'sampling', 'commissioning', 'decommissioning'];
          const allDispositions = ['active', 'in_transit', 'inactive', 'defective'];
          setAllowedBizSteps(allBizSteps);
          setAllowedDispositions(allDispositions);
          setBizStep('receiving');
          setDisposition('active');
        } else if (userActor === 'trasportatore') {
          // PER TRASPORTATORE: solo shipping e receiving + in_transit e active
          setAllowedBizSteps(['shipping', 'receiving']);
          setAllowedDispositions(['in_transit', 'active']);
          setBizStep('receiving');
          setDisposition('active');
        } else if (userActor === 'gdo') {
          // PER GDO: receiving, inspecting, sampling + active e defective
          setAllowedBizSteps(['receiving', 'inspecting', 'sampling']);
          setAllowedDispositions(['active', 'defective']);
          setBizStep('receiving');
          setDisposition('active');
        } else {
          // PER ALTRI: mostra tutte le opzioni
          const allBizSteps = ['receiving', 'shipping', 'picking', 'packing', 'inspecting', 'sampling', 'commissioning', 'decommissioning'];
          const allDispositions = ['active', 'in_transit', 'inactive', 'defective'];
          setAllowedBizSteps(allBizSteps);
          setAllowedDispositions(allDispositions);
        }
      } catch (err) {
        console.error('Errore caricamento dati utente:', err);
        // Fallback: mostra tutte le opzioni se il caricamento fallisce
        const allBizSteps = ['receiving', 'shipping', 'picking', 'packing', 'inspecting', 'sampling', 'commissioning', 'decommissioning'];
        const allDispositions = ['active', 'in_transit', 'inactive', 'defective'];
        setAllowedBizSteps(allBizSteps);
        setAllowedDispositions(allDispositions);
      }
    };
    
    fetchUserData();
  }, []);


  // SUBMIT FORM: CREAZIONE OBJECTEVENT
  const handleSubmit = (e) => {
    e.preventDefault();

    // Validazione: deve esserci almeno un EPC
    if (epcList.length === 0) {
      toast.error('Inserisci almeno un EPC.');
      return;
    }

    console.log('📦 Payload:', {
      bizStep,
      disposition,
      readPoint,
      eventTime,
      epcList,
      domain
    });

    axios.post(
      `${API_URL}/api/epcis/insertObjectEvent`,
      {
        bizStep,
        disposition,
        readPoint,
        eventTime,
        epcList,  // array EPC
        domain
      },
      {
        headers: { 'Content-Type': 'application/json' },
        withCredentials: true // invia cookie al backend
      }
    )
      .then(res => {
        toast.success('ObjectEvent creato!');

        // Ritorna alla dashboard corretta dopo 2 secondi
        setTimeout(() => {
          navigate(`/dashboard?domain=ortofrutta`);
        }, 2000);
      })
      .catch(err => {
        console.error('❌ Errore:', err.response?.status, err.response?.data);
        toast.error('Errore: ' + (err.response?.data?.message || err.message));
      });
  };

  // AGGIUNGI EPC ALLA LISTA
  const handleAddEpc = () => {
    const trimmed = epcInput.trim();
    if (!trimmed) return;

    // Supporta EPC separati da virgola (A,B,C)
    const newEpcs = trimmed
      .split(',')
      .map(e => e.trim())
      .filter(e => e.length > 0 && !epcList.includes(e));

    if (newEpcs.length === 0) return;

    setEpcList(prev => [...prev, ...newEpcs]); // aggiunge alla lista
    setEpcInput(''); // pulisce input
  };

  // RIMOZIONE EPC SINGOLO
  const handleRemoveEpc = (epcToRemove) => {
    setEpcList(prev => prev.filter(e => e !== epcToRemove));
  };
  // RENDER COMPONENT
  return (
    <div className="object-event-page">
      <div className="container py-5">
        <div className="card epcis-form-card p-4 p-md-5">

          {/* HEADER DEL FORM */}
          <div className="d-flex align-items-center mb-3">
            <div className="oe-icon-circle me-3">📦</div>
            <div>
              <h1 className="oe-title mb-1">Nuovo ObjectEvent</h1>
              <p className="oe-subtitle mb-0">
                Compila i campi per creare un nuovo evento EPCIS.
              </p>
            </div>
          </div>

          {/* FORM */}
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
                <label htmlFor="fieldBizStep" className="form-label epcis-form-label">
                  BizStep <span className="text-primary">*</span>
                </label>
                <select
                  className="form-select epcis-form-control-select"
                  id="fieldBizStep"
                  value={bizStep}
                  onChange={(e) => setBizStep(e.target.value)}
                  required
                >
                  {bizStepOptions
                    .filter(opt => allowedBizSteps.includes(opt.value))
                    .map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))
                  }
                </select>
              </div>

              <div className="col-md-6">
                <label htmlFor="fieldDisposition" className="form-label epcis-form-label">
                  Disposition
                </label>
                <select
                  className="form-select epcis-form-control-select"
                  id="fieldDisposition"
                  value={disposition}
                  onChange={(e) => setDisposition(e.target.value)}
                >
                  {dispositionOptions
                    .filter(opt => allowedDispositions.includes(opt.value))
                    .map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))
                  }
                </select>
              </div>
            </div>
            )}

            {/* READPOINT */}
            {allowedBizSteps !== null && (
            <div className="mb-3">
              <label htmlFor="fieldReadPoint" className="form-label epcis-form-label">
                ReadPoint <span className="text-primary">*</span>
              </label>
              <input
                type="text"
                className="form-control epcis-form-control-input"
                id="fieldReadPoint"
                placeholder="es. urn:epc:id:sgln:8032680000001.001.0"
                value={readPoint}
                onChange={(e) => setReadPoint(e.target.value)}
                required
              />
              <div className="form-text">
                ID del lettore RFID o posizione (es. "RFID_INGRESSO")
              </div>
            </div>
            )}

            {/* EPC LIST */}
            {allowedBizSteps !== null && (
            <div className="mb-3">
              <label htmlFor="fieldEpcList" className="form-label epcis-form-label">
                EPC List <span className="text-primary">*</span>
              </label>

              {/* INPUT + BOTTONE AGGIUNGI */}
              <div className="input-group mb-2">
                <input
                  type="text"
                  className="form-control epcis-form-control-input"
                  id="fieldEpcList"
                  placeholder="urn:epc:id:sgtin:8032089.000001.12345"
                  value={epcInput}
                  onChange={(e) => setEpcInput(e.target.value)}
                />
                <button
                  type="button"
                  className="btn oe-btn-secondary"
                  onClick={handleAddEpc}
                >
                  Aggiungi
                </button>
              </div>

              <div className="form-text mb-2">
                Puoi inserire un EPC alla volta oppure una lista separata da virgola; verranno aggiunti qui sotto.
              </div>

              {/* LISTA EPC AGGIUNTI */}
              {epcList.length > 0 && (
                <div className="d-flex flex-wrap gap-2">
                  {epcList.map(epc => (
                    <span
                      key={epc}
                      className="badge rounded-pill text-bg-light d-flex align-items-center gap-2"
                    >
                      <span>{epc}</span>
                      <button
                        type="button"
                        className="btn-close btn-close-sm"
                        aria-label="Remove"
                        onClick={() => handleRemoveEpc(epc)}
                      />
                    </span>
                  ))}
                </div>
              )}

              {epcList.length === 0 && (
                <div className="text-danger small mt-1">
                  Inserisci almeno un EPC prima di salvare.
                </div>
              )}
            </div>
            )}

            {/* FOOTER FORM: ANNULLA + SALVA */}
            <div className="d-flex justify-content-between align-items-center mt-4 pt-3 border-top">
              <Link to="/dashboard" className="btn oe-btn-secondary">
                Annulla
              </Link>

              <button type="submit" className="btn oe-btn-primary" disabled={allowedBizSteps === null}>
                Salva ObjectEvent
              </button>
            </div>

          </form>

          {/* CONTENITORE NOTIFICHE */}
          <ToastContainer
            position="top-center"
            autoClose={5000}
          />
        </div>
      </div>
    </div>
  );
}

export default ObjectEvent;