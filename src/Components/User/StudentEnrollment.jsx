import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Sparkles,
  Sun,
  Moon,
  X,
} from "lucide-react";

import { getmyprofile, login } from "../../services/AuthService";
import { GetAllInstructors, AllCourse } from "../../services/AdminService";

const steps = ["Trainer", "Course", "Details", "Schedule", "Review"];

const emptyForm = {
  studentName: "",
  email: "",
  phone: "",
  age: "",
  dateOfBirth: "",
  qualification: "",
  address: "",
  batch: "",
  preferredDate: "",
};

const getArray = (res, keys = []) => {
  const data = res?.data;
  if (Array.isArray(data)) return data;
  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
    if (Array.isArray(data?.data?.[key])) return data.data[key];
  }
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

const trainerName = (item) =>
  item?.name || item?.fullName || item?.username || "Beauty Expert";

const trainerImage = (item) =>
  item?.image ||
  item?.profileImage ||
  item?.profilePhoto ||
  item?.photo ||
  "";

const courseImage = (item) => item?.image || item?.courseImage || "";

export default function StudentEnrollment() {
  const navigate = useNavigate();
  const { id: routeCourseId } = useParams();

  const [step, setStep] = useState(1);
  const [instructors, setInstructors] = useState([]);
  const [courses, setCourses] = useState([]);

  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem("token"));

  const [student, setStudent] = useState(null);
  const [selectedTrainer, setSelectedTrainer] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);

  const [formData, setFormData] = useState(emptyForm);

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const [loginMode, setLoginMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const fillProfile = (profile) => {
    const user =
      profile?.data?.user ||
      profile?.user ||
      profile?.data ||
      profile;

    setStudent(user);

    setFormData((prev) => ({
      ...prev,
      studentName:
        user?.name ||
        user?.fullName ||
        user?.studentName ||
        localStorage.getItem("name") ||
        "",
      email:
        user?.email ||
        user?.emailAddress ||
        localStorage.getItem("email") ||
        "",
      phone:
        user?.phone ||
        user?.phoneNumber ||
        user?.mobile ||
        "",
      age: user?.age || "",
      dateOfBirth: user?.dateOfBirth
        ? String(user.dateOfBirth).slice(0, 10)
        : "",
      qualification: user?.qualification || user?.education || "",
      address: user?.address || "",
    }));
  };

  const fetchProfile = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setLoggedIn(false);
      setStudent(null);
      return false;
    }

    setProfileLoading(true);

    try {
      const res = await getmyprofile();

      if (res?.data?.status === false || res?.data?.success === false) {
        throw new Error("Profile could not be loaded");
      }

      fillProfile(res.data);
      setLoggedIn(true);
      return true;
    } catch (error) {
      console.log("Profile error:", error);
      setLoggedIn(false);
      setStudent(null);
      return false;
    } finally {
      setProfileLoading(false);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const [trainerRes, courseRes] = await Promise.all([
          GetAllInstructors(),
          AllCourse(),
        ]);

        const loadedTrainers = getArray(trainerRes, ["instructors", "users"]);
        const loadedCourses = getArray(courseRes, ["courses"]);

        setInstructors(loadedTrainers);
        setCourses(loadedCourses);

        if (routeCourseId) {
          const matchedCourse = loadedCourses.find(
            (c) => String(c._id) === String(routeCourseId)
          );
          if (matchedCourse) {
            setSelectedCourse(matchedCourse);
            const tId =
              matchedCourse.trainerId?._id ||
              matchedCourse.trainerId ||
              matchedCourse.instructorId?._id ||
              matchedCourse.instructorId;
            if (tId) {
              const matchedTrainer = loadedTrainers.find(
                (t) => String(t._id) === String(tId)
              );
              if (matchedTrainer) setSelectedTrainer(matchedTrainer);
            }
          }
        }
      } catch (error) {
        console.log(error);
        toast.error("Unable to load trainers and courses");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [routeCourseId]);

  useEffect(() => {
    if (localStorage.getItem("token")) {
      fetchProfile();
    }
  }, []);

  useEffect(() => {
    const handleAuth = () => {
      const token = localStorage.getItem("token");
      setLoggedIn(!!token);
      if (token) {
        fetchProfile();
      } else {
        setStudent(null);
        setFormData(emptyForm);
      }
    };

    window.addEventListener("authChanged", handleAuth);
    window.addEventListener("storage", handleAuth);

    return () => {
      window.removeEventListener("authChanged", handleAuth);
      window.removeEventListener("storage", handleAuth);
    };
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!loginData.email || !loginData.password) {
      return toast.error("Please enter email and password");
    }

    try {
      const result = await login(loginData);

      if (result?.status === false || result?.success === false) {
        return toast.error(result?.message || "Login failed");
      }

      const token = result?.token || result?.data?.token;
      if (!token) {
        return toast.error("Login token not received");
      }

      localStorage.setItem("token", token);
      localStorage.setItem(
        "email",
        result?.email || result?.data?.email || loginData.email
      );
      localStorage.setItem(
        "name",
        result?.name || result?.data?.name || ""
      );

      const userType = result?.userType ?? result?.data?.userType;
      if (userType !== undefined) {
        localStorage.setItem("userType", userType);
      }

      window.dispatchEvent(new Event("authChanged"));

      const success = await fetchProfile();
      if (success) {
        setLoginMode(false);
        toast.success("Login successful! Welcome to Elora.");
      } else {
        toast.error("Login successful, but profile could not be loaded.");
      }
    } catch (error) {
      console.log(error);
      toast.error(
        error?.response?.data?.message || "Invalid login details"
      );
    }
  };

  const availableCourses = courses.filter((course) => {
    if (!selectedTrainer) return true;
    const id =
      course.trainerId?._id ||
      course.trainerId ||
      course.instructorId?._id ||
      course.instructorId;
    if (!id) return true;
    return String(id) === String(selectedTrainer._id);
  });

  const updateField = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const nextStep = () => {
    if (step === 1 && !selectedTrainer) {
      return toast.error("Please select a trainer");
    }

    if (step === 2 && !selectedCourse) {
      return toast.error("Please select a course");
    }

    if (step === 3) {
      if (
        !formData.studentName.trim() ||
        !formData.email.trim() ||
        !formData.phone.trim() ||
        !formData.qualification.trim() ||
        !formData.address.trim()
      ) {
        return toast.error("Please complete all required details");
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        return toast.error("Enter a valid email");
      }

      if (!/^[6-9]\d{9}$/.test(formData.phone)) {
        return toast.error("Enter a valid 10-digit phone number");
      }
    }

    if (step === 4) {
      if (!formData.batch || !formData.preferredDate) {
        return toast.error("Select batch and joining date");
      }
    }

    setStep((prev) => Math.min(prev + 1, 5));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const previousStep = () => {
    setStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const completeEnrollment = () => {
    console.log("Enrollment details:", {
      trainer: selectedTrainer,
      course: selectedCourse,
      student: formData,
    });

    setSubmitted(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const initials = (name = "") =>
    name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  // LOGIN SCREEN
  if (!loggedIn) {
    return (
      <main className="elora-enroll-page">
        <div className="up-container">
          <div className="up-card enroll-login-card">
            <span className="up-eyebrow">
              <Sparkles size={14} />
              Your Beauty Journey Begins Here
            </span>

            <h1 className="up-heading">
              Welcome to <em>Elora Academy</em>
            </h1>

            <p className="up-subtitle">
              Please login to continue your enrollment and start your
              professional beauty journey.
            </p>

            {loginMode ? (
              <form className="enroll-login-form" onSubmit={handleLogin}>
                <div className="enroll-field">
                  <label>Email Address</label>
                  <input
                    type="email"
                    value={loginData.email}
                    onChange={(e) =>
                      setLoginData({ ...loginData, email: e.target.value })
                    }
                    placeholder="Enter your email"
                    required
                  />
                </div>

                <div className="enroll-field">
                  <label>Password</label>
                  <div className="enroll-pass-wrap">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={loginData.password}
                      onChange={(e) =>
                        setLoginData({
                          ...loginData,
                          password: e.target.value,
                        })
                      }
                      placeholder="Enter your password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                <button
                  className="up-btn up-btn-primary"
                  type="submit"
                  disabled={profileLoading}
                >
                  <span>
                    {profileLoading ? "Please Wait..." : "Login & Continue"}
                  </span>
                  <ArrowRight size={16} />
                </button>

                <button
                  type="button"
                  className="enroll-link-btn"
                  onClick={() => setLoginMode(false)}
                >
                  ← Go Back
                </button>
              </form>
            ) : (
              <div className="enroll-login-intro">
                <ul className="enroll-feature-list">
                  <li>
                    <Check size={15} /> Choose your expert trainer
                  </li>
                  <li>
                    <Check size={15} /> Explore professional courses
                  </li>
                  <li>
                    <Check size={15} /> Complete your enrollment
                  </li>
                </ul>

                <button
                  type="button"
                  className="up-btn up-btn-primary"
                  onClick={() => setLoginMode(true)}
                >
                  <span>Login to Continue</span>
                  <ArrowRight size={16} />
                </button>

                <button
                  type="button"
                  className="enroll-link-btn"
                  onClick={() =>
                    navigate("/register", {
                      state: { from: "/student-enrollment" },
                    })
                  }
                >
                  Don&apos;t have an account? <strong>Register Now</strong>
                </button>
              </div>
            )}
          </div>
        </div>
        <style>{enrollStyles}</style>
      </main>
    );
  }

  // LOADING PROFILE
  if (profileLoading && !student) {
    return (
      <main className="elora-enroll-page">
        <div className="enroll-state-box">
          <div className="enroll-spinner" />
          <h2>Preparing Your Journey</h2>
          <p>Loading your profile...</p>
        </div>
        <style>{enrollStyles}</style>
      </main>
    );
  }

  // SUCCESS SCREEN
  if (submitted) {
    return (
      <main className="elora-enroll-page">
        <div className="up-container">
          <div className="up-card enroll-success-card">
            <div className="enroll-success-badge">
              <Check size={28} />
            </div>
            <span className="up-eyebrow">Elora Beauty Academy</span>
            <h1 className="up-heading">
              Welcome to the <em>Elora Family!</em>
            </h1>
            <p className="up-subtitle">
              Your enrollment details have been completed.
            </p>

            <div className="enroll-success-grid">
              <div>
                <span>Student</span>
                <strong>{formData.studentName}</strong>
              </div>
              <div>
                <span>Course</span>
                <strong>{selectedCourse?.courseName}</strong>
              </div>
              <div>
                <span>Trainer</span>
                <strong>{trainerName(selectedTrainer)}</strong>
              </div>
              <div>
                <span>Batch</span>
                <strong>{formData.batch}</strong>
              </div>
            </div>

            <button
              type="button"
              className="up-btn up-btn-primary"
              onClick={() => {
                setSubmitted(false);
                setStep(1);
                setSelectedTrainer(null);
                setSelectedCourse(null);
              }}
            >
              <span>Back to Enrollment</span>
            </button>
          </div>
        </div>
        <style>{enrollStyles}</style>
      </main>
    );
  }

  return (
    <main className="elora-enroll-page">
      <div className="up-container">
        <div className="up-card enroll-shell">
          {/* HEADER PROGRESS */}
          <header className="enroll-top">
            <div className="enroll-greeting">
              <Sparkles size={15} />
              <span>
                Hello, {formData.studentName?.split(" ")[0] || "Student"}
              </span>
            </div>

            <div className="enroll-stepper">
              {steps.map((item, index) => {
                const number = index + 1;
                return (
                  <div
                    key={item}
                    className={`enroll-step-item ${
                      step >= number ? "active" : ""
                    }`}
                  >
                    <div className="enroll-step-circle">
                      {step > number ? <Check size={13} /> : number}
                    </div>
                    <span>{item}</span>
                  </div>
                );
              })}
            </div>
          </header>

          {/* MAIN GRID */}
          <div className="enroll-main">
            {/* SIDEBAR */}
            <aside className="enroll-sidebar">
              <span className="enroll-side-step">Step 0{step}</span>

              {step === 1 && (
                <>
                  <h2>
                    Meet Our <em>Expert Trainers</em>
                  </h2>
                  <p>
                    Learn from industry professionals and discover your
                    potential with expert guidance.
                  </p>
                </>
              )}
              {step === 2 && (
                <>
                  <h2>
                    Discover Your <em>Passion</em>
                  </h2>
                  <p>
                    Explore our professional courses and choose the perfect
                    program for your goals.
                  </p>
                </>
              )}
              {step === 3 && (
                <>
                  <h2>
                    Your Journey, <em>Your Details</em>
                  </h2>
                  <p>
                    Your profile details have been filled automatically. Review
                    and update anything if needed.
                  </p>
                </>
              )}
              {step === 4 && (
                <>
                  <h2>
                    Plan Your <em>Learning Journey</em>
                  </h2>
                  <p>
                    Select a convenient batch and preferred joining date.
                  </p>
                </>
              )}
              {step === 5 && (
                <>
                  <h2>
                    Almost <em>There!</em>
                  </h2>
                  <p>
                    Review your enrollment information before confirmation.
                  </p>
                </>
              )}
            </aside>

            {/* CONTENT */}
            <section className="enroll-content">
              {step === 1 && (
                <>
                  <div className="enroll-content-head">
                    <span className="up-eyebrow">Choose Your Mentor</span>
                    <h2>Select Your Trainer</h2>
                    <p>Meet the experts who will guide your journey.</p>
                  </div>

                  {loading ? (
                    <div className="enroll-state-box">Loading trainers...</div>
                  ) : instructors.length === 0 ? (
                    <div className="enroll-state-box">
                      No trainers available right now.
                    </div>
                  ) : (
                    <div className="enroll-grid">
                      {instructors.map((trainer) => (
                        <article
                          key={trainer._id}
                          className={`enroll-item-card ${
                            selectedTrainer?._id === trainer._id
                              ? "selected"
                              : ""
                          }`}
                        >
                          <button
                            type="button"
                            className="enroll-trainer-media"
                            onClick={() => setSelectedTrainer(trainer)}
                          >
                            {trainerImage(trainer) ? (
                              <img
                                src={trainerImage(trainer)}
                                alt={trainerName(trainer)}
                              />
                            ) : (
                              <div className="enroll-img-fallback">
                                {initials(trainerName(trainer))}
                              </div>
                            )}

                            {selectedTrainer?._id === trainer._id && (
                              <span className="enroll-check">
                                <Check size={13} />
                              </span>
                            )}
                          </button>

                          <div className="enroll-item-body">
                            <h3>{trainerName(trainer)}</h3>
                            <p>
                              {trainer.specialization || "Beauty Expert"}
                            </p>
                            <small>
                              {trainer.experience || "Professional"} Experience
                            </small>
                            <button
                              type="button"
                              className="enroll-profile-btn"
                              onClick={() => {
                                setSelectedTrainer(trainer);
                                setShowProfile(true);
                              }}
                            >
                              View Profile →
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </>
              )}

              {step === 2 && (
                <>
                  <div className="enroll-content-head">
                    <span className="up-eyebrow">Choose Your Course</span>
                    <h2>Explore Our Courses</h2>
                    <p>Choose the program that inspires you.</p>
                  </div>

                  {availableCourses.length === 0 ? (
                    <div className="enroll-state-box">
                      No courses available.
                    </div>
                  ) : (
                    <div className="enroll-grid">
                      {availableCourses.map((course) => (
                        <article
                          key={course._id}
                          className={`enroll-item-card enroll-course-card ${
                            selectedCourse?._id === course._id
                              ? "selected"
                              : ""
                          }`}
                          onClick={() => setSelectedCourse(course)}
                        >
                          <div className="enroll-course-media">
                            {courseImage(course) ? (
                              <img
                                src={courseImage(course)}
                                alt={course.courseName}
                              />
                            ) : (
                              <div className="enroll-img-fallback">ELORA</div>
                            )}

                            {selectedCourse?._id === course._id && (
                              <span className="enroll-check">
                                <Check size={13} />
                              </span>
                            )}
                          </div>

                          <div className="enroll-item-body">
                            <span className="enroll-course-cat">
                              {typeof course.category === "object"
                                ? course.category?.categoryName
                                : course.category || "Beauty Academy"}
                            </span>
                            <h3>{course.courseName}</h3>
                            <p>{course.duration || "Professional Program"}</p>
                            <div className="enroll-course-foot">
                              <strong>
                                {course.fee != null
                                  ? `₹${Number(course.fee).toLocaleString("en-IN")}`
                                  : "Contact Us"}
                              </strong>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </>
              )}

              {step === 3 && (
                <>
                  <div className="enroll-content-head">
                    <span className="up-eyebrow">Your Profile</span>
                    <h2>Student Information</h2>
                    <p>
                      Your information is fetched from your registered account.
                    </p>
                  </div>

                  <div className="enroll-autofill-banner">
                    <Check size={15} />
                    <span>Profile information loaded</span>
                  </div>

                  <div className="enroll-form-grid">
                    <div className="enroll-field">
                      <label>Full Name *</label>
                      <input
                        name="studentName"
                        value={formData.studentName}
                        onChange={updateField}
                        placeholder="Your full name"
                      />
                    </div>

                    <div className="enroll-field">
                      <label>Email Address *</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={updateField}
                        placeholder="Your email"
                      />
                    </div>

                    <div className="enroll-field">
                      <label>Phone Number *</label>
                      <input
                        name="phone"
                        type="tel"
                        maxLength="10"
                        value={formData.phone}
                        onChange={updateField}
                        placeholder="Your phone number"
                      />
                    </div>

                    <div className="enroll-field">
                      <label>Age</label>
                      <input
                        type="number"
                        name="age"
                        value={formData.age}
                        onChange={updateField}
                        placeholder="Your age"
                      />
                    </div>

                    <div className="enroll-field">
                      <label>Date of Birth</label>
                      <input
                        type="date"
                        name="dateOfBirth"
                        value={formData.dateOfBirth}
                        onChange={updateField}
                      />
                    </div>

                    <div className="enroll-field">
                      <label>Qualification *</label>
                      <input
                        name="qualification"
                        value={formData.qualification}
                        onChange={updateField}
                        placeholder="Your qualification"
                      />
                    </div>

                    <div className="enroll-field enroll-full">
                      <label>Address *</label>
                      <textarea
                        name="address"
                        value={formData.address}
                        onChange={updateField}
                        placeholder="Your complete address"
                      />
                    </div>
                  </div>
                </>
              )}

              {step === 4 && (
                <>
                  <div className="enroll-content-head">
                    <span className="up-eyebrow">Your Schedule</span>
                    <h2>Choose Your Batch</h2>
                    <p>Select the time that works best for you.</p>
                  </div>

                  <div className="enroll-batch-grid">
                    {[
                      { name: "Morning", time: "9 AM – 11 AM", Icon: Sun },
                      {
                        name: "Afternoon",
                        time: "12 PM – 2 PM",
                        Icon: Clock,
                      },
                      { name: "Evening", time: "4 PM – 6 PM", Icon: Moon },
                    ].map(({ name, time, Icon }) => (
                      <button
                        type="button"
                        key={name}
                        className={`enroll-batch-card ${
                          formData.batch === name ? "selected" : ""
                        }`}
                        onClick={() =>
                          setFormData((prev) => ({ ...prev, batch: name }))
                        }
                      >
                        <Icon size={22} />
                        <strong>{name}</strong>
                        <small>{time}</small>
                        {formData.batch === name && (
                          <span className="enroll-check">
                            <Check size={13} />
                          </span>
                        )}
                      </button>
                    ))}
                  </div>

                  <div className="enroll-field enroll-date-field">
                    <label>Preferred Joining Date *</label>
                    <input
                      type="date"
                      min={new Date().toISOString().split("T")[0]}
                      name="preferredDate"
                      value={formData.preferredDate}
                      onChange={updateField}
                    />
                  </div>
                </>
              )}

              {step === 5 && (
                <>
                  <div className="enroll-content-head">
                    <span className="up-eyebrow">Final Review</span>
                    <h2>Review Your Application</h2>
                    <p>
                      Everything looks good? Complete your application.
                    </p>
                  </div>

                  <div className="enroll-review-card">
                    <div className="enroll-review-row">
                      <div className="enroll-review-avatar">
                        {trainerImage(selectedTrainer) ? (
                          <img src={trainerImage(selectedTrainer)} alt="" />
                        ) : (
                          initials(trainerName(selectedTrainer))
                        )}
                      </div>
                      <div className="enroll-review-text">
                        <span>Your Trainer</span>
                        <strong>{trainerName(selectedTrainer)}</strong>
                      </div>
                      <button type="button" onClick={() => setStep(1)}>
                        Change
                      </button>
                    </div>

                    <div className="enroll-review-row">
                      <div className="enroll-review-avatar">
                        {courseImage(selectedCourse) ? (
                          <img src={courseImage(selectedCourse)} alt="" />
                        ) : (
                          "E"
                        )}
                      </div>
                      <div className="enroll-review-text">
                        <span>Your Course</span>
                        <strong>{selectedCourse?.courseName}</strong>
                      </div>
                      <button type="button" onClick={() => setStep(2)}>
                        Change
                      </button>
                    </div>

                    <div className="enroll-review-divider" />

                    <div className="enroll-review-details">
                      <div>
                        <span>Student Name</span>
                        <strong>{formData.studentName}</strong>
                      </div>
                      <div>
                        <span>Email</span>
                        <strong>{formData.email}</strong>
                      </div>
                      <div>
                        <span>Phone</span>
                        <strong>{formData.phone}</strong>
                      </div>
                      <div>
                        <span>Qualification</span>
                        <strong>{formData.qualification}</strong>
                      </div>
                      <div>
                        <span>Batch</span>
                        <strong>{formData.batch}</strong>
                      </div>
                      <div>
                        <span>Joining Date</span>
                        <strong>{formData.preferredDate}</strong>
                      </div>
                    </div>

                    <div className="enroll-total-fee">
                      <span>Course Fee</span>
                      <strong>
                        {selectedCourse?.fee != null
                          ? `₹${Number(selectedCourse.fee).toLocaleString("en-IN")}`
                          : "To be confirmed"}
                      </strong>
                    </div>
                  </div>
                </>
              )}

              {/* ACTIONS */}
              <div className="enroll-actions">
                {step > 1 && (
                  <button
                    type="button"
                    className="up-btn up-btn-outline"
                    onClick={previousStep}
                  >
                    <ArrowLeft size={16} />
                    <span>Previous</span>
                  </button>
                )}

                {step < 5 ? (
                  <button
                    type="button"
                    className="up-btn up-btn-primary"
                    onClick={nextStep}
                    disabled={loading}
                  >
                    <span>Continue</span>
                    <ArrowRight size={16} />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="up-btn up-btn-gold"
                    onClick={completeEnrollment}
                  >
                    <span>Complete Application</span>
                    <ArrowRight size={16} />
                  </button>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* TRAINER PROFILE MODAL */}
      {showProfile && selectedTrainer && (
        <div
          className="elora-modal-backdrop"
          onClick={() => setShowProfile(false)}
        >
          <div
            className="elora-modal-box enroll-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="enroll-modal-close"
              onClick={() => setShowProfile(false)}
              aria-label="Close trainer modal"
            >
              <X size={18} />
            </button>

            <div className="enroll-modal-grid">
              <div className="enroll-modal-photo">
                {trainerImage(selectedTrainer) ? (
                  <img
                    src={trainerImage(selectedTrainer)}
                    alt={trainerName(selectedTrainer)}
                  />
                ) : (
                  <div className="enroll-img-fallback">
                    {initials(trainerName(selectedTrainer))}
                  </div>
                )}
              </div>

              <div className="enroll-modal-body">
                <span className="up-eyebrow">Meet Your Mentor</span>
                <h2>{trainerName(selectedTrainer)}</h2>
                <p className="enroll-modal-spec">
                  {selectedTrainer.specialization || "Beauty Expert"}
                </p>

                <div className="enroll-modal-stat">
                  <span>Experience</span>
                  <strong>
                    {selectedTrainer.experience || "Professional"}
                  </strong>
                </div>

                {selectedTrainer.qualification && (
                  <div className="enroll-modal-stat">
                    <span>Qualification</span>
                    <strong>{selectedTrainer.qualification}</strong>
                  </div>
                )}

                {selectedTrainer.bio && (
                  <p className="enroll-modal-bio">{selectedTrainer.bio}</p>
                )}

                <button
                  type="button"
                  className="up-btn up-btn-primary"
                  onClick={() => setShowProfile(false)}
                >
                  <span>Select This Trainer</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{enrollStyles}</style>
    </main>
  );
}

const enrollStyles = `
  .elora-enroll-page {
    min-height: 82vh;
    padding: clamp(28px, 4vw, 52px) 0 clamp(56px, 6vw, 84px);
    background: var(--up-hero-grad);
    color: var(--text);
  }

  .enroll-shell {
    overflow: hidden;
  }

  .enroll-shell:hover {
    transform: none;
  }

  .enroll-top {
    padding: 18px 26px;
    border-bottom: 1px solid var(--border);
    background: var(--up-surface-soft);
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 16px;
  }

  .enroll-greeting {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: var(--brown);
    font-weight: 600;
    font-size: 14px;
  }

  .enroll-greeting svg {
    color: var(--primary);
  }

  .enroll-stepper {
    display: flex;
    align-items: center;
    gap: 18px;
    flex-wrap: wrap;
  }

  .enroll-step-item {
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 12.5px;
    font-weight: 600;
    color: var(--muted);
  }

  .enroll-step-circle {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    border: 1px solid var(--border);
    background: var(--up-surface);
    display: grid;
    place-items: center;
    font-size: 12px;
  }

  .enroll-step-item.active {
    color: var(--primary);
  }

  .enroll-step-item.active .enroll-step-circle {
    background: var(--up-gold-grad);
    border-color: transparent;
    color: #FFFDF9;
  }

  .enroll-main {
    display: grid;
    grid-template-columns: 280px minmax(0, 1fr);
    min-height: 560px;
  }

  .enroll-sidebar {
    padding: 36px 26px;
    background: var(--up-coffee-grad);
    color: #FFF8EF;
  }

  .enroll-side-step {
    display: inline-block;
    color: #E4BA75;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 2px;
    text-transform: uppercase;
    margin-bottom: 12px;
  }

  .enroll-sidebar h2 {
    font-family: var(--font-serif);
    font-size: 30px;
    font-weight: 500;
    line-height: 1.2;
    margin: 0 0 14px;
    color: #FFF8EF;
  }

  .enroll-sidebar h2 em {
    color: #E4BA75;
    font-style: italic;
  }

  .enroll-sidebar p {
    color: #E5D4C1;
    font-size: 13.5px;
    line-height: 1.7;
    margin: 0;
  }

  .enroll-content {
    padding: clamp(22px, 3.5vw, 38px);
    display: flex;
    flex-direction: column;
  }

  .enroll-content-head {
    margin-bottom: 24px;
  }

  .enroll-content-head h2 {
    font-family: var(--font-serif);
    color: var(--brown);
    font-size: 28px;
    margin: 8px 0 6px;
  }

  .enroll-content-head p {
    color: var(--muted);
    font-size: 14px;
    margin: 0;
  }

  .enroll-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(215px, 1fr));
    gap: 16px;
  }

  .enroll-item-card {
    background: var(--up-surface-soft);
    border: 1px solid var(--border);
    border-radius: 16px;
    overflow: hidden;
    transition: var(--up-transition);
  }

  .enroll-course-card {
    cursor: pointer;
  }

  .enroll-item-card:hover,
  .enroll-item-card.selected {
    border-color: var(--gold);
    transform: translateY(-3px);
    box-shadow: var(--up-card-shadow);
  }

  .enroll-item-card.selected {
    border-width: 2px;
  }

  .enroll-trainer-media,
  .enroll-course-media {
    width: 100%;
    height: 180px;
    padding: 0;
    border: none;
    position: relative;
    background: var(--champagne);
    display: block;
    cursor: pointer;
  }

  .enroll-trainer-media img,
  .enroll-course-media img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top center;
    display: block;
  }

  .enroll-img-fallback {
    width: 100%;
    height: 100%;
    display: grid;
    place-items: center;
    background: var(--up-gold-grad);
    color: #FFFDF9;
    font-family: var(--font-serif);
    font-size: 34px;
  }

  .enroll-check {
    position: absolute;
    top: 10px;
    right: 10px;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    background: var(--primary);
    color: #FFFDF9;
    display: grid;
    place-items: center;
  }

  .enroll-item-body {
    padding: 14px;
  }

  .enroll-item-body h3 {
    font-family: var(--font-serif);
    color: var(--brown);
    font-size: 17px;
    margin: 4px 0;
  }

  .enroll-item-body p {
    color: var(--muted);
    font-size: 12.5px;
    margin: 0 0 6px;
  }

  .enroll-item-body small {
    display: block;
    color: var(--primary);
    font-size: 11.5px;
    font-weight: 600;
  }

  .enroll-profile-btn {
    margin-top: 10px;
    padding: 0;
    border: none;
    background: transparent;
    color: var(--brown);
    font-size: 12.5px;
    font-weight: 700;
    cursor: pointer;
    border-bottom: 1px solid var(--gold);
  }

  .enroll-course-cat {
    color: var(--primary);
    font-size: 10.5px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.8px;
  }

  .enroll-course-foot {
    margin-top: 10px;
    padding-top: 8px;
    border-top: 1px solid var(--border);
    color: var(--primary);
    font-family: var(--font-serif);
    font-size: 16px;
  }

  .enroll-autofill-banner {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 14px;
    border-radius: 10px;
    background: var(--up-surface-soft);
    border-left: 3px solid var(--gold);
    color: var(--brown);
    font-size: 13px;
    margin-bottom: 20px;
  }

  .enroll-form-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
  }

  .enroll-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .enroll-full {
    grid-column: 1 / -1;
  }

  .enroll-field label {
    font-size: 12.5px;
    font-weight: 600;
    color: var(--brown);
  }

  .enroll-field input,
  .enroll-field textarea {
    width: 100%;
    padding: 12px 14px;
    border-radius: 10px;
    border: 1px solid var(--border);
    background: var(--up-input-bg);
    color: var(--text);
    font-size: 13.5px;
    outline: none;
  }

  .enroll-field textarea {
    min-height: 84px;
    resize: vertical;
  }

  .enroll-field input:focus,
  .enroll-field textarea:focus {
    border-color: var(--gold);
  }

  .enroll-batch-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;
    margin-bottom: 22px;
  }

  .enroll-batch-card {
    position: relative;
    padding: 24px 14px;
    border-radius: 16px;
    border: 1px solid var(--border);
    background: var(--up-surface-soft);
    color: var(--brown);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    transition: all 0.25s ease;
  }

  .enroll-batch-card svg {
    color: var(--primary);
  }

  .enroll-batch-card strong {
    font-family: var(--font-serif);
    font-size: 18px;
  }

  .enroll-batch-card small {
    color: var(--muted);
    font-size: 12px;
  }

  .enroll-batch-card.selected {
    border: 2px solid var(--primary);
    background: var(--champagne);
  }

  .enroll-date-field {
    max-width: 320px;
  }

  .enroll-review-card {
    padding: 20px;
    border-radius: 16px;
    background: var(--up-surface-soft);
    border: 1px solid var(--border);
  }

  .enroll-review-row {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 10px 0;
  }

  .enroll-review-avatar {
    width: 48px;
    height: 48px;
    border-radius: 10px;
    overflow: hidden;
    background: var(--up-gold-grad);
    color: #FFFDF9;
    display: grid;
    place-items: center;
    font-family: var(--font-serif);
    font-size: 18px;
    flex-shrink: 0;
  }

  .enroll-review-avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .enroll-review-text {
    flex: 1;
    min-width: 0;
  }

  .enroll-review-text span,
  .enroll-review-details span {
    display: block;
    font-size: 11px;
    color: var(--muted);
    text-transform: uppercase;
  }

  .enroll-review-text strong,
  .enroll-review-details strong {
    color: var(--brown);
    font-size: 14px;
    overflow-wrap: anywhere;
  }

  .enroll-review-row button {
    border: none;
    background: transparent;
    color: var(--primary);
    font-weight: 700;
    font-size: 12.5px;
    cursor: pointer;
  }

  .enroll-review-divider {
    height: 1px;
    background: var(--border);
    margin: 12px 0 18px;
  }

  .enroll-review-details {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
  }

  .enroll-total-fee {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-top: 1px solid var(--border);
    margin-top: 18px;
    padding-top: 14px;
  }

  .enroll-total-fee strong {
    font-family: var(--font-serif);
    color: var(--primary);
    font-size: 22px;
  }

  .enroll-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    margin-top: auto;
    padding-top: 28px;
  }

  /* LOGIN & SUCCESS CARDS */
  .enroll-login-card,
  .enroll-success-card {
    max-width: 560px;
    margin: 20px auto;
    padding: clamp(28px, 4vw, 44px);
    text-align: center;
  }

  .enroll-login-card:hover,
  .enroll-success-card:hover {
    transform: none;
  }

  .enroll-login-form {
    display: flex;
    flex-direction: column;
    gap: 14px;
    text-align: left;
    margin-top: 22px;
  }

  .enroll-pass-wrap {
    display: flex;
    gap: 8px;
  }

  .enroll-pass-wrap input {
    flex: 1;
  }

  .enroll-pass-wrap button {
    padding: 0 14px;
    border-radius: 10px;
    border: 1px solid var(--border);
    background: var(--up-surface-soft);
    color: var(--brown);
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
  }

  .enroll-login-intro {
    margin-top: 22px;
    display: flex;
    flex-direction: column;
    gap: 14px;
    align-items: center;
  }

  .enroll-feature-list {
    list-style: none;
    padding: 0;
    margin: 0 0 8px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    color: var(--brown);
    font-size: 14px;
  }

  .enroll-feature-list li {
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }

  .enroll-feature-list svg {
    color: var(--primary);
  }

  .enroll-link-btn {
    border: none;
    background: transparent;
    color: var(--muted);
    font-size: 13.5px;
    cursor: pointer;
  }

  .enroll-link-btn strong {
    color: var(--primary);
  }

  .enroll-success-badge {
    width: 60px;
    height: 60px;
    margin: 0 auto 14px;
    border-radius: 50%;
    background: var(--up-gold-grad);
    color: #FFFDF9;
    display: grid;
    place-items: center;
  }

  .enroll-success-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
    text-align: left;
    margin: 22px 0;
    padding: 18px;
    border-radius: 14px;
    background: var(--up-surface-soft);
    border: 1px solid var(--border);
  }

  .enroll-success-grid span {
    display: block;
    font-size: 11px;
    color: var(--muted);
  }

  .enroll-success-grid strong {
    color: var(--brown);
    font-size: 14px;
  }

  .enroll-state-box {
    text-align: center;
    padding: 48px 20px;
    color: var(--muted);
  }

  .enroll-spinner {
    width: 34px;
    height: 34px;
    margin: 0 auto 12px;
    border: 2px solid var(--border);
    border-top-color: var(--primary);
    border-radius: 50%;
    animation: enrollSpin 0.8s linear infinite;
  }

  @keyframes enrollSpin {
    to { transform: rotate(360deg); }
  }

  /* MODAL */
  .enroll-modal {
    position: relative;
    max-width: 640px;
    padding: 0;
    overflow: hidden;
    background: var(--up-surface);
    border-color: var(--border);
  }

  .enroll-modal-close {
    position: absolute;
    top: 14px;
    right: 14px;
    z-index: 2;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    border: 1px solid var(--border);
    background: var(--up-surface-soft);
    color: var(--brown);
    display: grid;
    place-items: center;
    cursor: pointer;
  }

  .enroll-modal-grid {
    display: grid;
    grid-template-columns: 42% 58%;
  }

  .enroll-modal-photo {
    min-height: 340px;
    background: var(--champagne);
  }

  .enroll-modal-photo img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .enroll-modal-body {
    padding: 32px 26px;
  }

  .enroll-modal-body h2 {
    font-family: var(--font-serif);
    color: var(--brown);
    margin: 8px 0 4px;
  }

  .enroll-modal-spec {
    color: var(--primary);
    font-size: 13px;
    font-weight: 600;
    margin: 0 0 16px;
  }

  .enroll-modal-stat {
    display: flex;
    justify-content: space-between;
    padding: 10px 0;
    border-top: 1px solid var(--border);
    font-size: 13px;
  }

  .enroll-modal-stat span {
    color: var(--muted);
  }

  .enroll-modal-stat strong {
    color: var(--brown);
  }

  .enroll-modal-bio {
    color: var(--muted);
    font-size: 13px;
    line-height: 1.6;
    margin: 14px 0 20px;
  }

  @media (max-width: 860px) {
    .enroll-main {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 600px) {
    .enroll-form-grid,
    .enroll-batch-grid,
    .enroll-review-details,
    .enroll-modal-grid {
      grid-template-columns: 1fr;
    }

    .enroll-modal-photo {
      min-height: 220px;
      height: 220px;
    }
  }
`;
