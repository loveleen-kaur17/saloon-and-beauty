
import { useEffect, useState } from "react";
import { getMyAppointments } from "../../services/BeauticianService";

// Get today's date according to local timezone
const getTodayDate = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// Safely get appointment date without UTC date shifting
const getDateKey = (value) => {
  if (!value) return "";

  if (typeof value === "string") {
    const match = value.match(/^(\d{4}-\d{2}-\d{2})/);
    if (match) return match[1];
  }

  const date = new Date(value);

  if (isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export default function MySchedule() {
  const [appointments, setAppointments] = useState([]);
  const [selectedDate, setSelectedDate] = useState(getTodayDate());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await getMyAppointments({
        startPoint: 0,
        limit: 500,
      });

      console.log("My Schedule API Response:", res.data);

      if (res.data.success) {
        setAppointments(res.data.data || []);
      } else {
        setError(res.data.message || "Unable to load schedule");
      }
    } catch (err) {
      console.log("Schedule Error:", err);

      setError(
        err.response?.data?.message || "Unable to load schedule"
      );
    } finally {
      setLoading(false);
    }
  };

  // Show all statuses, including Completed
  const filteredAppointments = appointments
    .filter((item) => getDateKey(item.date) === selectedDate)
    .sort((a, b) => {
      return String(a.time || "").localeCompare(String(b.time || ""));
    });

  const getStatusClass = (status) => {
    switch (status?.toLowerCase()) {
      case "approved":
        return "ms-approved";
      case "completed":
        return "ms-completed";
      case "rejected":
        return "ms-rejected";
      case "cancelled":
        return "ms-cancelled";
      default:
        return "ms-pending";
    }
  };

  const formatTime = (time) => {
    if (!time) return "Not specified";

    const [hours, minutes] = time.split(":");
    const date = new Date();

    date.setHours(Number(hours), Number(minutes || 0));

    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const todayCount = filteredAppointments.length;

  const activeCount = filteredAppointments.filter((item) =>
    ["pending", "approved"].includes(item.status?.toLowerCase())
  ).length;

  const completedCount = filteredAppointments.filter(
    (item) => item.status?.toLowerCase() === "completed"
  ).length;

  if (loading) {
    return (
      <div style={{ padding: "30px", color: "#574438" }}>
        Loading schedule...
      </div>
    );
  }

  return (
    <>
      <style>{`
        .ms-page {
          width: 100%;
          color: #574438;
        }

        .ms-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
          margin-bottom: 25px;
        }

        .ms-title {
          font-family: Georgia, serif;
          font-size: 27px;
          margin: 0 0 7px;
        }

        .ms-subtitle {
          color: #96897d;
          font-size: 14px;
          margin: 0;
        }

        .ms-refresh {
          background: #574438;
          color: white;
          border: none;
          padding: 11px 18px;
          border-radius: 6px;
          cursor: pointer;
        }

        .ms-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 17px;
          margin-bottom: 23px;
        }

        .ms-stat {
          background: white;
          border: 1px solid #eee5d9;
          border-radius: 10px;
          padding: 20px;
        }

        .ms-stat p {
          margin: 0 0 10px;
          font-size: 13px;
          color: #958779;
        }

        .ms-stat h2 {
          margin: 0;
          font-family: Georgia, serif;
          font-size: 27px;
        }

        .ms-filter-card,
        .ms-table-card {
          background: white;
          border: 1px solid #eee5d9;
          border-radius: 10px;
          padding: 22px;
          margin-bottom: 22px;
        }

        .ms-filter-card {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          flex-wrap: wrap;
        }

        .ms-filter-card h3,
        .ms-table-card h3 {
          font-family: Georgia, serif;
          font-size: 18px;
          margin: 0;
        }

        .ms-filter-card input {
          padding: 11px;
          border: 1px solid #e5dbcf;
          border-radius: 6px;
          color: #574438;
          outline: none;
        }

        .ms-table-wrapper {
          overflow-x: auto;
          margin-top: 20px;
        }

        .ms-table {
          width: 100%;
          border-collapse: collapse;
          min-width: 750px;
        }

        .ms-table th {
          background: #f8f3eb;
          color: #715d4c;
          font-size: 12px;
          text-align: left;
          padding: 14px 12px;
          font-weight: 600;
        }

        .ms-table td {
          padding: 15px 12px;
          border-bottom: 1px solid #f0ebe5;
          font-size: 13px;
        }

        .ms-client {
          font-weight: 600;
          color: #574438;
        }

        .ms-status {
          display: inline-block;
          padding: 6px 11px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 600;
        }

        .ms-pending {
          background: #fff4dc;
          color: #a47726;
        }

        .ms-approved {
          background: #e9f2e9;
          color: #47734b;
        }

        .ms-completed {
          background: #e8eff7;
          color: #476b91;
        }

        .ms-rejected,
        .ms-cancelled {
          background: #fcebe8;
          color: #b45a4d;
        }

        .ms-empty {
          text-align: center;
          padding: 35px 15px;
          color: #978a7e;
          font-size: 14px;
        }

        .ms-error {
          padding: 13px;
          background: #fff0ed;
          color: #b33c2d;
          border-radius: 6px;
          margin-bottom: 15px;
        }

        @media(max-width: 700px) {
          .ms-stats {
            grid-template-columns: 1fr;
          }

          .ms-title {
            font-size: 23px;
          }

          .ms-filter-card,
          .ms-table-card {
            padding: 16px;
          }

          .ms-filter-card input {
            width: 100%;
            box-sizing: border-box;
          }
        }
      `}</style>

      <div className="ms-page">
        <div className="ms-header">
          <div>
            <h2 className="ms-title">My Schedule</h2>
            <p className="ms-subtitle">
              Manage your daily appointment schedule.
            </p>
          </div>

          <button className="ms-refresh" onClick={fetchAppointments}>
            ↻ Refresh Schedule
          </button>
        </div>

        {error && <div className="ms-error">{error}</div>}

        <div className="ms-stats">
          <div className="ms-stat">
            <p>Total Appointments</p>
            <h2>{todayCount}</h2>
          </div>

          <div className="ms-stat">
            <p>Active Appointments</p>
            <h2>{activeCount}</h2>
          </div>

          <div className="ms-stat">
            <p>Completed Appointments</p>
            <h2>{completedCount}</h2>
          </div>
        </div>

        <div className="ms-filter-card">
          <h3>Daily Schedule</h3>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>

        <div className="ms-table-card">
          <h3>
            Appointments for{" "}
            {new Date(selectedDate + "T00:00:00").toLocaleDateString(
              "en-IN",
              {
                day: "2-digit",
                month: "long",
                year: "numeric",
              }
            )}
          </h3>

          <div className="ms-table-wrapper">
            <table className="ms-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Client</th>
                  <th>Service</th>
                  <th>Phone</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredAppointments.length > 0 ? (
                  filteredAppointments.map((item) => (
                    <tr key={item._id}>
                      <td>{formatTime(item.time)}</td>

                      <td>
                        <div className="ms-client">
                          {item.userId?.name || item.name || "Customer"}
                        </div>
                      </td>

                      <td>
                        {item.serviceId?.serviceName ||
                          item.serviceName ||
                          "Service"}
                      </td>

                      <td>
                        {item.userId?.phone || item.phone || "N/A"}
                      </td>

                      <td>
                        <span
                          className={`ms-status ${getStatusClass(
                            item.status
                          )}`}
                        >
                          {item.status || "Pending"}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="ms-empty">
                      No appointments scheduled for this date.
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
