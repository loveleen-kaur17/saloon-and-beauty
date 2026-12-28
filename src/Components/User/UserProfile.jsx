import { useEffect, useState } from "react";
import {
  getmyprofile,
  updateMyProfile,
  changeMyPassword,
} from "../../services/AuthService";
import { toast } from "react-toastify";
import { Camera, Edit3, KeyRound, Save, X } from "lucide-react";

export default function UserProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [preview, setPreview] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const fetchProfile = async () => {
    try {
      const res = await getmyprofile();

      if (res.data?.success) {
        const data = res.data.data;

        setProfile(data);
        setName(data.name || "");
        setEmail(data.email || "");
        setPhone(data.phone || "");
        setGender(data.gender || "");
        setPreview(data.profileImage || "");
      }
    } catch (error) {
      toast.error("Profile loading failed");
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleImage = (e) => {
    const file = e.target.files[0];

    if (file) {
      setProfileImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      const formData = new FormData();

      formData.append("name", name);
      formData.append("email", email);
      formData.append("phone", phone);
      formData.append("gender", gender);

      if (profileImage) {
        formData.append("profileImage", profileImage);
      }

      const res = await updateMyProfile(formData);

      if (res.data?.success) {
        toast.success("Profile updated successfully");

        setEditMode(false);
        setProfileImage(null);

        localStorage.setItem("name", res.data.data.name);
        localStorage.setItem("email", res.data.data.email);

        window.dispatchEvent(new Event("authChanged"));

        fetchProfile();
      } else {
        toast.error(
          Array.isArray(res.data?.message)
            ? res.data.message.join(", ")
            : res.data?.message
        );
      }
    } catch (error) {
      toast.error("Profile update failed");
      console.log(error);
    }
  };

  const handlePassword = async (e) => {
    e.preventDefault();

    try {
      if (newPassword.length < 6) {
        toast.error("Password must be at least 6 characters");
        return;
      }

      const res = await changeMyPassword({
        oldPassword,
        newPassword,
      });

      if (res.data?.success) {
        toast.success("Password changed successfully");

        setOldPassword("");
        setNewPassword("");
        setShowPassword(false);
      } else {
        toast.error(res.data?.message);
      }
    } catch (error) {
      toast.error("Password change failed");
      console.log(error);
    }
  };

  const handleCancel = () => {
    setEditMode(false);
    setProfileImage(null);

    if (profile) {
      setName(profile.name || "");
      setEmail(profile.email || "");
      setPhone(profile.phone || "");
      setGender(profile.gender || "");
      setPreview(profile.profileImage || "");
    }
  };

  if (loading) {
    return (
      <div className="elora-up-state">
        <div className="elora-up-spinner" />
        <p>Loading Profile...</p>
        <style>{profileStyles}</style>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="elora-up-state">
        <p>Profile not found</p>
        <style>{profileStyles}</style>
      </div>
    );
  }

  return (
    <main className="user-profile-page">
      <div className="up-container">
        <div className="profile-heading">
          <span className="up-eyebrow">
            <span className="up-eyebrow-line" />
            Elora Beauty Academy
            <span className="up-eyebrow-line" />
          </span>
          <h1 className="up-heading">
            My <em>Profile</em>
          </h1>
          <p className="up-subtitle">Manage your personal information</p>
        </div>

        <div className="profile-container">
          {/* LEFT CARD */}
          <aside className="up-card profile-left">
            <div className="profile-image-box">
              <div className="profile-avatar-ring">
                {preview ? (
                  <img src={preview} alt={profile.name || "Profile"} />
                ) : (
                  <div className="profile-avatar-fallback">
                    {(profile.name || "E").charAt(0).toUpperCase()}
                  </div>
                )}
              </div>

              {editMode && (
                <label className="image-upload">
                  <Camera size={14} />
                  <span>Change Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImage}
                    hidden
                  />
                </label>
              )}

              <h2>{profile.name}</h2>
              <p>{profile.email}</p>
            </div>

            <div className="profile-left-info">
              <span>Member Since</span>
              <strong>
                {profile.createdAt
                  ? new Date(profile.createdAt).toLocaleDateString()
                  : "Not available"}
              </strong>
            </div>

            <button
              type="button"
              className="up-btn up-btn-outline password-btn"
              onClick={() => setShowPassword(!showPassword)}
            >
              <KeyRound size={15} />
              <span>
                {showPassword ? "Close Change Password" : "Change Password"}
              </span>
            </button>
          </aside>

          {/* RIGHT CARD */}
          <section className="up-card profile-right">
            <div className="profile-top">
              <div>
                <h2>Personal Information</h2>
                <p>Your account details</p>
              </div>

              {!editMode && (
                <button
                  type="button"
                  className="up-btn up-btn-primary"
                  onClick={() => setEditMode(true)}
                >
                  <Edit3 size={15} />
                  <span>Edit Profile</span>
                </button>
              )}
            </div>

            <form onSubmit={handleUpdate}>
              <div className="profile-fields">
                <div className="profile-field">
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={!editMode}
                    required
                  />
                </div>

                <div className="profile-field">
                  <label>Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={!editMode}
                    required
                  />
                </div>

                <div className="profile-field">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    disabled={!editMode}
                    required
                  />
                </div>

                <div className="profile-field">
                  <label>Gender</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    disabled={!editMode}
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="profile-field">
                  <label>Account Created</label>
                  <input
                    type="text"
                    value={
                      profile.createdAt
                        ? new Date(profile.createdAt).toLocaleDateString()
                        : "Not available"
                    }
                    disabled
                  />
                </div>
              </div>

              {editMode && (
                <div className="profile-buttons">
                  <button type="submit" className="up-btn up-btn-primary">
                    <Save size={15} />
                    <span>Save Changes</span>
                  </button>

                  <button
                    type="button"
                    className="up-btn up-btn-outline"
                    onClick={handleCancel}
                  >
                    <X size={15} />
                    <span>Cancel</span>
                  </button>
                </div>
              )}
            </form>

            {showPassword && (
              <div className="password-section">
                <h2>Change Password</h2>

                <form onSubmit={handlePassword}>
                  <div className="profile-field">
                    <label>Current Password</label>
                    <input
                      type="password"
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                      required
                    />
                  </div>

                  <div className="profile-field">
                    <label>New Password</label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      minLength="6"
                    />
                  </div>

                  <button type="submit" className="up-btn up-btn-gold">
                    Update Password
                  </button>
                </form>
              </div>
            )}
          </section>
        </div>
      </div>

      <style>{profileStyles}</style>
    </main>
  );
}

