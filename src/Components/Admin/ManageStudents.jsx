
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  GetAllUsers,
  ToggleUserStatus
} from "../../services/AdminService";

export default function ManageStudents() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("All");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingIds, setUpdatingIds] = useState([]);

  // GET ALL STUDENTS
  const getStudents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await GetAllUsers();

      if (response.data.success) {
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
        setError(response.data.message || "Students not found");
      }
    } catch (err) {
      console.error("Get Students Error:", err);
      setError(
        err.response?.data?.message || "Failed to load students"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getStudents();
  }, []);

  // COURSES
  const courses = [
    ...new Set(students.map((student) => student.course))
  ];

  // SEARCH AND FILTER
  const filteredStudents = students.filter((student) => {
    const searchText = search.toLowerCase().trim();

    const matchesSearch =
      (student.name || "").toLowerCase().includes(searchText) ||
      (student.email || "").toLowerCase().includes(searchText) ||
      String(student.phone || "").includes(search) ||
      (student.course || "").toLowerCase().includes(searchText);

    const matchesCourse =
      selectedCourse === "All" ||
      student.course === selectedCourse;

    return matchesSearch && matchesCourse;
  });

  // TOGGLE STUDENT STATUS - BACKEND
  const toggleStatus = async (id) => {
    if (updatingIds.includes(id)) return;

    const student = students.find((item) => item._id === id);

    if (!student) return;

    const previousStatus = student.status;
    const newStatus = !previousStatus;

    setUpdatingIds((previous) => [...previous, id]);

    // Optimistic UI update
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

      if (!response.data.success) {
        throw new Error(
          response.data.message || "Status update failed"
        );
      }

      // Use actual backend status if returned
      const updatedStudent = response.data.data || {};

      const finalStatus =
        updatedStudent.status === undefined
          ? newStatus
          : updatedStudent.status === true ||
            updatedStudent.status === "true";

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

      // No success toast

    } catch (err) {
      console.error("Student Status Error:", err);

      // Restore previous status if API fails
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

      alert(
        err.response?.data?.message ||
        err.message ||
        "Unable to update student status"
      );

    } finally {
      setUpdatingIds((previous) =>
        previous.filter((item) => item !== id)
      );
    }
  };

  // DELETE STUDENT (FRONTEND ONLY)
  const deleteStudent = (id) => {
    if (window.confirm("Are you sure you want to delete this student?")) {
      setStudents((previous) =>
        previous.filter((student) => student._id !== id)
      );

      if (selectedStudent?._id === id) {
        setSelectedStudent(null);
      }
    }
  };

  return (
    <>
      <style>{`
        .manage-students {
          width: 100%;
          min-height: 100vh;
          padding: 25px;
          box-sizing: border-box;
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
          box-shadow: 0 3px 12px rgba(73, 55, 46, 0.05);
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
          box-sizing: border-box;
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
          box-shadow: 0 0 0 3px rgba(167, 123, 69, 0.12);
        }

        .student-table-wrapper {
          width: 100%;
          overflow-x: auto;
          background: white;
          border: 1px solid #eee3d5;
          border-radius: 12px;
          box-shadow: 0 3px 12px rgba(73, 55, 46, 0.05);
        }

        .student-table {
          width: 100%;
          min-width: 1000px;
          border-collapse: collapse;
          text-align: left;
        }

        .student-table thead {
          background: #fbf9f6;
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

        .student-name {
          color: #49372e;
          font-weight: 600;
        }

        /* TOGGLE SWITCH */
        .student-switch {
          position: relative;
          display: inline-block;
          width: 49px;
          height: 27px;
          flex-shrink: 0;
          cursor: pointer;
          user-select: none;
          -webkit-tap-highlight-color: transparent;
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
          cursor: pointer;
          background: #C9C1B9;
          border-radius: 30px;
          transition: background-color 0.25s ease;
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
          transition: transform 0.25s ease;
          box-shadow: 0 1px 3px rgba(0,0,0,0.15);
        }

        .student-switch input:checked + .student-slider {
          background: #6B4F3A;
        }

        .student-switch input:checked + .student-slider::before {
          transform: translateX(22px);
        }

        .student-switch input:disabled + .student-slider {
          cursor: not-allowed;
          opacity: 0.65;
        }

        /* ACTION ICON BUTTONS */
        .student-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .student-icon-btn {
          width: 54px;
          height: 45px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: none;
          border-radius: 11px;
          cursor: pointer;
          transition: 0.2s;
        }

        .student-view-btn {
          background: #f4e8d9;
          color: #674d38;
        }

        .student-view-btn:hover {
          background: #e9d6c0;
        }

        .student-delete-btn {
          background: #fde7e7;
          color: #ef2929;
        }

        .student-delete-btn:hover {
          background: #f8d3d3;
        }

        .student-icon-btn svg {
          width: 21px;
          height: 21px;
          stroke: currentColor;
          fill: none;
          stroke-width: 2;
          stroke-linecap: round;
          stroke-linejoin: round;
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
          background: rgba(40, 29, 22, 0.55);
        }

        .student-modal {
          width: 100%;
          max-width: 450px;
          padding: 25px;
          box-sizing: border-box;
          background: #fffdf9;
          border: 1px solid #eee3d5;
          border-radius: 14px;
          box-shadow: 0 10px 35px rgba(0, 0, 0, 0.15);
        }

        .student-modal h3 {
          margin: 0 0 20px;
          font-size: 22px;
          color: #49372e;
        }

        .student-detail {
          margin: 12px 0;
          font-size: 14px;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .student-detail strong {
          color: #79552f;
        }

        .student-modal-close {
          width: 100%;
          margin-top: 15px;
          padding: 11px;
          border: none;
          border-radius: 7px;
          background: #a77b45;
          color: white;
          cursor: pointer;
          font-weight: 600;
        }

        .student-modal-close:hover {
          background: #79552f;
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

          <Link to="/admin/addstudent" className="student-add-btn">
            + Add Student
          </Link>
        </div>

        {/* STATISTICS */}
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
            placeholder="Search name, email or phone..."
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

                    <td className="student-name">
                      {student.name || "N/A"}
                    </td>

                    <td>{student.email || "N/A"}</td>
                    <td>{student.phone || "N/A"}</td>
                    <td>{student.course}</td>
                    <td>{student.enrollmentDate}</td>

                    {/* STATUS TOGGLE */}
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

                    {/* ACTIONS */}
                    <td>
                      <div className="student-actions">

                        <button
                          type="button"
                          className="student-icon-btn student-view-btn"
                          title="View Student"
                          aria-label="View Student"
                          onClick={() => setSelectedStudent(student)}
                        >
                          <svg viewBox="0 0 24 24">
                            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        </button>

                        <button
                          type="button"
                          className="student-icon-btn student-delete-btn"
                          title="Delete Student"
                          aria-label="Delete Student"
                          onClick={() => deleteStudent(student._id)}
                        >
                          <svg viewBox="0 0 24 24">
                            <path d="M3 6h18" />
                            <path d="M8 6V4h8v2" />
                            <path d="m19 6-1 14H6L5 6" />
                            <path d="M10 11v5" />
                            <path d="M14 11v5" />
                          </svg>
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
              className="student-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <h3>Student Details</h3>

              <p className="student-detail">
                <strong>Name:</strong> {selectedStudent.name || "N/A"}
              </p>

              <p className="student-detail">
                <strong>Email:</strong> {selectedStudent.email || "N/A"}
              </p>

              <p className="student-detail">
                <strong>Phone:</strong> {selectedStudent.phone || "N/A"}
              </p>

              <p className="student-detail">
                <strong>Course:</strong> {selectedStudent.course}
              </p>

              <p className="student-detail">
                <strong>Joined Date:</strong>{" "}
                {selectedStudent.enrollmentDate}
              </p>

              <p className="student-detail">
                <strong>Status:</strong>{" "}
                {selectedStudent.status ? "Accepted" : "Rejected"}
              </p>

              <button
                type="button"
                className="student-modal-close"
                onClick={() => setSelectedStudent(null)}
              >
                Close
              </button>
            </div>
          </div>
        )}

      </div>
    </>
  );
}
