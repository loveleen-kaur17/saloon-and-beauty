
import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  GetAllUsers,
  ToggleUserStatus,
  DeleteUser
} from "../../services/AdminService";

export default function ManageStudents() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("All");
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

  // ================= GET ALL STUDENTS =================

  const getStudents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await GetAllUsers();

      if (response.data?.success) {
        const studentData = (response.data.data || [])
          .filter((item) => Number(item.userType) === 3)
          .map((item) => ({
            ...item,
            course: item.course || "N/A",
            enrollmentDate: item.createdAt
              ? new Date(item.createdAt).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric"
                })
              : "N/A",
            status:
              item.status === true || item.status === "true"
          }));

        setStudents(studentData);
      } else {
        setError(response.data?.message || "Students not found");
      }
    } catch (err) {
      console.error("Get Students Error:", err);

      setError(
        err.response?.data?.message ||
        "Failed to load students"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getStudents();
  }, []);

  // ================= COURSES =================

  const courses = [
    ...new Set(
      students
        .map((student) => student.course)
        .filter((course) => course && course !== "N/A")
    )
  ];

  // ================= SEARCH AND FILTER =================

  const filteredStudents = students.filter((student) => {
    const searchText = search.toLowerCase().trim();

    const matchesSearch =
      (student.name || "").toLowerCase().includes(searchText) ||
      (student.email || "").toLowerCase().includes(searchText) ||
      String(student.phone || "").includes(searchText) ||
      (student.course || "").toLowerCase().includes(searchText);

    const matchesCourse =
      selectedCourse === "All" ||
      student.course === selectedCourse;

    return matchesSearch && matchesCourse;
  });

  // ================= TOGGLE STUDENT STATUS =================

  const toggleStatus = async (id) => {
    if (updatingIds.includes(id)) return;

    const student = students.find((item) => item._id === id);

    if (!student) return;

    const previousStatus = student.status;
    const newStatus = !previousStatus;

    setUpdatingIds((previous) => [...previous, id]);

    // Optimistic update
    setStudents((previous) =>
      previous.map((item) =>
        item._id === id
          ? { ...item, status: newStatus }
          : item
      )
    );

    setSelectedStudent((previous) =>
      previous?._id === id
        ? { ...previous, status: newStatus }
        : previous
    );

    try {
      const response = await ToggleUserStatus({ _id: id });

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Status update failed"
        );
      }

      const updatedStudent = response.data.data || {};

      const finalStatus =
        updatedStudent.status === undefined
          ? newStatus
          : updatedStudent.status === true ||
            updatedStudent.status === "true";

      setStudents((previous) =>
        previous.map((item) =>
          item._id === id
            ? {
                ...item,
                ...updatedStudent,
                status: finalStatus
              }
            : item
        )
      );

      setSelectedStudent((previous) =>
        previous?._id === id
          ? {
              ...previous,
              ...updatedStudent,
              status: finalStatus
            }
          : previous
      );

      showToast("Student status updated successfully", "success");

    } catch (err) {
      console.error("Student Status Error:", err);

      // Rollback
      setStudents((previous) =>
        previous.map((item) =>
          item._id === id
            ? { ...item, status: previousStatus }
            : item
        )
      );

      setSelectedStudent((previous) =>
        previous?._id === id
          ? { ...previous, status: previousStatus }
          : previous
      );

      showToast(
        err.response?.data?.message ||
        err.message ||
        "Unable to update student status",
        "error"
      );

    } finally {
      setUpdatingIds((previous) =>
        previous.filter((item) => item !== id)
      );
    }
  };

  // ================= DELETE STUDENT =================

  const deleteStudent = async () => {
    if (!deleteTarget || deleting) return;

    const id = deleteTarget._id;

    try {
      setDeleting(true);

      // Backend API call
      const response = await DeleteUser({
        _id: id
      });

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Unable to delete student"
        );
      }

      // Remove student from frontend list after backend success
      setStudents((previous) =>
        previous.filter((student) => student._id !== id)
      );

      // Close details modal if same student is selected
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
        err.response?.data?.message ||
        err.message ||
        "Unable to delete student",
        "error"
      );

    } finally {
      setDeleting(false);
    }
  };

  // ================= DATE FORMAT =================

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

  // ================= ICONS =================

  const EyeIcon = () => (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );

  const TrashIcon = () => (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="m19 6-1 14H6L5 6" />
      <path d="M10 11v5M14 11v5" />
    </svg>
  );

  // ================= UI =================

  return (
    <>
      <style>{`

        .manage-students,
        .manage-students * {
          box-sizing: border-box;
        }

        .manage-students {
          width: 100%;
          min-height: 100vh;
          padding: 25px;
          background: #faf7f2;
          color: #49372e;
          font-family: Arial, sans-serif;
        }

        .student-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
          margin-bottom: 25px;
        }

        .student-header h2 {
          margin: 0 0 8px;
          font-size: 27px;
          color: #49372e;
        }

        .student-header p {
          margin: 0;
          color: #88766a;
          font-size: 14px;
        }

        .student-add-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 12px 20px;
          border-radius: 7px;
          background: #a77b45;
          color: white;
          text-decoration: none;
          font-size: 14px;
          font-weight: 600;
          transition: 0.3s;
        }

        .student-add-btn:hover {
          background: #79552f;
          color: white;
        }

        .student-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 20px;
          margin-bottom: 25px;
        }

        .student-stat-card {
          padding: 22px;
          background: white;
          border: 1px solid #eee3d5;
          border-radius: 12px;
          box-shadow: 0 3px 12px rgba(73,55,46,0.05);
        }

        .student-stat-card h3 {
          margin: 0 0 8px;
          color: #a77b45;
          font-size: 29px;
        }

        .student-stat-card p {
          margin: 0;
          color: #88766a;
          font-size: 14px;
        }

        .student-filters {
          display: flex;
          gap: 15px;
          margin-bottom: 20px;
        }

        .student-filters input,
        .student-filters select {
          height: 45px;
          padding: 0 14px;
          border: 1px solid #e4d8ca;
          border-radius: 7px;
          outline: none;
          background: white;
          color: #49372e;
          font-size: 14px;
        }

        .student-filters input {
          flex: 1;
          min-width: 0;
        }

        .student-filters select {
          width: 230px;
          cursor: pointer;
        }

        .student-filters input:focus,
        .student-filters select:focus {
          border-color: #a77b45;
          box-shadow: 0 0 0 3px rgba(167,123,69,0.12);
        }

        .student-table-wrapper {
          width: 100%;
          overflow-x: auto;
          background: white;
          border: 1px solid #eee3d5;
          border-radius: 12px;
          box-shadow: 0 3px 12px rgba(73,55,46,0.05);
        }

        .student-table {
          width: 100%;
          min-width: 1000px;
          border-collapse: collapse;
          text-align: left;
        }

        .student-table thead {
          background: #eee3d5;
        }

        .student-table th {
          padding: 16px 14px;
          color: #5a4232;
          font-size: 13px;
          white-space: nowrap;
        }

        .student-table td {
          padding: 15px 14px;
          border-bottom: 1px solid #f0e8df;
          color: #625247;
          font-size: 13px;
          vertical-align: middle;
        }

        .student-table tbody tr:last-child td {
          border-bottom: none;
        }

        .student-table tbody tr:hover {
          background: #fdfaf6;
        }

        .student-name-btn {
          border: none;
          background: transparent;
          color: #79552f;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          padding: 0;
          text-align: left;
          transition: 0.2s;
        }

        .student-name-btn:hover {
          color: #a77b45;
          text-decoration: underline;
        }

        .student-switch {
          position: relative;
          display: inline-block;
          width: 49px;
          height: 27px;
          flex-shrink: 0;
          cursor: pointer;
          user-select: none;
        }

        .student-switch input {
          position: absolute;
          opacity: 0;
          width: 0;
          height: 0;
        }

        .student-slider {
          position: absolute;
          inset: 0;
          background: #C9C1B9;
          border-radius: 30px;
          transition: 0.25s;
        }

        .student-slider::before {
          position: absolute;
          content: "";
          width: 21px;
          height: 21px;
          left: 3px;
          top: 3px;
          background: white;
          border-radius: 50%;
          transition: 0.25s;
          box-shadow: 0 1px 3px rgba(0,0,0,0.15);
        }

        .student-switch input:checked + .student-slider {
          background: #6B4F3A;
        }

        .student-switch input:checked + .student-slider::before {
          transform: translateX(22px);
        }

        .student-switch input:disabled + .student-slider {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .student-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .student-icon-btn {
          width: 43px;
          height: 40px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: none;
          border-radius: 9px;
          cursor: pointer;
          transition: 0.2s;
        }

        .student-view-btn {
          background: #f4e8d9;
          color: #674d38;
        }

        .student-view-btn:hover {
          background: #e9d6c0;
          transform: translateY(-2px);
        }

        .student-delete-btn {
          background: #fde7e7;
          color: #dc2929;
        }

        .student-delete-btn:hover {
          background: #f8d3d3;
          transform: translateY(-2px);
        }

        .student-empty {
          text-align: center !important;
          padding: 35px !important;
          color: #88766a !important;
        }

        .student-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: rgba(55,43,34,0.48);
          backdrop-filter: blur(4px);
        }

        .student-details-modal {
          width: 100%;
          max-width: 565px;
          max-height: 88vh;
          overflow-y: auto;
          padding: 25px;
          background: #fffefa;
          border-radius: 18px;
          box-shadow: 0 15px 45px rgba(0,0,0,0.16);
        }

        .student-modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 20px;
        }

        .student-modal-header h2 {
          margin: 0 0 5px;
          font-size: 21px;
          color: #5b493d;
        }

        .student-modal-header p {
          margin: 0;
          font-size: 12px;
          color: #968779;
        }

        .student-modal-close-icon {
          width: 38px;
          height: 38px;
          flex-shrink: 0;
          border: none;
          border-radius: 50%;
          background: #f3e9dc;
          color: #6a5140;
          font-size: 25px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .student-modal-close-icon:hover {
          background: #e8d7c3;
        }

        .student-profile-card {
          display: flex;
          align-items: center;
          gap: 15px;
          padding: 15px;
          margin-bottom: 14px;
          background: #fdfaf6;
          border: 1px solid #e9dfd3;
          border-radius: 13px;
        }

        .student-profile-card img,
        .student-avatar {
          width: 55px;
          height: 55px;
          flex-shrink: 0;
          border-radius: 50%;
        }

        .student-profile-card img {
          object-fit: cover;
        }

        .student-avatar {
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f0e5d6;
          color: #70533e;
          font-size: 22px;
          font-weight: 700;
        }

        .student-profile-card h3 {
          margin: 0 0 5px;
          font-size: 16px;
          color: #49372e;
        }

        .student-profile-card p {
          margin: 0;
          font-size: 12px;
          color: #968779;
          overflow-wrap: anywhere;
        }

        .student-details-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 11px;
        }

        .student-info-box {
          min-width: 0;
          min-height: 72px;
          padding: 13px;
          background: #fdfaf6;
          border: 1px solid #e9dfd3;
          border-radius: 12px;
        }

        .student-info-box.full {
          grid-column: 1 / -1;
        }

        .student-info-box label {
          display: block;
          margin-bottom: 8px;
          color: #a39483;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1px;
        }

        .student-info-box h4 {
          margin: 0;
          color: #49372e;
          font-size: 14px;
          font-weight: 600;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .student-status-badge {
          display: inline-block;
          padding: 5px 12px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 700;
        }

        .student-status-badge.active {
          background: #e2f4e8;
          color: #398454;
        }

        .student-status-badge.inactive {
          background: #fbe6e3;
          color: #bd5148;
        }

        .student-modal-footer {
          display: flex;
          justify-content: flex-end;
          margin-top: 18px;
        }

        .student-modal-footer button {
          min-width: 90px;
          padding: 10px 20px;
          border: none;
          border-radius: 8px;
          background: #6a4d3a;
          color: white;
          font-size: 13px;
          cursor: pointer;
          transition: 0.2s;
        }

        .student-modal-footer button:hover {
          background: #49372e;
        }

        .student-delete-modal {
          width: 100%;
          max-width: 390px;
          padding: 25px;
          background: #fffdf9;
          border: 1px solid #eee3d5;
          border-radius: 14px;
          text-align: center;
          box-shadow: 0 10px 35px rgba(0,0,0,0.18);
        }

        .student-delete-icon {
          width: 52px;
          height: 52px;
          margin: 0 auto 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: #fde7e7;
          color: #dc2626;
          font-size: 25px;
          font-weight: 700;
        }

        .student-delete-modal h3 {
          margin: 0 0 9px;
          color: #49372e;
          font-size: 20px;
        }

        .student-delete-modal p {
          margin: 0;
          color: #88766a;
          font-size: 14px;
          line-height: 1.6;
        }

        .student-delete-actions {
          display: flex;
          justify-content: center;
          gap: 12px;
          margin-top: 22px;
        }

        .student-delete-actions button {
          min-width: 105px;
          padding: 10px 16px;
          border: none;
          border-radius: 7px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
        }

        .student-cancel-delete {
          background: #eee3d5;
          color: #5a4232;
        }

        .student-confirm-delete {
          background: #dc2626;
          color: white;
        }

        .student-confirm-delete:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .student-toast {
          position: fixed;
          top: 24px;
          right: 24px;
          z-index: 2000;
          min-width: 260px;
          max-width: calc(100vw - 40px);
          padding: 14px 18px;
          border-radius: 9px;
          color: white;
          font-size: 14px;
          font-weight: 600;
          box-shadow: 0 8px 25px rgba(0,0,0,0.16);
          animation: studentToastIn 0.25s ease;
        }

        .student-toast.success {
          background: #557b55;
        }

        .student-toast.error {
          background: #bd4545;
        }

        @keyframes studentToastIn {
          from {
            opacity: 0;
            transform: translateY(-8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 768px) {
          .manage-students {
            padding: 18px;
          }

          .student-header h2 {
            font-size: 23px;
          }

          .student-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
          }

          .student-stat-card {
            padding: 17px;
          }

          .student-filters {
            flex-direction: column;
          }

          .student-filters select {
            width: 100%;
          }
        }

        @media (max-width: 550px) {
          .student-details-modal {
            padding: 18px;
          }

          .student-details-grid {
            grid-template-columns: 1fr;
          }

          .student-info-box.full {
            grid-column: auto;
          }
        }

        @media (max-width: 480px) {
          .manage-students {
            padding: 12px;
          }

          .student-header h2 {
            font-size: 21px;
          }

          .student-add-btn {
            padding: 10px 13px;
            font-size: 12px;
          }

          .student-stats {
            grid-template-columns: 1fr;
          }

          .student-stat-card h3 {
            font-size: 24px;
          }

          .student-toast {
            top: 12px;
            right: 12px;
          }
        }

      `}</style>

      <div className="manage-students">

        {/* HEADER */}

        <div className="student-header">
          <div>
            <h2>Manage Students</h2>
            <p>
              Manage your beauty academy students and enrollments.
            </p>
          </div>

          <Link
            to="/admin/addstudent"
            className="student-add-btn"
          >
            + Add Student
          </Link>
        </div>

        {/* STATS */}

        <div className="student-stats">
          <div className="student-stat-card">
            <h3>{students.length}</h3>
            <p>Total Students</p>
          </div>

          <div className="student-stat-card">
            <h3>
              {students.filter((item) => item.status).length}
            </h3>
            <p>Accepted Students</p>
          </div>

          <div className="student-stat-card">
            <h3>
              {students.filter((item) => !item.status).length}
            </h3>
            <p>Rejected Students</p>
          </div>
        </div>

        {/* SEARCH AND FILTER */}

        <div className="student-filters">
          <input
            type="text"
            placeholder="Search name, email, phone or course..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
          >
            <option value="All">All Courses</option>

            {courses.map((course) => (
              <option key={course} value={course}>
                {course}
              </option>
            ))}
          </select>
        </div>

        {/* STUDENTS TABLE */}

        <div className="student-table-wrapper">
          <table className="student-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Student Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Course</th>
                <th>Joined Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="student-empty">
                    Loading students...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="8" className="student-empty">
                    {error}
                  </td>
                </tr>
              ) : filteredStudents.length > 0 ? (
                filteredStudents.map((student, index) => (
                  <tr key={student._id}>
                    <td>{index + 1}</td>

                    <td>
                      <button
                        type="button"
                        className="student-name-btn"
                        onClick={() => setSelectedStudent(student)}
                      >
                        {student.name || "N/A"}
                      </button>
                    </td>

                    <td>{student.email || "N/A"}</td>
                    <td>{student.phone || "N/A"}</td>
                    <td>{student.course}</td>
                    <td>{student.enrollmentDate}</td>

                    <td>
                      <label className="student-switch">
                        <input
                          type="checkbox"
                          checked={student.status}
                          disabled={updatingIds.includes(student._id)}
                          onChange={() => toggleStatus(student._id)}
                        />
                        <span className="student-slider"></span>
                      </label>
                    </td>

                    <td>
                      <div className="student-actions">

                        <button
                          type="button"
                          className="student-icon-btn student-view-btn"
                          title="View Student"
                          aria-label="View Student"
                          onClick={() => setSelectedStudent(student)}
                        >
                          <EyeIcon />
                        </button>

                        <button
                          type="button"
                          className="student-icon-btn student-delete-btn"
                          title="Delete Student"
                          aria-label="Delete Student"
                          onClick={() => setDeleteTarget(student)}
                        >
                          <TrashIcon />
                        </button>

                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="student-empty">
                    No students found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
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
                  <h2>Student Details</h2>
                  <p>
                    Beauty & Glow | Student Information
                  </p>
                </div>

                <button
                  type="button"
                  className="student-modal-close-icon"
                  onClick={() => setSelectedStudent(null)}
                >
                  ×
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
                    {(selectedStudent.name || "S")
                      .charAt(0)
                      .toUpperCase()}
                  </div>
                )}

                <div>
                  <h3>
                    {selectedStudent.name || "N/A"}
                  </h3>
                  <p>
                    {selectedStudent.email || "N/A"}
                  </p>
                </div>
              </div>

              <div className="student-details-grid">

                <div className="student-info-box">
                  <label>STUDENT NAME</label>
                  <h4>
                    {selectedStudent.name || "N/A"}
                  </h4>
                </div>

                <div className="student-info-box">
                  <label>PHONE NUMBER</label>
                  <h4>
                    {selectedStudent.phone || "N/A"}
                  </h4>
                </div>

                <div className="student-info-box full">
                  <label>EMAIL ADDRESS</label>
                  <h4>
                    {selectedStudent.email || "N/A"}
                  </h4>
                </div>

                <div className="student-info-box">
                  <label>COURSE NAME</label>
                  <h4>
                    {selectedStudent.course || "N/A"}
                  </h4>
                </div>

                <div className="student-info-box">
                  <label>GENDER</label>
                  <h4>
                    {selectedStudent.gender || "N/A"}
                  </h4>
                </div>

                <div className="student-info-box">
                  <label>JOINED DATE</label>
                  <h4>
                    {formatDate(selectedStudent.createdAt)}
                  </h4>
                </div>

                <div className="student-info-box">
                  <label>ACCOUNT STATUS</label>
                  <span
                    className={`student-status-badge ${
                      selectedStudent.status ? "active" : "inactive"
                    }`}
                  >
                    {selectedStudent.status ? "Active" : "Inactive"}
                  </span>
                </div>

              </div>

              <div className="student-modal-footer">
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
              <div className="student-delete-icon">
                !
              </div>

              <h3>Delete Student?</h3>

              <p>
                Are you sure you want to delete{" "}
                <strong>
                  {deleteTarget.name || "this student"}
                </strong>
                ? This will remove the student from the active list.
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
          <div
            className={`student-toast ${toast.type}`}
            role="alert"
          >
            {toast.message}
          </div>
        )}

      </div>
    </>
  );
}
