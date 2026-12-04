
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  AllCourse,
  SoftDeletecourse,
  UpdateCourse
} from "../../services/AdminService";
import { toast } from "react-toastify";

export default function ManageCourses() {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  // FETCH COURSES
  const fetchCourses = async () => {
    try {
      setLoading(true);

      const res = await AllCourse({});

      if (res.data.success) {
        setCourses(res.data.data || []);
      } else {
        toast.error(res.data.message || "Unable to fetch courses");
      }
    } catch (error) {
      console.log(error);
      toast.error("Failed to load courses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  // CATEGORIES
  const categories = [
    ...new Set(
      courses.map((item) => item.category).filter(Boolean)
    )
  ];

  // STATUS CHECK
  const isActive = (status) => {
    return (
      status === true ||
      status === "true" ||
      status === "Active"
    );
  };

  // STATISTICS
  const activeCourses = courses.filter((item) =>
    isActive(item.status)
  ).length;

  // SEARCH AND FILTER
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

  // TOGGLE STATUS
  const toggleStatus = async (course) => {
    if (updatingId === course._id) return;

    const oldStatus = isActive(course.status);
    const newStatus = !oldStatus;

    setUpdatingId(course._id);

    // Immediately update UI
    setCourses((previousCourses) =>
      previousCourses.map((item) =>
        item._id === course._id
          ? { ...item, status: newStatus }
          : item
      )
    );

    try {
      const payload = {
        _id: course._id,
        courseName: course.courseName,
        description: course.description,
        fee: course.fee,
        duration: course.duration,
        category: course.category,
        status: newStatus
      };

      const res = await UpdateCourse(payload);

      if (!res.data.success) {
        throw new Error(
          res.data.message || "Unable to update course status"
        );
      }

      // No success toast

    } catch (error) {
      console.log("Course Update Error:", error);

      // Restore previous status
      setCourses((previousCourses) =>
        previousCourses.map((item) =>
          item._id === course._id
            ? { ...item, status: oldStatus }
            : item
        )
      );

      toast.error(
        error.response?.data?.message ||
        error.message ||
        "Course status update failed"
      );

    } finally {
      setUpdatingId(null);
    }
  };

  // DELETE COURSE
  const deletecourse = async (id) => {
    if (!window.confirm("Are you sure you want to delete this course?")) {
      return;
    }

    try {
      const res = await SoftDeletecourse({ _id: id });

      if (res.data.success) {
        setCourses((previousCourses) =>
          previousCourses.filter((course) => course._id !== id)
        );

        toast.success("Course deleted successfully!");
      } else {
        toast.error(res.data.message || "Unable to delete course");
      }

    } catch (error) {
      console.log("Delete Error:", error);
      toast.error(error.response?.data?.message || "Delete failed");
    }
  };

  // EYE ICON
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

  // TRASH ICON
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

        .course-filter-bar input,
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

        .course-filter-bar input {
          flex: 1;
          min-width: 0;
        }

        .course-filter-bar select {
          width: 210px;
          cursor: pointer;
        }

        .course-filter-bar input:focus,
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
          -webkit-tap-highlight-color: transparent;
          user-select: none;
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

        /* ACTIVE - DARK BROWN */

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

        /* EYE ICON */

        .course-edit-btn {
          background: #f5e8d8;
          color: #654735;
        }

        .course-edit-btn:hover {
          background: #ead5bc;
          color: #654735;
          transform: translateY(-2px);
        }

        /* TRASH ICON */

        .course-delete-btn {
          background: #fde7e7;
          color: #dc2626;
        }

        .course-delete-btn:hover {
          background: #fbcaca;
          color: #dc2626;
          transform: translateY(-2px);
        }

        .course-action-btn:focus-visible {
          outline: 2px solid #a77b45;
          outline-offset: 3px;
        }

        .course-no-data {
          text-align: center !important;
          padding: 35px !important;
          color: #88766a !important;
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
        }

      `}</style>

      <div className="manage-courses">

        {/* PAGE HEADER */}

        <div className="course-page-header">
          <div>
            <h2>Manage Courses</h2>
            <p>Manage your beauty academy courses here.</p>
          </div>

          <Link to="/admin/addcourse" className="course-add-btn">
            + Add Course
          </Link>
        </div>

        {/* STATISTICS */}

        <div className="course-stats">

          <div className="course-stat-card">
            <h3>{courses.length}</h3>
            <p>Total Courses</p>
          </div>

          <div className="course-stat-card">
            <h3>{activeCourses}</h3>
            <p>Active Courses</p>
          </div>

          <div className="course-stat-card">
            <h3>{courses.length - activeCourses}</h3>
            <p>Inactive Courses</p>
          </div>

        </div>

        {/* SEARCH AND FILTER */}

        <div className="course-filter-bar">

          <input
            type="text"
            placeholder="Search course or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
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

                filteredCourses.map((course, index) => {

                  const active = isActive(course.status);

                  return (
                    <tr key={course._id}>

                      <td>{index + 1}</td>

                      <td>{course.courseName}</td>

                      <td>{course.category}</td>

                      <td>{course.duration}</td>

                      <td>
                        ₹{Number(course.fee || 0).toLocaleString("en-IN")}
                      </td>

                      {/* STATUS TOGGLE */}

                      <td>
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
                      </td>

                      {/* EDIT AND DELETE ICONS */}

                      <td>
                        <div className="course-actions">

                          <Link
                            to={`/admin/editcourse/${course._id}`}
                            className="course-action-btn course-edit-btn"
                            title="View / Edit Course"
                            aria-label="View / Edit Course"
                          >
                            <EyeIcon />
                          </Link>

                          <button
                            type="button"
                            className="course-action-btn course-delete-btn"
                            onClick={() => deletecourse(course._id)}
                            title="Delete Course"
                            aria-label="Delete Course"
                          >
                            <TrashIcon />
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

      </div>
    </>
  );
}
