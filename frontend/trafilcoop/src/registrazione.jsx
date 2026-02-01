// Import base di React e dello stato locale
import React, { useState } from "react";

// Import Bootstrap per lo stile generale
import "bootstrap/dist/css/bootstrap.min.css";

// Foglio CSS personalizzato
import "./registrazione.css";

// Libreria per le chiamate API
import axios from "axios";

// Router per navigazione e link
import { useNavigate, Link } from "react-router-dom";

// Notifiche toast
import { toast, ToastContainer } from "react-toastify";
import { API_URL } from "./config";

function Registrazione() {

  // Stato del form: contiene tutti i campi della registrazione
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    actor: "produttore",  // Attore della filiera di default
    gln: ""
  });

  // Stato che gestisce l'occhio per mostrare/nascondere la password
  const [showPassword, setShowPassword] = useState(false);

  // Hook per navigare programmaticamente
  const navigate = useNavigate();

  // Funzione generica per aggiornare i campi del form
  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Submit del form
  const handleSubmit = (e) => {
    e.preventDefault();

    // OGNI NUOVO UTENTE → ROLE = basic
    const bodyToSend = {
      ...form,
      role: "basic"
    };

    // 1) REGISTRAZIONE
    axios
      .post(`${API_URL}/api/auth/registrazione`, bodyToSend)
      .then(() => {

        // 2) LOGIN AUTOMATICO
        axios
          .post(`${API_URL}/api/auth/login`, {
            name: form.name,
            password: form.password
          })
          .then((res) => {
            if (res.data.Login) {
              navigate("/dashboard");
            } else {
              toast.error("Errore nei dati inseriti.");
            }
          });
      })
      .catch(() => toast.error("Errore durante la registrazione"));
  };

  return (
    <div className="auth-page">
      <ToastContainer position="top-center" autoClose={3000} />

      <div className="auth-card-clean shadow-lg">
        
        <h2 className="auth-title mb-2">Crea un account</h2>
        <p className="auth-subtitle">
          Configura il tuo profilo per iniziare a usare la dashboard EPCIS.
        </p>

        <form onSubmit={handleSubmit}>

          {/* USERNAME */}
          <div className="mb-3">
            <label className="form-label auth-label">Username</label>
            <input
              type="text"
              name="name"
              className="form-control auth-input"
              placeholder="Inserisci username"
              value={form.name}
              onChange={onChange}
              required
            />
          </div>

          {/* EMAIL */}
          <div className="mb-3">
            <label className="form-label auth-label">Email</label>
            <input
              type="email"
              name="email"
              className="form-control auth-input"
              placeholder="Inserisci email"
              value={form.email}
              onChange={onChange}
              required
            />
          </div>

          {/* PASSWORD + ICONA OCCHIO */}
          <div className="mb-3">
            <label className="form-label auth-label">Password</label>

            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                className="form-control auth-input password-input"
                placeholder="Inserisci password"
                value={form.password}
                onChange={onChange}
                required
              />

              <button
                type="button"
                className="eye-button"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                <span className="material-icons eye-icon">
                  {showPassword ? "visibility_off" : "visibility"}
                </span>
              </button>
            </div>
          </div>

          {/* ATTORE FILIERA */}
          <div className="mb-3">
            <label className="form-label auth-label">Attore filiera</label>
            <select
              name="actor"
              className="form-control auth-input"
              value={form.actor}
              onChange={onChange}
            >
              <option value="produttore">Produttore / Conferente</option>
              <option value="cooperativa">Cooperativa / Packing</option>
              <option value="trasportatore">Trasportatore</option>
              <option value="gdo">Cliente GDO</option>
            </select>
          </div>

          {/* GLN */}
          <div className="mb-3">
            <label className="form-label auth-label">GLN</label>
            <input
              type="text"
              name="gln"
              className="form-control auth-input"
              placeholder="Inserisci GLN"
              value={form.gln}
              onChange={onChange}
            />
          </div>

          {/* SUBMIT */}
          <button type="submit" className="btn btn-primary w-100 mt-2">
            Registrati
          </button>

          {/* LINK LOGIN */}
          <p className="auth-switch">
            Hai già un account? <Link to="/login">Accedi qui</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Registrazione;