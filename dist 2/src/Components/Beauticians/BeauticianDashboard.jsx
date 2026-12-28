import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import gsap from "gsap";
import {
  CalendarDays,
  Users,
  Clock,
  CheckCircle2,
  RefreshCw,
  ArrowRight,
  Sparkles,
  Check,
  X
} from "lucide-react";
import {
  getBeauticianDashboard,
  getMyAppointments,
  getMyClients,
  getBeauticianProfile,
  updateAppointmentStatus
} from "../../services/BeauticianService";

const getLocalTodayKey = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const getDateKey = (value) => {
  if (!value) return "";
  if (typeof value === "string") {
    const match = value.match(/^(\d{4}-\d{2}-\d{2})/);
    if (match) return match[1];
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const formatDisplayDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const formatDisplayTime = (time) => {
  if (!time) return "—";
  const parts = String(time).split(":");
  if (parts.length < 2) return time;
  const date = new Date();
  date.setHours(Number(parts[0]) || 0, Number(parts[1]) || 0);
  if (Number.isNaN(date.getTime())) return time;
  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true
  });
};

function CountUpNumber({ target }) {
  const numericTarget = Number(target) || 0;
  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [display, setDisplay] = useState(prefersReduced ? numericTarget : 0);

  useEffect(() => {
    if (prefersReduced) return;

    let frameId;
    const duration = 650;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * numericTarget));
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [numericTarget, prefersReduced]);

  return <>{(prefersReduced ? numericTarget : display).toLocaleString("en-IN")}</>;
}

