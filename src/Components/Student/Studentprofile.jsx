
import { useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  CalendarDays,
  Camera,
  Edit3,
  X,
  Save,
  ShieldCheck,
  BookOpen,
  Award,
  LoaderCircle
} from "lucide-react";
import { toast } from "react-toastify";
import { getmyprofile } from "../../services/AuthService";

export default function StudentProfile() {
  const [profile, setProfile] = useState({});
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    gender: "",
    specialization: ""
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);

      const res = await getmyprofile();
      const user = res?.data?.data || res?.data?.user || res?.data;

      if (user && typeof user === "object") {
        setProfile(user);

        setFormData({
          name: user.name || "",
          email: user.email || "",
          phone: user.phone || "",
          gender: user.gender || "",
          specialization: user.specialization || ""
        });
      }
    } catch (error) {
      console.error("Student profile error:", error);
      toast.error("Unable to load profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    // Connect your profile update API here.
    // The getmyprofile API only fetches profile information.
    toast.info("Please connect your profile update API to save changes.");
  };

  const initials = (profile.name || "Student")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  if (loading) {
    return (
      <div className="student-profile-loading">
        <LoaderCircle size={30} className="profile-loader-icon" />
        <p>Loading your profile...</p>

        <style>{`
          .student-profile-loading {
            min-height: 350px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 12px;
            color: #806545;
          }

          .profile-loader-icon {
            animation: profileSpin 1s linear infinite;
          }

          @keyframes profileSpin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="student-profile-page">

      {/* PAGE HEADER */}
      <div className="student-profile-heading">
        <div>
          <span className="profile-eyebrow">YOUR PERSONAL SPACE</span>
          <h1>My <span>Profile</span></h1>
          <p>Manage your personal information and student details.</p>
        </div>

        <button
          className="profile-edit-button"
          onClick={() => setEditOpen(true)}
        >
          <Edit3 size={16} />
          Edit Profile
        </button>
      </div>

      {/* PROFILE HERO */}
      <section className="student-profile-hero">
        <div className="student-profile-cover">
          <div className="profile-cover-decoration decoration-one"></div>
          <div className="profile-cover-decoration decoration-two"></div>
        </div>

        <div className="student-profile-main">
          <div className="student-profile-avatar">
            {profile.profileImage ? (
              <img
                src={profile.profileImage}
                alt={profile.name || "Student"}
              />
            ) : (
              <span>{initials}</span>
            )}
          </div>

          <div className="student-profile-info">
            <span className="profile-student-label">
              <GraduationCap size={15} />
              ELORA STUDENT
            </span>

            <h2>{profile.name || "Student Name"}</h2>

            <p>{profile.email || "Email not available"}</p>
          </div>

          <div className="profile-status">
            <ShieldCheck size={16} />
            Student Account
          </div>
        </div>
      </section>

      {/* PROFILE OVERVIEW */}
      <section className="profile-overview-grid">

        <div className="profile-overview-card">
          <div className="profile-overview-icon">
            <BookOpen size={21} />
          </div>
          <div>
            <span>ENROLLED COURSES</span>
            <h3>—</h3>
          </div>
        </div>

        <div className="profile-overview-card">
          <div className="profile-overview-icon">
            <Award size={21} />
          </div>
          <div>
            <span>CERTIFICATES</span>
            <h3>—</h3>
          </div>
        </div>

        <div className="profile-overview-card">
          <div className="profile-overview-icon">
            <CalendarDays size={21} />
          </div>
          <div>
            <span>JOINING DATE</span>
            <h3 className="profile-date-value">
              {profile.createdAt
                ? new Date(profile.createdAt).toLocaleDateString()
                : "—"}
            </h3>
          </div>
        </div>

      </section>

      {/* PERSONAL DETAILS */}
      <section className="profile-details-section">
        <div className="profile-section-heading">
          <div>
            <span>PROFILE INFORMATION</span>
            <h2>Personal Details</h2>
          </div>

          <button
            className="profile-mobile-edit"
            onClick={() => setEditOpen(true)}
          >
            <Edit3 size={15} />
            Edit
          </button>
        </div>

        <div className="profile-details-grid">

          <div className="profile-detail-item">
            <div className="profile-detail-icon">
              <UserRound size={19} />
            </div>
            <div>
              <span>Full Name</span>
              <h4>{profile.name || "Not provided"}</h4>
            </div>
          </div>

          <div className="profile-detail-item">
            <div className="profile-detail-icon">
              <Mail size={19} />
            </div>
            <div>
              <span>Email Address</span>
              <h4>{profile.email || "Not provided"}</h4>
            </div>
          </div>

          <div className="profile-detail-item">
            <div className="profile-detail-icon">
              <Phone size={19} />
            </div>
            <div>
              <span>Phone Number</span>
              <h4>{profile.phone || "Not provided"}</h4>
            </div>
          </div>

          <div className="profile-detail-item">
            <div className="profile-detail-icon">
              <UserRound size={19} />
            </div>
            <div>
              <span>Gender</span>
              <h4>{profile.gender || "Not provided"}</h4>
            </div>
          </div>

          <div className="profile-detail-item">
            <div className="profile-detail-icon">
              <GraduationCap size={19} />
            </div>
            <div>
              <span>Specialization</span>
              <h4>{profile.specialization || "Beauty Student"}</h4>
            </div>
          </div>

          <div className="profile-detail-item">
            <div className="profile-detail-icon">
              <MapPin size={19} />
            </div>
            <div>
              <span>Address</span>
              <h4>{profile.address || "Not provided"}</h4>
            </div>
          </div>

        </div>
      </section>

      {/* ACCOUNT INFORMATION */}
      <section className="profile-account-section">
        <div className="profile-account-icon">
          <ShieldCheck size={24} />
        </div>

        <div>
          <h3>Your Student Account</h3>
          <p>
            Your profile information helps the academy manage your
            course records and student communication.
          </p>
        </div>

        <span className="profile-account-badge">
          Student
        </span>
      </section>

      {/* EDIT PROFILE MODAL */}
      {editOpen && (
        <div
          className="student-profile-modal-overlay"
          onClick={() => setEditOpen(false)}
        >
          <div
            className="student-profile-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="profile-modal-header">
              <div>
                <span>YOUR INFORMATION</span>
                <h2>Edit Profile</h2>
              </div>

              <button
                onClick={() => setEditOpen(false)}
                className="profile-modal-close"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="profile-form-grid">

                <div className="profile-form-field">
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="profile-form-field">
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="profile-form-field">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>

                <div className="profile-form-field">
                  <label>Gender</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                  >
                    <option value="">Select Gender</option>
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="profile-form-field profile-form-full">
                  <label>Specialization</label>
                  <input
                    type="text"
                    name="specialization"
                    value={formData.specialization}
                    onChange={handleChange}
                    placeholder="Your course or specialization"
                  />
                </div>

              </div>

              <div className="profile-form-actions">
                <button
                  type="button"
                  className="profile-cancel-button"
                  onClick={() => setEditOpen(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="profile-save-button"
                  disabled={saving}
                >
                  <Save size={16} />
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .student-profile-page {
          width: 100%;
          color: #574438;
          font-family: Georgia, serif;
        }

        .student-profile-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 24px;
        }

        .profile-eyebrow {
          font: 10px Arial, sans-serif;
          color: #A78050;
          letter-spacing: 2px;
        }

        .student-profile-heading h1 {
          font-size: 32px;
          font-weight: 500;
          margin: 7px 0;
        }

        .student-profile-heading h1 span {
          color: #B89462;
          font-style: italic;
        }

        .student-profile-heading p {
          color: #928171;
          font: 12px Arial, sans-serif;
          margin: 0;
        }

        .profile-edit-button {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #806545;
          color: white;
          border: 0;
          border-radius: 8px;
          padding: 12px 17px;
          font: 12px Arial, sans-serif;
          cursor: pointer;
          transition: .25s;
        }

        .profile-edit-button:hover {
          background: #574438;
          transform: translateY(-2px);
        }

        .student-profile-hero {
          background: #FFFDFA;
          border: 1px solid #EDE3D7;
          border-radius: 15px;
          overflow: hidden;
          margin-bottom: 20px;
        }

        .student-profile-cover {
          height: 135px;
          position: relative;
          overflow: hidden;
          background: linear-gradient(110deg, #E9D9C6, #F6EDE2, #E6D5C0);
        }

        .profile-cover-decoration {
          position: absolute;
          border: 1px solid rgba(168,128,80,.25);
          border-radius: 50%;
        }

        .decoration-one {
          width: 250px;
          height: 250px;
          right: 12%;
          top: -150px;
        }

        .decoration-two {
          width: 190px;
          height: 190px;
          right: 23%;
          top: -105px;
        }

        .student-profile-main {
          display: flex;
          align-items: center;
          gap: 20px;
          padding: 0 28px 25px;
          margin-top: -48px;
          position: relative;
          flex-wrap: wrap;
        }

        .student-profile-avatar {
          width: 100px;
          height: 100px;
          border: 5px solid #FFFDFA;
          background: #EADBC8;
          border-radius: 50%;
          display: grid;
          place-items: center;
          overflow: hidden;
          flex-shrink: 0;
          color: #806545;
          font-size: 29px;
        }

        .student-profile-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .student-profile-info {
          padding-top: 45px;
          flex: 1;
          min-width: 180px;
        }

        .profile-student-label {
          display: flex;
          align-items: center;
          gap: 6px;
          color: #A78050;
          font: 10px Arial, sans-serif;
          letter-spacing: 1.5px;
        }

        .student-profile-info h2 {
          font-size: 23px;
          font-weight: 500;
          margin: 7px 0 5px;
        }

        .student-profile-info p {
          color: #928171;
          font: 12px Arial, sans-serif;
          margin: 0;
        }

        .profile-status {
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 9px 13px;
          border-radius: 30px;
          color: #806545;
          background: #F4EBDD;
          font: 11px Arial, sans-serif;
          margin-top: 40px;
        }

        .profile-overview-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 15px;
          margin-bottom: 25px;
        }

        .profile-overview-card {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 18px;
          border: 1px solid #EDE3D7;
          background: #FFFDFA;
          border-radius: 12px;
        }

        .profile-overview-icon {
          width: 45px;
          height: 45px;
          border-radius: 11px;
          background: #F2E8DA;
          color: #A78050;
          display: grid;
          place-items: center;
        }

        .profile-overview-card span {
          color: #928171;
          font: 9px Arial, sans-serif;
          letter-spacing: 1px;
        }

        .profile-overview-card h3 {
          font-size: 21px;
          font-weight: 500;
          margin: 5px 0 0;
        }

        .profile-overview-card .profile-date-value {
          font-size: 14px;
        }

        .profile-details-section {
          padding: 25px;
          border-radius: 14px;
          border: 1px solid #EDE3D7;
          background: #FFFDFA;
        }

        .profile-section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 20px;
          border-bottom: 1px solid #EEE5DB;
        }

        .profile-section-heading span {
          font: 10px Arial, sans-serif;
          color: #A78050;
          letter-spacing: 1.5px;
        }

        .profile-section-heading h2 {
          font-size: 23px;
          font-weight: 500;
          margin: 7px 0 0;
        }

        .profile-details-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          column-gap: 35px;
        }

        .profile-detail-item {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 21px 0;
          border-bottom: 1px solid #F0E9E0;
          min-width: 0;
        }

        .profile-detail-icon {
          width: 42px;
          height: 42px;
          border-radius: 10px;
          display: grid;
          place-items: center;
          background: #F5EDE3;
          color: #A78050;
          flex-shrink: 0;
        }

        .profile-detail-item > div:last-child {
          min-width: 0;
        }

        .profile-detail-item span {
          color: #928171;
          font: 10px Arial, sans-serif;
        }

        .profile-detail-item h4 {
          font-size: 13px;
          font-weight: 500;
          margin: 6px 0 0;
          overflow-wrap: anywhere;
        }

        .profile-account-section {
          display: flex;
          align-items: center;
          gap: 15px;
          background: #F6EFE6;
          border: 1px solid #E9DDCE;
          border-radius: 12px;
          padding: 20px;
          margin-top: 22px;
        }

        .profile-account-icon {
          width: 45px;
          height: 45px;
          background: #EADBC8;
          color: #A78050;
          border-radius: 11px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }

        .profile-account-section h3 {
          font-size: 15px;
          font-weight: 500;
          margin: 0 0 6px;
        }

        .profile-account-section p {
          color: #928171;
          font: 11px/1.6 Arial, sans-serif;
          margin: 0;
        }

        .profile-account-badge {
          margin-left: auto;
          background: #EADBC8;
          color: #806545;
          padding: 8px 13px;
          border-radius: 20px;
          font: 10px Arial, sans-serif;
          flex-shrink: 0;
        }

        .profile-mobile-edit {
          display: none;
        }

        .student-profile-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          background: rgba(45,34,26,.55);
          display: grid;
          place-items: center;
          padding: 20px;
          overflow-y: auto;
        }

        .student-profile-modal {
          width: 100%;
          max-width: 580px;
          background: #FFFDFA;
          border-radius: 15px;
          padding: 27px;
          box-shadow: 0 20px 60px rgba(0,0,0,.15);
        }

        .profile-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 25px;
        }

        .profile-modal-header span {
          color: #A78050;
          font: 10px Arial, sans-serif;
          letter-spacing: 1.5px;
        }

        .profile-modal-header h2 {
          font-size: 25px;
          font-weight: 500;
          margin: 7px 0 0;
        }

        .profile-modal-close {
          width: 35px;
          height: 35px;
          border: 0;
          border-radius: 50%;
          background: #F2E8DA;
          color: #806545;
          cursor: pointer;
        }

        .profile-form-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 17px;
        }

        .profile-form-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .profile-form-field label {
          font: 11px Arial, sans-serif;
          color: #806545;
        }

        .profile-form-field input,
        .profile-form-field select {
          width: 100%;
          box-sizing: border-box;
          padding: 12px;
          border: 1px solid #E5D9CA;
          border-radius: 7px;
          background: #FFFDFA;
          color: #574438;
          font: 12px Arial, sans-serif;
          outline: none;
        }

        .profile-form-field input:focus,
        .profile-form-field select:focus {
          border-color: #B89462;
        }

        .profile-form-full {
          grid-column: 1 / -1;
        }

        .profile-form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 25px;
        }

        .profile-form-actions button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          padding: 11px 17px;
          border-radius: 7px;
          cursor: pointer;
          font: 11px Arial, sans-serif;
        }

        .profile-cancel-button {
          border: 1px solid #D8C5AD;
          background: transparent;
          color: #806545;
        }

        .profile-save-button {
          border: 0;
          background: #806545;
          color: white;
        }

        .profile-save-button:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        @media(max-width: 800px) {
          .profile-overview-grid {
            grid-template-columns: 1fr;
          }

          .student-profile-main {
            padding-left: 20px;
            padding-right: 20px;
          }
        }

        @media(max-width: 600px) {
          .student-profile-heading h1 {
            font-size: 27px;
          }

          .profile-edit-button {
            display: none;
          }

          .profile-mobile-edit {
            display: flex;
            align-items: center;
            gap: 6px;
            background: #F2E8DA;
            border: 0;
            color: #806545;
            padding: 9px 12px;
            border-radius: 7px;
            font: 11px Arial, sans-serif;
          }

          .student-profile-main {
            gap: 12px;
          }

          .student-profile-info {
            padding-top: 43px;
          }

          .student-profile-info h2 {
            font-size: 18px;
          }

          .profile-status {
            margin: 5px 0 0 110px;
          }

          .profile-details-section {
            padding: 18px;
          }

          .profile-details-grid {
            grid-template-columns: 1fr;
          }

          .profile-account-section {
            align-items: flex-start;
            flex-wrap: wrap;
          }

          .profile-account-badge {
            margin-left: 60px;
          }

          .profile-form-grid {
            grid-template-columns: 1fr;
          }

          .profile-form-full {
            grid-column: auto;
          }

          .student-profile-modal {
            padding: 20px;
          }
        }

        @media(max-width: 380px) {
          .student-profile-avatar {
            width: 82px;
            height: 82px;
          }

          .student-profile-main {
            margin-top: -40px;
          }

          .profile-status {
            margin-left: 95px;
          }
        }
      `}</style>
    </div>
  );
}
