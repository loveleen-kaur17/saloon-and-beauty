import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { login, setData } from "../../services/AuthService";
import { toast } from "react-toastify";
import { ArrowRight, Check, Sparkles, X } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const nav = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const payload = {
        email: email.trim(),
        password,
      };

      const res = await login(payload);

      if (res?.success === true) {
        const user = res.data || {};

        const loginData = {
          token: res.token || user.token || "",
          userType: Number(res.userType ?? user.userType),
          name: user.name || res.name || "",
          email: user.email || res.email || email,
          userId: user._id || res._id || "",
          autoId: user.autoId || res.autoId || "",
        };

        if (!loginData.token) {
          toast.error("Login token not received");
          return;
        }

        setData(loginData);

        if (loginData.userType === 1) {
          toast.success("Admin login successful!");
          nav("/admin", { replace: true });
        } else if (loginData.userType === 2) {
          toast.success(
            ({ closeToast }) => (
              <div className="elora-login-toast-inner">
                <div className="elora-login-toast-badge" aria-hidden="true">
                  <Check size={16} strokeWidth={2.75} />
                  <span className="elora-login-toast-sparkle elora-sparkle-top">
                    ✦
                  </span>
                  <span className="elora-login-toast-sparkle elora-sparkle-btm">
                    ✦
                  </span>
                </div>

                <div className="elora-login-toast-copy">
                  <h4>User login successful!</h4>
                  <p>Welcome back to Elora Beauty Salon</p>
                </div>

                <button
                  type="button"
                  className="elora-login-toast-close"
                  onClick={closeToast}
                  aria-label="Close notification"
                >
                  <X size={14} strokeWidth={2.2} />
                </button>
              </div>
            ),
            {
              toastId: "elora-user-login-success",
              className: "elora-login-toast",
              progressClassName: "elora-login-toast-progress",
              icon: false,
              closeButton: false,
              autoClose: 2000,
              pauseOnHover: false,
              pauseOnFocusLoss: false,
            }
          );

          const redirect = sessionStorage.getItem("bookingRedirect");

          if (redirect) {
            sessionStorage.removeItem("bookingRedirect");
            nav(redirect, { replace: true });
          } else {
            nav("/", { replace: true });
          }
        } else if (loginData.userType === 3) {
          toast.success("Student login successful!");
          nav("/", { replace: true });
        } else if (loginData.userType === 4) {
          toast.success("Beautician login successful!");
          nav("/beautician", { replace: true });
        } else {
          toast.error("Invalid user type");
        }
      } else {
        toast.error(res?.message || "Login failed");
      }
    } catch (error) {
      console.log("LOGIN ERROR:", error);

      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Something went wrong";

      toast.error(
        Array.isArray(errorMessage)
          ? errorMessage.join(", ")
          : errorMessage
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="elora-auth-page">
        <div className="up-card elora-auth-card">
          {/* LEFT EDITORIAL PANEL */}
          <div className="elora-auth-visual">
            <div className="elora-auth-badge">
              <Sparkles size={20} />
            </div>

            <h1>
              Elora <span>Beauty</span>
            </h1>

            <p className="elora-auth-tagline">
              BEAUTY · CARE · CONFIDENCE
            </p>

            <div className="elora-auth-divider" />

            <h3>
              Glow Today
              <br />
              For A Brighter
              <br />
              You Tomorrow
            </h3>

            <p className="elora-auth-quote">
              Self Care Is A Form Of Self Love ♡
            </p>
          </div>

          {/* RIGHT FORM */}
          <div className="elora-auth-content">
            <span className="up-eyebrow">Welcome Back</span>
            <h2>Sign In to Elora</h2>
            <p className="elora-auth-desc">
              Login to book your appointments, explore services, or access your
              academy dashboard.
            </p>

            <form onSubmit={handleSubmit}>
              <div className="elora-auth-field">
                <label htmlFor="login-email">Email Address</label>
                <input
                  id="login-email"
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="elora-auth-field">
                <label htmlFor="login-password">Password</label>
                <input
                  id="login-password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </div>

              <div className="elora-auth-options">
                <label>
                  <input type="checkbox" />
                  Remember me
                </label>
              </div>

              <button
                className="up-btn up-btn-primary elora-auth-submit"
                type="submit"
                disabled={loading}
              >
                <span>{loading ? "Please Wait..." : "Login"}</span>
                <ArrowRight size={16} />
              </button>
            </form>

            <p className="elora-auth-switch">
              Don&apos;t have an account?{" "}
              <Link to="/register">Register here</Link>
            </p>
          </div>
        </div>
      </div>

      <style>{`
        .elora-auth-page {
          min-height: 82vh;
          padding: clamp(28px, 4vw, 56px) 18px;
          display: flex;
          justify-content: center;
          align-items: center;
          background: var(--up-hero-grad);
          color: var(--text);
        }

        .elora-auth-card {
          width: 100%;
          max-width: 980px;
          display: grid;
          grid-template-columns: 0.88fr 1.12fr;
          overflow: hidden;
        }

        .elora-auth-card:hover {
          transform: none;
        }

        .elora-auth-visual {
          min-height: 540px;
          padding: 46px 32px;
          display: flex;
          flex-direction: column;
          align-items: center;
          color: #FFF8EF;
          background:
            linear-gradient(160deg, rgba(43, 23, 13, 0.78), rgba(77, 42, 23, 0.72)),
            url("/images/imghome1.jpg") center / cover;
        }

        .elora-auth-badge {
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

        .elora-auth-visual h1 {
          font-family: var(--font-serif);
          font-size: 38px;
          font-weight: 500;
          margin: 6px 0;
          text-align: center;
        }

        .elora-auth-visual h1 span {
          color: #E4BA75;
          font-style: italic;
        }

        .elora-auth-tagline {
          font-size: 10.5px;
          letter-spacing: 2.2px;
          color: #EBD8C3;
          margin: 0;
        }

        .elora-auth-divider {
          width: 58px;
          height: 1px;
          background: #E4BA75;
          margin: 26px 0;
        }

        .elora-auth-visual h3 {
          align-self: flex-start;
          font-family: var(--font-serif);
          font-size: 25px;
          font-weight: 400;
          line-height: 1.45;
          margin: 0 0 0 4%;
        }

        .elora-auth-quote {
          margin-top: auto;
          align-self: flex-start;
          margin-left: 4%;
          font-family: var(--font-serif);
          font-style: italic;
          font-size: 19px;
          color: #E4BA75;
        }

        .elora-auth-content {
          padding: clamp(28px, 4vw, 52px);
          align-self: center;
          background: var(--up-surface);
        }

        .elora-auth-content h2 {
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: 34px;
          font-weight: 600;
          margin: 10px 0 8px;
        }

        .elora-auth-desc {
          color: var(--muted);
          font-size: 15px;
          line-height: 1.65;
          margin: 0 0 26px;
        }

        .elora-auth-content form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .elora-auth-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .elora-auth-field label {
          font-size: 13.5px;
          font-weight: 600;
          color: var(--brown);
        }

        .elora-auth-field input {
          padding: 13px 15px;
          border-radius: 10px;
          border: 1px solid var(--border);
          background: var(--up-input-bg);
          color: var(--text);
          font-size: 15px;
          outline: none;
          transition: border-color 0.25s ease;
        }

        .elora-auth-field input:focus {
          border-color: var(--gold);
        }

        .elora-auth-options {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 13px;
          color: var(--muted);
        }

        .elora-auth-options label {
          display: flex;
          align-items: center;
          gap: 7px;
          cursor: pointer;
        }

        .elora-auth-options input {
          accent-color: var(--primary);
        }

        .elora-auth-submit {
          width: 100%;
          margin-top: 6px;
        }

        .elora-auth-switch {
          margin: 26px 0 0;
          text-align: center;
          color: var(--muted);
          font-size: 13.5px;
        }

        .elora-auth-switch a {
          color: var(--primary);
          font-weight: 700;
          text-decoration: none;
        }

        .elora-auth-switch a:hover {
          text-decoration: underline;
        }

        @media (max-width: 760px) {
          .elora-auth-card {
            grid-template-columns: 1fr;
          }

          .elora-auth-visual {
            min-height: 220px;
            padding: 28px 20px;
          }

          .elora-auth-visual h3,
          .elora-auth-quote {
            display: none;
          }

          .elora-auth-divider {
            margin: 14px 0 0;
          }
        }
      `}</style>
    </>
  );
}
