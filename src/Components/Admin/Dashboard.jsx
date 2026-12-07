
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { GetAdminDashboard } from "../../services/AdminService";

export default function Dashboard() {
  const dashboardRef = useRef(null);

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const getDashboardData = async (refresh = false) => {
    try {
      if (refresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const response = await GetAdminDashboard();

      if (response.data.success) {
        setDashboardData(response.data.data);
      } else {
        setError("Unable to load dashboard data");
      }
    } catch (err) {
      console.log("Dashboard Error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    getDashboardData();
  }, []);

  // GSAP ANIMATIONS
  useEffect(() => {
    if (loading || !dashboardData || !dashboardRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      tl.from(".dashboard-topbar", {
        y: -25,
        opacity: 0,
        duration: 0.6,
        ease: "power3.out",
      });

      tl.from(".welcome-content > *", {
        y: 30,
        opacity: 0,
        duration: 0.7,
        stagger: 0.13,
        ease: "power3.out",
      }, "-=0.2");

      tl.from(".welcome-decoration", {
        scale: 0.3,
        rotation: -50,
        opacity: 0,
        duration: 1,
        ease: "back.out(1.7)",
      }, "-=0.7");

      tl.from(".stat-card", {
        y: 45,
        opacity: 0,
        scale: 0.92,
        duration: 0.65,
        stagger: 0.12,
        ease: "power3.out",
      }, "-=0.4");

      tl.from(".dashboard-panel", {
        y: 35,
        opacity: 0,
        duration: 0.65,
        stagger: 0.15,
        ease: "power2.out",
      }, "-=0.3");

      tl.from(".secondary-card", {
        y: 25,
        opacity: 0,
        duration: 0.5,
        stagger: 0.12,
        ease: "power2.out",
      }, "-=0.35");

      tl.from(".dashboard-quote", {
        y: 20,
        opacity: 0,
        duration: 0.6,
      }, "-=0.2");

      // FLOATING FLOWERS
      gsap.to(".decoration-star", {
        y: -13,
        rotation: 15,
        duration: 2,
        repeat: -1,
        yoyo: true,
        stagger: 0.4,
        ease: "sine.inOut",
      });

      // ROTATING FLORAL DESIGN
      gsap.to(".decoration-circle", {
        rotation: 360,
        duration: 45,
        repeat: -1,
        ease: "none",
      });

      // NUMBER COUNTERS
      gsap.utils.toArray(".animated-number").forEach((element) => {
        const target = Number(element.dataset.value || 0);
        const counter = { value: 0 };

        gsap.to(counter, {
          value: target,
          duration: 1.5,
          delay: 0.5,
          ease: "power2.out",
          onUpdate: () => {
            element.textContent = Math.round(counter.value);
          },
        });
      });

    }, dashboardRef);

    return () => ctx.revert();
  }, [loading, dashboardData]);

  const appointments = dashboardData?.appointments || {};
  const services = dashboardData?.services || {};
  const courses = dashboardData?.courses || {};
  const users = dashboardData?.users || {};
  const recentAppointments = dashboardData?.recentAppointments || [];

  const appointmentTotal = appointments.total || 0;

  const getPercentage = (value) => {
    if (!appointmentTotal) return 0;
    return Math.round((value / appointmentTotal) * 100);
  };

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const statCards = [
    {
      title: "Total Appointments",
      value: appointments.total || 0,
      icon: "✧",
      note: "All bookings",
      className: "gold",
    },
    {
      title: "Our Customers",
      value: users.customers || 0,
      icon: "♡",
      note: "Customer community",
      className: "rose",
    },
    {
      title: "Total Services",
      value: services.total || 0,
      icon: "✿",
      note: `${services.active || 0} active services`,
      className: "brown",
    },
    {
      title: "Total Courses",
      value: courses.total || 0,
      icon: "❀",
      note: `${courses.active || 0} active courses`,
      className: "cream",
    },
  ];

  const appointmentStatuses = [
    { label: "Pending", value: appointments.pending || 0, color: "#C69C55" },
    { label: "Approved", value: appointments.approved || 0, color: "#8B9A77" },
    { label: "Completed", value: appointments.completed || 0, color: "#A17B60" },
    { label: "Rejected", value: appointments.rejected || 0, color: "#B97870" },
    { label: "Cancelled", value: appointments.cancelled || 0, color: "#9B9290" },
  ];

  if (loading) {
    return (
      <>
        <style>{dashboardCSS}</style>
        <div className="dashboard-loading">
          <div className="loading-flower">✿</div>
          <h3>Welcome to Elora</h3>
          <p>Preparing something beautiful...</p>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <style>{dashboardCSS}</style>
        <div className="dashboard-error">
          <span>♡</span>
          <h2>Something went wrong</h2>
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

        {/* TOP BAR */}
        <div className="dashboard-topbar">
          <div>
            <p className="small-heading">ELORA BEAUTY ACADEMY</p>
            <h2>Dashboard</h2>
          </div>

          <button
            className="refresh-button"
            onClick={() => getDashboardData(true)}
            disabled={refreshing}
          >
            <span className={refreshing ? "spin" : ""}>↻</span>
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* WELCOME BANNER */}
        <section className="welcome-banner">
          <div className="welcome-content">
            <span className="welcome-tag">
              ✨ YOUR BEAUTY SPACE
            </span>

            <h1>Welcome to Elora!</h1>

            <h2>Sumiti &amp; Loveleen <span>♡</span></h2>

            <p>
              Lovely to have you both here. Let's make today beautiful!
            </p>

            <div className="welcome-bottom">
              <span className="welcome-line"></span>
              <span>Beauty • Elegance • Confidence</span>
            </div>
          </div>

          <div className="welcome-decoration">
            <div className="decoration-circle">
              <span>✿</span>
            </div>
            <div className="decoration-star star-one">✧</div>
            <div className="decoration-star star-two">✦</div>
            <div className="decoration-star star-three">♡</div>
            <div className="decoration-star star-four">✿</div>
          </div>
        </section>

        {/* STATISTICS */}
        <div className="section-heading">
          <div>
            <span className="small-heading">YOUR BUSINESS AT A GLANCE</span>
            <h2>Overview</h2>
          </div>
          <span className="section-flower">✿</span>
        </div>

        <div className="stats-grid">
          {statCards.map((item, index) => (
            <div
              className={`stat-card ${item.className}`}
              key={index}
            >
              <div className="stat-card-top">
                <div className="stat-icon">{item.icon}</div>
                <span className="stat-arrow">↗</span>
              </div>

              <h3
                className="animated-number"
                data-value={item.value}
              >
                0
              </h3>

              <p className="stat-title">{item.title}</p>
              <span className="stat-note">{item.note}</span>
            </div>
          ))}
        </div>

        {/* MIDDLE SECTION */}
        <div className="dashboard-middle">

          {/* APPOINTMENT OVERVIEW */}
          <section className="dashboard-panel appointment-panel">
            <div className="panel-heading">
              <div>
                <span className="small-heading">BOOKING ACTIVITY</span>
                <h2>Appointment Overview</h2>
              </div>
              <div className="panel-icon">♡</div>
            </div>

            <div className="appointment-total">
              <h3>{appointmentTotal}</h3>
              <p>Total appointments</p>
            </div>

            <div className="progress-track">
              {appointmentStatuses.map((item, index) => (
                <div
                  key={index}
                  style={{
                    width: `${getPercentage(item.value)}%`,
                    background: item.color,
                  }}
                ></div>
              ))}
            </div>

            <div className="status-list">
              {appointmentStatuses.map((item, index) => (
                <div className="status-item" key={index}>
                  <div className="status-name">
                    <span
                      className="status-dot"
                      style={{ background: item.color }}
                    ></span>
                    {item.label}
                  </div>

                  <div className="status-value">
                    <span>{item.value}</span>
                    <small>{getPercentage(item.value)}%</small>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* BUSINESS INSIGHTS */}
          <section className="dashboard-panel insights-panel">
            <div className="panel-heading">
              <div>
                <span className="small-heading">ELORA COMMUNITY</span>
                <h2>Business Insights</h2>
              </div>
              <div className="panel-icon">✧</div>
            </div>

            <div className="insight-item">
              <div className="insight-icon">♡</div>
              <div className="insight-details">
                <p>Total Users</p>
                <h3>{users.total || 0}</h3>
              </div>
            </div>

            <div className="insight-item">
              <div className="insight-icon">✿</div>
              <div className="insight-details">
                <p>Beauticians</p>
                <h3>{users.beauticians || 0}</h3>
              </div>
            </div>

            <div className="insight-item">
              <div className="insight-icon">❀</div>
              <div className="insight-details">
                <p>Students</p>
                <h3>{users.students || 0}</h3>
              </div>
            </div>

            <div className="insight-footer">
              <span>Growing beautifully, one day at a time.</span>
              <span>♡</span>
            </div>
          </section>
        </div>

        {/* SECONDARY CARDS */}
        <div className="secondary-grid">
          <div className="secondary-card">
            <div className="secondary-icon">✧</div>
            <div>
              <p>Active Services</p>
              <h3>{services.active || 0}</h3>
              <span>Available for booking</span>
            </div>
          </div>

          <div className="secondary-card">
            <div className="secondary-icon">❀</div>
            <div>
              <p>Active Courses</p>
              <h3>{courses.active || 0}</h3>
              <span>Available for learning</span>
            </div>
          </div>

          <div className="secondary-card">
            <div className="secondary-icon">♡</div>
            <div>
              <p>Active Users</p>
              <h3>{users.active || 0}</h3>
              <span>Connected with Elora</span>
            </div>
          </div>
        </div>

        {/* RECENT APPOINTMENTS */}
        <section className="dashboard-panel recent-panel">
          <div className="panel-heading recent-heading">
            <div>
              <span className="small-heading">LATEST BOOKINGS</span>
              <h2>Recent Appointments</h2>
              <p>Stay updated with your latest customer bookings.</p>
            </div>
            <div className="panel-icon">✿</div>
          </div>

          {recentAppointments.length > 0 ? (
            <div className="table-wrapper">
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
                            {(item.name || item.userId?.name || "C")
                              .charAt(0)
                              .toUpperCase()}
                          </div>
                          <span>
                            {item.name || item.userId?.name || "Customer"}
                          </span>
                        </div>
                      </td>

                      <td>{item.serviceName || "—"}</td>
                      <td>{item.beauticianId?.name || "—"}</td>
                      <td>{formatDate(item.date)}</td>
                      <td>{item.time || "—"}</td>

                      <td>
                        <span
                          className={`appointment-status ${
                            (item.status || "pending").toLowerCase()
                          }`}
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
              <span>♡</span>
              <h3>No appointments yet</h3>
              <p>Your latest bookings will appear here.</p>
            </div>
          )}
        </section>

        {/* FOOTER QUOTE */}
        <div className="dashboard-quote">
          <span>“</span>
          <p>
            Beauty is an art, and every appointment is another opportunity
            to make someone feel special.
          </p>
          <small>— ELORA BEAUTY ACADEMY ♡</small>
        </div>

      </div>
    </>
  );
}

const dashboardCSS = `
.elora-dashboard {
  background: #FAF7F2;
  min-height: 100vh;
  padding: 28px;
  color: #49372C;
  font-family: Arial, sans-serif;
  overflow: hidden;
}

/* TOP BAR */

.dashboard-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 25px;
}

.small-heading {
  display: block;
  color: #A17C53;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 2px;
  margin-bottom: 7px;
}

.dashboard-topbar h2 {
  font-family: Georgia, serif;
  font-size: 28px;
  margin: 0;
  color: #49372C;
}

.refresh-button {
  border: 1px solid #E4D5C4;
  background: #FFFCF8;
  color: #73563E;
  padding: 11px 17px;
  border-radius: 30px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: .3s;
}

.refresh-button:hover {
  background: #574438;
  color: white;
  transform: translateY(-3px);
  box-shadow: 0 8px 18px #57443825;
}

.refresh-button span {
  font-size: 17px;
  margin-right: 7px;
  display: inline-block;
}

.spin {
  animation: spin .8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* WELCOME BANNER */

.welcome-banner {
  position: relative;
  overflow: hidden;
  min-height: 260px;
  border-radius: 23px;
  padding: 38px 42px;
  background: linear-gradient(115deg, #EDE0D1, #F8F0E6 60%, #E5D2BE);
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 38px;
  box-shadow: 0 10px 30px rgba(90, 65, 45, .06);
  isolation: isolate;
}

.welcome-banner::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(
    110deg,
    transparent 25%,
    rgba(255,255,255,.65) 48%,
    transparent 70%
  );
  transform: translateX(-120%);
  animation: goldenShine 6s ease-in-out infinite;
}

@keyframes goldenShine {
  0%, 45% { transform: translateX(-120%); }
  75%, 100% { transform: translateX(120%); }
}

.welcome-content {
  position: relative;
  z-index: 2;
}

.welcome-tag {
  color: #A27D54;
  font-size: 10px;
  letter-spacing: 2px;
  font-weight: 700;
}

.welcome-content h1 {
  font-family: Georgia, serif;
  font-size: clamp(30px, 4vw, 45px);
  font-weight: 500;
  color: #49372C;
  margin: 15px 0 5px;
}

.welcome-content h2 {
  font-family: Georgia, serif;
  font-size: 24px;
  font-weight: 400;
  font-style: italic;
  color: #A47C51;
  margin: 0 0 12px;
}

.welcome-content h2 span {
  color: #B89462;
}

.welcome-content > p {
  font-size: 13px;
  color: #786451;
  margin: 0;
}

.welcome-bottom {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 26px;
  font-size: 9px;
  letter-spacing: 1.5px;
  color: #94775C;
  text-transform: uppercase;
}

.welcome-line {
  width: 35px;
  height: 1px;
  background: #B89462;
}

.welcome-decoration {
  position: absolute;
  right: 10%;
  top: 50%;
  transform: translateY(-50%);
  width: 190px;
  height: 190px;
  border: 1px solid rgba(184, 148, 98, .4);
  border-radius: 50%;
  display: grid;
  place-items: center;
}

.decoration-circle {
  width: 145px;
  height: 145px;
  border: 1px solid rgba(184, 148, 98, .55);
  background: rgba(255,255,255,.23);
  border-radius: 50%;
  display: grid;
  place-items: center;
}

.decoration-circle span {
  font-size: 88px;
  color: #B89462;
  font-family: Georgia, serif;
}

.decoration-star {
  position: absolute;
  color: #AD875D;
}

.star-one {
  top: 8px;
  right: 25px;
  font-size: 25px;
}

.star-two {
  bottom: 15px;
  left: 10px;
  font-size: 22px;
}

.star-three {
  top: 35px;
  left: 3px;
  font-size: 20px;
}

.star-four {
  bottom: 12px;
  right: 15px;
  font-size: 18px;
}

/* SECTION HEADINGS */

.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}

.section-heading h2,
.panel-heading h2 {
  font-family: Georgia, serif;
  font-size: 22px;
  font-weight: 500;
  color: #49372C;
  margin: 0;
}

.section-flower {
  font-size: 25px;
  color: #B89462;
  animation: flowerRotate 12s linear infinite;
}

@keyframes flowerRotate {
  to { transform: rotate(360deg); }
}

/* STAT CARDS */

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 17px;
  margin-bottom: 25px;
}

.stat-card {
  position: relative;
  overflow: hidden;
  border-radius: 17px;
  padding: 21px;
  min-height: 160px;
  border: 1px solid #EEE5DA;
  background: #FFFCF8;
  transition: transform .4s ease, box-shadow .4s ease;
}

.stat-card::after {
  content: "";
  position: absolute;
  width: 110px;
  height: 110px;
  right: -55px;
  bottom: -60px;
  background: rgba(184,148,98,.12);
  border-radius: 50%;
  transition: .5s ease;
}

.stat-card:hover::after {
  transform: scale(2.5);
}

.stat-card:hover {
  transform: translateY(-9px) scale(1.015);
  box-shadow: 0 18px 35px rgba(87,68,56,.13);
  border-color: #D5B58E;
}

.stat-card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-icon {
  width: 40px;
  height: 40px;
  border-radius: 13px;
  display: grid;
  place-items: center;
  font-size: 22px;
  transition: transform .4s ease;
}

.stat-card:hover .stat-icon {
  transform: rotate(-12deg) scale(1.15);
}

.gold .stat-icon { background: #F1E5D1; color: #A77D46; }
.rose .stat-icon { background: #F2E5E1; color: #A8786C; }
.brown .stat-icon { background: #EAE0D7; color: #76573F; }
.cream .stat-icon { background: #F1EBDD; color: #9B845B; }

.stat-arrow {
  color: #B9A58E;
  font-size: 19px;
  transition: .3s;
}

.stat-card:hover .stat-arrow {
  transform: translate(4px, -4px);
  color: #A47C51;
}

.stat-card h3 {
  font-family: Georgia, serif;
  font-size: 32px;
  font-weight: 500;
  margin: 15px 0 3px;
  color: #49372C;
  position: relative;
  z-index: 1;
}

.stat-title {
  color: #5C493B;
  font-size: 12px;
  font-weight: 700;
  margin: 0 0 6px;
  position: relative;
  z-index: 1;
}

.stat-note {
  color: #9B8979;
  font-size: 10px;
  position: relative;
  z-index: 1;
}

/* PANELS */

.dashboard-middle {
  display: grid;
  grid-template-columns: 1.2fr .8fr;
  gap: 18px;
  margin-bottom: 20px;
}

.dashboard-panel {
  background: #FFFCF8;
  border: 1px solid #EEE5DA;
  border-radius: 18px;
  padding: 24px;
  box-shadow: 0 5px 18px rgba(79, 57, 39, .025);
  transition: transform .4s ease, box-shadow .4s ease;
}

.dashboard-panel:hover {
  transform: translateY(-4px);
  box-shadow: 0 15px 32px rgba(87,68,56,.08);
}

.panel-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 23px;
}

.panel-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: #F2E9DC;
  color: #A47C51;
  font-size: 20px;
  transition: .4s;
}

.dashboard-panel:hover .panel-icon {
  transform: rotate(15deg) scale(1.1);
}

.appointment-total h3 {
  font-family: Georgia, serif;
  font-size: 35px;
  font-weight: 500;
  margin: 0;
  color: #49372C;
}

.appointment-total p {
  color: #988675;
  font-size: 11px;
  margin: 4px 0 17px;
}

.progress-track {
  height: 9px;
  width: 100%;
  display: flex;
  overflow: hidden;
  border-radius: 20px;
  background: #F0E9E0;
  margin-bottom: 23px;
}

.progress-track div {
  height: 100%;
  transition: width .8s ease;
}

.status-list {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px 20px;
}

.status-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11px;
  color: #786858;
}

.status-name {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.status-value {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #49372C;
  font-weight: 700;
}

.status-value small {
  color: #A08D7A;
  font-size: 9px;
  font-weight: 400;
}

/* BUSINESS INSIGHTS */

.insights-panel {
  background: #F5EEE5;
}

.insight-item {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 12px 0;
  border-bottom: 1px solid #E8DBCD;
  transition: padding .3s ease;
}

.insight-item:hover {
  padding-left: 7px;
}

.insight-icon {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: #FFFCF8;
  color: #A47C51;
  display: grid;
  place-items: center;
  font-size: 20px;
  transition: transform .4s ease;
}

.insight-item:hover .insight-icon {
  transform: rotate(12deg) scale(1.12);
}

.insight-details p {
  color: #927F6E;
  font-size: 10px;
  margin: 0 0 3px;
}

.insight-details h3 {
  font-family: Georgia, serif;
  font-size: 21px;
  font-weight: 500;
  color: #49372C;
  margin: 0;
}

.insight-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 17px;
  font-family: Georgia, serif;
  font-style: italic;
  font-size: 11px;
  color: #9B7956;
}

/* SECONDARY CARDS */

.secondary-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 17px;
  margin-bottom: 25px;
}

.secondary-card {
  background: #FFFCF8;
  border: 1px solid #EEE5DA;
  border-radius: 15px;
  padding: 18px;
  display: flex;
  align-items: center;
  gap: 14px;
  transition: .35s ease;
  overflow: hidden;
}

.secondary-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 25px rgba(79, 57, 39, .08);
  border-color: #D5B58E;
}

.secondary-icon {
  width: 43px;
  height: 43px;
  flex-shrink: 0;
  background: #F1E7D9;
  color: #A47C51;
  border-radius: 13px;
  display: grid;
  place-items: center;
  font-size: 23px;
  transition: transform .4s ease;
}

.secondary-card:hover .secondary-icon {
  transform: rotate(-15deg) scale(1.15);
}

.secondary-card p {
  color: #927F6E;
  font-size: 10px;
  margin: 0 0 4px;
}

.secondary-card h3 {
  color: #49372C;
  font-family: Georgia, serif;
  font-size: 24px;
  font-weight: 500;
  margin: 0 0 3px;
}

.secondary-card span {
  color: #A08D7A;
  font-size: 9px;
}

/* RECENT APPOINTMENTS */

.recent-panel {
  margin-bottom: 22px;
}

.recent-heading {
  margin-bottom: 20px;
}

.recent-heading p {
  font-size: 11px;
  color: #9B8979;
  margin: 7px 0 0;
}

.table-wrapper {
  width: 100%;
  overflow-x: auto;
}

.appointment-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 720px;
}

.appointment-table th {
  text-align: left;
  color: #A08B76;
  background: #F8F3EC;
  padding: 14px 12px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: .5px;
}

.appointment-table td {
  padding: 14px 12px;
  border-bottom: 1px solid #F0E9E0;
  color: #665344;
  font-size: 11px;
}

.appointment-table tbody tr {
  transition: background .3s ease, transform .3s ease;
}

.appointment-table tbody tr:hover {
  transform: translateX(5px);
  background: #F8F0E7;
}

.customer-cell {
  display: flex;
  align-items: center;
  gap: 9px;
  font-weight: 600;
}

.customer-avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: #EEE1D1;
  color: #856548;
  font-family: Georgia, serif;
  font-size: 13px;
}

.appointment-status {
  display: inline-block;
  padding: 6px 10px;
  border-radius: 20px;
  font-size: 9px;
  font-weight: 700;
  text-transform: capitalize;
}

.appointment-status.pending {
  background: #F7EEDB;
  color: #A37C39;
}

.appointment-status.approved {
  background: #E8EFE4;
  color: #69815C;
}

.appointment-status.completed {
  background: #EDE5DA;
  color: #806344;
}

.appointment-status.rejected {
  background: #F4E5E2;
  color: #AD6C62;
}

.appointment-status.cancelled {
  background: #ECE8E6;
  color: #817875;
}

.empty-appointments {
  text-align: center;
  padding: 35px 15px;
}

.empty-appointments span {
  color: #B89462;
  font-size: 35px;
}

.empty-appointments h3 {
  font-family: Georgia, serif;
  font-weight: 500;
  color: #49372C;
}

.empty-appointments p {
  color: #9B8979;
  font-size: 12px;
}

/* FOOTER QUOTE */

.dashboard-quote {
  text-align: center;
  padding: 25px 15px;
  background: #F1E8DD;
  border-radius: 16px;
  transition: transform .4s ease;
}

.dashboard-quote:hover {
  transform: scale(1.01);
}

.dashboard-quote > span {
  font-family: Georgia, serif;
  font-size: 35px;
  color: #B89462;
  line-height: 1;
}

.dashboard-quote p {
  font-family: Georgia, serif;
  font-style: italic;
  font-size: 15px;
  color: #715A46;
  margin: 5px auto 12px;
  max-width: 520px;
  line-height: 1.7;
}

.dashboard-quote small {
  color: #A17C53;
  font-size: 9px;
  letter-spacing: 2px;
}

/* LOADING AND ERROR */

.dashboard-loading,
.dashboard-error {
  min-height: 65vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #FAF7F2;
  color: #725A44;
  text-align: center;
  font-family: Arial, sans-serif;
}

.loading-flower {
  color: #B89462;
  font-size: 45px;
  animation: flowerRotate 3s linear infinite;
}

.dashboard-loading h3 {
  font-family: Georgia, serif;
  font-size: 24px;
  font-weight: 500;
  margin: 12px 0 5px;
}

.dashboard-loading p {
  font-size: 12px;
  color: #9B8979;
}

.dashboard-error > span {
  font-size: 40px;
  color: #B89462;
}

.dashboard-error h2 {
  font-family: Georgia, serif;
  font-weight: 500;
}

.dashboard-error p {
  font-size: 12px;
}

.dashboard-error button {
  background: #574438;
  color: white;
  border: none;
  padding: 11px 22px;
  border-radius: 25px;
  cursor: pointer;
  margin-top: 10px;
  transition: .3s;
}

.dashboard-error button:hover {
  background: #A47C51;
}

/* RESPONSIVE */

@media (max-width: 1000px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .dashboard-middle {
    grid-template-columns: 1fr;
  }

  .welcome-decoration {
    right: 5%;
    opacity: .7;
  }
}

@media (max-width: 650px) {
  .elora-dashboard {
    padding: 16px;
  }

  .dashboard-topbar h2 {
    font-size: 23px;
  }

  .welcome-banner {
    min-height: 230px;
    padding: 27px 22px;
    border-radius: 17px;
  }

  .welcome-content h1 {
    font-size: 31px;
  }

  .welcome-content h2 {
    font-size: 20px;
  }

  .welcome-content > p {
    max-width: 240px;
    line-height: 1.6;
  }

  .welcome-decoration {
    width: 105px;
    height: 105px;
    right: -18px;
    top: 23%;
    opacity: .25;
  }

  .decoration-circle {
    width: 80px;
    height: 80px;
  }

  .decoration-circle span {
    font-size: 50px;
  }

  .welcome-bottom {
    font-size: 8px;
    margin-top: 20px;
  }

  .stats-grid {
    gap: 11px;
  }

  .stat-card {
    padding: 15px;
    min-height: 145px;
  }

  .stat-card h3 {
    font-size: 27px;
  }

  .stat-title {
    font-size: 11px;
  }

  .dashboard-panel {
    padding: 17px;
  }

  .panel-heading h2 {
    font-size: 19px;
  }

  .status-list {
    grid-template-columns: 1fr;
  }

  .secondary-grid {
    grid-template-columns: 1fr;
    gap: 11px;
  }

  .dashboard-quote p {
    font-size: 13px;
  }
}

@media (max-width: 380px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }

  .welcome-content h1 {
    font-size: 27px;
  }

  .refresh-button {
    padding: 9px 11px;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
    transition-duration: .01ms !important;
  }
}
`;
