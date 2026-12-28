
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  GraduationCap,
  CheckCircle2,
  LayoutGrid,
  Search,
  Eye,
  Pencil,
  Trash2,
  Plus,
  Sparkles
} from "lucide-react";
import {
  AllCourse,
  SoftDeletecourse,
  ToggleCourseStatus
} from "../../services/AdminService";
import Pagination from "../Common/Pagination";

export default function ManageCourses() {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);

  // DELETE MODAL
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // CENTER TOAST
  const [centerToast, setCenterToast] = useState({
    show: false,
    type: "",
    message: ""
  });

  // ================= CENTER TOAST =================

  const showCenterToast = (type, message) => {
    setCenterToast({
      show: true,
      type,
      message
    });
  };

  useEffect(() => {
    if (!centerToast.show) return;

    const timer = setTimeout(() => {
      setCenterToast({
        show: false,
        type: "",
        message: ""
      });
    }, 2800);

    return () => clearTimeout(timer);
  }, [centerToast]);

  // ================= FETCH COURSES =================

  const fetchCourses = async () => {
    try {
      setLoading(true);

      const res = await AllCourse({});

      if (res.data.success) {
        // Deleted courses will not appear
        const activeList = (res.data.data || []).filter(
          (item) => item.isDelete !== true
        );

        setCourses(activeList);
      } else {
        showCenterToast(
          "error",
          res.data.message || "Unable to fetch courses"
        );
      }
    } catch (error) {
      console.log("Fetch Course Error:", error);

      showCenterToast(
        "error",
        error.response?.data?.message || "Failed to load courses"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  // ================= CATEGORIES =================

  const categories = [
    ...new Set(
      courses.map((item) => item.category).filter(Boolean)
    )
  ];

  // ================= STATUS CHECK =================

  const isActive = (status) => {
    return (
      status === true ||
      status === "true" ||
      status === "Active"
    );
  };

  // ================= TRAINER NAME =================

  const getTrainerName = (trainer) => {
    if (!trainer) return "N/A";

    if (typeof trainer === "object") {
      return trainer.name || trainer.email || "N/A";
    }

    return "N/A";
  };

  // ================= STATISTICS =================

  const activeCourses = courses.filter((item) =>
    isActive(item.status)
  ).length;

  // ================= SEARCH AND FILTER =================

  const filteredCourses = courses.filter((item) => {
    const searchText = search.toLowerCase().trim();

    const matchesSearch =
      (item.courseName || "").toLowerCase().includes(searchText) ||
      (item.category || "").toLowerCase().includes(searchText);

    const matchesCategory =
      selectedCategory === "All" ||
      item.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // ================= TOGGLE STATUS =================

  const toggleStatus = async (course) => {
    if (updatingId === course._id) return;

    const oldStatus = isActive(course.status);
    const newStatus = !oldStatus;

    setUpdatingId(course._id);

    // Optimistic UI update
    setCourses((previousCourses) =>
      previousCourses.map((item) =>
        item._id === course._id
          ? { ...item, status: newStatus }
          : item
      )
    );

    setSelectedCourse((prev) =>
      prev?._id === course._id
        ? { ...prev, status: newStatus }
        : prev
    );

    try {
      const res = await ToggleCourseStatus({
        _id: course._id
      });

      if (!res.data.success) {
        throw new Error(
          res.data.message || "Unable to update course status"
        );
      }

      // Use backend status if returned
      if (res.data.data?.status !== undefined) {
        const updatedStatus = res.data.data.status;

        setCourses((previousCourses) =>
          previousCourses.map((item) =>
            item._id === course._id
              ? { ...item, status: updatedStatus }
              : item
          )
        );

        setSelectedCourse((prev) =>
          prev?._id === course._id
            ? { ...prev, status: updatedStatus }
            : prev
        );
      }

      showCenterToast(
        "success",
        "Course status updated successfully!"
      );

    } catch (error) {
      console.log("Course Status Error:", error);

      // Restore previous status
      setCourses((previousCourses) =>
        previousCourses.map((item) =>
          item._id === course._id
            ? { ...item, status: oldStatus }
            : item
        )
      );

      setSelectedCourse((prev) =>
        prev?._id === course._id
          ? { ...prev, status: oldStatus }
          : prev
      );

      showCenterToast(
        "error",
        error.response?.data?.message ||
        error.message ||
        "Course status update failed"
      );

    } finally {
      setUpdatingId(null);
    }
  };

  // ================= OPEN DELETE MODAL =================

  const openDeleteModal = (course) => {
    setDeleteItem(course);
  };

  // ================= DELETE COURSE =================

  const deleteCourse = async () => {
    if (!deleteItem || deleting) return;

    try {
      setDeleting(true);

      const deletedId = deleteItem._id;

      const res = await SoftDeletecourse({
        _id: deletedId
      });

      if (!res.data.success) {
        throw new Error(
          res.data.message || "Unable to delete course"
        );
      }

      // Remove course from frontend only after backend success
      setCourses((previousCourses) =>
        previousCourses.filter(
          (course) => course._id !== deletedId
        )
      );

      // Close details modal if same course selected
      setSelectedCourse((prev) =>
        prev?._id === deletedId ? null : prev
      );

      // Close confirmation modal
      setDeleteItem(null);

      showCenterToast(
        "success",
        "Course deleted successfully!"
      );

    } catch (error) {
      console.log("Course Delete Error:", error);

      setDeleteItem(null);

      showCenterToast(
        "error",
        error.response?.data?.message ||
        error.message ||
        "Course deletion failed"
      );

    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <style>{`

        .manage-courses {
          width: 100%;
          min-height: 100vh;
          padding: 25px;
          box-sizing: border-box;
          background: #faf7f2;
          color: #49372e;
          font-family: Arial, sans-serif;
        }

        /* HEADER */

        .course-page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
          margin-bottom: 25px;
        }

        .course-page-header h2 {
          margin: 0 0 8px;
          font-size: 27px;
          color: #49372e;
        }

        .course-page-header p {
          margin: 0;
          color: #88766a;
          font-size: 14px;
        }

        .course-add-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 12px 20px;
          background: #a77b45;
          color: white;
          text-decoration: none;
          border-radius: 7px;
          font-size: 14px;
          font-weight: 600;
          transition: 0.3s;
        }

        .course-add-btn:hover {
          background: #79552f;
          color: white;
        }

        /* STATISTICS */

        .course-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 20px;
          margin-bottom: 25px;
        }

        .course-stat-card {
          padding: 22px;
          background: white;
          border: 1px solid #eee3d5;
          border-radius: 12px;
          box-shadow: 0 3px 12px rgba(73, 55, 46, 0.05);
        }

        .course-stat-card h3 {
          margin: 0 0 8px;
          color: #a77b45;
          font-size: 29px;
        }

        .course-stat-card p {
          margin: 0;
          color: #88766a;
          font-size: 14px;
        }

        /* SEARCH */

        .course-filter-bar {
          display: flex;
          gap: 15px;
          margin-bottom: 20px;
        }

        .course-filter-bar > input,
        .course-filter-bar select {
          height: 45px;
          padding: 0 14px;
          background: white;
          border: 1px solid #e4d8ca;
          border-radius: 7px;
          outline: none;
          color: #49372e;
          font-size: 14px;
          box-sizing: border-box;
        }

        .course-filter-bar > input {
          flex: 1;
          min-width: 0;
        }

        .course-filter-bar select {
          width: 210px;
          cursor: pointer;
        }

        .course-filter-bar > input:focus,
        .course-filter-bar select:focus {
          border-color: #a77b45;
          box-shadow: 0 0 0 3px rgba(167, 123, 69, 0.12);
        }

        /* TABLE */

        .course-table-wrapper {
          width: 100%;
          overflow-x: auto;
          background: white;
          border: 1px solid #eee3d5;
          border-radius: 12px;
          box-shadow: 0 3px 12px rgba(73, 55, 46, 0.05);
        }

        .course-table {
          width: 100%;
          min-width: 850px;
          border-collapse: collapse;
          text-align: left;
        }

        .course-table thead {
          background: #eee3d5;
        }

        .course-table th {
          padding: 16px 15px;
          color: #5a4232;
          font-size: 13px;
          font-weight: 700;
          white-space: nowrap;
        }

        .course-table td {
          padding: 16px 15px;
          border-bottom: 1px solid #f0e8df;
          color: #625247;
          font-size: 13px;
          vertical-align: middle;
        }

        .course-table tbody tr:last-child td {
          border-bottom: none;
        }

        .course-table tbody tr:hover {
          background: #fdfaf6;
        }

        /* COURSE NAME */

        .course-name-btn {
          padding: 0;
          border: none;
          background: transparent;
          color: #625247;
          font: inherit;
          font-weight: 600;
          text-align: left;
          cursor: pointer;
          transition: 0.2s;
        }

        .course-name-btn:hover {
          color: #a77b45;
          text-decoration: underline;
        }

        /* TOGGLE */

        .course-toggle-wrapper {
          display: flex;
          align-items: center;
        }

        .course-toggle {
          position: relative;
          display: inline-block;
          width: 44px;
          height: 24px;
          padding: 0;
          border: none;
          border-radius: 30px;
          cursor: pointer;
          background: #c9c1b9;
          transition: background 0.25s ease;
          outline: none !important;
          box-shadow: none !important;
          appearance: none;
          -webkit-appearance: none;
        }

        .course-toggle::before {
          content: "";
          position: absolute;
          width: 18px;
          height: 18px;
          left: 3px;
          top: 3px;
          border-radius: 50%;
          background: #ffffff;
          transition: transform 0.25s ease;
        }

        .course-toggle.is-active {
          background: #6B4F3A;
        }

        .course-toggle.is-active::before {
          transform: translateX(20px);
        }

        .course-toggle:focus,
        .course-toggle:focus-visible,
        .course-toggle:active {
          outline: none !important;
          box-shadow: none !important;
        }

        .course-toggle:disabled {
          cursor: not-allowed;
          opacity: 0.7;
        }

        /* ACTION ICONS */

        .course-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .course-action-btn {
          width: 54px;
          height: 44px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          text-decoration: none;
          transition: all 0.2s ease;
          box-sizing: border-box;
        }

        .course-edit-btn {
          background: #f5e8d8;
          color: #654735;
        }

        .course-edit-btn:hover {
          background: #ead5bc;
          color: #654735;
          transform: translateY(-2px);
        }

        .course-delete-btn {
          background: #fde7e7;
          color: #dc2626;
        }

        .course-delete-btn:hover {
          background: #fbcaca;
          color: #dc2626;
          transform: translateY(-2px);
        }

        .course-action-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .course-no-data {
          text-align: center !important;
          padding: 35px !important;
          color: #88766a !important;
        }

        /* DETAILS MODAL */

        .course-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 9998;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 15px;
          background: rgba(45, 32, 24, 0.55);
          backdrop-filter: blur(4px);
        }

        .course-details-modal {
          width: 100%;
          max-width: 500px;
          max-height: 85vh;
          overflow-y: auto;
          padding: 20px;
          box-sizing: border-box;
          background: #fffdf9;
          border-radius: 15px;
          border: 1px solid #eadccc;
          box-shadow: 0 12px 35px rgba(40, 25, 15, 0.2);
          animation: courseModalAppear 0.25s ease;
        }

        @keyframes courseModalAppear {
          from {
            opacity: 0;
            transform: scale(0.96);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .course-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 15px;
        }

        .course-modal-heading {
          font-size: 19px;
          color: #634936;
          font-weight: 700;
          margin: 0;
        }

        .course-modal-subtitle {
          font-size: 11px;
          color: #9b8776;
          margin: 4px 0 0;
        }

        .course-modal-close {
          width: 32px;
          height: 32px;
          border: none;
          border-radius: 50%;
          background: #f4e9dc;
          color: #634936;
          font-size: 21px;
          cursor: pointer;
        }

        .course-modal-close:hover {
          background: #6b4f3a;
          color: white;
        }

        .course-modal-image {
          width: 100%;
          height: 150px;
          object-fit: cover;
          border-radius: 11px;
          margin-bottom: 15px;
          display: block;
        }

        .course-modal-details {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }

        .course-modal-detail {
          min-width: 0;
          padding: 12px;
          background: #fffaf4;
          border: 1px solid #eee2d4;
          border-radius: 10px;
        }

        .course-modal-detail.full-width {
          grid-column: 1 / -1;
        }

        .course-modal-label {
          display: block;
          color: #a28b76;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.7px;
          margin-bottom: 6px;
          text-transform: uppercase;
        }

        .course-modal-value {
          display: block;
          color: #49372e;
          font-size: 14px;
          font-weight: 600;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .course-fee-value {
          color: #a77b45;
          font-size: 17px;
          font-weight: 700;
        }

        .course-modal-status {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 11px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 700;
        }

        .course-modal-status.active {
          color: #28743a;
          background: #e6f5e9;
        }

        .course-modal-status.inactive {
          color: #c03939;
          background: #fdeaea;
        }

        .course-status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: currentColor;
        }

        .course-modal-footer {
          display: flex;
          justify-content: flex-end;
          margin-top: 15px;
        }

        .course-modal-done {
          padding: 9px 23px;
          border: none;
          border-radius: 7px;
          background: #6b4f3a;
          color: white;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }

        .course-modal-done:hover {
          background: #a77b45;
        }

        /* DELETE CONFIRMATION MODAL */

        .course-delete-backdrop {
          position: fixed;
          inset: 0;
          z-index: 10000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 15px;
          background: rgba(35, 25, 19, 0.55);
          backdrop-filter: blur(5px);
        }

        .course-delete-modal {
          width: 100%;
          max-width: 370px;
          padding: 28px 25px;
          background: #fffdf9;
          border: 1px solid #eee0d0;
          border-radius: 16px;
          text-align: center;
          box-shadow: 0 15px 45px rgba(40, 25, 15, 0.2);
          animation: courseModalAppear 0.22s ease;
        }

        .course-delete-icon {
          width: 58px;
          height: 58px;
          margin: 0 auto 15px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: #fdeaea;
          color: #d64545;
        }

        .course-delete-icon svg {
          width: 27px;
          height: 27px;
        }

        .course-delete-modal h3 {
          margin: 0 0 9px;
          color: #49372e;
          font-size: 20px;
        }

        .course-delete-modal p {
          margin: 0;
          color: #88766a;
          font-size: 13px;
          line-height: 1.6;
        }

        .course-delete-name {
          display: block;
          margin-top: 7px;
          color: #6b4f3a;
          font-weight: 700;
        }

        .course-delete-actions {
          display: flex;
          justify-content: center;
          gap: 12px;
          margin-top: 23px;
        }

        .course-cancel-btn,
        .course-confirm-delete-btn {
          min-width: 105px;
          padding: 10px 15px;
          border: none;
          border-radius: 7px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: 0.2s;
        }

        .course-cancel-btn {
          background: #f0e8df;
          color: #654735;
        }

        .course-cancel-btn:hover {
          background: #e5d6c6;
        }

        .course-confirm-delete-btn {
          background: #d64545;
          color: white;
        }

        .course-confirm-delete-btn:hover {
          background: #b92f2f;
        }

        .course-cancel-btn:disabled,
        .course-confirm-delete-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        /* CENTER TOAST */

        .course-center-toast {
          position: fixed;
          top: 50%;
          left: 50%;
          z-index: 11000;
          min-width: 270px;
          max-width: calc(100% - 35px);
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 15px 20px;
          border-radius: 12px;
          background: #ffffff;
          box-shadow: 0 10px 35px rgba(0, 0, 0, 0.17);
          transform: translate(-50%, -50%);
          animation: courseToastAppear 0.3s ease;
        }

        @keyframes courseToastAppear {
          from {
            opacity: 0;
            transform: translate(-50%, -42%);
          }
          to {
            opacity: 1;
            transform: translate(-50%, -50%);
          }
        }

        .course-center-toast.success {
          border-left: 5px solid #2f9e59;
        }

        .course-center-toast.error {
          border-left: 5px solid #dc4545;
        }

        .course-toast-icon {
          width: 31px;
          height: 31px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border-radius: 50%;
          font-size: 18px;
          font-weight: 700;
        }

        .course-center-toast.success .course-toast-icon {
          background: #e6f5e9;
          color: #2f9e59;
        }

        .course-center-toast.error .course-toast-icon {
          background: #fdeaea;
          color: #dc4545;
        }

        .course-toast-message {
          color: #49372e;
          font-size: 13px;
          font-weight: 600;
          line-height: 1.5;
        }

        /* RESPONSIVE */

        @media (max-width: 768px) {
          .manage-courses {
            padding: 18px;
          }

          .course-page-header h2 {
            font-size: 23px;
          }

          .course-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
          }

          .course-stat-card {
            padding: 17px;
          }

          .course-filter-bar {
            flex-direction: column;
          }

          .course-filter-bar select {
            width: 100%;
          }
        }

        @media (max-width: 480px) {
          .manage-courses {
            padding: 12px;
          }

          .course-page-header h2 {
            font-size: 21px;
          }

          .course-add-btn {
            padding: 10px 13px;
            font-size: 12px;
          }

          .course-stats {
            grid-template-columns: 1fr;
          }

          .course-stat-card h3 {
            font-size: 24px;
          }

          .course-details-modal {
            padding: 15px;
          }

          .course-modal-image {
            height: 125px;
          }

          .course-modal-details {
            gap: 8px;
          }

          .course-modal-detail {
            padding: 10px;
          }

          .course-modal-value {
            font-size: 13px;
          }

          .course-delete-modal {
            padding: 23px 17px;
          }
        }

      `}</style>

      <div className="manage-courses">

        {/* PAGE HEADER */}

        <div className="course-page-header">
          <div>
            <p>Manage your beauty academy courses here.</p>
            <h2>Courses</h2>
          </div>

          <Link to="/admin/addcourse" className="course-add-btn">
            <Plus size={16} />
            <span>Add Course</span>
          </Link>
        </div>

        {/* STATISTICS */}

        <div className="course-stats">

          <div className="course-stat-card elora-stat-row">
            <div className="elora-stat-icon gold">
              <GraduationCap size={22} />
            </div>
            <div>
              <h3>{courses.length}</h3>
              <p>Total Courses</p>
            </div>
          </div>

          <div className="course-stat-card elora-stat-row">
            <div className="elora-stat-icon green">
              <CheckCircle2 size={22} />
            </div>
            <div>
              <h3>{activeCourses}</h3>
              <p>Active Courses</p>
            </div>
          </div>

          <div className="course-stat-card elora-stat-row">
            <div className="elora-stat-icon blush">
              <LayoutGrid size={22} />
            </div>
            <div>
              <h3>{courses.length - activeCourses}</h3>
              <p>Inactive Courses</p>
            </div>
          </div>

        </div>

        {/* SEARCH AND FILTER */}

        <div className="course-filter-bar">
          <div className="service-search-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search course or category..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="All">All Categories</option>

            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}

          </select>

        </div>

        {/* COURSES TABLE */}

        <div className="course-table-wrapper">

          <table className="course-table">

            <thead>
              <tr>
                <th>#</th>
                <th>Course Name</th>
                <th>Category</th>
                <th>Duration</th>
                <th>Price (₹)</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (

                <tr>
                  <td colSpan="7" className="course-no-data">
                    Loading courses...
                  </td>
                </tr>

              ) : filteredCourses.length > 0 ? (

                filteredCourses
                  .slice((currentPage - 1) * pageSize, currentPage * pageSize)
                  .map((course, index) => {
                  const active = isActive(course.status);
                  const rowNum = (currentPage - 1) * pageSize + index + 1;

                  return (
                    <tr key={course._id}>

                      <td>{rowNum}</td>

                      <td>
                        <button
                          type="button"
                          className="course-name-btn"
                          onClick={() => setSelectedCourse(course)}
                        >
                          {course.courseName || "Unnamed Course"}
                        </button>
                      </td>

                      <td>
                        <span className={`elora-cat-pill tone-${index % 4}`}>
                          <Sparkles size={12} />
                          {course.category || "N/A"}
                        </span>
                      </td>

                      <td>{course.duration || "N/A"}</td>

                      <td>
                        ₹{Number(course.fee || 0).toLocaleString("en-IN")}
                      </td>

                      <td>
                        <div className="elora-status-group">
                          <div className="course-toggle-wrapper">
                            <button
                              type="button"
                              className={`course-toggle ${
                                active ? "is-active" : ""
                              }`}
                              role="switch"
                              aria-checked={active}
                              aria-label={`Change ${course.courseName} status`}
                              disabled={updatingId === course._id}
                              onClick={() => toggleStatus(course)}
                            />
                          </div>
                          <span className={`elora-active-pill ${active ? "is-on" : "is-off"}`}>
                            <span className="elora-active-dot" />
                            {active ? "Active" : "Inactive"}
                          </span>
                        </div>
                      </td>

                      <td>
                        <div className="course-actions">
                          <button
                            type="button"
                            className="course-action-btn course-view-btn"
                            onClick={() => setSelectedCourse(course)}
                            title="View Course Details"
                            aria-label="View Course Details"
                          >
                            <Eye size={15} />
                          </button>

                          <Link
                            to={`/admin/editcourse/${course._id}`}
                            className="course-action-btn course-edit-btn"
                            title="Edit Course"
                            aria-label="Edit Course"
                          >
                            <Pencil size={15} />
                          </Link>

                          <button
                            type="button"
                            className="course-action-btn course-delete-btn"
                            onClick={() => openDeleteModal(course)}
                            title="Delete Course"
                            aria-label="Delete Course"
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
                  <td colSpan="7" className="course-no-data">
                    No courses found.
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

        <Pagination
          totalItems={filteredCourses.length}
          pageSize={pageSize}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
          label="courses"
          alwaysShow
        />

        {/* COURSE DETAILS MODAL */}

        {selectedCourse && (

          <div
            className="course-modal-backdrop"
            onClick={() => setSelectedCourse(null)}
          >

            <div
              className="course-details-modal"
              role="dialog"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
            >

              <div className="course-modal-header">

                <div>
                  <h2 className="course-modal-heading">
                    Course Details
                  </h2>

                  <p className="course-modal-subtitle">
                    Beauty & Glow | Academy Information
                  </p>
                </div>

                <button
                  type="button"
                  className="course-modal-close"
                  onClick={() => setSelectedCourse(null)}
                  aria-label="Close modal"
                >
                  &times;
                </button>

              </div>

              {selectedCourse.image && (

                <img
                  src={selectedCourse.image}
                  alt={selectedCourse.courseName || "Course"}
                  className="course-modal-image"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />

              )}

              <div className="course-modal-details">

                <div className="course-modal-detail">
                  <span className="course-modal-label">
                    Course Name
                  </span>

                  <span className="course-modal-value">
                    {selectedCourse.courseName || "N/A"}
                  </span>
                </div>

                <div className="course-modal-detail">
                  <span className="course-modal-label">
                    Category
                  </span>

                  <span className="course-modal-value">
                    {selectedCourse.category || "N/A"}
                  </span>
                </div>

                <div className="course-modal-detail full-width">
                  <span className="course-modal-label">
                    Description
                  </span>

                  <span className="course-modal-value">
                    {selectedCourse.description || "No description available"}
                  </span>
                </div>

                <div className="course-modal-detail">
                  <span className="course-modal-label">
                    Course Fee
                  </span>

                  <span className="course-modal-value course-fee-value">
                    ₹{Number(selectedCourse.fee || 0).toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="course-modal-detail">
                  <span className="course-modal-label">
                    Duration
                  </span>

                  <span className="course-modal-value">
                    {selectedCourse.duration || "N/A"}
                  </span>
                </div>

                <div className="course-modal-detail full-width">
                  <span className="course-modal-label">
                    Trainer Name
                  </span>

                  <span className="course-modal-value">
                    {selectedCourse.trainerName ||
                      getTrainerName(selectedCourse.trainerId)}
                  </span>
                </div>

                <div className="course-modal-detail">
                  <span className="course-modal-label">
                    Certification
                  </span>

                  <span className="course-modal-value">
                    {selectedCourse.certification === true
                      ? "Available"
                      : selectedCourse.certification === false
                        ? "Not Available"
                        : "N/A"}
                  </span>
                </div>

                <div className="course-modal-detail">
                  <span className="course-modal-label">
                    Status
                  </span>

                  <span
                    className={`course-modal-status ${
                      isActive(selectedCourse.status)
                        ? "active"
                        : "inactive"
                    }`}
                  >
                    <span className="course-status-dot"></span>

                    {isActive(selectedCourse.status)
                      ? "Active"
                      : "Inactive"}
                  </span>
                </div>

              </div>

              <div className="course-modal-footer">

                <button
                  type="button"
                  className="course-modal-done"
                  onClick={() => setSelectedCourse(null)}
                >
                  Close
                </button>

              </div>

            </div>

          </div>

        )}

        {/* DELETE CONFIRMATION MODAL */}

        {deleteItem && (

          <div
            className="course-delete-backdrop"
            onClick={() => {
              if (!deleting) setDeleteItem(null);
            }}
          >

            <div
              className="course-delete-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="course-delete-title"
              onClick={(e) => e.stopPropagation()}
            >

              <div className="course-delete-icon">
                <Trash2 size={22} />
              </div>

              <h3 id="course-delete-title">
                Delete Course?
              </h3>

              <p>
                Are you sure you want to delete this course?

                <span className="course-delete-name">
                  {deleteItem.courseName}
                </span>

                This course will be removed from your course list.
              </p>

              <div className="course-delete-actions">

                <button
                  type="button"
                  className="course-cancel-btn"
                  disabled={deleting}
                  onClick={() => setDeleteItem(null)}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="course-confirm-delete-btn"
                  disabled={deleting}
                  onClick={deleteCourse}
                >
                  {deleting ? "Deleting..." : "Yes, Delete"}
                </button>

              </div>

            </div>

          </div>

        )}

        {/* CENTER SUCCESS / ERROR TOAST */}

        {centerToast.show && (

          <div
            className={`course-center-toast ${centerToast.type}`}
            role="alert"
          >

            <div className="course-toast-icon">
              {centerToast.type === "success" ? "✓" : "!"}
            </div>

            <div className="course-toast-message">
              {centerToast.message}
            </div>

          </div>

        )}

      </div>
    </>
  );
}
