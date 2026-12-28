import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import {
  GraduationCap,
  Users,
  UserRound,
  CalendarDays,
  BarChart3,
  Zap,
  Search,
  Eye,
  Pencil,
  Trash2,
  RefreshCw,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Scissors,
  Clock,
  CheckCircle2,
  XCircle,
  X
} from "lucide-react";
import {
  GetAdminDashboard,
  AllCourse,
  GetAllUsers,
  GetAllEnrollments,
  GetAllInstructors,
  GetAllPayments,
  ToggleUserStatus,
  ToggleEnrollmentStatus,
  DeleteUser,
  DeleteEnrollment
} from "../../services/AdminService";
import {
  mergeAdminEnrollments,
  notifyEnrollmentSync,
  subscribeEnrollmentSync
} from "../../utils/enrollmentSync";

const ROWS_PER_PAGE = 5;

const numberValue = (value) => Number(value) || 0;

const formatDate = (date) => {
  if (!date) return "N/A";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "N/A";
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const isWithinDateFilter = (dateString, filterKey) => {
  if (filterKey === "all") return true;
  if (!dateString) return false;
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return false;

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (filterKey === "today") {
    return parsed >= startOfToday;
  }
  if (filterKey === "7days") {
    const cutoff = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    return parsed >= cutoff;
  }
  if (filterKey === "30days") {
    const cutoff = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    return parsed >= cutoff;
  }
  return true;
};

const buildSmoothPath = (points) => {
  if (!points.length) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const curr = points[i];
    const next = points[i + 1];
    const cx = (curr.x + next.x) / 2;
    d += ` C ${cx} ${curr.y}, ${cx} ${next.y}, ${next.x} ${next.y}`;
  }
  return d;
};

