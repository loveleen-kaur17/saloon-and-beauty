
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, Sparkles, Clock, CheckCircle2, RefreshCw } from "lucide-react";
import {
  getBeauticianDashboard,
  getMyAppointments,
} from "../../services/BeauticianService";

export default function BeauticianDashboard() {
  const [dashboard, setDashboard] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    completed: 0,
    cancelled: 0,
    todayAppointments: 0,
  });

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const [dashboardRes, appointmentRes] = await Promise.all([
        getBeauticianDashboard(),
        getMyAppointments({ startPoint: 0, limit: 5 }),
      ]);

      if (dashboardRes.data.success) {
        setDashboard(dashboardRes.data.data || {});
      }

      if (appointmentRes.data.success) {
        setAppointments(appointmentRes.data.data || []);
      }
    } catch (err) {
      console.log("Dashboard Error:", err);
      setError(
        err.response?.data?.message || "Unable to load dashboard data"
      );
    } finally {
      setLoading(false);
    }
  };

  const navigate = useNavigate();

  const cards = [
    {
      title: "Today's Appointments",
      value: dashboard.todayAppointments || 0,
      description: "Appointments scheduled today",
      icon: <Calendar size={18} />,
      to: "/beautician/schedule",
    },
    {
      title: "Total Appointments",
      value: dashboard.total || 0,
      description: "All assigned appointments",
      icon: <Sparkles size={18} />,
      to: "/beautician/appointments",
    },
    {
      title: "Pending Appointments",
      value: dashboard.pending || 0,
      description: "Waiting for your response",
      icon: <Clock size={18} />,
      to: "/beautician/appointments",
    },
    {
      title: "Completed Services",
      value: dashboard.completed || 0,
      description: "Successfully completed",
      icon: <CheckCircle2 size={18} />,
      to: "/beautician/earnings",
    },
  ];

  if (loading) {
    return (
      <>
        <style>{`
          .beautician-loading {
            padding: 40px;
            text-align: center;
            color: #574438;
            font-size: 15px;
          }
        `}</style>
        <div className="beautician-loading">
          Loading dashboard...
        </div>
      </>
    );
  }

  return (
    <>
      <style>{`
        .beautician-dashboard {
          width: 100%;
          color: #574438;
        }

        .beautician-dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 28px;
        }

        .beautician-title {
          font-size: 27px;
          font-weight: 600;
          color: #574438;
          margin: 0 0 8px;
          font-family: Georgia, serif;
        }

        .beautician-subtitle {
          color: #918477;
          font-size: 14px;
          margin: 0;
        }

        .beautician-refresh-btn {
          background: #574438;
          color: #fff;
          border: none;
          padding: 11px 20px;
          border-radius: 7px;
          cursor: pointer;
          font-size: 13px;
          transition: 0.3s;
        }

        .beautician-refresh-btn:hover {
          background: #80664f;
        }

        .beautician-dashboard-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 20px;
          margin-bottom: 28px;
        }

        .beautician-dashboard-card {
          background: #fff;
          border: 1px solid #eee5d9;
          border-radius: 12px;
          padding: 23px 20px;
          box-shadow: 0 4px 15px rgba(87, 68, 56, 0.04);
          transition: 0.3s;
        }

        .beautician-dashboard-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 7px 20px rgba(87, 68, 56, 0.08);
        }

        .beautician-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 18px;
        }

        .beautician-card-top h3 {
          font-size: 13px;
          font-weight: 500;
          color: #827468;
          margin: 0;
        }

        .beautician-card-icon {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          background: #f8f3eb;
          color: #a17d50;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 19px;
        }

        .beautician-dashboard-card h2 {
          font-size: 30px;
          color: #574438;
          margin: 0 0 8px;
          font-weight: 600;
        }

        .beautician-dashboard-card p {
          color: #a0968c;
          font-size: 12px;
          margin: 0;
        }

        .beautician-recent-card {
          background: #fff;
          border: 1px solid #eee5d9;
          border-radius: 12px;
          padding: 24px;
          box-shadow: 0 4px 15px rgba(87, 68, 56, 0.04);
        }

        .beautician-recent-card h3 {
          font-size: 20px;
          color: #574438;
          font-family: var(--font-serif);
          font-weight: 500;
          margin: 0 0 22px;
        }

        .beautician-table-wrap {
          width: 100%;
          overflow-x: auto;
        }

        .beautician-table {
          width: 100%;
          min-width: 650px;
          border-collapse: collapse;
          text-align: left;
        }

        .beautician-table th {
          background: #faf7f2;
          color: #806d5c;
          padding: 14px 16px;
          font-size: 12px;
          font-weight: 600;
          border-bottom: 1px solid #eee5d9;
        }

        .beautician-table td {
          padding: 16px;
          font-size: 13px;
          color: #66584c;
          border-bottom: 1px solid #f1ece5;
        }

        .beautician-table tbody tr:hover {
          background: #fdfbf8;
        }

        .beautician-status {
          display: inline-block;
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 600;
          background: #f3eadc;
          color: #574438;
          white-space: nowrap;
        }

        .beautician-status.pending {
          background: #fcf3dc;
          color: #8c621c;
        }

        .beautician-status.approved {
          background: #f2e8d4;
          color: #6e4e1e;
        }

        .beautician-status.completed {
          background: #e8dccb;
          color: #49372e;
        }

        .beautician-status.rejected,
        .beautician-status.cancelled {
          background: #f7e6e1;
          color: #8e3b2e;
        }

        .beautician-empty {
          text-align: center;
          padding: 30px !important;
          color: #998d81 !important;
        }

        .beautician-dashboard-error {
          background: #fff1ef;
          color: #b42318;
          padding: 12px 15px;
          border-radius: 8px;
          margin-bottom: 18px;
          font-size: 13px;
        }

        @media (max-width: 1100px) {
          .beautician-dashboard-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 600px) {
          .beautician-dashboard-header {
            align-items: flex-start;
          }

          .beautician-title {
            font-size: 23px;
          }

          .beautician-dashboard-grid {
            grid-template-columns: 1fr;
            gap: 13px;
          }

          .beautician-dashboard-card {
            padding: 19px;
          }

          .beautician-recent-card {
            padding: 17px;
          }

          .beautician-refresh-btn {
            padding: 9px 12px;
          }
        }
      `}</style>

      <div className="beautician-dashboard">

        <div className="beautician-dashboard-header">
          <div>
            <h2 className="beautician-title">Dashboard</h2>
            <p className="beautician-subtitle">
              Here is your daily work overview.
            </p>
          </div>

          <button
            type="button"
            className="beautician-refresh-btn"
            onClick={fetchDashboard}
            style={{ display: "inline-flex", alignItems: "center", gap: "7px" }}
          >
            <RefreshCw size={15} /> Refresh
          </button>
        </div>

        {error && (
          <div className="beautician-dashboard-error">
            {error}
          </div>
        )}

        <div className="beautician-dashboard-grid">
          {cards.map((card, index) => (
            <button
              type="button"
              className="beautician-dashboard-card"
              key={index}
              onClick={() => navigate(card.to)}
              style={{ textAlign: "left", cursor: "pointer", width: "100%" }}
            >
              <div className="beautician-card-top">
                <h3>{card.title}</h3>
                <div className="beautician-card-icon">
                  {card.icon}
                </div>
              </div>

              <h2>{card.value}</h2>
              <p>{card.description}</p>
            </button>
          ))}
        </div>

        <div className="beautician-recent-card">
          <h3>Recent Appointments</h3>

          <div className="beautician-table-wrap">
            <table className="beautician-table">
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Service</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {appointments.length > 0 ? (
                  appointments.map((item) => (
                    <tr key={item._id}>
                      <td>
                        {item.userId?.name || item.name || "Customer"}
                      </td>

                      <td>
                        {item.serviceId?.serviceName ||
                          item.serviceName ||
                          "Service"}
                      </td>

                      <td>{item.date || "-"}</td>
                      <td>{item.time || "-"}</td>

                      <td>
                        <span
                          className={`beautician-status ${(item.status || "").toLowerCase()}`}
                        >
                          {item.status || "-"}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="beautician-empty">
                      No appointments found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </>
  );
}
