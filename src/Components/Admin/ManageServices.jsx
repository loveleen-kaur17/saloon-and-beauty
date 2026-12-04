
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  AllServices,
  SoftDeleteService,
  ToggleServiceStatus
} from "../../services/AdminService";
import { toast } from "react-toastify";

export default function ManageServices() {
  const [services, setServices] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  // FETCH SERVICES
  const fetchServices = async () => {
    try {
      setLoading(true);

      const res = await AllServices({});

      if (res.data.success) {
        setServices(res.data.data || []);
      } else {
        toast.error(res.data.message || "Unable to fetch services");
      }
    } catch (error) {
      console.log("Fetch Services Error:", error);
      toast.error("Failed to load services");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  // CATEGORIES
  const categories = [
    ...new Set(
      services.map((service) => service.category).filter(Boolean)
    )
  ];

  // CHECK STATUS
  const isActive = (status) => {
    return (
      status === true ||
      status === "true" ||
      status === "Active"
    );
  };

  // ACTIVE SERVICES COUNT
  const activeServices = services.filter((service) =>
    isActive(service.status)
  ).length;

  // SEARCH AND FILTER
  const filteredServices = services.filter((service) => {
    const searchText = search.toLowerCase().trim();

    const serviceName = (service.serviceName || "").toLowerCase();
    const serviceCategory = (service.category || "").toLowerCase();

    const matchesSearch =
      serviceName.includes(searchText) ||
      serviceCategory.includes(searchText);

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

    // Immediately update UI
    setServices((previousServices) =>
      previousServices.map((item) =>
        item._id === service._id
          ? { ...item, status: newStatus }
          : item
      )
    );

    try {
      const res = await ToggleServiceStatus({
        _id: service._id
      });

      if (!res.data.success) {
        throw new Error(
          res.data.message || "Unable to update service status"
        );
      }

      const updatedStatus = isActive(res.data.data?.status);

      setServices((previousServices) =>
        previousServices.map((item) =>
          item._id === service._id
            ? {
                ...item,
                ...res.data.data,
                status: updatedStatus
              }
            : item
        )
      );

    } catch (error) {
      console.log("Toggle Service Status Error:", error);

      // Restore old status if API fails
      setServices((previousServices) =>
        previousServices.map((item) =>
          item._id === service._id
            ? { ...item, status: oldStatus }
            : item
        )
      );

      toast.error(
        error.response?.data?.message || "Status update failed"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // DELETE SERVICE
  const deleteService = async (id) => {
    if (!window.confirm("Are you sure you want to delete this service?")) {
      return;
    }

    try {
      const res = await SoftDeleteService({ _id: id });

      if (res.data.success) {
        setServices((previousServices) =>
          previousServices.filter((service) => service._id !== id)
        );

        toast.success("Service deleted successfully!");
      } else {
        toast.error(res.data.message || "Unable to delete service");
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

        .manage-services-page {
          width: 100%;
          min-height: 100vh;
          padding: 25px;
          box-sizing: border-box;
          background: #faf7f2;
          color: #49372e;
          font-family: Arial, sans-serif;
        }

        /* HEADER */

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
          border-radius: 7px;
          font-size: 14px;
          font-weight: 600;
          transition: 0.3s;
        }

        .service-add-btn:hover {
          background: #79552f;
          color: white;
        }

        /* STATISTICS */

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
          border-radius: 12px;
          box-shadow: 0 3px 12px rgba(73, 55, 46, 0.05);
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

        /* SEARCH AND FILTER */

        .service-filter-bar {
          display: flex;
          gap: 15px;
          margin-bottom: 20px;
        }

        .service-filter-bar input,
        .service-filter-bar select {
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

        .service-filter-bar input {
          flex: 1;
          min-width: 0;
        }

        .service-filter-bar select {
          width: 210px;
          cursor: pointer;
        }

        .service-filter-bar input:focus,
        .service-filter-bar select:focus {
          border-color: #6B4F3A;
          box-shadow: 0 0 0 3px rgba(107, 79, 58, 0.12);
        }

        /* TABLE */

        .service-table-wrapper {
          width: 100%;
          overflow-x: auto;
          background: white;
          border: 1px solid #eee3d5;
          border-radius: 12px;
          box-shadow: 0 3px 12px rgba(73, 55, 46, 0.05);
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

        /* TOGGLE SWITCH */

        .service-toggle-wrapper {
          display: flex;
          align-items: center;
        }

        .service-toggle {
          position: relative;
          display: inline-block;
          width: 44px;
          height: 24px;
          flex-shrink: 0;
          cursor: pointer;
          user-select: none;
          -webkit-tap-highlight-color: transparent;
        }

        .service-toggle input {
          display: none !important;
          appearance: none !important;
          -webkit-appearance: none !important;
        }

        .service-toggle-slider {
          position: absolute;
          inset: 0;
          width: 44px;
          height: 24px;
          background: #c9c1b9;
          border-radius: 30px;
          cursor: pointer;
          transition: background-color 0.25s ease;
          outline: none !important;
          border: none !important;
          box-shadow: none !important;
          -webkit-tap-highlight-color: transparent;
        }

        .service-toggle-slider::before {
          content: "";
          position: absolute;
          width: 18px;
          height: 18px;
          left: 3px;
          top: 3px;
          background: #ffffff;
          border-radius: 50%;
          border: none !important;
          outline: none !important;
          box-shadow: none !important;
          transform: translateX(0);
          transition: transform 0.25s ease;
        }

        /* ACTIVE TOGGLE - DARK BROWN */

        .service-toggle input:checked + .service-toggle-slider {
          background: #6B4F3A;
        }

        .service-toggle input:checked + .service-toggle-slider::before {
          transform: translateX(20px);
        }

        .service-toggle input:disabled + .service-toggle-slider {
          cursor: not-allowed;
          opacity: 0.65;
        }

        .service-toggle:focus,
        .service-toggle:focus-within,
        .service-toggle-slider:focus,
        .service-toggle-slider:active {
          outline: none !important;
          box-shadow: none !important;
        }

        /* ACTION ICONS */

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
          transition: all 0.2s ease;
          box-sizing: border-box;
        }

        /* EYE ICON */

        .service-edit-btn {
          background: #f5e8d8;
          color: #654735;
        }

        .service-edit-btn:hover {
          background: #ead5bc;
          color: #654735;
          transform: translateY(-2px);
        }

        /* TRASH ICON */

        .service-delete-btn {
          background: #fde7e7;
          color: #dc2626;
        }

        .service-delete-btn:hover {
          background: #fbcaca;
          color: #dc2626;
          transform: translateY(-2px);
        }

        .service-action-btn:focus-visible {
          outline: 2px solid #6B4F3A;
          outline-offset: 3px;
        }

        .service-no-data {
          text-align: center !important;
          padding: 35px !important;
          color: #88766a !important;
        }

        /* RESPONSIVE */

        @media (max-width: 768px) {
          .manage-services-page {
            padding: 18px;
          }

          .service-page-header h2 {
            font-size: 23px;
          }

          .service-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
          }

          .service-stat-card {
            padding: 17px;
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

          .service-page-header h2 {
            font-size: 21px;
          }

          .service-add-btn {
            padding: 10px 13px;
            font-size: 12px;
          }

          .service-stats {
            grid-template-columns: 1fr;
          }

          .service-stat-card h3 {
            font-size: 24px;
          }
        }

      `}</style>

      <div className="manage-services-page">

        {/* PAGE HEADER */}

        <div className="service-page-header">
          <div>
            <h2>Manage Services</h2>
            <p>Manage your salon services here.</p>
          </div>

          <Link to="/admin/add" className="service-add-btn">
            + Add Service
          </Link>
        </div>

        {/* SERVICE STATISTICS */}

        <div className="service-stats">

          <div className="service-stat-card">
            <h3>{services.length}</h3>
            <p>Total Services</p>
          </div>

          <div className="service-stat-card">
            <h3>{activeServices}</h3>
            <p>Active Services</p>
          </div>

          <div className="service-stat-card">
            <h3>{categories.length}</h3>
            <p>Total Categories</p>
          </div>

        </div>

        {/* SEARCH AND CATEGORY FILTER */}

        <div className="service-filter-bar">

          <input
            type="text"
            placeholder="Search services or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="All">All Categories</option>

            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}

          </select>

        </div>

        {/* SERVICES TABLE */}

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

                filteredServices.map((service, index) => {

                  const active = isActive(service.status);

                  return (
                    <tr key={service._id}>

                      <td>{index + 1}</td>

                      <td>{service.serviceName}</td>

                      <td>{service.category}</td>

                      <td>
                        ₹{Number(service.price || 0).toLocaleString("en-IN")}
                      </td>

                      {/* TOGGLE */}

                      <td>
                        <div className="service-toggle-wrapper">

                          <label className="service-toggle">

                            <input
                              type="checkbox"
                              checked={active}
                              disabled={updatingId === service._id}
                              onChange={() => toggleStatus(service)}
                            />

                            <span className="service-toggle-slider"></span>

                          </label>

                        </div>
                      </td>

                      {/* EYE AND DELETE ICONS */}

                      <td>
                        <div className="service-actions">

                          <Link
                            to={`/admin/editservice/${service._id}`}
                            className="service-action-btn service-edit-btn"
                            title="Edit Service"
                            aria-label="Edit Service"
                          >
                            <EyeIcon />
                          </Link>

                          <button
                            type="button"
                            className="service-action-btn service-delete-btn"
                            onClick={() => deleteService(service._id)}
                            title="Delete Service"
                            aria-label="Delete Service"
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

      </div>
    </>
  );
}
