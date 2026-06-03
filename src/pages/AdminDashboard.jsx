import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import "../styles/AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [eventFilter, setEventFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [sendingId, setSendingId] = useState(null);
  const [sendingAll, setSendingAll] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (!token) { navigate("/admin"); return; }
    fetchRegistrations();
  }, [page, search, eventFilter]);

  const fetchRegistrations = async () => {
    setLoading(true);
    setError("");
    try {
      const params = { page, limit: 10 };
      if (search) params.search = search;
      if (eventFilter) params.eventName = eventFilter;
      const res = await API.get("/admin/registrations", { params,
        headers: { Authorization: `Bearer ${localStorage.getItem("adminToken")}` }
      });
      setRegistrations(res.data.data);
      setTotalPages(res.data.totalPages);
      setTotal(res.data.total);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("adminToken");
        navigate("/admin");
      }
      setError("Failed to load registrations.");
    } finally { setLoading(false); }
  };

  const handleSendCredentials = async (id) => {
    setSendingId(id);
    setSuccessMsg("");
    try {
      const res = await API.post(`/admin/registrations/${id}/send-credentials`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem("adminToken")}` }
      });
      setSuccessMsg(res.data.message);
      fetchRegistrations();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send credentials.");
    } finally { setSendingId(null); }
  };

  const handleSendAll = async () => {
    setSendingAll(true);
    setSuccessMsg("");
    try {
      const res = await API.post("/admin/send-credentials-all", {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem("adminToken")}` }
      });
      setSuccessMsg(res.data.message);
      fetchRegistrations();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send credentials.");
    } finally { setSendingAll(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this registration?")) return;
    try {
      await API.delete(`/admin/registrations/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("adminToken")}` }
      });
      fetchRegistrations();
    } catch (err) {
      setError("Failed to delete registration.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    navigate("/admin");
  };

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleEventFilter = (e) => {
    setEventFilter(e.target.value);
    setPage(1);
  };

  return (
    <div className="ad-container">
      {/* Header */}
      <div className="ad-header">
        <h1 className="ad-title">Vigasi Events — Admin</h1>
        <button className="ad-btn-danger" onClick={handleLogout}>Logout</button>
      </div>

      {/* Stats */}
      <div className="ad-stats">
        <div className="ad-stat-card">
          <h3>{total}</h3>
          <p>Total Registrations</p>
        </div>
        <div className="ad-stat-card">
          <h3>{registrations.filter(r => r.credentialsSent).length}</h3>
          <p>Credentials Sent</p>
        </div>
        <div className="ad-stat-card">
          <h3>{registrations.filter(r => !r.credentialsSent).length}</h3>
          <p>Pending</p>
        </div>
      </div>

      {/* Messages */}
      {successMsg && <div className="ad-success">{successMsg}</div>}
      {error && <div className="ad-error">{error}</div>}

      {/* Actions + Filters */}
      <div className="ad-toolbar">
        <div className="ad-filters">
          <input
            type="text"
            placeholder="Search name, email, phone..."
            value={search}
            onChange={handleSearch}
            className="ad-search"
          />
          <input
            type="text"
            placeholder="Filter by event name..."
            value={eventFilter}
            onChange={handleEventFilter}
            className="ad-search"
          />
        </div>
        <button
          className="ad-btn-primary"
          onClick={handleSendAll}
          disabled={sendingAll}
        >
          {sendingAll ? "Sending..." : "Send Credentials to All"}
        </button>
      </div>

      {/* Table */}
      {loading ? (
        <p className="ad-loading">Loading registrations...</p>
      ) : registrations.length === 0 ? (
        <div className="ad-empty">No registrations found.</div>
      ) : (
        <div className="ad-table-wrapper">
          <table className="ad-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Event</th>
                <th>Date</th>
                <th>Credentials</th>
                <th>Registered On</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {registrations.map((reg) => (
                <tr key={reg._id}>
                  <td>{reg.name}</td>
                  <td>{reg.email}</td>
                  <td>{reg.phone || "—"}</td>
                  <td>{reg.eventName}</td>
                  <td>{reg.eventDate || "—"}</td>
                  <td>
                    <span className={reg.credentialsSent ? "ad-badge-sent" : "ad-badge-pending"}>
                      {reg.credentialsSent ? "Sent" : "Pending"}
                    </span>
                  </td>
                  <td>{new Date(reg.createdAt).toLocaleDateString()}</td>
                  <td className="ad-actions">
                    <button
                      className="ad-btn-send"
                      onClick={() => handleSendCredentials(reg._id)}
                      disabled={sendingId === reg._id}
                    >
                      {sendingId === reg._id ? "Sending..." : "Send"}
                    </button>
                    <button
                      className="ad-btn-delete"
                      onClick={() => handleDelete(reg._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="ad-pagination">
          <button onClick={() => setPage(p => p - 1)} disabled={page === 1} className="ad-page-btn">← Prev</button>
          <span>Page {page} of {totalPages}</span>
          <button onClick={() => setPage(p => p + 1)} disabled={page === totalPages} className="ad-page-btn">Next →</button>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;