import { Link } from "react-router-dom";

const CURRENT_YEAR = new Date().getFullYear();

export default function BeauticianFooter() {
  return (
    <>
      <footer className="beautician-footer">
        <p>
          © {CURRENT_YEAR} Elora Beauty Academy · Specialist Workspace
        </p>
        <nav className="beautician-footer-links" aria-label="Beautician quick links">
          <Link to="/beautician/appointments">Appointments</Link>
          <Link to="/beautician/schedule">Schedule</Link>
          <Link to="/beautician/clients">Clients</Link>
          <Link to="/beautician/earnings">Earnings</Link>
          <Link to="/beautician/profile">Profile</Link>
        </nav>
      </footer>

      <style>{`
        .beautician-footer {
          background: var(--bp-header-bg);
          border-top: 1px solid var(--bp-border);
          padding: 16px 26px;
          color: var(--bp-muted);
          font-size: 13px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
          transition: background 0.35s ease, border-color 0.35s ease, color 0.35s ease;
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
          color: var(--bp-muted);
          text-decoration: none;
          font-weight: 500;
          transition: color 0.2s ease;
        }

        .beautician-footer-links a:hover {
          color: var(--bp-gold);
        }

        @media (max-width: 640px) {
          .beautician-footer {
            padding: 14px 16px;
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>
    </>
  );
}
