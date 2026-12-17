
import { Link } from "react-router-dom";

export default function BeauticianFooter() {
  return (
    <>
      <footer className="beautician-footer">
        <p>
          © {new Date().getFullYear()} Elora Beauty Academy · Specialist Workspace
        </p>
        <nav className="beautician-footer-links" aria-label="Beautician quick links">
          <Link to="/beautician/appointments">Appointments</Link>
          <Link to="/beautician/schedule">Schedule</Link>
          <Link to="/beautician/clients">Clients</Link>
          <Link to="/beautician/profile">Profile</Link>
        </nav>
      </footer>

      <style>{`
        .beautician-footer {
          background: #fffaf4;
          border-top: 1px solid #eee3d7;
          padding: 16px 28px;
          color: #76543e;
          font-family: var(--font-sans);
          font-size: 13px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
        }

        .beautician-footer p {
          margin: 0;
        }

        .beautician-footer-links {
          display: flex;
          gap: 18px;
          flex-wrap: wrap;
        }

        .beautician-footer-links a {
          color: #8b7b6e;
          text-decoration: none;
          font-weight: 500;
          transition: color 0.2s;
        }

        .beautician-footer-links a:hover {
          color: #B89462;
        }
      `}</style>
    </>
  );
}
