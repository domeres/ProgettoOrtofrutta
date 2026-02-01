import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import Cookies from "js-cookie";
import "./AdminDashboard.css";
import RowDataAdminDashboard from "./RowDataAdminDashboard";
import { API_URL } from "./config";

const AdminDashboard = () => {
  const [accounts, setAccounts] = useState([]);
  const [search, setSearch] = useState("");

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  //Recupero dominio attivo dalla URL (ortofrutta di default)
  const domain = searchParams.get("domain") || "ortofrutta";

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/auth/getAllUsers`);
        const users = res.data.users || [];

        const mapped = users.map((u, i) => ({
          id: u._id || i,
          name: u.name,
          email: u.email,
          role: u.role,
        }));

        setAccounts(mapped);
      } catch (err) {
        console.error(err);
        setAccounts([]);
      }
    };

    fetchUsers();
  }, []);

  // 🔥 CANCELLAZIONE LOCALE UTENTE
  const handleDelete = (id) => {
    setAccounts(prev => prev.filter(acc => acc.id !== id));
  };

  // 🔎 FILTRO RICERCA
  const filteredAccounts = accounts.filter((acc) =>
    acc.name?.toLowerCase().includes(search.toLowerCase()) ||
    acc.email?.toLowerCase().includes(search.toLowerCase()) ||
    acc.role?.toLowerCase().includes(search.toLowerCase())
  );

  // 📥 ESPORTA EVENTI EPCIS IN JSON
  const handleExportEvents = async () => {
    try {
      const token = Cookies.get("accessToken");
      const response = await axios.get(`${API_URL}/api/epcis/export`, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
        responseType: "json"
      });

      // Crea un blob JSON e scaricalo
      const dataStr = JSON.stringify(response.data, null, 2);
      const dataBlob = new Blob([dataStr], { type: "application/json" });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `epcis-events-${new Date().getTime()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success("✅ Database esportato con successo!");
    } catch (err) {
      console.error("Errore esportazione:", err);
      toast.error("❌ Errore durante l'esportazione: " + (err.response?.data?.message || err.message));
    }
  };

  return (
    <div className="admin-page">

      {/* 🔙 TORNA ALLA DASHBOARD CON IL DOMINIO CORRETTO */}
      <button
        className="btn btn-outline-primary mb-3"
        onClick={() => navigate(`/dashboard?domain=${domain}`)}
        style={{ borderRadius: "20px", padding: "6px 18px" }}
      >
        ← Torna alla Dashboard
      </button>

      {/* HEADER */}
      <div className="admin-header-container">
        <div>
          <h1 className="admin-title">Account Management</h1>
          <p className="admin-subtitle">Manage user accounts, roles, and permissions</p>
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <button 
            className="btn btn-success"
            onClick={handleExportEvents}
            title="Esporta tutti gli eventi EPCIS in JSON"
            style={{ borderRadius: "20px", padding: "6px 18px" }}
          >
            📥 Esporta Database
          </button>
        </div>
      </div>

      {/* SEARCH BAR */}
      <div className="search-wrapper">
        <div className="search-box">
          <i className="bi bi-search"></i>
          <input
            type="text"
            className="form-control search-input"
            placeholder="Search by name, email, or role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* TABLE */}
      <div className="admin-table-card">
        <table className="table admin-table mb-0">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredAccounts.map((acc) => (
              <RowDataAdminDashboard
                key={acc.id}
                account={acc}
                onDelete={() => handleDelete(acc.id)}
              />
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-3 text-muted small">
        Showing {filteredAccounts.length} of {accounts.length} accounts
      </p>
    </div>
  );
};

export default AdminDashboard;
