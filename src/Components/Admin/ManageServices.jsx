
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  Zap,
  LayoutGrid,
  Search,
  Eye,
  Pencil,
  Trash2,
  Plus,
  Sparkles
} from "lucide-react";
import {
  AllServices,
  SoftDeleteService,
  ToggleServiceStatus
} from "../../services/AdminService";
import Pagination from "../Common/Pagination";
import { toast } from "react-toastify";

export default function ManageServices() {
  const [services, setServices] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedService, setSelectedService] = useState(null);

  // DELETE MODAL STATES
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // CENTER TOAST STATE
  const [centerToast, setCenterToast] = useState(null);

  // CENTER TOAST
  const showCenterToast = (type, message) => {
    setCenterToast({ type, message });

    setTimeout(() => {
      setCenterToast(null);
    }, 2500);
  };

  // FETCH SERVICES
  const fetchServices = async () => {
    try {
      setLoading(true);

      const res = await AllServices({});

      if (res.data.success) {
        // Only show non-deleted services
        const activeList = (res.data.data || []).filter(
          (item) => item.isDelete !== true
        );

        setServices(activeList);
      } else {
        toast.error(res.data.message || "Unable to fetch services");
      }
    } catch (error) {
      console.log(error);
      toast.error("Failed to load services");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  // STATUS CHECK
  const isActive = (status) => {
    return (
      status === true ||
      status === "true" ||
      status === "Active"
    );
  };

  // CATEGORY LIST
  const categories = [
    ...new Set(
      services
        .map((item) => item.category)
        .filter(Boolean)
    )
  ];

  // ACTIVE SERVICES
  const activeServices = services.filter((item) =>
    isActive(item.status)
  ).length;

  // SEARCH AND FILTER
  const filteredServices = services.filter((service) => {
    const searchText = search.toLowerCase().trim();

    const matchesSearch =
      (service.serviceName || "").toLowerCase().includes(searchText) ||
      (service.category || "").toLowerCase().includes(searchText);

    const matchesCategory =
      category === "All" || service.category === category;

    return matchesSearch && matchesCategory;
  });

  // TOGGLE STATUS
  const toggleStatus = async (service) => {
    if (updatingId === service._id) return;

    const oldStatus = isActive(service.status);
    const newStatus = !oldStatus;

    setUpdatingId(service._id);

    setServices((prev) =>
      prev.map((item) =>
        item._id === service._id
          ? { ...item, status: newStatus }
          : item
      )
    );

    setSelectedService((prev) =>
      prev?._id === service._id
        ? { ...prev, status: newStatus }
        : prev
    );

    try {
      const res = await ToggleServiceStatus({
        _id: service._id
      });

      if (!res.data.success) {
        throw new Error(res.data.message || "Status update failed");
      }

      const updatedStatus =
        res.data.data?.status !== undefined
          ? isActive(res.data.data.status)
          : newStatus;

      setServices((prev) =>
        prev.map((item) =>
          item._id === service._id
            ? {
                ...item,
                ...res.data.data,
                status: updatedStatus
              }
            : item
        )
      );

      setSelectedService((prev) =>
        prev?._id === service._id
          ? {
              ...prev,
              ...res.data.data,
              status: updatedStatus
            }
          : prev
      );

    } catch (error) {
      console.log(error);

      setServices((prev) =>
        prev.map((item) =>
          item._id === service._id
            ? { ...item, status: oldStatus }
            : item
        )
      );

      setSelectedService((prev) =>
        prev?._id === service._id
          ? { ...prev, status: oldStatus }
          : prev
      );

      toast.error(
        error.response?.data?.message ||
        error.message ||
        "Status update failed"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // OPEN DELETE CONFIRMATION
  const openDeleteModal = (service) => {
    setDeleteItem(service);
  };

  // DELETE SERVICE
  const deleteService = async () => {
    if (!deleteItem || deleting) return;

    try {
      setDeleting(true);

      const deletedId = deleteItem._id;

      const res = await SoftDeleteService({
        _id: deletedId
      });

      if (!res.data.success) {
        throw new Error(res.data.message || "Delete failed");
      }

      // REMOVE FROM FRONTEND AFTER BACKEND SUCCESS
      setServices((prev) =>
        prev.filter((item) => item._id !== deletedId)
      );

      // CLOSE DETAILS MODAL IF SAME SERVICE
      setSelectedService((prev) =>
        prev?._id === deletedId ? null : prev
      );

      // CLOSE DELETE MODAL
      setDeleteItem(null);

      showCenterToast(
        "success",
        "Service deleted successfully!"
      );

    } catch (error) {
      console.log(error);

      setDeleteItem(null);

      showCenterToast(
        "error",
        error.response?.data?.message ||
        error.message ||
        "Unable to delete service"
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <style>{`

        .manage-services-page {
          width: 100%;
          min-height: 100vh;
          padding: 25px;
          box-sizing: border-box;
          background: #faf7f2;
          color: #49372e;
          font-family: Arial, sans-serif;
        }

        .service-page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
          margin-bottom: 25px;
        }

        .service-page-header h2 {
          margin: 0 0 8px;
          font-size: 27px;
          color: #49372e;
        }

        .service-page-header p {
          margin: 0;
          color: #88766a;
          font-size: 14px;
        }

        .service-add-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 12px 20px;
          background: #a77b45;
          color: white;
          text-decoration: none;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          transition: 0.3s;
        }

        .service-add-btn:hover {
          background: #79552f;
          color: white;
          transform: translateY(-2px);
        }

        .service-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 20px;
          margin-bottom: 25px;
        }

        .service-stat-card {
          padding: 22px;
          background: white;
          border: 1px solid #eee3d5;
          border-radius: 13px;
          box-shadow: 0 3px 12px rgba(73,55,46,0.05);
        }

        .service-stat-card h3 {
          margin: 0 0 8px;
          color: #a77b45;
          font-size: 29px;
        }

        .service-stat-card p {
          margin: 0;
          color: #88766a;
          font-size: 14px;
        }

        .service-filter-bar {
          display: flex;
          gap: 15px;
          margin-bottom: 20px;
        }

        .service-filter-bar > input,
        .service-filter-bar select {
          height: 45px;
          padding: 0 14px;
          background: white;
          border: 1px solid #e4d8ca;
          border-radius: 8px;
          outline: none;
          color: #49372e;
          font-size: 14px;
          box-sizing: border-box;
        }

        .service-filter-bar > input {
          flex: 1;
          min-width: 0;
        }

        .service-filter-bar select {
          width: 210px;
          cursor: pointer;
        }

        .service-filter-bar > input:focus,
        .service-filter-bar select:focus {
          border-color: #6b4f3a;
        }

        .service-table-wrapper {
          width: 100%;
          overflow-x: auto;
          background: white;
          border: 1px solid #eee3d5;
          border-radius: 12px;
          box-shadow: 0 3px 12px rgba(73,55,46,0.05);
        }

        .service-table {
          width: 100%;
          min-width: 850px;
          border-collapse: collapse;
          text-align: left;
        }

        .service-table thead {
          background: #eee3d5;
        }

        .service-table th {
          padding: 16px 15px;
          color: #5a4232;
          font-size: 13px;
          font-weight: 700;
          white-space: nowrap;
        }

        .service-table td {
          padding: 16px 15px;
          border-bottom: 1px solid #f0e8df;
          color: #625247;
          font-size: 13px;
          vertical-align: middle;
        }

        .service-table tbody tr:last-child td {
          border-bottom: none;
        }

        .service-table tbody tr:hover {
          background: #fdfaf6;
        }

        .service-name-btn {
          padding: 0;
          border: none;
          background: transparent;
          color: #625247;
          font: inherit;
          font-weight: 500;
          text-align: left;
          cursor: pointer;
          transition: 0.2s;
        }

        .service-name-btn:hover {
          color: #a77b45;
          text-decoration: underline;
        }

        .service-toggle {
          position: relative;
          display: inline-block;
          width: 44px;
          height: 24px;
          cursor: pointer;
          user-select: none;
        }

        .service-toggle input {
          display: none;
        }

        .service-toggle-slider {
          position: absolute;
          inset: 0;
          background: #c9c1b9;
          border-radius: 30px;
          transition: 0.25s;
        }

        .service-toggle-slider::before {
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

        .service-toggle input:checked + .service-toggle-slider {
          background: #6b4f3a;
        }

        .service-toggle input:checked + .service-toggle-slider::before {
          transform: translateX(20px);
        }

        .service-toggle input:disabled + .service-toggle-slider {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .service-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .service-action-btn {
          width: 54px;
          height: 44px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          text-decoration: none;
          transition: 0.2s;
        }

        .service-edit-btn {
          background: #f5e8d8;
          color: #654735;
        }

        .service-edit-btn:hover {
          background: #ead5bc;
          transform: translateY(-2px);
        }

        .service-delete-btn {
          background: #fde7e7;
          color: #dc2626;
        }

        .service-delete-btn:hover {
          background: #fbcaca;
          transform: translateY(-2px);
        }

        .service-no-data {
          text-align: center !important;
          padding: 35px !important;
          color: #88766a !important;
        }

        /* SERVICE DETAILS MODAL */

        .service-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 15px;
          background: rgba(45,32,24,0.55);
          backdrop-filter: blur(4px);
        }

        .service-details-modal {
          width: 100%;
          max-width: 500px;
          max-height: 85vh;
          overflow-y: auto;
          padding: 20px;
          box-sizing: border-box;
          background: #fffdf9;
          border-radius: 15px;
          border: 1px solid #eadccc;
          box-shadow: 0 12px 35px rgba(40,25,15,0.2);
          animation: modalAppear 0.25s ease;
        }

        @keyframes modalAppear {
          from {
            opacity: 0;
            transform: scale(0.96);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .service-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 15px;
        }

        .service-modal-heading {
          font-size: 19px;
          color: #634936;
          font-weight: 700;
          margin: 0;
        }

        .service-modal-subtitle {
          font-size: 11px;
          color: #9b8776;
          margin: 4px 0 0;
        }

        .service-modal-close {
          width: 32px;
          height: 32px;
          border: none;
          border-radius: 50%;
          background: #f4e9dc;
          color: #634936;
          font-size: 21px;
          cursor: pointer;
          flex-shrink: 0;
        }

        .service-modal-close:hover {
          background: #6b4f3a;
          color: white;
        }

        .service-modal-image {
          width: 100%;
          height: 150px;
          object-fit: cover;
          border-radius: 11px;
          margin-bottom: 15px;
          display: block;
        }

        .service-modal-details {
          display: grid;
          grid-template-columns: repeat(2,minmax(0,1fr));
          gap: 10px;
        }

        .service-modal-detail {
          min-width: 0;
          padding: 12px;
          background: #fffaf4;
          border: 1px solid #eee2d4;
          border-radius: 10px;
          transition: 0.2s;
        }

        .service-modal-detail:hover {
          background: #f8eee1;
        }

        .service-modal-detail.full-width {
          grid-column: 1 / -1;
        }

        .service-modal-label {
          display: block;
          color: #a28b76;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.7px;
          margin-bottom: 6px;
          text-transform: uppercase;
        }

        .service-modal-value {
          display: block;
          color: #49372e;
          font-size: 14px;
          font-weight: 600;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .service-price-value {
          color: #a77b45;
          font-size: 17px;
          font-weight: 700;
        }

        .service-modal-status {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 11px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 700;
        }

        .service-modal-status.active {
          color: #28743a;
          background: #e6f5e9;
        }

        .service-modal-status.inactive {
          color: #c03939;
          background: #fdeaea;
        }

        .status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: currentColor;
        }

        .service-modal-footer {
          display: flex;
          justify-content: flex-end;
          margin-top: 15px;
        }

        .service-modal-done {
          padding: 9px 23px;
          border: none;
          border-radius: 7px;
          background: #6b4f3a;
          color: white;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }

        .service-modal-done:hover {
          background: #a77b45;
        }

        /* DELETE CONFIRMATION MODAL */

        .delete-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 10001;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 15px;
          background: rgba(35,25,20,0.48);
          backdrop-filter: blur(5px);
        }

        .delete-confirm-modal {
          width: 100%;
          max-width: 370px;
          padding: 27px 25px;
          background: #fffdf9;
          border: 1px solid #eadccc;
          border-radius: 16px;
          text-align: center;
          box-shadow: 0 15px 45px rgba(40,25,15,0.22);
          animation: modalAppear 0.25s ease;
        }

        .delete-warning-icon {
          width: 57px;
          height: 57px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 15px;
          border-radius: 50%;
          background: #fdeaea;
          color: #d44848;
        }

        .delete-warning-icon svg {
          width: 27px;
          height: 27px;
        }

        .delete-confirm-modal h3 {
          margin: 0 0 9px;
          color: #49372e;
          font-size: 19px;
        }

        .delete-confirm-modal p {
          margin: 0;
          color: #88766a;
          font-size: 13px;
          line-height: 1.6;
        }

        .delete-service-name {
          display: block;
          margin-top: 8px;
          color: #654735;
          font-weight: 700;
          overflow-wrap: anywhere;
        }

        .delete-modal-actions {
          display: flex;
          justify-content: center;
          gap: 12px;
          margin-top: 23px;
        }

        .delete-cancel-btn,
        .delete-confirm-btn {
          min-width: 105px;
          padding: 10px 17px;
          border: none;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: 0.2s;
        }

        .delete-cancel-btn {
          background: #f2e9df;
          color: #654735;
        }

        .delete-cancel-btn:hover {
          background: #e8d9c8;
        }

        .delete-confirm-btn {
          background: #c94b4b;
          color: white;
        }

        .delete-confirm-btn:hover {
          background: #a93232;
        }

        .delete-confirm-btn:disabled,
        .delete-cancel-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        /* CENTER TOAST */

        .center-toast-wrapper {
          position: fixed;
          inset: 0;
          z-index: 10010;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 15px;
          pointer-events: none;
        }

        .center-toast {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 260px;
          max-width: 90%;
          padding: 16px 22px;
          border-radius: 12px;
          background: #fffdf9;
          box-shadow: 0 12px 40px rgba(35,25,20,0.2);
          border: 1px solid #eadccc;
          animation: toastAppear 0.25s ease;
        }

        .center-toast.success {
          border-left: 5px solid #398653;
        }

        .center-toast.error {
          border-left: 5px solid #d44848;
        }

        .center-toast-icon {
          width: 31px;
          height: 31px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          flex-shrink: 0;
          font-size: 18px;
          font-weight: bold;
        }

        .center-toast.success .center-toast-icon {
          background: #e6f5e9;
          color: #28743a;
        }

        .center-toast.error .center-toast-icon {
          background: #fdeaea;
          color: #c03939;
        }

        .center-toast-message {
          color: #49372e;
          font-size: 14px;
          font-weight: 600;
        }

        @keyframes toastAppear {
          from {
            opacity: 0;
            transform: translateY(10px) scale(0.96);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @media (max-width: 768px) {
          .manage-services-page {
            padding: 18px;
          }

          .service-stats {
            grid-template-columns: repeat(2,minmax(0,1fr));
          }

          .service-filter-bar {
            flex-direction: column;
          }

          .service-filter-bar select {
            width: 100%;
          }
        }

        @media (max-width: 480px) {
          .manage-services-page {
            padding: 12px;
          }

          .service-stats {
            grid-template-columns: 1fr;
          }

          .service-details-modal {
            padding: 15px;
          }

          .service-modal-image {
            height: 125px;
          }

          .service-modal-details {
            gap: 8px;
          }

          .service-modal-detail {
            padding: 10px;
          }

          .service-modal-value {
            font-size: 13px;
          }

          .delete-confirm-modal {
            padding: 22px 17px;
          }
        }

      `}</style>

      <div className="manage-services-page">

        {/* HEADER */}
        <div className="service-page-header">
          <div>
            <p>Manage your salon services here.</p>
            <h2>Services</h2>
          </div>

          <Link to="/admin/add" className="service-add-btn">
            <Plus size={16} />
            <span>Add Service</span>
          </Link>
        </div>

        {/* STATISTICS */}
        <div className="service-stats">
          <div className="service-stat-card elora-stat-row">
            <div className="elora-stat-icon gold">
              <BriefcaseBusiness size={22} />
            </div>
            <div>
              <h3>{services.length}</h3>
              <p>Total Services</p>
            </div>
          </div>

          <div className="service-stat-card elora-stat-row">
            <div className="elora-stat-icon green">
              <Zap size={22} />
            </div>
            <div>
              <h3>{activeServices}</h3>
              <p>Active Services</p>
            </div>
          </div>

          <div className="service-stat-card elora-stat-row">
            <div className="elora-stat-icon blush">
              <LayoutGrid size={22} />
            </div>
            <div>
              <h3>{categories.length}</h3>
              <p>Total Categories</p>
            </div>
          </div>
        </div>

        {/* SEARCH AND CATEGORY */}
        <div className="service-filter-bar">
          <div className="service-search-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search services or category..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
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

        {/* TABLE */}
        <div className="service-table-wrapper">
          <table className="service-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Service Name</th>
                <th>Category</th>
                <th>Price (₹)</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="service-no-data">
                    Loading services...
                  </td>
                </tr>
              ) : filteredServices.length > 0 ? (
                filteredServices
                  .slice((currentPage - 1) * pageSize, currentPage * pageSize)
                  .map((service, index) => {
                    const rowNum = (currentPage - 1) * pageSize + index + 1;
                    const active = isActive(service.status);
                    const toneIdx = index % 4;
                    return (
                  <tr key={service._id}>
                    <td>{rowNum}</td>

                    <td>
                      <button
                        type="button"
                        className="service-name-btn"
                        onClick={() => setSelectedService(service)}
                      >
                        {service.serviceName || "Unnamed Service"}
                      </button>
                    </td>

                    <td>
                      <span className={`elora-cat-pill tone-${toneIdx}`}>
                        <Sparkles size={12} />
                        {service.category || "N/A"}
                      </span>
                    </td>

                    <td>
                      ₹{Number(service.price || 0).toLocaleString("en-IN")}
                    </td>

                    <td>
                      <div className="elora-status-group">
                        <label className="service-toggle">
                          <input
                            type="checkbox"
                            checked={active}
                            disabled={updatingId === service._id}
                            onChange={() => toggleStatus(service)}
                          />
                          <span className="service-toggle-slider"></span>
                        </label>
                        <span className={`elora-active-pill ${active ? "is-on" : "is-off"}`}>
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
                          onClick={() => setSelectedService(service)}
                          title="View Service Details"
                          aria-label="View Service Details"
                        >
                          <Eye size={15} />
                        </button>

                        <Link
                          to={`/admin/editservice/${service._id}`}
                          className="service-action-btn service-edit-btn"
                          title="Edit Service"
                          aria-label="Edit Service"
                        >
                          <Pencil size={15} />
                        </Link>

                        <button
                          type="button"
                          className="service-action-btn service-delete-btn"
                          onClick={() => openDeleteModal(service)}
                          title="Delete Service"
                          aria-label="Delete Service"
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
                  <td colSpan="6" className="service-no-data">
                    {services.length === 0
                      ? "No services added yet."
                      : "No services match your search or category."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          totalItems={filteredServices.length}
          pageSize={pageSize}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
          label="services"
          alwaysShow
        />

        {/* SERVICE DETAILS MODAL */}
        {selectedService && (
          <div
            className="service-modal-backdrop"
            onClick={() => setSelectedService(null)}
          >
            <div
              className="service-details-modal"
              role="dialog"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="service-modal-header">
                <div>
                  <h2 className="service-modal-heading">
                    Service Details
                  </h2>
                  <p className="service-modal-subtitle">
                    Beauty & Glow | Service Information
                  </p>
                </div>

                <button
                  type="button"
                  className="service-modal-close"
                  onClick={() => setSelectedService(null)}
                >
                  &times;
                </button>
              </div>

              {selectedService.image && (
                <img
                  src={selectedService.image}
                  alt={selectedService.serviceName || "Service"}
                  className="service-modal-image"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              )}

              <div className="service-modal-details">
                <div className="service-modal-detail">
                  <span className="service-modal-label">Service Name</span>
                  <span className="service-modal-value">
                    {selectedService.serviceName || "N/A"}
                  </span>
                </div>

                <div className="service-modal-detail">
                  <span className="service-modal-label">Category</span>
                  <span className="service-modal-value">
                    {selectedService.category || "N/A"}
                  </span>
                </div>

                <div className="service-modal-detail full-width">
                  <span className="service-modal-label">Description</span>
                  <span className="service-modal-value">
                    {selectedService.description || "No description available"}
                  </span>
                </div>

                <div className="service-modal-detail">
                  <span className="service-modal-label">Price</span>
                  <span className="service-modal-value service-price-value">
                    ₹{Number(selectedService.price || 0).toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="service-modal-detail">
                  <span className="service-modal-label">Duration</span>
                  <span className="service-modal-value">
                    {selectedService.duration || "N/A"}
                  </span>
                </div>

                <div className="service-modal-detail full-width">
                  <span className="service-modal-label">Status</span>
                  <span
                    className={`service-modal-status ${
                      isActive(selectedService.status)
                        ? "active"
                        : "inactive"
                    }`}
                  >
                    <span className="status-dot"></span>
                    {isActive(selectedService.status) ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>

              <div className="service-modal-footer">
                <button
                  type="button"
                  className="service-modal-done"
                  onClick={() => setSelectedService(null)}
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
            className="delete-modal-backdrop"
            onClick={() => !deleting && setDeleteItem(null)}
          >
            <div
              className="delete-confirm-modal"
              role="dialog"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="delete-warning-icon">
                <svg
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
              </div>

              <h3>Delete Service?</h3>

              <p>
                Are you sure you want to delete this service?
                <span className="delete-service-name">
                  {deleteItem.serviceName}
                </span>
                This action will remove it from the services list.
              </p>

              <div className="delete-modal-actions">
                <button
                  type="button"
                  className="delete-cancel-btn"
                  disabled={deleting}
                  onClick={() => setDeleteItem(null)}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="delete-confirm-btn"
                  disabled={deleting}
                  onClick={deleteService}
                >
                  {deleting ? "Deleting..." : "Yes, Delete"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* CENTER SUCCESS / ERROR TOAST */}
        {centerToast && (
          <div className="center-toast-wrapper">
            <div className={`center-toast ${centerToast.type}`}>
              <div className="center-toast-icon">
                {centerToast.type === "success" ? "✓" : "!"}
              </div>

              <div className="center-toast-message">
                {centerToast.message}
              </div>
            </div>
          </div>
        )}

      </div>
    </>
  );
}
