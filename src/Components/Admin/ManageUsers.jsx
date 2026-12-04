
import { useState, useEffect } from "react";
import {
  GetAllUsers,
  ToggleUserStatus
} from "../../services/AdminService";

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedUser, setSelectedUser] = useState(null);
  const [updatingUsers, setUpdatingUsers] = useState([]);

  // GET ONLY CUSTOMER USERS
  const getUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await GetAllUsers();

      if (response.data.success) {
        const allUsers = response.data.data || [];

        const customerUsers = allUsers
          .filter((user) => Number(user.userType) === 2)
          .map((user) => ({
            ...user,
            status:
              user.status === true || user.status === "true"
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

  // TOGGLE USER STATUS
  const toggleStatus = async (id) => {
    const currentUser = users.find((user) => user._id === id);

    if (!currentUser || updatingUsers.includes(id)) return;

    const oldStatus = currentUser.status;
    const newStatus = !oldStatus;

    setUpdatingUsers((prev) => [...prev, id]);

    // INSTANT UI UPDATE
    setUsers((prevUsers) =>
      prevUsers.map((user) =>
        user._id === id
          ? { ...user, status: newStatus }
          : user
      )
    );

    setSelectedUser((prev) =>
      prev && prev._id === id
        ? { ...prev, status: newStatus }
        : prev
    );

    try {
      const response = await ToggleUserStatus({
        _id: id
      });

      if (!response.data.success) {
        throw new Error(
          response.data.message || "Status update failed"
        );
      }

      // HANDLE API RESPONSE
      const updatedUser = response.data.data || {};

      const finalStatus =
        updatedUser.status === undefined
          ? newStatus
          : (
              updatedUser.status === true ||
              updatedUser.status === "true"
            );

      // UPDATE USERS LIST
      setUsers((prevUsers) =>
        prevUsers.map((user) =>
          user._id === id
            ? {
                ...user,
                ...updatedUser,
                status: finalStatus
              }
            : user
        )
      );

      // UPDATE SELECTED USER
      setSelectedUser((prev) =>
        prev && prev._id === id
          ? {
              ...prev,
              ...updatedUser,
              status: finalStatus
            }
          : prev
      );

      // NO SUCCESS TOAST

    } catch (err) {
      console.error("Toggle User Status Error:", err);

      // RESTORE OLD STATUS
      setUsers((prevUsers) =>
        prevUsers.map((user) =>
          user._id === id
            ? { ...user, status: oldStatus }
            : user
        )
      );

      setSelectedUser((prev) =>
        prev && prev._id === id
          ? { ...prev, status: oldStatus }
          : prev
      );

      alert(
        err.response?.data?.message ||
        err.message ||
        "Unable to update user status"
      );

    } finally {
      setUpdatingUsers((prev) =>
        prev.filter((userId) => userId !== id)
      );
    }
  };

  // DELETE USER - LOCAL ONLY
  const deleteUser = (id) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      setUsers((prevUsers) =>
        prevUsers.filter((user) => user._id !== id)
      );

      if (selectedUser?._id === id) {
        setSelectedUser(null);
      }
    }
  };

  // DATE FORMAT
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  // SEARCH AND FILTER
  const filteredUsers = users.filter((user) => {
    const name = (user.name || "").toLowerCase();
    const email = (user.email || "").toLowerCase();
    const phone = String(user.phone || "");

    const matchesSearch =
      name.includes(search.toLowerCase()) ||
      email.includes(search.toLowerCase()) ||
      phone.includes(search);

    const matchesStatus =
      statusFilter === "All" ||
      (statusFilter === "Active" && user.status === true) ||
      (statusFilter === "Inactive" && user.status === false);

    return matchesSearch && matchesStatus;
  });

  // EYE ICON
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

  // TRASH ICON
  const TrashIcon = () => (
    <svg
      width="19"
      height="19"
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
    <div className="manage-users-page">

      <style>{`

        .manage-users-page {
          padding: 28px;
          min-height: 100vh;
          background: #faf7f2;
          color: #49372e;
          box-sizing: border-box;
        }

        /* HEADER */

        .users-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 25px;
        }

        .users-header h2 {
          margin: 0 0 8px;
          color: #654735;
          font-family: Georgia, serif;
        }

        .users-header p {
          margin: 0;
          color: #88796e;
          font-size: 14px;
        }

        /* STATISTICS */

        .users-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
          margin-bottom: 25px;
        }

        .users-stat-card {
          padding: 22px;
          background: white;
          border: 1px solid #eee5da;
          border-radius: 12px;
        }

        .users-stat-card p {
          margin: 0 0 12px;
          color: #88796e;
          font-size: 14px;
        }

        .users-stat-card h3 {
          margin: 0;
          color: #654735;
          font-size: 27px;
        }

        /* USERS CARD */

        .users-list-card {
          padding: 22px;
          background: white;
          border: 1px solid #eee5da;
          border-radius: 12px;
        }

        .users-list-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
          margin-bottom: 20px;
        }

        .users-list-top h3 {
          margin: 0;
          color: #654735;
        }

        .users-filters {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }

        .users-search,
        .users-filter {
          box-sizing: border-box;
          padding: 11px 12px;
          border: 1px solid #e3d8cb;
          border-radius: 7px;
          background: white;
          color: #49372e;
          font-size: 13px;
          outline: none;
        }

        .users-search {
          width: 270px;
          max-width: 100%;
        }

        .users-search:focus,
        .users-filter:focus {
          border-color: #6B4F3A;
          box-shadow: 0 0 0 3px rgba(107, 79, 58, 0.12);
        }

        /* TABLE */

        .users-table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        .users-table {
          width: 100%;
          min-width: 850px;
          border-collapse: collapse;
        }

        .users-table th,
        .users-table td {
          padding: 15px 12px;
          border-bottom: 1px solid #f0e9e1;
          text-align: left;
          font-size: 13px;
          vertical-align: middle;
        }

        .users-table th {
          background: #fcfaf7;
          color: #88796e;
          font-weight: 600;
        }

        .user-avatar {
          display: inline-flex;
          width: 34px;
          height: 34px;
          align-items: center;
          justify-content: center;
          margin-right: 9px;
          border-radius: 50%;
          background: #f3e7d8;
          color: #654735;
          font-weight: 600;
        }

        /* STATUS TOGGLE */

        .user-toggle-wrapper {
          display: flex;
          align-items: center;
        }

        .user-toggle {
          position: relative;
          display: inline-block;
          width: 44px;
          height: 24px;
          flex-shrink: 0;
          cursor: pointer;
        }

        .user-toggle input {
          position: absolute;
          width: 1px;
          height: 1px;
          opacity: 0;
          pointer-events: none;
        }

        .user-toggle-slider {
          position: absolute;
          inset: 0;
          background: #c9c1b9;
          border-radius: 30px;
          transition: background 0.25s ease;
          cursor: pointer;
        }

        .user-toggle-slider::before {
          content: "";
          position: absolute;
          width: 18px;
          height: 18px;
          left: 3px;
          top: 3px;
          background: #ffffff;
          border-radius: 50%;
          transition: transform 0.25s ease;
          box-shadow: 0 1px 3px rgba(0,0,0,0.15);
          pointer-events: none;
        }

        /* ACTIVE - DARK BROWN */

        .user-toggle input:checked + .user-toggle-slider {
          background: #6B4F3A;
        }

        .user-toggle input:checked + .user-toggle-slider::before {
          transform: translateX(20px);
        }

        .user-toggle input:focus-visible + .user-toggle-slider {
          outline: 2px solid #a77b45;
          outline-offset: 2px;
        }

        .user-toggle input:disabled + .user-toggle-slider {
          opacity: 0.6;
          cursor: not-allowed;
        }

        /* ACTION ICONS */

        .user-actions {
          display: flex;
          gap: 9px;
          align-items: center;
        }

        .user-action-btn {
          width: 48px;
          height: 40px;
          display: inline-flex;
          justify-content: center;
          align-items: center;
          border: none;
          border-radius: 9px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .user-view-btn {
          background: #f5e8d8;
          color: #654735;
        }

        .user-view-btn:hover {
          background: #ead5bc;
          transform: translateY(-2px);
        }

        .user-delete-btn {
          background: #fde7e7;
          color: #dc2626;
        }

        .user-delete-btn:hover {
          background: #fbcaca;
          transform: translateY(-2px);
        }

        .user-action-btn:focus-visible {
          outline: 2px solid #a77b45;
          outline-offset: 3px;
        }

        .users-empty {
          padding: 35px !important;
          text-align: center !important;
          color: #88796e;
        }

        /* USER MODAL */

        .user-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: #0007;
        }

        .user-modal {
          width: 100%;
          max-width: 420px;
          padding: 25px;
          border-radius: 12px;
          background: white;
          box-sizing: border-box;
        }

        .user-modal h3 {
          color: #654735;
          font-family: Georgia, serif;
        }

        .user-modal p {
          font-size: 14px;
          margin: 12px 0;
        }

        .user-modal-close {
          padding: 10px 16px;
          border: none;
          border-radius: 6px;
          background: #76543e;
          color: white;
          cursor: pointer;
        }

        @media (max-width: 700px) {
          .manage-users-page {
            padding: 16px;
          }

          .users-stats {
            grid-template-columns: 1fr;
          }

          .users-list-card {
            padding: 15px;
          }

          .users-filters {
            width: 100%;
          }

          .users-search {
            width: 100%;
          }

          .users-filter {
            flex: 1;
          }
        }

      `}</style>

      {/* HEADER */}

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
          <h3>
            {users.filter((user) => user.status === true).length}
          </h3>
        </div>

        <div className="users-stat-card">
          <p>Inactive Users</p>
          <h3>
            {users.filter((user) => user.status === false).length}
          </h3>
        </div>

      </div>

      {/* USERS TABLE */}

      <div className="users-list-card">

        <div className="users-list-top">
          <h3>All Users</h3>

          <div className="users-filters">

            <input
              className="users-search"
              type="text"
              placeholder="Search name, email or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              className="users-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

          </div>
        </div>

        {/* USERS TABLE */}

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
                      <span className="user-avatar">
                        {(user.name || "U").charAt(0).toUpperCase()}
                      </span>
                      {user.name || "N/A"}
                    </td>

                    <td>{user.email || "N/A"}</td>

                    <td>{user.phone || "N/A"}</td>

                    <td>{formatDate(user.createdAt)}</td>

                    {/* STATUS TOGGLE */}

                    <td>
                      <div className="user-toggle-wrapper">
                        <label className="user-toggle">
                          <input
                            type="checkbox"
                            checked={user.status}
                            disabled={updatingUsers.includes(user._id)}
                            onChange={() => toggleStatus(user._id)}
                          />

                          <span className="user-toggle-slider"></span>
                        </label>
                      </div>
                    </td>

                    {/* VIEW AND DELETE ICONS */}

                    <td>
                      <div className="user-actions">

                        <button
                          type="button"
                          className="user-action-btn user-view-btn"
                          onClick={() => setSelectedUser(user)}
                          title="View User"
                          aria-label="View User"
                        >
                          <EyeIcon />
                        </button>

                        <button
                          type="button"
                          className="user-action-btn user-delete-btn"
                          onClick={() => deleteUser(user._id)}
                          title="Delete User"
                          aria-label="Delete User"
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
            onClick={(e) => e.stopPropagation()}
          >

            <h3>User Details</h3>

            <p>
              <strong>Name:</strong> {selectedUser.name || "N/A"}
            </p>

            <p>
              <strong>Email:</strong> {selectedUser.email || "N/A"}
            </p>

            <p>
              <strong>Phone:</strong> {selectedUser.phone || "N/A"}
            </p>

            <p>
              <strong>Joined:</strong> {formatDate(selectedUser.createdAt)}
            </p>

            <p>
              <strong>Status:</strong>
              {selectedUser.status ? " Active" : " Inactive"}
            </p>

            <button
              type="button"
              className="user-modal-close"
              onClick={() => setSelectedUser(null)}
            >
              Close
            </button>

          </div>
        </div>
      )}

    </div>
  );
}
