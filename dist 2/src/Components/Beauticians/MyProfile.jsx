
import { useEffect, useState } from "react";
import {
  getBeauticianProfile,
  updateBeauticianProfile,
  changeBeauticianPassword,
} from "../../services/BeauticianService";

export default function MyProfile() {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    gender: "",
    specialization: "",
    profileImage: "",
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [passwordData, setPasswordData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  // Fetch Profile
  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await getBeauticianProfile();

      if (res.data.success) {
        const user = res.data.data || {};

        setProfile({
          name: user.name || "",
          email: user.email || "",
          phone: user.phone || "",
          gender: user.gender || "",
          specialization: user.specialization || "",
          profileImage: user.profileImage || "",
        });

        setPreview(user.profileImage || "");
      } else {
        setError(res.data.message || "Unable to load profile");
      }
    } catch (err) {
      console.log(err);
      setError(
        err.response?.data?.message || "Unable to load profile"
      );
    } finally {
      setLoading(false);
    }
  };

  // Input Change
  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Image Change
  const handleImage = (e) => {
    const file = e.target.files[0];

    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  // Update Profile
 

const handleUpdate = async (e) => {
  e.preventDefault();

  try {
    setSaving(true);
    setMessage("");
    setError("");

    const formData = new FormData();

    formData.append("name", profile.name);
    formData.append("email", profile.email);
    formData.append("phone", profile.phone);
    formData.append("gender", profile.gender);

    if (image) {
      formData.append("profileImage", image);
    }

    const res = await updateBeauticianProfile(formData);

    if (res.data.success) {
      localStorage.setItem("name", profile.name);
      window.dispatchEvent(new Event("authChanged"));
      setMessage("Profile updated successfully!");
      setImage(null);
      await fetchProfile();
    } else {
      setError(res.data.message || "Profile update failed");
    }

  } catch (err) {
    console.log("Update Error:", err);
    setError(
      err.response?.data?.message || "Unable to update profile"
    );
  } finally {
    setSaving(false);
  }
};



  // Password Input
  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswordData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Change Password
  const handleChangePassword = async (e) => {
    e.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError("New password and confirm password do not match");
      return;
    }

    try {
      setChangingPassword(true);

      const res = await changeBeauticianPassword({
        oldPassword: passwordData.oldPassword,
        newPassword: passwordData.newPassword,
      });

      if (res.data.success) {
        setPasswordMessage(
          res.data.message || "Password changed successfully"
        );

        setPasswordData({
          oldPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      } else {
        setPasswordError(res.data.message || "Password change failed");
      }
    } catch (err) {
      console.log(err);
      setPasswordError(
        err.response?.data?.message || "Unable to change password"
      );
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) {
    return (
      <>
        <style>{`
          .mp-loading {
            padding: 40px;
            text-align: center;
            color: #574438;
          }
        `}</style>
        <div className="mp-loading">Loading profile...</div>
      </>
    );
  }

  return (
    <>
      <style>{`
        .mp-page {
          width: 100%;
          color: #574438;
          font-family: var(--font-sans);
        }

        .mp-heading {
          font-family: var(--font-serif);
          font-weight: 500;
          font-size: 29px;
          margin: 0 0 8px;
        }

        .mp-subtitle {
          color: #918477;
          font-size: 14px;
          margin: 0 0 25px;
        }

        .mp-card {
          background: #fff;
          border: 1px solid #eee5d9;
          border-radius: 12px;
          padding: 25px;
          margin-bottom: 22px;
          box-shadow: 0 4px 15px rgba(87,68,56,0.04);
        }

        .mp-card h3 {
          font-family: Georgia, serif;
          font-size: 19px;
          margin: 0 0 22px;
          color: #574438;
        }

        .mp-profile-top {
          display: flex;
          align-items: center;
          gap: 22px;
          padding-bottom: 23px;
          margin-bottom: 25px;
          border-bottom: 1px solid #eee5d9;
          flex-wrap: wrap;
        }

        .mp-avatar {
          width: 105px;
          height: 105px;
          border-radius: 50%;
          object-fit: cover;
          border: 3px solid #e8d9c5;
          background: #f8f3eb;
        }

        .mp-upload {
          display: inline-block;
          background: #f8f3eb;
          color: #574438;
          border: 1px solid #dfcdb5;
          padding: 9px 16px;
          border-radius: 6px;
          font-size: 13px;
          cursor: pointer;
          margin-top: 9px;
        }

        .mp-upload input {
          display: none;
        }

        .mp-profile-name {
          font-family: Georgia, serif;
          font-size: 20px;
          margin: 0 0 5px;
        }

        .mp-profile-email {
          color: #938477;
          font-size: 13px;
          margin: 0;
        }

        .mp-form-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 19px;
        }

        .mp-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .mp-field label {
          font-size: 13px;
          font-weight: 600;
          color: #574438;
        }

        .mp-field input,
        .mp-field select {
          width: 100%;
          padding: 12px;
          border: 1px solid #e5dbcf;
          border-radius: 6px;
          outline: none;
          font-size: 14px;
          color: #574438;
          background: #fff;
          box-sizing: border-box;
        }

        .mp-field input:focus,
        .mp-field select:focus {
          border-color: #b89462;
        }

        .mp-field input:disabled {
          background: #f7f4ef;
          color: #8b8178;
          cursor: not-allowed;
        }

        .mp-btn {
          background: #574438;
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 6px;
          cursor: pointer;
          font-size: 14px;
          margin-top: 22px;
          transition: 0.2s;
        }

        .mp-btn:hover {
          background: #765c48;
        }

        .mp-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .mp-message {
          background: #f2e8d4;
          color: #6e4e1e;
          border: 1px solid rgba(184, 148, 98, 0.3);
          padding: 11px 14px;
          border-radius: 6px;
          font-size: 13px;
          margin-bottom: 15px;
        }

        .mp-error {
          background: #fff0ed;
          color: #b33c2d;
          padding: 11px 14px;
          border-radius: 6px;
          font-size: 13px;
          margin-bottom: 15px;
        }

        @media(max-width: 650px) {
          .mp-card {
            padding: 18px;
          }

          .mp-form-grid {
            grid-template-columns: 1fr;
          }

          .mp-heading {
            font-size: 23px;
          }
        }
      `}</style>

      <div className="mp-page">
        <h2 className="mp-heading">My Profile</h2>
        <p className="mp-subtitle">
          Manage your personal information and account settings.
        </p>

        {/* Profile Information */}
        <div className="mp-card">
          <h3>Personal Information</h3>

          {message && <div className="mp-message">{message}</div>}
          {error && <div className="mp-error">{error}</div>}

          <form onSubmit={handleUpdate}>
            <div className="mp-profile-top">
              <img
                src={
                  preview ||
                  "https://placehold.co/120x120?text=Profile"
                }
                alt="Profile"
                className="mp-avatar"
              />

              <div>
                <h4 className="mp-profile-name">
                  {profile.name || "Beautician"}
                </h4>

                <p className="mp-profile-email">
                  {profile.email}
                </p>

                <label className="mp-upload">
                  Change Profile Image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImage}
                  />
                </label>
              </div>
            </div>

            <div className="mp-form-grid">
              <div className="mp-field">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={profile.name}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  required
                />
              </div>

              <div className="mp-field">
                <label>Email Address</label>
                <input
                  type="email"
                  value={profile.email}
                  disabled
                />
              </div>

              <div className="mp-field">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={profile.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                />
              </div>

              <div className="mp-field">
                <label>Gender</label>
                <select
                  name="gender"
                  value={profile.gender}
                  onChange={handleChange}
                >
                  <option value="">Select Gender</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="mp-field">
                <label>Specialization</label>
                <input
                  type="text"
                  value={profile.specialization}
                  disabled
                />
              </div>
            </div>

            <button className="mp-btn" type="submit" disabled={saving}>
              {saving ? "Updating..." : "Save Changes"}
            </button>
          </form>
        </div>

        {/* Change Password */}
        <div className="mp-card">
          <h3>Change Password</h3>

          {passwordMessage && (
            <div className="mp-message">{passwordMessage}</div>
          )}

          {passwordError && (
            <div className="mp-error">{passwordError}</div>
          )}

          <form onSubmit={handleChangePassword}>
            <div className="mp-form-grid">
              <div className="mp-field">
                <label>Current Password</label>
                <input
                  type="password"
                  name="oldPassword"
                  value={passwordData.oldPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter current password"
                  required
                />
              </div>

              <div className="mp-field">
                <label>New Password</label>
                <input
                  type="password"
                  name="newPassword"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter new password"
                  required
                  minLength={6}
                />
              </div>

              <div className="mp-field">
                <label>Confirm New Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  placeholder="Confirm new password"
                  required
                  minLength={6}
                />
              </div>
            </div>

            <button
              className="mp-btn"
              type="submit"
              disabled={changingPassword}
            >
              {changingPassword ? "Changing..." : "Change Password"}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
