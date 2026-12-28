



import { useEffect, useState } from "react";

import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { GetPublicCategories,AddBeautician as AddBeauticianApi} from "../../../services/AdminService";

export default function AddBeautician() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    gender: "",
    specialization: "",
    experience: "",
    qualification: "",
    bio: "",
    skills: "",
    certifications: "",
    workingDays: [],
    startTime: "",
    endTime: "",
    portfolio: ""
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");

  // LOAD CATEGORIES
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await GetPublicCategories();

        if (res.data.success) {
          setCategories(res.data.data || []);
        }
      } catch (err) {
        console.log("Category Error:", err);
        toast.error("Unable to load specializations");
      }
    };

    loadCategories();
  }, []);

  // HANDLE INPUT
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // HANDLE WORKING DAYS
  const handleWorkingDays = (day) => {
    setForm((prev) => ({
      ...prev,
      workingDays: prev.workingDays.includes(day)
        ? prev.workingDays.filter((item) => item !== day)
        : [...prev.workingDays, day]
    }));
  };

  // HANDLE IMAGE
  const handleImage = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    setError("");
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  // SUBMIT FORM
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.gender ||
      !form.specialization ||
      form.experience === ""
    ) {
      setError("Please fill all required fields.");
      return;
    }

    if (!/^[0-9]{10}$/.test(form.phone)) {
      setError("Phone number must contain 10 digits.");
      return;
    }

    if (Number(form.experience) < 0) {
      setError("Experience cannot be negative.");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

      formData.append("name", form.name.trim());
      formData.append("email", form.email.trim());
      formData.append("phone", form.phone.trim());
      formData.append("gender", form.gender);
      formData.append("specialization", form.specialization);
      formData.append("experience", Number(form.experience));

      formData.append("qualification", form.qualification);
      formData.append("bio", form.bio);

      // Convert comma-separated skills into array
      const skillsArray = form.skills
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      formData.append("skills", JSON.stringify(skillsArray));

      // Certification format:
      // Title | Institute | Year
      const certificationArray = form.certifications
        .split("\n")
        .map((line) => {
          const [title, institute, year] = line.split("|");

          return {
            title: title?.trim() || "",
            institute: institute?.trim() || "",
            year: year?.trim() || ""
          };
        })
        .filter((item) => item.title);

      formData.append(
        "certifications",
        JSON.stringify(certificationArray)
      );

      formData.append(
        "workingDays",
        JSON.stringify(form.workingDays)
      );

      formData.append(
        "workingHours",
        JSON.stringify({
          start: form.startTime,
          end: form.endTime
        })
      );

      const portfolioArray = form.portfolio
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      formData.append(
        "portfolio",
        JSON.stringify(portfolioArray)
      );

      if (image) {
        formData.append("image", image);
      }

      const res = await AddBeauticianApi(formData);

      if (res.data.success) {
        toast.success("Beautician added successfully!");

        navigate("/admin/beauticians");
      } else {
        setError(
          Array.isArray(res.data.message)
            ? res.data.message.join(", ")
            : res.data.message || "Unable to add beautician"
        );
      }
    } catch (err) {
      console.log("Add Beautician Error:", err);

      setError(
        err.response?.data?.message ||
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        .add-beautician-page {
          min-height: 100vh;
          padding: 25px;
          background: #faf7f2;
          color: #49372e;
          font-family: Georgia, serif;
        }

        .add-beautician-container {
          max-width: 950px;
          margin: auto;
        }

        .add-beautician-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
          margin-bottom: 25px;
        }

        .add-beautician-header h2 {
          margin: 0 0 8px;
          font-size: 27px;
        }

        .add-beautician-header p {
          margin: 0;
          color: #88766a;
          font-size: 14px;
        }

        .add-beautician-back {
          padding: 11px 17px;
          background: #eee3d5;
          color: #654c36;
          border-radius: 7px;
          text-decoration: none;
          font-size: 14px;
        }

        .add-beautician-card {
          padding: 28px;
          background: white;
          border: 1px solid #eee3d5;
          border-radius: 13px;
          box-shadow: 0 4px 15px rgba(73,55,46,.06);
          margin-bottom: 22px;
        }

        .add-beautician-card h3 {
          margin: 0 0 23px;
          font-size: 20px;
          color: #79552f;
          border-bottom: 1px solid #eee3d5;
          padding-bottom: 13px;
        }

        .add-beautician-form {
          display: grid;
          grid-template-columns: repeat(2, minmax(0,1fr));
          gap: 20px;
        }

        .add-beautician-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-width: 0;
        }

        .add-beautician-field.full {
          grid-column: 1 / -1;
        }

        .add-beautician-field label {
          color: #5a4232;
          font-size: 13px;
          font-weight: 600;
        }

        .add-beautician-field input,
        .add-beautician-field select,
        .add-beautician-field textarea {
          width: 100%;
          padding: 12px;
          box-sizing: border-box;
          border: 1px solid #e4d8ca;
          border-radius: 7px;
          outline: none;
          background: #fffdf9;
          color: #49372e;
          font-family: inherit;
          font-size: 14px;
        }

        .add-beautician-field input,
        .add-beautician-field select {
          height: 45px;
        }

        .add-beautician-field textarea {
          min-height: 95px;
          resize: vertical;
        }

        .add-beautician-field input:focus,
        .add-beautician-field select:focus,
        .add-beautician-field textarea:focus {
          border-color: #a77b45;
          box-shadow: 0 0 0 3px rgba(167,123,69,.12);
        }

        .add-beautician-upload {
          grid-column: 1 / -1;
          padding: 20px;
          border: 1px dashed #c7a77e;
          border-radius: 10px;
          background: #fffdf9;
        }

        .add-beautician-upload label {
          display: block;
          margin-bottom: 12px;
          font-size: 13px;
          font-weight: 600;
        }

        .add-beautician-preview {
          display: block;
          width: 120px;
          height: 120px;
          margin-top: 15px;
          object-fit: cover;
          border-radius: 10px;
          border: 1px solid #eee3d5;
        }

        .working-days {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }

        .working-days label {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 9px 12px;
          border: 1px solid #e4d8ca;
          border-radius: 7px;
          background: #fffdf9;
          font-size: 13px;
          cursor: pointer;
        }

        .add-beautician-error {
          margin-bottom: 18px;
          padding: 12px;
          background: #f8e5e2;
          color: #a33d32;
          border-radius: 7px;
          font-size: 14px;
        }

        .add-beautician-buttons {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 25px;
        }

        .add-beautician-cancel,
        .add-beautician-save {
          padding: 12px 20px;
          border: none;
          border-radius: 7px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          text-decoration: none;
        }

        .add-beautician-cancel {
          background: #eee3d5;
          color: #654c36;
        }

        .add-beautician-save {
          background: #a77b45;
          color: white;
        }

        .add-beautician-save:hover {
          background: #79552f;
        }

        .add-beautician-save:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        @media(max-width:600px) {
          .add-beautician-page {
            padding: 15px;
          }

          .add-beautician-card {
            padding: 18px;
          }

          .add-beautician-form {
            grid-template-columns: 1fr;
            gap: 16px;
          }

          .add-beautician-field.full,
          .add-beautician-upload {
            grid-column: auto;
          }

          .add-beautician-buttons {
            flex-direction: column-reverse;
          }

          .add-beautician-cancel,
          .add-beautician-save {
            text-align: center;
          }
        }
      `}</style>

      <div className="add-beautician-page">
        <div className="add-beautician-container">

          <div className="add-beautician-header">
            <div>
              <h2>Add Beautician</h2>
              <p>Add a new professional to your salon team.</p>
            </div>

            <Link
              to="/admin/beauticians"
              className="add-beautician-back"
            >
              Back to Beauticians
            </Link>
          </div>

          <form onSubmit={handleSubmit}>

            {/* PERSONAL INFORMATION */}

            <div className="add-beautician-card">
              <h3>Personal Information</h3>

              {error && (
                <div className="add-beautician-error">
                  {error}
                </div>
              )}

              <div className="add-beautician-form">

                <div className="add-beautician-field">
                  <label>Full Name *</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    required
                  />
                </div>

                <div className="add-beautician-field">
                  <label>Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Enter email address"
                    required
                  />
                </div>

                <div className="add-beautician-field">
                  <label>Phone Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    maxLength="10"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="10 digit phone number"
                    required
                  />
                </div>

                <div className="add-beautician-field">
                  <label>Gender *</label>
                  <select
                    name="gender"
                    value={form.gender}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Gender</option>
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="add-beautician-upload">
                  <label>Beautician Profile Photo</label>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImage}
                  />

                  {preview && (
                    <img
                      src={preview}
                      alt="Beautician preview"
                      className="add-beautician-preview"
                    />
                  )}
                </div>

              </div>
            </div>

            {/* PROFESSIONAL INFORMATION */}

            <div className="add-beautician-card">
              <h3>Professional Information</h3>

              <div className="add-beautician-form">

                <div className="add-beautician-field">
                  <label>Specialization *</label>

                  <select
                    name="specialization"
                    value={form.specialization}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Specialization</option>

                    {categories.map((category) => (
                      <option
                        key={category._id}
                        value={category.categoryName}
                      >
                        {category.categoryName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="add-beautician-field">
                  <label>Experience (Years) *</label>

                  <input
                    type="number"
                    name="experience"
                    min="0"
                    value={form.experience}
                    onChange={handleChange}
                    placeholder="Example: 3"
                    required
                  />
                </div>

                <div className="add-beautician-field full">
                  <label>Qualification</label>

                  <input
                    name="qualification"
                    value={form.qualification}
                    onChange={handleChange}
                    placeholder="Example: Professional Makeup Artist"
                  />
                </div>

                <div className="add-beautician-field full">
                  <label>About Beautician</label>

                  <textarea
                    name="bio"
                    value={form.bio}
                    onChange={handleChange}
                    placeholder="Write a short professional introduction..."
                  />
                </div>

                <div className="add-beautician-field full">
                  <label>Skills</label>

                  <input
                    name="skills"
                    value={form.skills}
                    onChange={handleChange}
                    placeholder="Bridal Makeup, Hair Styling, Facial"
                  />

                  <small>Separate skills with commas.</small>
                </div>

                <div className="add-beautician-field full">
                  <label>Certifications</label>

                  <textarea
                    name="certifications"
                    value={form.certifications}
                    onChange={handleChange}
                    placeholder={"Makeup Artist | ABC Academy | 2024\nHair Styling | XYZ Institute | 2023"}
                  />

                  <small>
                    Format: Certificate Title | Institute | Year
                  </small>
                </div>

              </div>
            </div>

            {/* AVAILABILITY */}

            <div className="add-beautician-card">
              <h3>Working Availability</h3>

              <div className="add-beautician-form">

                <div className="add-beautician-field full">
                  <label>Working Days</label>

                  <div className="working-days">
                    {[
                      "Monday",
                      "Tuesday",
                      "Wednesday",
                      "Thursday",
                      "Friday",
                      "Saturday",
                      "Sunday"
                    ].map((day) => (
                      <label key={day}>
                        <input
                          type="checkbox"
                          checked={form.workingDays.includes(day)}
                          onChange={() => handleWorkingDays(day)}
                        />
                        {day}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="add-beautician-field">
                  <label>Start Time</label>

                  <input
                    type="time"
                    name="startTime"
                    value={form.startTime}
                    onChange={handleChange}
                  />
                </div>

                <div className="add-beautician-field">
                  <label>End Time</label>

                  <input
                    type="time"
                    name="endTime"
                    value={form.endTime}
                    onChange={handleChange}
                  />
                </div>

                <div className="add-beautician-field full">
                  <label>Portfolio Image URLs</label>

                  <textarea
                    name="portfolio"
                    value={form.portfolio}
                    onChange={handleChange}
                    placeholder="Paste image URLs separated by commas"
                  />
                </div>

              </div>
            </div>

            <div className="add-beautician-buttons">
              <Link
                to="/admin/beauticians"
                className="add-beautician-cancel"
              >
                Cancel
              </Link>

              <button
                type="submit"
                className="add-beautician-save"
                disabled={loading}
              >
                {loading ? "Saving..." : "Save Beautician"}
              </button>
            </div>

          </form>
        </div>
      </div>
    </>
  );
}
