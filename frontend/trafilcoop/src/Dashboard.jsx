import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import Cookies from "js-cookie";

import Sidebar from "./Sibebar.jsx";
import RowDataDashboard from "./RowDataDashboard.jsx";
import "./Dashboard.css";
import { API_URL } from "./config.js";

const Dashboard = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const domainFromURL = searchParams.get("domain");
  const [selectedDomain, setSelectedDomain] = useState(domainFromURL || "ortofrutta");

  const [name, setName] = useState(null);
  const [role, setRole] = useState(null);
  const [epcisEvents, setEpcisEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);

  const [selectedType, setSelectedType] = useState("all");
  const [selectedBizStep, setSelectedBizStep] = useState("all");
  const [searchText, setSearchText] = useState("");
  const [creatingEvent, setCreatingEvent] = useState(false);

  const [eventToDelete, setEventToDelete] = useState(null);

  const [newEventDomain, setNewEventDomain] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  useEffect(() => {
    const curr = searchParams.get("domain");
    if (curr !== selectedDomain) {
      navigate(`/dashboard?domain=${selectedDomain}`, { replace: true });
    }
  }, [selectedDomain, searchParams, navigate]);

  useEffect(() => {
    const token = Cookies.get("accessToken");

    axios.get(`${API_URL}/api/dashboard`, { withCredentials: true })
      .catch(() => navigate("/"));

    if (token) {
      axios
        .get(`${API_URL}/api/auth/getData`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          setName(res.data.user.name);
          setRole(res.data.user.role);
        });
    }

    axios
      .get(`${API_URL}/api/epcis/epcis-events`, { withCredentials: true })
      .then((res) => setEpcisEvents(res.data.events || []))
      .finally(() => setLoadingEvents(false));
  }, []);

  const confirmDelete = async () => {
    try {
      await axios.delete(`${API_URL}/api/epcis/delete/${eventToDelete._id}`, {
        withCredentials: true,
      });

      setEpcisEvents((prev) => prev.filter((ev) => ev._id !== eventToDelete._id));
      toast.success("Evento eliminato!");
      setEventToDelete(null);
    } catch {
      toast.error("Errore durante l'eliminazione");
    }
  };

  const filteredEvents = useMemo(() => {
    return epcisEvents.filter((ev) => {
      if (ev.domain !== selectedDomain) return false;
      if (selectedType !== "all" && ev.type !== selectedType) return false;
      if (selectedBizStep !== "all" && ev.bizStep !== selectedBizStep) return false;

      const q = searchText.toLowerCase();
      return (
        ev.epcList?.join(", ").toLowerCase().includes(q) ||
        ev.dataOwner?.toLowerCase().includes(q) ||
        ev.bizStep?.toLowerCase().includes(q)
      );
    });
  }, [epcisEvents, selectedDomain, selectedType, selectedBizStep, searchText]);

  const indexLast = currentPage * rowsPerPage;
  const indexFirst = indexLast - rowsPerPage;
  const currentRows = filteredEvents.slice(indexFirst, indexLast);

  const totalPages = Math.ceil(filteredEvents.length / rowsPerPage);


  useEffect(() => {
    if (epcisEvents.length > 0) setNewEventDomain(selectedDomain);
  }, [epcisEvents]);

  return (
    <div className="min-vh-100 d-flex dashboard-bg">
      <ToastContainer />

      <Sidebar
        name={name}
        role={role}
        selectedDomain={selectedDomain}
        setSelectedDomain={setSelectedDomain}
        selectedType={selectedType}
        setSelectedType={setSelectedType}
        creatingEvent={creatingEvent}
        setCreatingEvent={setCreatingEvent}
        onLogout={() => navigate("/")}
        countOrtofrutta={epcisEvents.filter((ev) => ev.domain === "ortofrutta").length}
        newEventDomain={newEventDomain}
      />

      <main className="flex-grow-1 p-4">
        <div className="epcis-header mb-3">
          <h1 className="h3 fw-bold">Event Dashboard</h1>
          <p className="text-muted small">
            Dominio attivo: <strong>{selectedDomain}</strong>
          </p>
        </div>

        {/* FILTRI */}
        <div className="card shadow-sm border-0 rounded-4 mb-3 epcis-filters-card">
          <div className="card-body">
            <div className="row g-2">

              <div className="col-md-5">
                <input
                  className="form-control epcis-search-input"
                  placeholder="Cerca EPC desiderato"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                />
              </div>

              <div className="col-md-3">
                <select
                  className="form-select epcis-filter-select"
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                >
                  <option value="all">Tutti i Type</option>
                  <option value="ObjectEvent">ObjectEvent</option>
                  <option value="AggregationEvent">AggregationEvent</option>
                  <option value="TransformationEvent">TransformationEvent</option>
                </select>
              </div>

              <div className="col-md-3">
                <select
                  className="form-select epcis-filter-select"
                  value={selectedBizStep}
                  onChange={(e) => setSelectedBizStep(e.target.value)}
                >
                  <option value="all">Tutti i BizStep</option>
                  <option value="receiving">receiving</option>
                  <option value="shipping">shipping</option>
                  <option value="inspecting">inspecting</option>
                  <option value="picking">picking</option>
                  <option value="packing">packing</option>
                </select>
              </div>

            </div>
          </div>
        </div>

        {/* TABELLA */}
        <div className="card shadow-sm border-0 rounded-4">
          <div className="epcis-table-container">
            <div className="epcis-table-wrapper table-responsive">
              <table className="table table-hover table-bordered align-middle epcis-table">
                <thead className="table-primary epcis-thead">
                  <tr>
                    <th>Type</th>
                    <th>BizStep</th>
                    <th>Disposition</th>
                    <th>ReadPoint</th>
                    <th>BizLocation</th>
                    <th>DataOwner</th>
                    <th>EventTime</th>
                    <th>EPC</th>
                    <th>Dettagli</th>

                    {/* MOSTRA SOLO SE ROLE ≠ BASIC */}
                    {role !== "basic" && <th>Elimina</th>}
                  </tr>
                </thead>

                <tbody>
                  {loadingEvents ? (
                    <tr>
                      <td colSpan="10" className="text-center py-3">
                        Caricamento...
                      </td>
                    </tr>
                  ) : currentRows.length === 0 ? (
                    <tr>
                      <td colSpan="10" className="text-center py-3">
                        Nessun evento trovato
                      </td>
                    </tr>
                  ) : (
                    currentRows.map((event) => (
                      <RowDataDashboard
                        key={event._id}
                        event={event}
                        role={role}
                        currentUserName={name}
                        onAskDelete={() => setEventToDelete(event)}
                      />
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* PAGINAZIONE */}
            {totalPages > 1 && (
              <div className="d-flex justify-content-center mt-3">
                <nav>
                  <ul className="pagination">
                    <li className={`page-item ${currentPage === 1 && "disabled"}`}>
                      <button
                        className="page-link"
                        onClick={() => setCurrentPage(currentPage - 1)}
                      >
                        ←
                      </button>
                    </li>

                    {Array.from({ length: totalPages }, (_, i) => (
                      <li
                        key={i}
                        className={`page-item ${currentPage === i + 1 && "active"}`}
                      >
                        <button className="page-link" onClick={() => setCurrentPage(i + 1)}>
                          {i + 1}
                        </button>
                      </li>
                    ))}

                    <li className={`page-item ${currentPage === totalPages && "disabled"}`}>
                      <button
                        className="page-link"
                        onClick={() => setCurrentPage(currentPage + 1)}
                      >
                        →
                      </button>
                    </li>
                  </ul>
                </nav>
              </div>
            )}

          </div>
        </div>
      </main>

      {/* MODAL ELIMINAZIONE */}
      {eventToDelete && (role === "admin" || eventToDelete.actor === name) && (
        <div className="modal-overlay">
          <div className="modal-confirm">
            <h5>Eliminare questo evento?</h5>
            <p className="text-muted small">L'operazione è irreversibile.</p>

            <div className="d-flex justify-content-end gap-2 mt-3">
              <button className="btn btn-secondary btn-sm" onClick={() => setEventToDelete(null)}>
                Annulla
              </button>

              <button className="btn btn-danger btn-sm" onClick={confirmDelete}>
                Elimina
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Dashboard;