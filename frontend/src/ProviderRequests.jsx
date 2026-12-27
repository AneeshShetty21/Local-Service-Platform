import { useEffect, useState } from "react";

const API = "http://localhost:5000/api/providers";

function authHeader() {
  return { Authorization: `Bearer ${sessionStorage.getItem("adminToken")}` };
}

function ProviderRequests() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    async function loadProviders() {
      try {
        const response = await fetch(`${API}/pending`, { headers: authHeader() });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message);
        setProviders(data.providers);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadProviders();
  }, []);

  async function updateStatus(id, status) {
    if (status === "Rejected" && !window.confirm("Reject this provider?")) return;

    try {
      setUpdatingId(id);
      const response = await fetch(`${API}/${id}/status`, {
        method: "PATCH",
        headers: { ...authHeader(), "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setProviders((list) => list.filter((p) => p._id !== id));
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <section className="admin-bookings-section" id="providers">
      <div className="admin-bookings-heading">
        <div>
          <h2>Provider Requests</h2>
          <p>Approve or reject new providers.</p>
        </div>
        <span className="admin-booking-count">{providers.length} pending</span>
      </div>

      {loading ? (
        <div className="admin-message">Loading requests...</div>
      ) : error ? (
        <div className="admin-message admin-error">{error}</div>
      ) : providers.length === 0 ? (
        <div className="admin-message">No pending requests.</div>
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Contact</th>
                <th>Services</th>
                <th>City</th>
                <th>Experience</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {providers.map((p) => (
                <tr key={p._id}>
                  <td><strong>{p.fullName}</strong></td>
                  <td>{p.phone}<br />{p.email}</td>
                  <td>{p.services.map((s) => s.name).join(", ")}</td>
                  <td>{p.city}</td>
                  <td>{p.experienceYears} yrs</td>
                  <td>
                    <button
                      type="button"
                      disabled={updatingId === p._id}
                      onClick={() => updateStatus(p._id, "Approved")}
                    >
                      Approve
                    </button>{" "}
                    <button
                      type="button"
                      disabled={updatingId === p._id}
                      onClick={() => updateStatus(p._id, "Rejected")}
                    >
                      Reject
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default ProviderRequests;