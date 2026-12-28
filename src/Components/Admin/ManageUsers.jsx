import { useState, useEffect } from "react";
import {
  Users,
  CheckCircle2,
  XCircle,
  Search,
  Eye,
  Trash2
} from "lucide-react";
import {
  GetAllUsers,
  ToggleUserStatus,
  DeleteUser
} from "../../services/AdminService";
import Pagination from "../Common/Pagination";

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;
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
          .filter((user) => Number(user.userType) === 2)
          .map((user) => ({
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
    const currentUser = users.find((user) => user._id === id);

    if (!currentUser || updatingUsers.includes(id)) return;

    const oldStatus = currentUser.status;
    const newStatus = !oldStatus;

    setUpdatingUsers((prev) => [...prev, id]);

    setUsers((prev) =>
      prev.map((user) =>
        user._id === id ? { ...user, status: newStatus } : user
      )
    );

    setSelectedUser((prev) =>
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
          : updatedUser.status === true || updatedUser.status === "true";

      setUsers((prev) =>
        prev.map((user) =>
          user._id === id
            ? { ...user, ...updatedUser, status: finalStatus }
            : user
        )
      );

      setSelectedUser((prev) =>
        prev?._id === id
          ? { ...prev, ...updatedUser, status: finalStatus }
          : prev
      );

      showToast(
        "success",
        `User ${finalStatus ? "activated" : "deactivated"} successfully`
      );
    } catch (err) {
      setUsers((prev) =>
        prev.map((user) =>
          user._id === id ? { ...user, status: oldStatus } : user
        )
      );

      setSelectedUser((prev) =>
        prev?._id === id ? { ...prev, status: oldStatus } : prev
      );

      showToast(
        "error",
        err.response?.data?.message ||
          err.message ||
          "Unable to update user status"
      );
    } finally {
      setUpdatingUsers((prev) => prev.filter((userId) => userId !== id));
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

      setUsers((prev) => prev.filter((user) => user._id !== deleteTarget._id));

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
  const filteredUsers = users.filter((user) => {
    const searchText = search.toLowerCase().trim();

    const matchesSearch = [user.name, user.email, user.phone].some((value) =>
      String(value || "")
        .toLowerCase()
        .includes(searchText)
    );

    const matchesStatus =
      statusFilter === "All" ||
      (statusFilter === "Active" && user.status) ||
      (statusFilter === "Inactive" && !user.status);

    return matchesSearch && matchesStatus;
  });

  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const activeUsers = users.filter((user) => user.status).length;
  const inactiveUsers = users.length - activeUsers;

  return (
    <>
      <style>{`
        .user-name-cell {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .user-avatar {
          width: 34px;
          height: 34px;
          flex-shrink: 0;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: linear-gradient(135deg, #FDF0D6 0%, #F5E0BB 100%);
          color: #48240D;
          font-weight: 700;
          font-size: 13px;
          border: 1px solid rgba(214, 160, 75, 0.35);
        }

        .user-name-btn {
          padding: 0;
          border: none;
          background: transparent;
          font: inherit;
          text-align: left;
          cursor: pointer;
        }

        .user-name-btn:hover {
          text-decoration: underline;
        }

        /* CENTER TOAST + MODALS */
        .center-toast-overlay {
          position: fixed;
          inset: 0;
          z-index: 10000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: rgba(24, 12, 5, 0.56);
          backdrop-filter: blur(5px);
        }

        .center-toast {
          width: 100%;
          max-width: 380px;
          padding: 26px 24px 22px;
          text-align: center;
          background: var(--adm-surface);
          border: 1px solid var(--adm-border-strong);
          border-radius: 18px;
          box-shadow: 0 22px 55px rgba(24, 10, 3, 0.3);
          color: var(--adm-text);
          animation: admFadeUp 0.25s ease both;
        }

        .toast-icon,
        .delete-confirm-icon {
          width: 54px;
          height: 54px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 14px;
          border-radius: 50%;
          font-size: 25px;
          font-weight: 700;
        }

        .toast-icon.success {
          color: var(--adm-success-text);
          background: var(--adm-success-bg);
        }

        .toast-icon.error,
        .delete-confirm-icon {
          color: var(--adm-danger-text);
          background: var(--adm-danger-bg);
        }

        .center-toast h3 {
          margin: 0 0 8px;
          color: var(--adm-text-strong);
          font-size: 21px;
        }

        .center-toast p {
          margin: 0;
          color: var(--adm-muted);
          font-size: 13.5px;
          line-height: 1.55;
        }

        .toast-close-btn {
          margin-top: 18px;
          height: 38px;
          padding: 0 24px;
          border: none;
          border-radius: 10px;
          background: var(--adm-primary-btn);
          color: var(--adm-primary-btn-text);
          font-weight: 700;
          cursor: pointer;
        }

        .delete-confirm-actions {
          display: flex;
          justify-content: center;
          gap: 10px;
          margin-top: 20px;
        }

        .delete-cancel-btn,
        .delete-confirm-btn {
          height: 39px;
          padding: 0 18px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }

        .delete-cancel-btn {
          border: 1px solid var(--adm-border);
          background: var(--adm-surface-alt);
          color: var(--adm-text-strong);
        }

        .delete-confirm-btn {
          border: none;
          background: #BA3740;
          color: #fff;
        }

        .user-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
          background: rgba(24, 12, 5, 0.56);
          backdrop-filter: blur(5px);
        }

        .user-modal {
          width: 100%;
          max-width: 500px;
          max-height: 86vh;
          overflow-y: auto;
          padding: 24px;
          background: var(--adm-surface);
          border: 1px solid var(--adm-border-strong);
          border-radius: 18px;
          box-shadow: 0 24px 60px rgba(24, 10, 3, 0.3);
          color: var(--adm-text);
          animation: admFadeUp 0.25s ease both;
        }

        .user-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .user-modal-heading {
          margin: 0;
          font-size: 22px;
          color: var(--adm-text-strong);
        }

        .user-modal-subtitle {
          margin: 3px 0 0;
          font-size: 12px;
          color: var(--adm-muted);
        }

        .user-modal-x {
          width: 34px;
          height: 34px;
          border: 1px solid var(--adm-border);
          border-radius: 50%;
          background: var(--adm-surface-alt);
          color: var(--adm-text-strong);
          font-size: 20px;
          cursor: pointer;
        }

        .user-modal-profile {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 13px;
          background: var(--adm-surface-alt);
          border: 1px solid var(--adm-border);
          border-radius: 12px;
          margin-bottom: 14px;
        }

        .user-modal-avatar {
          width: 46px;
          height: 46px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #F0CB8B, #D6A04B);
          color: #321707;
          font-weight: 800;
          font-size: 18px;
          flex-shrink: 0;
        }

        .user-modal-profile-name {
          margin: 0 0 2px;
          color: var(--adm-text-strong);
          font-size: 15px;
          font-weight: 700;
        }

        .user-modal-profile-email {
          margin: 0;
          color: var(--adm-muted);
          font-size: 12.5px;
        }

        .user-modal-details {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }

        .user-detail-box {
          padding: 11px 12px;
          background: var(--adm-surface-alt);
          border: 1px solid var(--adm-border);
          border-radius: 10px;
        }

        .user-detail-box.full-width {
          grid-column: 1 / -1;
        }

        .user-detail-label {
          display: block;
          margin-bottom: 4px;
          color: var(--adm-muted);
          font-size: 10.5px;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }

        .user-detail-value {
          display: block;
          color: var(--adm-text-strong);
          font-size: 13.5px;
          font-weight: 600;
          overflow-wrap: anywhere;
        }

        .user-modal-status {
          display: inline-flex;
          padding: 4px 11px;
          border-radius: 999px;
          font-size: 11.5px;
          font-weight: 700;
        }

        .user-modal-status.active {
          color: var(--adm-success-text);
          background: var(--adm-success-bg);
        }

        .user-modal-status.inactive {
          color: var(--adm-danger-text);
          background: var(--adm-danger-bg);
        }

        .user-modal-footer {
          display: flex;
          justify-content: flex-end;
          margin-top: 16px;
        }

        .user-modal-close {
          height: 38px;
          padding: 0 22px;
          border: none;
          border-radius: 10px;
          background: var(--adm-primary-btn);
          color: var(--adm-primary-btn-text);
          font-weight: 700;
          cursor: pointer;
        }

        @media (max-width: 560px) {
          .user-modal-details {
            grid-template-columns: 1fr;
          }
          .user-detail-box.full-width {
            grid-column: auto;
          }
        }
      `}</style>

      <div className="manage-services-page">
        {/* HEADER — IDENTICAL TO SERVICES PAGE */}
        <div className="service-page-header">
          <div>
            <p>View and manage your salon customers.</p>
            <h2>Users</h2>
          </div>
        </div>

        {/* STATISTICS CARDS — IDENTICAL TO SERVICES PAGE */}
        <div className="service-stats">
          <div className="service-stat-card elora-stat-row">
            <div className="elora-stat-icon gold">
              <Users size={22} />
            </div>
            <div>
              <h3>{users.length}</h3>
              <p>Total Users</p>
            </div>
          </div>

          <div className="service-stat-card elora-stat-row">
            <div className="elora-stat-icon green">
              <CheckCircle2 size={22} />
            </div>
            <div>
              <h3>{activeUsers}</h3>
              <p>Active Users</p>
            </div>
          </div>

          <div className="service-stat-card elora-stat-row">
            <div className="elora-stat-icon blush">
              <XCircle size={22} />
            </div>
            <div>
              <h3>{inactiveUsers}</h3>
              <p>Inactive Users</p>
            </div>
          </div>
        </div>

        {/* SEARCH AND STATUS FILTER — IDENTICAL TO SERVICES BAR */}
        <div className="service-filter-bar">
          <div className="service-search-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search name, email or phone..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter users by status"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {/* USERS TABLE — IDENTICAL TO SERVICES TABLE */}
        <div className="service-table-wrapper">
          <table className="service-table" style={{ minWidth: "850px" }}>
            <thead>
              <tr>
                <th>#</th>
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
                  <td colSpan="7" className="service-no-data">
                    Loading users...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="7" className="service-no-data">
                    {error}
                  </td>
                </tr>
              ) : paginatedUsers.length > 0 ? (
                paginatedUsers.map((user, index) => {
                  const rowNum = (currentPage - 1) * pageSize + index + 1;
                  const active = Boolean(user.status);
                  return (
                    <tr key={user._id}>
                      <td>{rowNum}</td>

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
                        <div className="elora-status-group">
                          <label className="service-toggle">
                            <input
                              type="checkbox"
                              checked={active}
                              disabled={updatingUsers.includes(user._id)}
                              onChange={() => toggleStatus(user._id)}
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
                            onClick={() => setSelectedUser(user)}
                            title="View User"
                            aria-label="View User"
                          >
                            <Eye size={15} />
                          </button>

                          <button
                            type="button"
                            className="service-action-btn service-delete-btn"
                            onClick={() => setDeleteTarget(user)}
                            title="Delete User"
                            aria-label="Delete User"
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
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          totalItems={filteredUsers.length}
          pageSize={pageSize}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
          label="users"
          alwaysShow
        />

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
              onClick={(e) => e.stopPropagation()}
            >
              <div className="user-modal-header">
                <div>
                  <h3 className="user-modal-heading adm-serif">User Details</h3>
                  <p className="user-modal-subtitle">
                    Elora Beauty Academy | Customer Information
                  </p>
                </div>

                <button
                  type="button"
                  className="user-modal-x"
                  onClick={() => setSelectedUser(null)}
                  aria-label="Close modal"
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
                  <span
                    className={`user-modal-status ${
                      selectedUser.status ? "active" : "inactive"
                    }`}
                  >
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
                <Trash2 size={22} />
              </div>

              <h3 className="adm-serif">Delete User?</h3>
              <p>
                Are you sure you want to delete{" "}
                <strong>{deleteTarget.name || "this user"}</strong>? This
                action will remove the user from the list.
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

              <h3 className="adm-serif">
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
