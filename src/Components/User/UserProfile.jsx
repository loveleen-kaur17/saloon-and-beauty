
import { useEffect, useState } from "react";
import {
  getmyprofile,
  updateMyProfile,
  changeMyPassword
} from "../../services/AuthService";
import { toast } from "react-toastify";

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

  // GET PROFILE
  const fetchProfile = async () => {
    try {
      const res = await getmyprofile();

      if (res.data.success) {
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

  // IMAGE CHANGE
  const handleImage = (e) => {
    const file = e.target.files[0];

    if (file) {
      setProfileImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  // EDIT PROFILE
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

      if (res.data.success) {
        toast.success("Profile updated successfully");

        setEditMode(false);
        setProfileImage(null);

        localStorage.setItem("name", res.data.data.name);
        localStorage.setItem("email", res.data.data.email);

        window.dispatchEvent(new Event("authChanged"));

        fetchProfile();
      } else {
        toast.error(
          Array.isArray(res.data.message)
            ? res.data.message.join(", ")
            : res.data.message
        );
      }

    } catch (error) {
      toast.error("Profile update failed");
      console.log(error);
    }
  };

  // CHANGE PASSWORD
  const handlePassword = async (e) => {
    e.preventDefault();

    try {
      if (newPassword.length < 6) {
        toast.error("Password must be at least 6 characters");
        return;
      }

      const res = await changeMyPassword({
        oldPassword,
        newPassword
      });

      if (res.data.success) {
        toast.success("Password changed successfully");

        setOldPassword("");
        setNewPassword("");
        setShowPassword(false);
      } else {
        toast.error(res.data.message);
      }

    } catch (error) {
      toast.error("Password change failed");
      console.log(error);
    }
  };

  // CANCEL EDIT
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
    return <div className="profile-loading">Loading Profile...</div>;
  }

  if (!profile) {
    return <div className="profile-loading">Profile not found</div>;
  }

  return (
    <div className="user-profile-page">

      <div className="profile-heading">
        <span>ELORA BEAUTY ACADEMY</span>
        <h1>My Profile</h1>
        <p>Manage your personal information</p>
      </div>

      <div className="profile-container">

        {/* PROFILE LEFT */}
        <div className="profile-left">

          <div className="profile-image-box">

            <img
              src={preview || "https://placehold.co/150x150?text=Profile"}
              alt="Profile"
            />

            {editMode && (
              <label className="image-upload">
                Change Photo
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
            className="password-btn"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? "Close Change Password" : "Change Password"}
          </button>

        </div>

        {/* PROFILE RIGHT */}
        <div className="profile-right">

          <div className="profile-top">
            <div>
              <h2>Personal Information</h2>
              <p>Your account details</p>
            </div>

            {!editMode && (
              <button
                className="edit-btn"
                onClick={() => setEditMode(true)}
              >
                Edit Profile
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
                <button type="submit" className="save-btn">
                  Save Changes
                </button>

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={handleCancel}
                >
                  Cancel
                </button>
              </div>
            )}

          </form>

          {/* CHANGE PASSWORD */}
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

                <button type="submit" className="save-btn">
                  Update Password
                </button>

              </form>

            </div>
          )}

        </div>

      </div>

      <style>{`

        .user-profile-page {
          min-height: 100vh;
          padding: 55px 6%;
          background: #faf5ed;
          font-family: Georgia, serif;
        }

        .profile-heading {
          text-align: center;
          margin-bottom: 40px;
        }

        .profile-heading span {
          color: #b89462;
          letter-spacing: 4px;
          font-size: 12px;
        }

        .profile-heading h1 {
          color: #382b20;
          font-size: 38px;
          margin: 12px 0;
        }

        .profile-heading p {
          color: #806b58;
        }

        .profile-container {
          max-width: 1050px;
          margin: auto;
          display: grid;
          grid-template-columns: 300px 1fr;
          gap: 25px;
        }

        .profile-left,
        .profile-right {
          background: #fffdf9;
          padding: 30px;
          border: 1px solid #eadbc9;
          border-radius: 15px;
          box-shadow: 0 5px 20px rgba(56,43,32,0.06);
        }

        .profile-image-box {
          text-align: center;
        }

        .profile-image-box img {
          width: 135px;
          height: 135px;
          border-radius: 50%;
          object-fit: cover;
          border: 4px solid #eadbc9;
        }

        .profile-image-box h2 {
          color: #382b20;
          font-size: 22px;
          margin-bottom: 6px;
        }

        .profile-image-box p {
          color: #806b58;
          font-size: 13px;
          overflow-wrap: anywhere;
        }

        .image-upload {
          display: block;
          width: fit-content;
          margin: 12px auto;
          padding: 8px 15px;
          background: #eadbc9;
          color: #58371f;
          border-radius: 20px;
          cursor: pointer;
          font-size: 13px;
        }

        .profile-left-info {
          margin-top: 30px;
          padding: 17px;
          background: #faf5ed;
          border-radius: 10px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .profile-left-info span {
          color: #806b58;
          font-size: 13px;
        }

        .profile-left-info strong {
          color: #58371f;
        }

        .password-btn {
          width: 100%;
          margin-top: 20px;
          padding: 12px;
          background: transparent;
          border: 1px solid #b89462;
          color: #58371f;
          border-radius: 7px;
          cursor: pointer;
          font-family: Georgia, serif;
        }

        .profile-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 30px;
        }

        .profile-top h2,
        .password-section h2 {
          color: #382b20;
          margin: 0 0 7px;
        }

        .profile-top p {
          color: #806b58;
          font-size: 13px;
        }

        .edit-btn,
        .save-btn {
          background: #58371f;
          color: white;
          border: none;
          padding: 11px 20px;
          border-radius: 7px;
          cursor: pointer;
          font-family: Georgia, serif;
        }

        .profile-fields {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 22px;
        }

        .profile-field {
          display: flex;
          flex-direction: column;
          gap: 9px;
          margin-bottom: 18px;
        }

        .profile-field label {
          color: #58371f;
          font-size: 14px;
          font-weight: bold;
        }

        .profile-field input,
        .profile-field select {
          width: 100%;
          padding: 13px;
          border: 1px solid #e4d4c1;
          border-radius: 7px;
          background: white;
          outline: none;
          color: #493529;
          font-family: Georgia, serif;
        }

        .profile-field input:disabled,
        .profile-field select:disabled {
          background: #faf5ed;
          color: #806b58;
          opacity: 1;
        }

        .profile-field input:focus,
        .profile-field select:focus {
          border-color: #b89462;
        }

        .profile-buttons {
          display: flex;
          gap: 12px;
          margin-top: 15px;
        }

        .cancel-btn {
          padding: 11px 20px;
          background: transparent;
          color: #58371f;
          border: 1px solid #b89462;
          border-radius: 7px;
          cursor: pointer;
          font-family: Georgia, serif;
        }

        .password-section {
          border-top: 1px solid #eadbc9;
          margin-top: 30px;
          padding-top: 25px;
        }

        .password-section h2 {
          margin-bottom: 20px;
        }

        .password-section form {
          max-width: 400px;
        }

        .profile-loading {
          text-align: center;
          padding: 100px 20px;
          color: #58371f;
          background: #faf5ed;
        }

        @media(max-width: 768px) {
          .user-profile-page {
            padding: 35px 4%;
          }

          .profile-container {
            grid-template-columns: 1fr;
          }

          .profile-fields {
            grid-template-columns: 1fr;
            gap: 0;
          }

          .profile-heading h1 {
            font-size: 30px;
          }

          .profile-left,
          .profile-right {
            padding: 22px;
          }
        }

        @media(max-width: 400px) {
          .profile-top {
            align-items: flex-start;
            flex-direction: column;
          }

          .profile-buttons {
            flex-direction: column;
          }
        }

      `}</style>

    </div>
  );
}
