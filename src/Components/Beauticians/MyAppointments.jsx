
import { useEffect, useState } from "react";
import {
  getMyAppointments,
  updateAppointmentStatus,
} from "../../services/BeauticianService";

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [filter, setFilter] = useState("All");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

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
  if (status === "Completed") {
    const confirmComplete = window.confirm(
      "Are you sure you want to mark this appointment as Completed?"
    );

    if (!confirmComplete) {
      return;
    }
  }

  try {
    setUpdatingId(id);
    setMessage("");

    const res = await updateAppointmentStatus({
      appointmentId: id,
      status: status,
    });

    if (res.data.success) {
      setMessage("Appointment status updated successfully!");
      getAppointments();
    } else {
      setMessage(res.data.message || "Unable to update appointment.");
    }
  } catch (error) {
    setMessage(
      error.response?.data?.message || "Something went wrong!"
    );
  } finally {
    setUpdatingId(null);
  }
};



  // Filter Appointments
  const filteredAppointments =
    filter === "All"
      ? appointments
      : appointments.filter((item) => item.status === filter);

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
        }

        .myappointment-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 25px;
          flex-wrap: wrap;
        }

        .myappointment-title {
          font-family: Georgia, serif;
          font-size: 27px;
          font-weight: 600;
          color: #574438;
          margin: 0 0 8px;
        }

        .myappointment-subtitle {
          color: #918477;
          font-size: 14px;
          margin: 0;
        }

        .myappointment-refresh {
          background: #574438;
          color: white;
          border: none;
          padding: 11px 19px;
          border-radius: 7px;
          cursor: pointer;
          font-size: 13px;
          transition: 0.3s;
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
          background: #e8f3e8;
          color: #35613b;
        }

        .myappointment-error {
          background: #fff0ed;
          color: #a33c32;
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
          background: #fff0d5;
          color: #92651d;
        }

        .myappointment-status.approved {
          background: #e5efe5;
          color: #35613b;
        }

        .myappointment-status.completed {
          background: #e5efe5;
          color: #35613b;
        }

        .myappointment-status.rejected,
        .myappointment-status.cancelled {
          background: #f8e5e2;
          color: #a33c32;
        }

        .myappointment-actions {
          display: flex;
          align-items: center;
          gap: 7px;
          flex-wrap: wrap;
        }

        .myappointment-btn {
          border: none;
          padding: 8px 11px;
          border-radius: 5px;
          cursor: pointer;
          font-size: 11px;
          font-weight: 600;
          transition: 0.3s;
          white-space: nowrap;
        }

        .myappointment-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .myappointment-approve {
          background: #e5efe5;
          color: #35613b;
        }

        .myappointment-approve:hover {
          background: #d2e5d2;
        }

        .myappointment-reject {
          background: #f8e5e2;
          color: #a33c32;
        }

        .myappointment-reject:hover {
          background: #f1d4cf;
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
            className="myappointment-refresh"
            onClick={fetchAppointments}
            disabled={loading}
          >
            ↻ Refresh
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

        {/* Filters */}
        <div className="myappointment-filters">
          {filters.map((status) => (
            <button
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
                  {filteredAppointments.length > 0 ? (
                    filteredAppointments.map((item) => (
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

                            {item.status === "Pending" && (
                              <>
                                <button
                                  className="myappointment-btn myappointment-approve"
                                  disabled={updatingId === item._id}
                                  onClick={() =>
                                    handleStatus(item, "Approved")
                                  }
                                >
                                  Approve
                                </button>

                                <button
                                  className="myappointment-btn myappointment-reject"
                                  disabled={updatingId === item._id}
                                  onClick={() =>
                                    handleStatus(item, "Rejected")
                                  }
                                >
                                  Reject
                                </button>
                              </>
                            )}

                            {item.status === "Approved" && (
                              <button
                                className="myappointment-btn myappointment-complete"
                                disabled={updatingId === item._id}
                                onClick={() =>
                                  handleStatus(item._id, "Completed")
                                }
                              >
                                Complete
                              </button>
                            )}

                            {["Completed", "Rejected", "Cancelled"].includes(
                              item.status
                            ) && <span>—</span>}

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

        </div>
      </div>
    </>
  );
}