const profileStyles = `
  .user-profile-page {
    min-height: 80vh;
    padding: clamp(32px, 4vw, 56px) 0 clamp(56px, 6vw, 84px);
    background: var(--up-hero-grad);
    color: var(--text);
  }

  .profile-heading {
    text-align: center;
    margin-bottom: 34px;
  }

  .profile-heading .up-heading {
    font-size: clamp(32px, 4vw, 44px);
  }

  .profile-container {
    width: min(94%, 1320px);
    max-width: 1320px;
    margin: 0 auto;
    display: grid;
    grid-template-columns: 310px 1fr;
    gap: 24px;
    align-items: start;
  }

  .profile-left,
  .profile-right {
    padding: clamp(22px, 3vw, 32px);
  }

  .profile-left:hover,
  .profile-right:hover {
    transform: none;
  }

  .profile-image-box {
    text-align: center;
  }

  .profile-avatar-ring {
    width: 132px;
    height: 132px;
    margin: 0 auto 14px;
    padding: 4px;
    border-radius: 50%;
    background: var(--up-gold-grad);
    box-shadow: var(--up-card-shadow);
  }

  .profile-avatar-ring img,
  .profile-avatar-fallback {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    object-fit: cover;
  }

  .profile-avatar-fallback {
    background: var(--up-surface-soft);
    color: var(--primary);
    display: grid;
    place-items: center;
    font-family: var(--font-serif);
    font-size: 46px;
  }

  .profile-image-box h2 {
    font-family: var(--font-serif);
    color: var(--brown);
    font-size: 22px;
    margin: 0 0 4px;
  }

  .profile-image-box p {
    color: var(--muted);
    font-size: 13px;
    margin: 0;
    overflow-wrap: anywhere;
  }

  .image-upload {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin: 12px auto 14px;
    padding: 8px 16px;
    border-radius: 999px;
    background: var(--up-surface-soft);
    border: 1px solid var(--border);
    color: var(--brown);
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
  }

  .profile-left-info {
    margin-top: 24px;
    padding: 15px 16px;
    border-radius: 14px;
    background: var(--up-surface-soft);
    border: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .profile-left-info span {
    color: var(--muted);
    font-size: 12px;
  }

  .profile-left-info strong {
    color: var(--brown);
    font-size: 14px;
  }

  .password-btn {
    width: 100%;
    margin-top: 18px;
  }

  .profile-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 14px;
    margin-bottom: 24px;
    padding-bottom: 16px;
    border-bottom: 1px solid var(--border);
  }

  .profile-top h2,
  .password-section h2 {
    font-family: var(--font-serif);
    color: var(--brown);
    font-size: 24px;
    margin: 0 0 4px;
  }

  .profile-top p {
    color: var(--muted);
    font-size: 13px;
    margin: 0;
  }

  .profile-fields {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px;
  }

  .profile-field {
    display: flex;
    flex-direction: column;
    gap: 7px;
  }

  .profile-field label {
    color: var(--brown);
    font-size: 13.5px;
    font-weight: 600;
  }

  .profile-field input,
  .profile-field select {
    width: 100%;
    padding: 12px 14px;
    border-radius: 10px;
    border: 1px solid var(--border);
    background: var(--up-input-bg);
    color: var(--text);
    font-size: 15px;
    outline: none;
  }

  .profile-field input:disabled,
  .profile-field select:disabled {
    background: var(--up-surface-soft);
    color: var(--muted);
    opacity: 1;
  }

  .profile-field input:focus,
  .profile-field select:focus {
    border-color: var(--gold);
  }

  .profile-buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 22px;
  }

  .password-section {
    border-top: 1px solid var(--border);
    margin-top: 28px;
    padding-top: 24px;
  }

  .password-section form {
    max-width: 420px;
    display: flex;
    flex-direction: column;
    gap: 14px;
    margin-top: 14px;
  }

  .elora-up-state {
    min-height: 65vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    background: var(--up-bg);
    color: var(--muted);
  }

  .elora-up-spinner {
    width: 34px;
    height: 34px;
    border: 2px solid var(--border);
    border-top-color: var(--primary);
    border-radius: 50%;
    animation: upSpin 0.8s linear infinite;
  }

  @keyframes upSpin {
    to { transform: rotate(360deg); }
  }

  @media (max-width: 820px) {
    .profile-container {
      grid-template-columns: 1fr;
    }

    .profile-fields {
      grid-template-columns: 1fr;
    }
  }
`;
