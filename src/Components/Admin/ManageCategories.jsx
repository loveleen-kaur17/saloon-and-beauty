import { useState, useEffect } from "react";
import {
  Tags,
  CheckCircle2,
  XCircle,
  Search,
  Plus,
  X,
  Check,
  Trash2,
  AlertTriangle,
  Sparkles
} from "lucide-react";
import { toast } from "react-toastify";

import {
  AllCategory,
  AddCategory,
  ToggleCategoryStatus,
  DeleteCategory
} from "../../services/AdminService";
import Pagination from "../Common/Pagination";

export default function ManageCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;
  const [updatingIds, setUpdatingIds] = useState([]);

  // Add category states
  const [showAddModal, setShowAddModal] = useState(false);
  const [categoryName, setCategoryName] = useState("");
  const [saving, setSaving] = useState(false);

  // Delete states
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // ================= GET CATEGORIES =================

  const getCategories = async () => {
    try {
      setLoading(true);

      const response = await AllCategory();

      if (response.data.success) {
        setCategories(response.data.data || []);
      } else {
        toast.error(response.data.message || "Categories not found");
      }
    } catch (error) {
      console.log("Get Categories Error:", error);

      toast.error(
        error.response?.data?.message || "Failed to load categories"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getCategories();
  }, []);

  // ================= ADD CATEGORY =================

  const handleAddCategory = async (e) => {
    e.preventDefault();

    const name = categoryName.trim();

    if (name.length < 2) {
      toast.warning("Category name must contain at least 2 characters");
      return;
    }

    const alreadyExists = categories.some(
      (item) => item.categoryName?.trim().toLowerCase() === name.toLowerCase()
    );

    if (alreadyExists) {
      toast.warning("This category already exists");
      return;
    }

    try {
      setSaving(true);

      const response = await AddCategory({
        categoryName: name
      });

      if (response.data.success) {
        if (response.data.data) {
          setCategories((prev) =>
            [...prev, response.data.data].sort((a, b) =>
              a.categoryName.localeCompare(b.categoryName)
            )
          );
        } else {
          await getCategories();
        }

        toast.success(response.data.message || "Category added successfully");

        setCategoryName("");
        setShowAddModal(false);
      } else {
        const message = response.data.message;

        toast.error(
          Array.isArray(message)
            ? message[0]
            : message || "Unable to add category"
        );
      }
    } catch (error) {
      console.log("Add Category Error:", error);

      const message = error.response?.data?.message;

      toast.error(
        Array.isArray(message)
          ? message[0]
          : message || "Failed to add category"
      );
    } finally {
      setSaving(false);
    }
  };

  // ================= TOGGLE CATEGORY STATUS =================

  const toggleCategoryStatus = async (id) => {
    if (updatingIds.includes(id)) return;

    const selected = categories.find((item) => item._id === id);

    if (!selected) return;

    const oldStatus = selected.status;
    const newStatus = !oldStatus;

    setUpdatingIds((prev) => [...prev, id]);

    // Optimistic update
    setCategories((prev) =>
      prev.map((item) => (item._id === id ? { ...item, status: newStatus } : item))
    );

    try {
      const response = await ToggleCategoryStatus({
        _id: id
      });

      if (response.data.success) {
        if (response.data.data) {
          setCategories((prev) =>
            prev.map((item) =>
              item._id === id ? { ...item, ...response.data.data } : item
            )
          );
        }

        toast.success(response.data.message || "Category status updated");
      } else {
        // Rollback
        setCategories((prev) =>
          prev.map((item) =>
            item._id === id ? { ...item, status: oldStatus } : item
          )
        );

        toast.error(response.data.message || "Status update failed");
      }
    } catch (error) {
      console.log("Toggle Category Error:", error);

      // Rollback
      setCategories((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, status: oldStatus } : item
        )
      );

      toast.error(error.response?.data?.message || "Unable to update status");
    } finally {
      setUpdatingIds((prev) => prev.filter((item) => item !== id));
    }
  };

  // ================= OPEN DELETE MODAL =================

  const openDeleteModal = (category) => {
    setSelectedCategory(category);
    setShowDeleteModal(true);
  };

  // ================= DELETE CATEGORY =================

  const handleDeleteCategory = async () => {
    if (!selectedCategory || deleting) return;

    try {
      setDeleting(true);

      const response = await DeleteCategory({
        _id: selectedCategory._id
      });

      if (response.data.success) {
        setCategories((prev) =>
          prev.filter((item) => item._id !== selectedCategory._id)
        );

        toast.success(
          response.data.message || "Category deleted successfully"
        );

        setShowDeleteModal(false);
        setSelectedCategory(null);
      } else {
        toast.error(response.data.message || "Unable to delete category");
      }
    } catch (error) {
      console.log("Delete Category Error:", error);

      toast.error(
        error.response?.data?.message || "Failed to delete category"
      );
    } finally {
      setDeleting(false);
    }
  };

  // ================= SEARCH =================

  const filteredCategories = categories.filter((item) =>
    item.categoryName?.toLowerCase().includes(search.toLowerCase().trim())
  );

  const paginatedCategories = filteredCategories.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // ================= STATS =================

  const activeCount = categories.filter((item) => item.status === true).length;
  const inactiveCount = categories.length - activeCount;

  // ================= CLOSE MODALS =================

  const closeAddModal = () => {
    if (saving) return;
    setShowAddModal(false);
    setCategoryName("");
  };

  const closeDeleteModal = () => {
    if (deleting) return;
    setShowDeleteModal(false);
    setSelectedCategory(null);
  };

  return (
    <>
      <style>{`
        .cat-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(24, 12, 5, 0.56);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 18px;
          z-index: 2000;
        }

        .cat-modal {
          background: var(--adm-surface);
          width: 100%;
          max-width: 430px;
          padding: 25px;
          border-radius: 18px;
          border: 1px solid var(--adm-border-strong);
          box-shadow: 0 22px 55px rgba(24, 10, 3, 0.28);
          color: var(--adm-text);
          animation: admFadeUp 0.25s ease both;
        }

        .cat-modal-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .cat-modal-icon {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          display: grid;
          place-items: center;
          background: linear-gradient(135deg, #FDF0D6 0%, #F5E0BB 100%);
          color: #48240D;
          border: 1px solid rgba(214, 160, 75, 0.35);
        }

        .cat-modal-close {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: 1px solid var(--adm-border);
          background: var(--adm-surface-alt);
          color: var(--adm-text-strong);
          display: grid;
          place-items: center;
          cursor: pointer;
        }

        .cat-modal h3 {
          margin: 0 0 6px;
          font-size: 22px;
          color: var(--adm-text-strong);
        }

        .cat-modal-desc {
          margin: 0 0 18px;
          font-size: 13px;
          color: var(--adm-muted);
        }

        .cat-modal label {
          display: block;
          font-size: 12.5px;
          font-weight: 700;
          color: var(--adm-text-strong);
          margin-bottom: 8px;
        }

        .cat-modal input {
          width: 100%;
          height: 44px;
          padding: 0 14px;
          border: 1px solid var(--adm-border);
          border-radius: 12px;
          background: var(--adm-input-bg);
          color: var(--adm-text-strong);
          font-size: 13.5px;
          outline: none;
        }

        .cat-modal input:focus {
          border-color: var(--elora-gold);
          box-shadow: 0 0 0 3px rgba(214, 160, 75, 0.2);
        }

        .cat-modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 22px;
        }

        .cat-cancel-btn,
        .cat-save-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          height: 40px;
          padding: 0 18px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }

        .cat-cancel-btn {
          border: 1px solid var(--adm-border);
          background: var(--adm-surface-alt);
          color: var(--adm-text-strong);
        }

        .cat-save-btn {
          border: none;
          background: var(--adm-primary-btn);
          color: var(--adm-primary-btn-text);
        }

        .cat-delete-modal {
          position: relative;
          background: var(--adm-surface);
          width: 100%;
          max-width: 390px;
          padding: 28px 24px 24px;
          border-radius: 18px;
          border: 1px solid var(--adm-border-strong);
          text-align: center;
          box-shadow: 0 22px 55px rgba(24, 10, 3, 0.28);
          color: var(--adm-text);
          animation: admFadeUp 0.25s ease both;
        }

        .cat-delete-warn {
          width: 54px;
          height: 54px;
          margin: 0 auto 14px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: var(--adm-danger-bg);
          color: var(--adm-danger-text);
        }

        .cat-delete-modal h3 {
          margin: 0 0 8px;
          font-size: 22px;
          color: var(--adm-text-strong);
        }

        .cat-delete-modal p {
          margin: 0;
          font-size: 13.5px;
          color: var(--adm-muted);
          line-height: 1.6;
        }

        .cat-delete-actions {
          display: flex;
          justify-content: center;
          gap: 10px;
          margin-top: 22px;
        }

        .cat-delete-confirm-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          height: 40px;
          padding: 0 18px;
          border-radius: 10px;
          border: none;
          background: #BA3740;
          color: #fff;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }

        .cat-name-cell {
          display: inline-flex;
          align-items: center;
          justify-content: flex-start;
          font-weight: 700;
          color: var(--adm-text-strong);
        }

        .cat-service-table {
          min-width: 720px;
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }
      `}</style>

      <div className="manage-services-page">
        {/* PAGE HEADER — MATCHES SERVICES PAGE */}
        <div className="service-page-header">
          <div>
            <p>Manage your salon & academy categories here.</p>
            <h2>Categories</h2>
          </div>

          <button
            type="button"
            className="service-add-btn"
            onClick={() => setShowAddModal(true)}
          >
            <Plus size={16} />
            <span>Add Category</span>
          </button>
        </div>

        {/* STATISTICS CARDS — MATCHES SERVICES PAGE */}
        <div className="service-stats">
          <div className="service-stat-card elora-stat-row">
            <div className="elora-stat-icon gold">
              <Tags size={22} />
            </div>
            <div>
              <h3>{categories.length}</h3>
              <p>Total Categories</p>
            </div>
          </div>

          <div className="service-stat-card elora-stat-row">
            <div className="elora-stat-icon green">
              <CheckCircle2 size={22} />
            </div>
            <div>
              <h3>{activeCount}</h3>
              <p>Active Categories</p>
            </div>
          </div>

          <div className="service-stat-card elora-stat-row">
            <div className="elora-stat-icon blush">
              <XCircle size={22} />
            </div>
            <div>
              <h3>{inactiveCount}</h3>
              <p>Inactive Categories</p>
            </div>
          </div>
        </div>

        {/* WIDE ROUNDED SEARCH BAR — MATCHES SERVICES PAGE */}
        <div className="service-filter-bar">
          <div className="service-search-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search categories..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>

        {/* CATEGORIES TABLE — IDENTICAL SPACING & LAYOUT TO COURSES TABLE */}
        <div className="service-table-wrapper">
          <table className="service-table cat-service-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Category Name</th>
                <th>Status</th>
                <th>Created Date</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="service-no-data">
                    Loading categories...
                  </td>
                </tr>
              ) : paginatedCategories.length > 0 ? (
                paginatedCategories.map((item, index) => {
                  const rowNum = (currentPage - 1) * pageSize + index + 1;
                  const active = item.status === true;
                  const toneIdx = index % 4;

                  return (
                    <tr key={item._id}>
                      <td>{rowNum}</td>

                      <td>
                        <div className="cat-name-cell">
                          <span className={`elora-cat-pill tone-${toneIdx}`}>
                            <Sparkles size={12} />
                            <strong>{item.categoryName}</strong>
                          </span>
                        </div>
                      </td>

                      <td>
                        <div className="elora-status-group">
                          <label className="service-toggle">
                            <input
                              type="checkbox"
                              checked={active}
                              disabled={updatingIds.includes(item._id)}
                              onChange={() => toggleCategoryStatus(item._id)}
                            />
                            <span className="service-toggle-slider"></span>
                          </label>

                          <span
                            className={`elora-active-pill ${active ? "is-on" : "is-off"
                              }`}
                          >
                            <span className="elora-active-dot" />
                            {active ? "Active" : "Inactive"}
                          </span>
                        </div>
                      </td>

                      <td>
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleDateString(
                            "en-IN",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric"
                            }
                          )
                          : "N/A"}
                      </td>

                      <td>
                        <div className="service-actions">
                          <button
                            type="button"
                            className="service-action-btn service-delete-btn"
                            title="Delete Category"
                            aria-label="Delete Category"
                            onClick={() => openDeleteModal(item)}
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
                  <td colSpan="5" className="service-no-data">
                    {search
                      ? "No category matches your search."
                      : "No categories available yet."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          totalItems={filteredCategories.length}
          pageSize={pageSize}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
          label="categories"
          alwaysShow
        />
      </div>

      {/* ADD CATEGORY MODAL */}
      {showAddModal && (
        <div className="cat-modal-overlay" onClick={closeAddModal}>
          <div className="cat-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cat-modal-top">
              <div className="cat-modal-icon">
                <Tags size={20} />
              </div>

              <button
                type="button"
                className="cat-modal-close"
                onClick={closeAddModal}
                disabled={saving}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <h3 className="adm-serif">Add New Category</h3>
            <p className="cat-modal-desc">
              Enter a name to create a new beauty category.
            </p>

            <form onSubmit={handleAddCategory}>
              <label htmlFor="categoryNameInput">Category Name</label>

              <input
                id="categoryNameInput"
                type="text"
                placeholder="Enter category name"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                autoFocus
                required
                minLength={2}
                maxLength={50}
              />

              <div className="cat-modal-actions">
                <button
                  type="button"
                  className="cat-cancel-btn"
                  onClick={closeAddModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="cat-save-btn"
                  disabled={saving}
                >
                  <Check size={16} />
                  {saving ? "Saving..." : "Save Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {showDeleteModal && selectedCategory && (
        <div className="cat-modal-overlay" onClick={closeDeleteModal}>
          <div
            className="cat-delete-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cat-delete-warn">
              <AlertTriangle size={26} />
            </div>

            <h3 className="adm-serif">Delete Category?</h3>

            <p>
              Are you sure you want to delete{" "}
              <strong>{selectedCategory.categoryName}</strong>? This category
              will be removed from the list.
            </p>

            <div className="cat-delete-actions">
              <button
                type="button"
                className="cat-cancel-btn"
                onClick={closeDeleteModal}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="cat-delete-confirm-btn"
                onClick={handleDeleteCategory}
                disabled={deleting}
              >
                <Trash2 size={15} />
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
