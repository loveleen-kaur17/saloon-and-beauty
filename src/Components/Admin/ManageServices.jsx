
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  AllServices,
  SoftDeleteService,
  UpdateService,
} from "../../services/AdminService";
import { toast } from "react-toastify";

export default function ManageServices() {
  const [services, setServices] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  // Fetch all services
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
      console.log(error);
      toast.error("Failed to load services");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  // Get categories
  const categories = [
    ...new Set(
      services.map((service) => service.category).filter(Boolean)
    ),
  ];

  // Check service status
  const isActive = (status) => {
    return (
      status === true ||
      status === "true" ||
      status === "Active"
    );
  };

  // Active services count
  const activeServices = services.filter((service) =>
    isActive(service.status)
  ).length;

  // Search and category filter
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

  // Toggle Active / Inactive
  const toggleStatus = async (service) => {
    if (updatingId === service._id) return;

    const newStatus = !isActive(service.status);

    try {
      setUpdatingId(service._id);

      const res = await UpdateService({
        _id: service._id,
        status: newStatus,
      });

      if (res.data.success) {
        // Update UI without page refresh
        setServices((previousServices) =>
          previousServices.map((item) =>
            item._id === service._id
              ? { ...item, status: newStatus }
              : item
          )
        );
      } else {
        console.log(res.data.message || "Unable to update status");
      }
    } catch (error) {
      console.log("Status Update Error:", error);
    } finally {
      setUpdatingId(null);
    }
  };

  // Delete service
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
          border-radius: 7px;
          font-size: 14px;
          font-weight: 600;
          transition: 0.3s;
        }

        .service-add-btn:hover {
          background: #79552f;
          color: white;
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
          border-color: #a77b45;
          box-shadow: 0 0 0 3px rgba(167, 123, 69, 0.12);
        }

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

        /* Toggle Switch */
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
        }

        .service-toggle input {
          opacity: 0;
          width: 0;
          height: 0;
        }

        .service-toggle-slider {
          position: absolute;
          cursor: pointer;
          inset: 0;
          background: #c9c1b9;
          border-radius: 30px;
          transition: 0.3s;
        }

        .service-toggle-slider::before {
          position: absolute;
          content: "";
          height: 18px;
          width: 18px;
          left: 3px;
          bottom: 3px;
          background: white;
          border-radius: 50%;
          transition: 0.3s;
          box-shadow: 0 1px 3px rgba(0,0,0,0.2);
        }

        .service-toggle input:checked + .service-toggle-slider {
          background: #4caf68;
        }

        .service-toggle input:checked + .service-toggle-slider::before {
          transform: translateX(20px);
        }

        .service-toggle input:disabled + .service-toggle-slider {
          cursor: not-allowed;
          opacity: 0.6;
        }

        .service-actions {
          display: flex;
          align-items: center;
          gap: 7px;
          flex-wrap: wrap;
        }

        .service-action-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 8px 10px;
          border: none;
          border-radius: 5px;
          font-size: 12px;
          font-weight: 600;
          text-decoration: none;
          white-space: nowrap;
          cursor: pointer;
        }

        .service-edit-btn {
          background: #f4e8d7;
          color: #78552e;
        }

        .service-edit-btn:hover {
          background: #ead8bf;
          color: #78552e;
        }

        .service-delete-btn {
          background: #f5e8e4;
          color: #a34d3f;
        }

        .service-delete-btn:hover {
          background: #efd8d3;
          color: #a34d3f;
        }

        .service-no-data {
          text-align: center !important;
          padding: 35px !important;
          color: #88766a !important;
        }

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
        {/* Page Header */}
        <div className="service-page-header">
          <div>
            <h2>Manage Services</h2>
            <p>Manage your salon services here.</p>
          </div>

          <Link to="/admin/add" className="service-add-btn">
            + Add Service
          </Link>
        </div>

        {/* Service Statistics */}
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

        {/* Search and Category Filter */}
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

        {/* Services Table */}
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

                      {/* Only Toggle - No Active/Inactive Text */}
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

                      {/* Actions */}
                      <td>
                        <div className="service-actions">
                          <Link
                            to={`/admin/editservice/${service._id}`}
                            className="service-action-btn service-edit-btn"
                          >
                            Edit
                          </Link>

                          <button
                            type="button"
                            className="service-action-btn service-delete-btn"
                            onClick={() => deleteService(service._id)}
                          >
                            Delete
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
