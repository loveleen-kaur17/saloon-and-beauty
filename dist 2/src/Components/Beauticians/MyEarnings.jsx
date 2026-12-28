
import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { getMyAppointments } from "../../services/BeauticianService";
import Pagination from "../Common/Pagination";

export default function MyEarnings() {
  const [appointments, setAppointments] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(
    new Date().toISOString().slice(0, 7)
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 8;

  useEffect(() => {
    fetchEarnings();
  }, []);

  const fetchEarnings = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await getMyAppointments({
        startPoint: 0,
        limit: 500,
      });

      if (res.data.success) {
        setAppointments(res.data.data || []);
      } else {
        setError(res.data.message || "Unable to load earnings");
      }
    } catch (err) {
      console.log("Earnings Error:", err);
      setError(
        err.response?.data?.message || "Unable to load earnings"
      );
    } finally {
      setLoading(false);
    }
  };

  // Only completed appointments are counted as earnings.
  const completedAppointments = appointments.filter(
    (item) => item.status?.toLowerCase() === "completed"
  );

  const getAmount = (item) => {
    return Number(
      item.servicePrice ?? item.serviceId?.price ?? item.serviceId?.servicePrice ?? 0
    ) || 0;
  };

  const toDateKey = (value) => {
    if (!value) return "";
    if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)) {
      return value.slice(0, 10);
    }
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return "";
    return parsed.toISOString().slice(0, 10);
  };

  const totalEarnings = completedAppointments.reduce(
    (total, item) => total + getAmount(item),
    0
  );

  const today = toDateKey(new Date());

  const todayEarnings = completedAppointments
    .filter((item) => toDateKey(item.date) === today)
    .reduce((total, item) => total + getAmount(item), 0);

  const monthlyAppointments = completedAppointments.filter((item) => {
    const key = toDateKey(item.date);
    return key.slice(0, 7) === selectedMonth;
  });

  useEffect(() => {
    setPage(1);
  }, [selectedMonth]);

  const sortedMonthly = [...monthlyAppointments].sort(
    (a, b) => new Date(b.date || 0) - new Date(a.date || 0)
  );
  const paginatedMonthly = sortedMonthly.slice((page - 1) * pageSize, page * pageSize);

  const monthlyEarnings = monthlyAppointments.reduce(
    (total, item) => total + getAmount(item),
    0
  );

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatMoney = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Service-wise earnings
  const serviceEarnings = monthlyAppointments.reduce((result, item) => {
    const serviceName =
      item.serviceId?.serviceName || item.serviceName || "Other Service";

    if (!result[serviceName]) {
      result[serviceName] = {
        count: 0,
        amount: 0,
      };
    }

    result[serviceName].count += 1;
    result[serviceName].amount += getAmount(item);

    return result;
  }, {});

  if (loading) {
    return (
      <div style={{ padding: "30px", color: "#574438" }}>
        Loading earnings...
      </div>
    );
  }

  return (
    <>
      <style>{`
        .me-page {
          width: 100%;
          color: #574438;
        }

        .me-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          flex-wrap: wrap;
          margin-bottom: 25px;
        }

        .me-title {
          font-family: Georgia, serif;
          font-size: 27px;
          margin: 0 0 7px;
        }

        .me-subtitle {
          color: #938477;
          font-size: 14px;
          margin: 0;
        }

        .me-refresh {
          background: #574438;
          color: white;
          border: none;
          padding: 11px 18px;
          border-radius: 6px;
          cursor: pointer;
        }

        .me-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 18px;
          margin-bottom: 25px;
        }

        .me-stat {
          background: white;
          border: 1px solid #eee5d9;
          padding: 22px;
          border-radius: 10px;
          box-shadow: 0 4px 15px rgba(87,68,56,0.04);
        }

        .me-stat p {
          color: #938477;
          font-size: 13px;
          margin: 0 0 13px;
        }

        .me-stat h2 {
          font-family: Georgia, serif;
          font-size: 26px;
          margin: 0;
          color: #574438;
        }

        .me-stat small {
          display: block;
          color: #a39486;
          margin-top: 8px;
          font-size: 12px;
        }

        .me-card {
          background: white;
          border: 1px solid #eee5d9;
          padding: 22px;
          border-radius: 10px;
          margin-bottom: 22px;
        }

        .me-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: 20px;
        }

        .me-card h3 {
          font-family: Georgia, serif;
          font-size: 19px;
          margin: 0;
        }

        .me-month {
          padding: 10px;
          border: 1px solid #e5dbcf;
          border-radius: 6px;
          color: #574438;
          outline: none;
        }

        .me-table-wrapper {
          overflow-x: auto;
        }

        .me-table {
          width: 100%;
          min-width: 650px;
          border-collapse: collapse;
        }

        .me-table th {
          background: #f8f3eb;
          text-align: left;
          padding: 14px 12px;
          font-size: 12px;
          color: #715d4c;
        }

        .me-table td {
          padding: 15px 12px;
          border-bottom: 1px solid #f0ebe5;
          font-size: 13px;
        }

        .me-amount {
          font-weight: 600;
          color: #8c6a3f;
        }

        .me-count {
          background: #f8f3eb;
          padding: 5px 10px;
          border-radius: 20px;
          font-size: 12px;
        }

        .me-empty {
          text-align: center;
          padding: 30px;
          color: #96897d;
        }

        .me-error {
          padding: 13px;
          background: #fff0ed;
          color: #b33c2d;
          border-radius: 6px;
          margin-bottom: 15px;
        }

        .me-note {
          color: #938477;
          font-size: 12px;
          margin-top: 15px;
        }

        @media(max-width: 750px) {
          .me-stats {
            grid-template-columns: 1fr;
          }

          .me-title {
            font-size: 23px;
          }

          .me-card {
            padding: 16px;
          }
        }
      `}</style>

      <div className="me-page">
        <div className="me-header">
          <div>
            <h2 className="me-title">My Earnings</h2>
            <p className="me-subtitle">
              Track your completed services and earnings.
            </p>
          </div>

          <button type="button" className="me-refresh" onClick={fetchEarnings} style={{ display: "inline-flex", alignItems: "center", gap: "7px" }}>
            <RefreshCw size={15} /> Refresh Earnings
          </button>
        </div>

        {error && <div className="me-error">{error}</div>}

        <div className="me-stats">
          <div className="me-stat">
            <p>Total Earnings</p>
            <h2>{formatMoney(totalEarnings)}</h2>
            <small>All completed appointments</small>
          </div>

          <div className="me-stat">
            <p>Today's Earnings</p>
            <h2>{formatMoney(todayEarnings)}</h2>
            <small>Today's completed services</small>
          </div>

          <div className="me-stat">
            <p>Monthly Earnings</p>
            <h2>{formatMoney(monthlyEarnings)}</h2>
            <small>{monthlyAppointments.length} completed appointments</small>
          </div>
        </div>

        {/* Monthly Service Earnings */}
        <div className="me-card">
          <div className="me-card-header">
            <h3>Monthly Earnings by Service</h3>

            <input
              type="month"
              className="me-month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            />
          </div>

          <div className="me-table-wrapper">
            <table className="me-table">
              <thead>
                <tr>
                  <th>Service Name</th>
                  <th>Completed Services</th>
                  <th>Total Earnings</th>
                </tr>
              </thead>

              <tbody>
                {Object.entries(serviceEarnings).length > 0 ? (
                  Object.entries(serviceEarnings).map(
                    ([service, details]) => (
                      <tr key={service}>
                        <td>{service}</td>
                        <td>
                          <span className="me-count">
                            {details.count}
                          </span>
                        </td>
                        <td className="me-amount">
                          {formatMoney(details.amount)}
                        </td>
                      </tr>
                    )
                  )
                ) : (
                  <tr>
                    <td colSpan="3" className="me-empty">
                      No completed services for this month.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Earnings History */}
        <div className="me-card">
          <div className="me-card-header">
            <h3>Earnings History</h3>
            <span className="me-count">
              {monthlyAppointments.length} Records
            </span>
          </div>

          <div className="me-table-wrapper">
            <table className="me-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Service</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Amount</th>
                </tr>
              </thead>

              <tbody>
                {paginatedMonthly.length > 0 ? (
                  paginatedMonthly.map((item) => (
                      <tr key={item._id}>
                        <td>
                          {item.userId?.name || item.name || "Customer"}
                        </td>

                        <td>
                          {item.serviceId?.serviceName ||
                            item.serviceName ||
                            "Service"}
                        </td>

                        <td>{formatDate(item.date)}</td>

                        <td>{item.time || "N/A"}</td>

                        <td className="me-amount">
                          {formatMoney(getAmount(item))}
                        </td>
                      </tr>
                    ))
                ) : (
                  <tr>
                    <td colSpan="5" className="me-empty">
                      No earnings found for this month.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            totalItems={sortedMonthly.length}
            pageSize={pageSize}
            currentPage={page}
            onPageChange={setPage}
            label="records"
          />

          <p className="me-note">
            Earnings are calculated using the service price of completed
            appointments. These figures are not verified payment records.
          </p>
        </div>
      </div>
    </>
  );
}
