import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Home,
  ChevronRight,
  Image as ImageIcon,
  Eye,
  UploadCloud,
  BriefcaseBusiness,
  Scissors,
  Tag,
  IndianRupee,
  Clock,
  FileText,
  Save,
  RotateCcw,
  Check,
  Sparkles
} from "lucide-react";
import {
  SingleService,
  UpdateService,
  AllCategory
} from "../../../services/AdminService";
import { toast } from "react-toastify";

const DURATION_OPTIONS = [
  "15 Minutes",
  "30 Minutes",
  "45 Minutes",
  "60 Minutes",
  "90 Minutes",
  "2 Hours",
  "3 Hours",
  "4 Hours"
];

export default function EditService() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [serviceName, setServiceName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState("");
  const [status, setStatus] = useState("true");
  const [image, setImage] = useState(null);
  const [oldImage, setOldImage] = useState("");
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const imagePreviewUrl = useMemo(() => {
    if (!image) return "";
    return URL.createObjectURL(image);
  }, [image]);

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
    };
  }, [imagePreviewUrl]);

  // Fetch service details & real categories from backend
  useEffect(() => {
    const getServiceAndCategories = async () => {
      try {
        setLoading(true);

        const [serviceRes, catRes] = await Promise.allSettled([
          SingleService({ _id: id }),
          AllCategory()
        ]);

        if (catRes.status === "fulfilled" && catRes.value?.data?.success) {
          const activeCats = (catRes.value.data.data || []).filter(
            (item) => item.status === true && item.isDelete !== true
          );
          setCategories(activeCats);
        }

        if (
          serviceRes.status === "fulfilled" &&
          serviceRes.value?.data?.success
        ) {
          const data = serviceRes.value.data.data;

          setServiceName(data.serviceName || "");
          setDescription(data.description || "");
          setCategory(data.category || "");
          setPrice(data.price ?? "");
          setDuration(data.duration || "");
          setStatus(String(data.status));
          setOldImage(data.image || "");
        } else {
          toast.error(
            serviceRes.value?.data?.message || "Service not found"
          );
        }
      } catch (error) {
        console.log(error);
        toast.error("Unable to load service");
      } finally {
        setLoading(false);
      }
    };

    getServiceAndCategories();
  }, [id]);

  // Ensure existing category & duration values from MongoDB remain selectable
  const categoryOptions = useMemo(() => {
    const names = categories
      .map((item) => item.categoryName)
      .filter(Boolean);
    if (
      category &&
      !names.some((n) => n.toLowerCase() === category.trim().toLowerCase())
    ) {
      names.unshift(category);
    }
    return names;
  }, [categories, category]);

  const durationOptions = useMemo(() => {
    const list = [...DURATION_OPTIONS];
    if (
      duration &&
      !list.some((d) => d.toLowerCase() === duration.trim().toLowerCase())
    ) {
      list.unshift(duration);
    }
    return list;
  }, [duration]);

  // Update service
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      const formData = new FormData();

      formData.append("_id", id);
      formData.append("serviceName", serviceName);
      formData.append("description", description);
      formData.append("category", category);
      formData.append("price", price);
      formData.append("duration", duration);
      formData.append("status", status);

      if (image) {
        formData.append("image", image);
      }

      const res = await UpdateService(formData);

      if (res.data.success) {
        toast.success("Service updated successfully!");

        setTimeout(() => {
          navigate(-1);
        }, 1000);
      } else {
        toast.error(res.data.message || "Update failed");
      }
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong!");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <style>{`
        .edit-service-page {
          padding: 22px 28px 36px;
          max-width: 1480px;
          margin: 0 auto;
          color: var(--adm-text);
          scroll-behavior: smooth;
        }

        /* ---- 1. BREADCRUMB & HERO HEADER ---- */
        .es-hero-header {
          position: relative;
          border-radius: 20px;
          padding: 22px 28px;
          margin-bottom: 22px;
          background: linear-gradient(125deg, #FFF7E9 0%, #F7E6CD 55%, #EED3AE 100%);
          border: 1px solid rgba(214, 160, 75, 0.35);
          box-shadow: var(--adm-shadow);
          overflow: hidden;
        }

        html[data-theme="dark"] .es-hero-header {
          background: linear-gradient(125deg, #2B160B 0%, #44220E 55%, #5C3316 100%);
          border-color: rgba(214, 160, 75, 0.32);
        }

        .es-hero-media {
          position: absolute;
          right: 0;
          top: 0;
          bottom: 0;
          width: 42%;
          overflow: hidden;
          pointer-events: none;
        }

        .es-hero-photo {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 35%;
          opacity: 0.45;
          -webkit-mask-image: linear-gradient(to left, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 100%);
          mask-image: linear-gradient(to left, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 100%);
        }

        .es-hero-leaf {
          position: absolute;
          right: 22px;
          bottom: 8px;
          width: 84px;
          height: 84px;
          opacity: 0.6;
          pointer-events: none;
        }

        .es-hero-inner {
          position: relative;
          z-index: 2;
        }

        .es-breadcrumb {
          display: inline-flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 6px;
          padding: 5px 14px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.72);
          border: 1px solid rgba(214, 160, 75, 0.36);
          font-size: 12.2px;
          font-weight: 600;
          color: #6B4423;
          margin-bottom: 12px;
        }

        html[data-theme="dark"] .es-breadcrumb {
          background: rgba(24, 12, 6, 0.68);
          color: #F2CC8A;
        }

        .es-breadcrumb a {
          color: inherit;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          transition: color 0.2s ease;
        }

        .es-breadcrumb a:hover {
          color: var(--elora-gold-deep);
        }

        .es-crumb-home {
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: linear-gradient(135deg, #F5D69D, #D6A04B);
          color: #321707;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .es-crumb-current {
          color: var(--adm-text-strong);
          font-weight: 700;
        }

        .es-title-row {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .es-title-row h2 {
          margin: 0 !important;
          font-size: clamp(28px, 3vw, 36px) !important;
          font-weight: 700 !important;
          color: var(--adm-text-strong) !important;
          font-family: "Cormorant Garamond", "Playfair Display", Georgia, serif !important;
          line-height: 1.08;
        }

        .es-title-lotus {
          color: var(--elora-gold);
          flex-shrink: 0;
        }

        .es-subtitle {
          margin: 6px 0 0 !important;
          font-size: 14px !important;
          color: var(--adm-muted) !important;
        }

        /* ---- 2. MAIN TOP GRID (LEFT IMAGE + RIGHT DETAILS) ---- */
        .es-top-grid {
          display: grid;
          grid-template-columns: 330px minmax(0, 1fr);
          gap: 20px;
          margin-bottom: 20px;
          align-items: stretch;
        }

        .es-card {
          background: var(--adm-surface);
          border: 1px solid var(--adm-border);
          border-radius: 20px;
          padding: 22px 24px;
          box-shadow: var(--adm-shadow);
          position: relative;
          overflow: hidden;
          transition: transform 0.28s ease, box-shadow 0.28s ease, border-color 0.28s ease;
        }

        .es-card:hover {
          transform: translateY(-2px);
          border-color: var(--adm-border-strong);
          box-shadow: var(--adm-shadow-hover);
        }

        /* Left Image Card */
        .es-image-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .es-image-heading {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 9px;
          margin-bottom: 14px;
          color: var(--adm-text-strong);
        }

        .es-image-heading h3 {
          margin: 0 !important;
          font-size: 20px !important;
          font-family: "Cormorant Garamond", Georgia, serif !important;
          color: var(--adm-text-strong) !important;
        }

        .es-preview-box {
          position: relative;
          width: 100%;
          aspect-ratio: 4 / 3;
          border-radius: 16px;
          overflow: hidden;
          border: 1.5px solid rgba(214, 160, 75, 0.42);
          background: var(--adm-surface-alt);
          box-shadow: 0 8px 20px rgba(50, 23, 7, 0.09);
          margin-bottom: 16px;
        }

        .es-preview-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.45s ease;
        }

        .es-preview-box:hover .es-preview-img {
          transform: scale(1.05);
        }

        .es-preview-empty {
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 8px;
          color: var(--adm-muted);
          font-size: 13px;
        }

        .es-current-badge {
          position: absolute;
          top: 10px;
          right: 10px;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 4px 11px;
          border-radius: 999px;
          background: rgba(50, 23, 7, 0.84);
          backdrop-filter: blur(6px);
          color: #FFF4DC;
          border: 1px solid rgba(214, 160, 75, 0.5);
          font-size: 11px;
          font-weight: 700;
        }

        .es-change-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          height: 40px;
          padding: 0 22px;
          border-radius: 999px;
          background: var(--adm-primary-btn);
          color: var(--adm-primary-btn-text);
          border: 1px solid rgba(214, 160, 75, 0.52);
          font-size: 13.5px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 6px 16px rgba(50, 23, 7, 0.16);
          transition: transform 0.25s ease, box-shadow 0.25s ease, filter 0.25s ease;
          position: relative;
          z-index: 2;
        }

        .es-change-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 22px rgba(214, 160, 75, 0.34);
          filter: brightness(1.06);
        }

        .es-change-btn input {
          display: none;
        }

        .es-image-hint {
          margin: 10px 0 0 !important;
          font-size: 12px !important;
          color: var(--adm-muted) !important;
          position: relative;
          z-index: 2;
        }

        .es-file-pill {
          margin-top: 8px;
          padding: 3px 10px;
          border-radius: 999px;
          background: var(--adm-badge-bg);
          color: var(--adm-badge-text);
          font-size: 11.5px;
          font-weight: 600;
          max-width: 100%;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .es-leaf-bl,
        .es-leaf-br {
          position: absolute;
          bottom: 0;
          width: 72px;
          height: 58px;
          pointer-events: none;
          opacity: 0.65;
        }

        .es-leaf-bl {
          left: 0;
        }

        .es-leaf-br {
          right: 0;
          transform: scaleX(-1);
        }

        /* Right Details Card */
        .es-details-head {
          display: flex;
          align-items: center;
          gap: 13px;
          padding-bottom: 15px;
          margin-bottom: 18px;
          border-bottom: 1px solid var(--adm-border);
        }

        .es-head-badge {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: var(--adm-primary-btn);
          color: var(--elora-gold-bright);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border: 1px solid rgba(214, 160, 75, 0.45);
          box-shadow: 0 5px 14px rgba(50, 23, 7, 0.16);
        }

        html[data-theme="dark"] .es-head-badge {
          color: #241106;
        }

        .es-details-head h3 {
          margin: 0 !important;
          font-size: 23px !important;
          font-family: "Cormorant Garamond", Georgia, serif !important;
          color: var(--adm-text-strong) !important;
        }

        .es-details-head p {
          margin: 2px 0 0 !important;
          font-size: 13px !important;
          color: var(--adm-muted) !important;
        }

        .es-corner-leaf {
          position: absolute;
          top: 10px;
          right: 12px;
          width: 96px;
          height: 68px;
          pointer-events: none;
          opacity: 0.6;
        }

        .es-form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px;
        }

        .es-field {
          display: flex;
          flex-direction: column;
          gap: 7px;
          min-width: 0;
        }

        .es-field.full {
          grid-column: 1 / -1;
        }

        .es-field label {
          font-size: 13px;
          font-weight: 700;
          color: var(--adm-text-strong);
        }

        .es-field label span {
          color: #C9514C;
        }

        .es-input-box {
          display: flex;
          align-items: center;
          gap: 10px;
          height: 46px;
          padding: 0 14px;
          border-radius: 12px;
          border: 1px solid rgba(214, 160, 75, 0.38);
          background: var(--adm-surface-alt);
          color: var(--adm-text-strong);
          transition: border-color 0.25s ease, box-shadow 0.25s ease, background 0.25s ease;
        }

        .es-input-box:focus-within {
          border-color: var(--elora-gold);
          background: var(--adm-input-bg);
          box-shadow: 0 0 0 3px rgba(214, 160, 75, 0.2);
        }

        .es-input-icon {
          color: var(--elora-gold-deep);
          flex-shrink: 0;
        }

        html[data-theme="dark"] .es-input-icon {
          color: var(--elora-gold-bright);
        }

        .es-input-box input,
        .es-input-box select {
          width: 100%;
          height: 100%;
          border: none !important;
          outline: none !important;
          background: transparent !important;
          box-shadow: none !important;
          color: var(--adm-text-strong) !important;
          font-size: 13.8px;
          font-weight: 500;
          font-family: inherit;
        }

        .es-input-box select {
          cursor: pointer;
        }

        .es-textarea-box {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 12px 14px;
          border-radius: 12px;
          border: 1px solid rgba(214, 160, 75, 0.38);
          background: var(--adm-surface-alt);
          transition: border-color 0.25s ease, box-shadow 0.25s ease, background 0.25s ease;
        }

        .es-textarea-box:focus-within {
          border-color: var(--elora-gold);
          background: var(--adm-input-bg);
          box-shadow: 0 0 0 3px rgba(214, 160, 75, 0.2);
        }

        .es-textarea-box .es-input-icon {
          margin-top: 2px;
        }

        .es-textarea-box textarea {
          width: 100%;
          min-height: 92px;
          border: none !important;
          outline: none !important;
          background: transparent !important;
          box-shadow: none !important;
          color: var(--adm-text-strong) !important;
          font-size: 13.8px;
          font-family: inherit;
          line-height: 1.55;
          resize: vertical;
        }

        /* ---- 3. BOTTOM SERVICE STATUS & ACTIONS CARD ---- */
        .es-bottom-card {
          padding: 20px 24px;
        }

        .es-status-title {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 14px;
          color: var(--adm-text-strong);
        }

        .es-status-title h3 {
          margin: 0 !important;
          font-size: 19px !important;
          font-family: "Cormorant Garamond", Georgia, serif !important;
          color: var(--adm-text-strong) !important;
        }

        .es-bottom-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 18px;
          position: relative;
          z-index: 2;
        }

        .es-status-cards {
          display: flex;
          align-items: stretch;
          gap: 14px;
          flex-wrap: wrap;
          flex: 1;
          min-width: 280px;
        }

        .es-status-option {
          flex: 1;
          min-width: 200px;
          max-width: 270px;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 13px 16px;
          border-radius: 14px;
          border: 1px solid var(--adm-border);
          background: var(--adm-surface-alt);
          cursor: pointer;
          transition: all 0.25s ease;
          user-select: none;
        }

        .es-status-option input {
          display: none;
        }

        .es-status-option:hover {
          border-color: var(--elora-gold);
          transform: translateY(-1px);
        }

        .es-status-option.selected {
          border-color: var(--elora-gold);
          background: linear-gradient(135deg, #FFF7E8 0%, #F7E8CF 100%);
          box-shadow: 0 6px 16px rgba(214, 160, 75, 0.22);
        }

        html[data-theme="dark"] .es-status-option.selected {
          background: linear-gradient(135deg, rgba(214, 160, 75, 0.2) 0%, rgba(157, 105, 42, 0.14) 100%);
        }

        .es-radio-circle {
          width: 26px;
          height: 26px;
          border-radius: 50%;
          border: 1.5px solid var(--adm-border-strong);
          background: var(--adm-surface);
          color: transparent;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: all 0.22s ease;
        }

        .es-status-option.selected .es-radio-circle {
          background: #48240D;
          border-color: #D6A04B;
          color: #FFF8ED;
        }

        html[data-theme="dark"] .es-status-option.selected .es-radio-circle {
          background: #EAC075;
          color: #241106;
        }

        .es-status-option strong {
          display: block;
          font-size: 13.8px;
          color: var(--adm-text-strong);
        }

        .es-status-option small {
          display: block;
          font-size: 11.8px;
          color: var(--adm-muted);
        }

        .es-mid-lotus {
          color: var(--elora-gold);
          opacity: 0.72;
          display: inline-flex;
          padding: 0 8px;
        }

        .es-actions-wrap {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .es-save-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          height: 44px;
          padding: 0 24px;
          border-radius: 999px;
          background: var(--adm-primary-btn);
          color: var(--adm-primary-btn-text);
          border: 1px solid rgba(214, 160, 75, 0.55);
          font-size: 13.8px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 8px 20px rgba(50, 23, 7, 0.2);
          transition: transform 0.25s ease, box-shadow 0.25s ease, filter 0.25s ease;
        }

        .es-save-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 12px 26px rgba(214, 160, 75, 0.36);
          filter: brightness(1.06);
        }

        .es-save-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .es-cancel-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          height: 44px;
          padding: 0 22px;
          border-radius: 999px;
          background: var(--adm-surface-alt);
          color: var(--adm-text-strong);
          border: 1px solid rgba(214, 160, 75, 0.48);
          font-size: 13.5px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .es-cancel-btn:hover {
          background: var(--adm-surface);
          border-color: var(--elora-gold);
          transform: translateY(-1px);
        }

        .es-bottom-wave {
          position: absolute;
          right: 0;
          bottom: 0;
          width: 320px;
          height: 82px;
          pointer-events: none;
          opacity: 0.65;
        }

        /* ---- LOADING STATE ---- */
        .edit-loading {
          min-height: 55vh;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 12px;
          color: var(--adm-muted);
        }

        .edit-spinner {
          width: 40px;
          height: 40px;
          border: 3px solid var(--adm-border);
          border-top-color: var(--elora-gold);
          border-radius: 50%;
          animation: editSpin 0.8s linear infinite;
        }

        @keyframes editSpin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 980px) {
          .es-top-grid {
            grid-template-columns: 1fr;
          }
          .es-mid-lotus {
            display: none;
          }
        }

        @media (max-width: 640px) {
          .edit-service-page {
            padding: 14px 12px 26px;
          }
          .es-hero-header {
            padding: 18px 16px;
          }
          .es-hero-media {
            display: none;
          }
          .es-card {
            padding: 18px 16px;
          }
          .es-form-grid {
            grid-template-columns: 1fr;
          }
          .es-field.full {
            grid-column: auto;
          }
          .es-status-option {
            max-width: none;
          }
          .es-actions-wrap {
            width: 100%;
          }
          .es-save-btn,
          .es-cancel-btn {
            flex: 1;
          }
        }
      `}</style>

      <div className="edit-service-page adm-fade-up">
        {/* 1. HEADER & BREADCRUMB */}
        <div className="es-hero-header">
          <div className="es-hero-media" aria-hidden="true">
            <img
              src="/images/imghome1.jpg"
              alt=""
              className="es-hero-photo"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>

          <svg
            className="es-hero-leaf"
            viewBox="0 0 90 90"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M78 8 C54 22, 34 48, 22 82"
              stroke="#C9954E"
              strokeWidth="1.4"
            />
            <path
              d="M52 38 C42 24, 24 28, 28 42 C38 45, 48 42, 52 38 Z"
              fill="#D6A04B"
              fillOpacity="0.24"
            />
            <path
              d="M66 22 C58 8, 40 12, 44 26 C54 28, 62 25, 66 22 Z"
              fill="#D6A04B"
              fillOpacity="0.2"
            />
          </svg>

          <div className="es-hero-inner">
            <nav className="es-breadcrumb" aria-label="Breadcrumb">
              <Link to="/admin">
                <span className="es-crumb-home">
                  <Home size={12} />
                </span>
              </Link>
              <ChevronRight size={13} />
              <Link to="/admin/services">Services</Link>
              <ChevronRight size={13} />
              <span className="es-crumb-current">Edit Service</span>
            </nav>

            <div className="es-title-row">
              <h2>Edit Service</h2>
              <Sparkles size={22} className="es-title-lotus" />
            </div>

            <p className="es-subtitle">
              Update service details and keep your offerings fresh.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="edit-loading">
            <div className="edit-spinner" />
            <p>Loading service details...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {/* 2. TOP SPLIT: LEFT IMAGE + RIGHT FORM DETAILS */}
            <div className="es-top-grid">
              {/* LEFT: SERVICE IMAGE CARD */}
              <div className="es-card es-image-card">
                <div className="es-image-heading">
                  <ImageIcon size={20} />
                  <h3>Service Image</h3>
                </div>

                <div className="es-preview-box">
                  {imagePreviewUrl ? (
                    <img
                      src={imagePreviewUrl}
                      alt="New service preview"
                      className="es-preview-img"
                    />
                  ) : oldImage ? (
                    <img
                      src={oldImage}
                      alt={serviceName || "Current service"}
                      className="es-preview-img"
                    />
                  ) : (
                    <div className="es-preview-empty">
                      <ImageIcon size={34} />
                      <span>No image uploaded yet</span>
                    </div>
                  )}

                  {(imagePreviewUrl || oldImage) && (
                    <span className="es-current-badge">
                      <Eye size={12} />
                      <span>{image ? "New Image" : "Current Image"}</span>
                    </span>
                  )}
                </div>

                <label className="es-change-btn">
                  <UploadCloud size={16} />
                  <span>Change Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setImage(e.target.files[0] || null)}
                  />
                </label>

                <p className="es-image-hint">JPG, PNG (Max 2MB)</p>

                {image && <span className="es-file-pill">{image.name}</span>}

                <svg
                  className="es-leaf-bl"
                  viewBox="0 0 80 60"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 56 C22 42, 42 36, 70 46"
                    stroke="#D6A04B"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M28 40 C20 26, 36 20, 42 34 C36 38, 32 40, 28 40 Z"
                    fill="#D6A04B"
                    fillOpacity="0.22"
                  />
                </svg>

                <svg
                  className="es-leaf-br"
                  viewBox="0 0 80 60"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 56 C22 42, 42 36, 70 46"
                    stroke="#D6A04B"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M28 40 C20 26, 36 20, 42 34 C36 38, 32 40, 28 40 Z"
                    fill="#D6A04B"
                    fillOpacity="0.22"
                  />
                </svg>
              </div>

              {/* RIGHT: SERVICE DETAILS CARD */}
              <div className="es-card">
                <svg
                  className="es-corner-leaf"
                  viewBox="0 0 110 80"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M104 8 C76 18, 52 38, 22 68"
                    stroke="#D6A04B"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M68 28 C58 14, 42 18, 45 32 C56 34, 65 32, 68 28 Z"
                    fill="#D6A04B"
                    fillOpacity="0.25"
                  />
                  <path
                    d="M90 18 C82 4, 66 8, 70 22 C80 24, 88 22, 90 18 Z"
                    fill="#D6A04B"
                    fillOpacity="0.2"
                  />
                </svg>

                <div className="es-details-head">
                  <div className="es-head-badge">
                    <BriefcaseBusiness size={20} />
                  </div>
                  <div>
                    <h3>Service Details</h3>
                    <p>Update the service information below</p>
                  </div>
                </div>

                <div className="es-form-grid">
                  {/* Service Name */}
                  <div className="es-field">
                    <label htmlFor="editServiceName">
                      Service Name <span>*</span>
                    </label>
                    <div className="es-input-box">
                      <Scissors size={16} className="es-input-icon" />
                      <input
                        id="editServiceName"
                        type="text"
                        placeholder="Enter service name"
                        value={serviceName}
                        onChange={(e) => setServiceName(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  {/* Category */}
                  <div className="es-field">
                    <label htmlFor="editServiceCategory">
                      Category <span>*</span>
                    </label>
                    <div className="es-input-box">
                      <Tag size={16} className="es-input-icon" />
                      <select
                        id="editServiceCategory"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        required
                      >
                        <option value="">Select category</option>
                        {categoryOptions.map((catName) => (
                          <option key={catName} value={catName}>
                            {catName}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Price */}
                  <div className="es-field">
                    <label htmlFor="editServicePrice">
                      Price (₹) <span>*</span>
                    </label>
                    <div className="es-input-box">
                      <IndianRupee size={16} className="es-input-icon" />
                      <input
                        id="editServicePrice"
                        type="number"
                        min="0"
                        placeholder="Enter price"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  {/* Duration */}
                  <div className="es-field">
                    <label htmlFor="editServiceDuration">
                      Duration <span>*</span>
                    </label>
                    <div className="es-input-box">
                      <Clock size={16} className="es-input-icon" />
                      <select
                        id="editServiceDuration"
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                        required
                      >
                        <option value="">Select duration</option>
                        {durationOptions.map((dur) => (
                          <option key={dur} value={dur}>
                            {dur}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Description */}
                  <div className="es-field full">
                    <label htmlFor="editServiceDescription">
                      Description <span>*</span>
                    </label>
                    <div className="es-textarea-box">
                      <FileText size={16} className="es-input-icon" />
                      <textarea
                        id="editServiceDescription"
                        placeholder="Write service description..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        required
                        rows="4"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. BOTTOM FULL-WIDTH SERVICE STATUS & ACTIONS */}
            <div className="es-card es-bottom-card">
              <svg
                className="es-bottom-wave"
                viewBox="0 0 320 90"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M20 88 C110 56, 210 74, 320 24 L320 90 L20 90 Z"
                  fill="#D6A04B"
                  fillOpacity="0.12"
                />
                <path
                  d="M70 88 C160 66, 240 76, 320 42"
                  stroke="#D6A04B"
                  strokeWidth="1.2"
                  strokeOpacity="0.45"
                />
              </svg>

              <div className="es-status-title">
                <Eye size={18} />
                <h3>Service Status</h3>
              </div>

              <div className="es-bottom-row">
                <div className="es-status-cards">
                  <label
                    className={`es-status-option ${
                      status === "true" ? "selected" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="status"
                      value="true"
                      checked={status === "true"}
                      onChange={(e) => setStatus(e.target.value)}
                    />
                    <span className="es-radio-circle">
                      <Check size={14} strokeWidth={3} />
                    </span>
                    <div>
                      <strong>Active</strong>
                      <small>Service is available</small>
                    </div>
                  </label>

                  <label
                    className={`es-status-option ${
                      status === "false" ? "selected" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="status"
                      value="false"
                      checked={status === "false"}
                      onChange={(e) => setStatus(e.target.value)}
                    />
                    <span className="es-radio-circle">
                      <Check size={14} strokeWidth={3} />
                    </span>
                    <div>
                      <strong>Inactive</strong>
                      <small>Service is unavailable</small>
                    </div>
                  </label>
                </div>

                <span className="es-mid-lotus" aria-hidden="true">
                  <Sparkles size={22} />
                </span>

                <div className="es-actions-wrap">
                  <button
                    type="submit"
                    className="es-save-btn"
                    disabled={saving}
                  >
                    <Save size={15} />
                    <span>{saving ? "Saving..." : "Save Changes →"}</span>
                  </button>

                  <button
                    type="button"
                    className="es-cancel-btn"
                    onClick={() => navigate(-1)}
                  >
                    <RotateCcw size={15} />
                    <span>Cancel</span>
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </>
  );
}
