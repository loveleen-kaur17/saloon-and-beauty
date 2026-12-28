
import { useEffect, useState } from "react";
import {
  UserRound,
  GraduationCap,
  BriefcaseBusiness,
  Award,
  Clock,
  CalendarDays,
  Sparkles,
  
  Mail,
  Phone,
  BookOpen,
  Star,
  Users,
  Image as ImageIcon
} from "lucide-react";

import {
  AllCourse,
  GetAllInstructors,
  GetMyEnrollments
} from "../../services/AdminService";
import { subscribeEnrollmentSync } from "../../utils/enrollmentSync";

export default function MyTrainer() {
  const [trainers, setTrainers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedTrainer, setSelectedTrainer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTrainerDetails();
    return subscribeEnrollmentSync(() => fetchTrainerDetails(true), 5000);
  }, []);

  const fetchTrainerDetails = async (silent = false) => {
    try {
      if (!silent) setLoading(true);

      const [enrollRes, courseRes, trainerRes] = await Promise.allSettled([
        GetMyEnrollments(),
        AllCourse({}),
        GetAllInstructors()
      ]);

      const allCourses =
        courseRes.status === "fulfilled" ? courseRes.value?.data?.data || [] : [];
      const allTrainers =
        trainerRes.status === "fulfilled" ? trainerRes.value?.data?.data || [] : [];
      const enrollments =
        enrollRes.status === "fulfilled" && enrollRes.value?.data?.success
          ? enrollRes.value.data.data || []
          : [];

      const enrolledCourses = enrollments
        .filter((item) => item.status !== "Cancelled")
        .map((item) => {
          const populatedCourse =
            item.courseId && typeof item.courseId === "object"
              ? item.courseId
              : allCourses.find(
                  (c) => String(c._id) === String(item.courseId)
                ) || {};

          return {
            ...populatedCourse,
            _id: populatedCourse._id || item.courseId || item._id,
            courseName: populatedCourse.courseName || item.courseName || "Course",
            trainerId: item.trainerId || populatedCourse.trainerId
          };
        });

      setCourses(enrolledCourses);

      const trainerMap = new Map();
      enrolledCourses.forEach((course) => {
        const tObj =
          course.trainerId && typeof course.trainerId === "object"
            ? course.trainerId
            : null;
        const tid = tObj?._id || course.trainerId;
        if (!tid) return;
        const fullTrainer =
          allTrainers.find((t) => String(t._id) === String(tid)) || tObj;
        if (fullTrainer && fullTrainer._id) {
          trainerMap.set(String(fullTrainer._id), fullTrainer);
        }
      });

      const assignedTrainers = Array.from(trainerMap.values());
      setTrainers(assignedTrainers);

      if (assignedTrainers.length > 0) {
        setSelectedTrainer((prev) =>
          prev && assignedTrainers.some((t) => String(t._id) === String(prev._id))
            ? prev
            : assignedTrainers[0]
        );
      }
    } catch (error) {
      console.error("Trainer details error:", error);
      if (!silent) setTrainers([]);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const trainerCourses = selectedTrainer
    ? courses.filter((course) => {
        const trainerId =
          course.trainerId?._id || course.trainerId;

        return String(trainerId) === String(selectedTrainer._id);
      })
    : [];

  const initials = (name = "") =>
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();

  if (loading) {
    return (
      <div className="elora-trainer-loading">
        <div className="elora-trainer-spinner" />
        <p>Loading your trainer details...</p>

        <style>{`
          .elora-trainer-loading {
            min-height: 350px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            color: #978777;
            font-family: Arial, sans-serif;
            font-size: 12px;
          }

          .elora-trainer-spinner {
            width: 35px;
            height: 35px;
            border: 3px solid #EAE0D3;
            border-top-color: #B89462;
            border-radius: 50%;
            animation: trainerSpin .8s linear infinite;
          }

          @keyframes trainerSpin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="elora-my-trainer">

      {/* HERO */}

      <section className="trainer-hero">
        <div>
          <span className="trainer-eyebrow">
            <Sparkles size={14} />
            YOUR MENTOR AT ELORA
          </span>

          <h1>
            Meet Your <span>Trainer</span>
          </h1>

          <p>
            Learn from experienced beauty professionals who
            guide you throughout your learning journey.
          </p>
        </div>

        <div className="trainer-hero-icon">
          <GraduationCap size={65} strokeWidth={1} />
        </div>
      </section>

      {/* TRAINER SELECTOR */}

      <div className="trainer-section-heading">
        <div>
          <span>YOUR MENTOR</span>
          <h2>Trainer Profiles</h2>
          <p>Select a trainer to explore their professional profile.</p>
        </div>

        <div className="trainer-total">
          <Users size={17} />
          <strong>{trainers.length}</strong>
          <span>Assigned Trainers</span>
        </div>
      </div>

      {trainers.length > 0 ? (
        <>
          <div className="trainer-selector">
            {trainers.map((trainer) => (
              <button
                key={trainer._id}
                className={`trainer-selector-card ${
                  selectedTrainer?._id === trainer._id
                    ? "active"
                    : ""
                }`}
                onClick={() => setSelectedTrainer(trainer)}
              >
                <div className="trainer-selector-avatar">
                  {trainer.profileImage ? (
                    <img
                      src={trainer.profileImage}
                      alt={trainer.name}
                    />
                  ) : (
                    initials(trainer.name)
                  )}
                </div>

                <div className="trainer-selector-info">
                  <strong>{trainer.name || "Trainer"}</strong>
                  <span>
                    {trainer.specialization || "Beauty Professional"}
                  </span>
                </div>

                <span className="trainer-selector-arrow">→</span>
              </button>
            ))}
          </div>

          {selectedTrainer && (
            <>
              {/* PROFILE */}

              <section className="trainer-profile-card">

                <div className="trainer-profile-cover">
                  <span>ELORA BEAUTY ACADEMY</span>
                  <Sparkles size={25} />
                </div>

                <div className="trainer-profile-main">

                  <div className="trainer-profile-photo">
                    {selectedTrainer.profileImage ? (
                      <img
                        src={selectedTrainer.profileImage}
                        alt={selectedTrainer.name}
                      />
                    ) : (
                      <UserRound size={45} />
                    )}
                  </div>

                  <div className="trainer-profile-intro">
                    <span className="trainer-profile-label">
                      YOUR ASSIGNED TRAINER
                    </span>

                    <h2>{selectedTrainer.name || "Trainer"}</h2>

                    <p>
                      {selectedTrainer.specialization ||
                        "Beauty Professional"}
                    </p>

                    <div className="trainer-active-status">
                      <span />
                      Active Trainer
                    </div>
                  </div>

                </div>

                {selectedTrainer.bio && (
                  <div className="trainer-bio">
                    <h3>About Your Trainer</h3>
                    <p>{selectedTrainer.bio}</p>
                  </div>
                )}

                {/* QUICK STATS */}

                <div className="trainer-stats">

                  <div>
                    <BriefcaseBusiness size={21} />
                    <strong>
                      {selectedTrainer.experience || 0}
                    </strong>
                    <span>Years Experience</span>
                  </div>

                  <div>
                    <BookOpen size={21} />
                    <strong>{trainerCourses.length}</strong>
                    <span>Assigned Courses</span>
                  </div>

                  <div>
                    <Award size={21} />
                    <strong>
                      {(selectedTrainer.certifications || []).length}
                    </strong>
                    <span>Certifications</span>
                  </div>

                </div>

              </section>

              {/* PROFESSIONAL DETAILS */}

              <div className="trainer-details-grid">

                <section className="trainer-detail-box">
                  <div className="trainer-detail-heading">
                    <GraduationCap size={20} />
                    <h3>Education & Qualification</h3>
                  </div>

                  <p>
                    {selectedTrainer.qualification ||
                      "Qualification details not available."}
                  </p>
                </section>

                <section className="trainer-detail-box">
                  <div className="trainer-detail-heading">
                    <BriefcaseBusiness size={20} />
                    <h3>Professional Experience</h3>
                  </div>

                  <p>
                    {selectedTrainer.experience
                      ? `${selectedTrainer.experience} years of professional experience in the beauty industry.`
                      : "Experience details not available."}
                  </p>
                </section>

              </div>

              {/* SKILLS */}

              <section className="trainer-content-section">
                <div className="trainer-content-heading">
                  <Sparkles size={20} />
                  <div>
                    <h3>Professional Skills</h3>
                    <p>Areas of expertise and specialization.</p>
                  </div>
                </div>

                {selectedTrainer.skills?.length > 0 ? (
                  <div className="trainer-skills">
                    {selectedTrainer.skills.map((skill, index) => (
                      <span key={index}>
                        <Star size={13} />
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="trainer-no-data">
                    Skills information is not available yet.
                  </p>
                )}
              </section>

              {/* CERTIFICATIONS */}

              <section className="trainer-content-section">
                <div className="trainer-content-heading">
                  <Award size={20} />
                  <div>
                    <h3>Certifications & Achievements</h3>
                    <p>Professional qualifications and achievements.</p>
                  </div>
                </div>

                {selectedTrainer.certifications?.length > 0 ? (
                  <div className="trainer-certifications">
                    {selectedTrainer.certifications.map((cert, index) => (
                      <div className="trainer-certificate" key={index}>
                        <div className="trainer-certificate-icon">
                          <Award size={22} />
                        </div>

                        <div>
                          <strong>
                            {cert.title || "Professional Certificate"}
                          </strong>
                          <span>
                            {cert.institute || "Institute not specified"}
                          </span>
                          {cert.year && <small>{cert.year}</small>}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="trainer-no-data">
                    No certifications have been added yet.
                  </p>
                )}
              </section>

              {/* WORKING SCHEDULE */}

              <section className="trainer-content-section">
                <div className="trainer-content-heading">
                  <CalendarDays size={20} />
                  <div>
                    <h3>Trainer Availability</h3>
                    <p>Working days and available hours.</p>
                  </div>
                </div>

                <div className="trainer-schedule">

                  <div className="trainer-schedule-row">
                    <CalendarDays size={19} />
                    <div>
                      <small>WORKING DAYS</small>
                      <strong>
                        {selectedTrainer.workingDays?.length > 0
                          ? selectedTrainer.workingDays.join(", ")
                          : "Schedule not available"}
                      </strong>
                    </div>
                  </div>

                  <div className="trainer-schedule-row">
                    <Clock size={19} />
                    <div>
                      <small>WORKING HOURS</small>
                      <strong>
                        {selectedTrainer.workingHours?.start &&
                        selectedTrainer.workingHours?.end
                          ? `${selectedTrainer.workingHours.start} - ${selectedTrainer.workingHours.end}`
                          : "Hours not available"}
                      </strong>
                    </div>
                  </div>

                </div>
              </section>

              {/* ASSIGNED COURSES */}

              <section className="trainer-content-section">
                <div className="trainer-content-heading">
                  <BookOpen size={20} />
                  <div>
                    <h3>Courses With This Trainer</h3>
                    <p>Courses associated with your selected trainer.</p>
                  </div>
                </div>

                {trainerCourses.length > 0 ? (
                  <div className="trainer-course-list">
                    {trainerCourses.map((course) => (
                      <div
                        className="trainer-course-item"
                        key={course._id}
                      >
                        <div className="trainer-course-icon">
                          <BookOpen size={21} />
                        </div>

                        <div>
                          <strong>{course.courseName}</strong>
                          <span>
                            {course.duration || "Duration not specified"}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="trainer-no-data">
                    No enrolled course information is available for this trainer.
                  </p>
                )}
              </section>

              {/* PORTFOLIO */}

              <section className="trainer-content-section">
                <div className="trainer-content-heading">
                  <ImageIcon size={20} />
                  <div>
                    <h3>Professional Portfolio</h3>
                    <p>Work and creative projects by your trainer.</p>
                  </div>
                </div>

                {selectedTrainer.portfolio?.length > 0 ? (
                  <div className="trainer-portfolio-grid">
                    {selectedTrainer.portfolio.map((item, index) => {
                      const imageUrl =
                        typeof item === "string"
                          ? item
                          : item.image || item.url;

                      return imageUrl ? (
                        <div
                          className="trainer-portfolio-image"
                          key={index}
                        >
                          <img
                            src={imageUrl}
                            alt={`Trainer portfolio ${index + 1}`}
                          />
                        </div>
                      ) : null;
                    })}
                  </div>
                ) : (
                  <p className="trainer-no-data">
                    Portfolio images have not been added yet.
                  </p>
                )}
              </section>

            </>
          )}
        </>
      ) : (
        <div className="trainer-empty">
          <div className="trainer-empty-icon">
            <GraduationCap size={38} />
          </div>

          <span>YOUR LEARNING SUPPORT</span>
          <h3>No Assigned Trainer Found</h3>

          <p>
            Your trainer profile will appear here once your course
            enrollment and trainer assignment are available.
          </p>
        </div>
      )}

      {/* CSS */}

      <style>{`

        .elora-my-trainer {
          --cream: #F8F3EB;
          --ivory: #FBF8F2;
          --gold: #B89462;
          --brown: #574438;
          --dark: #382A22;
          --muted: #978777;
          --border: #EAE0D3;
          color: var(--brown);
          font-family: Georgia, serif;
        }

        .trainer-hero {
          min-height: 215px;
          padding: 35px 42px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: #EDE1D1;
          border-radius: 10px;
        }

        .trainer-eyebrow {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--gold);
          font-family: Arial, sans-serif;
          font-size: 9px;
          letter-spacing: 2px;
        }

        .trainer-hero h1 {
          margin: 17px 0 10px;
          color: var(--dark);
          font-size: 42px;
          font-weight: 400;
        }

        .trainer-hero h1 span {
          color: #A17C58;
          font-style: italic;
        }

        .trainer-hero p {
          max-width: 450px;
          color: #806F60;
          font-family: Arial, sans-serif;
          font-size: 12px;
          line-height: 1.8;
        }

        .trainer-hero-icon {
          width: 125px;
          height: 125px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border: 1px solid rgba(184,148,98,.5);
          border-radius: 50%;
          color: var(--gold);
        }

        .trainer-section-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 15px;
          margin: 35px 0 20px;
        }

        .trainer-section-heading > div:first-child > span {
          color: var(--gold);
          font-family: Arial, sans-serif;
          font-size: 9px;
          letter-spacing: 2px;
        }

        .trainer-section-heading h2 {
          margin: 8px 0 5px;
          color: var(--dark);
          font-size: 26px;
          font-weight: 400;
        }

        .trainer-section-heading p {
          margin: 0;
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 11px;
        }

        .trainer-total {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 11px 14px;
          background: white;
          border: 1px solid var(--border);
          border-radius: 6px;
          color: var(--gold);
          font-family: Arial, sans-serif;
          font-size: 10px;
        }

        .trainer-total strong {
          color: var(--dark);
          font-size: 14px;
        }

        .trainer-total span {
          color: var(--muted);
        }

        /* SELECTOR */

        .trainer-selector {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 13px;
          margin-bottom: 23px;
        }

        .trainer-selector-card {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px;
          background: white;
          border: 1px solid var(--border);
          border-radius: 7px;
          text-align: left;
          cursor: pointer;
          transition: .25s;
        }

        .trainer-selector-card:hover,
        .trainer-selector-card.active {
          border-color: var(--gold);
          background: #FBF8F2;
        }

        .trainer-selector-avatar {
          width: 47px;
          height: 47px;
          display: grid;
          place-items: center;
          overflow: hidden;
          flex-shrink: 0;
          border-radius: 50%;
          background: var(--cream);
          color: var(--gold);
          font-family: Arial, sans-serif;
          font-size: 14px;
        }

        .trainer-selector-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .trainer-selector-info {
          flex: 1;
          min-width: 0;
        }

        .trainer-selector-info strong,
        .trainer-selector-info span {
          display: block;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .trainer-selector-info strong {
          color: var(--dark);
          font-size: 13px;
          font-weight: 400;
        }

        .trainer-selector-info span {
          margin-top: 5px;
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 10px;
        }

        .trainer-selector-arrow {
          color: var(--gold);
          font-size: 20px;
        }

        /* PROFILE */

        .trainer-profile-card {
          margin-bottom: 22px;
          overflow: hidden;
          background: white;
          border: 1px solid var(--border);
          border-radius: 9px;
        }

        .trainer-profile-cover {
          height: 115px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 28px;
          color: rgba(255,255,255,.85);
          background: #8C725D;
        }

        .trainer-profile-cover span {
          font-family: Arial, sans-serif;
          font-size: 9px;
          letter-spacing: 3px;
        }

        .trainer-profile-main {
          display: flex;
          align-items: flex-end;
          gap: 20px;
          padding: 0 28px;
          margin-top: -43px;
        }

        .trainer-profile-photo {
          width: 110px;
          height: 110px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          overflow: hidden;
          border: 5px solid white;
          border-radius: 50%;
          background: var(--cream);
          color: var(--gold);
        }

        .trainer-profile-photo img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .trainer-profile-intro {
          padding-bottom: 7px;
        }

        .trainer-profile-label {
          color: var(--gold);
          font-family: Arial, sans-serif;
          font-size: 8px;
          letter-spacing: 1.7px;
        }

        .trainer-profile-intro h2 {
          margin: 7px 0 4px;
          color: var(--dark);
          font-size: 26px;
          font-weight: 400;
        }

        .trainer-profile-intro p {
          margin: 0;
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 11px;
        }

        .trainer-active-status {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          margin-top: 9px;
          color: #82704F;
          font-family: Arial, sans-serif;
          font-size: 9px;
        }

        .trainer-active-status span {
          width: 7px;
          height: 7px;
          background: #9B9875;
          border-radius: 50%;
        }

        .trainer-bio {
          margin: 22px 28px 0;
          padding: 17px 0;
          border-top: 1px solid var(--border);
        }

        .trainer-bio h3 {
          margin: 0 0 8px;
          color: var(--dark);
          font-size: 16px;
          font-weight: 400;
        }

        .trainer-bio p {
          margin: 0;
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 11px;
          line-height: 1.9;
        }

        .trainer-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          margin-top: 23px;
          padding: 20px 28px;
          background: #FBF8F2;
          border-top: 1px solid var(--border);
        }

        .trainer-stats > div {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 7px;
          color: var(--gold);
          border-right: 1px solid var(--border);
        }

        .trainer-stats > div:last-child {
          border-right: 0;
        }

        .trainer-stats strong {
          color: var(--dark);
          font-size: 20px;
          font-weight: 400;
        }

        .trainer-stats span {
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 9px;
          text-align: center;
        }

        /* DETAIL BOXES */

        .trainer-details-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin-bottom: 18px;
        }

        .trainer-detail-box {
          padding: 21px;
          background: white;
          border: 1px solid var(--border);
          border-radius: 7px;
        }

        .trainer-detail-heading {
          display: flex;
          align-items: center;
          gap: 10px;
          color: var(--gold);
        }

        .trainer-detail-heading h3 {
          margin: 0;
          color: var(--dark);
          font-size: 15px;
          font-weight: 400;
        }

        .trainer-detail-box p {
          margin: 16px 0 0;
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 11px;
          line-height: 1.8;
        }

        /* CONTENT SECTIONS */

        .trainer-content-section {
          margin-bottom: 18px;
          padding: 23px;
          background: white;
          border: 1px solid var(--border);
          border-radius: 8px;
        }

        .trainer-content-heading {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
          color: var(--gold);
        }

        .trainer-content-heading h3 {
          margin: 0 0 5px;
          color: var(--dark);
          font-size: 19px;
          font-weight: 400;
        }

        .trainer-content-heading p {
          margin: 0;
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 10px;
        }

        .trainer-skills {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }

        .trainer-skills span {
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 10px 13px;
          color: var(--brown);
          background: var(--cream);
          border: 1px solid var(--border);
          border-radius: 4px;
          font-family: Arial, sans-serif;
          font-size: 10px;
        }

        .trainer-skills svg {
          color: var(--gold);
        }

        .trainer-no-data {
          margin: 0;
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 11px;
          line-height: 1.8;
        }

        /* CERTIFICATES */

        .trainer-certifications {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
        }

        .trainer-certificate {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 15px;
          background: var(--ivory);
          border: 1px solid var(--border);
          border-radius: 6px;
        }

        .trainer-certificate-icon {
          width: 42px;
          height: 42px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          color: var(--gold);
          background: white;
          border-radius: 50%;
        }

        .trainer-certificate strong,
        .trainer-certificate span,
        .trainer-certificate small {
          display: block;
        }

        .trainer-certificate strong {
          color: var(--dark);
          font-size: 12px;
          font-weight: 400;
        }

        .trainer-certificate span,
        .trainer-certificate small {
          margin-top: 5px;
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 9px;
        }

        /* SCHEDULE */

        .trainer-schedule {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .trainer-schedule-row {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px;
          background: var(--cream);
          color: var(--gold);
          border-radius: 5px;
        }

        .trainer-schedule-row small,
        .trainer-schedule-row strong {
          display: block;
        }

        .trainer-schedule-row small {
          margin-bottom: 6px;
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 8px;
          letter-spacing: 1px;
        }

        .trainer-schedule-row strong {
          color: var(--brown);
          font-family: Arial, sans-serif;
          font-size: 11px;
          font-weight: 500;
        }

        /* COURSES */

        .trainer-course-list {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
        }

        .trainer-course-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 15px;
          background: var(--ivory);
          border: 1px solid var(--border);
          border-radius: 6px;
        }

        .trainer-course-icon {
          width: 40px;
          height: 40px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          color: var(--gold);
          background: white;
          border-radius: 50%;
        }

        .trainer-course-item strong,
        .trainer-course-item span {
          display: block;
        }

        .trainer-course-item strong {
          color: var(--dark);
          font-size: 12px;
          font-weight: 400;
        }

        .trainer-course-item span {
          margin-top: 5px;
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 9px;
        }

        /* PORTFOLIO */

        .trainer-portfolio-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 13px;
        }

        .trainer-portfolio-image {
          height: 175px;
          overflow: hidden;
          background: var(--cream);
          border-radius: 5px;
        }

        .trainer-portfolio-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform .4s;
        }

        .trainer-portfolio-image:hover img {
          transform: scale(1.06);
        }

        /* EMPTY */

        .trainer-empty {
          min-height: 300px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 30px;
          background: white;
          border: 1px solid var(--border);
          border-radius: 8px;
          text-align: center;
        }

        .trainer-empty-icon {
          width: 68px;
          height: 68px;
          display: grid;
          place-items: center;
          margin-bottom: 17px;
          color: var(--gold);
          background: var(--cream);
          border-radius: 50%;
        }

        .trainer-empty > span {
          color: var(--gold);
          font-family: Arial, sans-serif;
          font-size: 9px;
          letter-spacing: 2px;
        }

        .trainer-empty h3 {
          margin: 12px 0 7px;
          color: var(--dark);
          font-size: 22px;
          font-weight: 400;
        }

        .trainer-empty p {
          max-width: 380px;
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 11px;
          line-height: 1.8;
        }

        /* RESPONSIVE */

        @media(max-width: 750px) {
          .trainer-selector,
          .trainer-details-grid,
          .trainer-certifications,
          .trainer-course-list {
            grid-template-columns: 1fr;
          }

          .trainer-portfolio-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media(max-width: 550px) {
          .trainer-hero {
            min-height: 180px;
            padding: 25px 20px;
          }

          .trainer-hero h1 {
            font-size: 31px;
          }

          .trainer-hero-icon {
            width: 70px;
            height: 70px;
          }

          .trainer-hero-icon svg {
            width: 38px;
          }

          .trainer-section-heading {
            align-items: flex-start;
          }

          .trainer-total {
            gap: 5px;
            padding: 9px;
          }

          .trainer-total span {
            display: none;
          }

          .trainer-profile-main {
            align-items: flex-start;
            flex-direction: column;
            gap: 12px;
            padding: 0 18px;
          }

          .trainer-profile-photo {
            width: 90px;
            height: 90px;
          }

          .trainer-profile-intro h2 {
            font-size: 22px;
          }

          .trainer-bio {
            margin-left: 18px;
            margin-right: 18px;
          }

          .trainer-stats {
            padding: 18px 8px;
          }

          .trainer-stats span {
            font-size: 8px;
          }

          .trainer-content-section {
            padding: 17px;
          }

          .trainer-schedule {
            grid-template-columns: 1fr;
          }

          .trainer-portfolio-image {
            height: 130px;
          }
        }

      `}</style>

    </div>
  );
}
