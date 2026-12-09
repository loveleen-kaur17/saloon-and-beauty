
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  GetAllUsers,
  ToggleUserStatus,
  DeleteUser
} from "../../services/AdminService";

export default function ManageBeauticians() {
  const [beauticians, setBeauticians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedSpecialization, setSelectedSpecialization] = useState("All");
  const [selectedBeautician, setSelectedBeautician] = useState(null);
  const [busyIds, setBusyIds] = useState([]);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success"
  });

  // ================= TOAST =================

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });

    window.clearTimeout(window.beauticianToastTimer);

    window.beauticianToastTimer = window.setTimeout(() => {
      setToast({
        show: false,
        message: "",
        type: "success"
      });
    }, 2800);
  };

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
            status:
              item.status === true ||
              item.status === "true",
            specialization: item.specialization || "N/A",
            experience: item.experience ?? "N/A"
          }));

        setBeauticians(data);
      } else {
        setError(
          response.data.message || "Unable to load beauticians."
        );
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
      (item.specialization || "")
        .toLowerCase()
        .includes(searchText);

    const matchesSpecialization =
      selectedSpecialization === "All" ||
      item.specialization === selectedSpecialization;

    return matchesSearch && matchesSpecialization;
  });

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

  // ================= ARRAY FORMAT =================

  const formatList = (value) => {
    if (!value || (Array.isArray(value) && value.length === 0)) {
      return "N/A";
    }

    if (Array.isArray(value)) {
      return value.join(", ");
    }

    return value;
  };

  // ================= WORKING HOURS =================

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

    const currentBeautician = beauticians.find(
      (item) => item._id === id
    );

    if (!currentBeautician) return;

    const previousStatus = currentBeautician.status;
    const newStatus = !previousStatus;

    setBusyIds((prev) => [...prev, id]);

    // Optimistic update
    setBeauticians((prev) =>
      prev.map((item) =>
        item._id === id
          ? { ...item, status: newStatus }
          : item
      )
    );

    setSelectedBeautician((prev) =>
      prev?._id === id
        ? { ...prev, status: newStatus }
        : prev
    );

    try {
      const response = await ToggleUserStatus({ _id: id });

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Unable to update status."
        );
      }

      const updatedUser = response.data.data || {};

      const updatedStatus =
        updatedUser.status === undefined
          ? newStatus
          : updatedUser.status === true ||
            updatedUser.status === "true";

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
          item._id === id
            ? { ...item, status: previousStatus }
            : item
        )
      );

      setSelectedBeautician((prev) =>
        prev?._id === id
          ? { ...prev, status: previousStatus }
          : prev
      );

      showToast(
        err.response?.data?.message ||
        err.message ||
        "Unable to update status.",
        "error"
      );
    } finally {
      setBusyIds((prev) =>
        prev.filter((item) => item !== id)
      );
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

      setBeauticians((prev) =>
        prev.filter((item) => item._id !== id)
      );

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

  // ================= ICONS =================

  const EyeIcon = () => (
    <svg
      width="20"
      height="20"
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
      width="20"
      height="20"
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

        .manage-beauticians,
        .manage-beauticians * {
          box-sizing: border-box;
        }

        .manage-beauticians {
          min-height: 100vh;
          width: 100%;
          padding: 25px;
          background: #faf7f2;
          color: #49372e;
          font-family: Arial, sans-serif;
        }

        /* HEADER */

        .beautician-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
          margin-bottom: 25px;
        }

        .beautician-header h2 {
          margin: 0 0 8px;
          font-size: 27px;
          color: #49372e;
        }

        .beautician-header p {
          margin: 0;
          color: #88766a;
          font-size: 14px;
        }

        .beautician-add-btn {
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

        .beautician-add-btn:hover {
          background: #79552f;
          color: white;
        }

        /* STATS */

        .beautician-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 20px;
          margin-bottom: 25px;
        }

        .beautician-stat-card {
          background: white;
          border: 1px solid #eee3d5;
          border-radius: 12px;
          padding: 22px;
          box-shadow: 0 3px 12px rgba(73,55,46,0.05);
        }

        .beautician-stat-card h3 {
          margin: 0 0 8px;
          font-size: 29px;
          color: #a77b45;
        }

        .beautician-stat-card p {
          margin: 0;
          font-size: 14px;
          color: #88766a;
        }

        /* FILTERS */

        .beautician-filters {
          display: flex;
          gap: 15px;
          margin-bottom: 20px;
        }

        .beautician-filters input,
        .beautician-filters select {
          height: 45px;
          padding: 0 14px;
          border: 1px solid #e4d8ca;
          border-radius: 7px;
          outline: none;
          background: white;
          color: #49372e;
          font-size: 14px;
        }

        .beautician-filters input {
          flex: 1;
          min-width: 0;
        }

        .beautician-filters select {
          width: 220px;
          cursor: pointer;
        }

        .beautician-filters input:focus,
        .beautician-filters select:focus {
          border-color: #a77b45;
          box-shadow: 0 0 0 3px rgba(167,123,69,0.12);
        }

        /* TABLE */

        .beautician-table-wrapper {
          width: 100%;
          overflow-x: auto;
          background: white;
          border: 1px solid #eee3d5;
          border-radius: 12px;
          box-shadow: 0 3px 12px rgba(73,55,46,0.05);
        }

        .beautician-table {
          width: 100%;
          min-width: 950px;
          border-collapse: collapse;
          text-align: left;
        }

        .beautician-table thead {
          background: #eee3d5;
        }

        .beautician-table th {
          padding: 16px 14px;
          color: #5a4232;
          font-size: 13px;
          white-space: nowrap;
        }

        .beautician-table td {
          padding: 15px 14px;
          border-bottom: 1px solid #f0e8df;
          font-size: 13px;
          color: #625247;
          vertical-align: middle;
        }

        .beautician-table tbody tr:last-child td {
          border-bottom: none;
        }

        .beautician-table tbody tr:hover {
          background: #fdfaf6;
        }

        .beautician-name-btn {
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

        .beautician-name-btn:hover {
          color: #a77b45;
          text-decoration: underline;
        }

        /* TOGGLE */

        .beautician-toggle {
          position: relative;
          display: inline-block;
          width: 44px;
          height: 24px;
          flex-shrink: 0;
          cursor: pointer;
        }

        .beautician-toggle input {
          display: none;
        }

        .beautician-toggle-slider {
          position: absolute;
          inset: 0;
          background: #C9C1B9;
          border-radius: 30px;
          transition: 0.25s;
        }

        .beautician-toggle-slider::before {
          content: "";
          position: absolute;
          width: 18px;
          height: 18px;
          left: 3px;
          top: 3px;
          background: white;
          border-radius: 50%;
          transition: 0.25s;
        }

        .beautician-toggle input:checked + .beautician-toggle-slider {
          background: #6B4F3A;
        }

        .beautician-toggle input:checked + .beautician-toggle-slider::before {
          transform: translateX(20px);
        }

        .beautician-toggle input:disabled + .beautician-toggle-slider {
          opacity: 0.6;
          cursor: not-allowed;
        }

        /* ACTIONS */

        .beautician-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .beautician-action-btn {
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

        .beautician-view-btn {
          background: #f5e8d8;
          color: #654735;
        }

        .beautician-view-btn:hover {
          background: #ead5bc;
          transform: translateY(-2px);
        }

        .beautician-delete-btn {
          background: #fde7e7;
          color: #dc2626;
        }

        .beautician-delete-btn:hover {
          background: #fbcaca;
          transform: translateY(-2px);
        }

        .beautician-empty {
          text-align: center !important;
          padding: 35px !important;
          color: #88766a !important;
        }

        /* DETAILS MODAL OVERLAY */

        .beautician-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: rgba(55, 43, 34, 0.48);
          backdrop-filter: blur(4px);
        }

        /* DETAILS MODAL */

        .beautician-details-modal {
          width: 100%;
          max-width: 565px;
          max-height: 88vh;
          overflow-y: auto;
          padding: 25px;
          background: #fffefa;
          border-radius: 18px;
          box-shadow: 0 15px 45px rgba(0,0,0,0.16);
        }

        .beautician-modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 20px;
        }

        .beautician-modal-header h2 {
          margin: 0 0 5px;
          font-size: 21px;
          color: #5b493d;
        }

        .beautician-modal-header p {
          margin: 0;
          font-size: 12px;
          color: #968779;
        }

        .beautician-modal-close-icon {
          width: 38px;
          height: 38px;
          border: none;
          border-radius: 50%;
          background: #f3e9dc;
          color: #6a5140;
          font-size: 25px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .beautician-modal-close-icon:hover {
          background: #e8d7c3;
        }

        /* PROFILE CARD */

        .beautician-profile-card {
          display: flex;
          align-items: center;
          gap: 15px;
          padding: 15px;
          margin-bottom: 14px;
          background: #fdfaf6;
          border: 1px solid #e9dfd3;
          border-radius: 13px;
        }

        .beautician-profile-card img,
        .beautician-avatar {
          width: 55px;
          height: 55px;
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
          background: #f0e5d6;
          color: #70533e;
          font-size: 22px;
          font-weight: 700;
        }

        .beautician-profile-card h3 {
          margin: 0 0 5px;
          font-size: 16px;
          color: #49372e;
        }

        .beautician-profile-card p {
          margin: 0;
          font-size: 12px;
          color: #968779;
          overflow-wrap: anywhere;
        }

        /* DETAILS GRID */

        .beautician-details-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 11px;
        }

        .beautician-info-box {
          min-width: 0;
          min-height: 72px;
          padding: 13px;
          background: #fdfaf6;
          border: 1px solid #e9dfd3;
          border-radius: 12px;
        }

        .beautician-info-box.full {
          grid-column: 1 / -1;
        }

        .beautician-info-box label {
          display: block;
          margin-bottom: 8px;
          color: #a39483;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1px;
        }

        .beautician-info-box h4 {
          margin: 0;
          color: #49372e;
          font-size: 14px;
          font-weight: 600;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        /* STATUS BADGE */

        .beautician-status-badge {
          display: inline-block;
          padding: 5px 12px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 700;
        }

        .beautician-status-badge.active {
          background: #e2f4e8;
          color: #398454;
        }

        .beautician-status-badge.inactive {
          background: #fbe6e3;
          color: #bd5148;
        }

        /* MODAL FOOTER */

        .beautician-modal-footer {
          display: flex;
          justify-content: flex-end;
          margin-top: 18px;
        }

        .beautician-modal-footer button {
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

        .beautician-modal-footer button:hover {
          background: #49372e;
        }

        /* DELETE MODAL */

        .beautician-delete-modal {
          width: 100%;
          max-width: 390px;
          padding: 25px;
          background: #fffdf9;
          border: 1px solid #eee3d5;
          border-radius: 14px;
          text-align: center;
          box-shadow: 0 10px 35px rgba(0,0,0,0.18);
        }

        .beautician-delete-icon {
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

        .beautician-delete-modal h3 {
          margin: 0 0 9px;
          color: #49372e;
          font-size: 20px;
        }

        .beautician-delete-modal p {
          margin: 0;
          color: #88766a;
          font-size: 14px;
          line-height: 1.6;
        }

        .beautician-delete-actions {
          display: flex;
          justify-content: center;
          gap: 12px;
          margin-top: 22px;
        }

        .beautician-delete-actions button {
          min-width: 105px;
          padding: 10px 16px;
          border: none;
          border-radius: 7px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
        }

        .beautician-cancel-delete {
          background: #eee3d5;
          color: #5a4232;
        }

        .beautician-confirm-delete {
          background: #dc2626;
          color: white;
        }

        .beautician-confirm-delete:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        /* TOAST */

        .beautician-toast {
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
          animation: beauticianToastIn 0.25s ease;
        }

        .beautician-toast.success {
          background: #557b55;
        }

        .beautician-toast.error {
          background: #bd4545;
        }

        @keyframes beauticianToastIn {
          from {
            opacity: 0;
            transform: translateY(-8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* RESPONSIVE */

        @media(max-width: 768px) {
          .manage-beauticians {
            padding: 18px;
          }

          .beautician-header h2 {
            font-size: 23px;
          }

          .beautician-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
          }

          .beautician-stat-card {
            padding: 17px;
          }

          .beautician-filters {
            flex-direction: column;
          }

          .beautician-filters select {
            width: 100%;
          }
        }

        @media(max-width: 550px) {
          .beautician-details-modal {
            padding: 18px;
          }

          .beautician-details-grid {
            grid-template-columns: 1fr;
          }

          .beautician-info-box.full {
            grid-column: auto;
          }
        }

        @media(max-width: 480px) {
          .manage-beauticians {
            padding: 12px;
          }

          .beautician-header h2 {
            font-size: 21px;
          }

          .beautician-add-btn {
            padding: 10px 13px;
            font-size: 12px;
          }

          .beautician-stats {
            grid-template-columns: 1fr;
          }

          .beautician-stat-card h3 {
            font-size: 24px;
          }

          .beautician-toast {
            top: 12px;
            right: 12px;
          }
        }

      `}</style>

      <div className="manage-beauticians">

        {/* HEADER */}

        <div className="beautician-header">
          <div>
            <h2>Manage Beauticians</h2>
            <p>
              Manage your salon beauticians and their details.
            </p>
          </div>

          <Link
            to="/admin/addbeautician"
            className="beautician-add-btn"
          >
            + Add Beautician
          </Link>
        </div>

        {/* STATS */}

        <div className="beautician-stats">
          <div className="beautician-stat-card">
            <h3>{beauticians.length}</h3>
            <p>Total Beauticians</p>
          </div>

          <div className="beautician-stat-card">
            <h3>
              {beauticians.filter((item) => item.status).length}
            </h3>
            <p>Accepted Beauticians</p>
          </div>

          <div className="beautician-stat-card">
            <h3>
              {beauticians.filter((item) => !item.status).length}
            </h3>
            <p>Rejected Beauticians</p>
          </div>
        </div>

        {/* SEARCH AND FILTER */}

        <div className="beautician-filters">
          <input
            type="text"
            placeholder="Search name, email, phone or specialization..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={selectedSpecialization}
            onChange={(e) =>
              setSelectedSpecialization(e.target.value)
            }
          >
            <option value="All">All Specializations</option>

            {specializations.map((specialization) => (
              <option key={specialization} value={specialization}>
                {specialization}
              </option>
            ))}
          </select>
        </div>

        {/* TABLE */}

        <div className="beautician-table-wrapper">
          <table className="beautician-table">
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
                  <td colSpan="7" className="beautician-empty">
                    Loading beauticians...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="7" className="beautician-empty">
                    {error}
                  </td>
                </tr>
              ) : filteredBeauticians.length > 0 ? (
                filteredBeauticians.map((beautician, index) => (
                  <tr key={beautician._id}>
                    <td>{index + 1}</td>

                    <td>
                      <button
                        type="button"
                        className="beautician-name-btn"
                        onClick={() =>
                          setSelectedBeautician(beautician)
                        }
                      >
                        {beautician.name || "N/A"}
                      </button>
                    </td>

                    <td>{beautician.email || "N/A"}</td>
                    <td>{beautician.phone || "N/A"}</td>
                    <td>{beautician.specialization}</td>

                    <td>
                      <label className="beautician-toggle">
                        <input
                          type="checkbox"
                          checked={beautician.status}
                          disabled={busyIds.includes(beautician._id)}
                          onChange={() =>
                            toggleStatus(beautician._id)
                          }
                        />
                        <span className="beautician-toggle-slider" />
                      </label>
                    </td>

                    <td>
                      <div className="beautician-actions">
                        <button
                          type="button"
                          className="beautician-action-btn beautician-view-btn"
                          onClick={() =>
                            setSelectedBeautician(beautician)
                          }
                          title="View Beautician"
                          aria-label="View Beautician"
                        >
                          <EyeIcon />
                        </button>

                        <button
                          type="button"
                          className="beautician-action-btn beautician-delete-btn"
                          onClick={() =>
                            setDeleteTarget(beautician)
                          }
                          title="Delete Beautician"
                          aria-label="Delete Beautician"
                        >
                          <TrashIcon />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="beautician-empty">
                    No beauticians found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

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

              {/* MODAL HEADER */}

              <div className="beautician-modal-header">
                <div>
                  <h2>Beautician Details</h2>
                  <p>
                    Beauty & Glow | Beautician Information
                  </p>
                </div>

                <button
                  type="button"
                  className="beautician-modal-close-icon"
                  onClick={() => setSelectedBeautician(null)}
                >
                  ×
                </button>
              </div>

              {/* PROFILE */}

              <div className="beautician-profile-card">
                {selectedBeautician.profileImage ? (
                  <img
                    src={selectedBeautician.profileImage}
                    alt={selectedBeautician.name || "Beautician"}
                  />
                ) : (
                  <div className="beautician-avatar">
                    {(selectedBeautician.name || "B")
                      .charAt(0)
                      .toUpperCase()}
                  </div>
                )}

                <div>
                  <h3>
                    {selectedBeautician.name || "N/A"}
                  </h3>
                  <p>
                    {selectedBeautician.email || "N/A"}
                  </p>
                </div>
              </div>

              {/* DETAILS */}

              <div className="beautician-details-grid">

                <div className="beautician-info-box">
                  <label>BEAUTICIAN NAME</label>
                  <h4>
                    {selectedBeautician.name || "N/A"}
                  </h4>
                </div>

                <div className="beautician-info-box">
                  <label>PHONE NUMBER</label>
                  <h4>
                    {selectedBeautician.phone || "N/A"}
                  </h4>
                </div>

                <div className="beautician-info-box full">
                  <label>EMAIL ADDRESS</label>
                  <h4>
                    {selectedBeautician.email || "N/A"}
                  </h4>
                </div>

                <div className="beautician-info-box">
                  <label>SPECIALIZATION</label>
                  <h4>
                    {selectedBeautician.specialization || "N/A"}
                  </h4>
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
                  <h4>
                    {selectedBeautician.gender || "N/A"}
                  </h4>
                </div>

                <div className="beautician-info-box">
                  <label>QUALIFICATION</label>
                  <h4>
                    {selectedBeautician.qualification || "N/A"}
                  </h4>
                </div>

                <div className="beautician-info-box full">
                  <label>BIO</label>
                  <h4>
                    {selectedBeautician.bio || "N/A"}
                  </h4>
                </div>

                <div className="beautician-info-box full">
                  <label>SKILLS</label>
                  <h4>
                    {formatList(selectedBeautician.skills)}
                  </h4>
                </div>

                <div className="beautician-info-box full">
                  <label>CERTIFICATIONS</label>
                  <h4>
                    {formatList(selectedBeautician.certifications)}
                  </h4>
                </div>

                <div className="beautician-info-box">
                  <label>WORKING DAYS</label>
                  <h4>
                    {formatList(selectedBeautician.workingDays)}
                  </h4>
                </div>

                <div className="beautician-info-box">
                  <label>WORKING HOURS</label>
                  <h4>
                    {formatWorkingHours(
                      selectedBeautician.workingHours
                    )}
                  </h4>
                </div>

                <div className="beautician-info-box">
                  <label>JOINED DATE</label>
                  <h4>
                    {formatDate(selectedBeautician.createdAt)}
                  </h4>
                </div>

                <div className="beautician-info-box">
                  <label>ACCOUNT STATUS</label>
                  <span
                    className={`beautician-status-badge ${
                      selectedBeautician.status
                        ? "active"
                        : "inactive"
                    }`}
                  >
                    {selectedBeautician.status
                      ? "Active"
                      : "Inactive"}
                  </span>
                </div>

              </div>

              {/* FOOTER */}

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
              <div className="beautician-delete-icon">
                !
              </div>

              <h3>Delete Beautician?</h3>

              <p>
                Are you sure you want to delete{" "}
                <strong>
                  {deleteTarget.name || "this beautician"}
                </strong>
                ? This will remove the beautician from the active list.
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
          <div
            className={`beautician-toast ${toast.type}`}
            role="alert"
          >
            {toast.message}
          </div>
        )}

      </div>
    </>
  );
}
