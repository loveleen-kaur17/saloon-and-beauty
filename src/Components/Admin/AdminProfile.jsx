import { useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  Phone,
  Users,
  ShieldCheck,
  Lock,
  Pencil,
  Camera,
  Sparkles,
  ArrowRight,
  Check,
  X
} from "lucide-react";
import {
  getmyprofile,
  updateMyProfile,
  changeMyPassword
} from "../../services/AuthService";
import { toast } from "react-toastify";

export default function AdminProfile() {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    gender: "",
    profileImage: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");

  const [passwordData, setPasswordData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  // GET ADMIN PROFILE
  const fetchProfile = async () => {
    try {
      setLoading(true);

      const res = await getmyprofile();

      if (res.data.success) {
        const data = res.data.data;

        setProfile({
          name: data.name || "",
          email: data.email || "",
          phone: data.phone || "",
          gender: data.gender || "",
          profileImage: data.profileImage || ""
        });

        setPreview(data.profileImage || "");
      } else {
        toast.error(res.data.message || "Unable to load profile");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load profile"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // HANDLE PROFILE INPUT
  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // HANDLE IMAGE
  const handleImageChange = (e) => {
    const selectedFile = e.target.files[0];

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      toast.error("Please select a valid image");
      return;
    }

    setImage(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  // UPDATE PROFILE
  const handleUpdateProfile = async (e) => {
    e.preventDefault();

    if (!profile.name.trim() || !profile.email.trim() || !profile.phone.trim()) {
      toast.error("Please fill all required fields");
      return;
    }

    if (!/^[0-9]{10}$/.test(profile.phone)) {
      toast.error("Enter a valid 10 digit phone number");
      return;
    }

    try {
      setSaving(true);

      const formData = new FormData();

      formData.append("name", profile.name);
      formData.append("email", profile.email);
      formData.append("phone", profile.phone);
      formData.append("gender", profile.gender);

      if (image) {
        formData.append("profileImage", image);
      }

      const res = await updateMyProfile(formData);

      if (res.data.success) {
        const updatedData = res.data.data;

        setProfile({
          name: updatedData.name || "",
          email: updatedData.email || "",
          phone: updatedData.phone || "",
          gender: updatedData.gender || "",
          profileImage: updatedData.profileImage || ""
        });

        setPreview(updatedData.profileImage || "");
        setImage(null);

        localStorage.setItem("name", updatedData.name || "");
        localStorage.setItem("email", updatedData.email || "");

        window.dispatchEvent(new Event("authChanged"));

        setEditing(false);
        toast.success("Profile updated successfully");
      } else {
        toast.error(
          Array.isArray(res.data.message)
            ? res.data.message.join(", ")
            : res.data.message || "Profile update failed"
        );
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Something went wrong"
      );
    } finally {
      setSaving(false);
    }
  };

  // PASSWORD INPUT
  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswordData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // CHANGE PASSWORD
  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (
      !passwordData.oldPassword ||
      !passwordData.newPassword ||
      !passwordData.confirmPassword
    ) {
      toast.error("Please fill all password fields");
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast.error("New password must contain at least 6 characters");
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error("New password and confirm password do not match");
      return;
    }

    if (passwordData.oldPassword === passwordData.newPassword) {
      toast.error("New password must be different");
      return;
    }

    try {
      setChangingPassword(true);

      const res = await changeMyPassword({
        oldPassword: passwordData.oldPassword,
        newPassword: passwordData.newPassword
      });

      if (res.data.success) {
        toast.success("Password changed successfully");

        setPasswordData({
          oldPassword: "",
          newPassword: "",
          confirmPassword: ""
        });

        setShowPasswordForm(false);
      } else {
        toast.error(res.data.message || "Password update failed");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to change password"
      );
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-profile-loading">
        <div className="ap-loader-ring" />
        <span>Loading your profile...</span>
        <style>{`
          .admin-profile-loading {
            min-height: 420px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 12px;
            color: var(--adm-muted);
            font-size: 15px;
            font-weight: 600;
          }
          .ap-loader-ring {
            width: 38px;
            height: 38px;
            border: 3px solid var(--adm-border);
            border-top-color: var(--elora-gold);
            border-radius: 50%;
            animation: apSpin 0.8s linear infinite;
          }
          @keyframes apSpin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <>
      <style>{`
        .admin-profile-page {
          scroll-behavior: smooth;
        }

        /* ---- 1. PAGE HEADER BANNER ---- */
        .ap-header-banner {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 18px;
          padding-bottom: 18px;
          margin-bottom: 24px;
          border-bottom: 1px solid rgba(214, 160, 75, 0.28);
          position: relative;
        }

        .ap-header-banner::after {
          content: "";
          position: absolute;
          left: 0;
          bottom: -1px;
          width: 96px;
          height: 2px;
          background: linear-gradient(90deg, #D6A04B 0%, rgba(214, 160, 75, 0.1) 100%);
        }

        .ap-eyebrow {
          display: inline-block;
          font-size: 11px;
          letter-spacing: 0.18em;
          font-weight: 700;
          color: var(--elora-gold-deep);
          text-transform: uppercase;
          margin-bottom: 5px;
        }

        html[data-theme="dark"] .ap-eyebrow {
          color: var(--elora-gold-bright);
        }

        .ap-title-row {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .ap-title-row h2 {
          margin: 0 !important;
          font-size: 34px !important;
          font-weight: 700 !important;
          color: var(--adm-text-strong) !important;
          font-family: "Cormorant Garamond", "Playfair Display", Georgia, serif !important;
          line-height: 1.08;
        }

        .ap-lotus-accent {
          color: var(--elora-gold);
          opacity: 0.85;
          flex-shrink: 0;
        }

        .ap-subtitle {
          margin: 6px 0 0 !important;
          font-size: 14px !important;
          color: var(--adm-muted) !important;
          text-transform: none !important;
          letter-spacing: 0 !important;
          font-weight: 400 !important;
        }

        .ap-header-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          height: 42px;
          padding: 0 22px;
          border-radius: 999px;
          background: var(--adm-primary-btn);
          color: var(--adm-primary-btn-text);
          border: 1px solid rgba(214, 160, 75, 0.55);
          font-size: 13.5px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 6px 18px rgba(50, 23, 7, 0.18);
          transition: transform 0.25s ease, box-shadow 0.25s ease, filter 0.25s ease;
        }

        .ap-header-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 26px rgba(214, 160, 75, 0.34);
          filter: brightness(1.06);
        }

        /* ---- 2. MAIN TWO-COLUMN GRID ---- */
        .ap-main-grid {
          display: grid;
          grid-template-columns: 330px minmax(0, 1fr);
          gap: 22px;
          align-items: stretch;
          margin-bottom: 22px;
        }

        /* Left Summary Card */
        .ap-summary-card {
          background: var(--adm-surface);
          border: 1px solid var(--adm-border);
          border-radius: 20px;
          padding: 26px 22px 22px;
          box-shadow: var(--adm-shadow);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          position: relative;
          overflow: hidden;
          transition: transform 0.28s ease, box-shadow 0.28s ease, border-color 0.28s ease;
        }

        .ap-summary-card::after {
          content: "";
          position: absolute;
          left: -20px;
          right: -20px;
          bottom: -30px;
          height: 75px;
          background: radial-gradient(ellipse at center, rgba(214, 160, 75, 0.18) 0%, transparent 72%);
          pointer-events: none;
        }

        .ap-summary-card:hover {
          transform: translateY(-3px);
          border-color: var(--adm-border-strong);
          box-shadow: var(--adm-shadow-hover);
        }

        .ap-summary-top {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          position: relative;
          z-index: 2;
        }

        .ap-avatar-stage {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          margin-bottom: 14px;
        }

        .ap-leaf-wing {
          color: var(--elora-gold);
          opacity: 0.72;
        }

        .ap-avatar-ring {
          position: relative;
          width: 112px;
          height: 112px;
          border-radius: 50%;
          padding: 4px;
          background: linear-gradient(135deg, #F5D69D 0%, #D6A04B 55%, #9D692A 100%);
          box-shadow: 0 8px 24px rgba(214, 160, 75, 0.34);
          transition: transform 0.35s ease;
        }

        .ap-summary-card:hover .ap-avatar-ring {
          transform: scale(1.03);
        }

        .ap-avatar-inner {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          overflow: hidden;
          background: var(--adm-surface-alt);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .ap-avatar-inner img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .ap-avatar-placeholder {
          font-size: 38px;
          font-weight: 800;
          color: var(--elora-choc);
          background: linear-gradient(135deg, #FFF5E4, #F5E1C9);
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: "Cormorant Garamond", Georgia, serif;
        }

        .ap-camera-badge {
          position: absolute;
          bottom: 2px;
          right: 2px;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: linear-gradient(135deg, #F5D69D 0%, #D6A04B 100%);
          color: #321707;
          border: 2px solid var(--adm-surface);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(50, 23, 7, 0.25);
          transition: transform 0.2s ease;
        }

        .ap-camera-badge:hover {
          transform: scale(1.1);
        }

        .ap-summary-top h3 {
          margin: 0 0 3px;
          font-size: 23px;
          font-weight: 700;
          color: var(--adm-text-strong);
          font-family: "Cormorant Garamond", Georgia, serif;
        }

        .ap-summary-email {
          margin: 0 0 12px;
          font-size: 13px;
          color: var(--adm-muted);
          word-break: break-all;
        }

        .ap-role-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 14px;
          border-radius: 999px;
          background: var(--adm-badge-bg);
          color: var(--adm-badge-text);
          border: 1px solid rgba(214, 160, 75, 0.42);
          font-size: 12px;
          font-weight: 700;
        }

        .ap-summary-footer {
          margin-top: 20px;
          padding-top: 16px;
          border-top: 1px solid var(--adm-border);
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
          position: relative;
          z-index: 2;
        }

        .ap-mini-meta {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .ap-mini-meta-label {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 10.5px;
          font-weight: 700;
          letter-spacing: 0.06em;
          color: var(--adm-muted);
          text-transform: uppercase;
        }

        .ap-mini-meta strong {
          font-size: 13.5px;
          color: var(--adm-text-strong);
          overflow-wrap: anywhere;
        }

        /* ---- 3. RIGHT PERSONAL INFO CARD ---- */
        .ap-details-card {
          background: var(--adm-surface);
          border: 1px solid var(--adm-border);
          border-radius: 20px;
          padding: 24px 26px;
          box-shadow: var(--adm-shadow);
          position: relative;
          overflow: hidden;
          transition: transform 0.28s ease, box-shadow 0.28s ease, border-color 0.28s ease;
        }

        .ap-details-card:hover {
          transform: translateY(-3px);
          border-color: var(--adm-border-strong);
          box-shadow: var(--adm-shadow-hover);
        }

        .ap-corner-botanical {
          position: absolute;
          top: 10px;
          right: 12px;
          width: 96px;
          height: 68px;
          pointer-events: none;
          opacity: 0.55;
        }

        .ap-card-heading {
          display: flex;
          align-items: center;
          gap: 13px;
          padding-bottom: 16px;
          margin-bottom: 20px;
          border-bottom: 1px solid var(--adm-border);
        }

        .ap-card-icon-badge {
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

        html[data-theme="dark"] .ap-card-icon-badge {
          color: #241106;
        }

        .ap-card-heading h3 {
          margin: 0 !important;
          font-size: 23px !important;
          color: var(--adm-text-strong) !important;
          font-family: "Cormorant Garamond", Georgia, serif !important;
        }

        .ap-card-heading p {
          margin: 2px 0 0 !important;
          font-size: 13px !important;
          color: var(--adm-muted) !important;
        }

        .ap-form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px;
        }

        .ap-field {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .ap-field label {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 12.8px;
          font-weight: 700;
          color: var(--adm-text-strong);
        }

        .ap-field label svg {
          color: var(--elora-gold);
        }

        .ap-input-box {
          display: flex;
          align-items: center;
          gap: 10px;
          height: 46px;
          padding: 0 14px;
          border-radius: 12px;
          border: 1px solid rgba(214, 160, 75, 0.36);
          background: var(--adm-surface-alt);
          color: var(--adm-text-strong);
          transition: border-color 0.25s ease, box-shadow 0.25s ease, background 0.25s ease;
        }

        .ap-input-box.is-editable {
          background: var(--adm-input-bg);
          border-color: var(--elora-gold);
        }

        .ap-input-box:focus-within {
          border-color: var(--elora-gold);
          box-shadow: 0 0 0 3px rgba(214, 160, 75, 0.2);
        }

        .ap-input-lead-icon {
          color: var(--elora-gold-deep);
          flex-shrink: 0;
        }

        html[data-theme="dark"] .ap-input-lead-icon {
          color: var(--elora-gold-bright);
        }

        .ap-input-box input,
        .ap-input-box select {
          width: 100%;
          height: 100%;
          border: none !important;
          outline: none !important;
          background: transparent !important;
          box-shadow: none !important;
          color: var(--adm-text-strong) !important;
          font-size: 13.8px;
          font-weight: 500;
        }

        .ap-input-box input:disabled,
        .ap-input-box select:disabled {
          cursor: default;
          opacity: 0.92;
        }

        .ap-form-actions {
          margin-top: 20px;
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          flex-wrap: wrap;
        }

        .ap-cancel-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          height: 40px;
          padding: 0 18px;
          border-radius: 10px;
          border: 1px solid var(--adm-border);
          background: var(--adm-surface-alt);
          color: var(--adm-text-strong);
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }

        .ap-save-btn {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          height: 40px;
          padding: 0 20px;
          border-radius: 10px;
          border: 1px solid rgba(214, 160, 75, 0.5);
          background: var(--adm-primary-btn);
          color: var(--adm-primary-btn-text);
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .ap-save-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 6px 16px rgba(214, 160, 75, 0.28);
        }

        /* ---- 4. ACCOUNT SECURITY CARD ---- */
        .ap-security-card {
          background: var(--adm-surface);
          border: 1px solid var(--adm-border);
          border-radius: 20px;
          padding: 22px 26px;
          box-shadow: var(--adm-shadow);
          position: relative;
          overflow: hidden;
          transition: transform 0.28s ease, box-shadow 0.28s ease, border-color 0.28s ease;
        }

        .ap-security-card:hover {
          transform: translateY(-2px);
          border-color: var(--adm-border-strong);
          box-shadow: var(--adm-shadow-hover);
        }

        .ap-security-wave {
          position: absolute;
          right: 0;
          bottom: 0;
          width: 340px;
          height: 110px;
          pointer-events: none;
          opacity: 0.7;
        }

        .ap-security-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 18px;
          position: relative;
          z-index: 2;
        }

        .ap-security-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .ap-shield-badge {
          width: 56px;
          height: 56px;
          border-radius: 16px;
          background: linear-gradient(135deg, #F5D69D 0%, #D6A04B 100%);
          color: #321707;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 8px 20px rgba(214, 160, 75, 0.34);
          border: 1px solid rgba(255, 244, 214, 0.8);
        }

        .ap-security-left h3 {
          margin: 0 !important;
          font-size: 22px !important;
          color: var(--adm-text-strong) !important;
          font-family: "Cormorant Garamond", Georgia, serif !important;
        }

        .ap-security-left p {
          margin: 4px 0 0 !important;
          font-size: 13.5px !important;
          color: var(--adm-muted) !important;
        }

        .ap-password-form {
          margin-top: 22px;
          padding-top: 20px;
          border-top: 1px solid var(--adm-border);
          position: relative;
          z-index: 2;
          animation: admFadeUp 0.3s ease both;
        }

        .ap-password-actions {
          margin-top: 18px;
          display: flex;
          justify-content: flex-end;
        }

        @media (max-width: 980px) {
          .ap-main-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 640px) {
          .ap-form-grid {
            grid-template-columns: 1fr;
          }
          .ap-details-card,
          .ap-security-card {
            padding: 18px 16px;
          }
          .ap-title-row h2 {
            font-size: 28px !important;
          }
        }
      `}</style>

      <div className="admin-profile-page adm-fade-up">
        {/* 1. PAGE HEADER */}
        <div className="ap-header-banner">
          <div>
            <span className="ap-eyebrow">ACCOUNT SETTINGS</span>
            <div className="ap-title-row">
              <h2>My Profile</h2>
              <Sparkles size={22} className="ap-lotus-accent" />
            </div>
            <p className="ap-subtitle">
              Manage your personal information and account security.
            </p>
          </div>

          {!editing && (
            <button
              type="button"
              className="ap-header-btn"
              onClick={() => setEditing(true)}
            >
              <Pencil size={15} />
              <span>Edit Profile</span>
            </button>
          )}
        </div>

        {/* 2. PROFILE MAIN GRID */}
        <div className="ap-main-grid">
          {/* LEFT PROFILE SUMMARY CARD */}
          <div className="ap-summary-card">
            <div className="ap-summary-top">
              <div className="ap-avatar-stage">
                <svg
                  className="ap-leaf-wing"
                  width="26"
                  height="38"
                  viewBox="0 0 26 38"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M22 34 C12 25, 8 15, 6 4 C14 10, 20 20, 22 34 Z"
                    fill="currentColor"
                    fillOpacity="0.22"
                    stroke="currentColor"
                    strokeWidth="1.2"
                  />
                </svg>

                <div className="ap-avatar-ring">
                  <div className="ap-avatar-inner">
                    {preview ? (
                      <img src={preview} alt="Admin Profile" />
                    ) : (
                      <div className="ap-avatar-placeholder">
                        {profile.name?.charAt(0)?.toUpperCase() || "A"}
                      </div>
                    )}
                  </div>

                  {editing && (
                    <label
                      className="ap-camera-badge"
                      title="Change Profile Photo"
                    >
                      <Camera size={15} />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        hidden
                      />
                    </label>
                  )}
                </div>

                <svg
                  className="ap-leaf-wing"
                  width="26"
                  height="38"
                  viewBox="0 0 26 38"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 34 C14 25, 18 15, 20 4 C12 10, 6 20, 4 34 Z"
                    fill="currentColor"
                    fillOpacity="0.22"
                    stroke="currentColor"
                    strokeWidth="1.2"
                  />
                </svg>
              </div>

              <h3>{profile.name || "Admin"}</h3>
              <p className="ap-summary-email">{profile.email}</p>

              <span className="ap-role-pill">
                <ShieldCheck size={14} />
                <span>Administrator</span>
              </span>
            </div>

            <div className="ap-summary-footer">
              <div className="ap-mini-meta">
                <span className="ap-mini-meta-label">
                  <Phone size={12} /> Phone Number
                </span>
                <strong>{profile.phone || "Not added"}</strong>
              </div>

              <div className="ap-mini-meta">
                <span className="ap-mini-meta-label">
                  <UserRound size={12} /> Gender
                </span>
                <strong>{profile.gender || "Not added"}</strong>
              </div>
            </div>
          </div>

          {/* RIGHT PERSONAL INFORMATION CARD */}
          <div className="ap-details-card">
            <svg
              className="ap-corner-botanical"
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

            <div className="ap-card-heading">
              <div className="ap-card-icon-badge">
                <UserRound size={20} />
              </div>
              <div>
                <h3>Personal Information</h3>
                <p>Your basic account information</p>
              </div>
            </div>

            <form onSubmit={handleUpdateProfile}>
              <div className="ap-form-grid">
                <div className="ap-field">
                  <label htmlFor="adminName">
                    <UserRound size={14} /> Full Name
                  </label>
                  <div className={`ap-input-box ${editing ? "is-editable" : ""}`}>
                    <UserRound size={15} className="ap-input-lead-icon" />
                    <input
                      id="adminName"
                      type="text"
                      name="name"
                      value={profile.name}
                      onChange={handleChange}
                      disabled={!editing}
                      placeholder="Enter your name"
                      required
                    />
                  </div>
                </div>

                <div className="ap-field">
                  <label htmlFor="adminEmail">
                    <Mail size={14} /> Email Address
                  </label>
                  <div className={`ap-input-box ${editing ? "is-editable" : ""}`}>
                    <Mail size={15} className="ap-input-lead-icon" />
                    <input
                      id="adminEmail"
                      type="email"
                      name="email"
                      value={profile.email}
                      onChange={handleChange}
                      disabled={!editing}
                      placeholder="Enter your email"
                      required
                    />
                  </div>
                </div>

                <div className="ap-field">
                  <label htmlFor="adminPhone">
                    <Phone size={14} /> Phone Number
                  </label>
                  <div className={`ap-input-box ${editing ? "is-editable" : ""}`}>
                    <Phone size={15} className="ap-input-lead-icon" />
                    <input
                      id="adminPhone"
                      type="tel"
                      name="phone"
                      value={profile.phone}
                      onChange={handleChange}
                      disabled={!editing}
                      placeholder="Enter 10 digit phone number"
                      maxLength="10"
                      required
                    />
                  </div>
                </div>

                <div className="ap-field">
                  <label htmlFor="adminGender">
                    <Users size={14} /> Gender
                  </label>
                  <div className={`ap-input-box ${editing ? "is-editable" : ""}`}>
                    <Users size={15} className="ap-input-lead-icon" />
                    <select
                      id="adminGender"
                      name="gender"
                      value={profile.gender}
                      onChange={handleChange}
                      disabled={!editing}
                    >
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
              </div>

              {editing && (
                <div className="ap-form-actions">
                  <button
                    type="button"
                    className="ap-cancel-btn"
                    onClick={() => {
                      setEditing(false);
                      setImage(null);
                      fetchProfile();
                    }}
                  >
                    <X size={15} /> Cancel
                  </button>

                  <button
                    type="submit"
                    className="ap-save-btn"
                    disabled={saving}
                  >
                    <Check size={15} />
                    <span>{saving ? "Saving..." : "Save Changes"}</span>
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* 3. ACCOUNT SECURITY CARD */}
        <div className="ap-security-card">
          <svg
            className="ap-security-wave"
            viewBox="0 0 340 110"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M40 105 C120 75, 220 95, 338 30 L338 110 L40 110 Z"
              fill="#D6A04B"
              fillOpacity="0.12"
            />
            <path
              d="M90 108 C170 86, 250 100, 338 52"
              stroke="#D6A04B"
              strokeWidth="1.2"
              strokeOpacity="0.45"
            />
          </svg>

          <div className="ap-security-row">
            <div className="ap-security-left">
              <div className="ap-shield-badge">
                <Lock size={23} />
              </div>

              <div>
                <h3>Account Security</h3>
                <p>
                  Keep your account secure by updating your password regularly.
                </p>
              </div>
            </div>

            <button
              type="button"
              className="ap-header-btn"
              onClick={() => setShowPasswordForm(!showPasswordForm)}
            >
              <Lock size={14} />
              <span>{showPasswordForm ? "Cancel" : "Change Password"}</span>
              {!showPasswordForm && <ArrowRight size={14} />}
            </button>
          </div>

          {showPasswordForm && (
            <form className="ap-password-form" onSubmit={handleChangePassword}>
              <div className="ap-form-grid">
                <div className="ap-field">
                  <label htmlFor="oldPassword">
                    <Lock size={14} /> Current Password
                  </label>
                  <div className="ap-input-box is-editable">
                    <Lock size={15} className="ap-input-lead-icon" />
                    <input
                      id="oldPassword"
                      type="password"
                      name="oldPassword"
                      value={passwordData.oldPassword}
                      onChange={handlePasswordChange}
                      placeholder="Enter current password"
                      required
                    />
                  </div>
                </div>

                <div className="ap-field">
                  <label htmlFor="newPassword">
                    <Lock size={14} /> New Password
                  </label>
                  <div className="ap-input-box is-editable">
                    <Lock size={15} className="ap-input-lead-icon" />
                    <input
                      id="newPassword"
                      type="password"
                      name="newPassword"
                      value={passwordData.newPassword}
                      onChange={handlePasswordChange}
                      placeholder="Enter new password"
                      required
                    />
                  </div>
                </div>

                <div className="ap-field">
                  <label htmlFor="confirmPassword">
                    <ShieldCheck size={14} /> Confirm New Password
                  </label>
                  <div className="ap-input-box is-editable">
                    <ShieldCheck size={15} className="ap-input-lead-icon" />
                    <input
                      id="confirmPassword"
                      type="password"
                      name="confirmPassword"
                      value={passwordData.confirmPassword}
                      onChange={handlePasswordChange}
                      placeholder="Confirm new password"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="ap-password-actions">
                <button
                  type="submit"
                  className="ap-save-btn"
                  disabled={changingPassword}
                >
                  <Check size={15} />
                  <span>
                    {changingPassword ? "Updating..." : "Update Password"}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
