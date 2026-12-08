
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";

import {
  CalendarDays,
  Users,
  BriefcaseBusiness,
  GraduationCap,
  RefreshCw,
  Clock,
  CheckCircle2,
  XCircle,
  UserRound,
  Sparkles,
  TrendingUp,
  Scissors,
  ArrowUpRight,
  Crown,
  BarChart3,
  PieChart,
  Activity
} from "lucide-react";

import { GetAdminDashboard } from "../../services/AdminService";

const STATUS_CONFIG = [
  { label: "Pending", color: "#C69A58", icon: Clock },
  { label: "Approved", color: "#84936C", icon: CheckCircle2 },
  { label: "Completed", color: "#A17A59", icon: CheckCircle2 },
  { label: "Rejected", color: "#BA7770", icon: XCircle },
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

function ThreeDDonut({ data, total }) {
  const radius = 65;
  const circumference = 2 * Math.PI * radius;

  const segments = useMemo(() => {
    let offset = 0;

    return data.map((item) => {
      const percentage = total > 0 ? item.value / total : 0;
      const length = percentage * circumference;

      const segment = {
        ...item,
        length,
        offset
      };

      offset += length;
      return segment;
    });
  }, [data, total, circumference]);

  return (
    <div className="donut-chart-wrap">
      <svg
        className="donut-svg"
        viewBox="0 0 190 190"
        role="img"
        aria-label="Appointment status distribution chart"
      >
        <defs>
          <filter id="donutShadow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>

        {/* 3D depth layer */}
        <circle
          cx="95"
          cy="101"
          r={radius}
          fill="none"
          stroke="#D8C7B3"
          strokeWidth="19"
          opacity=".65"
        />

        <circle
          cx="95"
          cy="95"
          r={radius}
          fill="none"
          stroke="#EDE3D7"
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
            strokeDasharray={`${item.length} ${circumference - item.length}`}
            strokeDashoffset={-item.offset}
            strokeLinecap="butt"
            transform="rotate(-90 95 95)"
            className="donut-segment"
          />
        ))}

        <circle
          cx="95"
          cy="95"
          r="48"
          fill="#FFFCF7"
        />

        <text
          x="95"
          y="89"
          textAnchor="middle"
          className="donut-total"
        >
          {total}
        </text>

        <text
          x="95"
          y="108"
          textAnchor="middle"
          className="donut-caption"
        >
          BOOKINGS
        </text>
      </svg>

      <div className="donut-legend">
        {data.map((item) => (
          <div className="donut-legend-item" key={item.label}>
            <span
              className="legend-dot"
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

function ThreeDBarChart({ data }) {
  const maxValue = Math.max(...data.map((item) => item.value), 1);

  return (
    <div className="bar-chart">
      <div className="bar-chart-grid">
        {[100, 75, 50, 25, 0].map((line) => (
          <div className="bar-grid-line" key={line}>
            <span>{Math.round((maxValue * line) / 100)}</span>
            <i />
          </div>
        ))}
      </div>

      <div className="bar-columns">
        {data.map((item) => {
          const height = (item.value / maxValue) * 100;

          return (
            <div className="bar-column" key={item.label}>
              <div className="bar-value">{item.value}</div>

              <div className="bar-track">
                <div
                  className="bar-front"
                  style={{
                    height: `${height}%`,
                    background: item.color
                  }}
                >
                  <span
                    className="bar-side"
                    style={{ background: item.sideColor || "#9B7956" }}
                  />
                  <span
                    className="bar-top"
                    style={{ background: item.topColor || "#D8BC94" }}
                  />
                </div>
              </div>

              <span className="bar-label">{item.label}</span>
            </div>
          );
        })}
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
        duration: 0.65,
        stagger: 0.12,
        ease: "power3.out"
      });

      gsap.from(".stat-card", {
        opacity: 0,
        y: 22,
        duration: 0.55,
        stagger: 0.09,
        delay: 0.15,
        ease: "power2.out"
      });

      gsap.from(".dashboard-panel, .secondary-card", {
        opacity: 0,
        y: 18,
        duration: 0.55,
        stagger: 0.1,
        delay: 0.25,
        ease: "power2.out"
      });
    }, dashboardRef);

    return () => ctx.revert();
  }, [loading, dashboardData]);

  const appointments = dashboardData?.appointments || {};
  const services = dashboardData?.services || {};
  const courses = dashboardData?.courses || {};
  const users = dashboardData?.users || {};

  const recentAppointments = Array.isArray(dashboardData?.recentAppointments)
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
      (item) => normalizeStatus(item.status) === normalizeStatus(selectedStatus)
    );
  }, [recentAppointments, selectedStatus]);

  const handleStatusClick = (status) => {
    setSelectedStatus((current) => current === status ? "All" : status);
  };

  const statCards = [
    {
      title: "Total Appointments",
      value: appointmentTotal,
      subtitle: `${numberValue(appointments.pending)} pending appointments`,
      icon: CalendarDays,
      color: "#947047",
      background: "#F1E3D0"
    },
    {
      title: "Our Customers",
      value: numberValue(users.customers),
      subtitle: "Registered customers",
      icon: Users,
      color: "#81644C",
      background: "#EDE0D3"
    },
    {
      title: "Total Services",
      value: numberValue(services.total),
      subtitle: `${numberValue(services.active)} active services`,
      icon: Scissors,
      color: "#9B744B",
      background: "#F0E4D4"
    },
    {
      title: "Total Courses",
      value: numberValue(courses.total),
      subtitle: `${numberValue(courses.active)} active courses`,
      icon: GraduationCap,
      color: "#82694F",
      background: "#EAE0D5"
    }
  ];

  const businessStats = [
    { title: "Total Users", value: numberValue(users.total), icon: Users },
    { title: "Beauticians", value: numberValue(users.beauticians), icon: Scissors },
    { title: "Students", value: numberValue(users.students), icon: GraduationCap }
  ];

  const businessChartData = [
    {
      label: "Customers",
      value: numberValue(users.customers),
      color: "#8A6A4B",
      sideColor: "#604632",
      topColor: "#C8A77F"
    },
    {
      label: "Beauticians",
      value: numberValue(users.beauticians),
      color: "#A88A65",
      sideColor: "#765A3D",
      topColor: "#D8BC94"
    },
    {
      label: "Students",
      value: numberValue(users.students),
      color: "#B9A58C",
      sideColor: "#8A765F",
      topColor: "#E2D3C0"
    }
  ];

  const appointmentChartData = appointmentStatuses.map((item) => ({
    label: item.label,
    value: item.value,
    color: item.color
  }));

  const secondaryCards = [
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
  ];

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
          <div className="error-icon"><RefreshCw size={25} /></div>
          <h3>Something went wrong</h3>
          <p>{error}</p>
          <button onClick={() => getDashboardData()}>Try Again</button>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{dashboardCSS}</style>

      <div className="elora-dashboard" ref={dashboardRef}>
        <div className="dashboard-topbar">
          <div>
            <span className="dashboard-eyebrow">ELORA BEAUTY ACADEMY</span>
            <h2>Dashboard</h2>
            <p>Your beautiful business, all in one place.</p>
          </div>

          <button
            className="refresh-btn"
            onClick={() => getDashboardData(true)}
            disabled={refreshing}
          >
            <RefreshCw size={16} className={refreshing ? "spinning" : ""} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        <div className="welcome-box">
          <div className="welcome-content">
            <span className="welcome-tag">
              <Sparkles size={14} />
              A BEAUTIFUL DAY BEGINS HERE
            </span>

            <h1>Welcome to <span>Elora!</span></h1>
            <h3>Sumiti & Loveleen</h3>
            <p>Lovely to have you both here. Let's make today beautiful!</p>

            <div className="welcome-bottom">
              <span>Beauty</span><i />
              <span>Elegance</span><i />
              <span>Confidence</span>
            </div>
          </div>

          <div className="welcome-decoration">
            <div className="welcome-ring" />
            <div className="welcome-circle"><Scissors size={39} strokeWidth={1.2} /></div>
            <span className="welcome-star star-one">✦</span>
            <span className="welcome-star star-two">✧</span>
            <span className="welcome-star star-three">✦</span>
          </div>
        </div>

        <div className="section-heading">
          <div>
            <span className="section-small">OVERVIEW</span>
            <h3>Your Academy at a Glance</h3>
          </div>
          <Sparkles className="overview-decoration" size={18} />
        </div>

        <div className="stats-grid">
          {statCards.map((item, index) => {
            const Icon = item.icon;

            return (
              <div className="stat-card" key={item.title}>
                <div className="stat-icon" style={{ color: item.color, background: item.background }}>
                  <Icon size={21} />
                </div>

                <div className="stat-info">
                  <p>{item.title}</p>
                  <h2>{item.value.toLocaleString("en-IN")}</h2>
                  <span>{item.subtitle}</span>
                </div>

                <div className="stat-card-number">0{index + 1}</div>
                <ArrowUpRight className="stat-corner" size={15} />
              </div>
            );
          })}
        </div>

        <div className="dashboard-middle">
          <div className="dashboard-panel appointment-panel">
            <div className="panel-heading">
              <div>
                <span className="section-small">YOUR DAILY BOOKINGS</span>
                <h3>Appointment Overview</h3>
                <p className="panel-subtitle">A clear view of your appointment activity.</p>
              </div>
              <div className="panel-icon"><CalendarDays size={20} /></div>
            </div>

            <div className="chart-card">
              <div className="chart-card-heading">
                <div>
                  <span className="chart-kicker">BOOKING DISTRIBUTION</span>
                  <h4>Appointment Status</h4>
                </div>
                <PieChart size={19} />
              </div>

              <ThreeDDonut data={appointmentChartData} total={appointmentTotal} />
            </div>

            <div className="status-select-heading">
              <div>
                <span className="section-small">EXPLORE BOOKINGS</span>
                <h4>Filter by status</h4>
              </div>
              <span className="overview-record-count">
                {filteredAppointments.length} Recent Records
              </span>
            </div>

            <div className="status-filter-grid">
              <button
                className={`status-filter-card all-filter ${selectedStatus === "All" ? "active" : ""}`}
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
                    className={`status-filter-card ${selectedStatus === item.label ? "active" : ""}`}
                    onClick={() => handleStatusClick(item.label)}
                  >
                    <span className="filter-dot" style={{ background: item.color }} />
                    <span>{item.label}</span>
                    <strong>{item.value}</strong>
                    <Icon className="filter-icon" size={14} />
                  </button>
                );
              })}
            </div>

            <div className="overview-appointment-list">
              <div className="overview-list-heading">
                <div>
                  <span className="section-small">APPOINTMENT DETAILS</span>
                  <h4>{selectedStatus === "All" ? "Recent Bookings" : `${selectedStatus} Bookings`}</h4>
                </div>
                <span className="record-count">{filteredAppointments.length} Records</span>
              </div>

              {filteredAppointments.length > 0 ? (
                <div className="overview-records">
                  {filteredAppointments.map((item, index) => (
                    <div className="overview-record" key={item._id || index}>
                      <div className="overview-record-avatar">
                        {getCustomerName(item).charAt(0).toUpperCase()}
                      </div>

                      <div className="overview-record-info">
                        <strong>{getCustomerName(item)}</strong>
                        <span>{item.serviceName || "Service not available"}</span>
                        <small>
                          {formatDate(item.date)} · {item.time || "Time not set"}
                        </small>
                      </div>

                      <span className={`appointment-status ${getStatusClass(item.status)}`}>
                        {item.status || "Pending"}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="overview-empty">
                  <CalendarDays size={25} />
                  <h4>No Appointments Found</h4>
                  <p>No matching records are available in recent appointments.</p>
                </div>
              )}

              {selectedStatus !== "All" && (
                <button className="overview-reset-btn" onClick={() => setSelectedStatus("All")}>
                  <RefreshCw size={13} /> Show All Appointments
                </button>
              )}
            </div>

            <div className="appointment-panel-footer">
              <Crown size={14} />
              <span>Every detail matters at Elora.</span>
            </div>
          </div>

          <div className="dashboard-panel insights-panel">
            <div className="panel-heading">
              <div>
                <span className="section-small">OUR COMMUNITY</span>
                <h3>Business Insights</h3>
                <p className="panel-subtitle">Your academy community at a glance.</p>
              </div>
              <div className="panel-icon"><TrendingUp size={19} /></div>
            </div>

            <div className="business-stat-list">
              {businessStats.map((item) => {
                const Icon = item.icon;

                return (
                  <div className="business-stat" key={item.title}>
                    <div className="business-stat-left">
                      <div className="business-stat-icon"><Icon size={18} /></div>
                      <span>{item.title}</span>
                    </div>
                    <strong>{item.value.toLocaleString("en-IN")}</strong>
                  </div>
                );
              })}
            </div>

            <div className="chart-card business-chart-card">
              <div className="chart-card-heading">
                <div>
                  <span className="chart-kicker">COMMUNITY BREAKDOWN</span>
                  <h4>Member Overview</h4>
                </div>
                <BarChart3 size={19} />
              </div>

              <ThreeDBarChart data={businessChartData} />
            </div>

            <div className="insights-note">
              <Sparkles size={16} />
              <span>Growing together, one beautiful experience at a time.</span>
            </div>
          </div>
        </div>

        <div className="secondary-grid">
          {secondaryCards.map((item) => {
            const Icon = item.icon;

            return (
              <div className="secondary-card" key={item.title}>
                <div className="secondary-icon"><Icon size={20} /></div>
                <div>
                  <span>{item.title}</span>
                  <h3>{item.value.toLocaleString("en-IN")}</h3>
                </div>
                <ArrowUpRight className="secondary-arrow" size={17} />
              </div>
            );
          })}
        </div>

        <div className="dashboard-panel recent-section">
          <div className="panel-heading recent-heading">
            <div>
              <span className="section-small">LATEST ACTIVITY</span>
              <h3>Recent Appointments</h3>
              <p className="panel-subtitle">Latest appointment records from your system.</p>
            </div>
            <span className="record-count">{recentAppointments.length} Records</span>
          </div>

          {recentAppointments.length > 0 ? (
            <div className="table-responsive">
              <table className="appointment-table">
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
                  {recentAppointments.map((item, index) => (
                    <tr key={item._id || index}>
                      <td>
                        <div className="customer-cell">
                          <div className="customer-avatar">
                            {getCustomerName(item).charAt(0).toUpperCase()}
                          </div>
                          <span>{getCustomerName(item)}</span>
                        </div>
                      </td>
                      <td>{item.serviceName || "—"}</td>
                      <td>{item.beauticianId?.name || "Not Assigned"}</td>
                      <td>{formatDate(item.date)}</td>
                      <td>{item.time || "—"}</td>
                      <td>
                        <span className={`appointment-status ${getStatusClass(item.status)}`}>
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
              <h4>No Recent Appointments</h4>
              <p>New appointments will appear here.</p>
            </div>
          )}
        </div>

        <div className="dashboard-quote">
          <Sparkles size={16} />
          <span>Making every visit a beautiful experience.</span>
          <Sparkles size={16} />
        </div>
      </div>
    </>
  );
}

const dashboardCSS = `
.elora-dashboard {
  --cream: #F8F3EB;
  --card: #FFFCF7;
  --mocha: #574438;
  --deep: #49372C;
  --brown: #806044;
  --gold: #B89462;
  --gold-light: #D8BC94;
  --muted: #958579;

  min-height: 100%;
  padding: 25px 28px 30px;
  color: var(--deep);
  background:
    radial-gradient(circle at 90% 0%, rgba(184,148,98,.09), transparent 30%),
    #F8F3EB;
  overflow: hidden;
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
  margin-bottom: 23px;
}

.dashboard-eyebrow,
.section-small {
  display: block;
  color: #A17C53;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.8px;
  margin-bottom: 7px;
}

.dashboard-topbar h2 {
  margin: 0 0 5px;
  font: 500 28px Georgia, serif;
}

.dashboard-topbar p,
.panel-subtitle {
  margin: 0;
  color: #958579;
  font-size: 12px;
}

.refresh-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 11px 16px;
  color: #70543D;
  background: #FFFCF7;
  border: 1px solid #DDC9B0;
  border-radius: 9px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: .25s ease;
}

.refresh-btn:hover:not(:disabled) {
  color: white;
  background: var(--mocha);
  transform: translateY(-2px);
}

.refresh-btn:disabled {
  opacity: .65;
  cursor: not-allowed;
}

.spinning {
  animation: spin .8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* WELCOME */

.welcome-box {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 205px;
  padding: 30px 38px;
  margin-bottom: 32px;
  overflow: hidden;
  border: 1px solid #D8C1A4;
  border-radius: 16px;
  background: linear-gradient(115deg, #EBDCC9, #F5EBDD 55%, #E4D0B9);
  box-shadow: 0 10px 25px rgba(87,68,56,.06);
}

.welcome-box::after {
  content: "";
  position: absolute;
  inset: 7px;
  border: 1px solid rgba(255,255,255,.5);
  border-radius: 11px;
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
  color: #92704E;
  font-size: 9px;
  letter-spacing: 1.5px;
  font-weight: 700;
  margin-bottom: 13px;
}

.welcome-content h1 {
  margin: 0 0 5px;
  color: #49372C;
  font: 500 36px Georgia, serif;
}

.welcome-content h1 span {
  color: #9B744A;
  font-style: italic;
}

.welcome-content h3 {
  margin: 0 0 9px;
  color: #816044;
  font: 500 19px Georgia, serif;
}

.welcome-content p {
  margin: 0;
  color: #897766;
  font-size: 12px;
}

.welcome-bottom {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 19px;
  color: #917251;
  font-size: 10px;
  letter-spacing: 1px;
  font-weight: 600;
}

.welcome-bottom i {
  width: 4px;
  height: 4px;
  background: #B89462;
  border-radius: 50%;
}

.welcome-decoration {
  position: absolute;
  right: 12%;
  top: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 155px;
  height: 155px;
  border: 1px solid rgba(161,124,83,.42);
  border-radius: 50%;
  transform: translateY(-50%);
  animation: float 4s ease-in-out infinite;
}

.welcome-ring {
  position: absolute;
  width: 130px;
  height: 130px;
  border: 1px dashed rgba(161,124,83,.45);
  border-radius: 50%;
  animation: spin 22s linear infinite;
}

.welcome-circle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 105px;
  height: 105px;
  color: #A17C53;
  background: #F7EBDD;
  border: 1px solid rgba(161,124,83,.35);
  border-radius: 50%;
  box-shadow: 0 8px 25px rgba(87,68,56,.1);
}

.welcome-star {
  position: absolute;
  color: #A17C53;
  animation: twinkle 2s ease-in-out infinite alternate;
}

.star-one { top: 4px; right: 18px; font-size: 20px; }
.star-two { bottom: 12px; left: 0; font-size: 24px; }
.star-three { top: 43%; right: -10px; font-size: 15px; }

@keyframes float {
  0%, 100% { transform: translateY(-50%); }
  50% { transform: translateY(calc(-50% - 6px)); }
}

@keyframes twinkle {
  from { opacity: .45; transform: scale(.85); }
  to { opacity: 1; transform: scale(1.15); }
}

/* SECTION + STATS */

.section-heading {
  margin-bottom: 16px;
}

.section-heading h3,
.panel-heading h3 {
  margin: 0;
  color: var(--deep);
  font: 500 20px Georgia, serif;
}

.overview-decoration {
  color: var(--gold);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 15px;
  margin-bottom: 22px;
}

.stat-card {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  min-width: 0;
  padding: 19px 16px;
  overflow: hidden;
  background: linear-gradient(145deg, #FFFCF7, #F8F1E8);
  border: 1px solid #E8DCCB;
  border-radius: 13px;
  transition: .3s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
  border-color: #C5A47C;
  box-shadow: 0 12px 24px rgba(87,68,56,.09);
}

.stat-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 42px;
  height: 42px;
  border-radius: 11px;
}

.stat-info {
  position: relative;
  z-index: 1;
  min-width: 0;
}

.stat-info p {
  margin: 2px 0 7px;
  color: #806E5D;
  font-size: 11px;
}

.stat-info h2 {
  margin: 0 0 5px;
  color: #49372C;
  font: 500 27px Georgia, serif;
}

.stat-info > span {
  display: block;
  color: #9E9083;
  font-size: 10px;
}

.stat-card-number {
  position: absolute;
  right: 10px;
  bottom: 0;
  color: #EDE2D4;
  font: 600 32px Georgia, serif;
}

.stat-corner {
  position: absolute;
  top: 10px;
  right: 10px;
  color: var(--gold);
  opacity: 0;
  transition: .25s;
}

.stat-card:hover .stat-corner {
  opacity: 1;
}

/* MAIN GRID */

.dashboard-middle {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(300px, .8fr);
  align-items: start;
  gap: 18px;
  margin-bottom: 19px;
}

.dashboard-panel {
  min-width: 0;
  padding: 22px;
  background: linear-gradient(145deg, #FFFCF7, #FAF5EE);
  border: 1px solid #E9DED0;
  border-radius: 15px;
  box-shadow: 0 5px 20px rgba(87,68,56,.035);
  transition: border-color .3s ease, box-shadow .3s ease;
}

.dashboard-panel:hover {
  border-color: #D8C3A8;
  box-shadow: 0 9px 25px rgba(87,68,56,.06);
}

.panel-heading {
  margin-bottom: 18px;
}

.panel-heading h3 {
  margin-bottom: 6px;
}

.panel-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 41px;
  height: 41px;
  color: #8D6B49;
  background: #EFE2D1;
  border-radius: 11px;
}

/* CHART CARDS */

.chart-card {
  padding: 16px;
  margin-bottom: 20px;
  background: rgba(247, 240, 231, .8);
  border: 1px solid #E7D9C7;
  border-radius: 12px;
}

.chart-card-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  color: #A17C53;
}

.chart-card-heading h4 {
  margin: 4px 0 0;
  color: #574438;
  font: 500 16px Georgia, serif;
}

.chart-kicker {
  color: #A17C53;
  font-size: 8px;
  font-weight: 700;
  letter-spacing: 1.4px;
}

/* 3D DONUT */

.donut-chart-wrap {
  display: flex;
  align-items: center;
  justify-content: space-evenly;
  gap: 20px;
  min-height: 205px;
  padding: 9px 4px 0;
}

.donut-svg {
  display: block;
  flex: 0 1 190px;
  width: min(190px, 48%);
  max-width: 190px;
  overflow: visible;
  filter: drop-shadow(0 7px 5px rgba(73,55,44,.12));
}

.donut-segment {
  transition: stroke-dasharray .6s ease, stroke .3s ease;
}

.donut-total {
  fill: #49372C;
  font: 500 25px Georgia, serif;
}

.donut-caption {
  fill: #A18B76;
  font: 700 7px Arial, sans-serif;
  letter-spacing: 1.4px;
}

.donut-legend {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 11px;
  min-width: 105px;
}

.donut-legend-item {
  display: grid;
  grid-template-columns: 9px 1fr auto;
  align-items: center;
  gap: 8px;
  color: #827365;
  font-size: 10px;
}

.donut-legend-item strong {
  color: #574438;
  font-size: 11px;
}

.legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

/* 3D BAR CHART */

.business-chart-card {
  margin-top: 22px;
  margin-bottom: 0;
}

.bar-chart {
  position: relative;
  display: flex;
  height: 205px;
  padding: 17px 5px 0 31px;
  margin-top: 10px;
}

.bar-chart-grid {
  position: absolute;
  inset: 17px 0 28px 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.bar-grid-line {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 1px;
}

.bar-grid-line span {
  position: absolute;
  left: 0;
  width: 23px;
  color: #A39281;
  font-size: 8px;
  text-align: right;
}

.bar-grid-line i {
  display: block;
  width: 100%;
  height: 1px;
  border-top: 1px dashed #DCCDBB;
}

.bar-columns {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: stretch;
  justify-content: space-around;
  gap: 13px;
  width: 100%;
  height: 100%;
}

.bar-column {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  min-width: 0;
}

.bar-value {
  height: 16px;
  color: #73583F;
  font-size: 10px;
  font-weight: 700;
}

.bar-track {
  position: relative;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  flex: 1;
  width: 100%;
  max-width: 42px;
  border-bottom: 1px solid #CDBBA5;
}

.bar-front {
  position: relative;
  width: 23px;
  min-height: 2px;
  border-radius: 4px 4px 0 0;
  box-shadow: 4px 4px 7px rgba(73,55,44,.13);
  transition: height .6s ease;
}

.bar-side {
  position: absolute;
  top: 4px;
  right: -6px;
  width: 6px;
  height: calc(100% - 4px);
  transform: skewY(-35deg);
  transform-origin: top left;
  filter: brightness(.85);
  border-radius: 0 2px 2px 0;
}

.bar-top {
  position: absolute;
  top: -5px;
  left: 0;
  width: 23px;
  height: 6px;
  transform: skewX(-40deg);
  transform-origin: bottom left;
  border-radius: 2px;
}

.bar-label {
  padding-top: 9px;
  color: #867565;
  font-size: 9px;
  white-space: nowrap;
}

/* STATUS FILTER */

.status-select-heading,
.overview-list-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin: 20px 0 13px;
}

.status-select-heading h4,
.overview-list-heading h4 {
  margin: 0;
  color: #49372C;
  font: 500 17px Georgia, serif;
}

.status-select-heading .section-small,
.overview-list-heading .section-small {
  margin-bottom: 5px;
  font-size: 9px;
}

.record-count,
.overview-record-count {
  padding: 7px 10px;
  color: #876746;
  background: #EFE3D4;
  border: 1px solid #E2CFB7;
  border-radius: 20px;
  font-size: 9px;
  white-space: nowrap;
}

.status-filter-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin-bottom: 19px;
}

.status-filter-card {
  position: relative;
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  padding: 10px 9px;
  color: #79695A;
  background: #FFFCF7;
  border: 1px solid #E8DCCB;
  border-radius: 9px;
  text-align: left;
  cursor: pointer;
  transition: .25s ease;
}

.status-filter-card:hover {
  border-color: #C7A77F;
  transform: translateY(-2px);
}

.status-filter-card.active {
  color: #FFF8EF;
  background: #574438;
  border-color: #574438;
  box-shadow: 0 5px 13px rgba(73,55,44,.13);
}

.status-filter-card > span:nth-child(2) {
  overflow: hidden;
  font-size: 10px;
  text-overflow: ellipsis;
}

.status-filter-card strong {
  margin-left: auto;
  color: #49372C;
  font-size: 11px;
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
  background: #B89462;
}

.filter-icon {
  display: none;
  flex-shrink: 0;
}

.status-filter-card.active .filter-icon {
  display: block;
  color: #E8CDA8;
}

/* APPOINTMENT LIST */

.overview-appointment-list {
  padding-top: 2px;
  border-top: 1px solid #E5D7C6;
}

.overview-list-heading {
  margin-top: 16px;
}

.overview-records {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 290px;
  overflow-y: auto;
  padding: 1px 4px 1px 1px;
}

.overview-records::-webkit-scrollbar {
  width: 4px;
}

.overview-records::-webkit-scrollbar-thumb {
  background: #D5BFA3;
  border-radius: 10px;
}

.overview-record {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  padding: 11px;
  background: rgba(255,255,255,.62);
  border: 1px solid #EEE4D8;
  border-radius: 10px;
  transition: .25s ease;
}

.overview-record:hover {
  background: #F4E9DB;
  border-color: #D8C1A4;
  transform: translateX(3px);
}

.overview-record-avatar,
.customer-avatar {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  color: #735438;
  background: linear-gradient(135deg, #E9D8C3, #D6BFA2);
  border: 1px solid #D6BFA2;
  border-radius: 50%;
  font-family: Georgia, serif;
}

.overview-record-avatar {
  width: 36px;
  height: 36px;
  font-size: 14px;
}

.overview-record-info {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.overview-record-info strong {
  color: #574438;
  font-size: 11px;
}

.overview-record-info span {
  overflow: hidden;
  color: #877767;
  font-size: 10px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.overview-record-info small {
  color: #A39688;
  font-size: 9px;
}

.overview-empty,
.empty-appointments {
  padding: 28px 12px;
  color: #A17C53;
  text-align: center;
  background: rgba(248,241,232,.65);
  border: 1px dashed #DDC9B0;
  border-radius: 10px;
}

.overview-empty h4,
.empty-appointments h4 {
  margin: 9px 0 4px;
  color: #574438;
  font: 500 16px Georgia, serif;
}

.overview-empty p,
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
  transition: .25s ease;
}

.overview-reset-btn:hover {
  background: #987650;
  transform: translateY(-2px);
}

.appointment-panel-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  margin-top: 18px;
  padding-top: 13px;
  color: #A18B76;
  border-top: 1px solid rgba(220,202,179,.55);
  font: italic 10px Georgia, serif;
}

.appointment-panel-footer svg {
  color: #B89462;
}

/* BUSINESS INSIGHTS */

.business-stat-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.business-stat {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  background: rgba(255,252,248,.82);
  border: 1px solid rgba(220,202,179,.75);
  border-radius: 10px;
  transition: .25s ease;
}

.business-stat:hover {
  transform: translateX(4px);
  border-color: #C8AB86;
}

.business-stat-left {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #79695C;
  font-size: 11px;
}

.business-stat-icon,
.secondary-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #8C6A47;
  background: #EDE0D0;
  border-radius: 9px;
}

.business-stat-icon {
  width: 35px;
  height: 35px;
}

.business-stat strong {
  color: #49372C;
  font: 500 22px Georgia, serif;
}

.insights-note {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-top: 16px;
  color: #97764F;
  font-size: 10px;
  line-height: 1.6;
}

/* SECONDARY CARDS */

.secondary-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 20px;
}

.secondary-card {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  padding: 16px;
  background: linear-gradient(135deg, #FFFCF8, #F6EDE2);
  border: 1px solid #E9DDCF;
  border-radius: 12px;
  transition: .3s ease;
}

.secondary-card:hover {
  transform: translateY(-4px);
  border-color: #C9AA84;
  box-shadow: 0 9px 20px rgba(87,68,56,.08);
}

.secondary-icon {
  flex-shrink: 0;
  width: 41px;
  height: 41px;
}

.secondary-card span {
  display: block;
  margin-bottom: 4px;
  color: #948578;
  font-size: 10px;
}

.secondary-card h3 {
  margin: 0;
  color: #49372C;
  font: 500 23px Georgia, serif;
}

.secondary-arrow {
  flex-shrink: 0;
  margin-left: auto;
  color: #B89462;
  transition: .25s ease;
}

.secondary-card:hover .secondary-arrow {
  transform: translate(3px, -3px);
}

/* RECENT TABLE */

.recent-section {
  margin-bottom: 19px;
}

.recent-heading {
  margin-bottom: 17px;
}

.table-responsive {
  width: 100%;
  overflow-x: auto;
  border-radius: 9px;
}

.appointment-table {
  width: 100%;
  min-width: 680px;
  border-collapse: separate;
  border-spacing: 0;
  text-align: left;
}

.appointment-table th {
  padding: 13px 12px;
  color: #80684E;
  background: #F1E7DA;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: .5px;
  white-space: nowrap;
}

.appointment-table th:first-child {
  border-radius: 8px 0 0 8px;
}

.appointment-table th:last-child {
  border-radius: 0 8px 8px 0;
}

.appointment-table td {
  padding: 13px 12px;
  color: #77685C;
  border-bottom: 1px solid #EFE7DD;
  font-size: 11px;
  white-space: nowrap;
}

.appointment-table tbody tr {
  transition: background .2s ease;
}

.appointment-table tbody tr:hover {
  background: #F5EBDD;
}

.customer-cell {
  display: flex;
  align-items: center;
  gap: 9px;
  color: #574438;
  font-weight: 600;
}

.customer-avatar {
  width: 31px;
  height: 31px;
  font-size: 13px;
}

/* STATUS BADGES */

.appointment-status {
  display: inline-block;
  padding: 6px 9px;
  color: #987957;
  background: #F2E9DE;
  border-radius: 20px;
  font-size: 9px;
  font-weight: 600;
  white-space: nowrap;
}

.appointment-status.pending {
  color: #AA813B;
  background: #F8F0DE;
}

.appointment-status.approved {
  color: #72865F;
  background: #EAF0E5;
}

.appointment-status.completed {
  color: #96704F;
  background: #F1E8DE;
}

.appointment-status.rejected {
  color: #B16E65;
  background: #F7E9E6;
}

.appointment-status.cancelled {
  color: #897E78;
  background: #EFEBE9;
}

/* FOOTER */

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
  color: #49372C;
  background: #F8F3EB;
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
  animation: spin .8s linear infinite;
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

/* RESPONSIVE: LAPTOP + TABLET */

@media (max-width: 1150px) {
  .elora-dashboard {
    padding: 22px 20px;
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
    column-gap: 20px;
  }

  .insights-panel > .panel-heading,
  .insights-panel > .insights-note {
    grid-column: 1 / -1;
  }

  .insights-panel .business-chart-card {
    margin-top: 0;
  }
}

@media (max-width: 760px) {
  .elora-dashboard {
    padding: 18px 14px 24px;
  }

  .welcome-box {
    min-height: 190px;
    padding: 25px;
  }

  .welcome-content h1 {
    font-size: 30px;
  }

  .welcome-decoration {
    right: 4%;
    opacity: .55;
    transform: translateY(-50%) scale(.85);
  }

  .dashboard-panel {
    padding: 18px;
  }

  .insights-panel {
    display: block;
  }

  .insights-panel .business-chart-card {
    margin-top: 20px;
  }

  .secondary-grid {
    grid-template-columns: 1fr 1fr;
  }
}

/* RESPONSIVE: MOBILE */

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
    min-height: 190px;
    padding: 22px 17px;
  }

  .welcome-content h1 {
    font-size: 25px;
  }

  .welcome-content h3 {
    font-size: 16px;
  }

  .welcome-content p {
    max-width: 225px;
    font-size: 10px;
    line-height: 1.5;
  }

  .welcome-decoration {
    right: -75px;
    opacity: .22;
    transform: translateY(-50%) scale(.8);
  }

  .welcome-bottom {
    gap: 7px;
    font-size: 8px;
  }

  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 9px;
  }

  .stat-card {
    gap: 8px;
    padding: 13px 9px;
  }

  .stat-icon {
    width: 33px;
    height: 33px;
  }

  .stat-icon svg {
    width: 17px;
    height: 17px;
  }

  .stat-info p {
    font-size: 9px;
    white-space: normal;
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
    padding: 15px 12px;
  }

  .panel-heading h3,
  .section-heading h3 {
    font-size: 17px;
  }

  .panel-subtitle {
    font-size: 10px;
    line-height: 1.5;
  }

  .donut-chart-wrap {
    flex-direction: column;
    gap: 8px;
    padding-bottom: 8px;
  }

  .donut-svg {
    width: 170px;
    flex-basis: auto;
  }

  .donut-legend {
    display: grid;
    grid-template-columns: 1fr 1fr;
    width: 100%;
    gap: 10px;
    padding: 0 6px;
  }

  .donut-legend-item {
    font-size: 9px;
  }

  .status-select-heading,
  .overview-list-heading {
    align-items: flex-start;
  }

  .status-filter-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 7px;
  }

  .status-filter-card {
    padding: 10px 7px;
  }

  .status-filter-card > span:nth-child(2) {
    font-size: 9px;
  }

  .status-filter-card strong {
    font-size: 10px;
  }

  .overview-record {
    gap: 7px;
    padding: 9px 7px;
  }

  .overview-record-avatar {
    width: 31px;
    height: 31px;
  }

  .overview-record-info strong {
    font-size: 10px;
  }

  .overview-record-info span {
    font-size: 9px;
  }

  .overview-record .appointment-status {
    padding: 5px 6px;
    font-size: 8px;
  }

  .secondary-grid {
    grid-template-columns: 1fr;
    gap: 9px;
  }

  .secondary-card {
    padding: 13px;
  }

  .recent-heading {
    align-items: flex-start;
  }

  .recent-heading .record-count {
    font-size: 8px;
  }

  .dashboard-quote {
    gap: 6px;
    font-size: 9px;
  }
}

@media (max-width: 360px) {
  .elora-dashboard {
    padding-right: 10px;
    padding-left: 10px;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .stat-card {
    padding: 14px;
  }

  .status-filter-card {
    gap: 5px;
  }

  .overview-record-info small {
    font-size: 8px;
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
