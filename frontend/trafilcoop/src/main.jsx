// Importa StrictMode, una modalità speciale di React che aiuta
// a trovare potenziali problemi durante lo sviluppo.
import { StrictMode } from 'react'

// createRoot è il nuovo modo (da React 18) per montare l'app nel DOM.
import { createRoot } from 'react-dom/client'

// Importa gli stili globali dell'applicazione.
import './index.css'

import 'bootstrap/dist/css/bootstrap.min.css';

// JS Bootstrap (bundle, include Popper)
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

// Importa il componente principale dell'app, che contiene tutte le pagine.
import App from './App.jsx'

// Monta React dentro l’elemento con id "root" nel file index.html.
createRoot(document.getElementById('root')).render(
  // StrictMode attiva controlli aggiuntivi per aiutare lo sviluppatore.
  <StrictMode>
    <App />
  </StrictMode>,
)