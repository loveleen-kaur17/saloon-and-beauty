
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import {
  CalendarDays,
  Users,
  Scissors,
  GraduationCap,
  RefreshCw,
  Clock,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Eye,
  MoreHorizontal,
  Sparkles,
  BriefcaseBusiness,
  UserRound,
  ArrowUpRight,
  BarChart3
} from "lucide-react";

import { GetAdminDashboard } from "../../services/AdminService";

const STATUS_CONFIG = [
  { label: "Pending", color: "#D9A441", icon: Clock },
  { label: "Approved", color: "#78966B", icon: CheckCircle2 },
  { label: "Completed", color: "#A17A4E", icon: CheckCircle2 },
  { label: "Rejected", color: "#C46F65", icon: XCircle },
  { label: "Cancelled", color: "#99918B", icon: XCircle }
];

const numberValue = (value) => Number(value) || 0;

const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const getCustomerName = (item) =>
  item?.name || item?.userId?.name || "Customer";

const getStatusClass = (status) =>
  (status || "Pending").toLowerCase().replace(/\s+/g, "-");

const normalizeStatus = (status) =>
  (status || "Pending").toLowerCase().trim();

function DonutChart({ data, total }) {
  const radius = 65;
  const circumference = 2 * Math.PI * radius;

  let offset = 0;

  const segments = data.map((item) => {
    const length = total > 0
      ? (item.value / total) * circumference
      : 0;

    const current = { ...item, length, offset };
    offset += length;

    return current;
  });

  return (
    <div className="elora-donut-wrap">
      <svg viewBox="0 0 190 190" className="elora-donut">
        <circle
          cx="95"
          cy="95"
          r={radius}
          fill="none"
          stroke="#EFE5D8"
          strokeWidth="19"
        />

        {segments.map((item) => (
          <circle
            key={item.label}
            cx="95"
            cy="95"
            r={radius}
            fill="none"
            stroke={item.color}
            strokeWidth="19"
            strokeDasharray={`${item.length} ${circumference}`}
            strokeDashoffset={-item.offset}
            transform="rotate(-90 95 95)"
            strokeLinecap="butt"
          />
        ))}

        <circle cx="95" cy="95" r="48" fill="#FFFCF7" />

        <text
          x="95"
          y="91"
          textAnchor="middle"
          className="elora-donut-number"
        >
          {total}
        </text>

        <text
          x="95"
          y="110"
          textAnchor="middle"
          className="elora-donut-label"
        >
          APPOINTMENTS
        </text>
      </svg>

      <div className="elora-donut-legend">
        {data.map((item) => (
          <div className="elora-legend-row" key={item.label}>
            <span
              className="elora-legend-dot"
              style={{ background: item.color }}
            />
            <span>{item.label}</span>
            <strong>{item.value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

function Dashboard() {
  const dashboardRef = useRef(null);

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("All");

  const getDashboardData = async (refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await GetAdminDashboard();

      if (response?.data?.success) {
        setDashboardData(response.data.data || {});
      } else {
        setError("Unable to load dashboard data.");
      }
    } catch (err) {
      console.error("Dashboard Error:", err);
      setError("Something went wrong while loading dashboard.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    getDashboardData();
  }, []);

  useEffect(() => {
    if (loading || !dashboardData || !dashboardRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".dashboard-topbar, .welcome-box", {
        opacity: 0,
        y: 18,
        duration: 0.6,
        stagger: 0.12,
        ease: "power3.out"
      });

      gsap.from(".stat-card", {
        opacity: 0,
        y: 20,
        duration: 0.5,
        stagger: 0.08,
        delay: 0.15,
        ease: "power2.out"
      });

      gsap.from(".dashboard-panel", {
        opacity: 0,
        y: 18,
        duration: 0.5,
        stagger: 0.1,
        delay: 0.2,
        ease: "power2.out"
      });
    }, dashboardRef);

    return () => ctx.revert();
  }, [loading, dashboardData]);

  const appointments = dashboardData?.appointments || {};
  const services = dashboardData?.services || {};
  const courses = dashboardData?.courses || {};
  const users = dashboardData?.users || {};

  const recentAppointments = Array.isArray(
    dashboardData?.recentAppointments
  )
    ? dashboardData.recentAppointments
    : [];

  const appointmentTotal = numberValue(appointments.total);

  const appointmentStatuses = STATUS_CONFIG.map((item) => ({
    ...item,
    value: numberValue(appointments[item.label.toLowerCase()])
  }));

  const filteredAppointments = useMemo(() => {
    if (selectedStatus === "All") return recentAppointments;

    return recentAppointments.filter(
      (item) =>
        normalizeStatus(item.status) === normalizeStatus(selectedStatus)
    );
  }, [recentAppointments, selectedStatus]);

  const handleStatusClick = (status) => {
    setSelectedStatus((current) =>
      current === status ? "All" : status
    );
  };

  const statCards = [
    {
      title: "Total Appointments",
      value: appointmentTotal,
      subtitle: `${numberValue(appointments.pending)} pending appointments`,
      icon: CalendarDays
    },
    {
      title: "Total Services",
      value: numberValue(services.total),
      subtitle: `${numberValue(services.active)} active services`,
      icon: Scissors
    },
    {
      title: "Total Courses",
      value: numberValue(courses.total),
      subtitle: `${numberValue(courses.active)} active courses`,
      icon: GraduationCap
    },
    {
      title: "Total Users",
      value: numberValue(users.total),
      subtitle: `${numberValue(users.active)} active users`,
      icon: Users
    }
  ];

  const businessStats = [
    {
      title: "Customers",
      value: numberValue(users.customers),
      icon: Users
    },
    {
      title: "Beauticians",
      value: numberValue(users.beauticians),
      icon: Scissors
    },
    {
      title: "Students",
      value: numberValue(users.students),
      icon: GraduationCap
    }
  ];

  const appointmentChartData = appointmentStatuses.map((item) => ({
    label: item.label,
    value: item.value,
    color: item.color
  }));

  const businessChartData = [
    {
      label: "Customers",
      value: numberValue(users.customers),
      color: "#8A6847"
    },
    {
      label: "Beauticians",
      value: numberValue(users.beauticians),
      color: "#C39A5E"
    },
    {
      label: "Students",
      value: numberValue(users.students),
      color: "#E1C99F"
    }
  ];

  const businessTotal = businessChartData.reduce(
    (sum, item) => sum + item.value,
    0
  );

  if (loading) {
    return (
      <>
        <style>{dashboardCSS}</style>
        <div className="dashboard-loading">
          <div className="loader-circle" />
          <h3>Preparing your dashboard</h3>
          <p>Loading your Elora business insights...</p>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <style>{dashboardCSS}</style>
        <div className="dashboard-error">
          <div className="error-icon">
            <RefreshCw size={25} />
          </div>
          <h3>Something went wrong</h3>
          <p>{error}</p>
          <button onClick={() => getDashboardData()}>
            Try Again
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{dashboardCSS}</style>

      <div className="elora-dashboard" ref={dashboardRef}>
        {/* TOP BAR */}
        <div className="dashboard-topbar">
          <div>
            <span className="dashboard-eyebrow">
              ELORA BEAUTY ACADEMY
            </span>
            <h2>Dashboard</h2>
            <p>Welcome to your academy overview.</p>
          </div>

          <button
            className="refresh-btn"
            onClick={() => getDashboardData(true)}
            disabled={refreshing}
          >
            <RefreshCw
              size={16}
              className={refreshing ? "spinning" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* WELCOME BANNER */}
        <section className="welcome-box">
          <div className="welcome-content">
            <span className="welcome-tag">
              <Sparkles size={14} />
              WELCOME TO ELORA
            </span>

            <h1>
              Welcome Back,
              <br />
              <span>Admin!</span>
            </h1>

            <p>
              Manage your salon and academy with ease.
            </p>

            <button
              className="welcome-btn"
              onClick={() =>
                document
                  .getElementById("elora-dashboard-overview")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Go to Dashboard
              <ArrowUpRight size={16} />
            </button>
          </div>

          <div className="welcome-logo-wrap">
            <img
              src="/images/Logo.png"
              alt="Elora Beauty Academy"
              className="welcome-logo"
            />
          </div>

          <div className="welcome-decoration">
            <span>✦</span>
            <span>✧</span>
            <span>✦</span>
          </div>
        </section>

        {/* STATISTICS */}
        <div
          className="section-heading"
          id="elora-dashboard-overview"
        >
          <div>
            <span className="section-small">OVERVIEW</span>
            <h3>Your Academy at a Glance</h3>
          </div>
          <Sparkles size={19} className="overview-decoration" />
        </div>

        <div className="stats-grid">
          {statCards.map((item, index) => {
            const Icon = item.icon;

            return (
              <div className="stat-card" key={item.title}>
                <div className="stat-icon">
                  <Icon size={23} />
                </div>

                <div className="stat-info">
                  <p>{item.title}</p>
                  <h2>
                    {item.value.toLocaleString("en-IN")}
                  </h2>
                  <span>{item.subtitle}</span>
                </div>

                <span className="stat-card-number">
                  0{index + 1}
                </span>

                <ArrowUpRight
                  className="stat-corner"
                  size={17}
                />
              </div>
            );
          })}
        </div>

        {/* MAIN DASHBOARD CONTENT */}
        <div className="dashboard-middle">
          {/* RECENT APPOINTMENTS */}
          <section className="dashboard-panel appointment-panel">
            <div className="panel-heading">
              <div>
                <span className="section-small">
                  YOUR DAILY BOOKINGS
                </span>
                <h3>Recent Appointments</h3>
                <p className="panel-subtitle">
                  Keep track of your latest bookings.
                </p>
              </div>

              <div className="panel-icon">
                <CalendarDays size={21} />
              </div>
            </div>

            <div className="appointment-filter-heading">
              <h4>Appointment Status</h4>
              <span>{filteredAppointments.length} Records</span>
            </div>

            <div className="status-filter-grid">
              <button
                className={`status-filter-card ${
                  selectedStatus === "All" ? "active" : ""
                }`}
                onClick={() => setSelectedStatus("All")}
              >
                <span className="filter-dot all-dot" />
                <span>All</span>
                <strong>{appointmentTotal}</strong>
              </button>

              {appointmentStatuses.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.label}
                    className={`status-filter-card ${
                      selectedStatus === item.label ? "active" : ""
                    }`}
                    onClick={() => handleStatusClick(item.label)}
                  >
                    <span
                      className="filter-dot"
                      style={{ background: item.color }}
                    />
                    <span>{item.label}</span>
                    <strong>{item.value}</strong>
                    <Icon size={13} className="filter-icon" />
                  </button>
                );
              })}
            </div>

            <div className="appointment-list-heading">
              <div>
                <span className="section-small">
                  LATEST ACTIVITY
                </span>
                <h4>
                  {selectedStatus === "All"
                    ? "Recent Bookings"
                    : `${selectedStatus} Bookings`}
                </h4>
              </div>
            </div>

            {filteredAppointments.length > 0 ? (
              <div className="table-responsive">
                <table className="appointment-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Customer</th>
                      <th>Service</th>
                      <th>Date & Time</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredAppointments.map((item, index) => (
                      <tr key={item._id || index}>
                        <td>{index + 1}</td>

                        <td>
                          <div className="customer-cell">
                            <div className="customer-avatar">
                              {getCustomerName(item)
                                .charAt(0)
                                .toUpperCase()}
                            </div>
                            <span>{getCustomerName(item)}</span>
                          </div>
                        </td>

                        <td>{item.serviceName || "—"}</td>

                        <td>
                          <div className="date-cell">
                            <span>{formatDate(item.date)}</span>
                            <small>{item.time || "Time not set"}</small>
                          </div>
                        </td>

                        <td>
                          <span
                            className={`appointment-status ${getStatusClass(
                              item.status
                            )}`}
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
              <div className="empty-appointments">
                <CalendarDays size={30} />
                <h4>No Appointments Found</h4>
                <p>
                  No matching records are available in recent appointments.
                </p>
              </div>
            )}

            {selectedStatus !== "All" && (
              <button
                className="overview-reset-btn"
                onClick={() => setSelectedStatus("All")}
              >
                <RefreshCw size={13} />
                Show All Appointments
              </button>
            )}

            <div className="appointment-panel-footer">
              <Sparkles size={14} />
              Every detail matters at Elora.
            </div>
          </section>

          {/* BUSINESS INSIGHTS */}
          <section className="dashboard-panel insights-panel">
            <div className="panel-heading">
              <div>
                <span className="section-small">
                  OUR COMMUNITY
                </span>
                <h3>Business Insights</h3>
                <p className="panel-subtitle">
                  Your academy community at a glance.
                </p>
              </div>

              <div className="panel-icon">
                <TrendingUp size={20} />
              </div>
            </div>

            <div className="business-stat-list">
              {businessStats.map((item) => {
                const Icon = item.icon;

                return (
                  <div className="business-stat" key={item.title}>
                    <div className="business-stat-left">
                      <div className="business-stat-icon">
                        <Icon size={18} />
                      </div>
                      <span>{item.title}</span>
                    </div>

                    <strong>
                      {item.value.toLocaleString("en-IN")}
                    </strong>
                  </div>
                );
              })}
            </div>

            <div className="insights-chart-card">
              <div className="chart-card-heading">
                <div>
                  <span className="chart-kicker">
                    COMMUNITY BREAKDOWN
                  </span>
                  <h4>Member Overview</h4>
                </div>
                <BarChart3 size={19} />
              </div>

              <DonutChart
                data={businessChartData}
                total={businessTotal}
              />
            </div>

            <div className="insights-note">
              <Sparkles size={16} />
              <span>
                Growing together, one beautiful experience at a time.
              </span>
            </div>
          </section>
        </div>

        {/* SECONDARY STATISTICS */}
        <div className="secondary-grid">
          {[
            {
              title: "Active Services",
              value: numberValue(services.active),
              icon: BriefcaseBusiness
            },
            {
              title: "Active Courses",
              value: numberValue(courses.active),
              icon: GraduationCap
            },
            {
              title: "Active Users",
              value: numberValue(users.active),
              icon: UserRound
            }
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div className="secondary-card" key={item.title}>
                <div className="secondary-icon">
                  <Icon size={21} />
                </div>

                <div>
                  <span>{item.title}</span>
                  <h3>{item.value.toLocaleString("en-IN")}</h3>
                </div>

                <ArrowUpRight
                  className="secondary-arrow"
                  size={18}
                />
              </div>
            );
          })}
        </div>

        <div className="dashboard-quote">
          <Sparkles size={15} />
          <span>Making every visit a beautiful experience.</span>
          <Sparkles size={15} />
        </div>
      </div>
    </>
  );
}

const dashboardCSS = `
.elora-dashboard {
  --cream: #FBF4E9;
  --card: #FFFCF7;
  --brown: #493020;
  --deep: #392316;
  --gold: #B58A3F;
  --gold-light: #E6C995;
  --muted: #8F7C69;

  min-height: 100%;
  padding: 25px 24px 28px;
  color: var(--deep);
  background: #FBF4E9;
  overflow: hidden;
  font-family: Arial, sans-serif;
}

.elora-dashboard * {
  box-sizing: border-box;
}

.dashboard-topbar,
.panel-heading,
.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
}

.dashboard-topbar {
  margin-bottom: 20px;
}

.dashboard-eyebrow,
.section-small {
  display: block;
  color: #A47C43;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.6px;
  margin-bottom: 7px;
}

.dashboard-topbar h2 {
  margin: 0 0 5px;
  color: var(--deep);
  font: 500 27px Georgia, serif;
}

.dashboard-topbar p,
.panel-subtitle {
  margin: 0;
  color: #92806D;
  font-size: 12px;
}

.refresh-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 11px 16px;
  color: #705137;
  background: #FFFCF7;
  border: 1px solid #E0CBAE;
  border-radius: 9px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: .25s ease;
}

.refresh-btn:hover:not(:disabled) {
  color: white;
  background: #493020;
}

.refresh-btn:disabled {
  opacity: .65;
  cursor: not-allowed;
}

.spinning {
  animation: elora-spin .8s linear infinite;
}

@keyframes elora-spin {
  to { transform: rotate(360deg); }
}

/* WELCOME BANNER */

.welcome-box {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1.15fr;
  align-items: center;
  min-height: 245px;
  padding: 27px 38px;
  margin-bottom: 27px;
  overflow: hidden;
  border: 1px solid #E5D0B1;
  border-radius: 15px;
  background:
    radial-gradient(circle at 75% 50%, rgba(255,255,255,.65), transparent 35%),
    linear-gradient(110deg, #F1E1CA, #FFF5E7 57%, #EAD5B8);
  box-shadow: 0 7px 20px rgba(73,48,32,.06);
}

.welcome-box::before {
  content: "";
  position: absolute;
  inset: 8px;
  border: 1px solid rgba(177,139,79,.25);
  border-radius: 10px;
  pointer-events: none;
}

.welcome-content {
  position: relative;
  z-index: 2;
}

.welcome-tag {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: #9B713A;
  font-size: 9px;
  letter-spacing: 1.5px;
  font-weight: 700;
  margin-bottom: 12px;
}

.welcome-content h1 {
  margin: 0 0 10px;
  color: #3F2819;
  font: 500 37px Georgia, serif;
  line-height: 1.12;
}

.welcome-content h1 span {
  color: #B18A4F;
  font-size: 43px;
  font-style: italic;
}

.welcome-content p {
  margin: 0;
  color: #79634E;
  font: italic 14px Georgia, serif;
}

.welcome-btn {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  margin-top: 20px;
  padding: 11px 17px;
  color: #FFF9EF;
  background: linear-gradient(135deg, #A87520, #C49339);
  border: 0;
  border-radius: 25px;
  font: 500 12px Georgia, serif;
  cursor: pointer;
  transition: .25s ease;
  box-shadow: 0 4px 10px rgba(127,86,29,.18);
}

.welcome-btn:hover {
  background: #493020;
  transform: translateY(-2px);
}

.welcome-logo-wrap {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-width: 0;
  height: 190px;
}

.welcome-logo {
  display: block;
  width: 100%;
  max-width: 350px;
  height: 180px;
  object-fit: contain;
  object-position: center;
  mix-blend-mode: multiply;
  filter: drop-shadow(0 4px 5px rgba(73,48,32,.08));
}

.welcome-decoration {
  position: absolute;
  inset: 0;
  pointer-events: none;
  color: #C19A5B;
}

.welcome-decoration span {
  position: absolute;
  font-size: 22px;
  opacity: .65;
}

.welcome-decoration span:nth-child(1) {
  top: 20px;
  right: 28%;
}

.welcome-decoration span:nth-child(2) {
  bottom: 25px;
  left: 48%;
}

.welcome-decoration span:nth-child(3) {
  top: 50%;
  right: 15px;
}

/* SECTION */

.section-heading {
  margin-bottom: 15px;
}

.section-heading h3,
.panel-heading h3 {
  margin: 0;
  color: #432C1D;
  font: 500 20px Georgia, serif;
}

.overview-decoration {
  color: #B58A3F;
}

/* STAT CARDS */

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 19px;
}

.stat-card {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  min-height: 112px;
  padding: 17px 14px;
  overflow: hidden;
  background: linear-gradient(145deg, #FFFCF7, #F8EFE3);
  border: 1px solid #E9DCC9;
  border-radius: 13px;
  box-shadow: 0 3px 9px rgba(73,48,32,.035);
  transition: .25s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  border-color: #C8A675;
  box-shadow: 0 9px 19px rgba(73,48,32,.09);
}

.stat-icon {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  color: #684522;
  background: #F1E0C7;
  border-radius: 50%;
}

.stat-info {
  position: relative;
  z-index: 1;
  min-width: 0;
}

.stat-info p {
  margin: 0 0 5px;
  color: #806B57;
  font-size: 10px;
  line-height: 1.4;
}

.stat-info h2 {
  margin: 0 0 4px;
  color: #3F2819;
  font: 500 27px Georgia, serif;
}

.stat-info > span {
  display: block;
  color: #9A8978;
  font-size: 9px;
  line-height: 1.4;
}

.stat-card-number {
  position: absolute;
  right: 9px;
  bottom: -7px;
  color: #EFE3D3;
  font: 600 30px Georgia, serif;
}

.stat-corner {
  position: absolute;
  top: 10px;
  right: 10px;
  color: #B58A3F;
  opacity: 0;
  transition: .25s;
}

.stat-card:hover .stat-corner {
  opacity: 1;
}

/* MAIN PANELS */

.dashboard-middle {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(290px, .85fr);
  align-items: stretch;
  gap: 17px;
  margin-bottom: 18px;
}

.dashboard-panel {
  min-width: 0;
  padding: 20px;
  background: #FFFCF7;
  border: 1px solid #E9DDCE;
  border-radius: 14px;
  box-shadow: 0 4px 14px rgba(73,48,32,.035);
  transition: .25s ease;
}

.dashboard-panel:hover {
  border-color: #D9C2A2;
}

.panel-heading {
  margin-bottom: 18px;
}

.panel-heading h3 {
  margin-bottom: 6px;
}

.panel-icon {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 41px;
  height: 41px;
  color: #805B32;
  background: #F1E4D2;
  border-radius: 50%;
}

/* APPOINTMENT FILTERS */

.appointment-filter-heading,
.appointment-list-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.appointment-filter-heading h4,
.appointment-list-heading h4 {
  margin: 0;
  color: #493020;
  font: 500 16px Georgia, serif;
}

.appointment-filter-heading > span {
  padding: 6px 10px;
  color: #876542;
  background: #F3E8D9;
  border-radius: 20px;
  font-size: 9px;
}

.status-filter-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 7px;
  margin-bottom: 20px;
}

.status-filter-card {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  padding: 9px 8px;
  color: #79695A;
  background: #FFFCF7;
  border: 1px solid #E8DCCB;
  border-radius: 8px;
  text-align: left;
  cursor: pointer;
  transition: .2s ease;
}

.status-filter-card:hover {
  border-color: #C7A77F;
}

.status-filter-card.active {
  color: #FFF8EF;
  background: #493020;
  border-color: #493020;
}

.status-filter-card > span:nth-child(2) {
  overflow: hidden;
  font-size: 9px;
  text-overflow: ellipsis;
}

.status-filter-card strong {
  margin-left: auto;
  color: #493020;
  font-size: 10px;
}

.status-filter-card.active strong {
  color: #F5DFC0;
}

.filter-dot {
  flex-shrink: 0;
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.all-dot {
  background: #B58A3F;
}

.filter-icon {
  display: none;
  flex-shrink: 0;
}

.status-filter-card.active .filter-icon {
  display: block;
  color: #E8CDA8;
}

.appointment-list-heading {
  padding-top: 15px;
  margin-bottom: 12px;
  border-top: 1px solid #EDE2D5;
}

.appointment-list-heading .section-small {
  margin-bottom: 5px;
  font-size: 8px;
}

/* TABLE */

.table-responsive {
  width: 100%;
  overflow-x: auto;
  border-radius: 8px;
}

.appointment-table {
  width: 100%;
  min-width: 590px;
  border-collapse: separate;
  border-spacing: 0;
  text-align: left;
}

.appointment-table th {
  padding: 12px 10px;
  color: #715438;
  background: #F3E5D1;
  font: 600 11px Georgia, serif;
  white-space: nowrap;
}

.appointment-table th:first-child {
  border-radius: 8px 0 0 0;
}

.appointment-table th:last-child {
  border-radius: 0 8px 0 0;
}

.appointment-table td {
  padding: 11px 10px;
  color: #6D5A49;
  border-bottom: 1px solid #F0E7DD;
  font-size: 10px;
  white-space: nowrap;
}

.appointment-table tbody tr {
  transition: background .2s ease;
}

.appointment-table tbody tr:hover {
  background: #F8EFE4;
}

.customer-cell {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #493020;
  font-weight: 600;
}

.customer-avatar {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  color: #76512D;
  background: linear-gradient(135deg, #F0DFC6, #D9BE99);
  border: 1px solid #D8C1A2;
  border-radius: 50%;
  font: 500 13px Georgia, serif;
}

.date-cell {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.date-cell small {
  color: #9B8978;
  font-size: 9px;
}

.appointment-status {
  display: inline-block;
  padding: 5px 9px;
  color: #987957;
  background: #F2E9DE;
  border-radius: 20px;
  font-size: 9px;
  font-weight: 600;
  white-space: nowrap;
}

.appointment-status.pending {
  color: #A77A27;
  background: #F9EFCF;
}

.appointment-status.approved {
  color: #527A49;
  background: #E4F0DF;
}

.appointment-status.completed {
  color: #87613E;
  background: #F1E6D7;
}

.appointment-status.rejected {
  color: #B05F55;
  background: #F8E4E0;
}

.appointment-status.cancelled {
  color: #817770;
  background: #EFEBE8;
}

.empty-appointments {
  padding: 30px 12px;
  color: #A17C53;
  text-align: center;
  background: #FAF4EB;
  border: 1px dashed #DDC9B0;
  border-radius: 9px;
}

.empty-appointments h4 {
  margin: 9px 0 4px;
  color: #493020;
  font: 500 16px Georgia, serif;
}

.empty-appointments p {
  margin: 0;
  color: #958579;
  font-size: 10px;
}

.overview-reset-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  margin-top: 12px;
  padding: 9px 13px;
  color: #FFF8EF;
  background: #70543E;
  border: 0;
  border-radius: 8px;
  cursor: pointer;
  font-size: 10px;
}

.overview-reset-btn:hover {
  background: #987650;
}

.appointment-panel-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  margin-top: 16px;
  padding-top: 12px;
  color: #A18B76;
  border-top: 1px solid #EDE2D5;
  font: italic 10px Georgia, serif;
}

/* BUSINESS INSIGHTS */

.business-stat-list {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.business-stat {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 11px;
  background: #FBF6EE;
  border: 1px solid #EDE1D2;
  border-radius: 9px;
  transition: .2s ease;
}

.business-stat:hover {
  border-color: #C8AB86;
  transform: translateX(3px);
}

.business-stat-left {
  display: flex;
  align-items: center;
  gap: 9px;
  color: #79695C;
  font-size: 11px;
}

.business-stat-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  color: #8C6A47;
  background: #EFE1CE;
  border-radius: 50%;
}

.business-stat strong {
  color: #493020;
  font: 500 20px Georgia, serif;
}

.insights-chart-card {
  padding: 15px 12px;
  margin-top: 17px;
  background: #F9F2E8;
  border: 1px solid #E9DCCB;
  border-radius: 11px;
}

.chart-card-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #A17C53;
}

.chart-card-heading h4 {
  margin: 4px 0 0;
  color: #493020;
  font: 500 15px Georgia, serif;
}

.chart-kicker {
  color: #A17C53;
  font-size: 8px;
  font-weight: 700;
  letter-spacing: 1.2px;
}

/* DONUT */

.elora-donut-wrap {
  display: flex;
  align-items: center;
  justify-content: space-around;
  gap: 12px;
  padding: 12px 0 2px;
}

.elora-donut {
  display: block;
  flex: 0 1 165px;
  width: 165px;
  max-width: 48%;
  filter: drop-shadow(0 5px 5px rgba(73,48,32,.1));
}

.elora-donut-number {
  fill: #493020;
  font: 500 25px Georgia, serif;
}

.elora-donut-label {
  fill: #9B8978;
  font: 700 6px Arial, sans-serif;
  letter-spacing: 1px;
}

.elora-donut-legend {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 12px;
  min-width: 100px;
}

.elora-legend-row {
  display: grid;
  grid-template-columns: 9px 1fr auto;
  align-items: center;
  gap: 7px;
  color: #79695C;
  font-size: 10px;
}

.elora-legend-row strong {
  color: #493020;
  font-size: 11px;
}

.elora-legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.insights-note {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-top: 15px;
  color: #97764F;
  font: italic 11px Georgia, serif;
  line-height: 1.5;
}

/* SECONDARY CARDS */

.secondary-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 13px;
  margin-bottom: 17px;
}

.secondary-card {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  padding: 15px;
  background: linear-gradient(135deg, #FFFCF8, #F6EDE2);
  border: 1px solid #E9DDCF;
  border-radius: 11px;
  transition: .25s ease;
}

.secondary-card:hover {
  transform: translateY(-3px);
  border-color: #C9AA84;
}

.secondary-icon {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  color: #8C6A47;
  background: #EDE0D0;
  border-radius: 50%;
}

.secondary-card span {
  display: block;
  margin-bottom: 4px;
  color: #948578;
  font-size: 10px;
}

.secondary-card h3 {
  margin: 0;
  color: #493020;
  font: 500 22px Georgia, serif;
}

.secondary-arrow {
  flex-shrink: 0;
  margin-left: auto;
  color: #B89462;
}

/* BOTTOM QUOTE */

.dashboard-quote {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 9px;
  color: #A18B76;
  font: italic 12px Georgia, serif;
}

.dashboard-quote svg {
  color: #B89462;
}

/* LOADING + ERROR */

.dashboard-loading,
.dashboard-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 65vh;
  padding: 20px;
  color: #493020;
  background: #FBF4E9;
  text-align: center;
}

.loader-circle {
  width: 43px;
  height: 43px;
  margin-bottom: 18px;
  border: 3px solid #EDE0D1;
  border-top-color: #A17C53;
  border-right-color: #D0AF83;
  border-radius: 50%;
  animation: elora-spin .8s linear infinite;
}

.dashboard-loading h3,
.dashboard-error h3 {
  margin: 0 0 7px;
  font: 500 20px Georgia, serif;
}

.dashboard-loading p,
.dashboard-error p {
  color: #958579;
  font-size: 12px;
}

.error-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  margin-bottom: 15px;
  color: #A17C53;
  background: #F1E5D8;
  border-radius: 50%;
}

.dashboard-error button {
  margin-top: 10px;
  padding: 10px 20px;
  color: white;
  background: #70543D;
  border: 0;
  border-radius: 7px;
  cursor: pointer;
}

/* TABLET */

@media (max-width: 1150px) {
  .elora-dashboard {
    padding: 22px 18px;
  }

  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .dashboard-middle {
    grid-template-columns: 1fr;
  }

  .insights-panel {
    display: grid;
    grid-template-columns: 1fr 1fr;
    column-gap: 18px;
  }

  .insights-panel > .panel-heading,
  .insights-panel > .insights-note {
    grid-column: 1 / -1;
  }

  .insights-chart-card {
    margin-top: 0;
  }
}

/* MOBILE */

@media (max-width: 760px) {
  .elora-dashboard {
    padding: 17px 13px 22px;
  }

  .welcome-box {
    min-height: 210px;
    padding: 23px;
  }

  .welcome-content h1 {
    font-size: 30px;
  }

  .welcome-content h1 span {
    font-size: 35px;
  }

  .welcome-logo-wrap {
    height: 150px;
  }

  .welcome-logo {
    height: 145px;
  }

  .dashboard-panel {
    padding: 17px;
  }

  .insights-panel {
    display: block;
  }

  .insights-chart-card {
    margin-top: 17px;
  }

  .secondary-grid {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 520px) {
  .dashboard-topbar {
    align-items: flex-start;
  }

  .dashboard-topbar h2 {
    font-size: 24px;
  }

  .dashboard-topbar p {
    max-width: 210px;
    line-height: 1.5;
  }

  .refresh-btn {
    gap: 0;
    padding: 10px;
    font-size: 0;
  }

  .welcome-box {
    grid-template-columns: 1fr;
    min-height: 250px;
    padding: 20px 17px;
  }

  .welcome-content h1 {
    font-size: 26px;
  }

  .welcome-content h1 span {
    font-size: 30px;
  }

  .welcome-content p {
    max-width: 230px;
    font-size: 11px;
    line-height: 1.5;
  }

  .welcome-btn {
    margin-top: 13px;
    padding: 9px 13px;
    font-size: 10px;
  }

  .welcome-logo-wrap {
    position: absolute;
    right: -12px;
    bottom: 3px;
    width: 48%;
    height: 115px;
    opacity: .75;
  }

  .welcome-logo {
    height: 110px;
  }

  .welcome-decoration span:nth-child(1) {
    right: 10%;
  }

  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 9px;
  }

  .stat-card {
    gap: 8px;
    min-height: 100px;
    padding: 12px 9px;
  }

  .stat-icon {
    width: 34px;
    height: 34px;
  }

  .stat-icon svg {
    width: 17px;
    height: 17px;
  }

  .stat-info p {
    font-size: 9px;
  }

  .stat-info h2 {
    font-size: 22px;
  }

  .stat-info > span {
    font-size: 8px;
  }

  .stat-card-number {
    font-size: 22px;
  }

  .dashboard-panel {
    padding: 15px 11px;
  }

  .panel-heading h3,
  .section-heading h3 {
    font-size: 17px;
  }

  .panel-subtitle {
    font-size: 10px;
    line-height: 1.5;
  }

  .status-filter-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 7px;
  }

  .status-filter-card {
    padding: 9px 7px;
  }

  .status-filter-card > span:nth-child(2) {
    font-size: 9px;
  }

  .appointment-filter-heading h4,
  .appointment-list-heading h4 {
    font-size: 14px;
  }

  .elora-donut-wrap {
    flex-direction: column;
    gap: 8px;
  }

  .elora-donut {
    width: 160px;
    max-width: 100%;
  }

  .elora-donut-legend {
    display: grid;
    grid-template-columns: 1fr 1fr;
    width: 100%;
    gap: 10px;
    padding: 0 6px;
  }

  .secondary-grid {
    grid-template-columns: 1fr;
    gap: 9px;
  }

  .secondary-card {
    padding: 12px;
  }

  .dashboard-quote {
    gap: 6px;
    font-size: 9px;
  }
}

@media (max-width: 360px) {
  .elora-dashboard {
    padding-right: 9px;
    padding-left: 9px;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .stat-card {
    padding: 13px;
  }

  .welcome-logo-wrap {
    opacity: .45;
  }
}

/* ACCESSIBILITY */

@media (prefers-reduced-motion: reduce) {
  .elora-dashboard *,
  .elora-dashboard *::before,
  .elora-dashboard *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
    scroll-behavior: auto !important;
  }
}
`;

export default Dashboard;
