
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  AllCourse,
  GetAllInstructors
} from "../../services/AdminService";

import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock,
  GraduationCap,
  MapPin,
  Phone,
  Sparkles,
  User,
  Users,
  BriefcaseBusiness,
  
  BadgeCheck
} from "lucide-react";

export default function StudentEnrollment() {
  const { id } = useParams();

  const [course, setCourse] = useState(null);
  const [trainer, setTrainer] = useState(null);

  const [loading, setLoading] = useState(true);
  const [trainerLoading, setTrainerLoading] = useState(true);

  const [profileOpen, setProfileOpen] = useState(false);
  const [trainerSelected, setTrainerSelected] = useState(false);

  const [formData, setFormData] = useState({
    studentName: "",
    email: "",
    phone: "",
    age: "",
    education: "",
    address: "",
    batch: ""
  });

  useEffect(() => {
    fetchCourseDetails();
  }, [id]);

  const fetchCourseDetails = async () => {
    try {
      setLoading(true);
      setTrainerLoading(true);

      const [courseRes, trainerRes] = await Promise.all([
        AllCourse({}),
        GetAllInstructors()
      ]);

      const courses = courseRes?.data?.data || [];

      const selectedCourse = courses.find(
        (item) => String(item._id) === String(id)
      );

      setCourse(selectedCourse || null);

      if (!selectedCourse) {
        setTrainer(null);
        return;
      }

      const trainers = Array.isArray(trainerRes?.data?.data)
        ? trainerRes.data.data
        : [];

      const assignedTrainerId =
        selectedCourse.trainerId?._id ||
        selectedCourse.trainerId;

      // If trainerId is already populated, use it directly.
      const matchedTrainer =
        typeof selectedCourse.trainerId === "object" &&
        selectedCourse.trainerId?._id
          ? selectedCourse.trainerId
          : trainers.find(
              (item) =>
                String(item._id) === String(assignedTrainerId)
            );

      setTrainer(matchedTrainer || null);

    } catch (error) {
      console.log("Enrollment fetch error:", error);
      toast.error("Unable to load enrollment details");
      setCourse(null);
      setTrainer(null);
    } finally {
      setLoading(false);
      setTrainerLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleTrainerSelect = () => {
    if (!trainer) return;

    setTrainerSelected(true);

    document.getElementById("enrollment-form")?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!trainerSelected) {
      toast.error("Please select your trainer first");
      return;
    }

    // Frontend preview only. No enrollment API is connected.
    const enrollmentDetails = {
      ...formData,
      courseId: course?._id,
      courseName: course?.courseName,
      trainerId: trainer?._id,
      trainerName: trainer?.name
    };

    console.log("Enrollment Details:", enrollmentDetails);

    toast.info("Enrollment details are ready. Backend submission is not connected yet.");
  };

  if (loading) {
    return (
      <div className="elora-enrollment-message">
        <div className="enrollment-loader"></div>
        <h2>Preparing Your Academy Experience</h2>
        <p>Please wait while we load your course details.</p>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="elora-enrollment-message">
        <Sparkles size={30} />
        <h2>Course Not Found</h2>
        <p>We couldn't find the course you're looking for.</p>
        <Link to="/beauty">Explore Academy Courses</Link>
      </div>
    );
  }

  return (
    <div className="elora-enrollment">

      {/* HERO */}

      <section className="enrollment-hero">
        <div className="enrollment-hero-content">

          <div className="enrollment-eyebrow">
            <span></span>
            ELORA BEAUTY ACADEMY
            <span></span>
          </div>

          <h1>
            Begin Your
            <i> Beauty Journey</i>
          </h1>

          <p>
            Learn from experienced professionals and take
            the first step towards building your future in beauty.
          </p>

          <div className="enrollment-hero-bottom">
            <span>01. YOUR COURSE</span>
            <span>02. YOUR MENTOR</span>
            <span>03. YOUR ENROLLMENT</span>
          </div>

        </div>

        <div className="enrollment-hero-decoration">
          <span>ELORA</span>
          <div></div>
          <small>LEARN · CREATE · INSPIRE</small>
        </div>
      </section>

      <main className="enrollment-main">

        {/* COURSE SECTION */}

        <section className="enrollment-course-section">

          <div className="enrollment-section-heading">
            <div>
              <span className="enrollment-kicker">
                YOUR LEARNING PATH
              </span>
              <h2>
                The Course <i>You've Chosen</i>
              </h2>
            </div>

            <span className="enrollment-step">01 / 03</span>
          </div>

          <div className="enrollment-course-card">

            <div className="enrollment-course-image">
              <img
                src={course.image || "https://placehold.co/800x600/F4E9D8/574438?text=Elora+Academy"}
                alt={course.courseName}
              />

              <span className="course-image-label">
                YOUR SELECTED COURSE
              </span>
            </div>

            <div className="enrollment-course-details">

              <span className="course-category">
                {course.category || "BEAUTY EDUCATION"}
              </span>

              <h3>{course.courseName}</h3>

              <p className="course-description">
                {course.description ||
                  "Explore your passion and develop professional beauty skills with Elora Beauty Academy."}
              </p>

              <div className="course-detail-divider"></div>

              <div className="course-detail-grid">

                <div className="course-detail-item">
                  <span><BookOpen size={16} /> COURSE FEE</span>
                  <h4>₹{Number(course.fee || 0).toLocaleString("en-IN")}</h4>
                </div>

                <div className="course-detail-item">
                  <span><Clock size={16} /> DURATION</span>
                  <h4>{course.duration || "As scheduled"}</h4>
                </div>

                <div className="course-detail-item">
                  <span><Award size={16} /> CERTIFICATE</span>
                  <h4>{course.certification ? "Included" : "Not included"}</h4>
                </div>

                <div className="course-detail-item">
                  <span><GraduationCap size={16} /> LEARNING</span>
                  <h4>Professional</h4>
                </div>

              </div>

              <div className="course-selected-note">
                <CheckCircle2 size={17} />
                This course has been selected for your enrollment.
              </div>

            </div>
          </div>

        </section>

        {/* TRAINER SECTION */}

        <section className="enrollment-trainer-section">

          <div className="enrollment-section-heading">
            <div>
              <span className="enrollment-kicker">
                LEARN FROM THE BEST
              </span>

              <h2>
                Meet Your <i>Mentor</i>
              </h2>

              <p>
                Get to know the professional who will guide your learning journey.
              </p>
            </div>

            <span className="enrollment-step">02 / 03</span>
          </div>

          {trainerLoading ? (
            <div className="trainer-empty">
              <div className="enrollment-loader"></div>
              <p>Finding your assigned trainer...</p>
            </div>
          ) : trainer ? (

            <div className="trainer-profile-card">

              <div className="trainer-main">

                <div className="trainer-image-wrap">
                  <img
                    src={
                      trainer.profileImage ||
                      "https://placehold.co/500x600/EDE1D1/574438?text=Elora+Mentor"
                    }
                    alt={trainer.name}
                  />

                  <span className="trainer-image-tag">
                    YOUR MENTOR
                  </span>
                </div>

                <div className="trainer-intro">

                  <span className="trainer-label">
                    <Sparkles size={14} />
                    MEET YOUR INSTRUCTOR
                  </span>

                  <h3>{trainer.name || "Academy Instructor"}</h3>

                  <p className="trainer-specialization">
                    {trainer.specialization || "Beauty Professional"}
                  </p>

                  <p className="trainer-bio">
                    {trainer.bio ||
                      "Your assigned academy mentor will guide you through your professional learning journey."}
                  </p>

                  <div className="trainer-quick-info">

                    <div>
                      <BriefcaseBusiness size={17} />
                      <span>
                        <strong>{trainer.experience || 0} Years</strong>
                        Experience
                      </span>
                    </div>

                    <div>
                      <GraduationCap size={17} />
                      <span>
                        <strong>{trainer.qualification || "Professional"}</strong>
                        Qualification
                      </span>
                    </div>

                  </div>

                  <button
                    type="button"
                    className="trainer-expand-btn"
                    onClick={() => setProfileOpen(!profileOpen)}
                  >
                    {profileOpen ? "Close Full Profile" : "Explore Full Profile"}
                    <ChevronDown
                      size={17}
                      className={profileOpen ? "rotate-icon" : ""}
                    />
                  </button>

                  <button
                    type="button"
                    className={`trainer-select-btn ${
                      trainerSelected ? "selected" : ""
                    }`}
                    onClick={handleTrainerSelect}
                  >
                    {trainerSelected ? (
                      <>
                        <CheckCircle2 size={17} />
                        Trainer Selected
                      </>
                    ) : (
                      <>
                        Select This Trainer
                        <ArrowRight size={17} />
                      </>
                    )}
                  </button>

                </div>
              </div>

              {/* EXPANDED PROFILE */}

              <div className={`trainer-expanded ${
                profileOpen ? "trainer-expanded-open" : ""
              }`}>

                <div className="trainer-expanded-inner">

                  <div className="trainer-expanded-heading">
                    <span>THE PROFESSIONAL BEHIND YOUR LEARNING</span>
                    <h4>Discover Your Mentor</h4>
                  </div>

                  <div className="trainer-info-grid">

                    <div className="trainer-info-box">
                      <span><GraduationCap size={17} /> QUALIFICATION</span>
                      <p>{trainer.qualification || "Not provided"}</p>
                    </div>

                    <div className="trainer-info-box">
                      <span><BriefcaseBusiness size={17} /> EXPERIENCE</span>
                      <p>{trainer.experience || 0} Years</p>
                    </div>

                    <div className="trainer-info-box">
                      <span><Clock size={17} /> WORKING HOURS</span>
                      <p>
                        {trainer.workingHours?.start || "Not specified"}
                        {" - "}
                        {trainer.workingHours?.end || "Not specified"}
                      </p>
                    </div>

                    <div className="trainer-info-box">
                      <span><CalendarDays size={17} /> WORKING DAYS</span>
                      <p>
                        {trainer.workingDays?.length
                          ? trainer.workingDays.join(", ")
                          : "Not specified"}
                      </p>
                    </div>

                  </div>

                  {/* SKILLS */}

                  {trainer.skills?.length > 0 && (
                    <div className="trainer-extra-section">
                      <h5>Areas of Expertise</h5>

                      <div className="trainer-tags">
                        {trainer.skills.map((skill, index) => (
                          <span key={index}>{skill}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* CERTIFICATIONS */}

                  {trainer.certifications?.length > 0 && (
                    <div className="trainer-extra-section">
                      <h5>Certifications & Achievements</h5>

                      <div className="trainer-certifications">
                        {trainer.certifications.map((certificate, index) => (
                          <div key={index} className="trainer-certificate">
                            <div className="certificate-icon">
                              <Award size={20} />
                            </div>

                            <div>
                              <strong>{certificate.title}</strong>
                              <p>
                                {certificate.institute}
                                {certificate.year
                                  ? ` · ${certificate.year}`
                                  : ""}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* PORTFOLIO */}

                  {trainer.portfolio?.length > 0 && (
                    <div className="trainer-extra-section">
                      <h5>Professional Portfolio</h5>

                      <div className="trainer-portfolio">
                        {trainer.portfolio.map((image, index) => (
                          <div key={index}>
                            <img src={image} alt={`Trainer portfolio ${index + 1}`} />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {!trainer.skills?.length &&
                    !trainer.certifications?.length &&
                    !trainer.portfolio?.length && (
                      <p className="trainer-extra-note">
                        More professional profile information will appear here when available.
                      </p>
                    )}

                </div>
              </div>

            </div>

          ) : (

            <div className="trainer-unavailable">
              <div className="trainer-unavailable-icon">
                <Users size={25} />
              </div>

              <h3>Trainer Not Assigned Yet</h3>

              <p>
                A trainer has not been assigned to this course, or
                instructor information is currently unavailable.
              </p>

              <span>
                Please contact the academy for more information.
              </span>
            </div>

          )}

        </section>

        {/* ENROLLMENT FORM */}

        <section
          className="enrollment-form-section"
          id="enrollment-form"
        >

          <div className="enrollment-section-heading">
            <div>
              <span className="enrollment-kicker">
                YOUR NEXT CHAPTER STARTS HERE
              </span>

              <h2>
                Student <i>Enrollment</i>
              </h2>

              <p>
                Share your details to get started with your selected course.
              </p>
            </div>

            <span className="enrollment-step">03 / 03</span>
          </div>

          <div className="enrollment-form-layout">

            <div className="enrollment-form-sidebar">

              <div className="form-sidebar-top">
                <Sparkles size={22} />
                <span>YOUR ELORA JOURNEY</span>
              </div>

              <h3>
                Turn Your Passion Into Your Profession.
              </h3>

              <p>
                Every expert begins somewhere. Let this be
                the beginning of something beautiful.
              </p>

              <div className="form-summary">

                <span>YOUR COURSE</span>
                <h4>{course.courseName}</h4>

                <div className="form-summary-line"></div>

                <span>YOUR TRAINER</span>
                <h4>
                  {trainerSelected
                    ? trainer?.name
                    : "Select your trainer above"}
                </h4>

                <div className="form-summary-line"></div>

                <span>COURSE INVESTMENT</span>
                <h4>₹{Number(course.fee || 0).toLocaleString("en-IN")}</h4>

              </div>

              <div className="form-sidebar-bottom">
                <span>ELORA BEAUTY ACADEMY</span>
                <small>LEARN WITH PASSION. GROW WITH CONFIDENCE.</small>
              </div>

            </div>

            <form
              className="enrollment-form"
              onSubmit={handleSubmit}
            >

              <div className="form-heading">
                <span>PERSONAL DETAILS</span>
                <h3>Tell Us About Yourself</h3>
                <p>Fields marked with * are required.</p>
              </div>

              <div className="enrollment-input-grid">

                <div className="enrollment-field">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    name="studentName"
                    placeholder="Enter your full name"
                    value={formData.studentName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="enrollment-field">
                  <label>Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="your@email.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="enrollment-field">
                  <label>Phone Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    placeholder="10-digit mobile number"
                    value={formData.phone}
                    onChange={handleChange}
                    pattern="[0-9]{10}"
                    maxLength="10"
                    required
                  />
                </div>

                <div className="enrollment-field">
                  <label>Your Age *</label>
                  <input
                    type="number"
                    name="age"
                    placeholder="Enter your age"
                    min="16"
                    max="100"
                    value={formData.age}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="enrollment-field">
                  <label>Education / Qualification</label>
                  <input
                    type="text"
                    name="education"
                    placeholder="e.g. 12th, Graduation"
                    value={formData.education}
                    onChange={handleChange}
                  />
                </div>

                <div className="enrollment-field">
                  <label>Preferred Batch *</label>
                  <select
                    name="batch"
                    value={formData.batch}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Choose your batch</option>
                    <option value="Morning">Morning Batch</option>
                    <option value="Afternoon">Afternoon Batch</option>
                    <option value="Evening">Evening Batch</option>
                  </select>
                </div>

                <div className="enrollment-field full-width">
                  <label>Full Address *</label>
                  <textarea
                    name="address"
                    placeholder="Enter your complete address..."
                    rows="4"
                    value={formData.address}
                    onChange={handleChange}
                    required
                  />
                </div>

              </div>

              <div className="enrollment-form-footer">

                <p>
                  <BadgeCheck size={16} />
                  Your details will be used for enrollment purposes.
                </p>

                <button
                  type="submit"
                  className="enrollment-submit"
                  disabled={!trainerSelected}
                >
                  Review Enrollment
                  <ArrowRight size={18} />
                </button>

                {!trainerSelected && (
                  <small className="select-trainer-hint">
                    Please select your trainer before continuing.
                  </small>
                )}

              </div>

              <Link to="/beauty" className="enrollment-back">
                <ArrowLeft size={15} />
                Back to Academy Courses
              </Link>

            </form>

          </div>

        </section>

      </main>

      <style>{`

        .elora-enrollment {
          --cream: #F8F3EB;
          --ivory: #FFFCF7;
          --champagne: #EDE1D1;
          --sand: #E5D5C1;
          --gold: #B89462;
          --gold-dark: #967348;
          --brown: #574438;
          --muted: #817060;
          --line: #E8DCCB;

          background: var(--cream);
          color: var(--brown);
          font-family: Arial, sans-serif;
          overflow: hidden;
          padding-bottom: 90px;
        }

        .elora-enrollment * {
          box-sizing: border-box;
        }

        /* HERO */

        .enrollment-hero {
          min-height: 390px;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 65px 6%;
          background:
            radial-gradient(circle at 15% 20%, rgba(255,255,255,.65), transparent 32%),
            linear-gradient(120deg, #F6EDE1, #EADBC7);
          overflow: hidden;
        }

        .enrollment-hero::before,
        .enrollment-hero::after {
          content: "";
          position: absolute;
          width: 260px;
          height: 260px;
          border: 1px solid rgba(184,148,98,.25);
          border-radius: 50%;
          pointer-events: none;
        }

        .enrollment-hero::before {
          left: -120px;
          top: -100px;
        }

        .enrollment-hero::after {
          right: -120px;
          bottom: -120px;
        }

        .enrollment-hero-content {
          position: relative;
          z-index: 2;
          max-width: 720px;
          animation: enrollmentFade .8s ease both;
        }

        .enrollment-eyebrow {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 13px;
          color: var(--gold-dark);
          letter-spacing: 4px;
          font-size: 10px;
          font-weight: 700;
        }

        .enrollment-eyebrow span {
          width: 27px;
          height: 1px;
          background: var(--gold);
        }

        .enrollment-hero h1 {
          font-family: Georgia, serif;
          font-weight: 400;
          font-size: clamp(42px, 6vw, 68px);
          line-height: 1.15;
          margin: 23px 0 15px;
        }

        .enrollment-hero h1 i {
          color: var(--gold);
          font-weight: 400;
        }

        .enrollment-hero-content > p {
          max-width: 540px;
          margin: auto;
          color: var(--muted);
          font-size: 14px;
          line-height: 1.9;
        }

        .enrollment-hero-bottom {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 24px;
          margin-top: 34px;
        }

        .enrollment-hero-bottom span {
          font-size: 9px;
          letter-spacing: 1.6px;
          color: var(--brown);
          font-weight: 700;
        }

        .enrollment-hero-decoration {
          position: absolute;
          right: 5%;
          top: 50%;
          transform: translateY(-50%);
          opacity: .15;
          display: flex;
          flex-direction: column;
          align-items: center;
          pointer-events: none;
        }

        .enrollment-hero-decoration span {
          font-family: Georgia, serif;
          font-size: 70px;
          letter-spacing: 7px;
        }

        .enrollment-hero-decoration div {
          width: 100%;
          height: 1px;
          background: var(--brown);
        }

        .enrollment-hero-decoration small {
          font-size: 8px;
          letter-spacing: 3px;
          margin-top: 8px;
        }

        /* MAIN */

        .enrollment-main {
          max-width: 1180px;
          width: 90%;
          margin: 75px auto 0;
        }

        .enrollment-course-section,
        .enrollment-trainer-section {
          margin-bottom: 85px;
        }

        .enrollment-section-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 20px;
          margin-bottom: 30px;
        }

        .enrollment-kicker {
          color: var(--gold-dark);
          font-size: 10px;
          letter-spacing: 2.7px;
          font-weight: 700;
        }

        .enrollment-section-heading h2 {
          font-family: Georgia, serif;
          font-weight: 400;
          font-size: clamp(31px, 4vw, 43px);
          margin: 10px 0;
        }

        .enrollment-section-heading h2 i {
          color: var(--gold);
          font-weight: 400;
        }

        .enrollment-section-heading p {
          color: var(--muted);
          font-size: 13px;
          line-height: 1.8;
          margin: 0;
        }

        .enrollment-step {
          color: var(--gold-dark);
          font-size: 11px;
          letter-spacing: 2px;
          font-weight: 700;
          white-space: nowrap;
          padding-bottom: 10px;
        }

        /* COURSE */

        .enrollment-course-card {
          display: grid;
          grid-template-columns: .95fr 1.05fr;
          background: var(--ivory);
          border: 1px solid #E9DECF;
          box-shadow: 0 15px 40px rgba(87,68,56,.055);
          padding: 17px;
          gap: 35px;
          align-items: center;
          animation: enrollmentFade .8s ease both;
        }

        .enrollment-course-image {
          height: 385px;
          position: relative;
          overflow: hidden;
        }

        .enrollment-course-image img {
          width: 100%;
          height: 100%;
          display: block;
          object-fit: cover;
          transition: transform .8s ease;
        }

        .enrollment-course-card:hover .enrollment-course-image img {
          transform: scale(1.045);
        }

        .course-image-label {
          position: absolute;
          left: 18px;
          bottom: 18px;
          background: var(--ivory);
          color: var(--brown);
          padding: 11px 15px;
          font-size: 9px;
          letter-spacing: 2px;
          font-weight: 700;
        }

        .enrollment-course-details {
          padding: 25px 35px 25px 0;
        }

        .course-category {
          color: var(--gold-dark);
          letter-spacing: 2.5px;
          font-size: 10px;
          font-weight: 700;
        }

        .enrollment-course-details h3 {
          font-family: Georgia, serif;
          font-size: clamp(29px, 4vw, 39px);
          font-weight: 400;
          line-height: 1.2;
          margin: 16px 0;
        }

        .course-description {
          color: var(--muted);
          font-size: 13px;
          line-height: 2;
          max-width: 490px;
        }

        .course-detail-divider,
        .form-summary-line {
          height: 1px;
          background: var(--line);
          margin: 23px 0;
        }

        .course-detail-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 25px 15px;
        }

        .course-detail-item > span {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--muted);
          font-size: 9px;
          letter-spacing: 1.3px;
          font-weight: 700;
        }

        .course-detail-item > span svg {
          color: var(--gold);
        }

        .course-detail-item h4 {
          font-family: Georgia, serif;
          font-size: 20px;
          font-weight: 400;
          margin: 9px 0 0;
        }

        .course-selected-note {
          display: flex;
          gap: 9px;
          align-items: center;
          margin-top: 28px;
          color: #71806A;
          font-size: 11px;
        }

        /* TRAINER */

        .trainer-profile-card {
          background: var(--ivory);
          border: 1px solid var(--line);
          box-shadow: 0 15px 40px rgba(87,68,56,.05);
        }

        .trainer-main {
          display: grid;
          grid-template-columns: .8fr 1.2fr;
          gap: 45px;
          padding: 24px;
          align-items: center;
        }

        .trainer-image-wrap {
          height: 380px;
          position: relative;
          overflow: hidden;
          background: var(--champagne);
        }

        .trainer-image-wrap img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .trainer-image-tag {
          position: absolute;
          left: 15px;
          bottom: 15px;
          padding: 10px 14px;
          background: var(--ivory);
          font-size: 9px;
          letter-spacing: 2px;
          font-weight: 700;
        }

        .trainer-intro {
          padding: 20px 35px 20px 0;
        }

        .trainer-label {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--gold-dark);
          font-size: 10px;
          letter-spacing: 2px;
          font-weight: 700;
        }

        .trainer-label svg {
          color: var(--gold);
        }

        .trainer-intro h3 {
          font-family: Georgia, serif;
          font-size: clamp(32px, 4vw, 43px);
          font-weight: 400;
          margin: 19px 0 7px;
        }

        .trainer-specialization {
          color: var(--gold-dark);
          font-size: 12px;
          letter-spacing: 1px;
          font-weight: 600;
        }

        .trainer-bio {
          color: var(--muted);
          font-size: 13px;
          line-height: 2;
          margin: 22px 0;
        }

        .trainer-quick-info {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
          margin: 25px 0;
        }

        .trainer-quick-info > div {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 13px;
          background: #F5EEE5;
          min-width: 0;
        }

        .trainer-quick-info svg {
          color: var(--gold-dark);
          flex-shrink: 0;
        }

        .trainer-quick-info span {
          display: flex;
          flex-direction: column;
          gap: 5px;
          color: var(--muted);
          font-size: 10px;
          min-width: 0;
          overflow-wrap: anywhere;
        }

        .trainer-quick-info strong {
          color: var(--brown);
          font-size: 12px;
        }

        .trainer-expand-btn,
        .trainer-select-btn {
          min-height: 46px;
          padding: 0 17px;
          display: inline-flex;
          justify-content: center;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          font-size: 11px;
          font-weight: 600;
          transition: .3s;
        }

        .trainer-expand-btn {
          background: transparent;
          border: 1px solid var(--gold);
          color: var(--brown);
          margin-right: 10px;
        }

        .trainer-expand-btn:hover {
          background: #F4E9D8;
        }

        .trainer-select-btn {
          background: var(--brown);
          color: white;
          border: 1px solid var(--brown);
        }

        .trainer-select-btn:hover {
          background: var(--gold-dark);
          border-color: var(--gold-dark);
        }

        .trainer-select-btn.selected {
          background: #71806A;
          border-color: #71806A;
        }

        .rotate-icon {
          transform: rotate(180deg);
        }

        .trainer-expand-btn svg {
          transition: .3s;
        }

        /* EXPANDED PROFILE */

        .trainer-expanded {
          display: grid;
          grid-template-rows: 0fr;
          transition: grid-template-rows .5s ease;
          border-top: 1px solid transparent;
        }

        .trainer-expanded-open {
          grid-template-rows: 1fr;
          border-color: var(--line);
        }

        .trainer-expanded-inner {
          overflow: hidden;
          min-height: 0;
          padding: 0 35px;
          transition: padding .4s ease;
        }

        .trainer-expanded-open .trainer-expanded-inner {
          padding: 35px;
        }

        .trainer-expanded-heading span {
          color: var(--gold-dark);
          font-size: 9px;
          letter-spacing: 2px;
          font-weight: 700;
        }

        .trainer-expanded-heading h4 {
          font-family: Georgia, serif;
          font-weight: 400;
          font-size: 28px;
          margin: 10px 0 25px;
        }

        .trainer-info-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 13px;
        }

        .trainer-info-box {
          padding: 18px;
          background: #F5EEE5;
        }

        .trainer-info-box span {
          display: flex;
          gap: 9px;
          align-items: center;
          color: var(--gold-dark);
          font-size: 9px;
          letter-spacing: 1.5px;
          font-weight: 700;
        }

        .trainer-info-box p {
          font-size: 13px;
          color: var(--brown);
          margin: 12px 0 0;
          line-height: 1.7;
        }

        .trainer-extra-section {
          margin-top: 30px;
        }

        .trainer-extra-section h5 {
          font-family: Georgia, serif;
          font-size: 21px;
          font-weight: 400;
          margin: 0 0 17px;
        }

        .trainer-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }

        .trainer-tags span {
          padding: 10px 15px;
          background: #F3E9DB;
          color: var(--brown);
          font-size: 11px;
          border: 1px solid var(--line);
        }

        .trainer-certifications {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 13px;
        }

        .trainer-certificate {
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 15px;
          background: #F5EEE5;
          min-width: 0;
        }

        .certificate-icon {
          width: 38px;
          height: 38px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          background: #EADBC7;
          color: var(--gold-dark);
        }

        .trainer-certificate strong {
          font-size: 12px;
          font-weight: 600;
        }

        .trainer-certificate p {
          color: var(--muted);
          font-size: 10px;
          line-height: 1.6;
          margin: 6px 0 0;
        }

        .trainer-portfolio {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
        }

        .trainer-portfolio div {
          height: 150px;
          overflow: hidden;
        }

        .trainer-portfolio img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform .5s ease;
        }

        .trainer-portfolio div:hover img {
          transform: scale(1.08);
        }

        .trainer-extra-note {
          margin-top: 25px;
          color: var(--muted);
          font-size: 12px;
        }

        .trainer-unavailable,
        .trainer-empty {
          padding: 55px 25px;
          background: var(--ivory);
          border: 1px solid var(--line);
          text-align: center;
        }

        .trainer-unavailable-icon {
          width: 55px;
          height: 55px;
          margin: 0 auto 15px;
          display: grid;
          place-items: center;
          background: #F0E5D7;
          color: var(--gold-dark);
          border-radius: 50%;
        }

        .trainer-unavailable h3 {
          font-family: Georgia, serif;
          font-size: 25px;
          font-weight: 400;
        }

        .trainer-unavailable p,
        .trainer-unavailable > span,
        .trainer-empty p {
          color: var(--muted);
          font-size: 12px;
          line-height: 1.8;
        }

        /* FORM */

        .enrollment-form-layout {
          display: grid;
          grid-template-columns: .72fr 1.28fr;
          background: var(--ivory);
          border: 1px solid var(--line);
          box-shadow: 0 15px 45px rgba(87,68,56,.055);
        }

        .enrollment-form-sidebar {
          position: relative;
          padding: 38px 30px;
          background: #EDE1D1;
          display: flex;
          flex-direction: column;
          min-height: 600px;
        }

        .form-sidebar-top {
          display: flex;
          align-items: center;
          gap: 10px;
          color: var(--gold-dark);
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 2px;
        }

        .form-sidebar-top svg {
          color: var(--gold);
        }

        .enrollment-form-sidebar > h3 {
          font-family: Georgia, serif;
          font-size: 34px;
          line-height: 1.3;
          font-weight: 400;
          margin: 45px 0 15px;
        }

        .enrollment-form-sidebar > p {
          font-size: 12px;
          color: var(--muted);
          line-height: 1.9;
        }

        .form-summary {
          margin-top: 35px;
        }

        .form-summary > span {
          color: var(--gold-dark);
          font-size: 9px;
          letter-spacing: 1.7px;
          font-weight: 700;
        }

        .form-summary h4 {
          font-family: Georgia, serif;
          font-size: 19px;
          font-weight: 400;
          line-height: 1.5;
          margin: 8px 0;
          overflow-wrap: anywhere;
        }

        .form-summary-line {
          margin: 17px 0;
          background: rgba(87,68,56,.18);
        }

        .form-sidebar-bottom {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-top: auto;
          padding-top: 35px;
        }

        .form-sidebar-bottom span {
          font-family: Georgia, serif;
          font-size: 16px;
          letter-spacing: 2px;
        }

        .form-sidebar-bottom small {
          font-size: 8px;
          letter-spacing: 1px;
          color: var(--muted);
        }

        .enrollment-form {
          padding: 42px;
        }

        .form-heading > span {
          color: var(--gold-dark);
          font-size: 9px;
          letter-spacing: 2px;
          font-weight: 700;
        }

        .form-heading h3 {
          font-family: Georgia, serif;
          font-size: 29px;
          font-weight: 400;
          margin: 12px 0 7px;
        }

        .form-heading p {
          color: var(--muted);
          font-size: 11px;
          margin-bottom: 28px;
        }

        .enrollment-input-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 22px 17px;
        }

        .enrollment-field {
          display: flex;
          flex-direction: column;
          gap: 9px;
          min-width: 0;
        }

        .enrollment-field label {
          font-size: 11px;
          color: var(--brown);
          font-weight: 600;
        }

        .enrollment-field input,
        .enrollment-field select,
        .enrollment-field textarea {
          width: 100%;
          min-width: 0;
          padding: 14px;
          border: 1px solid #E6D9C8;
          border-radius: 0;
          background: #FFFCF8;
          color: var(--brown);
          font-family: Arial, sans-serif;
          font-size: 12px;
          outline: none;
          transition: border .25s, box-shadow .25s;
        }

        .enrollment-field input:focus,
        .enrollment-field select:focus,
        .enrollment-field textarea:focus {
          border-color: var(--gold);
          box-shadow: 0 0 0 3px rgba(184,148,98,.09);
        }

        .enrollment-field input::placeholder,
        .enrollment-field textarea::placeholder {
          color: #A99B8B;
        }

        .enrollment-field textarea {
          resize: vertical;
        }

        .full-width {
          grid-column: 1 / -1;
        }

        .enrollment-form-footer {
          margin-top: 28px;
        }

        .enrollment-form-footer > p {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--muted);
          font-size: 10px;
          margin-bottom: 18px;
        }

        .enrollment-form-footer > p svg {
          color: #71806A;
        }

        .enrollment-submit {
          width: 100%;
          min-height: 52px;
          border: none;
          background: var(--brown);
          color: white;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          font-size: 12px;
          font-weight: 600;
          transition: .3s;
        }

        .enrollment-submit:hover:not(:disabled) {
          background: var(--gold-dark);
        }

        .enrollment-submit:disabled {
          cursor: not-allowed;
          opacity: .5;
        }

        .select-trainer-hint {
          display: block;
          color: var(--muted);
          font-size: 10px;
          text-align: center;
          margin-top: 10px;
        }

        .enrollment-back {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-top: 25px;
          color: var(--muted);
          text-decoration: none;
          font-size: 11px;
          transition: .3s;
        }

        .enrollment-back:hover {
          color: var(--gold-dark);
        }

        /* LOADING */

        .elora-enrollment-message {
          min-height: 65vh;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          text-align: center;
          padding: 30px;
          background: var(--cream);
          color: var(--brown);
        }

        .elora-enrollment-message h2 {
          font-family: Georgia, serif;
          font-size: 30px;
          font-weight: 400;
          margin: 20px 0 10px;
        }

        .elora-enrollment-message p {
          color: var(--muted);
          font-size: 13px;
        }

        .elora-enrollment-message a {
          margin-top: 20px;
          color: var(--gold-dark);
          text-decoration: none;
          font-size: 12px;
        }

        .enrollment-loader {
          width: 35px;
          height: 35px;
          border: 2px solid #E8DCCB;
          border-top-color: var(--gold);
          border-radius: 50%;
          animation: enrollmentSpin .8s linear infinite;
        }

        @keyframes enrollmentSpin {
          to { transform: rotate(360deg); }
        }

        @keyframes enrollmentFade {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* RESPONSIVE */

        @media(max-width: 900px) {
          .enrollment-hero-decoration {
            display: none;
          }

          .enrollment-main {
            width: 92%;
          }

          .enrollment-course-card {
            gap: 22px;
          }

          .enrollment-course-details {
            padding-right: 12px;
          }

          .trainer-main {
            gap: 25px;
          }

          .trainer-intro {
            padding-right: 10px;
          }

          .enrollment-form {
            padding: 30px;
          }
        }

        @media(max-width: 700px) {
          .enrollment-hero {
            min-height: 340px;
            padding: 55px 7%;
          }

          .enrollment-hero-bottom {
            gap: 12px;
          }

          .enrollment-hero-bottom span {
            font-size: 8px;
          }

          .enrollment-main {
            margin-top: 50px;
          }

          .enrollment-course-card,
          .trainer-main,
          .enrollment-form-layout {
            grid-template-columns: 1fr;
          }

          .enrollment-course-image {
            height: 290px;
          }

          .enrollment-course-details {
            padding: 15px 15px 20px;
          }

          .trainer-image-wrap {
            height: 350px;
          }

          .trainer-intro {
            padding: 10px 15px 20px;
          }

          .enrollment-form-sidebar {
            min-height: auto;
          }

          .enrollment-form-sidebar > h3 {
            margin-top: 25px;
          }

          .form-sidebar-bottom {
            margin-top: 30px;
          }

          .enrollment-section-heading {
            align-items: flex-start;
          }
        }

        @media(max-width: 500px) {
          .enrollment-hero h1 {
            font-size: 40px;
          }

          .enrollment-eyebrow {
            font-size: 8px;
            letter-spacing: 2px;
          }

          .enrollment-section-heading h2 {
            font-size: 30px;
          }

          .enrollment-step {
            font-size: 9px;
          }

          .enrollment-course-image {
            height: 235px;
          }

          .trainer-main {
            padding: 14px;
          }

          .trainer-image-wrap {
            height: 290px;
          }

          .trainer-quick-info {
            grid-template-columns: 1fr;
          }

          .trainer-expand-btn,
          .trainer-select-btn {
            width: 100%;
            margin: 0 0 10px;
          }

          .trainer-expanded-open .trainer-expanded-inner {
            padding: 22px 15px;
          }

          .trainer-info-grid,
          .trainer-certifications {
            grid-template-columns: 1fr;
          }

          .trainer-portfolio {
            grid-template-columns: 1fr 1fr;
          }

          .trainer-portfolio div {
            height: 125px;
          }

          .enrollment-form {
            padding: 25px 17px;
          }

          .enrollment-input-grid {
            grid-template-columns: 1fr;
          }

          .full-width {
            grid-column: auto;
          }

          .enrollment-course-section,
          .enrollment-trainer-section {
            margin-bottom: 60px;
          }
        }

      `}</style>

    </div>
  );
}
