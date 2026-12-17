import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { ArrowRight, Check, GraduationCap, Heart, Sparkles } from "lucide-react";
import { Register } from "../../services/AuthService";
import { GetPublicCategories } from "../../services/AdminService";

export default function Registers() {
  const nav = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [userType, setUserType] = useState("3");

  const [message, setMessage] = useState("");
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);

  const [categories, setCategories] = useState([]);
  const [specialization, setSpecialization] = useState("");
  const [categoryLoading, setCategoryLoading] = useState(false);

  useEffect(() => {
    if (userType !== "4") {
      setSpecialization("");
      return;
    }

    const fetchCategories = async () => {
      try {
        setCategoryLoading(true);
        const res = await GetPublicCategories();
        const responseData = res?.data ?? res;

        if (responseData?.success && Array.isArray(responseData?.data)) {
          setCategories(responseData.data);
        } else {
          setCategories([]);
          toast.error(
            responseData?.message || "Unable to load specializations"
          );
        }
      } catch (error) {
        console.log("CATEGORY LOAD ERROR:", error);
        setCategories([]);
        toast.error(
          error.response?.data?.message || "Unable to load specializations"
        );
      } finally {
        setCategoryLoading(false);
      }
    };

    fetchCategories();
  }, [userType]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (password !== confirmPassword) {
      setMessage("Passwords do not match");
      toast.error("Passwords do not match");
      return;
    }

    if (password.length < 10) {
      setMessage("Password must contain at least 10 characters");
      toast.error("Password must contain at least 10 characters");
      return;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
      setMessage("Please enter a valid 10 digit phone number");
      toast.error("Please enter a valid 10 digit phone number");
      return;
    }

    if (userType === "4" && !specialization) {
      setMessage("Please select your specialization");
      toast.error("Please select your specialization");
      return;
    }

    if (!agree) {
      setMessage("Please accept Terms & Conditions");
      toast.error("Please accept Terms & Conditions");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password: password,
        userType: Number(userType),
        ...(userType === "4" ? { specialization } : {}),
      };

      const res = await Register(payload);
      const responseData = res?.data ?? res;

      const isSuccess =
        responseData?.success === true ||
        responseData?.status === 200 ||
        responseData?.status === true;

      if (isSuccess) {
        const roleName =
          userType === "2"
            ? "User"
            : userType === "3"
              ? "Student"
              : "Beautician";

        toast.success(`${roleName} registered successfully!`);

        setTimeout(() => {
          nav("/login", {
            state: { userType: Number(userType) },
          });
        }, 1000);
      } else {
        const errorMessage = responseData?.message;
        const finalMessage = Array.isArray(errorMessage)
          ? errorMessage.join(", ")
          : errorMessage || "Registration unsuccessful";

        setMessage(finalMessage);
        toast.error(finalMessage);
      }
    } catch (err) {
      console.log("REGISTER ERROR:", err);
      const errorMessage = err.response?.data?.message;
      const finalMessage = Array.isArray(errorMessage)
        ? errorMessage.join(", ")
        : errorMessage || "Registration failed";

      setMessage(finalMessage);
      toast.error(finalMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="elora-reg-page">
        <div className="up-card elora-reg-card">
          {/* LEFT EDITORIAL PANEL */}
          <div className="elora-reg-visual">
            <div className="elora-reg-badge">
              <Sparkles size={20} />
            </div>

            <h1>
              Elora <span>Beauty</span>
            </h1>

            <p className="elora-reg-tagline">
              BEAUTY · CARE · CONFIDENCE
            </p>

            <div className="elora-reg-divider" />

            <h3>
              Join Our Community
              <br />
              And Start Your
              <br />
              Beauty Journey
            </h3>

            <p className="elora-reg-note">
              Look Good.
              <br />
              Feel Good.
              <br />
              Be Your Best ♡
            </p>
          </div>

          {/* RIGHT FORM */}
          <div className="elora-reg-content">
            <span className="up-eyebrow">Your Beauty Journey Starts Here</span>
            <h2>Create Account</h2>
            <p className="elora-reg-desc">
              Join us to book appointments, explore services and enroll in
              academy programs.
            </p>

            <form onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                required
              />

              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />

              <input
                type="tel"
                placeholder="Phone number (10 digits)"
                value={phone}
                onChange={(e) =>
                  setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                }
                autoComplete="tel"
                maxLength={10}
                required
              />

              <input
                type="password"
                placeholder="Password (minimum 10 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={10}
                autoComplete="new-password"
                required
              />

              <input
                type="password"
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                minLength={10}
                autoComplete="new-password"
                required
              />

              <div className="elora-role-section">
                <h3>Register As</h3>
                <p>Choose your account type</p>

                <div className="elora-role-grid">
                  <button
                    type="button"
                    className={`elora-role-card ${
                      userType === "3" ? "selected" : ""
                    }`}
                    onClick={() => setUserType("3")}
                  >
                    <GraduationCap size={20} />
                    <strong>Student</strong>
                    <small>Learn beauty skills</small>
                    {userType === "3" && (
                      <span className="elora-role-check">
                        <Check size={11} />
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    className={`elora-role-card ${
                      userType === "4" ? "selected" : ""
                    }`}
                    onClick={() => setUserType("4")}
                  >
                    <Sparkles size={20} />
                    <strong>Beautician</strong>
                    <small>Teach and create</small>
                    {userType === "4" && (
                      <span className="elora-role-check">
                        <Check size={11} />
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    className={`elora-role-card ${
                      userType === "2" ? "selected" : ""
                    }`}
                    onClick={() => setUserType("2")}
                  >
                    <Heart size={20} />
                    <strong>User</strong>
                    <small>Book beauty services</small>
                    {userType === "2" && (
                      <span className="elora-role-check">
                        <Check size={11} />
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {userType === "4" && (
                <div className="elora-spec-field">
                  <label htmlFor="specialization">Select Specialization</label>
                  <select
                    id="specialization"
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                    required
                    disabled={categoryLoading}
                  >
                    <option value="">
                      {categoryLoading
                        ? "Loading categories..."
                        : "Choose your specialization"}
                    </option>
                    {categories.map((category) => (
                      <option
                        key={category._id}
                        value={category.categoryName}
                      >
                        {category.categoryName}
                      </option>
                    ))}
                  </select>

                  {!categoryLoading && categories.length === 0 && (
                    <small className="elora-spec-help">
                      No active categories found. Please add categories from
                      Admin.
                    </small>
                  )}
                </div>
              )}

              <label className="elora-reg-terms">
                <input
                  type="checkbox"
                  checked={agree}
                  onChange={(e) => setAgree(e.target.checked)}
                />
                <span>
                  I agree to the Terms &amp; Conditions and Privacy Policy.
                </span>
              </label>

              <button
                className="up-btn up-btn-primary elora-reg-submit"
                type="submit"
                disabled={loading}
              >
                <span>{loading ? "Please Wait..." : "Register"}</span>
                <ArrowRight size={16} />
              </button>

              {message && <p className="elora-reg-message">{message}</p>}
            </form>

            <p className="elora-reg-switch">
              Already have an account? <Link to="/login">Login here</Link>
            </p>
          </div>
        </div>
      </div>

      <style>{`
        .elora-reg-page {
          min-height: 84vh;
          padding: clamp(28px, 4vw, 52px) 18px;
          display: flex;
          justify-content: center;
          align-items: center;
          background: var(--up-hero-grad);
          color: var(--text);
        }

        .elora-reg-card {
          width: 100%;
          max-width: 1040px;
          display: grid;
          grid-template-columns: 0.85fr 1.15fr;
          overflow: hidden;
        }

        .elora-reg-card:hover {
          transform: none;
        }

        .elora-reg-visual {
          min-height: 620px;
          padding: 46px 30px;
          display: flex;
          flex-direction: column;
          align-items: center;
          color: #FFF8EF;
          background:
            linear-gradient(160deg, rgba(43, 23, 13, 0.8), rgba(77, 42, 23, 0.72)),
            url("/images/courseabout.jpg") center / cover;
        }

        .elora-reg-badge {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          border: 1px solid rgba(214, 163, 84, 0.55);
          background: rgba(214, 163, 84, 0.16);
          color: #E4BA75;
          display: grid;
          place-items: center;
          margin-bottom: 12px;
        }

        .elora-reg-visual h1 {
          font-family: var(--font-serif);
          font-size: 38px;
          font-weight: 500;
          margin: 6px 0;
          text-align: center;
        }

        .elora-reg-visual h1 span {
          color: #E4BA75;
          font-style: italic;
        }

        .elora-reg-tagline {
          font-size: 10.5px;
          letter-spacing: 2.2px;
          color: #EBD8C3;
          margin: 0;
        }

        .elora-reg-divider {
          width: 58px;
          height: 1px;
          background: #E4BA75;
          margin: 26px 0;
        }

        .elora-reg-visual h3 {
          align-self: flex-start;
          font-family: var(--font-serif);
          font-size: 23px;
          font-weight: 400;
          line-height: 1.45;
          margin: 0 0 0 4%;
        }

        .elora-reg-note {
          margin-top: auto;
          align-self: flex-start;
          margin-left: 4%;
          font-family: var(--font-serif);
          font-style: italic;
          font-size: 20px;
          line-height: 1.5;
          color: #E4BA75;
        }

        .elora-reg-content {
          padding: clamp(28px, 4vw, 44px);
          background: var(--up-surface);
        }

        .elora-reg-content h2 {
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: 32px;
          font-weight: 600;
          margin: 8px 0 6px;
        }

        .elora-reg-desc {
          color: var(--muted);
          font-size: 14px;
          margin: 0 0 20px;
        }

        .elora-reg-content form {
          display: flex;
          flex-direction: column;
          gap: 11px;
        }

        .elora-reg-content form > input {
          width: 100%;
          padding: 12px 14px;
          border-radius: 10px;
          border: 1px solid var(--border);
          background: var(--up-input-bg);
          color: var(--text);
          font-size: 13.5px;
          outline: none;
          transition: border-color 0.25s ease;
        }

        .elora-reg-content form > input:focus {
          border-color: var(--gold);
        }

        .elora-role-section {
          margin: 10px 0 4px;
        }

        .elora-role-section h3 {
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: 19px;
          margin: 0 0 2px;
        }

        .elora-role-section p {
          color: var(--muted);
          font-size: 12.5px;
          margin: 0 0 10px;
        }

        .elora-role-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px;
        }

        .elora-role-card {
          position: relative;
          padding: 14px 8px;
          border-radius: 14px;
          border: 1px solid var(--border);
          background: var(--up-surface-soft);
          color: var(--brown);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 5px;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .elora-role-card svg {
          color: var(--primary);
        }

        .elora-role-card strong {
          font-size: 13px;
        }

        .elora-role-card small {
          color: var(--muted);
          font-size: 11px;
          text-align: center;
        }

        .elora-role-card.selected {
          border: 2px solid var(--primary);
          background: var(--champagne);
        }

        .elora-role-check {
          position: absolute;
          top: 6px;
          right: 6px;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: var(--primary);
          color: #FFFDF9;
          display: grid;
          place-items: center;
        }

        .elora-spec-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
          margin-top: 4px;
        }

        .elora-spec-field label {
          font-size: 12.5px;
          font-weight: 600;
          color: var(--brown);
        }

        .elora-spec-field select {
          width: 100%;
          padding: 12px 14px;
          border-radius: 10px;
          border: 1px solid var(--border);
          background: var(--up-input-bg);
          color: var(--text);
          font-size: 13.5px;
          outline: none;
        }

        .elora-spec-help {
          color: var(--status-danger-text);
          font-size: 11.5px;
        }

        .elora-reg-terms {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12.5px;
          color: var(--muted);
          margin: 4px 0;
          cursor: pointer;
        }

        .elora-reg-terms input {
          accent-color: var(--primary);
        }

        .elora-reg-submit {
          width: 100%;
          margin-top: 4px;
        }

        .elora-reg-message {
          color: var(--status-danger-text);
          font-size: 12.5px;
          margin: 4px 0 0;
        }

        .elora-reg-switch {
          margin: 22px 0 0;
          text-align: center;
          color: var(--muted);
          font-size: 13.5px;
        }

        .elora-reg-switch a {
          color: var(--primary);
          font-weight: 700;
          text-decoration: none;
        }

        @media (max-width: 820px) {
          .elora-reg-card {
            grid-template-columns: 1fr;
          }

          .elora-reg-visual {
            min-height: 220px;
            padding: 28px 20px;
          }

          .elora-reg-visual h3,
          .elora-reg-note {
            display: none;
          }

          .elora-reg-divider {
            margin: 14px 0 0;
          }
        }

        @media (max-width: 480px) {
          .elora-role-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </>
  );
}
