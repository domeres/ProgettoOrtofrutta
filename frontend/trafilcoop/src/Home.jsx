import React from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./Home.css";
import { Link } from "react-router-dom";

function Home() {
  return (
    // Pagina principale: layout verticale che occupa tutta la viewport
    <div className="home-page min-vh-100 d-flex flex-column">

      {/*Parte superiore*/}
      <section className="hero-section d-flex flex-column justify-content-center align-items-center text-center">
        
        {/* Badge sopra il titolo principale */}
        <div className="hero-badge mb-3">
          <span className="badge-dot" />
          <span>Ora con monitoraggio EPCIS in tempo reale</span>
        </div>

        {/* Titolo principale grande */}
        <h1 className="hero-title mb-3">
          Piattaforma di Monitoraggio
          <br />
          degli Eventi EPCIS
        </h1>

        {/* Sottotitolo descrittivo */}
        <p className="hero-subtitle mb-4">
          Traccia, analizza e verifica gli eventi Object, Transformation e Aggregation
          lungo tutta la filiera.
          <br />
          Uno strumento moderno per ottimizzare i processi e garantire trasparenza.
        </p>

        {/* Pulsanti Registrati / Login */}
        <div className="d-flex flex-wrap justify-content-center gap-2 mb-5">
          <Link to="/registrazione" className="btn btn-primary hero-btn-primary">
            Registrati
          </Link>

          <Link to="/login" className="btn btn-light hero-btn-secondary">
            Accedi al tuo account
          </Link>
        </div>
      </section>

      {/*SEZIONE FUNZIONALITÀ*/}
      <section className="features-section text-center">
        <div className="container py-5">

          {/* Titolo sezione */}
          <h2 className="features-title mb-2">Tutto ciò di cui hai bisogno</h2>

          {/* Sottotitolo */}
          <p className="features-subtitle mb-5">
            Strumenti avanzati per monitorare, analizzare e comprendere gli eventi EPCIS della tua filiera.
          </p>

          {/* Layout a tre colonne (bootstrap grid) */}
          <div className="row g-4 justify-content-center">

            {/*Card 1*/}
            <div className="col-12 col-md-4">
              <div className="feature-card h-100">
                
                {/* Icona rotonda colorata */}
                <div className="feature-icon feature-icon-green mb-3">
                  <span>📡</span>
                </div>

                <h5 className="mb-2">Monitoraggio in tempo reale</h5>

                <p className="mb-0 feature-text">
                  Visualizza aggiornamenti in tempo reale sugli eventi EPCIS:
                  ObjectEvent, TransformationEvent e AggregationEvent.
                </p>

              </div>
            </div>

            {/*Card 2*/}
            <div className="col-12 col-md-4">
              <div className="feature-card h-100">

                <div className="feature-icon feature-icon-blue mb-3">
                  <span>🔐</span>
                </div>

                <h5 className="mb-2">Sicura e conforme agli standard</h5>

                <p className="mb-0 feature-text">
                  Protezione avanzata dei dati e conformità agli standard GS1 ed EPCIS 2.0.
                </p>
              </div>
            </div>

            {/*Card 3*/}
            <div className="col-12 col-md-4">
              <div className="feature-card h-100">

                <div className="feature-icon feature-icon-yellow mb-3">
                  <span>📊</span>
                </div>

                <h5 className="mb-2">Analisi e reportistica</h5>

                <p className="mb-0 feature-text">
                  Ottieni una visione completa della tua filiera grazie a grafici,
                  analisi e insight basati sugli eventi EPCIS registrati.
                </p>
              </div>
            </div>

          </div>

        </div>
      </section>
    </div>
  );
}

export default Home;