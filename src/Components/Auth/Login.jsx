
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { login, setData } from "../../services/AuthService";
import { toast } from "react-toastify";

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

      // Login API call - only once
      const res = await login(payload);

      console.log("LOGIN RESPONSE:", res);

      // Backend response check
      if (res?.success === true) {
        const user = res.data || {};

        const loginData = {
          token: res.token || user.token || "",
          userType: Number(res.userType ?? user.userType),
          name: user.name || res.name || "",
          email: user.email || res.email || email,
        };

        // Token check
        if (!loginData.token) {
          toast.error("Login token not received");
          return;
        }

        // Save login details
        setData(loginData);

        // Admin
        
        // Admin
        if (loginData.userType === 1) {
          toast.success("Admin login successful!");
          nav("/admin", { replace: true });
        }

        // Customer / User
        else if (loginData.userType === 2) {
          toast.success("User login successful!");

          const redirect = sessionStorage.getItem("bookingRedirect");

          if (redirect) {
            sessionStorage.removeItem("bookingRedirect");
            nav(redirect, { replace: true });
          } else {
            nav("/", { replace: true });
          }
        }

        // Student
        else if (loginData.userType === 3) {
          toast.success("Student login successful!");
          nav("/", { replace: true });
        }

        // Beautician
        else if (loginData.userType === 4) {
          toast.success("Beautician login successful!");
          nav("/beautician", { replace: true });
        }

        // Invalid role
        else {
          toast.error("Invalid user type");
        }


        

      } else {
        toast.error(res?.message || "Login failed");
      }

    } catch (error) {
      console.log("LOGIN ERROR:", error);
      console.log("BACKEND ERROR:", error.response?.data);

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
      <div className="bg-login-page">
        <div className="bg-login-card">

          {/* Left Image Section */}
          <div className="bg-login-image">
            <div className="bg-flower">✿</div>

            <h1>
              Beauty <span>&</span> Glow
            </h1>

            <p className="bg-tagline">
              BEAUTY · CARE · CONFIDENCE
            </p>

            <div className="bg-line"></div>

            <h3>
              Glow Today<br />
              For A Brighter<br />
              You Tomorrow
            </h3>

            <p className="bg-selfcare">
              Self Care Is A Form Of Self Love ♡
            </p>
          </div>

          {/* Login Form */}
          <div className="bg-login-content">

            <p className="bg-small-title">
              WELCOME BACK
            </p>

            <h2>Welcome Back</h2>

            <p className="bg-description">
              Login to book your appointments, explore services and more.
            </p>

            <form onSubmit={handleSubmit}>

              {/* Email */}
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />

              {/* Password */}
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              {/* Login Options */}
              <div className="bg-login-options">

                <label>
                  <input type="checkbox" />
                  Remember me
                </label>

                <Link to="/forgot-password">
                  Forgot password?
                </Link>

              </div>

              {/* Login Button */}
              <button
                className="bg-submit-btn"
                type="submit"
                disabled={loading}
              >
                {loading ? "Please Wait..." : "Login"}
                <span>→</span>
              </button>

            </form>

            {/* Register Link */}
            <p className="bg-switch">
              Don't have an account?
              <Link to="/register"> Register here</Link>
            </p>

          </div>
        </div>
      </div>

      <style>{`

        .bg-login-page {
          min-height: 100vh;
          padding: 35px 18px;
          display: flex;
          justify-content: center;
          align-items: center;
          background: #f3e9df;
          font-family: Arial, sans-serif;
          color: #35281f;
        }

        .bg-login-card {
          width: 100%;
          max-width: 1000px;
          display: grid;
          grid-template-columns: 0.85fr 1.15fr;
          background: #fffaf4;
          border-radius: 18px;
          overflow: hidden;
          box-shadow: 0 15px 45px #513b281c;
        }

        .bg-login-image {
          min-height: 620px;
          padding: 50px 30px;
          display: flex;
          flex-direction: column;
          align-items: center;
          color: #fff8ed;
          background:
            linear-gradient(#29271966, #29271970),
            url("https://images.unsplash.com/photo-1600334129128-685c5582fd35?auto=format&fit=crop&w=900&q=85")
            center / cover;
        }

        .bg-flower {
          font-size: 38px;
          color: #e5c795;
        }

        .bg-login-image h1 {
          font: 400 38px Georgia, serif;
          margin: 10px 0;
          text-align: center;
        }

        .bg-login-image h1 span {
          color: #e5c795;
        }

        .bg-tagline {
          font-size: 10px;
          letter-spacing: 2px;
          text-align: center;
        }

        .bg-line {
          width: 60px;
          height: 1px;
          background: #e5c795;
          margin: 25px 0;
        }

        .bg-login-image h3 {
          align-self: flex-start;
          font: 400 23px/1.5 Georgia, serif;
          margin-left: 5%;
        }

        .bg-selfcare {
          margin-top: auto;
          align-self: flex-start;
          font: italic 21px/1.5 Georgia, serif;
          color: #f1d9b6;
        }

        .bg-login-content {
          padding: 65px 45px;
          align-self: center;
        }

        .bg-small-title {
          color: #7b825f;
          letter-spacing: 2px;
          font-size: 11px;
        }

        .bg-login-content h2 {
          font: 400 38px Georgia, serif;
          margin: 10px 0;
          color: #30231b;
        }

        .bg-description {
          color: #756b62;
          line-height: 1.6;
          margin-bottom: 28px;
        }

        .bg-login-content form {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }

        .bg-login-content form > input {
          padding: 15px;
          border: 1px solid #e0d2c4;
          border-radius: 9px;
          background: #fffaf5;
          font-size: 14px;
          outline: none;
        }

        .bg-login-content form > input:focus {
          border-color: #6c7854;
        }

        .bg-login-options {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          font-size: 12px;
          margin: 4px 0 12px;
        }

        .bg-login-options label {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .bg-login-options input {
          accent-color: #6c7854;
        }

        .bg-login-options a,
        .bg-switch a {
          color: #596645;
        }

        .bg-submit-btn {
          padding: 15px;
          border: none;
          border-radius: 30px;
          background: #6c7854;
          color: white;
          font: 18px Georgia, serif;
          cursor: pointer;
        }

        .bg-submit-btn:hover {
          background: #566442;
        }

        .bg-submit-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .bg-submit-btn span {
          margin-left: 8px;
        }

        .bg-switch {
          margin-top: 35px;
          text-align: center;
          color: #756b62;
          font-size: 13px;
        }

        @media (max-width: 700px) {

          .bg-login-card {
            grid-template-columns: 1fr;
          }

          .bg-login-image {
            min-height: 250px;
            padding: 25px;
          }

          .bg-login-image h3,
          .bg-selfcare {
            display: none;
          }

          .bg-line {
            margin: 12px;
          }

          .bg-login-content {
            padding: 35px 24px;
          }

        }

      `}</style>
    </>
  );
}
