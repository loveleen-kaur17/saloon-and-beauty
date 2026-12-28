import { Link } from "react-router-dom";

const CURRENT_YEAR = new Date().getFullYear();

export default function AdminFooter() {
  return (
    <>
      <footer className="admin-footer">
        <p>© {CURRENT_YEAR} Elora Beauty Academy · Administrative Portal</p>
        <nav className="admin-footer-links" aria-label="Admin quick links">
          <Link to="/admin/appointments">Appointments</Link>
          <Link to="/admin/services">Services</Link>
          <Link to="/admin/courses">Courses</Link>
          <Link to="/admin/students">Students</Link>
          <Link to="/admin/profile">Profile</Link>
        </nav>
      </footer>

      <style>{`
        .admin-footer {
          padding: 16px 26px;
          background: var(--adm-header-bg);
          border-top: 1px solid var(--adm-border);
          color: var(--adm-muted);
          font-size: 13px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
          transition: background 0.35s ease, border-color 0.35s ease, color 0.35s ease;
        }

        .admin-footer p {
          margin: 0;
        }

        .admin-footer-links {
          display: flex;
          gap: 18px;
          flex-wrap: wrap;
        }

        .admin-footer-links a {
          color: var(--adm-muted);
          text-decoration: none;
          font-weight: 500;
          transition: color 0.25s ease;
        }

        .admin-footer-links a:hover {
          color: var(--elora-gold);
        }

        @media (max-width: 640px) {
          .admin-footer {
            padding: 14px 16px;
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>
    </>
  );
}
