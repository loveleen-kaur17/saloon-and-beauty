
import { useEffect, useState } from "react";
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
        Loading profile...
        <style>{`
          .admin-profile-loading {
            min-height: 400px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #806b58;
            font-size: 16px;
            font-weight: 600;
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="admin-profile-page">

      <div className="profile-heading">
        <div>
          <span className="profile-eyebrow">ACCOUNT SETTINGS</span>
          <h2>My Profile</h2>
          <p>Manage your personal information and account security.</p>
        </div>

        {!editing && (
          <button
            className="edit-profile-btn"
            onClick={() => setEditing(true)}
          >
            ✎ Edit Profile
          </button>
        )}
      </div>

      <div className="profile-main-grid">

        {/* PROFILE CARD */}
        <div className="profile-card">

          <div className="profile-card-top">
            <div className="profile-image-wrapper">
              {preview ? (
                <img src={preview} alt="Admin Profile" />
              ) : (
                <div className="profile-placeholder">
                  {profile.name?.charAt(0)?.toUpperCase() || "A"}
                </div>
              )}
            </div>

            {editing && (
              <label className="image-upload-btn">
                Change Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  hidden
                />
              </label>
            )}

            <h3>{profile.name || "Admin"}</h3>
            <p>{profile.email}</p>
            <span className="admin-role">Administrator</span>
          </div>

          <div className="profile-card-bottom">
            <div className="profile-info">
              <span>PHONE NUMBER</span>
              <strong>{profile.phone || "Not added"}</strong>
            </div>

            <div className="profile-info">
              <span>GENDER</span>
              <strong>{profile.gender || "Not added"}</strong>
            </div>
          </div>

        </div>

        {/* PROFILE DETAILS */}
        <div className="profile-details-card">

          <div className="section-heading">
            <div>
              <h3>Personal Information</h3>
              <p>Your basic account information</p>
            </div>
          </div>

          <form onSubmit={handleUpdateProfile}>

            <div className="profile-form-grid">

              <div className="profile-field">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={profile.name}
                  onChange={handleChange}
                  disabled={!editing}
                  placeholder="Enter your name"
                  required
                />
              </div>

              <div className="profile-field">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={profile.email}
                  onChange={handleChange}
                  disabled={!editing}
                  placeholder="Enter your email"
                  required
                />
              </div>

              <div className="profile-field">
                <label>Phone Number</label>
                <input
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

              <div className="profile-field">
                <label>Gender</label>
                <select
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

            {editing && (
              <div className="profile-form-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => {
                    setEditing(false);
                    setImage(null);
                    fetchProfile();
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-profile-btn"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            )}

          </form>

        </div>
      </div>

      {/* PASSWORD SECTION */}
      <div className="password-card">

        <div className="password-card-content">
          <div className="password-icon">🔒</div>

          <div>
            <h3>Account Security</h3>
            <p>Keep your account secure by updating your password regularly.</p>
          </div>
        </div>

        <button
          className="password-toggle-btn"
          onClick={() => setShowPasswordForm(!showPasswordForm)}
        >
          {showPasswordForm ? "Cancel" : "Change Password"}
        </button>

        {showPasswordForm && (
          <form
            className="password-form"
            onSubmit={handleChangePassword}
          >

            <div className="profile-form-grid">

              <div className="profile-field">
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

              <div className="profile-field">
                <label>New Password</label>
                <input
                  type="password"
                  name="newPassword"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter new password"
                  required
                />
              </div>

              <div className="profile-field">
                <label>Confirm New Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  placeholder="Confirm new password"
                  required
                />
              </div>

            </div>

            <button
              type="submit"
              className="save-profile-btn"
              disabled={changingPassword}
            >
              {changingPassword ? "Updating..." : "Update Password"}
            </button>

          </form>
        )}

      </div>

      <style>{`
        .admin-profile-page {
          padding: 30px;
          background: #F8F3EB;
          min-height: 100vh;
          color: #574438;
          font-family: Georgia, serif;
        }

        .profile-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 28px;
        }

        .profile-eyebrow {
          color: #B89462;
          font-size: 11px;
          letter-spacing: 2px;
          font-weight: bold;
        }

        .profile-heading h2 {
          font-size: 30px;
          margin: 8px 0;
          color: #574438;
        }

        .profile-heading p,
        .section-heading p {
          color: #938273;
          font-size: 14px;
          margin: 0;
        }

        .edit-profile-btn,
        .save-profile-btn,
        .password-toggle-btn {
          background: #574438;
          color: white;
          border: none;
          padding: 12px 21px;
          border-radius: 7px;
          cursor: pointer;
          font-size: 13px;
          transition: 0.3s;
        }

        .edit-profile-btn:hover,
        .save-profile-btn:hover,
        .password-toggle-btn:hover {
          background: #B89462;
        }

        .profile-main-grid {
          display: grid;
          grid-template-columns: 300px 1fr;
          gap: 22px;
          align-items: stretch;
        }

        .profile-card,
        .profile-details-card,
        .password-card {
          background: #fff;
          border: 1px solid #EAE0D3;
          border-radius: 12px;
          padding: 25px;
        }

        .profile-card {
          text-align: center;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .profile-image-wrapper {
          width: 105px;
          height: 105px;
          border-radius: 50%;
          margin: 0 auto 13px;
          overflow: hidden;
          border: 4px solid #F1E7D9;
          background: #F8F3EB;
        }

        .profile-image-wrapper img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .profile-placeholder {
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 42px;
          color: #B89462;
        }

        .image-upload-btn {
          display: inline-block;
          margin-bottom: 12px;
          font-size: 12px;
          color: #A17C4E;
          cursor: pointer;
          text-decoration: underline;
        }

        .profile-card-top h3 {
          font-size: 19px;
          margin: 10px 0 5px;
        }

        .profile-card-top p {
          color: #938273;
          font-size: 13px;
          overflow-wrap: anywhere;
        }

        .admin-role {
          display: inline-block;
          margin-top: 7px;
          background: #F6EFE5;
          color: #987448;
          padding: 6px 15px;
          border-radius: 20px;
          font-size: 11px;
        }

        .profile-card-bottom {
          border-top: 1px solid #EEE5DA;
          margin-top: 25px;
          padding-top: 20px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          text-align: left;
        }

        .profile-info {
          display: flex;
          flex-direction: column;
          gap: 7px;
          min-width: 0;
        }

        .profile-info span {
          color: #A18D7A;
          font-size: 10px;
          letter-spacing: 1px;
        }

        .profile-info strong {
          font-size: 13px;
          overflow-wrap: anywhere;
        }

        .section-heading {
          margin-bottom: 25px;
        }

        .section-heading h3,
        .password-card h3 {
          font-size: 19px;
          margin: 0 0 7px;
        }

        .profile-form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 22px;
        }

        .profile-field {
          display: flex;
          flex-direction: column;
          gap: 9px;
        }

        .profile-field label {
          font-size: 13px;
          font-weight: bold;
          color: #705B49;
        }

        .profile-field input,
        .profile-field select {
          width: 100%;
          box-sizing: border-box;
          padding: 12px 13px;
          border: 1px solid #E5D9CA;
          border-radius: 6px;
          outline: none;
          background: #FFFEFC;
          color: #574438;
          font-family: inherit;
          font-size: 13px;
        }

        .profile-field input:focus,
        .profile-field select:focus {
          border-color: #B89462;
        }

        .profile-field input:disabled,
        .profile-field select:disabled {
          background: #FAF7F2;
          color: #806F5F;
          cursor: not-allowed;
        }

        .profile-form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 25px;
        }

        .cancel-btn {
          padding: 12px 20px;
          border: 1px solid #D8C9B7;
          background: white;
          color: #705B49;
          border-radius: 7px;
          cursor: pointer;
        }

        .password-card {
          margin-top: 22px;
        }

        .password-card-content {
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .password-icon {
          width: 45px;
          height: 45px;
          border-radius: 9px;
          background: #F6EFE5;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
        }

        .password-card-content p {
          color: #938273;
          font-size: 13px;
          margin: 0;
        }

        .password-toggle-btn {
          margin-top: 20px;
        }

        .password-form {
          border-top: 1px solid #EEE5DA;
          margin-top: 22px;
          padding-top: 22px;
        }

        .password-form .save-profile-btn {
          margin-top: 22px;
        }

        button:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        @media(max-width: 850px) {
          .profile-main-grid {
            grid-template-columns: 1fr;
          }

          .profile-card {
            min-height: 250px;
          }
        }

        @media(max-width: 600px) {
          .admin-profile-page {
            padding: 18px 12px;
          }

          .profile-heading {
            align-items: flex-start;
            flex-direction: column;
          }

          .profile-heading h2 {
            font-size: 25px;
          }

          .profile-card,
          .profile-details-card,
          .password-card {
            padding: 19px;
          }

          .profile-form-grid {
            grid-template-columns: 1fr;
            gap: 17px;
          }

          .profile-form-actions {
            flex-direction: column-reverse;
          }

          .profile-form-actions button {
            width: 100%;
          }

          .password-card-content {
            align-items: flex-start;
          }
        }
      `}</style>

    </div>
  );
}
