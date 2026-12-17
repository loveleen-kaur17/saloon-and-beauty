
import { useEffect, useState } from "react";
import { Eye, RefreshCw } from "lucide-react";
import { getMyClients } from "../../services/BeauticianService";
import Pagination from "../Common/Pagination";

export default function MyClients() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedClient, setSelectedClient] = useState(null);
  const [page, setPage] = useState(1);
  const pageSize = 8;

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await getMyClients();

      if (res.data.success) {
        setClients(res.data.data || []);
      } else {
        setError(res.data.message || "Unable to load clients");
      }
    } catch (err) {
      console.log("Clients Error:", err);
      setError(
        err.response?.data?.message || "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  const getClientServices = (client) => {
    if (Array.isArray(client.appointments) && client.appointments.length > 0) {
      const names = [
        ...new Set(
          client.appointments
            .map((apt) => apt.serviceName || apt.serviceId?.serviceName)
            .filter(Boolean)
        ),
      ];
      if (names.length > 0) return names.join(", ");
    }
    if (Array.isArray(client.services) && client.services.length > 0) {
      return client.services.join(", ");
    }
    return client.services || "-";
  };

  const filteredClients = clients.filter((client) => {
    const name = client.name || "";
    const phone = client.phone || "";
    const servicesText = getClientServices(client);

    return (
      name.toLowerCase().includes(search.toLowerCase()) ||
      phone.includes(search) ||
      servicesText.toLowerCase().includes(search.toLowerCase())
    );
  });

  useEffect(() => {
    setPage(1);
  }, [search]);

  const paginatedClients = filteredClients.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  return (
    <>
      <style>{`
        .myclients-page {
          width: 100%;
          color: #574438;
          font-family: var(--font-sans);
        }

        .myclients-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 25px;
          flex-wrap: wrap;
        }

        .myclients-title {
          font-family: var(--font-serif);
          font-size: 29px;
          font-weight: 500;
          margin: 0 0 8px;
        }

        .myclients-subtitle {
          color: #918477;
          font-size: 14px;
          margin: 0;
        }

        .myclients-refresh {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          background: #574438;
          color: #fffaf3;
          border: none;
          padding: 10px 18px;
          border-radius: 9px;
          cursor: pointer;
          font-weight: 600;
          font-size: 13px;
        }

        .myclients-search {
          width: 100%;
          max-width: 350px;
          padding: 12px 15px;
          border: 1px solid #e8ded1;
          border-radius: 8px;
          outline: none;
          font-size: 13px;
          color: #574438;
          background: white;
        }

        .myclients-search:focus {
          border-color: #b89462;
        }

        .myclients-table-card {
          margin-top: 20px;
          background: white;
          border: 1px solid #eee5d9;
          border-radius: 12px;
          padding: 22px;
          box-shadow: 0 4px 15px rgba(87,68,56,0.04);
        }

        .myclients-table-wrap {
          width: 100%;
          overflow-x: auto;
        }

        .myclients-table {
          width: 100%;
          min-width: 650px;
          border-collapse: collapse;
          text-align: left;
        }

        .myclients-table th {
          background: #faf7f2;
          color: #806d5c;
          padding: 14px;
          font-size: 12px;
        }

        .myclients-table td {
          padding: 16px 14px;
          border-bottom: 1px solid #f1ece5;
          color: #66584c;
          font-size: 13px;
        }

        .myclients-name {
          font-weight: 600;
          color: #574438;
        }

        .myclients-count {
          display: inline-block;
          background: #f3eadc;
          color: #80664f;
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
        }

        .myclients-loading,
        .myclients-empty {
          text-align: center;
          padding: 35px;
          color: #998d81;
        }

        .myclients-error {
          padding: 12px 15px;
          border-radius: 7px;
          background: #fff0ed;
          color: #a33c32;
          margin-bottom: 15px;
          font-size: 13px;
        }

        @media(max-width:600px) {
          .myclients-title {
            font-size: 23px;
          }

          .myclients-table-card {
            padding: 14px;
          }

          .myclients-search {
            max-width: 100%;
          }
        }
      `}</style>

      <div className="myclients-page">

        <div className="myclients-header">
          <div>
            <h2 className="myclients-title">My Clients</h2>
            <p className="myclients-subtitle">
              View customers who have booked your services.
            </p>
          </div>

          <button
            type="button"
            className="myclients-refresh"
            onClick={fetchClients}
            disabled={loading}
          >
            <RefreshCw size={15} /> Refresh
          </button>
        </div>

        {error && (
          <div className="myclients-error">{error}</div>
        )}

        <input
          type="text"
          className="myclients-search"
          placeholder="Search by customer name, phone or service..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="myclients-table-card">
          {loading ? (
            <div className="myclients-loading">
              Loading clients...
            </div>
          ) : (
            <div className="myclients-table-wrap">
              <table className="myclients-table">

                <thead>
                  <tr>
                    <th>Customer Name</th>
                    <th>Phone Number</th>
                    <th>Total Appointments</th>
                    <th>Services</th>
                    <th>History</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedClients.length > 0 ? (
                    paginatedClients.map((client, index) => (
                      <tr key={client.userId || client.phone || index}>
                        <td className="myclients-name">
                          {client.name || "Customer"}
                        </td>

                        <td>{client.phone || "-"}</td>

                        <td>
                          <span className="myclients-count">
                            {client.totalAppointments || client.appointments?.length || 0}
                          </span>
                        </td>

                        <td>{getClientServices(client)}</td>

                        <td>
                          <button
                            type="button"
                            onClick={() => setSelectedClient(client)}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "5px",
                              border: "1px solid #e4d8ca",
                              background: "#f8f3eb",
                              color: "#574438",
                              padding: "6px 11px",
                              borderRadius: "7px",
                              fontSize: "12px",
                              fontWeight: 600,
                              cursor: "pointer",
                            }}
                          >
                            <Eye size={13} /> Details
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="myclients-empty">
                        No clients found
                      </td>
                    </tr>
                  )}
                </tbody>

              </table>
            </div>
          )}

          <Pagination
            totalItems={filteredClients.length}
            pageSize={pageSize}
            currentPage={page}
            onPageChange={setPage}
            label="clients"
          />
        </div>

        {selectedClient && (
          <div className="elora-modal-backdrop" onClick={() => setSelectedClient(null)}>
            <div
              className="elora-modal-box"
              style={{ maxWidth: "520px", padding: "24px" }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 style={{ margin: "0 0 6px", fontFamily: "var(--font-serif)", fontSize: "22px" }}>
                {selectedClient.name || "Client"}
              </h3>
              <p style={{ margin: "0 0 16px", fontSize: "13px", color: "#88766a" }}>
                {selectedClient.phone || "No phone"} {selectedClient.email ? `• ${selectedClient.email}` : ""}
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: "10px", maxHeight: "320px", overflowY: "auto" }}>
                {Array.isArray(selectedClient.appointments) && selectedClient.appointments.length > 0 ? (
                  selectedClient.appointments.map((apt, idx) => (
                    <div
                      key={apt._id || idx}
                      style={{
                        padding: "12px",
                        borderRadius: "10px",
                        background: "#faf7f2",
                        border: "1px solid #eee3d5",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "12px",
                      }}
                    >
                      <div>
                        <strong style={{ display: "block", fontSize: "13.5px", color: "#49372e" }}>
                          {apt.serviceName || "Salon Service"}
                        </strong>
                        <span style={{ fontSize: "12px", color: "#88766a" }}>
                          {apt.date || "N/A"} · {apt.time || "N/A"}
                        </span>
                      </div>
                      <span className={`elora-badge ${(apt.status || "pending").toLowerCase()}`}>
                        {apt.status || "Pending"}
                      </span>
                    </div>
                  ))
                ) : (
                  <p style={{ color: "#88766a", fontSize: "13px" }}>
                    No appointment history details available.
                  </p>
                )}
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "18px" }}>
                <button
                  type="button"
                  className="myclients-refresh"
                  onClick={() => setSelectedClient(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </>
  );
}
