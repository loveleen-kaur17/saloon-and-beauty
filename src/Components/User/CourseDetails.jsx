import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Clock,
  GraduationCap,
  IndianRupee,
  UserCheck,
} from "lucide-react";
import { Singlecourse } from "../../services/AdminService";
import EloraVideoPlayer from "../Common/EloraVideoPlayer";

export default function CourseDetails() {
  const { id } = useParams();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchcourse();
  }, [id]);

  const fetchcourse = async () => {
    try {
      setLoading(true);
      setCourse(null);

      const res = await Singlecourse({ _id: id });
      if (res.data?.success) {
        setCourse(res.data.data);
      } else {
        setCourse(null);
      }
    } catch (error) {
      console.log("course Error:", error.message);
      setCourse(null);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="elora-cd-state">
        <div className="elora-cd-spinner" />
        <p>Preparing your course details...</p>
        <style>{`
          .elora-cd-state {
            min-height: 68vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 14px;
            background: var(--up-bg);
            color: var(--muted);
          }
          .elora-cd-spinner {
            width: 36px;
            height: 36px;
            border: 2px solid var(--border);
            border-top-color: var(--primary);
            border-radius: 50%;
            animation: cdSpin 0.8s linear infinite;
          }
          @keyframes cdSpin { to { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="elora-cd-empty">
        <h2>Course Not Found</h2>
        <p>The academy program you requested could not be found.</p>
        <Link to="/beauty" className="up-btn up-btn-primary">
          <ArrowLeft size={16} />
          <span>Return to Beauty Academy</span>
        </Link>
        <style>{`
          .elora-cd-empty {
            min-height: 68vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 12px;
            padding: 40px 20px;
            text-align: center;
            background: var(--up-bg);
            color: var(--brown);
          }
          .elora-cd-empty h2 {
            font-family: var(--font-serif);
            font-size: 32px;
            margin: 0;
          }
          .elora-cd-empty p {
            color: var(--muted);
            margin: 0 0 8px;
          }
        `}</style>
      </div>
    );
  }

  const categoryLabel =
    typeof course.category === "object"
      ? course.category?.categoryName
      : course.category;

  const trainerName =
    typeof course.trainerId === "object"
      ? course.trainerId?.name || course.trainerId?.fullName
      : "";

  return (
    <>
      <main className="elora-cd-page">
        <div className="up-container">
          <nav className="elora-cd-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <Link to="/beauty">Beauty Academy</Link>
            <span>/</span>
            <span>{course.courseName}</span>
          </nav>

          <div className="up-card elora-cd-card">
            <div className="elora-cd-media">
              <img
                src={course.image || "/images/makartistry.jpg"}
                alt={course.courseName}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "/images/makartistry.jpg";
                }}
              />
              {categoryLabel && (
                <span className="elora-cd-badge">{categoryLabel}</span>
              )}
            </div>

            <div className="elora-cd-content">
              <span className="up-eyebrow">
                <span className="up-eyebrow-line" />
                Elora Beauty Academy
              </span>

              <h1 className="up-heading elora-cd-title">{course.courseName}</h1>

              <p className="elora-cd-desc">{course.description}</p>

              <div className="elora-cd-info-grid">
                <div className="elora-cd-info-box">
                  <span className="elora-cd-info-icon">
                    <Clock size={17} />
                  </span>
                  <div>
                    <small>Course Duration</small>
                    <strong>{course.duration || "—"}</strong>
                  </div>
                </div>

                <div className="elora-cd-info-box">
                  <span className="elora-cd-info-icon">
                    <IndianRupee size={17} />
                  </span>
                  <div>
                    <small>Course Fee</small>
                    <strong>
                      {course.fee != null
                        ? `₹${Number(course.fee).toLocaleString("en-IN")}`
                        : "Contact Us"}
                    </strong>
                  </div>
                </div>

                <div className="elora-cd-info-box">
                  <span className="elora-cd-info-icon">
                    <Award size={17} />
                  </span>
                  <div>
                    <small>Certification</small>
                    <strong>
                      {course.certification ? "Available" : "Not Available"}
                    </strong>
                  </div>
                </div>

                {trainerName ? (
                  <div className="elora-cd-info-box">
                    <span className="elora-cd-info-icon">
                      <UserCheck size={17} />
                    </span>
                    <div>
                      <small>Lead Trainer</small>
                      <strong>{trainerName}</strong>
                    </div>
                  </div>
                ) : (
                  <div className="elora-cd-info-box">
                    <span className="elora-cd-info-icon">
                      <GraduationCap size={17} />
                    </span>
                    <div>
                      <small>Learning Mode</small>
                      <strong>Hands-On Studio</strong>
                    </div>
                  </div>
                )}
              </div>

              <div className="elora-cd-actions">
                <Link
                  to={`/enrollstudent/${course._id}`}
                  className="up-btn up-btn-primary elora-cd-enroll"
                >
                  <span>Enroll Now</span>
                  <ArrowRight size={16} />
                </Link>

                <Link to="/beauty" className="up-btn up-btn-outline">
                  <ArrowLeft size={16} />
                  <span>Back to All Courses</span>
                </Link>
              </div>
            </div>
          </div>

          {(course.video || course.videoUrl) && (
            <div className="elora-cd-video-wrap">
              <EloraVideoPlayer
                src={course.video || course.videoUrl}
                poster={course.image}
                badge="Course Preview"
                title={`${course.courseName} — Studio Preview`}
                subtitle="Explore techniques and practical training from this course."
              />
            </div>
          )}
        </div>
      </main>

      <style>{`
        .elora-cd-page {
          background: var(--up-bg);
          padding: clamp(28px, 4vw, 52px) 0 clamp(56px, 6vw, 88px);
          min-height: 75vh;
        }

        .elora-cd-breadcrumb {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 24px;
          font-size: 12.5px;
          color: var(--muted);
        }

        .elora-cd-breadcrumb a {
          color: var(--primary);
          text-decoration: none;
          font-weight: 600;
        }

        .elora-cd-card {
          display: grid;
          grid-template-columns: 0.95fr 1.05fr;
          gap: clamp(24px, 4vw, 44px);
          padding: clamp(18px, 3vw, 30px);
          align-items: center;
        }

        .elora-cd-card:hover {
          transform: none;
        }

        .elora-cd-media {
          position: relative;
          height: 460px;
          border-radius: 16px;
          overflow: hidden;
          background: var(--champagne);
        }

        .elora-cd-media img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .elora-cd-badge {
          position: absolute;
          top: 16px;
          left: 16px;
          padding: 6px 14px;
          border-radius: 999px;
          background: var(--up-surface-glass);
          border: 1px solid var(--border);
          color: var(--brown);
          font-size: 12px;
          font-weight: 600;
        }

        .elora-cd-title {
          font-size: clamp(32px, 3.8vw, 48px);
        }

        .elora-cd-desc {
          color: var(--muted);
          font-size: 16px;
          line-height: 1.85;
          margin: 0 0 24px;
        }

        .elora-cd-info-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
          margin-bottom: 26px;
        }

        .elora-cd-info-box {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 14px;
          border-radius: 14px;
          background: var(--up-surface-soft);
          border: 1px solid var(--border);
        }

        .elora-cd-info-icon {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: var(--up-surface);
          color: var(--primary);
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }

        .elora-cd-info-box small {
          display: block;
          font-size: 12px;
          color: var(--muted);
          text-transform: uppercase;
          letter-spacing: 0.7px;
          margin-bottom: 3px;
        }

        .elora-cd-info-box strong {
          color: var(--brown);
          font-family: var(--font-serif);
          font-size: 18px;
        }

        .elora-cd-video-wrap {
          margin-top: 30px;
          max-width: 1080px;
        }

        .elora-cd-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }

        .elora-cd-enroll {
          flex: 1;
          min-width: 190px;
        }

        @media (max-width: 880px) {
          .elora-cd-card {
            grid-template-columns: 1fr;
          }

          .elora-cd-media {
            height: 320px;
          }
        }

        @media (max-width: 520px) {
          .elora-cd-info-grid {
            grid-template-columns: 1fr;
          }

          .elora-cd-media {
            height: 250px;
          }
        }
      `}</style>
    </>
  );
}
