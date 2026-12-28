import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  UserRound,
  CheckCircle2,
  XCircle,
  Search,
  Eye,
  Pencil,
  Trash2,
  Plus,
  Sparkles
} from "lucide-react";
import {
  GetAllUsers,
  ToggleUserStatus,
  DeleteUser
} from "../../services/AdminService";
import Pagination from "../Common/Pagination";

export default function ManageBeauticians() {
  const [beauticians, setBeauticians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedSpecialization, setSelectedSpecialization] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;
  const [selectedBeautician, setSelectedBeautician] = useState(null);
  const [busyIds, setBusyIds] = useState([]);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const toastTimerRef = useRef(null);

  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success"
  });

  // ================= TOAST =================

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });

    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }

    toastTimerRef.current = setTimeout(() => {
      setToast({
        show: false,
        message: "",
        type: "success"
      });
    }, 2800);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // ================= GET BEAUTICIANS =================

  const getBeauticians = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await GetAllUsers();

      if (response.data.success) {
        const data = (response.data.data || [])
          .filter((item) => Number(item.userType) === 4)
          .map((item) => ({
            ...item,
            status: item.status === true || item.status === "true",
            specialization: item.specialization || "N/A",
            experience: item.experience ?? "N/A"
          }));

        setBeauticians(data);
      } else {
        setError(response.data.message || "Unable to load beauticians.");
      }
    } catch (err) {
      console.error("Get Beauticians Error:", err);

      setError(
        err.response?.data?.message ||
          "Something went wrong while loading beauticians."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getBeauticians();
  }, []);

  // ================= SPECIALIZATIONS =================

  const specializations = [
    ...new Set(
      beauticians
        .map((item) => item.specialization)
        .filter((item) => item && item !== "N/A")
    )
  ];

  // ================= SEARCH AND FILTER =================

  const filteredBeauticians = beauticians.filter((item) => {
    const searchText = search.toLowerCase().trim();

    const matchesSearch =
      (item.name || "").toLowerCase().includes(searchText) ||
      (item.email || "").toLowerCase().includes(searchText) ||
      String(item.phone || "").includes(search) ||
      (item.specialization || "").toLowerCase().includes(searchText);

    const matchesSpecialization =
      selectedSpecialization === "All" ||
      item.specialization === selectedSpecialization;

    return matchesSearch && matchesSpecialization;
  });

  const paginatedBeauticians = filteredBeauticians.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // ================= FORMAT HELPERS =================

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

  const formatList = (value) => {
    if (!value || (Array.isArray(value) && value.length === 0)) {
      return "N/A";
    }

    if (Array.isArray(value)) {
      return value.join(", ");
    }

    return value;
  };

  const formatWorkingHours = (hours) => {
    if (!hours) return "N/A";
    if (typeof hours === "string") return hours;
    if (typeof hours === "object") {
      return `${hours.start || "N/A"} - ${hours.end || "N/A"}`;
    }
    return "N/A";
  };

  // ================= TOGGLE STATUS =================

  const toggleStatus = async (id) => {
    if (busyIds.includes(id)) return;

    const currentBeautician = beauticians.find((item) => item._id === id);

    if (!currentBeautician) return;

    const previousStatus = currentBeautician.status;
    const newStatus = !previousStatus;

    setBusyIds((prev) => [...prev, id]);

    // Optimistic update
    setBeauticians((prev) =>
      prev.map((item) =>
        item._id === id ? { ...item, status: newStatus } : item
      )
    );

    setSelectedBeautician((prev) =>
      prev?._id === id ? { ...prev, status: newStatus } : prev
    );

    try {
      const response = await ToggleUserStatus({ _id: id });

      if (!response.data?.success) {
        throw new Error(response.data?.message || "Unable to update status.");
      }

      const updatedUser = response.data.data || {};

      const updatedStatus =
        updatedUser.status === undefined
          ? newStatus
          : updatedUser.status === true || updatedUser.status === "true";

      setBeauticians((prev) =>
        prev.map((item) =>
          item._id === id
            ? {
                ...item,
                ...updatedUser,
                status: updatedStatus
              }
            : item
        )
      );

      setSelectedBeautician((prev) =>
        prev?._id === id
          ? {
              ...prev,
              ...updatedUser,
              status: updatedStatus
            }
          : prev
      );
    } catch (err) {
      console.error("Toggle Status Error:", err);

      // Rollback
      setBeauticians((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, status: previousStatus } : item
        )
      );

      setSelectedBeautician((prev) =>
        prev?._id === id ? { ...prev, status: previousStatus } : prev
      );

      showToast(
        err.response?.data?.message ||
          err.message ||
          "Unable to update status.",
        "error"
      );
    } finally {
      setBusyIds((prev) => prev.filter((item) => item !== id));
    }
  };

  // ================= DELETE BEAUTICIAN =================

  const deleteBeautician = async () => {
    if (!deleteTarget || deleting) return;

    const id = deleteTarget._id;

    try {
      setDeleting(true);

      const response = await DeleteUser({ _id: id });

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Unable to delete beautician."
        );
      }

      setBeauticians((prev) => prev.filter((item) => item._id !== id));

      if (selectedBeautician?._id === id) {
        setSelectedBeautician(null);
      }

      setDeleteTarget(null);

      showToast(
        response.data.message || "Beautician deleted successfully.",
        "success"
      );
    } catch (err) {
      console.error("Delete Beautician Error:", err);

      showToast(
        err.response?.data?.message ||
          err.message ||
          "Unable to delete beautician.",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

  const activeCount = beauticians.filter((item) => item.status).length;
  const inactiveCount = beauticians.length - activeCount;

  return (
    <>
      <style>{`
        .beautician-name-btn {
          padding: 0;
          border: none;
          background: transparent;
          font: inherit;
          text-align: left;
          cursor: pointer;
        }

        .beautician-name-btn:hover {
          text-decoration: underline;
        }

        /* MODALS */
        .beautician-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 18px;
          background: rgba(24, 12, 5, 0.56);
          backdrop-filter: blur(5px);
        }

        .beautician-details-modal {
          width: 100%;
          max-width: 580px;
          max-height: 88vh;
          overflow-y: auto;
          padding: 25px;
          background: var(--adm-surface);
          border: 1px solid var(--adm-border-strong);
          border-radius: 18px;
          color: var(--adm-text);
          box-shadow: 0 24px 60px rgba(24, 10, 3, 0.3);
          animation: admFadeUp 0.25s ease both;
        }

        .beautician-modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 18px;
        }

        .beautician-modal-header h2 {
          margin: 0 0 4px;
          font-size: 22px;
          color: var(--adm-text-strong);
        }

        .beautician-modal-header p {
          margin: 0;
          font-size: 12px;
          color: var(--adm-muted);
        }

        .beautician-modal-close-icon {
          width: 36px;
          height: 36px;
          border: 1px solid var(--adm-border);
          border-radius: 50%;
          background: var(--adm-surface-alt);
          color: var(--adm-text-strong);
          font-size: 22px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .beautician-profile-card {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 14px;
          margin-bottom: 14px;
          background: var(--adm-surface-alt);
          border: 1px solid var(--adm-border);
          border-radius: 13px;
        }

        .beautician-profile-card img,
        .beautician-avatar {
          width: 54px;
          height: 54px;
          flex-shrink: 0;
          border-radius: 50%;
        }

        .beautician-profile-card img {
          object-fit: cover;
        }

        .beautician-avatar {
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #F0CB8B, #D6A04B);
          color: #321707;
          font-size: 21px;
          font-weight: 800;
        }

        .beautician-profile-card h3 {
          margin: 0 0 3px;
          font-size: 16px;
          color: var(--adm-text-strong);
        }

        .beautician-profile-card p {
          margin: 0;
          font-size: 12.5px;
          color: var(--adm-muted);
          overflow-wrap: anywhere;
        }

        .beautician-details-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }

        .beautician-info-box {
          min-width: 0;
          padding: 12px;
          background: var(--adm-surface-alt);
          border: 1px solid var(--adm-border);
          border-radius: 11px;
        }

        .beautician-info-box.full {
          grid-column: 1 / -1;
        }

        .beautician-info-box label {
          display: block;
          margin-bottom: 4px;
          font-size: 10.5px;
          font-weight: 700;
          letter-spacing: 0.06em;
          color: var(--adm-muted);
        }

        .beautician-info-box h4 {
          margin: 0;
          font-size: 13.5px;
          font-weight: 600;
          color: var(--adm-text-strong);
          overflow-wrap: anywhere;
        }

        .beautician-status-badge {
          display: inline-flex;
          padding: 4px 11px;
          border-radius: 999px;
          font-size: 11.5px;
          font-weight: 700;
        }

        .beautician-status-badge.active {
          background: var(--adm-success-bg);
          color: var(--adm-success-text);
        }

        .beautician-status-badge.inactive {
          background: var(--adm-danger-bg);
          color: var(--adm-danger-text);
        }

        .beautician-modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 18px;
        }

        .beautician-modal-footer button {
          height: 39px;
          padding: 0 22px;
          border: none;
          border-radius: 10px;
          background: var(--adm-primary-btn);
          color: var(--adm-primary-btn-text);
          font-weight: 700;
          cursor: pointer;
        }

        .beautician-delete-modal {
          width: 100%;
          max-width: 390px;
          padding: 26px 24px 22px;
          background: var(--adm-surface);
          border: 1px solid var(--adm-border-strong);
          border-radius: 18px;
          text-align: center;
          color: var(--adm-text);
          box-shadow: 0 22px 55px rgba(24, 10, 3, 0.3);
          animation: admFadeUp 0.25s ease both;
        }

        .beautician-delete-icon {
          width: 52px;
          height: 52px;
          margin: 0 auto 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: var(--adm-danger-bg);
          color: var(--adm-danger-text);
          font-size: 24px;
          font-weight: 700;
        }

        .beautician-delete-modal h3 {
          margin: 0 0 8px;
          font-size: 21px;
          color: var(--adm-text-strong);
        }

        .beautician-delete-modal p {
          margin: 0;
          color: var(--adm-muted);
          font-size: 13.5px;
          line-height: 1.6;
        }

        .beautician-delete-actions {
          display: flex;
          justify-content: center;
          gap: 10px;
          margin-top: 20px;
        }

        .beautician-cancel-delete,
        .beautician-confirm-delete {
          height: 39px;
          min-width: 105px;
          padding: 0 18px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }

        .beautician-cancel-delete {
          border: 1px solid var(--adm-border);
          background: var(--adm-surface-alt);
          color: var(--adm-text-strong);
        }

        .beautician-confirm-delete {
          border: none;
          background: #BA3740;
          color: #fff;
        }

        .beautician-toast {
          position: fixed;
          top: 24px;
          right: 24px;
          z-index: 2500;
          padding: 12px 18px;
          border-radius: 12px;
          background: var(--adm-surface);
          border: 1px solid var(--elora-gold);
          color: var(--adm-text-strong);
          font-size: 13.5px;
          font-weight: 600;
          box-shadow: var(--adm-shadow-hover);
        }

        .beautician-toast.error {
          border-color: #D9534F;
          color: var(--adm-danger-text);
        }

        @media (max-width: 560px) {
          .beautician-details-grid {
            grid-template-columns: 1fr;
          }
          .beautician-info-box.full {
            grid-column: auto;
          }
        }
      `}</style>

      <div className="manage-services-page">
        {/* HEADER — IDENTICAL TO SERVICES PAGE */}
        <div className="service-page-header">
          <div>
            <p>Manage your salon beauticians and their details.</p>
            <h2>Beauticians</h2>
          </div>

          <Link to="/admin/addbeautician" className="service-add-btn">
            <Plus size={16} />
            <span>Add Beautician</span>
          </Link>
        </div>

        {/* STATISTICS CARDS — IDENTICAL TO SERVICES PAGE */}
        <div className="service-stats">
          <div className="service-stat-card elora-stat-row">
            <div className="elora-stat-icon gold">
              <UserRound size={22} />
            </div>
            <div>
              <h3>{beauticians.length}</h3>
              <p>Total Beauticians</p>
            </div>
          </div>

          <div className="service-stat-card elora-stat-row">
            <div className="elora-stat-icon green">
              <CheckCircle2 size={22} />
            </div>
            <div>
              <h3>{activeCount}</h3>
              <p>Accepted Beauticians</p>
            </div>
          </div>

          <div className="service-stat-card elora-stat-row">
            <div className="elora-stat-icon blush">
              <XCircle size={22} />
            </div>
            <div>
              <h3>{inactiveCount}</h3>
              <p>Rejected Beauticians</p>
            </div>
          </div>
        </div>

        {/* SEARCH AND SPECIALIZATION FILTER — IDENTICAL TO SERVICES BAR */}
        <div className="service-filter-bar">
          <div className="service-search-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search name, email, phone or specialization..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <select
            value={selectedSpecialization}
            onChange={(e) => {
              setSelectedSpecialization(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter beauticians by specialization"
          >
            <option value="All">All Specializations</option>

            {specializations.map((specialization) => (
              <option key={specialization} value={specialization}>
                {specialization}
              </option>
            ))}
          </select>
        </div>

        {/* BEAUTICIANS TABLE — IDENTICAL TO SERVICES TABLE */}
        <div className="service-table-wrapper">
          <table className="service-table" style={{ minWidth: "850px" }}>
            <thead>
              <tr>
                <th>#</th>
                <th>Beautician Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Specialization</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="service-no-data">
                    Loading beauticians...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="7" className="service-no-data">
                    {error}
                  </td>
                </tr>
              ) : paginatedBeauticians.length > 0 ? (
                paginatedBeauticians.map((beautician, index) => {
                  const rowNum = (currentPage - 1) * pageSize + index + 1;
                  const active = Boolean(beautician.status);
                  const toneIdx = index % 4;
                  return (
                    <tr key={beautician._id}>
                      <td>{rowNum}</td>

                      <td>
                        <button
                          type="button"
                          className="service-name-btn beautician-name-btn"
                          onClick={() => setSelectedBeautician(beautician)}
                        >
                          {beautician.name || "N/A"}
                        </button>
                      </td>

                      <td>{beautician.email || "N/A"}</td>
                      <td>{beautician.phone || "N/A"}</td>

                      <td>
                        <span className={`elora-cat-pill tone-${toneIdx}`}>
                          <Sparkles size={12} />
                          {beautician.specialization || "N/A"}
                        </span>
                      </td>

                      <td>
                        <div className="elora-status-group">
                          <label className="service-toggle">
                            <input
                              type="checkbox"
                              checked={active}
                              disabled={busyIds.includes(beautician._id)}
                              onChange={() => toggleStatus(beautician._id)}
                            />
                            <span className="service-toggle-slider" />
                          </label>
                          <span
                            className={`elora-active-pill ${
                              active ? "is-on" : "is-off"
                            }`}
                          >
                            <span className="elora-active-dot" />
                            {active ? "Active" : "Inactive"}
                          </span>
                        </div>
                      </td>

                      <td>
                        <div className="service-actions">
                          <button
                            type="button"
                            className="service-action-btn service-view-btn"
                            onClick={() => setSelectedBeautician(beautician)}
                            title="View Beautician"
                            aria-label="View Beautician"
                          >
                            <Eye size={15} />
                          </button>

                          <Link
                            to={`/admin/editbeautician/${beautician._id}`}
                            className="service-action-btn service-edit-btn"
                            title="Edit Beautician"
                            aria-label="Edit Beautician"
                          >
                            <Pencil size={15} />
                          </Link>

                          <button
                            type="button"
                            className="service-action-btn service-delete-btn"
                            onClick={() => setDeleteTarget(beautician)}
                            title="Delete Beautician"
                            aria-label="Delete Beautician"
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
                  <td colSpan="7" className="service-no-data">
                    No beauticians found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          totalItems={filteredBeauticians.length}
          pageSize={pageSize}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
          label="beauticians"
          alwaysShow
        />

        {/* DETAILS MODAL */}
        {selectedBeautician && (
          <div
            className="beautician-modal-overlay"
            onClick={() => setSelectedBeautician(null)}
          >
            <div
              className="beautician-details-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="beautician-modal-header">
                <div>
                  <h2 className="adm-serif">Beautician Details</h2>
                  <p>Elora Beauty Academy | Beautician Information</p>
                </div>

                <button
                  type="button"
                  className="beautician-modal-close-icon"
                  onClick={() => setSelectedBeautician(null)}
                  aria-label="Close modal"
                >
                  ×
                </button>
              </div>

              <div className="beautician-profile-card">
                {selectedBeautician.profileImage ? (
                  <img
                    src={selectedBeautician.profileImage}
                    alt={selectedBeautician.name || "Beautician"}
                  />
                ) : (
                  <div className="beautician-avatar">
                    {(selectedBeautician.name || "B").charAt(0).toUpperCase()}
                  </div>
                )}

                <div>
                  <h3>{selectedBeautician.name || "N/A"}</h3>
                  <p>{selectedBeautician.email || "N/A"}</p>
                </div>
              </div>

              <div className="beautician-details-grid">
                <div className="beautician-info-box">
                  <label>BEAUTICIAN NAME</label>
                  <h4>{selectedBeautician.name || "N/A"}</h4>
                </div>

                <div className="beautician-info-box">
                  <label>PHONE NUMBER</label>
                  <h4>{selectedBeautician.phone || "N/A"}</h4>
                </div>

                <div className="beautician-info-box full">
                  <label>EMAIL ADDRESS</label>
                  <h4>{selectedBeautician.email || "N/A"}</h4>
                </div>

                <div className="beautician-info-box">
                  <label>SPECIALIZATION</label>
                  <h4>{selectedBeautician.specialization || "N/A"}</h4>
                </div>

                <div className="beautician-info-box">
                  <label>EXPERIENCE</label>
                  <h4>
                    {selectedBeautician.experience === "N/A"
                      ? "N/A"
                      : `${selectedBeautician.experience} Years`}
                  </h4>
                </div>

                <div className="beautician-info-box">
                  <label>GENDER</label>
                  <h4>{selectedBeautician.gender || "N/A"}</h4>
                </div>

                <div className="beautician-info-box">
                  <label>QUALIFICATION</label>
                  <h4>{selectedBeautician.qualification || "N/A"}</h4>
                </div>

                <div className="beautician-info-box full">
                  <label>BIO</label>
                  <h4>{selectedBeautician.bio || "N/A"}</h4>
                </div>

                <div className="beautician-info-box full">
                  <label>SKILLS</label>
                  <h4>{formatList(selectedBeautician.skills)}</h4>
                </div>

                <div className="beautician-info-box full">
                  <label>CERTIFICATIONS</label>
                  <h4>{formatList(selectedBeautician.certifications)}</h4>
                </div>

                <div className="beautician-info-box">
                  <label>WORKING DAYS</label>
                  <h4>{formatList(selectedBeautician.workingDays)}</h4>
                </div>

                <div className="beautician-info-box">
                  <label>WORKING HOURS</label>
                  <h4>{formatWorkingHours(selectedBeautician.workingHours)}</h4>
                </div>

                <div className="beautician-info-box">
                  <label>JOINED DATE</label>
                  <h4>{formatDate(selectedBeautician.createdAt)}</h4>
                </div>

                <div className="beautician-info-box">
                  <label>ACCOUNT STATUS</label>
                  <span
                    className={`beautician-status-badge ${
                      selectedBeautician.status ? "active" : "inactive"
                    }`}
                  >
                    {selectedBeautician.status ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>

              <div className="beautician-modal-footer">
                <button
                  type="button"
                  onClick={() => setSelectedBeautician(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* DELETE CONFIRMATION */}
        {deleteTarget && (
          <div
            className="beautician-modal-overlay"
            onClick={() => !deleting && setDeleteTarget(null)}
          >
            <div
              className="beautician-delete-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="beautician-delete-icon">!</div>

              <h3 className="adm-serif">Delete Beautician?</h3>

              <p>
                Are you sure you want to delete{" "}
                <strong>{deleteTarget.name || "this beautician"}</strong>? This
                will remove the beautician from the active list.
              </p>

              <div className="beautician-delete-actions">
                <button
                  type="button"
                  className="beautician-cancel-delete"
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleting}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="beautician-confirm-delete"
                  onClick={deleteBeautician}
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
          <div className={`beautician-toast ${toast.type}`} role="alert">
            {toast.message}
          </div>
        )}
      </div>
    </>
  );
}
