import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import axios from "axios";
import { API_URL } from "./config";

/**
 * COMPONENTE SIDEBAR DELLA DASHBOARD EPCIS
 *
 * Riceve dal componente Dashboard:
 *  - name: nome utente loggato
 *  - email: email utente
 *  - role: ruolo utente (basic, operator, admin)
 *  - selectedDomain: dominio attivo (ortofrutta)
 *  - setSelectedDomain: cambia il dominio selezionato
 *  - selectedType: tipo di evento filtrato
 *  - setSelectedType: cambia filtro evento
 *  - creatingEvent: stato apertura pannello nuovo evento
 *  - setCreatingEvent: toggla pannello nuovo evento
 *  - onLogout: funzione logout
 *  - countOrtofrutta: numero eventi dominio ortofrutta
 *
 * NOTA IMPORTANTE:
 *  - Se role === "basic" → non si mostra la sezione creazione eventi
 *  - NUOVO: Filtra gli event types permessi per l'attore
 */

const Sidebar = ({
  name,
  email,
  role,
  selectedDomain,
  setSelectedDomain,
  selectedType,
  setSelectedType,
  creatingEvent,
  setCreatingEvent,
  onLogout,
  countOrtofrutta
}) => {

  const navigate = useNavigate();
  
  // NUOVO: Stato per gli event types permessi
  const [allowedEventTypes, setAllowedEventTypes] = useState(['ObjectEvent', 'TransformationEvent', 'AggregationEvent']);

  // NUOVO: Carica gli event types permessi per l'attore
  useEffect(() => {
    const fetchAllowedEventTypes = async () => {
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
        
        // Filtra gli event types in base all'attore
        if (userActor === 'produttore') {
          setAllowedEventTypes(['ObjectEvent']);
        } else if (userActor === 'cooperativa') {
          setAllowedEventTypes(['ObjectEvent', 'AggregationEvent', 'TransformationEvent']);
        } else if (userActor === 'trasportatore') {
          setAllowedEventTypes(['ObjectEvent', 'AggregationEvent']);
        } else if (userActor === 'gdo') {
          setAllowedEventTypes(['ObjectEvent']);
        } else {
          // Per altri attori, mostra tutti (per adesso)
          setAllowedEventTypes(['ObjectEvent', 'TransformationEvent', 'AggregationEvent']);
        }
      } catch (err) {
        console.error('Errore caricamento event types:', err);
        // Fallback: mostra tutti
        setAllowedEventTypes(['ObjectEvent', 'TransformationEvent', 'AggregationEvent']);
      }
    };
    
    fetchAllowedEventTypes();
  }, []);

  return (
    <aside className="sidebar d-flex flex-column justify-content-between">

      {/*SEZIONE SUPERIORE SIDEBAR*/}
      <div>

        {/* --- INTESTAZIONE CON DATI UTENTE --- */}
        <div className="d-flex align-items-center mb-4">

          {/* Cerchio avatar con l'iniziale del nome */}
          <div className="avatar-circle me-2 d-flex align-items-center justify-content-center">
            <span>{name ? name[0].toUpperCase() : "U"}</span>
          </div>

          {/* Informazioni testuali utente */}
          <div>
            <div className="fw-semibold">{name || "Utente"}</div>
            <div className="text-muted small text-truncate">{email}</div>
            <div className="text-muted small text-truncate">{role}</div>
          </div>
        </div>

        <Link to="/dictionary" className="btn btn-outline-secondary btn-sm w-100 mb-3">
        Dizionario dati (EPC/GLN)
        </Link>
        {/* ============================
            SELEZIONE DOMINIO FILIERA
           ============================ */}
        <div className="nav flex-column mb-3">

          {/* --- ORTOFRUTTICOLO --- */}
          <button
            className={
              "btn btn-light sidebar-item mb-2" +
              (selectedDomain === "ortofrutta" ? " active" : "")
            }
            onClick={() => setSelectedDomain("ortofrutta")}
          >
            <div className="domain-row">
              <div className="domain-left">
                <span className="sidebar-icon">🍎</span>
                <span>Ortofrutticolo</span>
              </div>
              <div className="domain-right">
                <span className="count-badge">{countOrtofrutta}</span>
              </div>
            </div>
          </button>
        </div>

        <hr />


        {/* ============================
            FILTRI TIPOLOGIA EVENTO
           ============================ */}
        <div className="d-flex flex-column gap-2 mb-4">

          {/* Filtro OBJECT EVENT */}
          <button
            className={
              "btn btn-outline-primary btn-sm epcis-filter-btn " +
              (selectedType === "ObjectEvent"
                ? "active epcis-filter-btn-object"
                : "")
            }
            onClick={() => setSelectedType("ObjectEvent")}
          >
            Object Event
          </button>

          {/* Filtro TRANSFORMATION EVENT */}
          <button
            className={
              "btn btn-outline-primary btn-sm epcis-filter-btn " +
              (selectedType === "TransformationEvent"
                ? "active epcis-filter-btn-transformation"
                : "")
            }
            onClick={() => setSelectedType("TransformationEvent")}
          >
            Transformation Event
          </button>

          {/* Filtro AGGREGATION EVENT */}
          <button
            className={
              "btn btn-outline-primary btn-sm epcis-filter-btn " +
              (selectedType === "AggregationEvent"
                ? "active epcis-filter-btn-aggregation"
                : "")
            }
            onClick={() => setSelectedType("AggregationEvent")}
          >
            Aggregation Event
          </button>
        </div>


        {/* =============================================================
            SEZIONE CREAZIONE EVENTO — SOLO SE L'UTENTE NON È BASIC
           ============================================================= */}
        {role !== "basic" && (
          <div className="d-flex flex-column gap-2 mb-4">

            {/* Bottone che apre/chiude il pannello */}
            <button
              type="button"
              className="btn btn-primary btn-sm epcis-new-event-btn"
              onClick={() => setCreatingEvent(prev => !prev)}
            >
              <i className="bi bi-plus-circle me-2"></i>
              {creatingEvent ? "Chiudi creazione" : "Nuovo Evento"}
            </button>

            {/* Menu interno creazione eventi */}
            {creatingEvent && (
              <div className="epcis-create-panel epcis-create-panel-enter">

                <div className="epcis-create-panel-title">
                  Scegli il tipo di evento
                </div>

                <div className="d-flex flex-column gap-2">

                  {/* Link a creazione ObjectEvent — SOLO SE PERMESSO */}
                  {allowedEventTypes.includes('ObjectEvent') && (
                  <Link
                    to={`/createEvent?domain=${selectedDomain}`}
                    className="btn btn-outline-primary btn-sm epcis-create-btn"
                  >
                    Object Event
                  </Link>
                  )}

                  {/* Link a creazione TransformationEvent — SOLO SE PERMESSO */}
                  {allowedEventTypes.includes('TransformationEvent') && (
                  <Link
                    to={`/createTransformationEvent?domain=${selectedDomain}`}
                    className="btn btn-outline-primary btn-sm epcis-create-btn"
                  >
                    Transformation Event
                  </Link>
                  )}

                  {/* Link a creazione AggregationEvent — SOLO SE PERMESSO */}
                  {allowedEventTypes.includes('AggregationEvent') && (
                  <Link
                    to={`/createAggregationEvent?domain=${selectedDomain}`}
                    className="btn btn-outline-primary btn-sm epcis-create-btn"
                  >
                    Aggregation Event
                  </Link>
                  )}
                </div>
              </div>
            )}

          </div>
        )}

      </div>


      {/* ============================
          SEZIONE INFERIORE (Admin + Logout)
         ============================ */}
      <div className="d-flex flex-column gap-2">

        {/* Bottone Admin Dashboard visibile solo agli admin */}
        {role === "admin" && (
          <button
            className="btn btn-outline-warning w-100"
            onClick={() => navigate('/AdminDashboard')}
          >
            Admin Dashboard
          </button>
        )}

        {/* Logout */}
        <button
          className="btn btn-outline-danger w-100"
          onClick={onLogout}
        >
          Logout
        </button>
      </div>

    </aside>
  );
};

export default Sidebar;