function CoursesAreaChart({ data, mode }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const width = 460;
  const height = 185;
  const padX = 30;
  const padTop = 22;
  const padBottom = 30;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;

  const maxVal = Math.max(...data.map((d) => d.value), 4);
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((r) => Math.round(maxVal * r));

  const points = data.map((item, idx) => {
    const x =
      data.length > 1 ? padX + (idx / (data.length - 1)) * plotW : width / 2;
    const y = padTop + plotH - (item.value / maxVal) * plotH;
    return { ...item, x, y };
  });

  const linePath = buildSmoothPath(points);
  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x} ${padTop + plotH} L ${points[0].x} ${padTop + plotH} Z`
      : "";

  return (
    <div className="overview-chart-box">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="overview-svg"
        role="img"
        aria-label={
          mode === "appointments"
            ? "Salon Appointments Overview Chart"
            : "Courses & Enrollments Monthly Overview"
        }
      >
        <defs>
          <linearGradient id="eloraGoldArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E6BE7A" stopOpacity="0.45" />
            <stop offset="75%" stopColor="#C9954E" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#C9954E" stopOpacity="0.01" />
          </linearGradient>
          <linearGradient id="eloraGoldStroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#C9954E" />
            <stop offset="50%" stopColor="#F5D393" />
            <stop offset="100%" stopColor="#D6A354" />
          </linearGradient>
        </defs>

        {/* Gridlines & Y Labels */}
        {yTicks.map((tick, i) => {
          const yPos = padTop + plotH - (tick / maxVal) * plotH;
          return (
            <g key={`${tick}-${i}`}>
              <line
                x1={padX}
                y1={yPos}
                x2={width - padX}
                y2={yPos}
                stroke="currentColor"
                strokeOpacity="0.12"
                strokeDasharray="3 4"
              />
              <text
                x={padX - 8}
                y={yPos + 4}
                textAnchor="end"
                className="chart-axis-text"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {/* Vertical Soft Highlight Bars */}
        {points.map((pt) => (
          <line
            key={`v-${pt.label}`}
            x1={pt.x}
            y1={padTop}
            x2={pt.x}
            y2={padTop + plotH}
            stroke="#E6BE7A"
            strokeOpacity="0.1"
          />
        ))}

        {/* Area & Spline */}
        {areaPath && <path d={areaPath} fill="url(#eloraGoldArea)" />}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke="url(#eloraGoldStroke)"
            strokeWidth="3"
            strokeLinecap="round"
          />
        )}

        {/* Data Nodes */}
        {points.map((pt, idx) => {
          const isHovered = hoveredIdx === idx;
          return (
            <g
              key={pt.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              style={{ cursor: "pointer" }}
            >
              {isHovered && (
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="10"
                  fill="#F5D393"
                  fillOpacity="0.28"
                />
              )}
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isHovered ? "5.5" : "4.2"}
                fill="#FFF8EC"
                stroke="#C9954E"
                strokeWidth="2.5"
              />
              <text
                x={pt.x}
                y={height - 8}
                textAnchor="middle"
                className="chart-axis-text"
              >
                {pt.label}
              </text>

              {isHovered && (
                <g transform={`translate(${pt.x}, ${Math.max(pt.y - 16, 16)})`}>
                  <rect
                    x="-22"
                    y="-14"
                    width="44"
                    height="20"
                    rx="6"
                    fill="#2D180C"
                    stroke="#E6BE7A"
                    strokeWidth="1"
                  />
                  <text
                    x="0"
                    y="0"
                    textAnchor="middle"
                    fill="#FFF4DC"
                    fontSize="10.5"
                    fontWeight="700"
                  >
                    {pt.value}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function Dashboard() {
  const dashboardRef = useRef(null);
  const toastTimerRef = useRef(null);

  const [dashboardData, setDashboardData] = useState(null);
  const [enrollmentsList, setEnrollmentsList] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [coursesList, setCoursesList] = useState([]);
  const [trainersList, setTrainersList] = useState([]);
  const [paymentsList, setPaymentsList] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Overview Chart Mode
  const [chartMode, setChartMode] = useState("enrollments");

  // Enrollment Management Controls
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  // CRUD / Action States
  const [updatingIds, setUpdatingIds] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState({ show: false, type: "success", message: "" });

  const showToast = (message, type = "success") => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ show: true, type, message });
    toastTimerRef.current = setTimeout(() => {
      setToast({ show: false, type: "success", message: "" });
    }, 2800);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const loadDashboard = useCallback(async (isRefresh = false, silent = false) => {
    try {
      if (isRefresh && !silent) setRefreshing(true);
      else if (!silent) setLoading(true);
      if (!silent) setError("");

      const [dashRes, enrollRes, courseRes, userRes, payRes, instrRes] =
        await Promise.allSettled([
          GetAdminDashboard(),
          GetAllEnrollments({}),
          AllCourse({}),
          GetAllUsers(),
          GetAllPayments(),
          GetAllInstructors()
        ]);

      if (dashRes.status === "fulfilled" && dashRes.value?.data?.success) {
        setDashboardData(dashRes.value.data.data || {});
      } else if (
        !silent &&
        dashRes.status === "rejected" &&
        enrollRes.status === "rejected" &&
        userRes.status === "rejected" &&
        payRes.status === "rejected"
      ) {
        setError("Unable to load dashboard data. Please try again.");
      }

      if (enrollRes.status === "fulfilled" && enrollRes.value?.data?.success) {
        setEnrollmentsList(enrollRes.value.data.data || []);
      }

      if (courseRes.status === "fulfilled" && courseRes.value?.data?.success) {
        const activeCourses = (courseRes.value.data.data || []).filter(
          (c) => c.isDelete !== true
        );
        setCoursesList(activeCourses);
      }

      const fetchedUsers =
        userRes.status === "fulfilled" && userRes.value?.data?.success
          ? userRes.value.data.data || []
          : null;

      if (fetchedUsers) {
        setAllUsers(fetchedUsers);
      }

      const trainerMap = new Map();
      if (fetchedUsers) {
        fetchedUsers
          .filter((u) => Number(u.userType) === 4)
          .forEach((t) => trainerMap.set(String(t._id), t));
      }
      if (instrRes.status === "fulfilled") {
        const instrData =
          instrRes.value?.data?.data || instrRes.value?.data?.result || [];
        if (Array.isArray(instrData)) {
          instrData.forEach((t) => {
            if (t?._id) trainerMap.set(String(t._id), t);
          });
        }
      }
      if (trainerMap.size > 0) {
        setTrainersList(Array.from(trainerMap.values()));
      }

      if (payRes.status === "fulfilled" && payRes.value?.data?.status) {
        setPaymentsList(payRes.value.data.data || []);
      }
    } catch (err) {
      console.error("Dashboard Load Error:", err);
      if (!silent) {
        setError("Something went wrong while loading the dashboard.");
      }
    } finally {
      if (!silent) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    loadDashboard();
    return subscribeEnrollmentSync(() => {
      loadDashboard(false, true);
    }, 5000);
  }, [loadDashboard]);

  useEffect(() => {
    if (loading || !dashboardRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".dash-hero-banner", {
        opacity: 0,
        y: 16,
        duration: 0.55,
        ease: "power3.out"
      });
      gsap.from(".dash-kpi-card", {
        opacity: 0,
        y: 16,
        duration: 0.45,
        stagger: 0.08,
        delay: 0.08,
        ease: "power2.out"
      });
    }, dashboardRef);

    return () => ctx.revert();
  }, [loading]);

  const enrichedEnrollments = useMemo(
    () =>
      mergeAdminEnrollments({
        enrollmentsList,
        allUsers,
        coursesList,
        trainersList,
        paymentsList
      }).map((row) => ({
        ...row,
        formattedDate: row.enrollmentDate
      })),
    [enrollmentsList, allUsers, coursesList, trainersList, paymentsList]
  );

  const studentsList = enrichedEnrollments;

  // Unique course filter options (from actual backend courses + students)
  const courseFilterOptions = useMemo(() => {
    const names = new Set();
    coursesList.forEach((c) => {
      if (c.courseName) names.add(c.courseName.trim());
    });
    enrichedEnrollments.forEach((s) => {
      if (s.courseName && s.courseName !== "General Academy") {
        names.add(s.courseName);
      }
    });
    return Array.from(names);
  }, [coursesList, enrichedEnrollments]);

  // Filtered Enrollment Table Rows
  const filteredEnrollments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedEnrollments.filter((row) => {
      const matchesSearch =
        !q ||
        (row.name || "").toLowerCase().includes(q) ||
        (row.email || "").toLowerCase().includes(q) ||
        row.courseName.toLowerCase().includes(q) ||
        row.trainerName.toLowerCase().includes(q);

      const matchesCourse =
        courseFilter === "All" ||
        row.courseName.toLowerCase() === courseFilter.toLowerCase();

      const matchesDate = isWithinDateFilter(row.createdAt, dateFilter);

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Enrolled" && row.isEnrolled) ||
        (statusFilter === "Inactive" && !row.isEnrolled);

      return matchesSearch && matchesCourse && matchesDate && matchesStatus;
    });
  }, [enrichedEnrollments, search, courseFilter, dateFilter, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredEnrollments.length / ROWS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * ROWS_PER_PAGE;
    return filteredEnrollments.slice(start, start + ROWS_PER_PAGE);
  }, [filteredEnrollments, safePage]);

  // Monthly Enrollment Chart (Last 6 calendar months from real student timestamps)
  const monthlyChartData = useMemo(() => {
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        year: d.getFullYear(),
        month: d.getMonth(),
        label: d.toLocaleDateString("en-IN", { month: "short" }),
        value: 0
      });
    }

    studentsList.forEach((student) => {
      if (!student.createdAt) return;
      const d = new Date(student.createdAt);
      if (Number.isNaN(d.getTime())) return;
      const bucket = months.find(
        (m) => m.year === d.getFullYear() && m.month === d.getMonth()
      );
      if (bucket) bucket.value += 1;
    });

    return months;
  }, [studentsList]);

  // Salon Appointments Status Chart Data (real GetAdminDashboard counts)
  const appointments = useMemo(
    () => dashboardData?.appointments || {},
    [dashboardData]
  );
  const appointmentChartData = useMemo(
    () => [
      { label: "Pending", value: numberValue(appointments.pending) },
      { label: "Approved", value: numberValue(appointments.approved) },
      { label: "Completed", value: numberValue(appointments.completed) },
      { label: "Rejected", value: numberValue(appointments.rejected) },
      { label: "Cancelled", value: numberValue(appointments.cancelled) }
    ],
    [appointments]
  );

  // KPI Values strictly from real backend data
  const totalCourses =
    coursesList.length || numberValue(dashboardData?.courses?.total);
  const activeCourses =
    coursesList.filter((c) => c.status === true || c.status === "true").length ||
    numberValue(dashboardData?.courses?.active);

  const totalStudents =
    studentsList.length || numberValue(dashboardData?.users?.students);
  const activeStudents = studentsList.filter(
    (s) => s.status === true || s.status === "true"
  ).length;

  const totalTrainers =
    trainersList.length || numberValue(dashboardData?.users?.beauticians);
  const activeTrainers = trainersList.filter(
    (t) => t.status === true || t.status === "true"
  ).length;

  const totalEnrollments = totalStudents;
  const totalAppointments = numberValue(appointments.total);

  // Toggle Student Status handler
  const handleToggleStatus = async (row) => {
    const targetEnrollmentId = row?.enrollmentId;
    const targetUserId = row?.userId;
    if (!targetEnrollmentId && !targetUserId) {
      showToast("No enrollment or user record found.", "error");
      return;
    }
    if (updatingIds.includes(row._id)) return;

    const prevStatus = Boolean(row.status);

    if (targetEnrollmentId) {
      setEnrollmentsList((prev) =>
        prev.map((item) =>
          String(item._id) === String(targetEnrollmentId)
            ? { ...item, status: prevStatus ? "Inactive" : "Enrolled" }
            : item
        )
      );
    } else if (targetUserId) {
      setAllUsers((prev) =>
        prev.map((item) =>
          String(item._id) === String(targetUserId)
            ? { ...item, status: !prevStatus }
            : item
        )
      );
    }
    setUpdatingIds((prev) => [...prev, row._id]);

    try {
      if (targetEnrollmentId) {
        const res = await ToggleEnrollmentStatus({ _id: targetEnrollmentId });
        if (!res?.data?.success) {
          throw new Error(res?.data?.message || "Unable to update status");
        }
        const nextStatusStr =
          res.data.data?.status || (prevStatus ? "Inactive" : "Enrolled");
        setEnrollmentsList((prev) =>
          prev.map((item) =>
            String(item._id) === String(targetEnrollmentId)
              ? { ...item, status: nextStatusStr }
              : item
          )
        );
      } else {
        const res = await ToggleUserStatus({ _id: targetUserId });
        if (!res?.data?.success) {
          throw new Error(res?.data?.message || "Unable to update status");
        }
        const nextStatus =
          res.data.data?.status !== undefined
            ? res.data.data.status === true || res.data.data.status === "true"
            : !prevStatus;

        setAllUsers((prev) =>
          prev.map((item) =>
            String(item._id) === String(targetUserId)
              ? { ...item, status: nextStatus }
              : item
          )
        );
      }
      notifyEnrollmentSync({ stage: "status_updated" });
      showToast("Enrollment status updated successfully", "success");
    } catch (err) {
      if (targetEnrollmentId) {
        setEnrollmentsList((prev) =>
          prev.map((item) =>
            String(item._id) === String(targetEnrollmentId)
              ? { ...item, status: prevStatus ? "Enrolled" : "Inactive" }
              : item
          )
        );
      } else if (targetUserId) {
        setAllUsers((prev) =>
          prev.map((item) =>
            String(item._id) === String(targetUserId)
              ? { ...item, status: prevStatus }
              : item
          )
        );
      }
      showToast(
        err.response?.data?.message || err.message || "Status update failed",
        "error"
      );
    } finally {
      setUpdatingIds((prev) => prev.filter((id) => id !== row._id));
    }
  };

  // Delete Student handler
  const handleDeleteStudent = async () => {
    if (!deleteTarget || deleting) return;
    const targetEnrollmentId = deleteTarget.enrollmentId;
    const targetUserId = deleteTarget.userId;

    if (!targetEnrollmentId && !targetUserId) {
      showToast("No enrollment or user record found to delete.", "error");
      setDeleteTarget(null);
      return;
    }

    try {
      setDeleting(true);
      if (targetEnrollmentId) {
        const res = await DeleteEnrollment({ _id: targetEnrollmentId });
        if (!res?.data?.success) {
          throw new Error(res?.data?.message || "Unable to delete enrollment");
        }
        setEnrollmentsList((prev) =>
          prev.filter((item) => String(item._id) !== String(targetEnrollmentId))
        );
      } else {
        const res = await DeleteUser({ _id: targetUserId });
        if (!res?.data?.success) {
          throw new Error(res?.data?.message || "Unable to delete enrollment");
        }
        setAllUsers((prev) =>
          prev.filter((item) => String(item._id) !== String(targetUserId))
        );
      }
      if (selectedStudent?._id === deleteTarget._id) setSelectedStudent(null);
      setDeleteTarget(null);
      notifyEnrollmentSync({ stage: "deleted" });
      showToast("Enrollment removed successfully", "success");
    } catch (err) {
      showToast(
        err.response?.data?.message || err.message || "Delete failed",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

  const recentAppointments = Array.isArray(dashboardData?.recentAppointments)
    ? dashboardData.recentAppointments.slice(0, 4)
    : [];

  if (loading) {
    return (
      <>
        <style>{dashboardCSS}</style>
        <div className="dash-state-box">
          <div className="dash-loader-ring" />
          <h3 className="adm-serif">Preparing Elora Dashboard</h3>
          <p>Loading live academy courses, enrollments, trainers & appointments...</p>
        </div>
      </>
    );
  }

  if (error && !dashboardData && studentsList.length === 0) {
    return (
      <>
        <style>{dashboardCSS}</style>
        <div className="dash-state-box">
          <div className="dash-error-badge">
            <XCircle size={26} />
          </div>
          <h3 className="adm-serif">Unable to Reach Server</h3>
          <p>{error}</p>
          <button
            type="button"
            className="dash-retry-btn"
            onClick={() => loadDashboard()}
          >
            <RefreshCw size={15} /> Try Again
          </button>
        </div>
      </>
    );
  }

  const startEntry =
    filteredEnrollments.length === 0 ? 0 : (safePage - 1) * ROWS_PER_PAGE + 1;
  const endEntry = Math.min(
    safePage * ROWS_PER_PAGE,
    filteredEnrollments.length
  );

  return (
    <>
      <style>{dashboardCSS}</style>

      <div className="elora-dashboard" ref={dashboardRef}>
        {/* 1. LUXURY HERO WELCOME BANNER */}
        <section className="dash-hero-banner">
          <div className="hero-banner-bg-art" />
          <div className="hero-banner-content">
            <span className="hero-welcome-script adm-serif">Welcome to</span>
            <h1 className="hero-brand-heading adm-serif">Elora Beauty Academy</h1>
            <div className="hero-tagline">
              <span className="tagline-line" />
              <span>Learn · Train · Excel</span>
              <span className="tagline-line" />
            </div>
          </div>

          <div className="hero-banner-media">
            <img
              src="/images/imghome1.jpg"
              alt="Elora Beauty Academy Studio"
              className="hero-beauty-img"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>

          <button
            type="button"
            className="hero-refresh-pill"
            onClick={() => loadDashboard(true)}
            disabled={refreshing}
            title="Refresh live data"
          >
            <RefreshCw size={14} className={refreshing ? "spin-icon" : ""} />
            <span>{refreshing ? "Syncing..." : "Refresh"}</span>
          </button>
        </section>

        {/* 2. FOUR KPI CARDS */}
        <section className="dash-kpi-grid" aria-label="Key Statistics">
          <Link to="/admin/courses" className="dash-kpi-card">
            <div className="kpi-icon-circle">
              <GraduationCap size={23} />
            </div>
            <div className="kpi-body">
              <strong className="kpi-value">
                {totalCourses.toLocaleString("en-IN")}
              </strong>
              <span className="kpi-label">Total Courses</span>
            </div>
            <span className="kpi-meta-pill">{activeCourses} Active</span>
          </Link>

          <Link to="/admin/students" className="dash-kpi-card">
            <div className="kpi-icon-circle">
              <Users size={23} />
            </div>
            <div className="kpi-body">
              <strong className="kpi-value">
                {totalStudents.toLocaleString("en-IN")}
              </strong>
              <span className="kpi-label">Total Students</span>
            </div>
            <span className="kpi-meta-pill">{activeStudents} Active</span>
          </Link>

          <Link to="/admin/beauticians" className="dash-kpi-card">
            <div className="kpi-icon-circle">
              <UserRound size={23} />
            </div>
            <div className="kpi-body">
              <strong className="kpi-value">
                {totalTrainers.toLocaleString("en-IN")}
              </strong>
              <span className="kpi-label">Total Trainers</span>
            </div>
            <span className="kpi-meta-pill">{activeTrainers} Active</span>
          </Link>

          <Link to="/admin/appointments" className="dash-kpi-card">
            <div className="kpi-icon-circle">
              <CalendarDays size={23} />
            </div>
            <div className="kpi-body">
              <strong className="kpi-value">
                {totalEnrollments.toLocaleString("en-IN")}
              </strong>
              <span className="kpi-label">Total Enrollments</span>
            </div>
            <span className="kpi-meta-pill">{totalAppointments} Bookings</span>
          </Link>
        </section>

        {/* 3. MIDDLE 3-COLUMN ANALYTICS & QUICK ACTIONS ROW */}
        <section className="dash-bento-grid">
          {/* Courses Overview Chart */}
          <div className="dash-card bento-chart-card adm-fade-up adm-stagger-1">
            <div className="dash-card-header">
              <div className="card-title-group">
                <BarChart3 size={18} className="gold-icon" />
                <h2 className="adm-serif">Courses Overview</h2>
              </div>

              <select
                className="dash-mini-select"
                value={chartMode}
                onChange={(e) => setChartMode(e.target.value)}
                aria-label="Select overview chart dataset"
              >
                <option value="enrollments">Last 6 Months</option>
                <option value="appointments">Bookings Status</option>
              </select>
            </div>

            <CoursesAreaChart
              data={
                chartMode === "appointments"
                  ? appointmentChartData
                  : monthlyChartData
              }
              mode={chartMode}
            />
          </div>

          {/* Recent Enrollments */}
          <div className="dash-card bento-recent-card adm-fade-up adm-stagger-2">
            <div className="dash-card-header">
              <div className="card-title-group">
                <CalendarDays size={18} className="gold-icon" />
                <h2 className="adm-serif">Recent Enrollments</h2>
              </div>

              <Link to="/admin/students" className="view-all-link">
                <span>View All</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            {enrichedEnrollments.length > 0 ? (
              <div className="recent-enroll-list">
                {enrichedEnrollments.slice(0, 4).map((item) => (
                  <div
                    key={item._id}
                    className="recent-enroll-row"
                    onClick={() => setSelectedStudent(item)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") setSelectedStudent(item);
                    }}
                  >
                    <div className="recent-person">
                      {item.profileImage ? (
                        <img
                          src={item.profileImage}
                          alt={item.name || "Student"}
                          className="avatar-sm"
                        />
                      ) : (
                        <span className="avatar-fallback-sm">
                          {(item.name || "S").charAt(0).toUpperCase()}
                        </span>
                      )}
                      <div className="recent-person-info">
                        <strong>{item.name || "Student"}</strong>
                        <small>{item.courseName}</small>
                      </div>
                    </div>

                    <div className="recent-meta">
                      <span className="recent-date">{item.formattedDate}</span>
                      <span
                        className={`enroll-status-pill ${
                          item.isEnrolled ? "enrolled" : "inactive"
                        }`}
                      >
                        {item.isEnrolled ? "Enrolled" : "Inactive"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-mini-box">
                No student enrollments recorded yet.
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="dash-card bento-actions-card adm-fade-up adm-stagger-3">
            <div className="dash-card-header">
              <div className="card-title-group">
                <Zap size={18} className="gold-icon" />
                <h2 className="adm-serif">Quick Actions</h2>
              </div>
            </div>

            <div className="quick-actions-stack">
              <Link to="/admin/addcourse" className="quick-action-btn">
                <GraduationCap size={17} />
                <span>Add Course</span>
              </Link>
              <Link to="/admin/addbeautician" className="quick-action-btn">
                <UserRound size={17} />
                <span>Add Trainer</span>
              </Link>
              <Link to="/admin/addstudent" className="quick-action-btn">
                <Users size={17} />
                <span>Add Student</span>
              </Link>
              <Link to="/admin/payments" className="quick-action-btn">
                <CreditCard size={17} />
                <span>View Payments</span>
              </Link>
            </div>
          </div>
        </section>

        {/* 4. ENROLLMENT MANAGEMENT TABLE */}
        <section className="dash-card enrollment-section adm-fade-up adm-stagger-4">
          <div className="enrollment-header">
            <div className="enrollment-title-wrap">
              <div className="enrollment-badge-icon">
                <GraduationCap size={20} />
              </div>
              <div>
                <h2 className="adm-serif">Enrollment Management</h2>
                <p>View and manage all student enrollments</p>
              </div>
            </div>

            <div className="enrollment-controls">
              <div className="control-search">
                <Search size={15} />
                <input
                  type="text"
                  placeholder="Search by student, course..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>

              <select
                value={courseFilter}
                onChange={(e) => {
                  setCourseFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="control-select"
                aria-label="Filter by course"
              >
                <option value="All">All Courses</option>
                {courseFilterOptions.map((cName) => (
                  <option key={cName} value={cName}>
                    {cName}
                  </option>
                ))}
              </select>

              <select
                value={dateFilter}
                onChange={(e) => {
                  setDateFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="control-select"
                aria-label="Filter by date"
              >
                <option value="all">All Dates</option>
                <option value="today">Today</option>
                <option value="7days">Last 7 Days</option>
                <option value="30days">Last 30 Days</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="control-select"
                aria-label="Filter by status"
              >
                <option value="All">All Status</option>
                <option value="Enrolled">Enrolled</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="enrollment-table-scroll">
            <table className="enrollment-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Student</th>
                  <th>Course</th>
                  <th>Trainer</th>
                  <th>Enrollment Date</th>
                  <th>Status</th>
                  <th>Amount</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {paginatedRows.length > 0 ? (
                  paginatedRows.map((row, index) => {
                    const rowIndex = (safePage - 1) * ROWS_PER_PAGE + index + 1;
                    return (
                      <tr key={row._id}>
                        <td className="col-idx">{rowIndex}</td>

                        <td>
                          <div className="table-cell-person">
                            {row.profileImage ? (
                              <img
                                src={row.profileImage}
                                alt={row.name || "Student"}
                                className="avatar-table"
                              />
                            ) : (
                              <span className="avatar-fallback-table">
                                {(row.name || "S").charAt(0).toUpperCase()}
                              </span>
                            )}
                            <div className="cell-person-meta">
                              <strong>{row.name || "Unnamed Student"}</strong>
                              <small>{row.email || "No email"}</small>
                            </div>
                          </div>
                        </td>

                        <td>
                          <div className="table-cell-course">
                            {row.courseImage ? (
                              <img
                                src={row.courseImage}
                                alt={row.courseName}
                                className="course-thumb-table"
                              />
                            ) : (
                              <span className="course-thumb-fallback">
                                <GraduationCap size={14} />
                              </span>
                            )}
                            <span className="course-name-label">{row.courseName}</span>
                          </div>
                        </td>

                        <td>
                          <div className="table-cell-trainer">
                            {row.trainerImage ? (
                              <img
                                src={row.trainerImage}
                                alt={row.trainerName}
                                className="avatar-trainer"
                              />
                            ) : (
                              <span className="avatar-trainer-fallback">
                                {row.trainerName.charAt(0).toUpperCase()}
                              </span>
                            )}
                            <span>{row.trainerName}</span>
                          </div>
                        </td>

                        <td className="col-date">{row.formattedDate}</td>

                        <td>
                          <div className="status-action-cell">
                            <button
                              type="button"
                              className={`enroll-status-pill ${
                                row.isEnrolled ? "enrolled" : "inactive"
                              }`}
                              disabled={updatingIds.includes(row._id)}
                              onClick={() => handleToggleStatus(row)}
                              title="Click to toggle enrollment status"
                            >
                              {row.isEnrolled ? "Enrolled" : "Inactive"}
                            </button>
                          </div>
                        </td>

                        <td className="col-amount">
                          {row.amountValue !== null &&
                          row.amountValue !== undefined
                            ? `₹${Number(row.amountValue).toLocaleString("en-IN")}`
                            : "—"}
                        </td>

                        <td>
                          <div className="table-actions">
                            <button
                              type="button"
                              className="tbl-action-btn"
                              title="View Enrollment Details"
                              aria-label="View Enrollment Details"
                              onClick={() => setSelectedStudent(row)}
                            >
                              <Eye size={15} />
                            </button>

                            <Link
                              to={`/admin/editstudent/${row._id}`}
                              className="tbl-action-btn edit"
                              title="Edit Student"
                              aria-label="Edit Student"
                            >
                              <Pencil size={15} />
                            </Link>

                            <button
                              type="button"
                              className="tbl-action-btn danger"
                              title="Delete Enrollment"
                              aria-label="Delete Enrollment"
                              onClick={() => setDeleteTarget(row)}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="8" className="table-empty-cell">
                      No matching student enrollments found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="enrollment-footer">
            <span className="entries-info">
              Showing {startEntry} to {endEntry} of {filteredEnrollments.length} entries
            </span>

            <div className="pagination-controls">
              <button
                type="button"
                className="page-nav-btn"
                disabled={safePage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft size={14} /> Previous
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .slice(Math.max(0, safePage - 3), Math.min(totalPages, safePage + 2))
                .map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    className={`page-num-btn ${safePage === pageNum ? "active" : ""}`}
                    onClick={() => setCurrentPage(pageNum)}
                  >
                    {pageNum}
                  </button>
                ))}

              <button
                type="button"
                className="page-nav-btn"
                disabled={safePage === totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </section>

        {/* 5. SALON APPOINTMENTS & SERVICES SNAPSHOT (Preserved Backend Insights) */}
        <section className="dash-card salon-snapshot-card">
          <div className="dash-card-header">
            <div className="card-title-group">
              <Scissors size={18} className="gold-icon" />
              <h2 className="adm-serif">Recent Salon Appointments & Services</h2>
            </div>
            <div className="snapshot-links">
              <Link to="/admin/services" className="view-all-link">
                <span>{numberValue(dashboardData?.services?.total)} Services</span>
              </Link>
              <Link to="/admin/appointments" className="view-all-link">
                <span>Manage Bookings</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          {recentAppointments.length > 0 ? (
            <div className="snapshot-appointments-grid">
              {recentAppointments.map((apt, idx) => (
                <div className="snapshot-apt-item" key={apt._id || idx}>
                  <div className="snapshot-apt-top">
                    <strong>{apt.userId?.name || apt.name || "Salon Guest"}</strong>
                    <span className="snapshot-apt-status">
                      {apt.status || "Pending"}
                    </span>
                  </div>
                  <p>{apt.serviceId?.serviceName || "Salon Treatment"}</p>
                  <small>
                    <Clock size={12} /> {formatDate(apt.appointmentDate || apt.createdAt)}
                  </small>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-mini-box">
              No recent salon appointments at the moment.
            </div>
          )}
        </section>

        {/* VIEW STUDENT / ENROLLMENT MODAL */}
        {selectedStudent && (
          <div
            className="dash-modal-overlay"
            onClick={() => setSelectedStudent(null)}
          >
            <div className="dash-modal" onClick={(e) => e.stopPropagation()}>
              <div className="dash-modal-header">
                <div>
                  <h3 className="adm-serif">Enrollment Details</h3>
                  <p>Elora Beauty Academy · Student Record</p>
                </div>
                <button
                  type="button"
                  className="modal-close-x"
                  onClick={() => setSelectedStudent(null)}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="modal-profile-strip">
                {selectedStudent.profileImage ? (
                  <img
                    src={selectedStudent.profileImage}
                    alt={selectedStudent.name || "Student"}
                  />
                ) : (
                  <span className="modal-avatar-fallback">
                    {(selectedStudent.name || "S").charAt(0).toUpperCase()}
                  </span>
                )}
                <div>
                  <strong>{selectedStudent.name || "N/A"}</strong>
                  <small>{selectedStudent.email || "N/A"}</small>
                </div>
              </div>

              <div className="modal-info-grid">
                <div className="modal-info-item">
                  <label>Course</label>
                  <span>{selectedStudent.courseName || "N/A"}</span>
                </div>
                <div className="modal-info-item">
                  <label>Trainer</label>
                  <span>{selectedStudent.trainerName || "Elora Faculty"}</span>
                </div>
                <div className="modal-info-item">
                  <label>Phone</label>
                  <span>{selectedStudent.phone || "N/A"}</span>
                </div>
                <div className="modal-info-item">
                  <label>Enrollment Date</label>
                  <span>{selectedStudent.formattedDate}</span>
                </div>
                <div className="modal-info-item">
                  <label>Fee / Paid Amount</label>
                  <span>
                    {selectedStudent.amountValue !== null
                      ? `₹${Number(selectedStudent.amountValue).toLocaleString("en-IN")}`
                      : "N/A"}
                  </span>
                </div>
                <div className="modal-info-item">
                  <label>Status</label>
                  <span
                    className={`enroll-status-pill ${
                      selectedStudent.isEnrolled ? "enrolled" : "inactive"
                    }`}
                  >
                    {selectedStudent.isEnrolled ? "Enrolled" : "Inactive"}
                  </span>
                </div>
              </div>

              <div className="dash-modal-footer">
                <Link
                  to={`/admin/editstudent/${selectedStudent._id}`}
                  className="modal-edit-btn"
                >
                  <Pencil size={14} /> Edit Student
                </Link>
                <button
                  type="button"
                  className="modal-close-btn"
                  onClick={() => setSelectedStudent(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* DELETE CONFIRMATION MODAL */}
        {deleteTarget && (
          <div
            className="dash-modal-overlay"
            onClick={() => !deleting && setDeleteTarget(null)}
          >
            <div
              className="dash-modal dash-delete-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="delete-alert-icon">!</div>
              <h3 className="adm-serif">Delete Enrollment?</h3>
              <p>
                Are you sure you want to remove{" "}
                <strong>{deleteTarget.name || "this student"}</strong> from{" "}
                {deleteTarget.courseName}?
              </p>

              <div className="delete-modal-actions">
                <button
                  type="button"
                  className="modal-close-btn"
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleting}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="modal-delete-btn"
                  onClick={handleDeleteStudent}
                  disabled={deleting}
                >
                  {deleting ? "Removing..." : "Yes, Delete"}
                </button>
              </div>
            </div>
          </div>
        )}

        {toast.show && (
          <div className={`dash-toast ${toast.type}`} role="alert">
            <CheckCircle2 size={16} />
            <span>{toast.message}</span>
          </div>
        )}
      </div>
    </>
  );
}

const dashboardCSS = `
  .elora-dashboard {
    padding: 22px 26px 34px;
    display: flex;
    flex-direction: column;
    gap: 20px;
    max-width: 1520px;
    margin: 0 auto;
    width: 100%;
  }

  /* ---- 1. HERO WELCOME BANNER ---- */
  .dash-hero-banner {
    position: relative;
    border-radius: 20px;
    min-height: 156px;
    padding: 24px 32px;
    background: linear-gradient(125deg, #2B160B 0%, #4E2A14 48%, #8F6029 100%);
    border: 1px solid rgba(230, 190, 122, 0.38);
    box-shadow: var(--adm-shadow);
    display: flex;
    align-items: center;
    justify-content: space-between;
    overflow: hidden;
  }

  .hero-banner-bg-art {
    position: absolute;
    inset: 0;
    background:
      radial-gradient(circle at 12% 20%, rgba(240, 203, 139, 0.22), transparent 45%),
      radial-gradient(circle at 60% 80%, rgba(230, 190, 122, 0.16), transparent 50%);
    pointer-events: none;
  }

  .hero-banner-content {
    position: relative;
    z-index: 3;
    max-width: 58%;
  }

  .hero-welcome-script {
    display: block;
    font-size: 20px;
    font-style: italic;
    color: #F4D8A8;
    margin-bottom: 2px;
  }

  .hero-brand-heading {
    margin: 0;
    font-size: clamp(24px, 2.7vw, 36px);
    font-weight: 700;
    color: #FFF8EC;
    letter-spacing: 0.01em;
    line-height: 1.1;
    text-shadow: 0 2px 14px rgba(0, 0, 0, 0.35);
  }

  .hero-tagline {
    margin-top: 10px;
    display: flex;
    align-items: center;
    gap: 10px;
    color: #E7C389;
    font-size: 13.5px;
    font-weight: 500;
    letter-spacing: 0.08em;
  }

  .tagline-line {
    width: 30px;
    height: 1px;
    background: linear-gradient(90deg, transparent, #E7C389);
  }

  .tagline-line:last-child {
    background: linear-gradient(90deg, #E7C389, transparent);
  }

  .hero-banner-media {
    position: absolute;
    right: 0;
    top: 0;
    bottom: 0;
    width: 44%;
    overflow: hidden;
    pointer-events: none;
  }

  .hero-beauty-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 22%;
    opacity: 0.86;
    -webkit-mask-image: linear-gradient(to left, rgba(0,0,0,1) 42%, rgba(0,0,0,0) 100%);
    mask-image: linear-gradient(to left, rgba(0,0,0,1) 42%, rgba(0,0,0,0) 100%);
    transition: transform 0.7s ease;
  }

  .dash-hero-banner:hover .hero-beauty-img {
    transform: scale(1.04);
  }

  .hero-refresh-pill {
    position: relative;
    z-index: 4;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 8px 14px;
    border-radius: 999px;
    border: 1px solid rgba(255, 240, 206, 0.45);
    background: rgba(24, 12, 6, 0.65);
    backdrop-filter: blur(8px);
    color: #F9E5C8;
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.25s ease;
  }

  .hero-refresh-pill:hover {
    background: linear-gradient(135deg, #F0CB8B, #C9954E);
    color: #241106;
  }

  .spin-icon {
    animation: spinOnce 0.8s linear infinite;
  }

  @keyframes spinOnce {
    to { transform: rotate(360deg); }
  }

  /* ---- 2. FOUR KPI CARDS ---- */
  .dash-kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 16px;
  }

  .dash-kpi-card {
    background: var(--adm-card-kpi);
    border: 1px solid var(--adm-border);
    border-radius: 16px;
    padding: 16px 18px;
    display: flex;
    align-items: center;
    gap: 14px;
    text-decoration: none;
    color: inherit;
    box-shadow: var(--adm-shadow);
    position: relative;
    transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease;
  }

  .dash-kpi-card:hover {
    transform: translateY(-4px);
    border-color: var(--elora-gold);
    box-shadow: var(--adm-shadow-hover);
  }

  .kpi-icon-circle {
    width: 48px;
    height: 48px;
    border-radius: 14px;
    background: linear-gradient(135deg, rgba(230, 190, 122, 0.28), rgba(201, 149, 78, 0.14));
    border: 1px solid rgba(201, 149, 78, 0.38);
    color: var(--elora-gold);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .kpi-body {
    display: flex;
    flex-direction: column;
    min-width: 0;
    flex: 1;
  }

  .kpi-value {
    font-size: 26px;
    font-weight: 800;
    color: var(--adm-text-strong);
    line-height: 1.1;
  }

  .kpi-label {
    font-size: 13px;
    color: var(--adm-muted);
    margin-top: 3px;
    font-weight: 500;
  }

  .kpi-meta-pill {
    font-size: 11.5px;
    font-weight: 700;
    padding: 4px 9px;
    border-radius: 999px;
    background: var(--adm-badge-bg);
    color: var(--adm-badge-text);
    white-space: nowrap;
  }

  /* ---- 3. MIDDLE BENTO ROW ---- */
  .dash-bento-grid {
    display: grid;
    grid-template-columns: 1.25fr 1.1fr 0.78fr;
    gap: 16px;
    align-items: stretch;
  }

  .dash-card {
    background: var(--adm-surface);
    border: 1px solid var(--adm-border);
    border-radius: 18px;
    padding: 18px 20px;
    box-shadow: var(--adm-shadow);
    transition: border-color 0.3s ease, box-shadow 0.3s ease, background 0.35s ease;
  }

  .dash-card:hover {
    border-color: var(--adm-border-strong);
  }

  .dash-card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 14px;
  }

  .card-title-group {
    display: flex;
    align-items: center;
    gap: 9px;
  }

  .card-title-group h2 {
    margin: 0;
    font-size: 19px;
    font-weight: 700;
    color: var(--adm-text-strong);
  }

  .gold-icon {
    color: var(--elora-gold);
    flex-shrink: 0;
  }

  .dash-mini-select {
    height: 32px;
    padding: 0 10px;
    border-radius: 9px;
    border: 1px solid var(--adm-border);
    background: var(--adm-input-bg);
    color: var(--adm-text-strong);
    font-size: 12px;
    font-weight: 600;
    outline: none;
    cursor: pointer;
  }

  .overview-chart-box {
    width: 100%;
    color: var(--adm-muted);
  }

  .overview-svg {
    width: 100%;
    height: auto;
    display: block;
    overflow: visible;
  }

  .chart-axis-text {
    fill: var(--adm-muted);
    font-size: 11px;
    font-weight: 500;
  }

  .view-all-link {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    color: var(--elora-gold);
    font-size: 12.8px;
    font-weight: 600;
    text-decoration: none;
    transition: transform 0.2s ease, opacity 0.2s ease;
  }

  .view-all-link:hover {
    transform: translateX(2px);
    opacity: 0.85;
  }

  .recent-enroll-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .recent-enroll-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 9px 11px;
    border-radius: 12px;
    background: var(--adm-surface-alt);
    border: 1px solid var(--adm-border);
    cursor: pointer;
    transition: all 0.25s ease;
  }

  .recent-enroll-row:hover {
    border-color: var(--elora-gold);
    transform: translateX(3px);
  }

  .recent-person {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

  .avatar-sm,
  .avatar-fallback-sm {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    object-fit: cover;
    flex-shrink: 0;
    border: 1.5px solid rgba(201, 149, 78, 0.55);
  }

  .avatar-fallback-sm {
    background: linear-gradient(135deg, #F0CB8B, #C9954E);
    color: #241106;
    font-weight: 700;
    font-size: 13.5px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .recent-person-info {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .recent-person-info strong {
    font-size: 13.2px;
    color: var(--adm-text-strong);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .recent-person-info small {
    font-size: 11.5px;
    color: var(--adm-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .recent-meta {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .recent-date {
    font-size: 11.5px;
    color: var(--adm-muted);
  }

  /* Quick Actions Stack */
  .quick-actions-stack {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .quick-action-btn {
    display: flex;
    align-items: center;
    gap: 11px;
    padding: 11px 16px;
    border-radius: 12px;
    background: linear-gradient(135deg, #F5D69D 0%, #D9A255 100%);
    color: #281408;
    font-size: 13.5px;
    font-weight: 700;
    text-decoration: none;
    border: 1px solid rgba(255, 240, 206, 0.7);
    box-shadow: 0 4px 12px rgba(201, 149, 78, 0.24);
    transition: all 0.25s ease;
  }

  .quick-action-btn:hover {
    transform: translateY(-2px) translateX(2px);
    box-shadow: 0 8px 18px rgba(201, 149, 78, 0.38);
    filter: brightness(1.04);
  }

  /* ---- 4. ENROLLMENT MANAGEMENT TABLE ---- */
  .enrollment-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 14px;
    margin-bottom: 16px;
  }

  .enrollment-title-wrap {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .enrollment-badge-icon {
    width: 42px;
    height: 42px;
    border-radius: 12px;
    background: linear-gradient(135deg, #3D2112, #231108);
    color: #E6BE7A;
    border: 1px solid rgba(230, 190, 122, 0.4);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .enrollment-title-wrap h2 {
    margin: 0;
    font-size: 22px;
    font-weight: 700;
    color: var(--adm-text-strong);
  }

  .enrollment-title-wrap p {
    margin: 2px 0 0;
    font-size: 13px;
    color: var(--adm-muted);
  }

  .enrollment-controls {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
  }

  .control-search {
    height: 38px;
    padding: 0 12px;
    border-radius: 10px;
    border: 1px solid var(--adm-border);
    background: var(--adm-input-bg);
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--adm-muted);
    min-width: 220px;
  }

  .control-search input {
    border: none;
    outline: none;
    background: transparent !important;
    color: var(--adm-text-strong) !important;
    font-size: 13px;
    width: 100%;
  }

  .control-select {
    height: 38px;
    padding: 0 12px;
    border-radius: 10px;
    border: 1px solid var(--adm-border);
    background: var(--adm-input-bg);
    color: var(--adm-text-strong);
    font-size: 13px;
    font-weight: 500;
    outline: none;
    cursor: pointer;
  }

  .enrollment-table-scroll {
    width: 100%;
    overflow-x: auto;
    border-radius: 14px;
    border: 1px solid var(--adm-border);
  }

  .enrollment-table {
    width: 100%;
    min-width: 820px;
    border-collapse: collapse;
    font-size: 13.5px;
  }

  .enrollment-table thead th {
    background: linear-gradient(90deg, #321707 0%, #48240D 100%);
    color: #FFF8ED;
    text-align: left;
    padding: 13px 14px;
    font-size: 12.5px;
    font-weight: 700;
    letter-spacing: 0.03em;
    white-space: nowrap;
  }

  .enrollment-table tbody td {
    padding: 12px 14px;
    border-bottom: 1px solid var(--adm-border);
    color: var(--adm-text);
    vertical-align: middle;
  }

  .enrollment-table tbody tr:last-child td {
    border-bottom: none;
  }

  .enrollment-table tbody tr:hover {
    background: var(--adm-table-row-hover);
  }

  .col-idx {
    font-weight: 700;
    color: var(--adm-muted);
    width: 42px;
  }

  .table-cell-person {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .avatar-table,
  .avatar-fallback-table {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    object-fit: cover;
    flex-shrink: 0;
    border: 1.5px solid rgba(201, 149, 78, 0.55);
  }

  .avatar-fallback-table {
    background: linear-gradient(135deg, #F0CB8B, #C9954E);
    color: #241106;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .cell-person-meta {
    display: flex;
    flex-direction: column;
  }

  .cell-person-meta strong {
    color: var(--adm-text-strong);
    font-size: 13.5px;
  }

  .cell-person-meta small {
    color: var(--adm-muted);
    font-size: 11.8px;
  }

  .table-cell-course {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .course-thumb-table,
  .course-thumb-fallback {
    width: 42px;
    height: 30px;
    border-radius: 7px;
    object-fit: cover;
    flex-shrink: 0;
    border: 1px solid var(--adm-border);
  }

  .course-thumb-fallback {
    background: var(--adm-surface-alt);
    color: var(--elora-gold);
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .course-name-label {
    font-weight: 600;
    color: var(--adm-text-strong);
  }

  .table-cell-trainer {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .avatar-trainer,
  .avatar-trainer-fallback {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    object-fit: cover;
    flex-shrink: 0;
    border: 1px solid var(--elora-gold);
  }

  .avatar-trainer-fallback {
    background: var(--adm-badge-bg);
    color: var(--adm-badge-text);
    font-size: 11.5px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .col-date {
    white-space: nowrap;
    color: var(--adm-muted);
  }

  .col-amount {
    font-weight: 700;
    color: var(--adm-text-strong);
    white-space: nowrap;
  }

  .enroll-status-pill {
    border: none;
    padding: 4px 11px;
    border-radius: 8px;
    font-size: 11.8px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .enroll-status-pill.enrolled {
    background: var(--adm-success-bg);
    color: var(--adm-success-text);
  }

  .enroll-status-pill.inactive {
    background: var(--adm-danger-bg);
    color: var(--adm-danger-text);
  }

  .enroll-status-pill:hover:not(:disabled) {
    transform: scale(1.04);
  }

  .table-actions {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .tbl-action-btn {
    width: 34px;
    height: 34px;
    border-radius: 9px;
    border: 1px solid #E7D2B5;
    background: #F5E9D7;
    color: #5C3618;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    text-decoration: none;
    transition: all 0.2s ease;
  }

  .tbl-action-btn.edit {
    background: #FCEFD7;
    color: #8A5316;
    border-color: #EDD3A5;
  }

  .tbl-action-btn.danger {
    background: #FCE1E3;
    color: #BA3740;
    border-color: #F4C4C8;
  }

  html[data-theme="dark"] .tbl-action-btn {
    background: rgba(214, 160, 75, 0.16);
    color: #F2CC8A;
    border-color: rgba(214, 160, 75, 0.3);
  }

  html[data-theme="dark"] .tbl-action-btn.edit {
    background: rgba(234, 192, 117, 0.2);
    color: #F6CB7A;
    border-color: rgba(234, 192, 117, 0.35);
  }

  html[data-theme="dark"] .tbl-action-btn.danger {
    background: rgba(208, 68, 72, 0.22);
    color: #FF9A9E;
    border-color: rgba(255, 130, 134, 0.32);
  }

  .tbl-action-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 12px rgba(50, 23, 7, 0.14);
  }

  .table-empty-cell {
    text-align: center;
    padding: 36px 14px !important;
    color: var(--adm-muted);
  }

  /* Pagination */
  .enrollment-footer {
    margin-top: 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
  }

  .entries-info {
    font-size: 12.8px;
    color: var(--adm-muted);
  }

  .pagination-controls {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
  }

  .page-nav-btn,
  .page-num-btn {
    height: 32px;
    padding: 0 11px;
    border-radius: 8px;
    border: 1px solid var(--adm-border);
    background: var(--adm-surface-alt);
    color: var(--adm-text-strong);
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    transition: all 0.2s ease;
  }

  .page-nav-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .page-num-btn.active {
    background: #3B2010;
    color: #F9E5C8;
    border-color: var(--elora-gold);
  }

  .page-nav-btn:hover:not(:disabled),
  .page-num-btn:hover:not(.active) {
    border-color: var(--elora-gold);
  }

  /* ---- 5. SALON SNAPSHOT ---- */
  .snapshot-links {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .snapshot-appointments-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
  }

  .snapshot-apt-item {
    padding: 13px 14px;
    border-radius: 13px;
    background: var(--adm-surface-alt);
    border: 1px solid var(--adm-border);
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .snapshot-apt-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
  }

  .snapshot-apt-top strong {
    font-size: 13.5px;
    color: var(--adm-text-strong);
  }

  .snapshot-apt-status {
    font-size: 11px;
    font-weight: 700;
    padding: 2px 8px;
    border-radius: 999px;
    background: var(--adm-badge-bg);
    color: var(--adm-badge-text);
  }

  .snapshot-apt-item p {
    margin: 0;
    font-size: 12.5px;
    color: var(--adm-muted);
  }

  .snapshot-apt-item small {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 11.5px;
    color: var(--elora-gold);
  }

  .empty-mini-box {
    padding: 20px;
    text-align: center;
    color: var(--adm-muted);
    font-size: 13px;
  }

  /* ---- MODALS & STATES ---- */
  .dash-state-box {
    min-height: 60vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 30px;
    color: var(--adm-text);
  }

  .dash-loader-ring {
    width: 44px;
    height: 44px;
    border: 3px solid var(--adm-border);
    border-top-color: var(--elora-gold);
    border-radius: 50%;
    animation: spinOnce 0.8s linear infinite;
    margin-bottom: 14px;
  }

  .dash-retry-btn {
    margin-top: 12px;
    padding: 10px 18px;
    border-radius: 10px;
    border: none;
    background: linear-gradient(135deg, #F0CB8B, #C9954E);
    color: #241106;
    font-weight: 700;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 7px;
  }

  .dash-modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(12, 6, 3, 0.65);
    backdrop-filter: blur(5px);
    z-index: 2000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
  }

  .dash-modal {
    width: 100%;
    max-width: 520px;
    border-radius: 18px;
    background: var(--adm-surface);
    border: 1px solid var(--adm-border-strong);
    box-shadow: 0 22px 60px rgba(0, 0, 0, 0.4);
    padding: 22px;
    color: var(--adm-text);
  }

  .dash-delete-modal {
    max-width: 390px;
    text-align: center;
  }

  .dash-modal-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 16px;
  }

  .dash-modal-header h3 {
    margin: 0;
    font-size: 22px;
    color: var(--adm-text-strong);
  }

  .dash-modal-header p {
    margin: 3px 0 0;
    font-size: 12.5px;
    color: var(--adm-muted);
  }

  .modal-close-x {
    border: 1px solid var(--adm-border);
    background: var(--adm-surface-alt);
    color: var(--adm-text);
    width: 32px;
    height: 32px;
    border-radius: 9px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .modal-profile-strip {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px;
    border-radius: 12px;
    background: var(--adm-surface-alt);
    border: 1px solid var(--adm-border);
    margin-bottom: 16px;
  }

  .modal-profile-strip img,
  .modal-avatar-fallback {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    object-fit: cover;
    border: 1.5px solid var(--elora-gold);
  }

  .modal-avatar-fallback {
    background: linear-gradient(135deg, #F0CB8B, #C9954E);
    color: #241106;
    font-weight: 800;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .modal-profile-strip strong {
    display: block;
    color: var(--adm-text-strong);
  }

  .modal-profile-strip small {
    color: var(--adm-muted);
  }

  .modal-info-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .modal-info-item {
    padding: 10px 12px;
    border-radius: 10px;
    background: var(--adm-surface-alt);
    border: 1px solid var(--adm-border);
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  .modal-info-item label {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--adm-muted);
  }

  .modal-info-item span {
    font-size: 13.5px;
    font-weight: 600;
    color: var(--adm-text-strong);
  }

  .dash-modal-footer {
    margin-top: 18px;
    display: flex;
    justify-content: flex-end;
    gap: 10px;
  }

  .modal-edit-btn {
    padding: 9px 15px;
    border-radius: 10px;
    background: linear-gradient(135deg, #F0CB8B, #C9954E);
    color: #241106;
    text-decoration: none;
    font-size: 13px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .modal-close-btn {
    padding: 9px 16px;
    border-radius: 10px;
    border: 1px solid var(--adm-border);
    background: var(--adm-surface-alt);
    color: var(--adm-text-strong);
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }

  .delete-alert-icon {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: var(--adm-danger-bg);
    color: var(--adm-danger-text);
    font-weight: 800;
    font-size: 22px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 10px;
  }

  .delete-modal-actions {
    margin-top: 18px;
    display: flex;
    justify-content: center;
    gap: 10px;
  }

  .modal-delete-btn {
    padding: 9px 16px;
    border-radius: 10px;
    border: none;
    background: #C93B36;
    color: #FFF;
    font-weight: 700;
    cursor: pointer;
  }

  .dash-toast {
    position: fixed;
    top: 24px;
    right: 24px;
    z-index: 2500;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 12px 16px;
    border-radius: 12px;
    background: var(--adm-surface);
    border: 1px solid var(--elora-gold);
    color: var(--adm-text-strong);
    box-shadow: var(--adm-shadow-hover);
    font-size: 13.5px;
    font-weight: 600;
    animation: admFadeUp 0.25s ease both;
  }

  .dash-toast.error {
    border-color: #D9534F;
    color: var(--adm-danger-text);
  }

  /* ---- RESPONSIVE ---- */
  @media (max-width: 1180px) {
    .dash-kpi-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .dash-bento-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .bento-actions-card {
      grid-column: span 2;
    }
    .quick-actions-stack {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
    .snapshot-appointments-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 768px) {
    .elora-dashboard {
      padding: 14px;
      gap: 14px;
    }
    .dash-hero-banner {
      padding: 20px;
      min-height: 130px;
    }
    .hero-banner-content {
      max-width: 100%;
    }
    .hero-banner-media {
      width: 48%;
      opacity: 0.35;
    }
    .dash-kpi-grid,
    .dash-bento-grid,
    .snapshot-appointments-grid {
      grid-template-columns: 1fr;
    }
    .bento-actions-card {
      grid-column: auto;
    }
    .quick-actions-stack {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .control-search {
      width: 100%;
    }
    .control-select {
      flex: 1;
    }
  }
`;
