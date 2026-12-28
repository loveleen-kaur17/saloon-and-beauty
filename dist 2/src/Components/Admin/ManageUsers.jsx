
import { useState, useEffect } from "react";
import {
  GetAllUsers,
  ToggleUserStatus,
  DeleteUser
} from "../../services/AdminService";

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedUser, setSelectedUser] = useState(null);
  const [updatingUsers, setUpdatingUsers] = useState([]);
  const [toast, setToast] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // CENTER TOAST
  const showToast = (type, message) => {
    setToast({ type, message });
  };

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast(null);
    }, 2500);

    return () => clearTimeout(timer);
  }, [toast]);

  // GET USERS
  const getUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await GetAllUsers();

      if (response.data.success) {
        const customerUsers = (response.data.data || [])
          .filter(user => Number(user.userType) === 2)
          .map(user => ({
            ...user,
            status: user.status === true || user.status === "true"
          }));

        setUsers(customerUsers);
      } else {
        setError(response.data.message || "Unable to load users");
      }
    } catch (err) {
      console.error("Get Users Error:", err);
      setError(
        err.response?.data?.message ||
        "Something went wrong while loading users."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getUsers();
  }, []);

  // TOGGLE STATUS
  const toggleStatus = async (id) => {
    const currentUser = users.find(user => user._id === id);

    if (!currentUser || updatingUsers.includes(id)) return;

    const oldStatus = currentUser.status;
    const newStatus = !oldStatus;

    setUpdatingUsers(prev => [...prev, id]);

    setUsers(prev =>
      prev.map(user =>
        user._id === id ? { ...user, status: newStatus } : user
      )
    );

    setSelectedUser(prev =>
      prev?._id === id ? { ...prev, status: newStatus } : prev
    );

    try {
      const response = await ToggleUserStatus({ _id: id });

      if (!response.data.success) {
        throw new Error(response.data.message || "Status update failed");
      }

      const updatedUser = response.data.data || {};
      const finalStatus =
        updatedUser.status === undefined
          ? newStatus
          : updatedUser.status === true ||
            updatedUser.status === "true";

      setUsers(prev =>
        prev.map(user =>
          user._id === id
            ? { ...user, ...updatedUser, status: finalStatus }
            : user
        )
      );

      setSelectedUser(prev =>
        prev?._id === id
          ? { ...prev, ...updatedUser, status: finalStatus }
          : prev
      );

      showToast(
        "success",
        `User ${finalStatus ? "activated" : "deactivated"} successfully`
      );
    } catch (err) {
      setUsers(prev =>
        prev.map(user =>
          user._id === id ? { ...user, status: oldStatus } : user
        )
      );

      setSelectedUser(prev =>
        prev?._id === id ? { ...prev, status: oldStatus } : prev
      );

      showToast(
        "error",
        err.response?.data?.message ||
        err.message ||
        "Unable to update user status"
      );
    } finally {
      setUpdatingUsers(prev => prev.filter(userId => userId !== id));
    }
  };

  // DELETE USER - BACKEND API
  const deleteUser = async () => {
    if (!deleteTarget || deleting) return;

    try {
      setDeleting(true);

      const response = await DeleteUser({
        _id: deleteTarget._id
      });

      if (!response.data.success) {
        throw new Error(response.data.message || "Delete failed");
      }

      setUsers(prev =>
        prev.filter(user => user._id !== deleteTarget._id)
      );

      if (selectedUser?._id === deleteTarget._id) {
        setSelectedUser(null);
      }

      setDeleteTarget(null);
      showToast("success", "User deleted successfully");
    } catch (err) {
      showToast(
        "error",
        err.response?.data?.message ||
        err.message ||
        "Unable to delete user"
      );
    } finally {
      setDeleting(false);
    }
  };

  // DATE FORMAT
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

  // SEARCH AND FILTER
  const filteredUsers = users.filter(user => {
    const searchText = search.toLowerCase().trim();

    const matchesSearch = [
      user.name,
      user.email,
      user.phone
    ].some(value =>
      String(value || "").toLowerCase().includes(searchText)
    );

    const matchesStatus =
      statusFilter === "All" ||
      (statusFilter === "Active" && user.status) ||
      (statusFilter === "Inactive" && !user.status);

    return matchesSearch && matchesStatus;
  });

  const activeUsers = users.filter(user => user.status).length;
  const inactiveUsers = users.length - activeUsers;

  const EyeIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );

  const TrashIcon = () => (
    <svg width="19" height="19" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="m19 6-1 14H6L5 6" />
      <path d="M10 11v5M14 11v5" />
    </svg>
  );

  return (
    <>
      <style>{`
        .manage-users-page,
        .manage-users-page * {
          box-sizing: border-box;
        }

        .manage-users-page {
          width: 100%;
          min-height: 100vh;
          padding: 25px;
          background: #faf7f2;
          color: #49372e;
          font-family: Arial, sans-serif;
        }

        .users-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 25px;
        }

        .users-header h2 {
          margin: 0 0 8px;
          font-size: 27px;
          color: #49372e;
        }

        .users-header p {
          margin: 0;
          color: #88766a;
          font-size: 14px;
        }

        .users-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
          margin-bottom: 25px;
        }

        .users-stat-card,
        .users-list-card {
          padding: 22px;
          background: #fff;
          border: 1px solid #eee3d5;
          border-radius: 12px;
          box-shadow: 0 3px 12px rgba(73,55,46,.05);
        }

        .users-stat-card p {
          margin: 0 0 10px;
          color: #88766a;
          font-size: 14px;
        }

        .users-stat-card h3 {
          margin: 0;
          color: #a77b45;
          font-size: 28px;
        }

        .users-list-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 14px;
          margin-bottom: 20px;
        }

        .users-list-top h3 {
          margin: 0;
          font-size: 19px;
          color: #49372e;
        }

        .users-filters {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          flex: 1;
          flex-wrap: wrap;
          gap: 12px;
        }

        .users-search-wrap {
          position: relative;
          width: 280px;
          max-width: 100%;
        }

        .users-search-icon {
          position: absolute;
          left: 13px;
          top: 50%;
          transform: translateY(-50%);
          color: #a28b76;
          pointer-events: none;
        }

        .users-search,
        .users-filter {
          height: 43px;
          padding: 0 12px;
          border: 1px solid #e4d8ca;
          border-radius: 8px;
          background: #fffdf9;
          color: #49372e;
          font-size: 13px;
          outline: none;
        }

        .users-search {
          width: 100%;
          padding-left: 39px;
        }

        .users-search:focus,
        .users-filter:focus {
          border-color: #a77b45;
          box-shadow: 0 0 0 3px rgba(167,123,69,.12);
        }

        .users-filter {
          width: 165px;
          cursor: pointer;
        }

        .users-table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        .users-table {
          width: 100%;
          min-width: 850px;
          border-collapse: collapse;
          text-align: left;
        }

        .users-table thead {
          background: #eee3d5;
        }

        .users-table th {
          padding: 15px 12px;
          color: #5a4232;
          font-size: 13px;
          white-space: nowrap;
        }

        .users-table td {
          padding: 15px 12px;
          border-bottom: 1px solid #f0e8df;
          color: #625247;
          font-size: 13px;
          vertical-align: middle;
        }

        .users-table tbody tr:hover {
          background: #fdfaf6;
        }

        .user-name-cell {
          display: flex;
          align-items: center;
          white-space: nowrap;
        }

        .user-avatar,
        .user-modal-avatar {
          display: inline-flex;
          width: 35px;
          height: 35px;
          flex-shrink: 0;
          align-items: center;
          justify-content: center;
          margin-right: 10px;
          border-radius: 50%;
          background: #f3e7d8;
          color: #654735;
          font-weight: 700;
        }

        .user-name-btn {
          border: none;
          padding: 5px 0;
          background: transparent;
          color: #654735;
          font: inherit;
          font-weight: 700;
          cursor: pointer;
        }

        .user-name-btn:hover {
          color: #a77b45;
          text-decoration: underline;
        }

        .user-toggle {
          position: relative;
          display: inline-block;
          width: 44px;
          height: 24px;
          cursor: pointer;
        }

        .user-toggle input {
          position: absolute;
          width: 1px;
          height: 1px;
          opacity: 0;
        }

        .user-toggle-slider {
          position: absolute;
          inset: 0;
          background: #c9c1b9;
          border-radius: 30px;
          transition: .25s;
        }

        .user-toggle-slider::before {
          content: "";
          position: absolute;
          width: 18px;
          height: 18px;
          left: 3px;
          top: 3px;
          background: white;
          border-radius: 50%;
          transition: .25s;
          box-shadow: 0 1px 3px rgba(0,0,0,.15);
        }

        .user-toggle input:checked + .user-toggle-slider {
          background: #6b4f3a;
        }

        .user-toggle input:checked + .user-toggle-slider::before {
          transform: translateX(20px);
        }

        .user-toggle input:disabled + .user-toggle-slider {
          opacity: .6;
          cursor: not-allowed;
        }

        .user-actions {
          display: flex;
          gap: 9px;
          align-items: center;
        }

        .user-action-btn {
          width: 42px;
          height: 39px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: none;
          border-radius: 9px;
          cursor: pointer;
          transition: .2s;
        }

        .user-view-btn {
          background: #f5e8d8;
          color: #654735;
        }

        .user-delete-btn {
          background: #fde7e7;
          color: #dc2626;
        }

        .user-view-btn:hover,
        .user-delete-btn:hover {
          transform: translateY(-2px);
        }

        .user-delete-btn:hover {
          background: #fbcaca;
        }

        .users-empty {
          padding: 35px !important;
          text-align: center;
          color: #88766a !important;
        }

        /* CENTER TOAST + BLURRED BACKGROUND */
        .center-toast-overlay {
          position: fixed;
          inset: 0;
          z-index: 10000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: rgba(35, 25, 19, .28);
          backdrop-filter: blur(7px);
          -webkit-backdrop-filter: blur(7px);
          animation: overlayFade .2s ease;
        }

        .center-toast {
          width: 100%;
          max-width: 370px;
          padding: 25px 25px 22px;
          text-align: center;
          background: #fffdf9;
          border: 1px solid #eadccc;
          border-radius: 17px;
          box-shadow: 0 18px 55px rgba(45, 30, 20, .22);
          animation: toastAppear .28s ease;
        }

        .toast-icon {
          width: 55px;
          height: 55px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 13px;
          border-radius: 50%;
          font-size: 27px;
          font-weight: 700;
        }

        .toast-icon.success {
          color: #28743a;
          background: #e6f5e9;
        }

        .toast-icon.error {
          color: #c03939;
          background: #fdeaea;
        }

        .center-toast h3 {
          margin: 0 0 8px;
          color: #49372e;
          font-size: 20px;
        }

        .center-toast p {
          margin: 0;
          color: #88766a;
          font-size: 14px;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .toast-close-btn {
          margin-top: 19px;
          padding: 9px 27px;
          border: none;
          border-radius: 8px;
          background: #6b4f3a;
          color: white;
          font-weight: 600;
          cursor: pointer;
        }

        .toast-close-btn:hover {
          background: #a77b45;
        }

        @keyframes overlayFade {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes toastAppear {
          from {
            opacity: 0;
            transform: translateY(12px) scale(.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        /* DELETE CONFIRMATION */
        .delete-confirm-icon {
          width: 55px;
          height: 55px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 13px;
          border-radius: 50%;
          background: #fdeaea;
          color: #c03939;
        }

        .delete-confirm-actions {
          display: flex;
          justify-content: center;
          gap: 10px;
          margin-top: 21px;
        }

        .delete-confirm-actions button {
          min-width: 105px;
          padding: 10px 16px;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
        }

        .delete-cancel-btn {
          background: #eee3d5;
          color: #654735;
        }

        .delete-confirm-btn {
          background: #c03939;
          color: white;
        }

        .delete-confirm-btn:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        /* USER DETAILS MODAL */
        .user-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 9998;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 15px;
          background: rgba(45,32,24,.55);
          backdrop-filter: blur(4px);
        }

        .user-modal {
          width: 100%;
          max-width: 500px;
          max-height: 85vh;
          overflow-y: auto;
          padding: 20px;
          background: #fffdf9;
          border: 1px solid #eadccc;
          border-radius: 15px;
          box-shadow: 0 12px 35px rgba(40,25,15,.2);
        }

        .user-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 17px;
        }

        .user-modal-heading {
          margin: 0;
          color: #634936;
          font-size: 19px;
        }

        .user-modal-subtitle {
          margin: 5px 0 0;
          color: #9b8776;
          font-size: 11px;
        }

        .user-modal-x {
          width: 32px;
          height: 32px;
          border: none;
          border-radius: 50%;
          background: #f4e9dc;
          color: #634936;
          font-size: 21px;
          cursor: pointer;
        }

        .user-modal-profile {
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 13px;
          margin-bottom: 13px;
          background: #fffaf4;
          border: 1px solid #eee2d4;
          border-radius: 10px;
        }

        .user-modal-avatar {
          width: 48px;
          height: 48px;
          margin: 0;
          font-size: 19px;
        }

        .user-modal-profile-name {
          margin: 0 0 4px;
          color: #49372e;
          font-size: 15px;
          font-weight: 700;
        }

        .user-modal-profile-email {
          margin: 0;
          color: #9b8776;
          font-size: 12px;
          overflow-wrap: anywhere;
        }

        .user-modal-details {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }

        .user-detail-box {
          min-width: 0;
          padding: 12px;
          background: #fffaf4;
          border: 1px solid #eee2d4;
          border-radius: 10px;
        }

        .user-detail-box.full-width {
          grid-column: 1 / -1;
        }

        .user-detail-label {
          display: block;
          margin-bottom: 6px;
          color: #a28b76;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: .7px;
          text-transform: uppercase;
        }

        .user-detail-value {
          display: block;
          color: #49372e;
          font-size: 14px;
          font-weight: 600;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .user-modal-status {
          display: inline-flex;
          padding: 5px 11px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 700;
        }

        .user-modal-status.active {
          color: #28743a;
          background: #e6f5e9;
        }

        .user-modal-status.inactive {
          color: #c03939;
          background: #fdeaea;
        }

        .user-modal-footer {
          display: flex;
          justify-content: flex-end;
          margin-top: 16px;
        }

        .user-modal-close {
          padding: 9px 23px;
          border: none;
          border-radius: 7px;
          background: #6b4f3a;
          color: white;
          cursor: pointer;
        }

        @media (max-width: 768px) {
          .manage-users-page { padding: 18px; }
          .users-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .users-list-top {
            align-items: flex-start;
            flex-direction: column;
          }
          .users-filters {
            width: 100%;
            justify-content: flex-start;
          }
          .users-search-wrap {
            flex: 1;
            width: auto;
          }
        }

        @media (max-width: 480px) {
          .manage-users-page { padding: 12px; }
          .users-header h2 { font-size: 22px; }
          .users-stats { grid-template-columns: 1fr; }
          .users-list-card { padding: 14px; }
          .users-filters {
            flex-direction: column;
            align-items: stretch;
          }
          .users-search-wrap,
          .users-filter { width: 100%; }
          .user-modal { padding: 15px; }
        }
      `}</style>

      <div className="manage-users-page">
        <div className="users-header">
          <div>
            <h2>Manage Users</h2>
            <p>View and manage your salon customers.</p>
          </div>
        </div>

        {/* STATISTICS */}
        <div className="users-stats">
          <div className="users-stat-card">
            <p>Total Users</p>
            <h3>{users.length}</h3>
          </div>

          <div className="users-stat-card">
            <p>Active Users</p>
            <h3>{activeUsers}</h3>
          </div>

          <div className="users-stat-card">
            <p>Inactive Users</p>
            <h3>{inactiveUsers}</h3>
          </div>
        </div>

        {/* USERS TABLE */}
        <div className="users-list-card">
          <div className="users-list-top">
            <h3>All Users</h3>

            <div className="users-filters">
              <div className="users-search-wrap">
                <span className="users-search-icon">⌕</span>
                <input
                  className="users-search"
                  type="text"
                  placeholder="Search name, email or phone..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>

              <select
                className="users-filter"
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="users-table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th>No.</th>
                  <th>User Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Joined Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" className="users-empty">
                      Loading users...
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan="7" className="users-empty">
                      {error}
                    </td>
                  </tr>
                ) : filteredUsers.length > 0 ? (
                  filteredUsers.map((user, index) => (
                    <tr key={user._id}>
                      <td>{index + 1}</td>

                      <td>
                        <div className="user-name-cell">
                          <span className="user-avatar">
                            {(user.name || "U").charAt(0).toUpperCase()}
                          </span>

                          <button
                            type="button"
                            className="user-name-btn"
                            onClick={() => setSelectedUser(user)}
                          >
                            {user.name || "N/A"}
                          </button>
                        </div>
                      </td>

                      <td>{user.email || "N/A"}</td>
                      <td>{user.phone || "N/A"}</td>
                      <td>{formatDate(user.createdAt)}</td>

                      <td>
                        <label className="user-toggle">
                          <input
                            type="checkbox"
                            checked={user.status}
                            disabled={updatingUsers.includes(user._id)}
                            onChange={() => toggleStatus(user._id)}
                          />
                          <span className="user-toggle-slider" />
                        </label>
                      </td>

                      <td>
                        <div className="user-actions">
                          <button
                            type="button"
                            className="user-action-btn user-view-btn"
                            onClick={() => setSelectedUser(user)}
                            title="View User"
                          >
                            <EyeIcon />
                          </button>

                          <button
                            type="button"
                            className="user-action-btn user-delete-btn"
                            onClick={() => setDeleteTarget(user)}
                            title="Delete User"
                          >
                            <TrashIcon />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="users-empty">
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* USER DETAILS MODAL */}
        {selectedUser && (
          <div
            className="user-modal-backdrop"
            onClick={() => setSelectedUser(null)}
          >
            <div
              className="user-modal"
              role="dialog"
              aria-modal="true"
              onClick={e => e.stopPropagation()}
            >
              <div className="user-modal-header">
                <div>
                  <h3 className="user-modal-heading">User Details</h3>
                  <p className="user-modal-subtitle">
                    Beauty &amp; Glow | Customer Information
                  </p>
                </div>

                <button
                  type="button"
                  className="user-modal-x"
                  onClick={() => setSelectedUser(null)}
                >
                  &times;
                </button>
              </div>

              <div className="user-modal-profile">
                <div className="user-modal-avatar">
                  {(selectedUser.name || "U").charAt(0).toUpperCase()}
                </div>

                <div>
                  <p className="user-modal-profile-name">
                    {selectedUser.name || "N/A"}
                  </p>
                  <p className="user-modal-profile-email">
                    {selectedUser.email || "N/A"}
                  </p>
                </div>
              </div>

              <div className="user-modal-details">
                <div className="user-detail-box">
                  <span className="user-detail-label">Customer Name</span>
                  <span className="user-detail-value">
                    {selectedUser.name || "N/A"}
                  </span>
                </div>

                <div className="user-detail-box">
                  <span className="user-detail-label">Phone Number</span>
                  <span className="user-detail-value">
                    {selectedUser.phone || "N/A"}
                  </span>
                </div>

                <div className="user-detail-box full-width">
                  <span className="user-detail-label">Email Address</span>
                  <span className="user-detail-value">
                    {selectedUser.email || "N/A"}
                  </span>
                </div>

                <div className="user-detail-box">
                  <span className="user-detail-label">Joined Date</span>
                  <span className="user-detail-value">
                    {formatDate(selectedUser.createdAt)}
                  </span>
                </div>

                <div className="user-detail-box">
                  <span className="user-detail-label">Gender</span>
                  <span className="user-detail-value">
                    {selectedUser.gender || "N/A"}
                  </span>
                </div>

                <div className="user-detail-box">
                  <span className="user-detail-label">Account Status</span>
                  <span className={`user-modal-status ${
                    selectedUser.status ? "active" : "inactive"
                  }`}>
                    {selectedUser.status ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>

              <div className="user-modal-footer">
                <button
                  type="button"
                  className="user-modal-close"
                  onClick={() => setSelectedUser(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* CENTER DELETE CONFIRMATION */}
        {deleteTarget && (
          <div className="center-toast-overlay">
            <div className="center-toast">
              <div className="delete-confirm-icon">
                <TrashIcon />
              </div>

              <h3>Delete User?</h3>
              <p>
                Are you sure you want to delete{" "}
                <strong>{deleteTarget.name || "this user"}</strong>?
                This action will remove the user from the list.
              </p>

              <div className="delete-confirm-actions">
                <button
                  type="button"
                  className="delete-cancel-btn"
                  disabled={deleting}
                  onClick={() => setDeleteTarget(null)}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="delete-confirm-btn"
                  disabled={deleting}
                  onClick={deleteUser}
                >
                  {deleting ? "Deleting..." : "Yes, Delete"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* CENTER SUCCESS / ERROR TOAST */}
        {toast && (
          <div className="center-toast-overlay">
            <div className="center-toast">
              <div className={`toast-icon ${toast.type}`}>
                {toast.type === "success" ? "✓" : "!"}
              </div>

              <h3>
                {toast.type === "success" ? "Success!" : "Oops!"}
              </h3>

              <p>{toast.message}</p>

              <button
                type="button"
                className="toast-close-btn"
                onClick={() => setToast(null)}
              >
                Okay
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
