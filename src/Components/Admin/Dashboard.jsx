
import { useEffect, useState } from "react";
import { GetAdminDashboard } from "../../services/AdminService";

export default function Dashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboard();
  }, []);

  // ================= FETCH DASHBOARD =================

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await GetAdminDashboard();

      if (response.data.success) {
        setDashboardData(response.data.data);
      } else {
        setError(
          response.data.message || "Unable to load dashboard"
        );
      }
    } catch (err) {
      console.log("Dashboard Error:", err);

      setError(
        err.response?.data?.message ||
        "Something went wrong while loading dashboard"
      );
    } finally {
      setLoading(false);
    }
  };

  // ================= LOADING =================

  if (loading) {
    return (
      <>
        <div className="dashboard-message">
          Loading dashboard...
        </div>

        <style>{`
          .dashboard-message {
            padding: 30px;
            color: #6B4F3A;
            background: #FFFCF8;
            border: 1px solid #E9DED1;
            border-radius: 10px;
          }
        `}</style>
      </>
    );
  }

  // ================= ERROR =================

  if (error) {
    return (
      <>
        <div className="dashboard-message dashboard-error">
          <p>{error}</p>
          <button onClick={fetchDashboard}>
            Try Again
          </button>
        </div>

        <style>{`
          .dashboard-message {
            padding: 30px;
            color: #6B4F3A;
            background: #FFFCF8;
            border: 1px solid #E9DED1;
            border-radius: 10px;
          }

          .dashboard-error {
            color: #985B4A;
          }

          .dashboard-error button {
            padding: 9px 16px;
            border: none;
            border-radius: 6px;
            background: #6B4F3A;
            color: white;
            cursor: pointer;
          }
        `}</style>
      </>
    );
  }

  // ================= DASHBOARD DATA =================

  const appointments = dashboardData?.appointments || {};
  const services = dashboardData?.services || {};
  const courses = dashboardData?.courses || {};
  const users = dashboardData?.users || {};

  const cards = [
    {
      title: "Total Appointments",
      value: appointments.total || 0,
      detail: `${appointments.pending || 0} Pending`,
      icon: "📅"
    },
    {
      title: "Total Services",
      value: services.total || 0,
      detail: `${services.active || 0} Active`,
      icon: "✨"
    },
    {
      title: "Total Courses",
      value: courses.total || 0,
      detail: `${courses.active || 0} Active`,
      icon: "🎓"
    },
    {
      title: "Total Users",
      value: users.total || 0,
      detail: `${users.active || 0} Active`,
      icon: "👥"
    }
  ];

  return (
    <>
      <div className="dashboard">

        {/* HEADER */}

        <div className="dashboard-heading">
          <div>
            <h1>Welcome Back, Admin ✨</h1>
            <p>
              Here's what's happening at Beauty & Glow today.
            </p>
          </div>

          <button
            className="dashboard-refresh"
            onClick={fetchDashboard}
          >
            ↻ Refresh
          </button>
        </div>

        {/* DASHBOARD CARDS */}

        <div className="dashboard-cards">
          {cards.map((card, index) => (
            <div className="dashboard-card" key={index}>
              <div className="dashboard-card-top">
                <h3>{card.title}</h3>
                <span>{card.icon}</span>
              </div>

              <h2>{card.value}</h2>
              <p>{card.detail}</p>
            </div>
          ))}
        </div>

        {/* APPOINTMENT OVERVIEW */}

        <div className="dashboard-section">
          <h2>Appointment Overview</h2>

          <div className="overview-grid">
            <div>
              <span>Pending</span>
              <strong>{appointments.pending || 0}</strong>
            </div>

            <div>
              <span>Approved</span>
              <strong>{appointments.approved || 0}</strong>
            </div>

            <div>
              <span>Completed</span>
              <strong>{appointments.completed || 0}</strong>
            </div>

            <div>
              <span>Rejected</span>
              <strong>{appointments.rejected || 0}</strong>
            </div>

            <div>
              <span>Cancelled</span>
              <strong>{appointments.cancelled || 0}</strong>
            </div>
          </div>
        </div>

        {/* SERVICES OVERVIEW */}

        <div className="dashboard-section">
          <h2>Services Overview</h2>

          <div className="overview-grid">
            <div>
              <span>Total Services</span>
              <strong>{services.total || 0}</strong>
            </div>

            <div>
              <span>Active Services</span>
              <strong>{services.active || 0}</strong>
            </div>

            <div>
              <span>Inactive Services</span>
              <strong>{services.inactive || 0}</strong>
            </div>
          </div>
        </div>

        {/* COURSES OVERVIEW */}

        <div className="dashboard-section">
          <h2>Courses Overview</h2>

          <div className="overview-grid">
            <div>
              <span>Total Courses</span>
              <strong>{courses.total || 0}</strong>
            </div>

            <div>
              <span>Active Courses</span>
              <strong>{courses.active || 0}</strong>
            </div>

            <div>
              <span>Inactive Courses</span>
              <strong>{courses.inactive || 0}</strong>
            </div>
          </div>
        </div>

        {/* USERS OVERVIEW */}

        <div className="dashboard-section">
          <h2>Users Overview</h2>

          <div className="overview-grid">
            <div>
              <span>Customers</span>
              <strong>{users.customers || 0}</strong>
            </div>

            <div>
              <span>Students</span>
              <strong>{users.students || 0}</strong>
            </div>

            <div>
              <span>Beauticians</span>
              <strong>{users.beauticians || 0}</strong>
            </div>

            <div>
              <span>Active Users</span>
              <strong>{users.active || 0}</strong>
            </div>

            <div>
              <span>Inactive Users</span>
              <strong>{users.inactive || 0}</strong>
            </div>
          </div>
        </div>

        {/* RECENT APPOINTMENTS */}

        <div className="dashboard-section recent-section">
          <h2>Recent Appointments</h2>

          {dashboardData?.recentAppointments?.length > 0 ? (

            <div className="recent-table-wrapper">
              <table className="recent-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Service</th>
                    <th>Beautician</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {dashboardData.recentAppointments.map((item) => (
                    <tr key={item._id}>
                      <td>
                        {item.name || item.userId?.name || "N/A"}
                      </td>

                      <td>
                        {item.serviceName || "N/A"}
                      </td>

                      <td>
                        {item.beauticianId?.name || "Not Assigned"}
                      </td>

                      <td>{item.date || "N/A"}</td>

                      <td>{item.time || "N/A"}</td>

                      <td>
                        <span
                          className={`status-badge ${String(
                            item.status || "pending"
                          ).toLowerCase()}`}
                        >
                          {item.status || "Pending"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          ) : (
            <p className="empty-message">
              No recent appointments found.
            </p>
          )}
        </div>

      </div>

      {/* ================= CSS ================= */}

      <style>{`

        .dashboard {
          width: 100%;
          min-width: 0;
          color: #493427;
          font-family: Arial, sans-serif;
          box-sizing: border-box;
        }

        .dashboard * {
          box-sizing: border-box;
        }

        /* HEADER */

        .dashboard-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          flex-wrap: wrap;
          margin-bottom: 25px;
        }

        .dashboard-heading h1 {
          font-family: Georgia, serif;
          font-size: clamp(24px, 3vw, 32px);
          line-height: 1.3;
          margin: 0 0 10px;
        }

        .dashboard-heading p {
          color: #8A7A6D;
          line-height: 1.6;
          margin: 0;
        }

        .dashboard-refresh {
          padding: 10px 17px;
          border: 1px solid #B89462;
          border-radius: 6px;
          background: #FFFCF8;
          color: #6B4F3A;
          cursor: pointer;
        }

        .dashboard-refresh:hover {
          background: #F8F1E8;
        }

        /* CARDS */

        .dashboard-cards {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 18px;
        }

        .dashboard-card {
          min-width: 0;
          padding: 22px;
          background: #FFFCF8;
          border: 1px solid #E9DED1;
          border-radius: 12px;
          box-shadow: 0 4px 12px #49342708;
        }

        .dashboard-card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
        }

        .dashboard-card h3 {
          font-size: 14px;
          font-weight: 500;
          line-height: 1.5;
          color: #6B4F3A;
          margin: 0;
        }

        .dashboard-card-top span {
          font-size: 23px;
        }

        .dashboard-card h2 {
          font-family: Georgia, serif;
          font-size: clamp(27px, 3vw, 34px);
          color: #C69C55;
          margin: 18px 0 8px;
        }

        .dashboard-card p {
          color: #8A7A6D;
          font-size: 13px;
          margin: 0;
        }

        /* SECTIONS */

        .dashboard-section {
          margin-top: 25px;
          padding: 24px;
          border-radius: 12px;
          background: #FFFCF8;
          border: 1px solid #E9DED1;
        }

        .dashboard-section h2 {
          font-family: Georgia, serif;
          font-weight: normal;
          font-size: 21px;
          margin: 0 0 20px;
        }

        /* OVERVIEW */

        .overview-grid {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 13px;
        }

        .overview-grid > div {
          display: flex;
          flex-direction: column;
          gap: 10px;
          padding: 17px;
          border-radius: 8px;
          background: #F8F1E8;
        }

        .overview-grid span {
          font-size: 13px;
          color: #806B59;
        }

        .overview-grid strong {
          font-family: Georgia, serif;
          font-size: 25px;
          color: #B89462;
        }

        /* RECENT APPOINTMENTS */

        .recent-table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        .recent-table {
          width: 100%;
          min-width: 650px;
          border-collapse: collapse;
          text-align: left;
        }

        .recent-table th,
        .recent-table td {
          padding: 14px 12px;
          border-bottom: 1px solid #E9DED1;
          font-size: 13px;
          white-space: nowrap;
        }

        .recent-table th {
          color: #6B4F3A;
          background: #F8F1E8;
          font-weight: 600;
        }

        .recent-table td {
          color: #766658;
        }

        /* STATUS */

        .status-badge {
          display: inline-block;
          padding: 5px 10px;
          border-radius: 20px;
          background: #F3E8D7;
          color: #80613C;
          font-size: 12px;
        }

        .status-badge.completed {
          background: #E9E1D5;
          color: #574438;
        }

        .status-badge.rejected,
        .status-badge.cancelled {
          background: #F3E2DC;
          color: #985B4A;
        }

        .status-badge.approved {
          background: #EDE6D8;
          color: #75603D;
        }

        .empty-message {
          color: #8A7A6D;
          font-size: 14px;
        }

        /* RESPONSIVE */

        @media (max-width: 1100px) {
          .dashboard-cards {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .overview-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }

        @media (max-width: 600px) {
          .dashboard-cards {
            grid-template-columns: 1fr;
            gap: 12px;
          }

          .dashboard-card {
            padding: 18px;
          }

          .dashboard-section {
            padding: 16px;
            margin-top: 18px;
          }

          .overview-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 10px;
          }

          .overview-grid > div {
            padding: 13px;
          }

          .dashboard-heading {
            align-items: flex-start;
          }
        }

      `}</style>
    </>
  );
}
