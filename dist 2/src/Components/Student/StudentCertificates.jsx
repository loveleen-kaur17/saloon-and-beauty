
import { useState } from "react";
import {
  Award,
  Download,
  Eye,
  ShieldCheck,
  GraduationCap,
  Sparkles,
  FileBadge,
  LockKeyhole,
  CalendarDays,
  CheckCircle2,
  BookOpen,
  X
} from "lucide-react";

export default function StudentCertificates() {
  // Replace this empty array with actual certificate API data later.
  const [certificateRecords] = useState([]);

  const [selectedCertificate, setSelectedCertificate] = useState(null);

  const totalCertificates = certificateRecords.length;

  const downloadCertificate = (certificate) => {
    if (!certificate?.fileUrl) return;

    const link = document.createElement("a");
    link.href = certificate.fileUrl;
    link.download = `${certificate.courseName || "Elora"}-Certificate.pdf`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.click();
  };

  return (
    <div className="student-certificates">

      {/* HERO */}
      <section className="certificate-hero">
        <div className="certificate-hero-content">
          <span className="certificate-eyebrow">
            <Sparkles size={15} />
            YOUR ACHIEVEMENTS
          </span>

          <h1>
            Certificates & <span>Achievements</span>
          </h1>

          <p>
            Every skill you master is a step towards your dream.
            Your achievements and course certificates will be available here.
          </p>

          <div className="certificate-hero-note">
            <ShieldCheck size={18} />
            Your achievements, all in one place.
          </div>
        </div>

        <div className="certificate-hero-art">
          <div className="certificate-art-circle">
            <div className="certificate-art-inner">
              <Award size={66} strokeWidth={1.2} />
              <span>ELORA</span>
              <small>BEAUTY ACADEMY</small>
            </div>
          </div>

          <div className="certificate-art-star star-one">✦</div>
          <div className="certificate-art-star star-two">✧</div>
          <div className="certificate-art-star star-three">✦</div>
        </div>
      </section>

      {/* STATS */}
      <section className="certificate-stats">
        <div className="certificate-stat-card">
          <div className="certificate-stat-icon">
            <Award />
          </div>
          <div>
            <h2>{totalCertificates}</h2>
            <p>Certificates Earned</p>
          </div>
        </div>

        <div className="certificate-stat-card">
          <div className="certificate-stat-icon">
            <BookOpen />
          </div>
          <div>
            <h2>—</h2>
            <p>Courses Completed</p>
          </div>
        </div>

        <div className="certificate-stat-card">
          <div className="certificate-stat-icon">
            <GraduationCap />
          </div>
          <div>
            <h2>—</h2>
            <p>Skills Achieved</p>
          </div>
        </div>
      </section>

      {/* CERTIFICATE LIST */}
      <section className="certificate-section">
        <div className="certificate-section-heading">
          <div>
            <span className="certificate-small-label">
              YOUR COLLECTION
            </span>
            <h2>My Certificates</h2>
            <p>
              View and download your earned course certificates.
            </p>
          </div>

          <span className="certificate-count">
            {totalCertificates} Available
          </span>
        </div>

        {certificateRecords.length === 0 ? (
          <div className="certificate-empty">
            <div className="certificate-empty-art">
              <div className="empty-certificate-paper">
                <div className="empty-paper-logo">
                  <Award size={27} />
                </div>
                <div className="empty-paper-line long"></div>
                <div className="empty-paper-line medium"></div>
                <div className="empty-paper-line short"></div>
                <div className="empty-paper-seal">
                  <Award size={24} />
                </div>
              </div>

              <div className="empty-lock">
                <LockKeyhole size={19} />
              </div>
            </div>

            <h3>Your achievements are waiting!</h3>

            <p>
              You haven't received any certificates yet.
              Complete your enrolled course and fulfil the academy's
              requirements to receive your certificate.
            </p>

            <div className="certificate-empty-tip">
              <Sparkles size={17} />
              Keep learning. Your hard work will be recognised.
            </div>
          </div>
        ) : (
          <div className="certificate-grid">
            {certificateRecords.map((certificate) => (
              <div
                className="certificate-card"
                key={certificate._id}
              >
                <div className="certificate-card-preview">
                  <Award size={46} />
                  <span>ELORA BEAUTY ACADEMY</span>
                  <h3>Certificate of Achievement</h3>
                  <p>{certificate.courseName}</p>
                </div>

                <div className="certificate-card-content">
                  <span className="certificate-issued">
                    <CheckCircle2 size={14} />
                    Issued
                  </span>

                  <h3>{certificate.courseName}</h3>

                  <p>
                    <CalendarDays size={14} />
                    {certificate.issueDate
                      ? new Date(certificate.issueDate).toLocaleDateString()
                      : "Date not available"}
                  </p>

                  <div className="certificate-card-actions">
                    <button
                      onClick={() => setSelectedCertificate(certificate)}
                    >
                      <Eye size={16} />
                      View
                    </button>

                    <button
                      onClick={() => downloadCertificate(certificate)}
                      disabled={!certificate.fileUrl}
                    >
                      <Download size={16} />
                      Download
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ELIGIBILITY */}
      <section className="certificate-eligibility">
        <div className="eligibility-icon">
          <GraduationCap size={27} />
        </div>

        <div className="eligibility-content">
          <span>YOUR NEXT MILESTONE</span>
          <h2>How to earn your certificate?</h2>
          <p>
            Your certificate is a recognition of your learning,
            dedication and practical skills.
          </p>
        </div>

        <div className="eligibility-steps">
          <div className="eligibility-step">
            <span>01</span>
            <div>
              <h4>Complete Your Course</h4>
              <p>Finish your selected beauty course.</p>
            </div>
          </div>

          <div className="eligibility-step">
            <span>02</span>
            <div>
              <h4>Meet Course Requirements</h4>
              <p>Complete required classes and assessments.</p>
            </div>
          </div>

          <div className="eligibility-step">
            <span>03</span>
            <div>
              <h4>Receive Your Certificate</h4>
              <p>Your issued certificate will appear here.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CERTIFICATE DETAILS MODAL */}
      {selectedCertificate && (
        <div
          className="certificate-modal-overlay"
          onClick={() => setSelectedCertificate(null)}
        >
          <div
            className="certificate-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="certificate-modal-close"
              onClick={() => setSelectedCertificate(null)}
            >
              <X size={20} />
            </button>

            <Award size={45} />

            <span>ELORA BEAUTY ACADEMY</span>

            <h2>Certificate Details</h2>

            <div className="certificate-detail-row">
              <span>Course</span>
              <strong>{selectedCertificate.courseName}</strong>
            </div>

            <div className="certificate-detail-row">
              <span>Certificate ID</span>
              <strong>{selectedCertificate.certificateId || "Not available"}</strong>
            </div>

            <div className="certificate-detail-row">
              <span>Issue Date</span>
              <strong>
                {selectedCertificate.issueDate
                  ? new Date(selectedCertificate.issueDate).toLocaleDateString()
                  : "Not available"}
              </strong>
            </div>

            <button
              className="certificate-download-button"
              onClick={() => downloadCertificate(selectedCertificate)}
              disabled={!selectedCertificate.fileUrl}
            >
              <Download size={17} />
              Download Certificate
            </button>
          </div>
        </div>
      )}

      <style>{`
        .student-certificates {
          color: #574438;
          width: 100%;
          font-family: Georgia, serif;
        }

        .certificate-hero {
          min-height: 270px;
          padding: 38px 45px;
          border-radius: 18px;
          background: linear-gradient(115deg, #F0E5D7, #FAF5ED);
          display: flex;
          align-items: center;
          justify-content: space-between;
          overflow: hidden;
          position: relative;
        }

        .certificate-hero-content {
          max-width: 590px;
          position: relative;
          z-index: 2;
        }

        .certificate-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #A27C4F;
          font-size: 11px;
          letter-spacing: 2px;
          font-family: Arial, sans-serif;
          font-weight: 700;
        }

        .certificate-hero h1 {
          font-size: clamp(30px, 4vw, 43px);
          font-weight: 500;
          line-height: 1.2;
          margin: 17px 0 12px;
        }

        .certificate-hero h1 span {
          color: #A78050;
          font-style: italic;
        }

        .certificate-hero-content > p {
          color: #887767;
          font-family: Arial, sans-serif;
          font-size: 13px;
          line-height: 1.8;
          max-width: 470px;
        }

        .certificate-hero-note {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-top: 20px;
          color: #806545;
          font-size: 12px;
        }

        .certificate-hero-art {
          width: 230px;
          height: 230px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          position: relative;
        }

        .certificate-art-circle {
          width: 190px;
          height: 190px;
          border: 1px solid #C9AB82;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background: rgba(255,255,255,.24);
          box-shadow: 0 12px 40px rgba(99,72,44,.08);
        }

        .certificate-art-inner {
          width: 155px;
          height: 155px;
          border: 1px solid #C9AB82;
          border-radius: 50%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: #A78050;
          gap: 7px;
        }

        .certificate-art-inner span {
          font-size: 16px;
          letter-spacing: 3px;
        }

        .certificate-art-inner small {
          font: 8px Arial, sans-serif;
          letter-spacing: 2px;
        }

        .certificate-art-star {
          position: absolute;
          color: #B89462;
          font-size: 25px;
        }

        .star-one { top: 10px; right: 35px; }
        .star-two { bottom: 25px; right: 5px; }
        .star-three { left: 8px; top: 75px; }

        .certificate-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 17px;
          margin: 23px 0 30px;
        }

        .certificate-stat-card {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 21px;
          background: #FFFDFA;
          border: 1px solid #EDE3D7;
          border-radius: 13px;
        }

        .certificate-stat-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          background: #F2E8DA;
          color: #A78050;
          display: grid;
          place-items: center;
        }

        .certificate-stat-card h2 {
          font-size: 25px;
          font-weight: 500;
          margin: 0 0 5px;
        }

        .certificate-stat-card p {
          color: #928171;
          font: 11px Arial, sans-serif;
          margin: 0;
        }

        .certificate-section {
          margin-bottom: 27px;
        }

        .certificate-section-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 19px;
        }

        .certificate-small-label {
          font: 10px Arial, sans-serif;
          letter-spacing: 2px;
          color: #A78050;
        }

        .certificate-section-heading h2 {
          font-size: 25px;
          font-weight: 500;
          margin: 7px 0;
        }

        .certificate-section-heading p {
          font: 12px Arial, sans-serif;
          color: #928171;
          margin: 0;
        }

        .certificate-count {
          font: 11px Arial, sans-serif;
          color: #886B4A;
          background: #F2E8DA;
          border-radius: 30px;
          padding: 9px 14px;
          white-space: nowrap;
        }

        .certificate-empty {
          padding: 38px 20px;
          min-height: 300px;
          background: #FFFDFA;
          border: 1px dashed #D9C6AE;
          border-radius: 15px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          justify-content: center;
        }

        .certificate-empty-art {
          position: relative;
          margin-bottom: 21px;
        }

        .empty-certificate-paper {
          width: 115px;
          height: 130px;
          background: #F7F0E7;
          border: 1px solid #D9C6AE;
          border-radius: 7px;
          padding: 13px;
          display: flex;
          flex-direction: column;
          align-items: center;
          box-shadow: 0 9px 20px rgba(87,68,56,.08);
        }

        .empty-paper-logo {
          color: #B89462;
          margin-bottom: 9px;
        }

        .empty-paper-line {
          height: 4px;
          background: #DCCBB7;
          border-radius: 5px;
          margin-bottom: 6px;
        }

        .empty-paper-line.long { width: 75px; }
        .empty-paper-line.medium { width: 55px; }
        .empty-paper-line.short { width: 35px; }

        .empty-paper-seal {
          margin-top: 7px;
          color: #B89462;
        }

        .empty-lock {
          position: absolute;
          right: -12px;
          bottom: 0;
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: #B89462;
          color: white;
          border: 4px solid #FFFDFA;
        }

        .certificate-empty h3 {
          font-size: 21px;
          font-weight: 500;
          margin: 0 0 9px;
        }

        .certificate-empty > p {
          max-width: 470px;
          color: #928171;
          font: 12px/1.8 Arial, sans-serif;
          margin: 0;
        }

        .certificate-empty-tip {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #98764D;
          background: #F8F1E8;
          border-radius: 30px;
          padding: 10px 15px;
          font: 11px Arial, sans-serif;
          margin-top: 19px;
        }

        .certificate-eligibility {
          padding: 25px;
          background: #F7F0E7;
          border-radius: 15px;
          border: 1px solid #E9DDCE;
        }

        .eligibility-icon {
          width: 47px;
          height: 47px;
          border-radius: 12px;
          background: #EADBC8;
          color: #A78050;
          display: grid;
          place-items: center;
          margin-bottom: 15px;
        }

        .eligibility-content > span {
          font: 10px Arial, sans-serif;
          color: #A78050;
          letter-spacing: 2px;
        }

        .eligibility-content h2 {
          font-size: 23px;
          font-weight: 500;
          margin: 8px 0;
        }

        .eligibility-content p {
          color: #928171;
          font: 12px Arial, sans-serif;
          margin: 0;
        }

        .eligibility-steps {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 15px;
          margin-top: 24px;
        }

        .eligibility-step {
          display: flex;
          gap: 12px;
          align-items: flex-start;
          padding: 15px;
          background: rgba(255,255,255,.65);
          border-radius: 10px;
        }

        .eligibility-step > span {
          color: #B89462;
          font-size: 19px;
        }

        .eligibility-step h4 {
          font-size: 13px;
          font-weight: 500;
          margin: 2px 0 6px;
        }

        .eligibility-step p {
          color: #928171;
          font: 10px/1.6 Arial, sans-serif;
          margin: 0;
        }

        .certificate-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 17px;
        }

        .certificate-card {
          background: #FFFDFA;
          border: 1px solid #EDE3D7;
          border-radius: 13px;
          overflow: hidden;
        }

        .certificate-card-preview {
          min-height: 180px;
          background: #F5EBDD;
          border: 7px solid #FFFDFA;
          outline: 1px solid #E4D2BC;
          outline-offset: -8px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: #A78050;
          text-align: center;
          padding: 20px;
        }

        .certificate-card-preview span {
          font: 9px Arial, sans-serif;
          letter-spacing: 2px;
          margin-top: 8px;
        }

        .certificate-card-preview h3 {
          font-size: 18px;
          font-weight: 500;
          margin: 9px 0;
        }

        .certificate-card-preview p {
          font: 11px Arial, sans-serif;
          margin: 0;
        }

        .certificate-card-content {
          padding: 17px;
        }

        .certificate-issued {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: #7E765D;
          font: 10px Arial, sans-serif;
        }

        .certificate-card-content h3 {
          font-size: 17px;
          font-weight: 500;
          margin: 10px 0;
        }

        .certificate-card-content > p {
          display: flex;
          gap: 7px;
          align-items: center;
          color: #928171;
          font: 11px Arial, sans-serif;
        }

        .certificate-card-actions {
          display: flex;
          gap: 9px;
          margin-top: 15px;
        }

        .certificate-card-actions button,
        .certificate-download-button {
          border: 1px solid #D8C5AD;
          background: transparent;
          color: #806545;
          padding: 9px 13px;
          border-radius: 7px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          font: 11px Arial, sans-serif;
          cursor: pointer;
        }

        .certificate-card-actions button:hover,
        .certificate-download-button:hover:not(:disabled) {
          background: #F2E8DA;
        }

        .certificate-card-actions button:disabled,
        .certificate-download-button:disabled {
          opacity: .45;
          cursor: not-allowed;
        }

        .certificate-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          background: rgba(45,34,26,.55);
          display: grid;
          place-items: center;
          padding: 20px;
        }

        .certificate-modal {
          position: relative;
          width: 100%;
          max-width: 440px;
          padding: 35px;
          background: #FFFDFA;
          border-radius: 16px;
          text-align: center;
          color: #574438;
        }

        .certificate-modal > svg {
          color: #B89462;
        }

        .certificate-modal > span {
          display: block;
          font: 10px Arial, sans-serif;
          letter-spacing: 2px;
          color: #A78050;
          margin-top: 10px;
        }

        .certificate-modal h2 {
          font-weight: 500;
          font-size: 24px;
          margin: 10px 0 22px;
        }

        .certificate-modal-close {
          position: absolute;
          top: 14px;
          right: 14px;
          border: 0;
          background: #F2E8DA;
          color: #806545;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          cursor: pointer;
        }

        .certificate-detail-row {
          display: flex;
          justify-content: space-between;
          gap: 15px;
          text-align: left;
          padding: 13px 0;
          border-bottom: 1px solid #EDE3D7;
          font: 11px Arial, sans-serif;
        }

        .certificate-detail-row span {
          color: #928171;
        }

        .certificate-detail-row strong {
          text-align: right;
          font-weight: 600;
        }

        .certificate-download-button {
          margin-top: 23px;
          background: #806545;
          color: white;
          border: 0;
          padding: 12px 18px;
        }

        .certificate-download-button:hover:not(:disabled) {
          background: #574438;
          color: white;
        }

        @media(max-width: 900px) {
          .certificate-hero {
            padding: 30px;
          }

          .certificate-hero-art {
            transform: scale(.8);
            margin-right: -15px;
          }

          .eligibility-steps {
            grid-template-columns: 1fr;
          }
        }

        @media(max-width: 650px) {
          .certificate-hero {
            padding: 27px 22px;
          }

          .certificate-hero-art {
            display: none;
          }

          .certificate-stats {
            grid-template-columns: 1fr;
            gap: 10px;
          }

          .certificate-section-heading {
            align-items: flex-start;
          }

          .certificate-grid {
            grid-template-columns: 1fr;
          }

          .certificate-eligibility {
            padding: 20px;
          }
        }

        @media(max-width: 420px) {
          .certificate-section-heading {
            flex-direction: column;
          }

          .certificate-hero h1 {
            font-size: 29px;
          }

          .certificate-modal {
            padding: 28px 18px;
          }
        }
      `}</style>
    </div>
  );
}
