import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Home,
  ChevronRight,
  Image as ImageIcon,
  Eye,
  GraduationCap,
  Tag,
  IndianRupee,
  Clock,
  FileText,
  Save,
  RotateCcw,
  Check,
  Sparkles,
  BookOpen
} from "lucide-react";
import { toast } from "react-toastify";
import {
  Singlecourse,
  UpdateCourse,
  AllCategory
} from "../../../services/AdminService";

const DURATION_OPTIONS = [
  "1 Month",
  "2 Months",
  "3 Months",
  "6 Months",
  "8 Months",
  "1 Year",
  "1 Day",
  "2 Days",
  "3 Days"
];

export default function EditCourse() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [duration, setDuration] = useState("");
  const [price, setPrice] = useState("");
  const [status, setStatus] = useState("true");
  const [description, setDescription] = useState("");
  const [courseImage, setCourseImage] = useState("");
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // GET SINGLE COURSE & CATEGORIES
  useEffect(() => {
    const fetchCourse = async () => {
      try {
        setLoading(true);

        const [res, catRes] = await Promise.allSettled([
          Singlecourse({ _id: id }),
          AllCategory()
        ]);

        if (catRes.status === "fulfilled" && catRes.value?.data?.success) {
          const activeCats = (catRes.value.data.data || []).filter(
            (item) => item.status === true && item.isDelete !== true
          );
          setCategories(activeCats);
        }

        if (
          res.status === "fulfilled" &&
          res.value?.data?.success &&
          res.value?.data?.data
        ) {
          const course = res.value.data.data;

          setName(course.courseName || "");
          setCategory(course.category || "");
          setDuration(course.duration || "");
          setPrice(course.fee ?? "");
          setDescription(course.description || "");
          setCourseImage(course.image || "");

          setStatus(
            course.status === false ||
              course.status === "false" ||
              course.status === "Inactive"
              ? "false"
              : "true"
          );
        } else {
          toast.error(res.value?.data?.message || "Course not found!");
        }
      } catch (error) {
        console.log("Fetch Course Error:", error);

        toast.error(
          error.response?.data?.message || "Unable to load course details"
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchCourse();
    }
  }, [id]);

  // Preserve existing DB category & duration cleanly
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

  // UPDATE COURSE
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !name.trim() ||
      !category.trim() ||
      price === "" ||
      !duration.trim()
    ) {
      toast.error("Please fill all required fields.");
      return;
    }

    if (Number(price) < 0) {
      toast.error("Price cannot be negative.");
      return;
    }

    try {
      setSaving(true);

      const formData = {
        _id: id,
        courseName: name.trim(),
        category: category.trim(),
        duration: duration.trim(),
        fee: Number(price),
        description: description.trim(),
        status: status === "true"
      };

      const res = await UpdateCourse(formData);

      if (res.data.success) {
        toast.success(res.data.message || "Course updated successfully!");

        setTimeout(() => {
          navigate("/admin/courses");
        }, 700);
      } else {
        toast.error(res.data.message || "Unable to update course");
      }
    } catch (error) {
      console.log("Update Course Error:", error);

      toast.error(error.response?.data?.message || "Course update failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <style>{`
        .edit-course-page {
          padding: 22px 28px 36px;
          max-width: 1480px;
          margin: 0 auto;
          color: var(--adm-text);
          scroll-behavior: smooth;
        }

        /* ---- 1. BREADCRUMB & HERO HEADER ---- */
        .ec-hero-header {
          position: relative;
          border-radius: 20px;
          padding: 22px 28px;
          margin-bottom: 22px;
          background: linear-gradient(125deg, #FFF7E9 0%, #F7E6CD 55%, #EED3AE 100%);
          border: 1px solid rgba(214, 160, 75, 0.35);
          box-shadow: var(--adm-shadow);
          overflow: hidden;
        }

        html[data-theme="dark"] .ec-hero-header {
          background: linear-gradient(125deg, #2B160B 0%, #44220E 55%, #5C3316 100%);
          border-color: rgba(214, 160, 75, 0.32);
        }

        .ec-hero-media {
          position: absolute;
          right: 0;
          top: 0;
          bottom: 0;
          width: 42%;
          overflow: hidden;
          pointer-events: none;
        }

        .ec-hero-photo {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 35%;
          opacity: 0.45;
          -webkit-mask-image: linear-gradient(to left, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 100%);
          mask-image: linear-gradient(to left, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 100%);
        }

        .ec-hero-leaf {
          position: absolute;
          right: 22px;
          bottom: 8px;
          width: 84px;
          height: 84px;
          opacity: 0.6;
          pointer-events: none;
        }

        .ec-hero-inner {
          position: relative;
          z-index: 2;
        }

        .ec-breadcrumb {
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

        html[data-theme="dark"] .ec-breadcrumb {
          background: rgba(24, 12, 6, 0.68);
          color: #F2CC8A;
        }

        .ec-breadcrumb a {
          color: inherit;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          transition: color 0.2s ease;
        }

        .ec-breadcrumb a:hover {
          color: var(--elora-gold-deep);
        }

        .ec-crumb-home {
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: linear-gradient(135deg, #F5D69D, #D6A04B);
          color: #321707;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .ec-crumb-current {
          color: var(--adm-text-strong);
          font-weight: 700;
        }

        .ec-title-row {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .ec-title-row h2 {
          margin: 0 !important;
          font-size: clamp(28px, 3vw, 36px) !important;
          font-weight: 700 !important;
          color: var(--adm-text-strong) !important;
          font-family: "Cormorant Garamond", "Playfair Display", Georgia, serif !important;
          line-height: 1.08;
        }

        .ec-title-lotus {
          color: var(--elora-gold);
          flex-shrink: 0;
        }

        .ec-subtitle {
          margin: 6px 0 0 !important;
          font-size: 14px !important;
          color: var(--adm-muted) !important;
        }

        /* ---- 2. MAIN TOP GRID (LEFT COURSE PREVIEW + RIGHT DETAILS) ---- */
        .ec-top-grid {
          display: grid;
          grid-template-columns: 330px minmax(0, 1fr);
          gap: 20px;
          margin-bottom: 20px;
          align-items: stretch;
        }

        .ec-card {
          background: var(--adm-surface);
          border: 1px solid var(--adm-border);
          border-radius: 20px;
          padding: 22px 24px;
          box-shadow: var(--adm-shadow);
          position: relative;
          overflow: hidden;
          transition: transform 0.28s ease, box-shadow 0.28s ease, border-color 0.28s ease;
        }

        .ec-card:hover {
          transform: translateY(-2px);
          border-color: var(--adm-border-strong);
          box-shadow: var(--adm-shadow-hover);
        }

        /* Left Preview Card */
        .ec-image-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .ec-image-heading {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 9px;
          margin-bottom: 14px;
          color: var(--adm-text-strong);
        }

        .ec-image-heading h3 {
          margin: 0 !important;
          font-size: 20px !important;
          font-family: "Cormorant Garamond", Georgia, serif !important;
          color: var(--adm-text-strong) !important;
        }

        .ec-preview-box {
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

        .ec-preview-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.45s ease;
        }

        .ec-preview-box:hover .ec-preview-img {
          transform: scale(1.05);
        }

        .ec-preview-empty {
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

        .ec-current-badge {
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

        .ec-course-summary-meta {
          width: 100%;
          padding: 12px 14px;
          border-radius: 12px;
          background: var(--adm-surface-alt);
          border: 1px solid var(--adm-border);
          text-align: left;
          position: relative;
          z-index: 2;
        }

        .ec-course-summary-meta strong {
          display: block;
          font-size: 14.5px;
          color: var(--adm-text-strong);
          margin-bottom: 4px;
        }

        .ec-course-summary-meta span {
          display: block;
          font-size: 12px;
          color: var(--adm-muted);
        }

        .ec-leaf-bl,
        .ec-leaf-br {
          position: absolute;
          bottom: 0;
          width: 72px;
          height: 58px;
          pointer-events: none;
          opacity: 0.65;
        }

        .ec-leaf-bl {
          left: 0;
        }

        .ec-leaf-br {
          right: 0;
          transform: scaleX(-1);
        }

        /* Right Details Card */
        .ec-details-head {
          display: flex;
          align-items: center;
          gap: 13px;
          padding-bottom: 15px;
          margin-bottom: 18px;
          border-bottom: 1px solid var(--adm-border);
        }

        .ec-head-badge {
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

        html[data-theme="dark"] .ec-head-badge {
          color: #241106;
        }

        .ec-details-head h3 {
          margin: 0 !important;
          font-size: 23px !important;
          font-family: "Cormorant Garamond", Georgia, serif !important;
          color: var(--adm-text-strong) !important;
        }

        .ec-details-head p {
          margin: 2px 0 0 !important;
          font-size: 13px !important;
          color: var(--adm-muted) !important;
        }

        .ec-corner-leaf {
          position: absolute;
          top: 10px;
          right: 12px;
          width: 96px;
          height: 68px;
          pointer-events: none;
          opacity: 0.6;
        }

        .ec-form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px;
        }

        .ec-field {
          display: flex;
          flex-direction: column;
          gap: 7px;
          min-width: 0;
        }

        .ec-field.full {
          grid-column: 1 / -1;
        }

        .ec-field label {
          font-size: 13px;
          font-weight: 700;
          color: var(--adm-text-strong);
        }

        .ec-field label span {
          color: #C9514C;
        }

        .ec-input-box {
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

        .ec-input-box:focus-within {
          border-color: var(--elora-gold);
          background: var(--adm-input-bg);
          box-shadow: 0 0 0 3px rgba(214, 160, 75, 0.2);
        }

        .ec-input-icon {
          color: var(--elora-gold-deep);
          flex-shrink: 0;
        }

        html[data-theme="dark"] .ec-input-icon {
          color: var(--elora-gold-bright);
        }

        .ec-input-box input,
        .ec-input-box select {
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

        .ec-input-box select {
          cursor: pointer;
        }

        .ec-textarea-box {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 12px 14px;
          border-radius: 12px;
          border: 1px solid rgba(214, 160, 75, 0.38);
          background: var(--adm-surface-alt);
          transition: border-color 0.25s ease, box-shadow 0.25s ease, background 0.25s ease;
        }

        .ec-textarea-box:focus-within {
          border-color: var(--elora-gold);
          background: var(--adm-input-bg);
          box-shadow: 0 0 0 3px rgba(214, 160, 75, 0.2);
        }

        .ec-textarea-box .ec-input-icon {
          margin-top: 2px;
        }

        .ec-textarea-box textarea {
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

        /* ---- 3. BOTTOM COURSE STATUS & ACTIONS CARD ---- */
        .ec-bottom-card {
          padding: 20px 24px;
        }

        .ec-status-title {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 14px;
          color: var(--adm-text-strong);
        }

        .ec-status-title h3 {
          margin: 0 !important;
          font-size: 19px !important;
          font-family: "Cormorant Garamond", Georgia, serif !important;
          color: var(--adm-text-strong) !important;
        }

        .ec-bottom-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 18px;
          position: relative;
          z-index: 2;
        }

        .ec-status-cards {
          display: flex;
          align-items: stretch;
          gap: 14px;
          flex-wrap: wrap;
          flex: 1;
          min-width: 280px;
        }

        .ec-status-option {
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

        .ec-status-option input {
          display: none;
        }

        .ec-status-option:hover {
          border-color: var(--elora-gold);
          transform: translateY(-1px);
        }

        .ec-status-option.selected {
          border-color: var(--elora-gold);
          background: linear-gradient(135deg, #FFF7E8 0%, #F7E8CF 100%);
          box-shadow: 0 6px 16px rgba(214, 160, 75, 0.22);
        }

        html[data-theme="dark"] .ec-status-option.selected {
          background: linear-gradient(135deg, rgba(214, 160, 75, 0.2) 0%, rgba(157, 105, 42, 0.14) 100%);
        }

        .ec-radio-circle {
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

        .ec-status-option.selected .ec-radio-circle {
          background: #48240D;
          border-color: #D6A04B;
          color: #FFF8ED;
        }

        html[data-theme="dark"] .ec-status-option.selected .ec-radio-circle {
          background: #EAC075;
          color: #241106;
        }

        .ec-status-option strong {
          display: block;
          font-size: 13.8px;
          color: var(--adm-text-strong);
        }

        .ec-status-option small {
          display: block;
          font-size: 11.8px;
          color: var(--adm-muted);
        }

        .ec-mid-lotus {
          color: var(--elora-gold);
          opacity: 0.72;
          display: inline-flex;
          padding: 0 8px;
        }

        .ec-actions-wrap {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .ec-save-btn {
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

        .ec-save-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 12px 26px rgba(214, 160, 75, 0.36);
          filter: brightness(1.06);
        }

        .ec-save-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .ec-cancel-btn {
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

        .ec-cancel-btn:hover {
          background: var(--adm-surface);
          border-color: var(--elora-gold);
          transform: translateY(-1px);
        }

        .ec-bottom-wave {
          position: absolute;
          right: 0;
          bottom: 0;
          width: 320px;
          height: 82px;
          pointer-events: none;
          opacity: 0.65;
        }

        .ec-loading {
          min-height: 55vh;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 12px;
          color: var(--adm-muted);
        }

        .ec-spinner {
          width: 40px;
          height: 40px;
          border: 3px solid var(--adm-border);
          border-top-color: var(--elora-gold);
          border-radius: 50%;
          animation: ecSpin 0.8s linear infinite;
        }

        @keyframes ecSpin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 980px) {
          .ec-top-grid {
            grid-template-columns: 1fr;
          }
          .ec-mid-lotus {
            display: none;
          }
        }

        @media (max-width: 640px) {
          .edit-course-page {
            padding: 14px 12px 26px;
          }
          .ec-hero-header {
            padding: 18px 16px;
          }
          .ec-hero-media {
            display: none;
          }
          .ec-card {
            padding: 18px 16px;
          }
          .ec-form-grid {
            grid-template-columns: 1fr;
          }
          .ec-field.full {
            grid-column: auto;
          }
          .ec-status-option {
            max-width: none;
          }
          .ec-actions-wrap {
            width: 100%;
          }
          .ec-save-btn,
          .ec-cancel-btn {
            flex: 1;
          }
        }
      `}</style>

      <div className="edit-course-page adm-fade-up">
        {/* 1. HEADER & BREADCRUMB */}
        <div className="ec-hero-header">
          <div className="ec-hero-media" aria-hidden="true">
            <img
              src="/images/courseabout.jpg"
              alt=""
              className="ec-hero-photo"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>

          <svg
            className="ec-hero-leaf"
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

          <div className="ec-hero-inner">
            <nav className="ec-breadcrumb" aria-label="Breadcrumb">
              <Link to="/admin">
                <span className="ec-crumb-home">
                  <Home size={12} />
                </span>
              </Link>
              <ChevronRight size={13} />
              <Link to="/admin/courses">Courses</Link>
              <ChevronRight size={13} />
              <span className="ec-crumb-current">Edit Course</span>
            </nav>

            <div className="ec-title-row">
              <h2>Edit Course</h2>
              <Sparkles size={22} className="ec-title-lotus" />
            </div>

            <p className="ec-subtitle">
              Update your beauty academy course details and keep offerings current.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="ec-loading">
            <div className="ec-spinner" />
            <p>Loading course details...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {/* 2. TOP SPLIT: LEFT COURSE IMAGE PREVIEW + RIGHT DETAILS */}
            <div className="ec-top-grid">
              {/* LEFT: COURSE PREVIEW CARD */}
              <div className="ec-card ec-image-card">
                <div className="ec-image-heading">
                  <ImageIcon size={20} />
                  <h3>Course Preview</h3>
                </div>

                <div className="ec-preview-box">
                  {courseImage ? (
                    <img
                      src={courseImage}
                      alt={name || "Current course"}
                      className="ec-preview-img"
                    />
                  ) : (
                    <div className="ec-preview-empty">
                      <BookOpen size={34} />
                      <span>No course thumbnail</span>
                    </div>
                  )}

                  {courseImage && (
                    <span className="ec-current-badge">
                      <Eye size={12} />
                      <span>Current Image</span>
                    </span>
                  )}
                </div>

                <div className="ec-course-summary-meta">
                  <strong>{name || "Academy Course"}</strong>
                  <span>
                    {category || "Beauty Course"} · {duration || "Duration"} ·{" "}
                    {price !== "" ? `₹${Number(price).toLocaleString("en-IN")}` : "₹0"}
                  </span>
                </div>

                <svg
                  className="ec-leaf-bl"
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
                  className="ec-leaf-br"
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

              {/* RIGHT: COURSE DETAILS CARD */}
              <div className="ec-card">
                <svg
                  className="ec-corner-leaf"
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

                <div className="ec-details-head">
                  <div className="ec-head-badge">
                    <GraduationCap size={20} />
                  </div>
                  <div>
                    <h3>Course Details</h3>
                    <p>Update the academy course information below</p>
                  </div>
                </div>

                <div className="ec-form-grid">
                  {/* Course Name */}
                  <div className="ec-field">
                    <label htmlFor="editCourseName">
                      Course Name <span>*</span>
                    </label>
                    <div className="ec-input-box">
                      <GraduationCap size={16} className="ec-input-icon" />
                      <input
                        id="editCourseName"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter course name"
                        required
                      />
                    </div>
                  </div>

                  {/* Category */}
                  <div className="ec-field">
                    <label htmlFor="editCourseCategory">
                      Category <span>*</span>
                    </label>
                    <div className="ec-input-box">
                      <Tag size={16} className="ec-input-icon" />
                      <select
                        id="editCourseCategory"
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
                  <div className="ec-field">
                    <label htmlFor="editCoursePrice">
                      Price (₹) <span>*</span>
                    </label>
                    <div className="ec-input-box">
                      <IndianRupee size={16} className="ec-input-icon" />
                      <input
                        id="editCoursePrice"
                        type="number"
                        min="0"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="Enter course price"
                        required
                      />
                    </div>
                  </div>

                  {/* Duration */}
                  <div className="ec-field">
                    <label htmlFor="editCourseDuration">
                      Duration <span>*</span>
                    </label>
                    <div className="ec-input-box">
                      <Clock size={16} className="ec-input-icon" />
                      <select
                        id="editCourseDuration"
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
                  <div className="ec-field full">
                    <label htmlFor="editCourseDescription">Description</label>
                    <div className="ec-textarea-box">
                      <FileText size={16} className="ec-input-icon" />
                      <textarea
                        id="editCourseDescription"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Enter course description"
                        rows="4"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. BOTTOM FULL-WIDTH COURSE STATUS & ACTIONS */}
            <div className="ec-card ec-bottom-card">
              <svg
                className="ec-bottom-wave"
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

              <div className="ec-status-title">
                <Eye size={18} />
                <h3>Course Status</h3>
              </div>

              <div className="ec-bottom-row">
                <div className="ec-status-cards">
                  <label
                    className={`ec-status-option ${
                      status === "true" ? "selected" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="courseStatus"
                      value="true"
                      checked={status === "true"}
                      onChange={(e) => setStatus(e.target.value)}
                    />
                    <span className="ec-radio-circle">
                      <Check size={14} strokeWidth={3} />
                    </span>
                    <div>
                      <strong>Active</strong>
                      <small>Course is open for enrollment</small>
                    </div>
                  </label>

                  <label
                    className={`ec-status-option ${
                      status === "false" ? "selected" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="courseStatus"
                      value="false"
                      checked={status === "false"}
                      onChange={(e) => setStatus(e.target.value)}
                    />
                    <span className="ec-radio-circle">
                      <Check size={14} strokeWidth={3} />
                    </span>
                    <div>
                      <strong>Inactive</strong>
                      <small>Course is hidden from students</small>
                    </div>
                  </label>
                </div>

                <span className="ec-mid-lotus" aria-hidden="true">
                  <Sparkles size={22} />
                </span>

                <div className="ec-actions-wrap">
                  <button
                    type="submit"
                    className="ec-save-btn"
                    disabled={saving}
                  >
                    <Save size={15} />
                    <span>{saving ? "Saving..." : "Save Changes →"}</span>
                  </button>

                  <button
                    type="button"
                    className="ec-cancel-btn"
                    onClick={() => navigate("/admin/courses")}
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
