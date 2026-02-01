import React, { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./registrazione.css";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import { API_URL } from "./config";

function Login() {
  // Stato per username e password inseriti dall’utente
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");

  // Mostrare/nascondere la password
  const [showPassword, setShowPassword] = useState(false);

  // Hook React Router per redirigere dopo il login
  const navigate = useNavigate();

  // Imposta axios per inviare cookie (accessToken e refreshToken) automaticamente
  axios.defaults.withCredentials = true;

  // Gestione submit del form di login
  const handleSubmitLogin = (e) => {
    e.preventDefault(); // Evita refresh della pagina

    axios
      .post(`${API_URL}/api/auth/login`, { name, password })
      .then((res) => {
        // Se il backend risponde Login: true → successo
        if (res.data.Login) {
          navigate("/dashboard"); // Vai alla dashboard
        } else {
          toast.error("Nome utente o password errati");
        }
      })
      .catch(() => toast.error("Errore durante il login"));
  };

  return (
    <div className="auth-page">
      {/* Toast per notifiche */}
      <ToastContainer position="top-center" autoClose={4000} />

      <div className="auth-card-clean shadow-lg">
        <h2 className="auth-title mb-2">Benvenuto</h2>
        <p className="auth-subtitle">Accedi alla tua dashboard EPCIS</p>

        {/* FORM LOGIN */}
        <form onSubmit={handleSubmitLogin}>

          {/* Campo Username */}
          <div className="mb-3">
            <label className="form-label auth-label">Username</label>
            <input
              type="text"
              className="form-control auth-input"
              placeholder="Inserisci username"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          {/* Campo Password con icona occhio */}
          <div className="mb-3">
            <label className="form-label auth-label">Password</label>

            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"} 
                className="form-control auth-input password-input"
                placeholder="Inserisci password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              {/* Bottone occhio */}
              <button
                type="button"
                className="eye-button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Nascondi password" : "Mostra password"}
              >
                <span className="material-icons eye-icon">
                  {/* Cambia icona in base allo stato */}
                  {showPassword ? "visibility_off" : "visibility"}
                </span>
              </button>
            </div>
          </div>

          {/* Pulsante di invio */}
          <button type="submit" className="btn btn-primary w-100 mt-2">
            Accedi
          </button>

          {/* Link alla registrazione */}
          <p className="auth-switch mt-3">
            Non hai un account? <Link to="/registrazione">Registrati</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Login;