export default function BeauticianDashboard() {
  const navigate = useNavigate();
  const dashRef = useRef(null);

  const [dashboard, setDashboard] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    completed: 0,
    cancelled: 0,
    todayAppointments: 0
  });
  const [appointments, setAppointments] = useState([]);
  const [clients, setClients] = useState([]);
  const [beauticianName, setBeauticianName] = useState(
    () => localStorage.getItem("name") || "Specialist"
  );
  const [beauticianImage, setBeauticianImage] = useState("");
  const [scheduleScope, setScheduleScope] = useState("today");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");

  const fetchDashboard = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError("");

      const [dashRes, aptRes, clientRes, profRes] = await Promise.allSettled([
        getBeauticianDashboard(),
        getMyAppointments({ startPoint: 0, limit: 100 }),
        getMyClients(),
        getBeauticianProfile()
      ]);

      if (dashRes.status === "fulfilled" && dashRes.value?.data?.success) {
        setDashboard(dashRes.value.data.data || {});
      } else if (
        dashRes.status === "rejected" &&
        aptRes.status === "rejected"
      ) {
        setError("Unable to load dashboard data");
      }

      if (aptRes.status === "fulfilled" && aptRes.value?.data?.success) {
        setAppointments(aptRes.value.data.data || []);
      }

      if (clientRes.status === "fulfilled" && clientRes.value?.data?.success) {
        setClients(clientRes.value.data.data || []);
      }

      if (profRes.status === "fulfilled" && profRes.value?.data?.success) {
        const user = profRes.value.data.data || {};
        if (user.name) setBeauticianName(user.name);
        if (user.profileImage) setBeauticianImage(user.profileImage);
      }
    } catch (err) {
      console.error("Dashboard Error:", err);
      setError(err.response?.data?.message || "Unable to load dashboard data");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  useEffect(() => {
    if (loading || !dashRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".bp-hero-banner", {
        opacity: 0,
        y: 16,
        duration: 0.55,
        ease: "power3.out"
      });
      gsap.from(".bp-kpi-card", {
        opacity: 0,
        y: 16,
        duration: 0.45,
        stagger: 0.08,
        delay: 0.08,
        ease: "power2.out"
      });
    }, dashRef);

    return () => ctx.revert();
  }, [loading]);

  const handleQuickStatus = async (e, appointmentId, status) => {
    e.stopPropagation();
    if (updatingId) return;
    try {
      setUpdatingId(appointmentId);
      const res = await updateAppointmentStatus({ appointmentId, status });
      if (res?.data?.success) {
        await fetchDashboard(true);
      } else {
        setError(res?.data?.message || "Unable to update appointment status.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update appointment.");
    } finally {
      setUpdatingId(null);
    }
  };

  const todayKey = getLocalTodayKey();

  const upcomingList = useMemo(() => {
    return [...appointments]
      .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
      .slice(0, 4);
  }, [appointments]);

  const scheduleList = useMemo(() => {
    const sorted = [...appointments].sort((a, b) =>
      String(a.time || "").localeCompare(String(b.time || ""))
    );
    if (scheduleScope === "today") {
      return sorted.filter((item) => getDateKey(item.date) === todayKey);
    }
    return sorted.slice(0, 5);
  }, [appointments, scheduleScope, todayKey]);

  const kpiCards = [
    {
      title: "Total Appointments",
      value: Number(dashboard.total) || 0,
      meta: `${Number(dashboard.pending) || 0} Pending`,
      icon: CalendarDays,
      to: "/beautician/appointments"
    },
    {
      title: "My Clients",
      value: clients.length,
      meta: "Salon Guests",
      icon: Users,
      to: "/beautician/clients"
    },
    {
      title: "Today's Schedule",
      value: Number(dashboard.todayAppointments) || 0,
      meta: "Booked Today",
      icon: Clock,
      to: "/beautician/schedule"
    },
    {
      title: "Completed Services",
      value: Number(dashboard.completed) || 0,
      meta: `${Number(dashboard.approved) || 0} Approved`,
      icon: CheckCircle2,
      to: "/beautician/earnings"
    }
  ];

  if (loading) {
    return (
      <>
        <style>{beauticianDashCSS}</style>
        <div className="bp-state-box">
          <div className="bp-loader" />
          <h3 className="bp-serif">Preparing Your Workspace</h3>
          <p>Loading your live appointments, schedule & client activity...</p>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{beauticianDashCSS}</style>

      <div className="beautician-dashboard" ref={dashRef}>
        {/* 1. LUXURY WELCOME BANNER */}
        <section className="bp-hero-banner">
          <div className="bp-hero-glow" />

          <div className="bp-hero-text">
            <span className="bp-hero-script bp-serif">Welcome Back,</span>
            <h1 className="bp-hero-name bp-serif">{beauticianName}</h1>
            <div className="bp-hero-sub">
              <span className="bp-line" />
              <span>Beautician Panel</span>
              <span className="bp-line" />
            </div>
          </div>

          <div className="bp-hero-art">
            <img
              src="/images/imghome1.jpg"
              alt="Elora Beauty Studio"
              className="bp-hero-photo"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>

          <button
            type="button"
            className="bp-refresh-pill"
            onClick={() => fetchDashboard(true)}
            disabled={refreshing}
          >
            <RefreshCw size={14} className={refreshing ? "bp-spin" : ""} />
            <span>{refreshing ? "Syncing..." : "Refresh"}</span>
          </button>
        </section>

        {error && (
          <div className="bp-error-banner" role="alert">
            <span>{error}</span>
            <button type="button" onClick={() => fetchDashboard(true)}>
              Retry
            </button>
          </div>
        )}

        {/* 2. STATISTIC KPI CARDS */}
        <section className="bp-kpi-grid" aria-label="Beautician Statistics">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                type="button"
                key={card.title}
                className="bp-kpi-card"
                onClick={() => navigate(card.to)}
              >
                <div className="bp-kpi-icon">
                  <Icon size={22} />
                </div>

                <div className="bp-kpi-content">
                  <strong className="bp-kpi-value">
                    <CountUpNumber target={card.value} />
                  </strong>
                  <span className="bp-kpi-label">{card.title}</span>
                </div>

                <span className="bp-kpi-meta">{card.meta}</span>
              </button>
            );
          })}
        </section>

        {/* 3. LOWER 3-PANEL BENTO SECTION */}
        <section className="bp-bento-grid">
          {/* Upcoming Appointments */}
          <div className="bp-panel bp-fade-up">
            <div className="bp-panel-head">
              <div className="bp-panel-title">
                <CalendarDays size={18} className="bp-gold-icon" />
                <h2 className="bp-serif">Upcoming Appointments</h2>
              </div>

              <Link to="/beautician/appointments" className="bp-view-all-pill">
                <span>View All</span>
                <ArrowRight size={13} />
              </Link>
            </div>

            {upcomingList.length > 0 ? (
              <div className="bp-upcoming-list">
                {upcomingList.map((item) => {
                  const clientName =
                    item.userId?.name || item.name || "Customer";
                  const clientImg = item.userId?.profileImage || "";
                  const serviceName =
                    item.serviceId?.serviceName ||
                    item.serviceName ||
                    "Beauty Service";
                  const rawStatus = item.status || "Pending";
                  const statusClass = rawStatus.toLowerCase();
                  const isPending = statusClass === "pending";

                  return (
                    <div
                      key={item._id}
                      className="bp-upcoming-row"
                      onClick={() => navigate("/beautician/appointments")}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          navigate("/beautician/appointments");
                        }
                      }}
                    >
                      <div className="bp-upcoming-client">
                        {clientImg ? (
                          <img
                            src={clientImg}
                            alt={clientName}
                            className="bp-client-avatar"
                          />
                        ) : (
                          <span className="bp-client-avatar-fallback">
                            {clientName.charAt(0).toUpperCase()}
                          </span>
                        )}
                        <div className="bp-client-info">
                          <strong>{clientName}</strong>
                          <small>{serviceName}</small>
                        </div>
                      </div>

                      <div className="bp-upcoming-time">
                        <strong>{formatDisplayDate(item.date)}</strong>
                        <small>{formatDisplayTime(item.time)}</small>
                      </div>

                      <div className="bp-upcoming-status-col">
                        <span className={`bp-status-badge ${statusClass}`}>
                          {rawStatus}
                        </span>
                        {isPending && (
                          <div className="bp-inline-actions">
                            <button
                              type="button"
                              className="bp-mini-action approve"
                              title="Approve Appointment"
                              aria-label="Approve Appointment"
                              disabled={updatingId === item._id}
                              onClick={(e) =>
                                handleQuickStatus(e, item._id, "Approved")
                              }
                            >
                              <Check size={12} />
                            </button>
                            <button
                              type="button"
                              className="bp-mini-action reject"
                              title="Reject Appointment"
                              aria-label="Reject Appointment"
                              disabled={updatingId === item._id}
                              onClick={(e) =>
                                handleQuickStatus(e, item._id, "Rejected")
                              }
                            >
                              <X size={12} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bp-empty-state">
                No appointments assigned yet.
              </div>
            )}
          </div>

          {/* Daily Schedule Timeline */}
          <div className="bp-panel bp-fade-up">
            <div className="bp-panel-head">
              <div className="bp-panel-title">
                <Clock size={18} className="bp-gold-icon" />
                <h2 className="bp-serif">Your Schedule</h2>
              </div>

              <select
                className="bp-schedule-select"
                value={scheduleScope}
                onChange={(e) => setScheduleScope(e.target.value)}
                aria-label="Select schedule range"
              >
                <option value="today">Today</option>
                <option value="all">Upcoming All</option>
              </select>
            </div>

            {scheduleList.length > 0 ? (
              <div className="bp-timeline">
                {scheduleList.map((item) => {
                  const clientName =
                    item.userId?.name || item.name || "Customer";
                  const serviceName =
                    item.serviceId?.serviceName ||
                    item.serviceName ||
                    "Treatment";

                  return (
                    <div
                      key={item._id}
                      className="bp-timeline-row"
                      onClick={() => navigate("/beautician/schedule")}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          navigate("/beautician/schedule");
                        }
                      }}
                    >
                      <span className="bp-tl-time">
                        {formatDisplayTime(item.time)}
                      </span>
                      <span className="bp-tl-node">
                        <span className="bp-tl-dot" />
                      </span>
                      <span className="bp-tl-label">
                        {serviceName} — <strong>{clientName}</strong>
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bp-empty-state">
                <p>No appointments scheduled for today.</p>
                <button
                  type="button"
                  className="bp-text-link-btn"
                  onClick={() => setScheduleScope("all")}
                >
                  View recent schedule →
                </button>
              </div>
            )}
          </div>

          {/* Profile Promotional Card */}
          <div className="bp-promo-card bp-fade-up">
            <img
              src={beauticianImage || "/images/makartistry.jpg"}
              alt="Elora Beauty Artistry"
              className="bp-promo-bg"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            <div className="bp-promo-overlay" />

            <div className="bp-promo-content">
              <span className="bp-promo-badge">
                <Sparkles size={13} /> Elora Specialist
              </span>
              <h3 className="bp-promo-title bp-serif">
                Beauty is <br />
                <em>Your Passion</em>
              </h3>
              <p className="bp-promo-sub">Keep Shining...</p>

              <Link to="/beautician/profile" className="bp-promo-btn">
                <span>View Profile</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

const beauticianDashCSS = `
  .beautician-dashboard {
    width: 100%;
    max-width: 1480px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  /* ---- 1. HERO WELCOME BANNER ---- */
  .bp-hero-banner {
    position: relative;
    min-height: 158px;
    border-radius: 20px;
    padding: 24px 32px;
    background: linear-gradient(125deg, #2B160B 0%, #522D16 48%, #8F6029 100%);
    border: 1px solid rgba(230, 190, 122, 0.38);
    box-shadow: var(--bp-shadow);
    display: flex;
    align-items: center;
    justify-content: space-between;
    overflow: hidden;
  }

  html[data-theme="light"] .bp-hero-banner {
    background: linear-gradient(125deg, #FBF0DF 0%, #F1DEC2 52%, #DFBC87 100%);
    border-color: rgba(201, 149, 78, 0.45);
  }

  .bp-hero-glow {
    position: absolute;
    inset: 0;
    background: radial-gradient(circle at 22% 20%, rgba(240, 203, 139, 0.2), transparent 50%);
    pointer-events: none;
  }

  .bp-hero-text {
    position: relative;
    z-index: 3;
    max-width: 60%;
  }

  .bp-hero-script {
    display: block;
    font-size: 22px;
    font-style: italic;
    color: #F4D8A8;
    margin-bottom: 2px;
  }

  html[data-theme="light"] .bp-hero-script {
    color: #8F5B23;
  }

  .bp-hero-name {
    margin: 0;
    font-size: clamp(25px, 2.8vw, 38px);
    font-weight: 700;
    color: #FFF8EC;
    line-height: 1.08;
  }

  html[data-theme="light"] .bp-hero-name {
    color: #2B150A;
  }

  .bp-hero-sub {
    margin-top: 10px;
    display: flex;
    align-items: center;
    gap: 10px;
    color: #E7C389;
    font-size: 13.5px;
    font-weight: 500;
    letter-spacing: 0.08em;
  }

  html[data-theme="light"] .bp-hero-sub {
    color: #6B3F1B;
  }

  .bp-line {
    width: 28px;
    height: 1px;
    background: currentColor;
    opacity: 0.65;
  }

  .bp-hero-art {
    position: absolute;
    right: 0;
    top: 0;
    bottom: 0;
    width: 44%;
    overflow: hidden;
    pointer-events: none;
  }

  .bp-hero-photo {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 22%;
    -webkit-mask-image: linear-gradient(to left, rgba(0,0,0,1) 44%, rgba(0,0,0,0) 100%);
    mask-image: linear-gradient(to left, rgba(0,0,0,1) 44%, rgba(0,0,0,0) 100%);
    transition: transform 0.7s ease;
  }

  .bp-hero-banner:hover .bp-hero-photo {
    transform: scale(1.04);
  }

  .bp-refresh-pill {
    position: relative;
    z-index: 4;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 8px 15px;
    border-radius: 999px;
    border: 1px solid rgba(255, 240, 206, 0.55);
    background: rgba(27, 14, 7, 0.68);
    backdrop-filter: blur(8px);
    color: #F9E5C8;
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.25s ease;
  }

  .bp-refresh-pill:hover {
    background: linear-gradient(135deg, #F0CB8B, #C9954E);
    color: #241106;
  }

  .bp-spin {
    animation: bpSpin 0.8s linear infinite;
  }

  @keyframes bpSpin {
    to { transform: rotate(360deg); }
  }

  .bp-error-banner {
    padding: 12px 16px;
    border-radius: 12px;
    background: var(--bp-danger-bg);
    color: var(--bp-danger-text);
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 13.5px;
  }

  .bp-error-banner button {
    border: none;
    background: rgba(0,0,0,0.12);
    color: inherit;
    padding: 5px 12px;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 600;
  }

  /* ---- 2. FOUR KPI CARDS ---- */
  .bp-kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 16px;
  }

  .bp-kpi-card {
    background: var(--bp-card-kpi);
    border: 1px solid var(--bp-border);
    border-radius: 16px;
    padding: 16px 18px;
    display: flex;
    align-items: center;
    gap: 13px;
    text-align: left;
    cursor: pointer;
    color: inherit;
    box-shadow: var(--bp-shadow);
    transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease;
  }

  .bp-kpi-card:hover {
    transform: translateY(-4px);
    border-color: var(--bp-gold);
    box-shadow: var(--bp-shadow-hover);
  }

  .bp-kpi-icon {
    width: 46px;
    height: 46px;
    border-radius: 13px;
    background: linear-gradient(135deg, rgba(230, 190, 122, 0.28), rgba(201, 149, 78, 0.14));
    border: 1px solid rgba(201, 149, 78, 0.38);
    color: var(--bp-gold);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .bp-kpi-content {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-width: 0;
  }

  .bp-kpi-value {
    font-size: 26px;
    font-weight: 800;
    color: var(--bp-text-strong);
    line-height: 1.1;
  }

  .bp-kpi-label {
    font-size: 13px;
    color: var(--bp-muted);
    margin-top: 3px;
  }

  .bp-kpi-meta {
    font-size: 11.2px;
    font-weight: 700;
    padding: 4px 9px;
    border-radius: 999px;
    background: var(--bp-badge-bg);
    color: var(--bp-badge-text);
    white-space: nowrap;
  }

  /* ---- 3. BENTO LOWER SECTION ---- */
  .bp-bento-grid {
    display: grid;
    grid-template-columns: 1.35fr 1.1fr 0.88fr;
    gap: 16px;
    align-items: stretch;
  }

  .bp-panel {
    background: var(--bp-surface);
    border: 1px solid var(--bp-border);
    border-radius: 18px;
    padding: 18px 20px;
    box-shadow: var(--bp-shadow);
    display: flex;
    flex-direction: column;
  }

  .bp-panel-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    margin-bottom: 14px;
  }

  .bp-panel-title {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .bp-panel-title h2 {
    margin: 0;
    font-size: 20px;
    font-weight: 700;
    color: var(--bp-text-strong);
  }

  .bp-gold-icon {
    color: var(--bp-gold);
    flex-shrink: 0;
  }

  .bp-view-all-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 5px 11px;
    border-radius: 999px;
    background: var(--bp-surface-alt);
    border: 1px solid var(--bp-border);
    color: var(--bp-text-strong);
    font-size: 12px;
    font-weight: 600;
    text-decoration: none;
    transition: all 0.2s ease;
  }

  .bp-view-all-pill:hover {
    border-color: var(--bp-gold);
    color: var(--bp-gold);
  }

  /* Upcoming Appointments */
  .bp-upcoming-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .bp-upcoming-row {
    display: grid;
    grid-template-columns: 1.3fr 1fr auto;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 12px;
    background: var(--bp-surface-alt);
    border: 1px solid var(--bp-border);
    cursor: pointer;
    transition: all 0.25s ease;
  }

  .bp-upcoming-row:hover {
    border-color: var(--bp-gold);
    transform: translateX(3px);
  }

  .bp-upcoming-client {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

  .bp-client-avatar,
  .bp-client-avatar-fallback {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    object-fit: cover;
    flex-shrink: 0;
    border: 1.5px solid var(--bp-gold);
  }

  .bp-client-avatar-fallback {
    background: linear-gradient(135deg, #F0CB8B, #C9954E);
    color: #241106;
    font-weight: 700;
    font-size: 13.5px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .bp-client-info {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .bp-client-info strong {
    font-size: 13.3px;
    color: var(--bp-text-strong);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .bp-client-info small {
    font-size: 11.8px;
    color: var(--bp-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .bp-upcoming-time {
    display: flex;
    flex-direction: column;
    font-size: 12px;
  }

  .bp-upcoming-time strong {
    color: var(--bp-text-strong);
    font-weight: 600;
  }

  .bp-upcoming-time small {
    color: var(--bp-muted);
  }

  .bp-upcoming-status-col {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .bp-status-badge {
    display: inline-block;
    padding: 4px 11px;
    border-radius: 8px;
    font-size: 11.5px;
    font-weight: 700;
    white-space: nowrap;
  }

  .bp-status-badge.confirmed,
  .bp-status-badge.approved,
  .bp-status-badge.completed {
    background: var(--bp-success-bg);
    color: var(--bp-success-text);
  }

  .bp-status-badge.pending {
    background: var(--bp-warn-bg);
    color: var(--bp-warn-text);
  }

  .bp-status-badge.rejected,
  .bp-status-badge.cancelled {
    background: var(--bp-danger-bg);
    color: var(--bp-danger-text);
  }

  .bp-inline-actions {
    display: flex;
    gap: 4px;
  }

  .bp-mini-action {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    border: 1px solid var(--bp-border);
    background: var(--bp-surface);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }

  .bp-mini-action.approve {
    color: var(--bp-success-text);
  }

  .bp-mini-action.reject {
    color: var(--bp-danger-text);
  }

  /* Timeline Schedule */
  .bp-schedule-select {
    height: 30px;
    padding: 0 10px;
    border-radius: 9px;
    border: 1px solid var(--bp-border);
    background: var(--bp-input-bg);
    color: var(--bp-text-strong);
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    outline: none;
  }

  .bp-timeline {
    display: flex;
    flex-direction: column;
  }

  .bp-timeline-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 13px 6px;
    border-bottom: 1px solid var(--bp-border);
    cursor: pointer;
    transition: background 0.2s ease, padding-left 0.2s ease;
  }

  .bp-timeline-row:last-child {
    border-bottom: none;
  }

  .bp-timeline-row:hover {
    background: var(--bp-table-row-hover);
    padding-left: 10px;
    border-radius: 8px;
  }

  .bp-tl-time {
    width: 74px;
    font-size: 12.2px;
    font-weight: 700;
    color: var(--bp-muted);
    flex-shrink: 0;
  }

  .bp-tl-node {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .bp-tl-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: linear-gradient(135deg, #F0CB8B, #C9954E);
    box-shadow: 0 0 0 3px rgba(201, 149, 78, 0.22);
  }

  .bp-tl-label {
    font-size: 13.2px;
    color: var(--bp-text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .bp-tl-label strong {
    color: var(--bp-text-strong);
  }

  /* Promotional Card */
  .bp-promo-card {
    position: relative;
    border-radius: 18px;
    min-height: 250px;
    overflow: hidden;
    border: 1px solid rgba(230, 190, 122, 0.42);
    box-shadow: var(--bp-shadow);
    display: flex;
    align-items: center;
    padding: 22px;
    background: linear-gradient(135deg, #2C170B 0%, #583118 100%);
  }

  html[data-theme="light"] .bp-promo-card {
    background: linear-gradient(135deg, #FFF7EC 0%, #EAD1B0 100%);
  }

  .bp-promo-bg {
    position: absolute;
    right: -10px;
    top: 0;
    width: 68%;
    height: 100%;
    object-fit: cover;
    opacity: 0.78;
    -webkit-mask-image: linear-gradient(to left, rgba(0,0,0,1) 35%, rgba(0,0,0,0) 100%);
    mask-image: linear-gradient(to left, rgba(0,0,0,1) 35%, rgba(0,0,0,0) 100%);
    transition: transform 0.6s ease;
  }

  .bp-promo-card:hover .bp-promo-bg {
    transform: scale(1.05);
  }

  .bp-promo-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(90deg, rgba(30, 15, 7, 0.92) 38%, transparent 100%);
    pointer-events: none;
  }

  html[data-theme="light"] .bp-promo-overlay {
    background: linear-gradient(90deg, rgba(255, 248, 236, 0.92) 42%, transparent 100%);
  }

  .bp-promo-content {
    position: relative;
    z-index: 3;
    max-width: 72%;
  }

  .bp-promo-badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 11px;
    font-weight: 700;
    color: var(--bp-gold);
    margin-bottom: 8px;
  }

  .bp-promo-title {
    margin: 0;
    font-size: 25px;
    line-height: 1.15;
    color: #FFF6E6;
  }

  html[data-theme="light"] .bp-promo-title {
    color: #2B150A;
  }

  .bp-promo-title em {
    color: #E6BE7A;
  }

  html[data-theme="light"] .bp-promo-title em {
    color: #9D692A;
  }

  .bp-promo-sub {
    margin: 8px 0 16px;
    font-size: 13px;
    color: #E2C59E;
  }

  html[data-theme="light"] .bp-promo-sub {
    color: #6B4D38;
  }

  .bp-promo-btn {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 9px 18px;
    border-radius: 999px;
    background: linear-gradient(135deg, #F3CF8D 0%, #C9954E 100%);
    color: #241106;
    font-size: 12.8px;
    font-weight: 700;
    text-decoration: none;
    box-shadow: 0 6px 16px rgba(201, 149, 78, 0.34);
    transition: transform 0.25s ease, box-shadow 0.25s ease;
  }

  .bp-promo-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 22px rgba(201, 149, 78, 0.46);
  }

  .bp-empty-state {
    padding: 28px 12px;
    text-align: center;
    color: var(--bp-muted);
    font-size: 13px;
  }

  .bp-text-link-btn {
    margin-top: 6px;
    border: none;
    background: transparent;
    color: var(--bp-gold);
    font-weight: 600;
    font-size: 12.5px;
    cursor: pointer;
  }

  .bp-state-box {
    min-height: 55vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    color: var(--bp-text);
  }

  .bp-loader {
    width: 42px;
    height: 42px;
    border: 3px solid var(--bp-border);
    border-top-color: var(--bp-gold);
    border-radius: 50%;
    animation: bpSpin 0.8s linear infinite;
    margin-bottom: 12px;
  }

  @media (max-width: 1180px) {
    .bp-kpi-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .bp-bento-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .bp-promo-card {
      grid-column: span 2;
      min-height: 190px;
    }
  }

  @media (max-width: 768px) {
    .bp-hero-banner {
      padding: 20px;
      min-height: 132px;
    }
    .bp-hero-text {
      max-width: 100%;
    }
    .bp-hero-art {
      width: 50%;
      opacity: 0.35;
    }
    .bp-kpi-grid,
    .bp-bento-grid {
      grid-template-columns: 1fr;
    }
    .bp-promo-card {
      grid-column: auto;
    }
    .bp-upcoming-row {
      grid-template-columns: 1fr auto;
    }
    .bp-upcoming-time {
      grid-column: span 2;
      flex-direction: row;
      gap: 10px;
    }
  }
`;
