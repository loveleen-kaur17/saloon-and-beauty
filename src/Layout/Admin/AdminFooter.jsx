import { Link } from "react-router-dom";

export default function AdminFooter() {
  return (
    <>
      <footer className="admin-footer">
        <p>© {new Date().getFullYear()} Elora Beauty Academy · Administrative Portal</p>
        <nav className="admin-footer-links" aria-label="Admin quick links">
          <Link to="/admin/appointments">Appointments</Link>
          <Link to="/admin/services">Services</Link>
          <Link to="/admin/courses">Courses</Link>
          <Link to="/admin/profile">Profile</Link>
        </nav>
      </footer>

      <style>{`
        .admin-footer {
          padding: 16px 26px;
          background: #FFFCF8;
          border-top: 1px solid #E9DED1;
          color: #6B4F3A;
          font-family: var(--font-sans);
          font-size: 13px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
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
          color: #817060;
          text-decoration: none;
          font-weight: 500;
          transition: color 0.2s;
        }

        .admin-footer-links a:hover {
          color: #B89462;
        }
      `}</style>
    </>
  );
}