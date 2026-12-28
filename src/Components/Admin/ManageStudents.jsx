import { useState, useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import {
  GraduationCap,
  Search,
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Plus,
  Users,
  CheckCircle2,
  Clock,
  CreditCard,
  X
} from "lucide-react";
import {
  GetAllUsers,
  AllCourse,
  GetAllPayments,
  ToggleUserStatus,
  DeleteUser
} from "../../services/AdminService";

const ROWS_PER_PAGE = 8;

const formatDate = (date) => {
  if (!date) return "N/A";
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "N/A";
  return parsedDate.toLocaleDateString("en-IN", {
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

  if (filterKey === "today") return parsed >= startOfToday;
  if (filterKey === "7days") {
    return parsed >= new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  }
  if (filterKey === "30days") {
    return parsed >= new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  }
  return true;
};

export default function ManageStudents() {
  const [students, setStudents] = useState([]);
  const [coursesList, setCoursesList] = useState([]);
  const [trainersList, setTrainersList] = useState([]);
  const [paymentsList, setPaymentsList] = useState([]);

  const [search, setSearch] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("All");
  const [dateFilter, setDateFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingIds, setUpdatingIds] = useState([]);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const toastTimer = useRef(null);

  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success"
  });

  // ================= TOAST =================

  const showToast = (message, type = "success") => {
    if (toastTimer.current) {
      clearTimeout(toastTimer.current);
    }

    setToast({
      show: true,
      message,
      type
    });

    toastTimer.current = setTimeout(() => {
      setToast({
        show: false,
        message: "",
        type: "success"
      });
    }, 2800);
  };

  useEffect(() => {
    return () => {
      if (toastTimer.current) {
        clearTimeout(toastTimer.current);
      }
    };
  }, []);

  // ================= GET ALL STUDENTS & RELATED ENROLLMENT DATA =================

  const getStudents = async () => {
    try {
      setLoading(true);
      setError("");

      const [userRes, courseRes, payRes] = await Promise.allSettled([
        GetAllUsers(),
        AllCourse({}),
        GetAllPayments()
      ]);

      if (userRes.status === "fulfilled" && userRes.value?.data?.success) {
        const allUsers = userRes.value.data.data || [];

        const studentData = allUsers
          .filter((item) => Number(item.userType) === 3)
          .sort(
            (a, b) =>
              new Date(b.createdAt || 0).getTime() -
              new Date(a.createdAt || 0).getTime()
          )
          .map((item) => ({
            ...item,
            course: item.course || "N/A",
            enrollmentDate: formatDate(item.createdAt),
            status: item.status === true || item.status === "true"
          }));

        setStudents(studentData);
        setTrainersList(allUsers.filter((item) => Number(item.userType) === 4));
      } else if (userRes.status === "fulfilled") {
        setError(userRes.value?.data?.message || "Students not found");
      } else {
        setError("Failed to load students");
      }

      if (courseRes.status === "fulfilled" && courseRes.value?.data?.success) {
        setCoursesList(
          (courseRes.value.data.data || []).filter((c) => c.isDelete !== true)
        );
      }

      if (payRes.status === "fulfilled" && payRes.value?.data?.status) {
        setPaymentsList(payRes.value.data.data || []);
      }
    } catch (err) {
      console.error("Get Students Error:", err);
      setError(err.response?.data?.message || "Failed to load students");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getStudents();
  }, []);

  // ================= ENRICH ENROLLMENTS WITH COURSE / TRAINER / PAYMENT =================

  const courseByNameMap = useMemo(() => {
    const map = new Map();
    coursesList.forEach((c) => {
      if (c.courseName) {
        map.set(c.courseName.trim().toLowerCase(), c);
      }
    });
    return map;
  }, [coursesList]);

  const enrichedStudents = useMemo(() => {
    return students.map((student) => {
      const courseName = (student.course || "").trim();
      const matchedCourse =
        courseName && courseName !== "N/A"
          ? courseByNameMap.get(courseName.toLowerCase())
          : null;

      const matchedPayment = paymentsList.find((pay) => {
        const payUserId = pay?.userId?._id || pay?.userId;
        const payEnrollId = pay?.enrollmentId?._id || pay?.enrollmentId;
        const payEmail =
          pay?.userId?.email || pay?.enrollmentId?.email || pay?.email || "";
        return (
          (payUserId && payUserId === student._id) ||
          (payEnrollId && payEnrollId === student._id) ||
          (payEmail &&
            student.email &&
            payEmail.toLowerCase() === student.email.toLowerCase())
        );
      });

      const matchedTrainerObj =
        (typeof matchedCourse?.instructor === "object"
          ? matchedCourse.instructor
          : trainersList.find((t) => t._id === matchedCourse?.instructor)) ||
        trainersList.find((t) => t.name === matchedCourse?.trainerName) ||
        null;

      const trainerName =
        matchedTrainerObj?.name ||
        matchedCourse?.instructorName ||
        matchedCourse?.trainerName ||
        "Elora Faculty";

      const amountValue =
        matchedPayment?.paidAmount ??
        matchedPayment?.totalAmount ??
        matchedCourse?.fee ??
        null;

      return {
        ...student,
        courseImage: matchedCourse?.image || "",
        trainerName,
        trainerImage: matchedTrainerObj?.profileImage || "",
        amountValue,
        paymentStatus: matchedPayment?.paymentStatus || null
      };
    });
  }, [students, courseByNameMap, paymentsList, trainersList]);

  // ================= TOGGLE STATUS =================

  const toggleStatus = async (id) => {
    if (updatingIds.includes(id)) return;

    const currentStudent = students.find((item) => item._id === id);
    if (!currentStudent) return;

    const previousStatus = currentStudent.status;

    setStudents((previous) =>
      previous.map((item) =>
        item._id === id ? { ...item, status: !previousStatus } : item
      )
    );

    setUpdatingIds((previous) => [...previous, id]);

    try {
      const response = await ToggleUserStatus({ _id: id });

      if (!response.data?.success) {
        throw new Error(response.data?.message || "Unable to update student status");
      }

      const updatedStudent = response.data.data;
      const finalStatus =
        updatedStudent?.status !== undefined
          ? updatedStudent.status === true || updatedStudent.status === "true"
          : !previousStatus;

      setStudents((previous) =>
        previous.map((item) =>
          item._id === id
            ? { ...item, ...updatedStudent, status: finalStatus }
            : item
        )
      );

      setSelectedStudent((previous) =>
        previous?._id === id
          ? { ...previous, ...updatedStudent, status: finalStatus }
          : previous
      );

      showToast("Student status updated successfully", "success");
    } catch (err) {
      console.error("Student Status Error:", err);

      setStudents((previous) =>
        previous.map((item) =>
          item._id === id ? { ...item, status: previousStatus } : item
        )
      );

      setSelectedStudent((previous) =>
        previous?._id === id ? { ...previous, status: previousStatus } : previous
      );

      showToast(
        err.response?.data?.message ||
          err.message ||
          "Unable to update student status",
        "error"
      );
    } finally {
      setUpdatingIds((previous) => previous.filter((item) => item !== id));
    }
  };

  // ================= DELETE STUDENT =================

  const deleteStudent = async () => {
    if (!deleteTarget || deleting) return;

    const id = deleteTarget._id;

    try {
      setDeleting(true);

      const response = await DeleteUser({ _id: id });

      if (!response.data?.success) {
        throw new Error(response.data?.message || "Unable to delete student");
      }

      setStudents((previous) =>
        previous.filter((student) => student._id !== id)
      );

      if (selectedStudent?._id === id) {
        setSelectedStudent(null);
      }

      setDeleteTarget(null);

      showToast(
        response.data.message || "Student deleted successfully",
        "success"
      );
    } catch (err) {
      console.error("Student Delete Error:", err);

      showToast(
        err.response?.data?.message || err.message || "Unable to delete student",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

  // ================= COURSES & FILTERS =================

  const courses = useMemo(() => {
    const names = new Set();
    coursesList.forEach((c) => {
      if (c.courseName) names.add(c.courseName.trim());
    });
    students.forEach((s) => {
      if (s.course && s.course !== "N/A") names.add(s.course);
    });
    return Array.from(names);
  }, [coursesList, students]);

  const filteredStudents = useMemo(() => {
    const searchText = search.toLowerCase().trim();
    return enrichedStudents.filter((student) => {
      const matchesSearch =
        !searchText ||
        (student.name || "").toLowerCase().includes(searchText) ||
        (student.email || "").toLowerCase().includes(searchText) ||
        String(student.phone || "").includes(searchText) ||
        (student.course || "").toLowerCase().includes(searchText) ||
        (student.trainerName || "").toLowerCase().includes(searchText);

      const matchesCourse =
        selectedCourse === "All" ||
        (student.course || "").toLowerCase() === selectedCourse.toLowerCase();

      const matchesDate = isWithinDateFilter(student.createdAt, dateFilter);

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Active" && student.status) ||
        (statusFilter === "Inactive" && !student.status);

      return matchesSearch && matchesCourse && matchesDate && matchesStatus;
    });
  }, [enrichedStudents, search, selectedCourse, dateFilter, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredStudents.length / ROWS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedStudents = useMemo(() => {
    const start = (safePage - 1) * ROWS_PER_PAGE;
    return filteredStudents.slice(start, start + ROWS_PER_PAGE);
  }, [filteredStudents, safePage]);

  const startEntry =
    filteredStudents.length === 0 ? 0 : (safePage - 1) * ROWS_PER_PAGE + 1;
  const endEntry = Math.min(safePage * ROWS_PER_PAGE, filteredStudents.length);

  return (
    <>
      <style>{`
        .manage-students,
        .manage-students * {
          box-sizing: border-box;
        }

        .manage-students {
          width: 100%;
          min-height: 100%;
          padding: 24px 26px 34px;
          color: var(--adm-text);
          max-width: 1520px;
          margin: 0 auto;
        }

        .student-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
          margin-bottom: 22px;
        }

        .student-header h2 {
          margin: 0 0 4px;
          font-size: 28px;
          color: var(--adm-text-strong);
        }

        .student-header p {
          margin: 0;
          color: var(--adm-muted);
          font-size: 13.5px;
        }

        .student-add-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          padding: 11px 20px;
          border-radius: 12px;
          background: linear-gradient(135deg, #F0CB8B 0%, #C9954E 100%);
          color: #241106;
          text-decoration: none;
          font-size: 13.5px;
          font-weight: 700;
          border: 1px solid rgba(255, 240, 206, 0.7);
          box-shadow: 0 6px 18px rgba(201, 149, 78, 0.28);
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }

        .student-add-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 24px rgba(201, 149, 78, 0.38);
        }

        .student-stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
          margin-bottom: 22px;
        }

        .student-stat-card {
          padding: 18px 20px;
          background: var(--adm-card-kpi);
          border: 1px solid var(--adm-border);
          border-radius: 16px;
          box-shadow: var(--adm-shadow);
          display: flex;
          align-items: center;
          gap: 14px;
          transition: transform 0.25s ease, border-color 0.25s ease;
        }

        .student-stat-card:hover {
          transform: translateY(-3px);
          border-color: var(--elora-gold);
        }

        .stat-icon-box {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          background: rgba(201, 149, 78, 0.16);
          border: 1px solid rgba(201, 149, 78, 0.35);
          color: var(--elora-gold);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .student-stat-card h3 {
          margin: 0 0 2px;
          color: var(--adm-text-strong);
          font-size: 25px;
          font-weight: 800;
          font-family: inherit !important;
        }

        .student-stat-card p {
          margin: 0;
          color: var(--adm-muted);
          font-size: 12.5px;
        }

        .enrollment-card {
          background: var(--adm-surface);
          border: 1px solid var(--adm-border);
          border-radius: 18px;
          padding: 18px 20px;
          box-shadow: var(--adm-shadow);
        }

        .student-filters {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 18px;
        }

        .filter-search-box {
          flex: 1;
          min-width: 240px;
          height: 42px;
          padding: 0 14px;
          border: 1px solid var(--adm-border);
          border-radius: 11px;
          background: var(--adm-input-bg);
          display: flex;
          align-items: center;
          gap: 9px;
          color: var(--adm-muted);
        }

        .filter-search-box input {
          width: 100%;
          border: none;
          outline: none;
          background: transparent !important;
          color: var(--adm-text-strong) !important;
          font-size: 13.5px;
        }

        .student-filters select {
          height: 42px;
          padding: 0 14px;
          border: 1px solid var(--adm-border);
          border-radius: 11px;
          outline: none;
          background: var(--adm-input-bg);
          color: var(--adm-text-strong);
          font-size: 13.5px;
          cursor: pointer;
        }

        .student-table-wrapper {
          width: 100%;
          overflow-x: auto;
          border-radius: 14px;
          border: 1px solid var(--adm-border);
        }

        .student-table {
          width: 100%;
          min-width: 880px;
          border-collapse: collapse;
          font-size: 13.5px;
        }

        .student-table thead th {
          background: #3B2010;
          color: #F9E5C8;
          text-align: left;
          padding: 13px 14px;
          font-size: 12.5px;
          font-weight: 700;
          white-space: nowrap;
        }

        .student-table tbody td {
          padding: 12px 14px;
          border-bottom: 1px solid var(--adm-border);
          color: var(--adm-text);
          vertical-align: middle;
        }

        .student-table tbody tr:last-child td {
          border-bottom: none;
        }

        .student-table tbody tr:hover {
          background: var(--adm-table-row-hover);
        }

        .student-name-btn {
          border: none;
          background: transparent;
          padding: 0;
          display: flex;
          align-items: center;
          gap: 10px;
          text-align: left;
          cursor: pointer;
          color: inherit;
        }

        .student-name-btn img,
        .student-avatar-sm {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          object-fit: cover;
          flex-shrink: 0;
          border: 1.5px solid rgba(201, 149, 78, 0.55);
        }

        .student-avatar-sm {
          background: linear-gradient(135deg, #F0CB8B, #C9954E);
          color: #241106;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .student-name-meta strong {
          display: block;
          font-size: 13.5px;
          color: var(--adm-text-strong);
        }

        .student-name-meta small {
          display: block;
          font-size: 11.8px;
          color: var(--adm-muted);
        }

        .course-cell {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .course-thumb-sm,
        .course-thumb-fallback {
          width: 40px;
          height: 29px;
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

        .trainer-cell {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .trainer-avatar-sm,
        .trainer-fallback-sm {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          object-fit: cover;
          flex-shrink: 0;
          border: 1px solid var(--elora-gold);
        }

        .trainer-fallback-sm {
          background: var(--adm-badge-bg);
          color: var(--adm-badge-text);
          font-size: 11.5px;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .status-toggle-wrap {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .student-switch {
          position: relative;
          display: inline-block;
          width: 40px;
          height: 22px;
        }

        .student-switch input {
          opacity: 0;
          width: 0;
          height: 0;
        }

        .student-slider {
          position: absolute;
          cursor: pointer;
          inset: 0;
          background-color: #796254;
          transition: 0.3s;
          border-radius: 999px;
        }

        .student-slider::before {
          position: absolute;
          content: "";
          height: 16px;
          width: 16px;
          left: 3px;
          bottom: 3px;
          background-color: #FFFDF8;
          transition: 0.3s;
          border-radius: 50%;
        }

        .student-switch input:checked + .student-slider {
          background: linear-gradient(135deg, #E6BE7A, #C9954E);
        }

        .student-switch input:checked + .student-slider::before {
          transform: translateX(18px);
          background-color: #241106;
        }

        .student-status-pill {
          padding: 3px 9px;
          border-radius: 999px;
          font-size: 11.5px;
          font-weight: 700;
        }

        .student-status-pill.active {
          background: var(--adm-success-bg);
          color: var(--adm-success-text);
        }

        .student-status-pill.inactive {
          background: var(--adm-danger-bg);
          color: var(--adm-danger-text);
        }

        .student-actions {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .student-icon-btn {
          width: 31px;
          height: 31px;
          border-radius: 8px;
          border: 1px solid var(--adm-border);
          background: var(--adm-surface-alt);
          color: var(--adm-text-strong);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          text-decoration: none;
          transition: all 0.2s ease;
        }

        .student-icon-btn:hover {
          border-color: var(--elora-gold);
          color: var(--elora-gold);
        }

        .student-delete-btn:hover {
          border-color: #D9534F;
          background: var(--adm-danger-bg);
          color: var(--adm-danger-text);
        }

        .student-empty {
          text-align: center;
          padding: 38px 16px !important;
          color: var(--adm-muted);
        }

        .student-pagination {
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
        }

        .page-num-btn.active {
          background: #3B2010;
          color: #F9E5C8;
          border-color: var(--elora-gold);
        }

        .page-nav-btn:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }

        /* MODALS */
        .student-modal-overlay {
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

        .student-details-modal {
          width: 100%;
          max-width: 540px;
          padding: 24px;
          background: var(--adm-surface);
          border: 1px solid var(--adm-border-strong);
          border-radius: 18px;
          color: var(--adm-text);
          box-shadow: 0 20px 55px rgba(0, 0, 0, 0.4);
        }

        .student-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 16px;
        }

        .student-modal-header h2 {
          margin: 0;
          font-size: 22px;
          color: var(--adm-text-strong);
        }

        .student-modal-header p {
          margin: 3px 0 0;
          font-size: 12.5px;
          color: var(--adm-muted);
        }

        .student-modal-close-icon {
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

        .student-profile-card {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 13px;
          border-radius: 12px;
          background: var(--adm-surface-alt);
          border: 1px solid var(--adm-border);
          margin-bottom: 16px;
        }

        .student-profile-card img,
        .student-avatar {
          width: 52px;
          height: 52px;
          border-radius: 50%;
          object-fit: cover;
          border: 1.5px solid var(--elora-gold);
        }

        .student-avatar {
          background: linear-gradient(135deg, #F0CB8B, #C9954E);
          color: #241106;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .student-profile-card h3 {
          margin: 0 0 2px;
          font-size: 16px;
          color: var(--adm-text-strong);
        }

        .student-profile-card p {
          margin: 0;
          font-size: 12.5px;
          color: var(--adm-muted);
        }

        .student-details-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }

        .student-info-box {
          padding: 10px 12px;
          border-radius: 10px;
          background: var(--adm-surface-alt);
          border: 1px solid var(--adm-border);
        }

        .student-info-box.full {
          grid-column: span 2;
        }

        .student-info-box label {
          display: block;
          font-size: 11px;
          color: var(--adm-muted);
          margin-bottom: 3px;
        }

        .student-info-box h4 {
          margin: 0;
          font-size: 13.5px;
          color: var(--adm-text-strong);
        }

        .student-status-badge {
          display: inline-block;
          padding: 3px 10px;
          border-radius: 999px;
          font-size: 11.5px;
          font-weight: 700;
        }

        .student-status-badge.active {
          background: var(--adm-success-bg);
          color: var(--adm-success-text);
        }

        .student-status-badge.inactive {
          background: var(--adm-danger-bg);
          color: var(--adm-danger-text);
        }

        .student-modal-footer {
          margin-top: 18px;
          display: flex;
          justify-content: flex-end;
          gap: 10px;
        }

        .student-modal-footer button {
          padding: 9px 18px;
          border-radius: 9px;
          border: 1px solid var(--adm-border);
          background: var(--adm-surface-alt);
          color: var(--adm-text-strong);
          font-weight: 600;
          cursor: pointer;
        }

        .student-edit-link-btn {
          padding: 9px 16px;
          border-radius: 9px;
          background: linear-gradient(135deg, #F0CB8B, #C9954E);
          color: #241106;
          text-decoration: none;
          font-size: 13px;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }

        .student-delete-modal {
          width: 100%;
          max-width: 390px;
          padding: 24px;
          background: var(--adm-surface);
          border: 1px solid var(--adm-border-strong);
          border-radius: 16px;
          text-align: center;
          box-shadow: 0 20px 55px rgba(0, 0, 0, 0.4);
        }

        .student-delete-icon {
          width: 50px;
          height: 50px;
          margin: 0 auto 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: var(--adm-danger-bg);
          color: var(--adm-danger-text);
          font-size: 23px;
          font-weight: 700;
        }

        .student-delete-modal h3 {
          margin: 0 0 8px;
          color: var(--adm-text-strong);
        }

        .student-delete-modal p {
          margin: 0;
          color: var(--adm-muted);
          font-size: 13.5px;
        }

        .student-delete-actions {
          display: flex;
          justify-content: center;
          gap: 10px;
          margin-top: 20px;
        }

        .student-delete-actions button {
          padding: 9px 18px;
          border-radius: 9px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 700;
        }

        .student-cancel-delete {
          border: 1px solid var(--adm-border);
          background: var(--adm-surface-alt);
          color: var(--adm-text-strong);
        }

        .student-confirm-delete {
          border: none;
          background: #C93B36;
          color: #FFF;
        }

        .student-toast {
          position: fixed;
          top: 24px;
          right: 24px;
          z-index: 2500;
          padding: 12px 18px;
          border-radius: 11px;
          background: var(--adm-surface);
          border: 1px solid var(--elora-gold);
          color: var(--adm-text-strong);
          font-size: 13.5px;
          font-weight: 600;
          box-shadow: var(--adm-shadow-hover);
        }

        .student-toast.error {
          border-color: #D9534F;
          color: var(--adm-danger-text);
        }

        @media (max-width: 1024px) {
          .student-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 640px) {
          .manage-students {
            padding: 14px;
          }
          .student-stats {
            grid-template-columns: 1fr;
          }
          .student-details-grid {
            grid-template-columns: 1fr;
          }
          .student-info-box.full {
            grid-column: auto;
          }
        }
      `}</style>

      <div className="manage-students adm-fade-up">
        {/* HEADER */}
        <div className="student-header">
          <div>
            <h2 className="adm-serif">Enrollment Management</h2>
            <p>Manage Elora Beauty Academy students, enrollments, and records.</p>
          </div>

          <Link to="/admin/addstudent" className="student-add-btn">
            <Plus size={16} />
            <span>Add Student</span>
          </Link>
        </div>

        {/* STATS */}
        <div className="student-stats">
          <div className="student-stat-card">
            <div className="stat-icon-box">
              <Users size={20} />
            </div>
            <div>
              <h3>{students.length}</h3>
              <p>Total Enrollments</p>
            </div>
          </div>

          <div className="student-stat-card">
            <div className="stat-icon-box">
              <CheckCircle2 size={20} />
            </div>
            <div>
              <h3>{students.filter((item) => item.status).length}</h3>
              <p>Accepted / Enrolled</p>
            </div>
          </div>

          <div className="student-stat-card">
            <div className="stat-icon-box">
              <Clock size={20} />
            </div>
            <div>
              <h3>{students.filter((item) => !item.status).length}</h3>
              <p>Inactive Students</p>
            </div>
          </div>

          <div className="student-stat-card">
            <div className="stat-icon-box">
              <CreditCard size={20} />
            </div>
            <div>
              <h3>{paymentsList.length}</h3>
              <p>Payment Records</p>
            </div>
          </div>
        </div>

        {/* SEARCH, FILTERS & TABLE */}
        <div className="enrollment-card">
          <div className="student-filters">
            <div className="filter-search-box">
              <Search size={16} />
              <input
                type="text"
                placeholder="Search by student name, email, course or trainer..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>

            <select
              value={selectedCourse}
              onChange={(e) => {
                setSelectedCourse(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter by course"
            >
              <option value="All">All Courses</option>
              {courses.map((course) => (
                <option key={course} value={course}>
                  {course}
                </option>
              ))}
            </select>

            <select
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                setCurrentPage(1);
              }}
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
              aria-label="Filter by status"
            >
              <option value="All">All Status</option>
              <option value="Active">Enrolled</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div className="student-table-wrapper">
            <table className="student-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Student</th>
                  <th>Course</th>
                  <th>Trainer</th>
                  <th>Enrollment Date</th>
                  <th>Status</th>
                  <th>Amount</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="8" className="student-empty">
                      Loading enrollments...
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan="8" className="student-empty">
                      {error}
                    </td>
                  </tr>
                ) : paginatedStudents.length > 0 ? (
                  paginatedStudents.map((student, index) => {
                    const rowIndex = (safePage - 1) * ROWS_PER_PAGE + index + 1;
                    return (
                      <tr key={student._id}>
                        <td>{rowIndex}</td>

                        <td>
                          <button
                            type="button"
                            className="student-name-btn"
                            onClick={() => setSelectedStudent(student)}
                          >
                            {student.profileImage ? (
                              <img
                                src={student.profileImage}
                                alt={student.name || "Student"}
                              />
                            ) : (
                              <span className="student-avatar-sm">
                                {(student.name || "S").charAt(0).toUpperCase()}
                              </span>
                            )}
                            <span className="student-name-meta">
                              <strong>{student.name || "N/A"}</strong>
                              <small>{student.email || "N/A"}</small>
                            </span>
                          </button>
                        </td>

                        <td>
                          <div className="course-cell">
                            {student.courseImage ? (
                              <img
                                src={student.courseImage}
                                alt={student.course}
                                className="course-thumb-sm"
                              />
                            ) : (
                              <span className="course-thumb-fallback">
                                <GraduationCap size={14} />
                              </span>
                            )}
                            <span>{student.course}</span>
                          </div>
                        </td>

                        <td>
                          <div className="trainer-cell">
                            {student.trainerImage ? (
                              <img
                                src={student.trainerImage}
                                alt={student.trainerName}
                                className="trainer-avatar-sm"
                              />
                            ) : (
                              <span className="trainer-fallback-sm">
                                {student.trainerName.charAt(0).toUpperCase()}
                              </span>
                            )}
                            <span>{student.trainerName}</span>
                          </div>
                        </td>

                        <td>{student.enrollmentDate}</td>

                        <td>
                          <div className="status-toggle-wrap">
                            <label className="student-switch">
                              <input
                                type="checkbox"
                                checked={student.status}
                                disabled={updatingIds.includes(student._id)}
                                onChange={() => toggleStatus(student._id)}
                              />
                              <span className="student-slider" />
                            </label>
                            <span
                              className={`student-status-pill ${
                                student.status ? "active" : "inactive"
                              }`}
                            >
                              {student.status ? "Enrolled" : "Inactive"}
                            </span>
                          </div>
                        </td>

                        <td>
                          {student.amountValue !== null &&
                          student.amountValue !== undefined
                            ? `₹${Number(student.amountValue).toLocaleString("en-IN")}`
                            : "—"}
                        </td>

                        <td>
                          <div className="student-actions">
                            <button
                              type="button"
                              className="student-icon-btn student-view-btn"
                              title="View Student Details"
                              aria-label="View Student"
                              onClick={() => setSelectedStudent(student)}
                            >
                              <Eye size={16} />
                            </button>

                            <Link
                              to={`/admin/editstudent/${student._id}`}
                              className="student-icon-btn student-edit-btn"
                              title="Edit Student"
                              aria-label="Edit Student"
                            >
                              <Pencil size={15} />
                            </Link>

                            <button
                              type="button"
                              className="student-icon-btn student-delete-btn"
                              title="Delete Student"
                              aria-label="Delete Student"
                              onClick={() => setDeleteTarget(student)}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="8" className="student-empty">
                      No matching student enrollments found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="student-pagination">
            <span className="entries-info">
              Showing {startEntry} to {endEntry} of {filteredStudents.length} entries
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
        </div>

        {/* STUDENT DETAILS MODAL */}
        {selectedStudent && (
          <div
            className="student-modal-overlay"
            onClick={() => setSelectedStudent(null)}
          >
            <div
              className="student-details-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="student-modal-header">
                <div>
                  <h2 className="adm-serif">Student Enrollment Details</h2>
                  <p>Elora Beauty Academy · Student Information</p>
                </div>

                <button
                  type="button"
                  className="student-modal-close-icon"
                  onClick={() => setSelectedStudent(null)}
                >
                  <X size={16} />
                </button>
              </div>

              <div className="student-profile-card">
                {selectedStudent.profileImage ? (
                  <img
                    src={selectedStudent.profileImage}
                    alt={selectedStudent.name || "Student"}
                  />
                ) : (
                  <div className="student-avatar">
                    {(selectedStudent.name || "S").charAt(0).toUpperCase()}
                  </div>
                )}

                <div>
                  <h3>{selectedStudent.name || "N/A"}</h3>
                  <p>{selectedStudent.email || "N/A"}</p>
                </div>
              </div>

              <div className="student-details-grid">
                <div className="student-info-box">
                  <label>STUDENT NAME</label>
                  <h4>{selectedStudent.name || "N/A"}</h4>
                </div>

                <div className="student-info-box">
                  <label>PHONE NUMBER</label>
                  <h4>{selectedStudent.phone || "N/A"}</h4>
                </div>

                <div className="student-info-box full">
                  <label>EMAIL ADDRESS</label>
                  <h4>{selectedStudent.email || "N/A"}</h4>
                </div>

                <div className="student-info-box">
                  <label>COURSE NAME</label>
                  <h4>{selectedStudent.course || "N/A"}</h4>
                </div>

                <div className="student-info-box">
                  <label>TRAINER</label>
                  <h4>{selectedStudent.trainerName || "Elora Faculty"}</h4>
                </div>

                <div className="student-info-box">
                  <label>FEE / AMOUNT</label>
                  <h4>
                    {selectedStudent.amountValue !== null &&
                    selectedStudent.amountValue !== undefined
                      ? `₹${Number(selectedStudent.amountValue).toLocaleString("en-IN")}`
                      : "N/A"}
                  </h4>
                </div>

                <div className="student-info-box">
                  <label>GENDER</label>
                  <h4>{selectedStudent.gender || "N/A"}</h4>
                </div>

                <div className="student-info-box">
                  <label>JOINED DATE</label>
                  <h4>{formatDate(selectedStudent.createdAt)}</h4>
                </div>

                <div className="student-info-box">
                  <label>ACCOUNT STATUS</label>
                  <span
                    className={`student-status-badge ${
                      selectedStudent.status ? "active" : "inactive"
                    }`}
                  >
                    {selectedStudent.status ? "Enrolled" : "Inactive"}
                  </span>
                </div>
              </div>

              <div className="student-modal-footer">
                <Link
                  to={`/admin/editstudent/${selectedStudent._id}`}
                  className="student-edit-link-btn"
                >
                  <Pencil size={14} /> Edit Student
                </Link>
                <button
                  type="button"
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
            className="student-modal-overlay"
            onClick={() => !deleting && setDeleteTarget(null)}
          >
            <div
              className="student-delete-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="student-delete-icon">!</div>

              <h3 className="adm-serif">Delete Student?</h3>

              <p>
                Are you sure you want to delete{" "}
                <strong>{deleteTarget.name || "this student"}</strong>? This
                will remove the student from the active list.
              </p>

              <div className="student-delete-actions">
                <button
                  type="button"
                  className="student-cancel-delete"
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleting}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="student-confirm-delete"
                  onClick={deleteStudent}
                  disabled={deleting}
                >
                  {deleting ? "Deleting..." : "Yes, Delete"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TOAST */}
        {toast.show && (
          <div className={`student-toast ${toast.type}`} role="alert">
            {toast.message}
          </div>
        )}
      </div>
    </>
  );
}
