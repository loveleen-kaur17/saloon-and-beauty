
import { useState, useEffect } from "react";
import {
  Tags,
  Search,
  FolderOpen,
  Plus,
  X,
  Check,
  Trash2,
  AlertTriangle
} from "lucide-react";
import { toast } from "react-toastify";

import {
  AllCategory,
  AddCategory,
  ToggleCategoryStatus,
  DeleteCategory
} from "../../services/AdminService";

export default function ManageCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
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
        toast.error(
          response.data.message || "Categories not found"
        );
      }
    } catch (error) {
      console.log("Get Categories Error:", error);

      toast.error(
        error.response?.data?.message ||
        "Failed to load categories"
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
      toast.warning(
        "Category name must contain at least 2 characters"
      );
      return;
    }

    const alreadyExists = categories.some(
      (item) =>
        item.categoryName?.trim().toLowerCase() ===
        name.toLowerCase()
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

        toast.success(
          response.data.message ||
          "Category added successfully"
        );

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

    const selected = categories.find(
      (item) => item._id === id
    );

    if (!selected) return;

    const oldStatus = selected.status;
    const newStatus = !oldStatus;

    setUpdatingIds((prev) => [...prev, id]);

    // Optimistic update
    setCategories((prev) =>
      prev.map((item) =>
        item._id === id
          ? { ...item, status: newStatus }
          : item
      )
    );

    try {
      const response = await ToggleCategoryStatus({
        _id: id
      });

      if (response.data.success) {
        if (response.data.data) {
          setCategories((prev) =>
            prev.map((item) =>
              item._id === id
                ? { ...item, ...response.data.data }
                : item
            )
          );
        }

        toast.success(
          response.data.message ||
          "Category status updated"
        );
      } else {
        // Rollback
        setCategories((prev) =>
          prev.map((item) =>
            item._id === id
              ? { ...item, status: oldStatus }
              : item
          )
        );

        toast.error(
          response.data.message ||
          "Status update failed"
        );
      }
    } catch (error) {
      console.log("Toggle Category Error:", error);

      // Rollback
      setCategories((prev) =>
        prev.map((item) =>
          item._id === id
            ? { ...item, status: oldStatus }
            : item
        )
      );

      toast.error(
        error.response?.data?.message ||
        "Unable to update status"
      );
    } finally {
      setUpdatingIds((prev) =>
        prev.filter((item) => item !== id)
      );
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
        // Remove category from frontend
        setCategories((prev) =>
          prev.filter(
            (item) => item._id !== selectedCategory._id
          )
        );

        toast.success(
          response.data.message ||
          "Category deleted successfully"
        );

        setShowDeleteModal(false);
        setSelectedCategory(null);
      } else {
        toast.error(
          response.data.message ||
          "Unable to delete category"
        );
      }
    } catch (error) {
      console.log("Delete Category Error:", error);

      toast.error(
        error.response?.data?.message ||
        "Failed to delete category"
      );
    } finally {
      setDeleting(false);
    }
  };

  // ================= SEARCH =================

  const filteredCategories = categories.filter((item) =>
    item.categoryName
      ?.toLowerCase()
      .includes(search.toLowerCase())
  );

  // ================= STATS =================

  const activeCount = categories.filter(
    (item) => item.status === true
  ).length;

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
    <div className="category-page">

      {/* HEADER */}

      <div className="category-header">
        <div>
          <span className="category-subtitle">
            MANAGEMENT
          </span>

          <h2>Manage Categories</h2>

          <p>
            View and manage your beauty academy categories.
          </p>
        </div>

        <button
          className="add-category-btn"
          onClick={() => setShowAddModal(true)}
        >
          <Plus size={18} />
          Add Category
        </button>
      </div>

      {/* STATS */}

      <div className="category-stats-row">

        <div className="category-stats">
          <div className="category-stat-icon">
            <Tags size={25} />
          </div>

          <div>
            <p>Total Categories</p>
            <h3>{categories.length}</h3>
          </div>
        </div>

        <div className="category-stats">
          <div className="category-stat-icon">
            <Check size={25} />
          </div>

          <div>
            <p>Active Categories</p>
            <h3>{activeCount}</h3>
          </div>
        </div>

        <div className="category-stats">
          <div className="category-stat-icon inactive-icon">
            <X size={25} />
          </div>

          <div>
            <p>Inactive Categories</p>
            <h3>{inactiveCount}</h3>
          </div>
        </div>

      </div>

      {/* TABLE */}

      <div className="category-card">

        <div className="category-card-header">
          <div>
            <h3>All Categories</h3>
            <p>Manage your existing categories</p>
          </div>

          <div className="category-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="category-message">
            <div className="category-loader"></div>
            <p>Loading categories...</p>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="category-message">
            <FolderOpen size={42} />

            <h3>No Categories Found</h3>

            <p>
              {search
                ? "No category matches your search."
                : "No categories available in database."}
            </p>
          </div>
        ) : (
          <div className="category-table-wrapper">
            <table className="category-table">

              <thead>
                <tr>
                  <th>#</th>
                  <th>Category Name</th>
                  <th>Status</th>
                  <th>Created Date</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredCategories.map((item, index) => (
                  <tr key={item._id}>

                    <td>{index + 1}</td>

                    <td>
                      <div className="category-name">
                        <span className="category-small-icon">
                          <Tags size={17} />
                        </span>

                        <strong>{item.categoryName}</strong>
                      </div>
                    </td>

                    <td>
                      <div className="category-status-wrapper">

                        <label className="category-switch">
                          <input
                            type="checkbox"
                            checked={item.status === true}
                            disabled={updatingIds.includes(item._id)}
                            onChange={() =>
                              toggleCategoryStatus(item._id)
                            }
                          />

                          <span className="category-slider"></span>
                        </label>

                        <span
                          className={
                            item.status
                              ? "status-active"
                              : "status-inactive"
                          }
                        >
                          {item.status ? "Active" : "Inactive"}
                        </span>

                      </div>
                    </td>

                    <td>
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleDateString("en-IN")
                        : "N/A"}
                    </td>

                    {/* DELETE ACTION */}

                    <td>
                      <button
                        type="button"
                        className="category-delete-btn"
                        title="Delete Category"
                        onClick={() => openDeleteModal(item)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

        <div className="category-footer">
          Showing {filteredCategories.length} of {categories.length} categories
        </div>

      </div>

      {/* ADD CATEGORY MODAL */}

      {showAddModal && (
        <div
          className="category-modal-overlay"
          onClick={closeAddModal}
        >
          <div
            className="category-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="category-modal-header">

              <div className="modal-icon">
                <Tags size={21} />
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={closeAddModal}
                disabled={saving}
              >
                <X size={19} />
              </button>

            </div>

            <h3>Add New Category</h3>

            <p className="modal-description">
              Enter a name to create a new category.
            </p>

            <form onSubmit={handleAddCategory}>

              <label>Category Name</label>

              <input
                type="text"
                placeholder="Enter category name"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                autoFocus
                required
                minLength={2}
                maxLength={50}
              />

              <div className="modal-actions">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={closeAddModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-category-btn"
                  disabled={saving}
                >
                  <Check size={17} />
                  {saving ? "Saving..." : "Save Category"}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}

      {showDeleteModal && selectedCategory && (
        <div
          className="category-modal-overlay"
          onClick={closeDeleteModal}
        >
          <div
            className="category-delete-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="delete-warning-icon">
              <AlertTriangle size={27} />
            </div>

            <button
              type="button"
              className="delete-modal-close"
              onClick={closeDeleteModal}
              disabled={deleting}
            >
              <X size={19} />
            </button>

            <h3>Delete Category?</h3>

            <p>
              Are you sure you want to delete{" "}
              <strong>
                {selectedCategory.categoryName}
              </strong>
              ? This category will be removed from the category list.
            </p>

            <div className="delete-modal-actions">

              <button
                type="button"
                className="delete-cancel-btn"
                onClick={closeDeleteModal}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="delete-confirm-btn"
                onClick={handleDeleteCategory}
                disabled={deleting}
              >
                <Trash2 size={16} />
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>

            </div>

          </div>
        </div>
      )}

      {/* CSS */}

      <style>{`

        .category-page {
          padding: 30px;
          min-height: calc(100vh - 130px);
          background: #faf8f5;
          color: #49372e;
        }

        .category-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 28px;
        }

        .category-subtitle {
          color: #a77b45;
          font-size: 10px;
          letter-spacing: 2px;
          font-weight: 700;
        }

        .category-header h2 {
          font-family: Georgia, serif;
          font-size: 29px;
          margin: 7px 0;
        }

        .category-header p {
          font-size: 13px;
          color: #938477;
          margin: 0;
        }

        .add-category-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 12px 19px;
          background: #a77b45;
          color: white;
          border: none;
          border-radius: 9px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: .25s;
        }

        .add-category-btn:hover {
          background: #79552f;
          transform: translateY(-2px);
        }

        .category-stats-row {
          display: flex;
          gap: 15px;
          flex-wrap: wrap;
          margin-bottom: 25px;
        }

        .category-stats {
          display: flex;
          align-items: center;
          gap: 16px;
          min-width: 180px;
          flex: 1;
          padding: 19px;
          background: white;
          border: 1px solid #eee5da;
          border-radius: 12px;
        }

        .category-stat-icon {
          width: 48px;
          height: 48px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 11px;
          background: #f4eadb;
          color: #a77b45;
        }

        .inactive-icon {
          background: #f3eeee;
          color: #997b70;
        }

        .category-stats p {
          margin: 0 0 5px;
          font-size: 12px;
          color: #938477;
        }

        .category-stats h3 {
          margin: 0;
          font-size: 24px;
        }

        .category-card {
          background: white;
          border: 1px solid #eee5da;
          border-radius: 13px;
          overflow: hidden;
        }

        .category-card-header {
          padding: 21px 23px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          border-bottom: 1px solid #f0e9e1;
        }

        .category-card-header h3 {
          font-family: Georgia, serif;
          font-size: 19px;
          margin: 0 0 5px;
        }

        .category-card-header p {
          margin: 0;
          color: #a09285;
          font-size: 12px;
        }

        .category-search {
          display: flex;
          align-items: center;
          gap: 8px;
          border: 1px solid #e9dfd3;
          border-radius: 8px;
          padding: 9px 12px;
          color: #a77b45;
          width: 230px;
        }

        .category-search input {
          border: none;
          outline: none;
          width: 100%;
          font-size: 12px;
          color: #49372e;
        }

        .category-table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        .category-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .category-table th {
          padding: 15px 22px;
          background: #faf7f2;
          color: #8d7966;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: .5px;
          white-space: nowrap;
        }

        .category-table td {
          padding: 16px 22px;
          border-bottom: 1px solid #f2ece5;
          font-size: 13px;
          color: #75685d;
        }

        .category-name {
          display: flex;
          align-items: center;
          gap: 11px;
          color: #49372e;
        }

        .category-small-icon {
          width: 34px;
          height: 34px;
          display: grid;
          place-items: center;
          border-radius: 8px;
          background: #f7efe3;
          color: #a77b45;
        }

        .category-status-wrapper {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .status-active {
          color: #56815c;
          font-size: 11px;
          font-weight: 600;
        }

        .status-inactive {
          color: #a07870;
          font-size: 11px;
          font-weight: 600;
        }

        /* TOGGLE */

        .category-switch {
          position: relative;
          display: inline-block;
          width: 43px;
          height: 23px;
          flex-shrink: 0;
        }

        .category-switch input {
          opacity: 0;
          width: 0;
          height: 0;
        }

        .category-slider {
          position: absolute;
          cursor: pointer;
          inset: 0;
          background: #c9bfb3;
          border-radius: 30px;
          transition: .3s;
        }

        .category-slider::before {
          content: "";
          position: absolute;
          width: 17px;
          height: 17px;
          left: 3px;
          bottom: 3px;
          background: white;
          border-radius: 50%;
          transition: .3s;
        }

        .category-switch input:checked + .category-slider {
          background: #a77b45;
        }

        .category-switch input:checked + .category-slider::before {
          transform: translateX(20px);
        }

        .category-switch input:disabled + .category-slider {
          opacity: .5;
          cursor: not-allowed;
        }

        /* DELETE ICON */

        .category-delete-btn {
          width: 35px;
          height: 35px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #f0dada;
          border-radius: 8px;
          background: #fff8f7;
          color: #c05d56;
          cursor: pointer;
          transition: .25s;
        }

        .category-delete-btn:hover {
          background: #c05d56;
          color: white;
          border-color: #c05d56;
          transform: translateY(-2px);
        }

        .category-footer {
          padding: 14px 22px;
          color: #a09285;
          font-size: 12px;
        }

        .category-message {
          min-height: 260px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: #a77b45;
          gap: 9px;
          text-align: center;
        }

        .category-message h3 {
          margin: 5px 0 0;
          color: #49372e;
          font-family: Georgia, serif;
        }

        .category-message p {
          margin: 0;
          color: #9b8d80;
          font-size: 12px;
        }

        .category-loader {
          width: 30px;
          height: 30px;
          border: 3px solid #eadfce;
          border-top-color: #a77b45;
          border-radius: 50%;
          animation: categorySpin .8s linear infinite;
        }

        @keyframes categorySpin {
          to {
            transform: rotate(360deg);
          }
        }

        /* MODALS */

        .category-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(30, 25, 20, .55);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 15px;
          z-index: 2000;
        }

        .category-modal {
          background: #fff;
          width: 100%;
          max-width: 420px;
          padding: 25px;
          border-radius: 15px;
          box-shadow: 0 15px 50px rgba(0,0,0,.15);
          animation: modalOpen .2s ease;
        }

        @keyframes modalOpen {
          from {
            opacity: 0;
            transform: translateY(10px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .category-modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 15px;
        }

        .modal-icon {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          background: #f5eadb;
          color: #a77b45;
          border-radius: 10px;
        }

        .modal-close {
          border: none;
          background: #f5f1eb;
          color: #725d49;
          width: 33px;
          height: 33px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          cursor: pointer;
        }

        .category-modal h3 {
          font-family: Georgia, serif;
          font-size: 23px;
          color: #49372e;
          margin: 0 0 7px;
        }

        .modal-description {
          color: #968779;
          font-size: 12px;
          margin: 0 0 23px;
        }

        .category-modal form label {
          display: block;
          font-size: 12px;
          font-weight: 600;
          color: #675244;
          margin-bottom: 9px;
        }

        .category-modal form input {
          box-sizing: border-box;
          width: 100%;
          padding: 12px 13px;
          border: 1px solid #e8ded1;
          border-radius: 8px;
          outline: none;
          color: #49372e;
          font-size: 13px;
        }

        .category-modal form input:focus {
          border-color: #a77b45;
          box-shadow: 0 0 0 3px rgba(167,123,69,.1);
        }

        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 23px;
        }

        .cancel-btn,
        .save-category-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          padding: 10px 15px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }

        .cancel-btn {
          border: 1px solid #e8ded1;
          background: white;
          color: #79552f;
        }

        .save-category-btn {
          border: none;
          background: #a77b45;
          color: white;
        }

        .save-category-btn:hover {
          background: #79552f;
        }

        .save-category-btn:disabled,
        .cancel-btn:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        /* DELETE CONFIRMATION */

        .category-delete-modal {
          position: relative;
          background: white;
          width: 100%;
          max-width: 390px;
          padding: 30px 25px 25px;
          border-radius: 15px;
          text-align: center;
          box-shadow: 0 15px 50px rgba(0,0,0,.18);
          animation: modalOpen .2s ease;
        }

        .delete-warning-icon {
          width: 57px;
          height: 57px;
          margin: 0 auto 17px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: #fff0ed;
          color: #c05d56;
        }

        .delete-modal-close {
          position: absolute;
          top: 14px;
          right: 14px;
          width: 32px;
          height: 32px;
          display: grid;
          place-items: center;
          border: none;
          border-radius: 50%;
          background: #f5f1eb;
          color: #725d49;
          cursor: pointer;
        }

        .category-delete-modal h3 {
          margin: 0 0 10px;
          font-family: Georgia, serif;
          font-size: 22px;
          color: #49372e;
        }

        .category-delete-modal p {
          margin: 0;
          color: #938477;
          font-size: 13px;
          line-height: 1.7;
        }

        .category-delete-modal p strong {
          color: #49372e;
        }

        .delete-modal-actions {
          display: flex;
          justify-content: center;
          gap: 12px;
          margin-top: 25px;
        }

        .delete-cancel-btn,
        .delete-confirm-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          min-width: 115px;
          padding: 11px 15px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: .2s;
        }

        .delete-cancel-btn {
          background: white;
          border: 1px solid #e8ded1;
          color: #79552f;
        }

        .delete-cancel-btn:hover {
          background: #faf7f2;
        }

        .delete-confirm-btn {
          background: #c05d56;
          border: 1px solid #c05d56;
          color: white;
        }

        .delete-confirm-btn:hover {
          background: #a74740;
          border-color: #a74740;
        }

        .delete-confirm-btn:disabled,
        .delete-cancel-btn:disabled,
        .delete-modal-close:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        @media(max-width:700px) {
          .category-page {
            padding: 18px;
          }

          .category-header,
          .category-card-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .category-search {
            width: 100%;
            box-sizing: border-box;
          }

          .add-category-btn {
            width: 100%;
          }

          .delete-modal-actions {
            flex-direction: column-reverse;
          }

          .delete-cancel-btn,
          .delete-confirm-btn {
            width: 100%;
          }
        }

      `}</style>

    </div>
  );
}
