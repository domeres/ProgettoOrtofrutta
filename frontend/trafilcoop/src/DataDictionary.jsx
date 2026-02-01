import React from "react";
import { useNavigate } from "react-router-dom";
import "./DataDictionary.css";

export default function DataDictionary() {
  const navigate = useNavigate();

  return (
    <div className="epcGuide">
      <button className="back-to-dashboard-btn" onClick={() => navigate("/dashboard")}>
        ← Torna alla Dashboard
      </button>

      <h1>Guida agli indirizzi EPC</h1>

      <p>
        Questa pagina descrive come sono strutturati gli indirizzi EPC
        (Electronic Product Code) utilizzati negli eventi EPCIS del progetto
        Trafilcoop. Gli EPC sono identificativi standardizzati, espressi in
        formato URN, e servono a identificare in modo univoco prodotti, lotti,
        unità logistiche e luoghi lungo la filiera.
      </p>

      <h2>Cos’è un indirizzo EPC</h2>
      <p>
        Un EPC è un identificatore globale che rappresenta un’entità della
        filiera (prodotto, lotto, pallet, luogo). Negli eventi EPCIS gli EPC non
        contengono informazioni descrittive, ma fungono da chiave per collegare
        l’evento ai relativi dati anagrafici (master data).
      </p>

      <h2>Forma generale di un EPC (URN)</h2>
      <p>Gli EPC sono espressi in forma URN secondo il seguente schema:</p>

      <pre>
        <code>urn:epc:&lt;namespace&gt;:&lt;tipo&gt;:&lt;componenti&gt;</code>
      </pre>

      <ul>
        <li>
          <strong>urn:epc</strong>: indica un identificatore EPC GS1
        </li>
        <li>
          <strong>namespace</strong>: <code>id</code> per oggetti singoli,
          <code> class</code> per classi o lotti
        </li>
        <li>
          <strong>tipo</strong>: tipo di identificatore (sgtin, sscc, sgln,
          lgtin)
        </li>
        <li>
          <strong>componenti</strong>: parti numeriche o alfanumeriche che
          completano l’identificatore
        </li>
      </ul>

      <h2>Company Prefix</h2>
      <p>
        Tutti gli indirizzi EPC si basano su un Company Prefix GS1, assegnato da
        GS1 all’azienda. Il Company Prefix identifica univocamente
        l’organizzazione ed è la base per la creazione di tutti gli EPC (Negli esempi successivi
        viene usato 0614141).
      </p>

      <h2>Tipologie principali di EPC</h2>

      <h3>SGTIN – Prodotto singolo serializzato</h3>
      <p>
        L’SGTIN identifica una singola unità fisica (ad esempio una cassetta o un
        collo). Ogni unità è distinta da un numero di serie univoco.
      </p>

      <pre>
        <code>
          urn:epc:id:sgtin:CompanyPrefix.ItemReference.SerialNumber
        </code>
      </pre>

      <p>Esempio:</p>

      <pre>
        <code>urn:epc:id:sgtin:0614141.00001.0000001</code>
      </pre>

      <h3>LGTIN – Lotto di produzione o lavorazione</h3>
      <p>
        L’LGTIN identifica un lotto, ovvero un insieme di prodotti omogenei.
        Viene utilizzato quando non si tracciano le singole unità serializzate.
      </p>

      <pre>
        <code>
          urn:epc:class:lgtin:CompanyPrefix.ItemReference.Lot
        </code>
      </pre>

      <p>Esempio:</p>

      <pre>
        <code>urn:epc:class:lgtin:0614141.00001.BLEND2025</code>
      </pre>

      <h3>SSCC – Unità logistica</h3>
      <p>
        L’SSCC identifica un’unità logistica, come un pallet o un carico. Non
        identifica il prodotto contenuto, ma il contenitore logistico.
      </p>

      <pre>
        <code>urn:epc:id:sscc:CompanyPrefix.SerialReference</code>
      </pre>

      <p>Esempio:</p>

      <pre>
        <code>urn:epc:id:sscc:0614141.000000123</code>
      </pre>

      <h3>SGLN – Luoghi e punti di lettura</h3>
      <p>
        L’SGLN identifica luoghi fisici come stabilimenti, magazzini o aree
        operative. In EPCIS viene utilizzato per i campi readPoint e
        bizLocation.
      </p>

      <pre>
        <code>
          urn:epc:id:sgln:CompanyPrefix.LocationReference.Extension
        </code>
      </pre>

      <p>Esempio:</p>

      <pre>
        <code>urn:epc:id:sgln:0614141.001.0</code>
      </pre>

      <h2>Differenza tra namespace id e class</h2>
      <p>
        La distinzione tra <code>id</code> e <code>class</code> è fondamentale:
      </p>

      <ul>
        <li>
          <code>id</code>: identifica un oggetto specifico (SGTIN, SSCC, SGLN)
        </li>
        <li>
          <code>class</code>: identifica una classe o un lotto (LGTIN)
        </li>
      </ul>

      <h2>Regole operative</h2>
      <ul>
        <li>Usare sempre EPC in formato URN conforme a GS1</li>
        <li>Non utilizzare codici liberi o descrizioni testuali come EPC</li>
        <li>
          Scegliere il tipo di EPC in base a ciò che si sta tracciando
          (unità, lotto, pallet, luogo)
        </li>
      </ul>
    </div>
  );
}

