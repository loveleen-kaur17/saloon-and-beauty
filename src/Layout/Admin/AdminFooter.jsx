
export default function AdminFooter() {
  return (
    <>
      <footer className="admin-footer">

        <div className="footer-line"></div>

        <p>
          © 2026 <span>Elora Beauty Academy</span>.
          All Rights Reserved.
        </p>

        <div className="footer-tagline">
          Beauty <span>•</span> Learn <span>•</span> Grow
        </div>

      </footer>

      <style>{`
        .admin-footer {
          width: 100%;
          flex-shrink: 0;
          padding: 16px 20px;

          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 6px;

          background: var(--surface, #fffdf9);
          border-top: 1px solid var(--border, #eadfce);

          color: var(--text-muted, #8b7965);
          text-align: center;

          transition: background .3s ease, color .3s ease;
        }

        .footer-line {
          width: 45px;
          height: 2px;
          margin-bottom: 3px;

          border-radius: 10px;

          background: linear-gradient(
            90deg,
            #c99a55,
            #f3d9a9,
            #c99a55
          );
        }

        .admin-footer p {
          margin: 0;
          font-size: 12px;
          font-weight: 500;
          letter-spacing: .3px;
          line-height: 1.5;
        }

        .admin-footer p span {
          color: #a77a3d;
          font-family: Georgia, serif;
          font-weight: 700;
        }

        .footer-tagline {
          color: #a18a70;
          font-family: Georgia, serif;
          font-size: 10px;
          font-style: italic;
          letter-spacing: 1.2px;
        }

        .footer-tagline span {
          color: #c99a55;
          padding: 0 3px;
        }

        @media(max-width: 600px) {
          .admin-footer {
            padding: 13px 10px;
          }

          .admin-footer p {
            font-size: 10px;
          }

          .footer-tagline {
            font-size: 9px;
          }
        }
      `}</style>
    </>
  );
}
