
import { useEffect, useState } from "react";
import { getMyClients } from "../../services/BeauticianService";

export default function MyClients() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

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

  const filteredClients = clients.filter((client) => {
    const name = client.name || "";
    const phone = client.phone || "";

    return (
      name.toLowerCase().includes(search.toLowerCase()) ||
      phone.includes(search)
    );
  });

  return (
    <>
      <style>{`
        .myclients-page {
          width: 100%;
          color: #574438;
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
          font-family: Georgia, serif;
          font-size: 27px;
          font-weight: 600;
          margin: 0 0 8px;
        }

        .myclients-subtitle {
          color: #918477;
          font-size: 14px;
          margin: 0;
        }

        .myclients-refresh {
          background: #574438;
          color: white;
          border: none;
          padding: 11px 19px;
          border-radius: 7px;
          cursor: pointer;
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
            className="myclients-refresh"
            onClick={fetchClients}
            disabled={loading}
          >
            ↻ Refresh
          </button>
        </div>

        {error && (
          <div className="myclients-error">{error}</div>
        )}

        <input
          type="text"
          className="myclients-search"
          placeholder="Search by customer name or phone..."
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
                  </tr>
                </thead>

                <tbody>
                  {filteredClients.length > 0 ? (
                    filteredClients.map((client, index) => (
                      <tr key={client.userId || client.phone || index}>
                        <td className="myclients-name">
                          {client.name || "Customer"}
                        </td>

                        <td>{client.phone || "-"}</td>

                        <td>
                          <span className="myclients-count">
                            {client.totalAppointments || 0}
                          </span>
                        </td>

                        <td>
                          {Array.isArray(client.services)
                            ? client.services.join(", ")
                            : client.services || "-"}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="myclients-empty">
                        No clients found
                      </td>
                    </tr>
                  )}
                </tbody>

              </table>
            </div>
          )}
        </div>

      </div>
    </>
  );
}
