
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  CalendarDays,
  Clock,
  Award,
  ArrowRight,
  GraduationCap,
  Sparkles,
  Users,
  CheckCircle2,
  TrendingUp,
  Star,
  Wallet,
  UserRound,
  LoaderCircle,
  RefreshCw
} from "lucide-react";

import { AllCourse, GetAllInstructors, GetMyEnrollments } from "../../services/AdminService";
import { subscribeEnrollmentSync } from "../../utils/enrollmentSync";

export default function StudentDashboard() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [courses, setCourses] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [error, setError] = useState("");

  const studentName =
    localStorage.getItem("name") || "Student";

  useEffect(() => {
    fetchDashboard();
    return subscribeEnrollmentSync(() => fetchDashboard(true), 5000);
  }, []);

  const fetchDashboard = async (silent = false) => {
    try {
      if (!silent) {
        setError("");
        setLoading(true);
      }

      const [enrollRes, courseRes, trainerRes] = await Promise.allSettled([
        GetMyEnrollments(),
        AllCourse({}),
        GetAllInstructors()
      ]);

      const allCourses =
        courseRes.status === "fulfilled"
          ? courseRes.value?.data?.data || courseRes.value?.data?.courses || []
          : [];

      const allTrainers =
        trainerRes.status === "fulfilled"
          ? trainerRes.value?.data?.data || trainerRes.value?.data?.instructors || []
          : [];

      const enrollments =
        enrollRes.status === "fulfilled" && enrollRes.value?.data?.success
          ? enrollRes.value.data.data || []
          : [];

      const myCourses = enrollments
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
            fee: populatedCourse.fee ?? item.courseFee ?? 0,
            trainerId: item.trainerId || populatedCourse.trainerId
          };
        });

      setCourses(myCourses);
      setTrainers(allTrainers);
    } catch (err) {
      console.error("Student dashboard error:", err);
      if (!silent) setError("Unable to load dashboard information.");
    } finally {
      if (!silent) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchDashboard();
  };

  const stats = [
    {
      title: "My Courses",
      value: courses.length,
      subtitle: "Enrolled courses",
      icon: BookOpen,
      path: "/student/courses"
    },
    {
      title: "My Trainers",
      value: trainers.length,
      subtitle: "Available instructors",
      icon: Users,
      path: "/student/trainer"
    },
    {
      title: "Attendance",
      value: "—",
      subtitle: "Attendance records",
      icon: CalendarDays,
      path: "/student/attendance"
    },
    {
      title: "Certificates",
      value: "—",
      subtitle: "Certificates earned",
      icon: Award,
      path: "/student/certificates"
    }
  ];

  if (loading) {
    return (
      <div className="student-dashboard-loading">
        <LoaderCircle size={32} />
        <p>Preparing your learning space...</p>

        <style>{`
          .student-dashboard-loading {
            min-height: 350px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 12px;
            color: #A78050;
          }

          .student-dashboard-loading svg {
            animation: studentSpin 1s linear infinite;
          }

          @keyframes studentSpin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="student-dashboard">

      {/* PAGE TOP */}
      <div className="student-dashboard-top">
        <div>
          <span className="student-dashboard-eyebrow">
            <Sparkles size={14} />
            STUDENT OVERVIEW
          </span>

          <h1>Dashboard</h1>

          <p>
            Welcome back, {studentName}. Let's continue your beauty journey.
          </p>
        </div>

        <button
          className="student-refresh-btn"
          onClick={handleRefresh}
          disabled={refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? "refresh-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* WELCOME HERO */}
      <section className="student-welcome-hero">
        <div className="student-welcome-content">
          <span className="student-welcome-label">
            <GraduationCap size={16} />
            WELCOME TO ELORA BEAUTY ACADEMY
          </span>

          <h2>
            Learn. Grow. <span>Shine.</span>
          </h2>

          <p>
            Every skill you learn brings you closer to your dreams.
            Explore your courses, connect with trainers and make
            every learning moment count.
          </p>

          <button
            onClick={() => navigate("/student/courses")}
            className="student-welcome-btn"
          >
            Explore My Courses
            <ArrowRight size={17} />
          </button>
        </div>

        <div className="student-welcome-art">
          <div className="student-welcome-circle">
            <div className="student-welcome-inner">
              <GraduationCap size={62} strokeWidth={1.2} />
              <span>ELORA</span>
              <small>BEAUTY ACADEMY</small>
            </div>
          </div>

          <span className="welcome-star star-a">✦</span>
          <span className="welcome-star star-b">✧</span>
          <span className="welcome-star star-c">✦</span>
        </div>
      </section>

      {/* ERROR */}
      {error && (
        <div className="student-dashboard-error">
          {error}
          <button onClick={handleRefresh}>Try Again</button>
        </div>
      )}

      {/* STATS */}
      <section className="student-dashboard-stats">
        {stats.map((item, index) => {
          const Icon = item.icon;

          return (
            <div
              className="student-stat-card"
              key={item.title}
              onClick={() => navigate(item.path)}
            >
              <div className={`student-stat-icon stat-icon-${index}`}>
                <Icon size={22} />
              </div>

              <div className="student-stat-info">
                <span>{item.title}</span>
                <h3>{item.value}</h3>
                <p>{item.subtitle}</p>
              </div>

              <ArrowRight className="student-stat-arrow" size={17} />
            </div>
          );
        })}
      </section>

      {/* MAIN CONTENT */}
      <div className="student-dashboard-main">

        {/* COURSES */}
        <section className="student-dashboard-panel student-courses-panel">
          <div className="student-panel-heading">
            <div>
              <span>YOUR LEARNING</span>
              <h2>My Courses</h2>
            </div>

            <button
              onClick={() => navigate("/student/courses")}
              className="student-view-all"
            >
              View All <ArrowRight size={15} />
            </button>
          </div>

          {courses.length === 0 ? (
            <div className="student-dashboard-empty">
              <div className="student-empty-icon">
                <BookOpen size={30} />
              </div>

              <h3>Your learning journey starts here</h3>

              <p>
                Your enrolled courses will appear here once your
                student enrollment is connected.
              </p>

              <button
                onClick={() => navigate("/student/courses")}
              >
                Explore Courses <ArrowRight size={15} />
              </button>
            </div>
          ) : (
            <div className="student-course-list">
              {courses.slice(0, 3).map((course) => (
                <div className="student-course-item" key={course._id}>
                  <div className="student-course-image">
                    {course.image ? (
                      <img src={course.image} alt={course.courseName} />
                    ) : (
                      <GraduationCap size={28} />
                    )}
                  </div>

                  <div className="student-course-info">
                    <h3>{course.courseName}</h3>
                    <p>{course.duration || "Duration not specified"}</p>
                    <span>{course.category || "Beauty Course"}</span>
                  </div>

                  <button
                    onClick={() => navigate("/student/courses")}
                    aria-label={`View ${course.courseName}`}
                  >
                    <ArrowRight size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* QUICK ACCESS */}
        <section className="student-dashboard-panel student-quick-panel">
          <div className="student-panel-heading">
            <div>
              <span>QUICK ACCESS</span>
              <h2>Explore Your Space</h2>
            </div>
          </div>

          <div className="student-quick-links">

            <button onClick={() => navigate("/student/profile")}>
              <div className="quick-link-icon">
                <UserRound size={20} />
              </div>
              <div>
                <h4>My Profile</h4>
                <p>Personal information</p>
              </div>
              <ArrowRight size={16} />
            </button>

            <button onClick={() => navigate("/student/trainer")}>
              <div className="quick-link-icon">
                <Users size={20} />
              </div>
              <div>
                <h4>My Trainer</h4>
                <p>Meet your instructors</p>
              </div>
              <ArrowRight size={16} />
            </button>

            <button onClick={() => navigate("/student/attendance")}>
              <div className="quick-link-icon">
                <CalendarDays size={20} />
              </div>
              <div>
                <h4>Attendance</h4>
                <p>Classes and schedule</p>
              </div>
              <ArrowRight size={16} />
            </button>

            <button onClick={() => navigate("/student/payments")}>
              <div className="quick-link-icon">
                <Wallet size={20} />
              </div>
              <div>
                <h4>Fees & Payments</h4>
                <p>Manage course fees</p>
              </div>
              <ArrowRight size={16} />
            </button>

            <button onClick={() => navigate("/student/certificates")}>
              <div className="quick-link-icon">
                <Award size={20} />
              </div>
              <div>
                <h4>Certificates</h4>
                <p>Your achievements</p>
              </div>
              <ArrowRight size={16} />
            </button>

          </div>
        </section>
      </div>

      {/* TRAINERS */}
      <section className="student-dashboard-panel student-trainer-panel">
        <div className="student-panel-heading">
          <div>
            <span>LEARN FROM THE BEST</span>
            <h2>Our Beauty Trainers</h2>
          </div>

          <button
            className="student-view-all"
            onClick={() => navigate("/student/trainer")}
          >
            View Trainers <ArrowRight size={15} />
          </button>
        </div>

        {trainers.length === 0 ? (
          <div className="student-trainer-empty">
            <Users size={28} />
            <p>No trainer information available right now.</p>
          </div>
        ) : (
          <div className="student-trainer-grid">
            {trainers.slice(0, 3).map((trainer) => (
              <div className="student-trainer-card" key={trainer._id}>
                <div className="student-trainer-avatar">
                  {trainer.profileImage ? (
                    <img
                      src={trainer.profileImage}
                      alt={trainer.name}
                    />
                  ) : (
                    <UserRound size={30} />
                  )}
                </div>

                <h3>{trainer.name || "Beauty Trainer"}</h3>

                <p>
                  {trainer.specialization || "Beauty Professional"}
                </p>

                {trainer.experience !== undefined && (
                  <span>
                    <Star size={13} />
                    {trainer.experience} Years Experience
                  </span>
                )}

                <button
                  onClick={() => navigate("/student/trainer")}
                >
                  View Profile <ArrowRight size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* LEARNING MESSAGE */}
      <section className="student-motivation-banner">
        <div className="motivation-icon">
          <TrendingUp size={25} />
        </div>

        <div>
          <h3>Small steps create beautiful achievements.</h3>
          <p>
            Stay consistent, practise your skills and keep growing every day.
          </p>
        </div>

        <CheckCircle2 size={25} className="motivation-check" />
      </section>

      <style>{`
        .student-dashboard {
          width: 100%;
          color: #574438;
          font-family: Georgia, serif;
        }

        .student-dashboard-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 22px;
        }

        .student-dashboard-eyebrow {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #A78050;
          font: 10px Arial, sans-serif;
          letter-spacing: 2px;
        }

        .student-dashboard-top h1 {
          font-size: 31px;
          font-weight: 500;
          margin: 8px 0 6px;
        }

        .student-dashboard-top p {
          color: #928171;
          font: 12px Arial, sans-serif;
          margin: 0;
        }

        .student-refresh-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          border: 1px solid #DCCBB7;
          border-radius: 8px;
          color: #806545;
          background: #FFFDFA;
          cursor: pointer;
          font: 11px Arial, sans-serif;
        }

        .student-refresh-btn:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .refresh-spin {
          animation: studentSpin 1s linear infinite;
        }

        @keyframes studentSpin {
          to { transform: rotate(360deg); }
        }

        .student-welcome-hero {
          min-height: 245px;
          border-radius: 16px;
          padding: 32px 38px;
          background: linear-gradient(115deg, #EFE2D2, #FAF5ED);
          display: flex;
          align-items: center;
          justify-content: space-between;
          overflow: hidden;
          position: relative;
          margin-bottom: 22px;
        }

        .student-welcome-content {
          max-width: 570px;
          position: relative;
          z-index: 2;
        }

        .student-welcome-label {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #98764D;
          font: 10px Arial, sans-serif;
          letter-spacing: 1.5px;
        }

        .student-welcome-content h2 {
          font-size: clamp(30px, 4vw, 43px);
          font-weight: 500;
          margin: 15px 0 10px;
        }

        .student-welcome-content h2 span {
          color: #A78050;
          font-style: italic;
        }

        .student-welcome-content > p {
          max-width: 460px;
          color: #887767;
          font: 12px/1.8 Arial, sans-serif;
          margin: 0;
        }

        .student-welcome-btn {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          margin-top: 19px;
          padding: 12px 17px;
          border: 0;
          border-radius: 7px;
          background: #806545;
          color: white;
          cursor: pointer;
          font: 11px Arial, sans-serif;
          transition: .25s;
        }

        .student-welcome-btn:hover {
          background: #574438;
          transform: translateY(-2px);
        }

        .student-welcome-art {
          width: 220px;
          height: 220px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          position: relative;
        }

        .student-welcome-circle {
          width: 180px;
          height: 180px;
          border: 1px solid #C9AB82;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background: rgba(255,255,255,.22);
        }

        .student-welcome-inner {
          width: 148px;
          height: 148px;
          border: 1px solid #C9AB82;
          border-radius: 50%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 6px;
          color: #A78050;
        }

        .student-welcome-inner span {
          font-size: 17px;
          letter-spacing: 3px;
        }

        .student-welcome-inner small {
          font: 8px Arial, sans-serif;
          letter-spacing: 2px;
        }

        .welcome-star {
          position: absolute;
          color: #B89462;
          font-size: 24px;
        }

        .star-a { top: 7px; right: 30px; }
        .star-b { bottom: 25px; right: 3px; }
        .star-c { left: 0; top: 75px; }

        .student-dashboard-error {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 13px 16px;
          border-radius: 8px;
          background: #F8EDE5;
          color: #93624C;
          font: 12px Arial, sans-serif;
          margin-bottom: 18px;
        }

        .student-dashboard-error button {
          border: 0;
          background: transparent;
          color: #806545;
          text-decoration: underline;
          cursor: pointer;
        }

        .student-dashboard-stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 14px;
          margin-bottom: 23px;
        }

        .student-stat-card {
          min-width: 0;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 18px 14px;
          border-radius: 12px;
          border: 1px solid #EDE3D7;
          background: #FFFDFA;
          cursor: pointer;
          transition: .25s;
        }

        .student-stat-card:hover {
          border-color: #C9AB82;
          transform: translateY(-3px);
          box-shadow: 0 8px 20px rgba(87,68,56,.06);
        }

        .student-stat-icon {
          width: 43px;
          height: 43px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 11px;
          color: #A78050;
          background: #F2E8DA;
        }

        .stat-icon-1 { background: #EFE7DD; }
        .stat-icon-2 { background: #F4EBDD; }
        .stat-icon-3 { background: #EFE6DC; }

        .student-stat-info {
          min-width: 0;
          flex: 1;
        }

        .student-stat-info span {
          color: #928171;
          font: 10px Arial, sans-serif;
        }

        .student-stat-info h3 {
          font-size: 22px;
          font-weight: 500;
          margin: 4px 0;
        }

        .student-stat-info p {
          color: #A49586;
          font: 9px Arial, sans-serif;
          margin: 0;
        }

        .student-stat-arrow {
          color: #B9A58F;
          flex-shrink: 0;
        }

        .student-dashboard-main {
          display: grid;
          grid-template-columns: 1.25fr .9fr;
          gap: 18px;
          margin-bottom: 22px;
          align-items: stretch;
        }

        .student-dashboard-panel {
          padding: 23px;
          background: #FFFDFA;
          border: 1px solid #EDE3D7;
          border-radius: 14px;
          min-width: 0;
        }

        .student-panel-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
        }

        .student-panel-heading span {
          color: #A78050;
          font: 9px Arial, sans-serif;
          letter-spacing: 1.7px;
        }

        .student-panel-heading h2 {
          font-size: 21px;
          font-weight: 500;
          margin: 7px 0 0;
        }

        .student-view-all {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #98764D;
          border: 0;
          background: transparent;
          font: 10px Arial, sans-serif;
          cursor: pointer;
          white-space: nowrap;
        }

        .student-dashboard-empty {
          min-height: 235px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 15px;
        }

        .student-empty-icon {
          width: 57px;
          height: 57px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: #F3EBDD;
          color: #A78050;
          margin-bottom: 14px;
        }

        .student-dashboard-empty h3 {
          font-size: 17px;
          font-weight: 500;
          margin: 0 0 8px;
        }

        .student-dashboard-empty p {
          max-width: 300px;
          color: #928171;
          font: 11px/1.7 Arial, sans-serif;
          margin: 0;
        }

        .student-dashboard-empty button {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          margin-top: 16px;
          border: 0;
          border-radius: 7px;
          background: #806545;
          color: white;
          font: 10px Arial, sans-serif;
          cursor: pointer;
        }

        .student-course-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .student-course-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px;
          border-radius: 9px;
          background: #FAF6F0;
          min-width: 0;
        }

        .student-course-image {
          width: 55px;
          height: 55px;
          border-radius: 8px;
          flex-shrink: 0;
          overflow: hidden;
          display: grid;
          place-items: center;
          background: #EADBC8;
          color: #A78050;
        }

        .student-course-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .student-course-info {
          flex: 1;
          min-width: 0;
        }

        .student-course-info h3 {
          font-size: 14px;
          font-weight: 500;
          margin: 0 0 5px;
          overflow-wrap: anywhere;
        }

        .student-course-info p {
          font: 10px Arial, sans-serif;
          color: #928171;
          margin: 0 0 5px;
        }

        .student-course-info span {
          font: 9px Arial, sans-serif;
          color: #A78050;
        }

        .student-course-item > button {
          width: 32px;
          height: 32px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border: 1px solid #E1D2BF;
          border-radius: 50%;
          color: #806545;
          background: transparent;
          cursor: pointer;
        }

        .student-quick-links {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .student-quick-links > button {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 10px;
          border: 1px solid transparent;
          border-radius: 9px;
          background: #FAF6F0;
          color: #574438;
          text-align: left;
          cursor: pointer;
          transition: .2s;
        }

        .student-quick-links > button:hover {
          border-color: #D8C5AD;
          background: #F5EBDD;
        }

        .quick-link-icon {
          width: 38px;
          height: 38px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 9px;
          background: #EFE3D4;
          color: #A78050;
        }

        .student-quick-links > button > div:nth-child(2) {
          flex: 1;
          min-width: 0;
        }

        .student-quick-links h4 {
          font-size: 12px;
          font-weight: 500;
          margin: 0 0 4px;
        }

        .student-quick-links p {
          font: 9px Arial, sans-serif;
          color: #928171;
          margin: 0;
        }

        .student-quick-links > button > svg {
          color: #B9A58F;
        }

        .student-trainer-panel {
          margin-bottom: 22px;
        }

        .student-trainer-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 14px;
        }

        .student-trainer-card {
          padding: 20px 14px;
          background: #FAF6F0;
          border: 1px solid #EFE5D9;
          border-radius: 11px;
          text-align: center;
        }

        .student-trainer-avatar {
          width: 68px;
          height: 68px;
          margin: 0 auto 12px;
          border-radius: 50%;
          overflow: hidden;
          display: grid;
          place-items: center;
          background: #EADBC8;
          color: #A78050;
        }

        .student-trainer-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .student-trainer-card h3 {
          font-size: 15px;
          font-weight: 500;
          margin: 0 0 5px;
        }

        .student-trainer-card > p {
          color: #928171;
          font: 10px Arial, sans-serif;
          margin: 0 0 10px;
        }

        .student-trainer-card > span {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          color: #A78050;
          font: 10px Arial, sans-serif;
        }

        .student-trainer-card > button {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          margin-top: 14px;
          padding: 9px 12px;
          border: 1px solid #D8C5AD;
          border-radius: 6px;
          color: #806545;
          background: transparent;
          font: 10px Arial, sans-serif;
          cursor: pointer;
        }

        .student-trainer-card > button:hover {
          background: #F0E4D5;
        }

        .student-trainer-empty {
          min-height: 110px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 8px;
          color: #A78050;
        }

        .student-trainer-empty p {
          color: #928171;
          font: 11px Arial, sans-serif;
        }

        .student-motivation-banner {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 19px 22px;
          border-radius: 12px;
          background: #F4EBDD;
          border: 1px solid #E8D9C6;
        }

        .motivation-icon {
          width: 45px;
          height: 45px;
          display: grid;
          place-items: center;
          border-radius: 11px;
          background: #EADBC8;
          color: #A78050;
          flex-shrink: 0;
        }

        .student-motivation-banner h3 {
          font-size: 15px;
          font-weight: 500;
          margin: 0 0 5px;
        }

        .student-motivation-banner p {
          color: #928171;
          font: 10px Arial, sans-serif;
          margin: 0;
        }

        .motivation-check {
          margin-left: auto;
          color: #A78050;
          flex-shrink: 0;
        }

        @media(max-width: 1100px) {
          .student-dashboard-stats {
            grid-template-columns: repeat(2, 1fr);
          }

          .student-dashboard-main {
            grid-template-columns: 1fr;
          }
        }

        @media(max-width: 700px) {
          .student-welcome-hero {
            padding: 25px;
          }

          .student-welcome-art {
            transform: scale(.75);
            margin-right: -30px;
          }

          .student-trainer-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media(max-width: 520px) {
          .student-dashboard-top {
            align-items: flex-start;
          }

          .student-dashboard-top h1 {
            font-size: 26px;
          }

          .student-refresh-btn {
            padding: 9px;
            font-size: 0;
          }

          .student-welcome-hero {
            padding: 24px 20px;
          }

          .student-welcome-art {
            display: none;
          }

          .student-welcome-content h2 {
            font-size: 32px;
          }

          .student-dashboard-stats {
            grid-template-columns: 1fr 1fr;
            gap: 9px;
          }

          .student-stat-card {
            padding: 13px 9px;
            gap: 8px;
          }

          .student-stat-icon {
            width: 35px;
            height: 35px;
          }

          .student-stat-info h3 {
            font-size: 19px;
          }

          .student-stat-info span {
            font-size: 9px;
          }

          .student-stat-info p {
            font-size: 8px;
          }

          .student-stat-arrow {
            display: none;
          }

          .student-dashboard-panel {
            padding: 17px;
          }

          .student-trainer-grid {
            grid-template-columns: 1fr;
          }

          .student-motivation-banner {
            padding: 15px;
          }

          .student-motivation-banner h3 {
            font-size: 13px;
          }
        }
      `}</style>
    </div>
  );
}
