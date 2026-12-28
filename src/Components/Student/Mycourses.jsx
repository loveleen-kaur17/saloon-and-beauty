
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  Search,
  Clock,
  GraduationCap,
  ArrowRight,
  Sparkles,
  Filter,
  IndianRupee,
  Users,
  X,
  CheckCircle2
} from "lucide-react";

import {
  AllCourse,
  GetAllInstructors,
  GetMyEnrollments
} from "../../services/AdminService";
import { subscribeEnrollmentSync } from "../../utils/enrollmentSync";

export default function MyCourses() {
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState(null);

  useEffect(() => {
    fetchCourses();
    return subscribeEnrollmentSync(() => fetchCourses(true), 5000);
  }, []);

  const fetchCourses = async (silent = false) => {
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

      setTrainers(allTrainers);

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
            enrollmentId: item._id,
            courseName: populatedCourse.courseName || item.courseName || "Course",
            fee: populatedCourse.fee ?? item.courseFee ?? 0,
            trainerId: item.trainerId || populatedCourse.trainerId,
            enrollmentStatus: item.status || "Enrolled"
          };
        });

      setCourses(enrolledCourses);
    } catch (error) {
      console.error("My courses error:", error);
      if (!silent) setCourses([]);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const categories = [
    "All",
    ...new Set(
      courses
        .map((course) => course.category)
        .filter(Boolean)
    )
  ];

  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      (course.courseName || "")
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || course.category === category;

    return matchesSearch && matchesCategory;
  });

  const getTrainer = (course) => {
    const trainerId =
      course.trainerId?._id || course.trainerId;

    if (course.trainerId && typeof course.trainerId === "object" && course.trainerId.name) {
      return course.trainerId;
    }

    return trainers.find(
      (trainer) => String(trainer._id) === String(trainerId)
    );
  };

  const formatFee = (fee) =>
    Number(fee || 0).toLocaleString("en-IN");

  return (
    <div className="elora-my-courses">

      {/* PAGE HERO */}

      <section className="my-courses-hero">

        <div className="my-courses-hero-content">

          <span className="my-courses-eyebrow">
            <Sparkles size={14} />
            YOUR LEARNING COLLECTION
          </span>

          <h1>
            My <span>Courses</span>
          </h1>

          <p>
            Explore your learning journey, discover your skills
            and take another step towards your beauty career.
          </p>

        </div>

        <div className="my-courses-hero-icon">
          <BookOpen size={65} strokeWidth={1} />
        </div>

      </section>


      {/* PAGE HEADING */}

      <div className="my-courses-heading">

        <div>
          <span>LEARNING SPACE</span>
          <h2>Your Enrolled Courses</h2>
          <p>All your course information in one place.</p>
        </div>

        <div className="my-course-count">
          <BookOpen size={18} />
          <strong>{courses.length}</strong>
          <span>Courses</span>
        </div>

      </div>


      {/* SEARCH AND FILTER */}

      <section className="my-courses-toolbar">

        <div className="my-course-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search your courses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {search && (
            <button onClick={() => setSearch("")}>
              <X size={16} />
            </button>
          )}
        </div>

        <div className="my-course-filter">
          <Filter size={17} />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item === "All" ? "All Categories" : item}
              </option>
            ))}
          </select>
        </div>

      </section>


      {/* COURSE LIST */}

      {loading ? (

        <div className="my-courses-message">
          <div className="my-courses-loader" />
          <p>Loading your courses...</p>
        </div>

      ) : filteredCourses.length > 0 ? (

        <section className="my-courses-grid">

          {filteredCourses.map((course) => {
            const trainer = getTrainer(course);

            return (
              <article className="my-course-card" key={course._id}>

                <div className="my-course-image">

                  {course.image ? (
                    <img
                      src={course.image}
                      alt={course.courseName}
                    />
                  ) : (
                    <div className="my-course-image-placeholder">
                      <GraduationCap size={45} />
                    </div>
                  )}

                  <span className="my-course-category">
                    {course.category || "BEAUTY COURSE"}
                  </span>

                </div>


                <div className="my-course-body">

                  <div className="my-course-title-row">
                    <h3>{course.courseName}</h3>

                    <div className="my-course-status">
                      <CheckCircle2 size={13} />
                      Enrolled
                    </div>
                  </div>

                  <p className="my-course-description">
                    {course.description ||
                      "Explore professional beauty skills and develop your expertise with Elora Beauty Academy."}
                  </p>


                  {/* COURSE INFO */}

                  <div className="my-course-info-grid">

                    <div>
                      <Clock size={16} />
                      <span>
                        <small>DURATION</small>
                        <strong>
                          {course.duration || "Not specified"}
                        </strong>
                      </span>
                    </div>

                    <div>
                      <IndianRupee size={16} />
                      <span>
                        <small>COURSE FEE</small>
                        <strong>₹{formatFee(course.fee)}</strong>
                      </span>
                    </div>

                  </div>


                  {/* TRAINER */}

                  <div className="my-course-trainer">

                    <div className="my-course-trainer-avatar">
                      {trainer?.profileImage ? (
                        <img
                          src={trainer.profileImage}
                          alt={trainer.name}
                        />
                      ) : (
                        <Users size={20} />
                      )}
                    </div>

                    <div>
                      <small>YOUR TRAINER</small>
                      <strong>
                        {trainer?.name || "Trainer not assigned"}
                      </strong>
                    </div>

                  </div>


                  {/* BUTTON */}

                  <button
                    className="my-course-details-btn"
                    onClick={() => setSelectedCourse(course)}
                  >
                    View Course Details
                    <ArrowRight size={16} />
                  </button>

                </div>

              </article>
            );
          })}

        </section>

      ) : (

        <div className="my-courses-empty">

          <div className="my-courses-empty-icon">
            <BookOpen size={38} />
          </div>

          <span>YOUR LEARNING JOURNEY</span>

          <h3>
            {courses.length === 0
              ? "No enrolled courses found"
              : "No matching courses"}
          </h3>

          <p>
            {courses.length === 0
              ? "Your enrolled courses will appear here when your enrollment information is available."
              : "Try another course name or category."}
          </p>

          <button
            onClick={() => {
              if (courses.length === 0) {
                navigate("/beauty");
              } else {
                setSearch("");
                setCategory("All");
              }
            }}
          >
            {courses.length === 0
              ? "Explore Academy Courses"
              : "Clear Filters"}
            <ArrowRight size={16} />
          </button>

        </div>

      )}


      {/* COURSE DETAIL MODAL */}

      {selectedCourse && (

        <div
          className="my-course-modal-overlay"
          onClick={() => setSelectedCourse(null)}
        >

          <div
            className="my-course-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <button
              className="my-course-modal-close"
              onClick={() => setSelectedCourse(null)}
            >
              <X size={20} />
            </button>

            <div className="my-course-modal-image">
              {selectedCourse.image ? (
                <img
                  src={selectedCourse.image}
                  alt={selectedCourse.courseName}
                />
              ) : (
                <GraduationCap size={45} />
              )}
            </div>

            <span className="my-course-modal-label">
              {selectedCourse.category || "BEAUTY COURSE"}
            </span>

            <h2>{selectedCourse.courseName}</h2>

            <p>
              {selectedCourse.description ||
                "Course description is not available."}
            </p>

            <div className="my-course-modal-details">

              <div>
                <Clock size={18} />
                <span>
                  <small>Duration</small>
                  <strong>
                    {selectedCourse.duration || "Not specified"}
                  </strong>
                </span>
              </div>

              <div>
                <IndianRupee size={18} />
                <span>
                  <small>Course Fee</small>
                  <strong>
                    ₹{formatFee(selectedCourse.fee)}
                  </strong>
                </span>
              </div>

              <div>
                <GraduationCap size={18} />
                <span>
                  <small>Certification</small>
                  <strong>
                    {selectedCourse.certification
                      ? "Available"
                      : "Not included"}
                  </strong>
                </span>
              </div>

            </div>

            <button
              className="my-course-modal-button"
              onClick={() => setSelectedCourse(null)}
            >
              Close Details
            </button>

          </div>

        </div>

      )}


      {/* COMBINED CSS */}

      <style>{`

        .elora-my-courses {
          --cream: #F8F3EB;
          --ivory: #FBF8F2;
          --gold: #B89462;
          --brown: #574438;
          --dark: #382A22;
          --muted: #978777;
          --border: #EAE0D3;

          width: 100%;
          color: var(--brown);
          font-family: "Georgia", serif;
        }

        /* HERO */

        .my-courses-hero {
          min-height: 225px;
          padding: 35px 42px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          overflow: hidden;
          background: #EDE1D1;
          border-radius: 11px;
        }

        .my-courses-hero-content {
          max-width: 570px;
        }

        .my-courses-eyebrow {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--gold);
          font-family: Arial, sans-serif;
          font-size: 9px;
          letter-spacing: 2px;
        }

        .my-courses-hero h1 {
          margin: 17px 0 10px;
          color: var(--dark);
          font-size: 43px;
          font-weight: 400;
        }

        .my-courses-hero h1 span {
          color: #A17C58;
          font-style: italic;
        }

        .my-courses-hero p {
          max-width: 450px;
          color: #806F60;
          font-family: Arial, sans-serif;
          font-size: 12px;
          line-height: 1.8;
        }

        .my-courses-hero-icon {
          width: 140px;
          height: 140px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border: 1px solid rgba(184,148,98,0.55);
          border-radius: 50%;
          color: var(--gold);
          background: rgba(255,255,255,0.22);
        }

        /* HEADING */

        .my-courses-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 15px;
          margin: 35px 0 21px;
        }

        .my-courses-heading > div:first-child > span {
          color: var(--gold);
          font-family: Arial, sans-serif;
          font-size: 9px;
          letter-spacing: 2px;
        }

        .my-courses-heading h2 {
          margin: 8px 0 5px;
          color: var(--dark);
          font-size: 27px;
          font-weight: 400;
        }

        .my-courses-heading p {
          margin: 0;
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 11px;
        }

        .my-course-count {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 11px 15px;
          color: var(--gold);
          background: white;
          border: 1px solid var(--border);
          border-radius: 7px;
          font-family: Arial, sans-serif;
          font-size: 11px;
        }

        .my-course-count strong {
          color: var(--dark);
          font-size: 15px;
        }

        .my-course-count span {
          color: var(--muted);
        }

        /* TOOLBAR */

        .my-courses-toolbar {
          display: flex;
          justify-content: space-between;
          gap: 13px;
          margin-bottom: 23px;
        }

        .my-course-search,
        .my-course-filter {
          height: 45px;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 0 14px;
          background: white;
          border: 1px solid var(--border);
          border-radius: 6px;
          color: var(--gold);
        }

        .my-course-search {
          flex: 1;
          max-width: 440px;
        }

        .my-course-search input {
          width: 100%;
          border: 0;
          outline: 0;
          background: transparent;
          color: var(--brown);
          font-family: Arial, sans-serif;
          font-size: 11px;
        }

        .my-course-search button {
          display: grid;
          place-items: center;
          padding: 3px;
          background: transparent;
          border: 0;
          color: var(--muted);
          cursor: pointer;
        }

        .my-course-filter select {
          max-width: 180px;
          border: 0;
          outline: 0;
          background: transparent;
          color: var(--brown);
          font-family: Arial, sans-serif;
          font-size: 11px;
          cursor: pointer;
        }

        /* COURSE GRID */

        .my-courses-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 22px;
        }

        .my-course-card {
          min-width: 0;
          overflow: hidden;
          background: white;
          border: 1px solid var(--border);
          border-radius: 9px;
          transition: 0.3s ease;
        }

        .my-course-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 12px 30px rgba(70,50,35,0.08);
          border-color: #D5C0A6;
        }

        .my-course-image {
          height: 190px;
          position: relative;
          overflow: hidden;
          background: #EDE1D1;
        }

        .my-course-image > img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.5s ease;
        }

        .my-course-card:hover .my-course-image > img {
          transform: scale(1.04);
        }

        .my-course-image-placeholder {
          width: 100%;
          height: 100%;
          display: grid;
          place-items: center;
          color: var(--gold);
        }

        .my-course-category {
          position: absolute;
          left: 15px;
          bottom: 14px;
          padding: 8px 12px;
          background: rgba(251,248,242,0.94);
          color: var(--brown);
          border-radius: 3px;
          font-family: Arial, sans-serif;
          font-size: 8px;
          letter-spacing: 1px;
        }

        .my-course-body {
          padding: 20px;
        }

        .my-course-title-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 9px;
        }

        .my-course-title-row h3 {
          margin: 0;
          color: var(--dark);
          font-size: 20px;
          line-height: 1.4;
          font-weight: 400;
        }

        .my-course-status {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 6px 8px;
          flex-shrink: 0;
          background: #F4EEE4;
          color: #8A704D;
          border-radius: 3px;
          font-family: Arial, sans-serif;
          font-size: 8px;
        }

        .my-course-description {
          min-height: 39px;
          margin: 11px 0 17px;
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 10px;
          line-height: 1.8;
        }

        .my-course-info-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          padding: 15px 0;
          border-top: 1px solid var(--border);
          border-bottom: 1px solid var(--border);
        }

        .my-course-info-grid > div {
          display: flex;
          align-items: center;
          gap: 9px;
          color: var(--gold);
        }

        .my-course-info-grid span {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .my-course-info-grid small {
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 8px;
          letter-spacing: 1px;
        }

        .my-course-info-grid strong {
          color: var(--brown);
          font-family: Arial, sans-serif;
          font-size: 11px;
          font-weight: 500;
        }

        /* TRAINER */

        .my-course-trainer {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 15px 0;
        }

        .my-course-trainer-avatar {
          width: 38px;
          height: 38px;
          display: grid;
          place-items: center;
          overflow: hidden;
          flex-shrink: 0;
          background: var(--cream);
          color: var(--gold);
          border-radius: 50%;
        }

        .my-course-trainer-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .my-course-trainer small,
        .my-course-trainer strong {
          display: block;
        }

        .my-course-trainer small {
          margin-bottom: 4px;
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 8px;
          letter-spacing: 1px;
        }

        .my-course-trainer strong {
          color: var(--dark);
          font-size: 12px;
          font-weight: 400;
        }

        /* BUTTON */

        .my-course-details-btn {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 13px 15px;
          color: white;
          background: var(--brown);
          border: 1px solid var(--brown);
          border-radius: 4px;
          font-family: Arial, sans-serif;
          font-size: 10px;
          cursor: pointer;
          transition: 0.25s;
        }

        .my-course-details-btn:hover {
          background: var(--dark);
        }

        /* EMPTY STATE */

        .my-courses-message,
        .my-courses-empty {
          min-height: 300px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 30px;
          background: white;
          border: 1px solid var(--border);
          border-radius: 9px;
          text-align: center;
        }

        .my-courses-loader {
          width: 33px;
          height: 33px;
          border: 3px solid var(--border);
          border-top-color: var(--gold);
          border-radius: 50%;
          animation: myCourseSpin 0.8s linear infinite;
        }

        @keyframes myCourseSpin {
          to { transform: rotate(360deg); }
        }

        .my-courses-message p {
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 11px;
        }

        .my-courses-empty-icon {
          width: 65px;
          height: 65px;
          display: grid;
          place-items: center;
          color: var(--gold);
          background: var(--cream);
          border-radius: 50%;
          margin-bottom: 17px;
        }

        .my-courses-empty > span {
          color: var(--gold);
          font-family: Arial, sans-serif;
          font-size: 9px;
          letter-spacing: 2px;
        }

        .my-courses-empty h3 {
          margin: 11px 0 7px;
          color: var(--dark);
          font-size: 22px;
          font-weight: 400;
        }

        .my-courses-empty p {
          max-width: 370px;
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 11px;
          line-height: 1.8;
        }

        .my-courses-empty button {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-top: 14px;
          padding: 12px 17px;
          background: var(--brown);
          color: white;
          border: 0;
          border-radius: 4px;
          font-family: Arial, sans-serif;
          font-size: 10px;
          cursor: pointer;
        }

        /* MODAL */

        .my-course-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 2000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: rgba(42,31,24,0.55);
          backdrop-filter: blur(4px);
        }

        .my-course-modal {
          width: 100%;
          max-width: 520px;
          max-height: 90vh;
          position: relative;
          overflow-y: auto;
          padding: 25px;
          background: var(--ivory);
          border-radius: 10px;
          animation: myCourseModal 0.25s ease;
        }

        @keyframes myCourseModal {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .my-course-modal-close {
          width: 34px;
          height: 34px;
          position: absolute;
          top: 12px;
          right: 12px;
          z-index: 2;
          display: grid;
          place-items: center;
          color: var(--brown);
          background: white;
          border: 0;
          border-radius: 50%;
          cursor: pointer;
        }

        .my-course-modal-image {
          height: 180px;
          display: grid;
          place-items: center;
          overflow: hidden;
          margin-bottom: 20px;
          background: var(--cream);
          color: var(--gold);
          border-radius: 6px;
        }

        .my-course-modal-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .my-course-modal-label {
          color: var(--gold);
          font-family: Arial, sans-serif;
          font-size: 9px;
          letter-spacing: 1.5px;
        }

        .my-course-modal h2 {
          margin: 10px 0;
          color: var(--dark);
          font-size: 27px;
          font-weight: 400;
        }

        .my-course-modal > p {
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 11px;
          line-height: 1.8;
        }

        .my-course-modal-details {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
          margin: 20px 0;
        }

        .my-course-modal-details > div {
          display: flex;
          flex-direction: column;
          gap: 9px;
          padding: 13px 10px;
          background: white;
          border: 1px solid var(--border);
          color: var(--gold);
          border-radius: 5px;
        }

        .my-course-modal-details span,
        .my-course-modal-details small,
        .my-course-modal-details strong {
          display: block;
        }

        .my-course-modal-details small {
          margin-bottom: 5px;
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 8px;
        }

        .my-course-modal-details strong {
          color: var(--brown);
          font-family: Arial, sans-serif;
          font-size: 10px;
          font-weight: 500;
        }

        .my-course-modal-button {
          width: 100%;
          padding: 13px;
          color: white;
          background: var(--brown);
          border: 0;
          border-radius: 4px;
          font-family: Arial, sans-serif;
          font-size: 11px;
          cursor: pointer;
        }

        /* RESPONSIVE */

        @media (max-width: 900px) {
          .my-courses-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 600px) {
          .my-courses-hero {
            min-height: 190px;
            padding: 25px 20px;
          }

          .my-courses-hero h1 {
            font-size: 33px;
          }

          .my-courses-hero-icon {
            width: 75px;
            height: 75px;
          }

          .my-courses-hero-icon svg {
            width: 38px;
          }

          .my-courses-heading {
            align-items: flex-start;
          }

          .my-courses-heading h2 {
            font-size: 23px;
          }

          .my-course-count {
            padding: 9px;
            gap: 5px;
          }

          .my-courses-toolbar {
            flex-direction: column;
          }

          .my-course-search {
            max-width: none;
          }

          .my-course-filter {
            justify-content: flex-start;
          }

          .my-course-filter select {
            flex: 1;
          }

          .my-course-image {
            height: 165px;
          }

          .my-course-body {
            padding: 15px;
          }

          .my-course-title-row h3 {
            font-size: 17px;
          }

          .my-course-modal {
            padding: 18px;
          }

          .my-course-modal-details {
            grid-template-columns: 1fr;
          }
        }

      `}</style>

    </div>
  );
}
