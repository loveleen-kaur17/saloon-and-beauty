import { useState, useEffect } from "react";
import {
  CalendarDays,
  Clock,
  CheckCircle2,
  Search,
  Eye,
  Sparkles
} from "lucide-react";
import { allappointment } from "../../services/AdminService";
import Pagination from "../Common/Pagination";
import { toast } from "react-toastify";

export default function ManageAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [loading, setLoading] = useState(false);

  // GET ALL APPOINTMENTS
  const fetchAppointments = async () => {
    try {
      setLoading(true);

      const res = await allappointment({});

      if (res.data.success) {
        setAppointments(res.data.data || []);
      } else {
        toast.error(res.data.message || "Unable to load appointments");
      }
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong while loading appointments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  // SEARCH AND FILTER
  const filteredAppointments = appointments.filter((item) => {
    const searchText = search.toLowerCase().trim();

    const matchesSearch = [
      item.name,
      item.phone,
      item.serviceName,
      item.date,
      item.time
    ].some((value) =>
      String(value || "").toLowerCase().includes(searchText)
    );

    const matchesStatus =
      statusFilter === "All" ||
      item.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const paginatedAppointments = filteredAppointments.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // STATISTICS
  const pendingCount = appointments.filter(
    (a) => a.status === "Pending"
  ).length;

  const approvedCount = appointments.filter(
    (a) => a.status === "Approved"
  ).length;

  const completedCount = appointments.filter(
    (a) => a.status === "Completed"
  ).length;

  // DATE FORMAT
  const formatDate = (date) => {
    if (!date) return "N/A";
    return date;
  };

  // STATUS CLASS
  const getStatusClass = (status) => {
    return (status || "Pending").toLowerCase();
  };

  return (
    <>
      <style>{`

        .manage-appointments,
        .manage-appointments * {
          box-sizing: border-box;
        }

        .manage-appointments {
          width: 100%;
          min-height: 100vh;
          padding: 25px;
          background: #faf7f2;
          color: #49372e;
          font-family: Arial, sans-serif;
        }

        /* HEADER */

        .appointment-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
          margin-bottom: 25px;
        }

        .appointment-header h2 {
          margin: 0 0 8px;
          font-size: 27px;
          color: #49372e;
        }

        .appointment-header p {
          margin: 0;
          color: #88766a;
          font-size: 14px;
        }

        /* STATISTICS */

        .appointment-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
          margin-bottom: 25px;
        }

        .appointment-stat {
          padding: 22px;
          background: white;
          border: 1px solid #eee3d5;
          border-radius: 12px;
          box-shadow: 0 3px 12px rgba(73, 55, 46, 0.05);
        }

        .appointment-stat p {
          margin: 0 0 10px;
          color: #88766a;
          font-size: 14px;
        }

        .appointment-stat h3 {
          margin: 0;
          font-size: 28px;
          color: #a77b45;
        }

        /* MAIN CARD */

        .appointment-card {
          padding: 22px;
          background: white;
          border: 1px solid #eee3d5;
          border-radius: 12px;
          box-shadow: 0 3px 12px rgba(73, 55, 46, 0.05);
        }

        /* TOOLBAR */

        .appointment-toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 14px;
          margin-bottom: 20px;
        }

        .appointment-toolbar h3 {
          margin: 0;
          color: #49372e;
          font-size: 19px;
        }

        .appointment-toolbar-controls {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          flex: 1;
          justify-content: flex-end;
        }

        .appointment-search-wrapper {
          position: relative;
          width: 280px;
          max-width: 100%;
        }

        .appointment-search-icon {
          position: absolute;
          left: 13px;
          top: 50%;
          transform: translateY(-50%);
          color: #a28b76;
          font-size: 17px;
          pointer-events: none;
        }

        .appointment-search {
          width: 100%;
          height: 43px;
          padding: 0 13px 0 39px;
          border: 1px solid #e4d8ca;
          border-radius: 8px;
          background: #fffdf9;
          color: #49372e;
          font-size: 13px;
          outline: none;
          transition: 0.2s;
        }

        .appointment-search:focus {
          border-color: #a77b45;
          box-shadow: 0 0 0 3px rgba(167, 123, 69, 0.12);
        }

        .appointment-search::placeholder {
          color: #aa9b8d;
        }

        .appointment-filter {
          width: 165px;
          height: 43px;
          padding: 0 12px;
          border: 1px solid #e4d8ca;
          border-radius: 8px;
          background: #fffdf9;
          color: #634936;
          font-size: 13px;
          outline: none;
          cursor: pointer;
        }

        .appointment-filter:focus {
          border-color: #a77b45;
          box-shadow: 0 0 0 3px rgba(167, 123, 69, 0.12);
        }

        /* TABLE */

        .appointment-table-wrap {
          width: 100%;
          overflow-x: auto;
        }

        .appointment-table {
          width: 100%;
          min-width: 900px;
          border-collapse: collapse;
          text-align: left;
        }

        .appointment-table thead {
          background: #eee3d5;
        }

        .appointment-table th {
          padding: 15px 14px;
          color: #5a4232;
          font-size: 13px;
          font-weight: 700;
          white-space: nowrap;
        }

        .appointment-table td {
          padding: 15px 14px;
          border-bottom: 1px solid #f0e8df;
          color: #625247;
          font-size: 13px;
          vertical-align: middle;
        }

        .appointment-table tbody tr:last-child td {
          border-bottom: none;
        }

        .appointment-table tbody tr:hover {
          background: #fdfaf6;
        }

        /* CUSTOMER NAME */

        .appointment-customer-name {
          padding: 0;
          border: none;
          background: transparent;
          color: #634936;
          font-size: 13px;
          font-weight: 700;
          text-align: left;
          cursor: pointer;
          transition: 0.2s;
        }

        .appointment-customer-name:hover {
          color: #a77b45;
          text-decoration: underline;
        }

        /* STATUS */

        .appointment-status {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 11px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 700;
          white-space: nowrap;
        }

        .appointment-status::before {
          content: "";
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: currentColor;
        }

        .appointment-status.pending {
          background: #fff3d9;
          color: #936316;
        }

        .appointment-status.approved {
          background: #e6f5e9;
          color: #28743a;
        }

        .appointment-status.completed {
          background: #e3f0fb;
          color: #24649b;
        }

        .appointment-status.rejected,
        .appointment-status.cancelled {
          background: #fdeaea;
          color: #c03939;
        }

        /* ACTIONS */

        .appointment-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .appointment-action-btn {
          width: 42px;
          height: 40px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: none;
          border-radius: 9px;
          cursor: pointer;
          transition: 0.2s;
        }

        .appointment-view {
          background: #f5e8d8;
          color: #654735;
        }

        .appointment-view:hover {
          background: #ead5bc;
          transform: translateY(-2px);
        }

        .appointment-empty {
          padding: 35px !important;
          text-align: center !important;
          color: #88766a !important;
        }

        /* MODAL BACKDROP */

        .appointment-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 15px;
          background: rgba(45, 32, 24, 0.55);
          backdrop-filter: blur(4px);
        }

        /* MODAL */

        .appointment-modal {
          width: 100%;
          max-width: 500px;
          max-height: 85vh;
          overflow-y: auto;
          padding: 20px;
          background: #fffdf9;
          border: 1px solid #eadccc;
          border-radius: 15px;
          box-shadow: 0 12px 35px rgba(40, 25, 15, 0.2);
          animation: appointmentModalAppear 0.25s ease;
        }

        @keyframes appointmentModalAppear {
          from {
            opacity: 0;
            transform: scale(0.96);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .appointment-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin-bottom: 17px;
        }

        .appointment-modal-heading {
          margin: 0;
          color: #634936;
          font-size: 19px;
          font-weight: 700;
        }

        .appointment-modal-subtitle {
          margin: 5px 0 0;
          color: #9b8776;
          font-size: 11px;
        }

        .appointment-modal-close-icon {
          width: 32px;
          height: 32px;
          flex-shrink: 0;
          border: none;
          border-radius: 50%;
          background: #f4e9dc;
          color: #634936;
          font-size: 21px;
          cursor: pointer;
        }

        .appointment-modal-close-icon:hover {
          background: #6b4f3a;
          color: white;
        }

        /* MODAL DETAILS */

        .appointment-modal-details {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }

        .appointment-detail-box {
          min-width: 0;
          padding: 12px;
          background: #fffaf4;
          border: 1px solid #eee2d4;
          border-radius: 10px;
        }

        .appointment-detail-box.full-width {
          grid-column: 1 / -1;
        }

        .appointment-detail-label {
          display: block;
          margin-bottom: 6px;
          color: #a28b76;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.7px;
          text-transform: uppercase;
        }

        .appointment-detail-value {
          display: block;
          color: #49372e;
          font-size: 14px;
          font-weight: 600;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .appointment-price {
          color: #a77b45;
          font-size: 17px;
        }

        /* MODAL FOOTER */

        .appointment-modal-footer {
          display: flex;
          justify-content: flex-end;
          margin-top: 16px;
        }

        .appointment-close {
          padding: 9px 23px;
          border: none;
          border-radius: 7px;
          background: #6b4f3a;
          color: white;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: 0.2s;
        }

        .appointment-close:hover {
          background: #a77b45;
        }

        /* RESPONSIVE */

        @media (max-width: 768px) {
          .manage-appointments {
            padding: 18px;
          }

          .appointment-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
          }

          .appointment-stat {
            padding: 17px;
          }

          .appointment-toolbar {
            align-items: flex-start;
            flex-direction: column;
          }

          .appointment-toolbar-controls {
            width: 100%;
            justify-content: flex-start;
          }

          .appointment-search-wrapper {
            flex: 1;
            width: auto;
          }
        }

        @media (max-width: 480px) {
          .manage-appointments {
            padding: 12px;
          }

          .appointment-header h2 {
            font-size: 22px;
          }

          .appointment-stats {
            grid-template-columns: 1fr;
          }

          .appointment-card {
            padding: 14px;
          }

          .appointment-toolbar-controls {
            flex-direction: column;
            align-items: stretch;
          }

          .appointment-search-wrapper,
          .appointment-filter {
            width: 100%;
          }

          .appointment-modal {
            padding: 15px;
          }

          .appointment-modal-details {
            gap: 8px;
          }

          .appointment-detail-box {
            padding: 10px;
          }

          .appointment-detail-value {
            font-size: 13px;
          }
        }

      `}</style>

      <div className="manage-services-page">

        {/* HEADER — MATCHES SERVICES PAGE */}
        <div className="service-page-header">
          <div>
            <p>View and manage your salon bookings.</p>
            <h2>Appointments</h2>
          </div>
        </div>

        {/* STATISTICS CARDS — MATCHES SERVICES PAGE */}
        <div className="service-stats">
          <div className="service-stat-card elora-stat-row">
            <div className="elora-stat-icon gold">
              <CalendarDays size={22} />
            </div>
            <div>
              <h3>{appointments.length}</h3>
              <p>Total Appointments</p>
            </div>
          </div>

          <div className="service-stat-card elora-stat-row">
            <div className="elora-stat-icon blush">
              <Clock size={22} />
            </div>
            <div>
              <h3>{pendingCount}</h3>
              <p>Pending Appointments</p>
            </div>
          </div>

          <div className="service-stat-card elora-stat-row">
            <div className="elora-stat-icon green">
              <CheckCircle2 size={22} />
            </div>
            <div>
              <h3>{approvedCount}</h3>
              <p>Approved Appointments</p>
            </div>
          </div>
        </div>

        {/* SEARCH AND STATUS FILTER — IDENTICAL TO SERVICES BAR */}
        <div className="service-filter-bar">
          <div className="service-search-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search customer, phone, service..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter appointments by status"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {/* APPOINTMENTS TABLE — IDENTICAL TO SERVICES TABLE */}
        <div className="service-table-wrapper">
          <table className="service-table" style={{ minWidth: "850px" }}>
            <thead>
              <tr>
                <th>#</th>
                <th>Customer</th>
                <th>Phone</th>
                <th>Service</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="service-no-data">
                    Loading appointments...
                  </td>
                </tr>
              ) : paginatedAppointments.length > 0 ? (
                paginatedAppointments.map((item, index) => {
                  const rowNum = (currentPage - 1) * pageSize + index + 1;
                  const toneIdx = index % 4;
                  return (
                    <tr key={item._id}>
                      <td>{rowNum}</td>

                      <td>
                        <button
                          type="button"
                          className="service-name-btn appointment-customer-name"
                          onClick={() => setSelectedAppointment(item)}
                        >
                          {item.name || "N/A"}
                        </button>
                      </td>

                      <td>{item.phone || "N/A"}</td>

                      <td>
                        <span className={`elora-cat-pill tone-${toneIdx}`}>
                          <Sparkles size={12} />
                          {item.serviceName || "N/A"}
                        </span>
                      </td>

                      <td>{formatDate(item.date)}</td>

                      <td>{item.time || "N/A"}</td>

                      <td>
                        <span
                          className={`appointment-status ${getStatusClass(item.status)}`}
                        >
                          {item.status || "Pending"}
                        </span>
                      </td>

                      <td>
                        <div className="service-actions">
                          <button
                            type="button"
                            className="service-action-btn service-view-btn"
                            onClick={() => setSelectedAppointment(item)}
                            title="View Appointment"
                            aria-label="View Appointment"
                          >
                            <Eye size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="8" className="service-no-data">
                    No appointments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          totalItems={filteredAppointments.length}
          pageSize={pageSize}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
          label="appointments"
        />

        {/* APPOINTMENT DETAILS MODAL */}

        {selectedAppointment && (

          <div
            className="appointment-modal-backdrop"
            onClick={() => setSelectedAppointment(null)}
          >

            <div
              className="appointment-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="appointment-modal-title"
              onClick={(e) => e.stopPropagation()}
            >

              {/* MODAL HEADER */}

              <div className="appointment-modal-header">

                <div>
                  <h3
                    className="appointment-modal-heading"
                    id="appointment-modal-title"
                  >
                    Appointment Details
                  </h3>

                  <p className="appointment-modal-subtitle">
                    Beauty & Glow | Booking Information
                  </p>
                </div>

                <button
                  type="button"
                  className="appointment-modal-close-icon"
                  onClick={() => setSelectedAppointment(null)}
                  aria-label="Close modal"
                >
                  &times;
                </button>

              </div>

              {/* DETAILS */}

              <div className="appointment-modal-details">

                <div className="appointment-detail-box">
                  <span className="appointment-detail-label">
                    Customer Name
                  </span>

                  <span className="appointment-detail-value">
                    {selectedAppointment.name || "N/A"}
                  </span>
                </div>

                <div className="appointment-detail-box">
                  <span className="appointment-detail-label">
                    Phone Number
                  </span>

                  <span className="appointment-detail-value">
                    {selectedAppointment.phone || "N/A"}
                  </span>
                </div>

                <div className="appointment-detail-box full-width">
                  <span className="appointment-detail-label">
                    Service Name
                  </span>

                  <span className="appointment-detail-value">
                    {selectedAppointment.serviceName || "N/A"}
                  </span>
                </div>

                <div className="appointment-detail-box">
                  <span className="appointment-detail-label">
                    Service Price
                  </span>

                  <span className="appointment-detail-value appointment-price">
                    {selectedAppointment.servicePrice != null
                      ? `₹${Number(selectedAppointment.servicePrice).toLocaleString("en-IN")}`
                      : "N/A"}
                  </span>
                </div>

                <div className="appointment-detail-box">
                  <span className="appointment-detail-label">
                    Appointment Date
                  </span>

                  <span className="appointment-detail-value">
                    {selectedAppointment.date || "N/A"}
                  </span>
                </div>

                <div className="appointment-detail-box">
                  <span className="appointment-detail-label">
                    Appointment Time
                  </span>

                  <span className="appointment-detail-value">
                    {selectedAppointment.time || "N/A"}
                  </span>
                </div>

                <div className="appointment-detail-box">
                  <span className="appointment-detail-label">
                    Status
                  </span>

                  <span
                    className={`appointment-status ${getStatusClass(selectedAppointment.status)}`}
                  >
                    {selectedAppointment.status || "Pending"}
                  </span>
                </div>

                {selectedAppointment.message && (

                  <div className="appointment-detail-box full-width">
                    <span className="appointment-detail-label">
                      Message
                    </span>

                    <span className="appointment-detail-value">
                      {selectedAppointment.message}
                    </span>
                  </div>

                )}

              </div>

              {/* MODAL FOOTER */}

              <div className="appointment-modal-footer">

                <button
                  type="button"
                  className="appointment-close"
                  onClick={() => setSelectedAppointment(null)}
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
