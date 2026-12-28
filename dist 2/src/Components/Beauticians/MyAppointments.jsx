
import { useEffect, useState } from "react";
import { Eye, RefreshCw, Search, Check, X, CheckCircle2 } from "lucide-react";
import {
  getMyAppointments,
  updateAppointmentStatus,
} from "../../services/BeauticianService";
import Pagination from "../Common/Pagination";

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 8;

  useEffect(() => {
    fetchAppointments();
  }, []);

  // Fetch Appointments
  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await getMyAppointments({
        startPoint: 0,
        limit: 100,
      });

      if (res.data.success) {
        setAppointments(res.data.data || []);
      } else {
        setError(res.data.message || "Unable to fetch appointments");
      }
    } catch (err) {
      console.log("Appointment Error:", err);
      setError(
        err.response?.data?.message ||
          "Something went wrong while fetching appointments"
      );
    } finally {
      setLoading(false);
    }
  };

  // Update Appointment Status
  const handleStatus = async (id, status) => {
    try {
      setUpdatingId(id);
      setMessage("");
      setError("");

      const res = await updateAppointmentStatus({
        appointmentId: id,
        status: status,
      });

      if (res.data.success) {
        setMessage(`Appointment marked as ${status}.`);
        setConfirmAction(null);
        if (selectedAppointment?._id === id) {
          setSelectedAppointment((prev) => ({ ...prev, status }));
        }
        await fetchAppointments();
      } else {
        setError(res.data.message || "Unable to update appointment.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong!"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Filter & Search Appointments
  const filteredAppointments = appointments.filter((item) => {
    const matchesFilter = filter === "All" || item.status === filter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (item.userId?.name || item.name || "").toLowerCase().includes(q) ||
      String(item.phone || "").includes(q) ||
      (item.serviceId?.serviceName || item.serviceName || "").toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
  });

  useEffect(() => {
    setPage(1);
  }, [filter, search]);

  const paginatedAppointments = filteredAppointments.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  const filters = [
    "All",
    "Pending",
    "Approved",
    "Rejected",
    "Completed",
    "Cancelled",
  ];

  return (
    <>
      <style>{`
        .myappointment-page {
          width: 100%;
          color: #574438;
          font-family: var(--font-sans);
        }

        .myappointment-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 22px;
          flex-wrap: wrap;
        }

        .myappointment-title {
          font-family: var(--font-serif);
          font-size: 29px;
          font-weight: 500;
          color: #574438;
          margin: 0 0 6px;
        }

        .myappointment-subtitle {
          color: #918477;
          font-size: 14px;
          margin: 0;
        }

        .myappointment-refresh {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          background: #574438;
          color: #fffaf3;
          border: none;
          padding: 10px 18px;
          border-radius: 9px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
          transition: 0.25s;
        }

        .myappointment-refresh:hover {
          background: #80664f;
        }

        .myappointment-filters {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 22px;
        }

        .myappointment-filter {
          padding: 9px 17px;
          border: 1px solid #e8ded1;
          background: white;
          color: #806d5c;
          border-radius: 20px;
          cursor: pointer;
          font-size: 13px;
          transition: 0.3s;
        }

        .myappointment-filter:hover {
          border-color: #b89462;
        }

        .myappointment-filter.active {
          background: #574438;
          color: white;
          border-color: #574438;
        }

        .myappointment-alert {
          padding: 12px 15px;
          border-radius: 7px;
          margin-bottom: 15px;
          font-size: 13px;
        }

        .myappointment-success {
          background: #f2e8d4;
          color: #6e4e1e;
          border: 1px solid rgba(184, 148, 98, 0.3);
        }

        .myappointment-error {
          background: #f7e6e1;
          color: #8e3b2e;
          border: 1px solid rgba(142, 59, 46, 0.22);
        }

        .myappointment-toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 14px;
          flex-wrap: wrap;
          margin-bottom: 18px;
        }

        .myappointment-search-box {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 0 13px;
          height: 40px;
          width: 280px;
          max-width: 100%;
          border: 1px solid #e4d8ca;
          border-radius: 999px;
          background: #fffcf7;
          color: #a77b43;
        }

        .myappointment-search-box input {
          flex: 1;
          border: 0;
          outline: 0;
          background: transparent;
          color: #49372e;
          font-size: 13px;
        }

        .myappointment-table-card {
          background: white;
          border: 1px solid #eee5d9;
          border-radius: 12px;
          padding: 22px;
          box-shadow: 0 4px 15px rgba(87, 68, 56, 0.04);
        }

        .myappointment-table-wrap {
          width: 100%;
          overflow-x: auto;
        }

        .myappointment-table {
          width: 100%;
          min-width: 850px;
          border-collapse: collapse;
          text-align: left;
        }

        .myappointment-table th {
          background: #faf7f2;
          color: #806d5c;
          padding: 14px;
          font-size: 12px;
          font-weight: 600;
          white-space: nowrap;
        }

        .myappointment-table td {
          padding: 15px 14px;
          border-bottom: 1px solid #f1ece5;
          font-size: 13px;
          color: #66584c;
        }

        .myappointment-table tbody tr:hover {
          background: #fdfbf8;
        }

        .myappointment-status {
          display: inline-block;
          padding: 6px 11px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 600;
          white-space: nowrap;
        }

        .myappointment-status.pending {
          background: #fcf3dc;
          color: #8c621c;
        }

        .myappointment-status.approved {
          background: #f2e8d4;
          color: #6e4e1e;
        }

        .myappointment-status.completed {
          background: #e8dccb;
          color: #49372e;
        }

        .myappointment-status.rejected,
        .myappointment-status.cancelled {
          background: #f7e6e1;
          color: #8e3b2e;
        }

        .myappointment-actions {
          display: flex;
          align-items: center;
          gap: 7px;
          flex-wrap: wrap;
        }

        .myappointment-btn {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          border: none;
          padding: 7px 11px;
          border-radius: 7px;
          cursor: pointer;
          font-size: 11.5px;
          font-weight: 600;
          transition: 0.2s;
          white-space: nowrap;
        }

        .myappointment-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .myappointment-view {
          background: #f5e8d8;
          color: #574438;
        }

        .myappointment-view:hover {
          background: #ead5bc;
        }

        .myappointment-approve {
          background: #f2e5cf;
          color: #6b4b1e;
        }

        .myappointment-approve:hover {
          background: #e5d0ab;
        }

        .myappointment-reject {
          background: #f7e6e1;
          color: #8e3b2e;
        }

        .myappointment-reject:hover {
          background: #efd3cb;
        }

        .myappointment-complete {
          background: #574438;
          color: white;
        }

        .myappointment-complete:hover {
          background: #80664f;
        }

        .myappointment-empty {
          text-align: center;
          padding: 35px !important;
          color: #998d81 !important;
        }

        .myappointment-loading {
          text-align: center;
          padding: 40px;
          color: #574438;
        }

        @media(max-width: 600px) {
          .myappointment-title {
            font-size: 23px;
          }

          .myappointment-table-card {
            padding: 14px;
          }

          .myappointment-filter {
            padding: 8px 13px;
            font-size: 12px;
          }
        }
      `}</style>

      <div className="myappointment-page">

        {/* Header */}
        <div className="myappointment-header">
          <div>
            <h2 className="myappointment-title">
              My Appointments
            </h2>

            <p className="myappointment-subtitle">
              Manage your customer appointments.
            </p>
          </div>

          <button
            type="button"
            className="myappointment-refresh"
            onClick={fetchAppointments}
            disabled={loading}
          >
            <RefreshCw size={15} /> Refresh
          </button>
        </div>

        {/* Messages */}
        {message && (
          <div className="myappointment-alert myappointment-success">
            {message}
          </div>
        )}

        {error && (
          <div className="myappointment-alert myappointment-error">
            {error}
          </div>
        )}

        {/* Filters & Search */}
        <div className="myappointment-toolbar">
          <div className="myappointment-filters" style={{ marginBottom: 0 }}>
            {filters.map((status) => (
              <button
                type="button"
                key={status}
                className={`myappointment-filter ${
                  filter === status ? "active" : ""
                }`}
                onClick={() => setFilter(status)}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="myappointment-search-box">
            <Search size={15} />
            <input
              type="text"
              placeholder="Search client, phone or service..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Appointment Table */}
        <div className="myappointment-table-card">

          {loading ? (
            <div className="myappointment-loading">
              Loading appointments...
            </div>
          ) : (
            <div className="myappointment-table-wrap">
              <table className="myappointment-table">

                <thead>
                  <tr>
                    <th>Client</th>
                    <th>Phone</th>
                    <th>Service</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedAppointments.length > 0 ? (
                    paginatedAppointments.map((item) => (
                      <tr key={item._id}>

                        <td>
                          {item.userId?.name ||
                            item.name ||
                            "Customer"}
                        </td>

                        <td>{item.phone || "-"}</td>

                        <td>
                          {item.serviceId?.serviceName ||
                            item.serviceName ||
                            "Service"}
                        </td>

                        <td>{item.date || "-"}</td>

                        <td>{item.time || "-"}</td>

                        <td>
                          <span
                            className={`myappointment-status ${
                              (item.status || "").toLowerCase()
                            }`}
                          >
                            {item.status || "-"}
                          </span>
                        </td>

                        <td>
                          <div className="myappointment-actions">
                            <button
                              type="button"
                              className="myappointment-btn myappointment-view"
                              onClick={() => setSelectedAppointment(item)}
                              title="View details"
                            >
                              <Eye size={13} /> View
                            </button>

                            {item.status === "Pending" && (
                              <>
                                <button
                                  type="button"
                                  className="myappointment-btn myappointment-approve"
                                  disabled={updatingId === item._id}
                                  onClick={() =>
                                    handleStatus(item._id, "Approved")
                                  }
                                >
                                  <Check size={13} /> Approve
                                </button>

                                <button
                                  type="button"
                                  className="myappointment-btn myappointment-reject"
                                  disabled={updatingId === item._id}
                                  onClick={() =>
                                    setConfirmAction({ item, status: "Rejected" })
                                  }
                                >
                                  <X size={13} /> Reject
                                </button>
                              </>
                            )}

                            {item.status === "Approved" && (
                              <button
                                type="button"
                                className="myappointment-btn myappointment-complete"
                                disabled={updatingId === item._id}
                                onClick={() =>
                                  setConfirmAction({ item, status: "Completed" })
                                }
                              >
                                <CheckCircle2 size={13} /> Complete
                              </button>
                            )}
                          </div>
                        </td>

                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="7"
                        className="myappointment-empty"
                      >
                        No appointments found
                      </td>
                    </tr>
                  )}
                </tbody>

              </table>
            </div>
          )}

          <Pagination
            totalItems={filteredAppointments.length}
            pageSize={pageSize}
            currentPage={page}
            onPageChange={setPage}
            label="appointments"
          />

        </div>

        {/* Appointment Detail Modal */}
        {selectedAppointment && (
          <div
            className="elora-modal-backdrop"
            onClick={() => setSelectedAppointment(null)}
          >
            <div
              className="elora-modal-box"
              style={{ maxWidth: "460px", padding: "24px" }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 style={{ margin: "0 0 14px", fontFamily: "var(--font-serif)", fontSize: "22px", color: "#49372e" }}>
                Appointment Details
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "13.5px", color: "#574438" }}>
                <div><strong>Client:</strong> {selectedAppointment.userId?.name || selectedAppointment.name || "Customer"}</div>
                <div><strong>Phone:</strong> {selectedAppointment.phone || selectedAppointment.userId?.phone || "N/A"}</div>
                <div><strong>Email:</strong> {selectedAppointment.userId?.email || "N/A"}</div>
                <div><strong>Service:</strong> {selectedAppointment.serviceId?.serviceName || selectedAppointment.serviceName || "Service"}</div>
                <div><strong>Price:</strong> ₹{Number(selectedAppointment.servicePrice ?? selectedAppointment.serviceId?.price ?? 0).toLocaleString("en-IN")}</div>
                <div><strong>Date & Time:</strong> {selectedAppointment.date || "N/A"} at {selectedAppointment.time || "N/A"}</div>
                <div><strong>Status:</strong> {selectedAppointment.status || "Pending"}</div>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "20px", flexWrap: "wrap" }}>
                {selectedAppointment.status === "Pending" && (
                  <>
                    <button
                      type="button"
                      className="myappointment-btn myappointment-approve"
                      disabled={updatingId === selectedAppointment._id}
                      onClick={() => handleStatus(selectedAppointment._id, "Approved")}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="myappointment-btn myappointment-reject"
                      disabled={updatingId === selectedAppointment._id}
                      onClick={() => setConfirmAction({ item: selectedAppointment, status: "Rejected" })}
                    >
                      Reject
                    </button>
                  </>
                )}
                {selectedAppointment.status === "Approved" && (
                  <button
                    type="button"
                    className="myappointment-btn myappointment-complete"
                    disabled={updatingId === selectedAppointment._id}
                    onClick={() => setConfirmAction({ item: selectedAppointment, status: "Completed" })}
                  >
                    Mark Completed
                  </button>
                )}
                <button
                  type="button"
                  className="myappointment-refresh"
                  onClick={() => setSelectedAppointment(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Confirm Action Modal */}
        {confirmAction && (
          <div
            className="elora-modal-backdrop"
            onClick={() => !updatingId && setConfirmAction(null)}
          >
            <div
              className="elora-modal-box"
              style={{ maxWidth: "390px", padding: "24px", textAlign: "center" }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 style={{ margin: "0 0 10px", fontFamily: "var(--font-serif)", fontSize: "21px", color: "#49372e" }}>
                {confirmAction.status === "Completed" ? "Complete Appointment?" : "Reject Appointment?"}
              </h3>
              <p style={{ margin: "0 0 20px", fontSize: "13.5px", color: "#817060", lineHeight: 1.6 }}>
                Confirm marking the booking for{" "}
                <strong>{confirmAction.item.userId?.name || confirmAction.item.name || "this client"}</strong>{" "}
                as <strong>{confirmAction.status}</strong>?
              </p>
              <div style={{ display: "flex", justifyContent: "center", gap: "10px" }}>
                <button
                  type="button"
                  className="myappointment-btn myappointment-view"
                  disabled={updatingId === confirmAction.item._id}
                  onClick={() => setConfirmAction(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className={`myappointment-btn ${confirmAction.status === "Rejected" ? "myappointment-reject" : "myappointment-complete"}`}
                  disabled={updatingId === confirmAction.item._id}
                  onClick={() => handleStatus(confirmAction.item._id, confirmAction.status)}
                >
                  {updatingId === confirmAction.item._id ? "Updating..." : `Yes, ${confirmAction.status}`}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
