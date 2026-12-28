import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CalendarDays,
  Check,
  ChevronDown,
  CreditCard,
  GraduationCap,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  Trophy,
  UserRound,
} from "lucide-react";

import { getmyprofile } from "../../services/AuthService";
import {
  GetAllInstructors,
  AllCourse,
  AddEnrollment,
  CreatePaymentOrder,
  VerifyPayment,
} from "../../services/AdminService";
import {
  notifyEnrollmentSync,
  recordEnrollmentTrainerMeta,
} from "../../utils/enrollmentSync";

const getArray = (response) => {
  if (Array.isArray(response?.data?.data)) return response.data.data;
  if (Array.isArray(response?.data?.result)) return response.data.result;
  if (Array.isArray(response?.data)) return response.data;
  return [];
};

const trainerName = (trainer) =>
  trainer?.name ||
  trainer?.fullName ||
  trainer?.username ||
  "Elora Faculty";

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });

const BATCH_OPTIONS = [
  {
    value: "Morning",
    label: "Morning Batch",
    meta: "9:30 AM – 12:30 PM",
  },
  {
    value: "Afternoon",
    label: "Afternoon Batch",
    meta: "1:00 PM – 4:00 PM",
  },
  {
    value: "Evening",
    label: "Evening Batch",
    meta: "4:30 PM – 7:00 PM",
  },
];

function EnrollLuxurySelect({
  id,
  icon: Icon,
  value,
  placeholder,
  options,
  onChange,
  isOpen,
  onToggle,
  onClose,
}) {
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        onClose();
      }
    };

    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen, onClose]);

  const selectedOpt = options.find((opt) => String(opt.value) === String(value));

  return (
    <div
      ref={wrapRef}
      className={`eenroll-custom-select ${isOpen ? "is-open" : ""}`}
    >
      <button
        id={id}
        type="button"
        className={`eenroll-select-trigger ${selectedOpt ? "has-value" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={onToggle}
      >
        <Icon size={17} className="eenroll-input-icon" />
        <span className="eenroll-trigger-label">
          {selectedOpt ? (
            <>
              <strong>{selectedOpt.label}</strong>
              {selectedOpt.meta && (
                <em className="eenroll-trigger-meta"> — {selectedOpt.meta}</em>
              )}
            </>
          ) : (
            <span className="eenroll-placeholder">{placeholder}</span>
          )}
        </span>
        <ChevronDown size={16} className="eenroll-custom-chevron" />
      </button>

      {isOpen && (
        <div className="eenroll-dropdown-menu" role="listbox">
          <div className="eenroll-dropdown-scroll">
            {options.length === 0 ? (
              <div className="eenroll-dropdown-empty">No options available</div>
            ) : (
              options.map((opt) => {
                const isSelected = String(opt.value) === String(value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`eenroll-dropdown-option ${
                      isSelected ? "selected" : ""
                    }`}
                    onClick={() => {
                      onChange(opt.value);
                      onClose();
                    }}
                  >
                    <span className="eenroll-opt-main">
                      <Icon size={15} className="eenroll-opt-icon" />
                      <span className="eenroll-opt-label">{opt.label}</span>
                    </span>
                    <span className="eenroll-opt-right">
                      {opt.meta && (
                        <small className="eenroll-opt-meta">{opt.meta}</small>
                      )}
                      {isSelected && <Check size={14} strokeWidth={2.6} />}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const academyFeatureCards = [
  {
    icon: Trophy,
    title: "Expert Trainers",
    subtitle: "Learn from the best",
  },
  {
    icon: Award,
    title: "Certified Courses",
    subtitle: "Get industry certified",
  },
  {
    icon: Briefcase,
    title: "Career Support",
    subtitle: "Build a successful career",
  },
];

export default function StudentEnrollment() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [trainers, setTrainers] = useState([]);
  const [courses, setCourses] = useState([]);

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [formError, setFormError] = useState("");
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);

  const [selectedTrainer, setSelectedTrainer] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [paymentType, setPaymentType] = useState("Full");
  const [loggedInUserId, setLoggedInUserId] = useState(
    () => localStorage.getItem("userId") || localStorage.getItem("autoId") || ""
  );

  const [paymentCompleted, setPaymentCompleted] = useState(false);
  const [paymentInfo, setPaymentInfo] = useState(null);

  const [todayDate] = useState(() => new Date().toLocaleDateString("en-CA"));
  const [formData, setFormData] = useState(() => ({
    studentName: "",
    email: "",
    phone: "",
    age: "",
    dateOfBirth: "",
    qualification: "",
    address: "",
    batch: "",
    preferredDate: new Date().toLocaleDateString("en-CA"),
  }));

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    let active = true;

    const fetchInitialData = async () => {
      try {
        const [trainerRes, courseRes] = await Promise.all([
          GetAllInstructors(),
          AllCourse({}),
        ]);

        if (!active) return;

        const trainerList = getArray(trainerRes).filter(
          (item) => item.status !== false && item.isDelete !== true
        );

        const courseList = getArray(courseRes).filter(
          (item) => item.status !== false && item.isDelete !== true
        );

        setTrainers(trainerList);
        setCourses(courseList);

        if (id) {
          const course = courseList.find(
            (item) => String(item._id) === String(id)
          );

          if (course) {
            setSelectedCourse(course);
            const matchedTrainer = trainerList.find(
              (item) =>
                String(item._id) ===
                String(course.trainerId?._id || course.trainerId)
            );
            setSelectedTrainer(matchedTrainer || trainerList[0] || null);
          } else if (trainerList[0]) {
            setSelectedTrainer(trainerList[0]);
          }
        } else if (trainerList[0]) {
          setSelectedTrainer(trainerList[0]);
        }
      } catch (error) {
        console.error(error);
        toast.error("Unable to load enrollment details");
      } finally {
        if (active) setLoading(false);
      }
    };

    const fillProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const response = await getmyprofile();
        const user =
          response?.data?.data || response?.data?.user || response?.data;

        if (!active || !user) return;

        if (user._id) {
          setLoggedInUserId(String(user._id));
        }

        setFormData((prev) => ({
          ...prev,
          studentName: user.name || user.fullName || prev.studentName,
          email: user.email || prev.email,
          phone: user.phone || user.phoneNumber || prev.phone,
          age: user.age || prev.age,
          dateOfBirth:
            user.dateOfBirth || user.dob
              ? String(user.dateOfBirth || user.dob).slice(0, 10)
              : prev.dateOfBirth,
          qualification: user.qualification || prev.qualification,
          address: user.address || prev.address,
        }));
      } catch (error) {
        console.log("Profile not loaded:", error);
      }
    };

    Promise.resolve().then(() => {
      if (active) {
        fetchInitialData();
        fillProfile();
      }
    });

    return () => {
      active = false;
    };
  }, [id]);

  const computeAgeFromDob = (dobStr) => {
    if (!dobStr) return "";
    const dob = new Date(`${dobStr}T00:00:00`);
    if (Number.isNaN(dob.getTime())) return "";
    const now = new Date();
    let age = now.getFullYear() - dob.getFullYear();
    const m = now.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) {
      age -= 1;
    }
    return age >= 0 && age <= 120 ? String(age) : "";
  };

  const updateField = (e) => {
    const { name, value } = e.target;
    if (formError) setFormError("");

    if (name === "dateOfBirth") {
      const derivedAge = computeAgeFromDob(value);
      setFormData((prev) => ({
        ...prev,
        dateOfBirth: value,
        age: derivedAge || prev.age,
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCourseValueSelect = (nextCourseId) => {
    if (formError) setFormError("");
    const course =
      courses.find((c) => String(c._id) === String(nextCourseId)) || null;
    setSelectedCourse(course);

    if (course) {
      const matchedTrainer = trainers.find(
        (t) => String(t._id) === String(course.trainerId?._id || course.trainerId)
      );
      if (matchedTrainer) {
        setSelectedTrainer(matchedTrainer);
      }
    }
  };

  const handleTrainerValueSelect = (tid) => {
    const found = trainers.find((t) => String(t._id) === String(tid)) || null;
    setSelectedTrainer(found);
  };

  const courseDropdownOptions = useMemo(
    () =>
      courses.map((course) => ({
        value: String(course._id),
        label: course.courseName,
        meta:
          course.fee != null && course.fee !== ""
            ? `₹${Number(course.fee).toLocaleString("en-IN")}`
            : course.duration || "",
      })),
    [courses]
  );

  const trainerDropdownOptions = useMemo(
    () =>
      trainers.map((tr) => ({
        value: String(tr._id),
        label: trainerName(tr),
        meta: tr.specialization || "",
      })),
    [trainers]
  );

  const totalAmount = Number(selectedCourse?.fee || 0);

  const paidAmount = useMemo(() => {
    if (paymentType === "Advance") {
      return Math.round(totalAmount * 0.2);
    }
    return totalAmount;
  }, [paymentType, totalAmount]);

  const validateEnrollmentForm = () => {
    const {
      studentName,
      email,
      phone,
      age,
      dateOfBirth,
      batch,
      preferredDate,
    } = formData;

    if (!studentName.trim()) {
      const msg = "Please enter your full name.";
      setFormError(msg);
      toast.error(msg);
      return false;
    }

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      const msg = "Please enter a valid email address.";
      setFormError(msg);
      toast.error(msg);
      return false;
    }

    const cleanPhone = phone.replace(/\D/g, "");
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      const msg = "Please enter a valid 10-digit mobile number.";
      setFormError(msg);
      toast.error(msg);
      return false;
    }

    if (!dateOfBirth) {
      const msg = "Please select your date of birth.";
      setFormError(msg);
      toast.error(msg);
      return false;
    }

    const numericAge = Number(age);
    if (!age || Number.isNaN(numericAge) || numericAge < 10 || numericAge > 100) {
      const msg = "Please enter a valid age (between 10 and 100).";
      setFormError(msg);
      toast.error(msg);
      return false;
    }

    if (!selectedCourse?._id) {
      const msg = "Please select a beauty course to enroll in.";
      setFormError(msg);
      toast.error(msg);
      return false;
    }

    if (!batch) {
      const msg = "Please choose your preferred batch.";
      setFormError(msg);
      toast.error(msg);
      return false;
    }

    if (preferredDate) {
      const chosen = new Date(`${preferredDate}T00:00:00`);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (chosen < today) {
        const msg = "Preferred joining date cannot be in the past.";
        setFormError(msg);
        toast.error(msg);
        return false;
      }
    }

    if (!totalAmount || totalAmount <= 0) {
      const msg = "Course fee details are invalid. Please choose another course.";
      setFormError(msg);
      toast.error(msg);
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (processing) return;
    setFormError("");

    if (!validateEnrollmentForm()) return;

    const cleanPhone = formData.phone.replace(/\D/g, "");
    const effectiveTrainer = selectedTrainer || trainers[0] || null;
    const effectiveDate =
      formData.preferredDate || new Date().toLocaleDateString("en-CA");

    setProcessing(true);

    try {
      // STEP 1: Save enrollment in MongoDB through existing backend API
      const enrollmentPayload = {
        name: formData.studentName.trim(),
        email: formData.email.trim(),
        phone: cleanPhone,
        age: Number(formData.age),
        dob: formData.dateOfBirth,
        batch: formData.batch,
        preferredDate: effectiveDate,
        courseId: selectedCourse._id,
        trainerName: trainerName(effectiveTrainer),
        status: "Enrolled",
        qualification: formData.qualification.trim() || "Academy Applicant",
        address: formData.address.trim() || "Elora Beauty Academy",
        ...(effectiveTrainer?._id ? { trainerId: effectiveTrainer._id } : {}),
        ...(loggedInUserId ? { userId: loggedInUserId } : {}),
      };

      const enrollmentResponse = await AddEnrollment(enrollmentPayload);

      if (
        enrollmentResponse?.data?.status !== true &&
        enrollmentResponse?.data?.success !== true
      ) {
        throw new Error(
          enrollmentResponse?.data?.message || "Enrollment could not be saved"
        );
      }

      const enrollment =
        enrollmentResponse?.data?.data || enrollmentResponse?.data?.result;

      const enrollmentId = enrollment?._id;

      if (!enrollmentId) {
        throw new Error("Enrollment ID not received from server");
      }

      if (effectiveTrainer) {
        recordEnrollmentTrainerMeta({
          enrollmentId,
          email: formData.email,
          courseId: selectedCourse._id,
          courseName: selectedCourse.courseName,
          trainer: effectiveTrainer,
        });
      }

      notifyEnrollmentSync({
        stage: "enrolled",
        enrollmentId,
        courseId: selectedCourse._id,
      });

      // STEP 2: Load Razorpay Checkout
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error("Razorpay checkout could not be loaded");
      }

      // STEP 3: Create Razorpay order
      const orderResponse = await CreatePaymentOrder({
        paymentFor: "Course",
        courseId: selectedCourse._id,
        enrollmentId,
        paymentType,
      });

      if (orderResponse?.data?.status !== true) {
        throw new Error(
          orderResponse?.data?.message || "Unable to create payment order"
        );
      }

      const order = orderResponse.data.data;

      if (!order?.key || !order?.orderId || !order?.paymentId) {
        throw new Error("Invalid payment order details received");
      }

      notifyEnrollmentSync({
        stage: "order_created",
        enrollmentId,
        courseId: selectedCourse._id,
      });

      // STEP 4: Open Razorpay Checkout
      const options = {
        key: order.key,
        amount: order.amount,
        currency: order.currency || "INR",
        name: "Elora Beauty Academy",
        description: selectedCourse.courseName,
        order_id: order.orderId,

        prefill: {
          name: formData.studentName.trim(),
          email: formData.email.trim(),
          contact: cleanPhone,
        },

        theme: {
          color: "#C9954E",
        },

        handler: async function (response) {
          try {
            const verifyResponse = await VerifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              paymentId: order.paymentId,
            });

            if (verifyResponse?.data?.status !== true) {
              throw new Error(
                verifyResponse?.data?.message || "Payment verification failed"
              );
            }

            setPaymentInfo({
              paidAmount: order.paidAmount,
              remainingAmount: order.remainingAmount,
              paymentType,
              paymentId: response.razorpay_payment_id,
            });

            notifyEnrollmentSync({
              stage: "payment_verified",
              enrollmentId,
              courseId: selectedCourse._id,
            });

            setPaymentCompleted(true);
            toast.success("Enrollment & payment verified successfully!");
            window.scrollTo({ top: 0, behavior: "smooth" });
          } catch (error) {
            console.error(error);
            const msg =
              error?.response?.data?.message ||
              error.message ||
              "Payment verification failed";
            setFormError(msg);
            toast.error(msg);
          } finally {
            setProcessing(false);
          }
        },

        modal: {
          ondismiss: function () {
            setProcessing(false);
            toast.info("Payment window closed. Your enrollment record is saved.");
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.error("Enrollment/payment error:", error);
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Unable to complete enrollment right now.";
      setFormError(msg);
      toast.error(msg);
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <>
        <div className="elora-enroll-shell">
          <div className="eenroll-loading">
            <div className="eenroll-spinner" />
            <p>Preparing your luxury enrollment experience...</p>
          </div>
        </div>
        <style>{enrollStyles}</style>
      </>
    );
  }

  if (paymentCompleted) {
    return (
      <>
        <main className="elora-enroll-shell">
          <div className="eenroll-success-wrap">
            <div className="eenroll-success-card">
              <div className="eenroll-success-badge">
                <Check size={34} strokeWidth={2.5} />
              </div>

              <span className="eenroll-success-eyebrow">
                ELORA BEAUTY ACADEMY
              </span>

              <h1>
                You&apos;re Officially <em>Enrolled!</em>
              </h1>

              <p>
                Your enrollment and payment have been verified. Welcome to your
                beauty artistry journey with Elora.
              </p>

              <div className="eenroll-success-grid">
                <div>
                  <span>Course</span>
                  <strong>{selectedCourse?.courseName || "Academy Course"}</strong>
                </div>
                <div>
                  <span>Payment Type</span>
                  <strong>{paymentInfo?.paymentType} Payment</strong>
                </div>
                <div>
                  <span>Paid Amount</span>
                  <strong>₹{Number(paymentInfo?.paidAmount || 0).toLocaleString("en-IN")}</strong>
                </div>
                <div>
                  <span>Remaining Fee</span>
                  <strong>₹{Number(paymentInfo?.remainingAmount || 0).toLocaleString("en-IN")}</strong>
                </div>
                <div>
                  <span>Preferred Batch</span>
                  <strong>{formData.batch}</strong>
                </div>
                <div>
                  <span>Joining Date</span>
                  <strong>{formData.preferredDate}</strong>
                </div>
              </div>

              <div className="eenroll-success-actions">
                <button
                  type="button"
                  className="eenroll-submit-btn"
                  onClick={() => navigate("/courses")}
                >
                  <span>Explore More Courses</span>
                  <ArrowRight size={16} />
                </button>
                <button
                  type="button"
                  className="eenroll-secondary-btn"
                  onClick={() => navigate("/")}
                >
                  <span>Back to Home</span>
                </button>
              </div>
            </div>
          </div>
        </main>
        <style>{enrollStyles}</style>
      </>
    );
  }

  return (
    <>
      <main className="elora-enroll-shell">
        {/* Background Gold Curves & Floating Petals */}
        <div className="eenroll-bg-art" aria-hidden="true">
          <div className="eenroll-gold-aura" />
          <svg
            className="eenroll-wave-bottom"
            viewBox="0 0 1440 260"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M-60 210 C 340 80, 920 260, 1500 90"
              stroke="url(#enrollGoldGrad)"
              strokeWidth="2"
              opacity="0.72"
            />
            <path
              d="M0 245 C 460 120, 1020 250, 1480 150"
              stroke="url(#enrollGoldGrad)"
              strokeWidth="1.2"
              opacity="0.45"
            />
            <defs>
              <linearGradient
                id="enrollGoldGrad"
                x1="0"
                y1="0"
                x2="1440"
                y2="0"
              >
                <stop offset="0%" stopColor="#C9954E" stopOpacity="0.2" />
                <stop offset="50%" stopColor="#F2CE8A" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#C9954E" stopOpacity="0.25" />
              </linearGradient>
            </defs>
          </svg>

          <span className="eenroll-petal eenroll-petal-1" />
          <span className="eenroll-petal eenroll-petal-2" />
          <span className="eenroll-petal eenroll-petal-3" />
        </div>

        <div className="up-container eenroll-container">
          <div className="eenroll-top-bar">
            <button
              type="button"
              className="eenroll-back-pill"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft size={14} />
              <span>Back to Courses</span>
            </button>
          </div>

          <div className="eenroll-split-grid">
            {/* ==============================================================
                LEFT SIDE: BEAUTY MODEL IMAGE + FLOATING FEATURE CARDS + FLORALS
               ============================================================== */}
            <aside className="eenroll-left-stage">
              <div className="eenroll-portrait-card">
                <div className="eenroll-portrait-halo" aria-hidden="true" />
                <img
                  src="/images/imghome1.jpg"
                  alt="Elora Beauty Academy luxury bridal artistry"
                  className="eenroll-model-img"
                />

                {/* Floral Decorative SVG in Top & Bottom Corners */}
                <svg
                  className="eenroll-corner-floral"
                  viewBox="0 0 130 165"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M18 150 C34 102, 42 58, 28 12"
                    stroke="#D6A04B"
                    strokeWidth="1.4"
                  />
                  <path
                    d="M32 62 C52 46, 66 58, 52 74 C44 72, 36 67, 32 62 Z"
                    fill="#E7BC78"
                    fillOpacity="0.34"
                  />
                  <path
                    d="M34 98 C62 84, 74 104, 56 120 C46 116, 38 107, 34 98 Z"
                    fill="#F2BEB3"
                    fillOpacity="0.36"
                  />
                  <circle
                    cx="44"
                    cy="118"
                    r="16"
                    fill="#FFF3E0"
                    fillOpacity="0.32"
                  />
                  <circle
                    cx="44"
                    cy="118"
                    r="5"
                    fill="#D6A04B"
                    fillOpacity="0.72"
                  />
                </svg>

                {/* THREE FLOATING FEATURE CARDS */}
                <div className="eenroll-floating-cards">
                  {academyFeatureCards.map(({ icon: Icon, title, subtitle }, i) => (
                    <div
                      key={title}
                      className="eenroll-feature-pill"
                      style={{ animationDelay: `${i * 0.14}s` }}
                    >
                      <span className="eenroll-feature-icon" aria-hidden="true">
                        <Icon size={18} />
                      </span>
                      <div>
                        <strong>{title}</strong>
                        <span>{subtitle}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </aside>

            {/* ==============================================================
                RIGHT SIDE: HEADING + LUXURY ENROLLMENT FORM CARD
               ============================================================== */}
            <section className="eenroll-right-col">
              <div className="eenroll-heading-block">
                <h1>
                  Enroll <em>Now</em>
                </h1>
                <h2>Your Beauty Career Starts Here</h2>
                <p>
                  Fill out the form below and take the first step towards a
                  successful career in beauty and wellness.
                </p>
              </div>

              <div className="eenroll-form-card">
                {/* Dark Chocolate Curved Header Cap */}
                <div className="eenroll-card-header">
                  <GraduationCap size={20} />
                  <span>Enrollment Form</span>
                </div>

                <form className="eenroll-form-body" onSubmit={handleSubmit} noValidate>
                  {formError && (
                    <div className="eenroll-error-banner" role="alert">
                      <AlertCircle size={17} />
                      <span>{formError}</span>
                    </div>
                  )}

                  {/* Full Name */}
                  <div className="eenroll-field">
                    <label htmlFor="enroll-name">
                      Full Name <span>*</span>
                    </label>
                    <div className="eenroll-input-box">
                      <UserRound size={17} className="eenroll-input-icon" />
                      <input
                        id="enroll-name"
                        type="text"
                        name="studentName"
                        value={formData.studentName}
                        onChange={updateField}
                        placeholder="Enter your full name"
                        required
                      />
                    </div>
                  </div>

                  {/* Email Address */}
                  <div className="eenroll-field">
                    <label htmlFor="enroll-email">
                      Email Address <span>*</span>
                    </label>
                    <div className="eenroll-input-box">
                      <Mail size={17} className="eenroll-input-icon" />
                      <input
                        id="enroll-email"
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={updateField}
                        placeholder="Enter your email address"
                        required
                      />
                    </div>
                  </div>

                  {/* Phone Number */}
                  <div className="eenroll-field">
                    <label htmlFor="enroll-phone">
                      Phone Number <span>*</span>
                    </label>
                    <div className="eenroll-input-box">
                      <Phone size={17} className="eenroll-input-icon" />
                      <input
                        id="enroll-phone"
                        type="tel"
                        name="phone"
                        maxLength={10}
                        value={formData.phone}
                        onChange={updateField}
                        placeholder="Enter your phone number"
                        required
                      />
                    </div>
                  </div>

                  {/* Date of Birth & Age */}
                  <div className="eenroll-extra-row">
                    <div className="eenroll-field">
                      <label htmlFor="enroll-dob">
                        Date of Birth <span>*</span>
                      </label>
                      <div className="eenroll-input-box">
                        <CalendarDays size={17} className="eenroll-input-icon" />
                        <input
                          id="enroll-dob"
                          type="date"
                          name="dateOfBirth"
                          max={todayDate}
                          value={formData.dateOfBirth}
                          onChange={updateField}
                          required
                        />
                      </div>
                    </div>

                    <div className="eenroll-field">
                      <label htmlFor="enroll-age">
                        Age <span>*</span>
                      </label>
                      <div className="eenroll-input-box">
                        <UserRound size={17} className="eenroll-input-icon" />
                        <input
                          id="enroll-age"
                          type="number"
                          name="age"
                          min={10}
                          max={100}
                          value={formData.age}
                          onChange={updateField}
                          placeholder="Your age"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Select Course */}
                  <div
                    className={`eenroll-field ${
                      openDropdown === "course" ? "eenroll-field-raised" : ""
                    }`}
                  >
                    <label htmlFor="enroll-course">
                      Select Course <span>*</span>
                    </label>
                    <EnrollLuxurySelect
                      id="enroll-course"
                      icon={BookOpen}
                      value={selectedCourse?._id ? String(selectedCourse._id) : ""}
                      placeholder="Choose a course"
                      options={courseDropdownOptions}
                      onChange={handleCourseValueSelect}
                      isOpen={openDropdown === "course"}
                      onToggle={() =>
                        setOpenDropdown((prev) =>
                          prev === "course" ? null : "course"
                        )
                      }
                      onClose={() =>
                        setOpenDropdown((prev) =>
                          prev === "course" ? null : prev
                        )
                      }
                    />
                  </div>

                  {/* Preferred Batch */}
                  <div
                    className={`eenroll-field ${
                      openDropdown === "batch" ? "eenroll-field-raised" : ""
                    }`}
                  >
                    <label htmlFor="enroll-batch">
                      Preferred Batch <span>*</span>
                    </label>
                    <EnrollLuxurySelect
                      id="enroll-batch"
                      icon={CalendarDays}
                      value={formData.batch}
                      placeholder="Select batch"
                      options={BATCH_OPTIONS}
                      onChange={(val) => {
                        if (formError) setFormError("");
                        setFormData((prev) => ({ ...prev, batch: val }));
                      }}
                      isOpen={openDropdown === "batch"}
                      onToggle={() =>
                        setOpenDropdown((prev) =>
                          prev === "batch" ? null : "batch"
                        )
                      }
                      onClose={() =>
                        setOpenDropdown((prev) =>
                          prev === "batch" ? null : prev
                        )
                      }
                    />
                  </div>

                  {/* Optional Joining Date / Trainer / Payment Preference Toggle */}
                  <div className="eenroll-options-toggle-wrap">
                    <button
                      type="button"
                      className="eenroll-options-toggle"
                      onClick={() => setShowMoreOptions((p) => !p)}
                    >
                      <Sparkles size={14} />
                      <span>
                        {showMoreOptions
                          ? "Hide schedule & payment preferences"
                          : "Customize date, trainer & payment plan"}
                      </span>
                      <ChevronDown
                        size={14}
                        style={{
                          transform: showMoreOptions ? "rotate(180deg)" : "none",
                          transition: "transform 0.25s ease",
                        }}
                      />
                    </button>

                    {selectedCourse && (
                      <span className="eenroll-fee-chip">
                        Fee: ₹{totalAmount.toLocaleString("en-IN")}
                      </span>
                    )}
                  </div>

                  {showMoreOptions && (
                    <div className="eenroll-extra-box">
                      <div className="eenroll-extra-row">
                        <div className="eenroll-field">
                          <label htmlFor="enroll-date">Preferred Joining Date</label>
                          <div className="eenroll-input-box">
                            <CalendarDays size={16} className="eenroll-input-icon" />
                            <input
                              id="enroll-date"
                              type="date"
                              name="preferredDate"
                              min={todayDate}
                              value={formData.preferredDate}
                              onChange={updateField}
                            />
                          </div>
                        </div>

                        {trainers.length > 0 && (
                          <div
                            className={`eenroll-field ${
                              openDropdown === "trainer"
                                ? "eenroll-field-raised"
                                : ""
                            }`}
                          >
                            <label htmlFor="enroll-trainer">Preferred Trainer</label>
                            <EnrollLuxurySelect
                              id="enroll-trainer"
                              icon={UserRound}
                              value={
                                selectedTrainer?._id
                                  ? String(selectedTrainer._id)
                                  : ""
                              }
                              placeholder="Choose trainer"
                              options={trainerDropdownOptions}
                              onChange={handleTrainerValueSelect}
                              isOpen={openDropdown === "trainer"}
                              onToggle={() =>
                                setOpenDropdown((prev) =>
                                  prev === "trainer" ? null : "trainer"
                                )
                              }
                              onClose={() =>
                                setOpenDropdown((prev) =>
                                  prev === "trainer" ? null : prev
                                )
                              }
                            />
                          </div>
                        )}
                      </div>

                      <div className="eenroll-payment-pills">
                        <button
                          type="button"
                          className={`eenroll-pay-pill ${
                            paymentType === "Full" ? "active" : ""
                          }`}
                          onClick={() => setPaymentType("Full")}
                        >
                          <CreditCard size={14} />
                          <span>
                            Full Payment (₹{totalAmount.toLocaleString("en-IN")})
                          </span>
                        </button>
                        <button
                          type="button"
                          className={`eenroll-pay-pill ${
                            paymentType === "Advance" ? "active" : ""
                          }`}
                          onClick={() => setPaymentType("Advance")}
                        >
                          <ShieldCheck size={14} />
                          <span>
                            20% Advance (₹
                            {Math.round(totalAmount * 0.2).toLocaleString("en-IN")})
                          </span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Submit Enrollment Button */}
                  <button
                    type="submit"
                    className="eenroll-submit-btn"
                    disabled={processing}
                  >
                    <span>
                      {processing
                        ? "Processing Enrollment..."
                        : selectedCourse && paidAmount > 0
                          ? `Submit Enrollment · ₹${paidAmount.toLocaleString("en-IN")}`
                          : "Submit Enrollment"}
                    </span>
                    <ArrowRight size={17} />
                  </button>

                  <p className="eenroll-safe-note">
                    <Lock size={13} />
                    <span>Your information is safe with us</span>
                  </p>
                </form>
              </div>
            </section>
          </div>
        </div>
      </main>

      <style>{enrollStyles}</style>
    </>
  );
}

const enrollStyles = `
/* ==========================================================================
   LIGHT MODE TOKENS (Warm Beige, Ivory, Champagne Gold, Dark Brown)
   ========================================================================== */
.elora-enroll-shell {
  --en-bg: #FFF6EA;
  --en-bg-alt: #F4E2CC;
  --en-surface: rgba(255, 250, 243, 0.92);
  --en-input-bg: #FFFFFF;
  --en-text: #352014;
  --en-muted: #6E4F3B;
  --en-gold: #C9954E;
  --en-gold-bright: #E7BC78;
  --en-border: rgba(201, 149, 78, 0.42);
  --en-glass: rgba(255, 249, 240, 0.88);
  --en-header-cap: linear-gradient(135deg, #4D2712 0%, #2D1508 100%);
  --en-header-text: #FFF6EA;
  --en-shadow: 0 22px 54px rgba(53, 32, 20, 0.14);
  --en-glow: 0 18px 42px rgba(201, 149, 78, 0.34);

  position: relative;
  min-height: 100vh;
  background: linear-gradient(135deg, var(--en-bg) 0%, var(--en-bg-alt) 55%, var(--en-bg) 100%);
  color: var(--en-text);
  padding: 28px 0 68px;
  overflow: hidden;
  transition: background 0.35s ease, color 0.35s ease;
}

/* ==========================================================================
   DARK MODE TOKENS (Deep Black, Dark Chocolate, Champagne Gold, Warm Cream)
   ========================================================================== */
html[data-theme="dark"] .elora-enroll-shell {
  --en-bg: #0E0906;
  --en-bg-alt: #1E120B;
  --en-surface: rgba(31, 19, 12, 0.94);
  --en-input-bg: #170E09;
  --en-text: #F8E9D5;
  --en-muted: #D8C3AA;
  --en-gold: #D5A45C;
  --en-gold-bright: #F4CF8E;
  --en-border: rgba(213, 164, 92, 0.48);
  --en-glass: rgba(34, 21, 13, 0.88);
  --en-header-cap: linear-gradient(135deg, #542B14 0%, #281207 100%);
  --en-header-text: #FFF4E2;
  --en-shadow: 0 26px 64px rgba(0, 0, 0, 0.65);
  --en-glow: 0 18px 44px rgba(213, 164, 92, 0.32);
}

/* ---- DECORATIVE BACKGROUND ---- */
.eenroll-bg-art {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
}

.eenroll-gold-aura {
  position: absolute;
  top: 8%;
  left: 6%;
  width: 440px;
  height: 440px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(231, 188, 120, 0.28) 0%, transparent 70%);
}

.eenroll-wave-bottom {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  height: 220px;
}

.eenroll-petal {
  position: absolute;
  width: 16px;
  height: 24px;
  border-radius: 75% 25% 70% 30%;
  background: linear-gradient(135deg, #F5CEC3 0%, #D5A45C 100%);
  opacity: 0.62;
  animation: enrollPetalDrift 5.6s ease-in-out infinite alternate;
}

.eenroll-petal-1 { top: 14%; left: 38%; animation-delay: 0s; }
.eenroll-petal-2 { bottom: 18%; left: 26%; animation-delay: 1.4s; }
.eenroll-petal-3 { top: 24%; right: 4%; animation-delay: 2.2s; }

@keyframes enrollPetalDrift {
  from { transform: translateY(0) rotate(12deg); }
  to { transform: translateY(-14px) rotate(32deg); }
}

.eenroll-container {
  position: relative;
  z-index: 2;
}

.eenroll-top-bar {
  margin-bottom: 18px;
}

.eenroll-back-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 15px;
  border-radius: 999px;
  background: var(--en-surface);
  border: 1px solid var(--en-border);
  color: var(--en-text);
  font-size: 12.8px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
}

.eenroll-back-pill:hover {
  transform: translateX(-3px);
  border-color: var(--en-gold);
  box-shadow: var(--en-glow);
}

/* ---- SPLIT GRID ---- */
.eenroll-split-grid {
  display: grid;
  grid-template-columns: 0.96fr 1.04fr;
  gap: clamp(24px, 3.6vw, 48px);
  align-items: start;
}

/* ---- LEFT SIDE: PORTRAIT + FLOATING CARDS ---- */
.eenroll-left-stage {
  position: sticky;
  top: 98px;
}

.eenroll-portrait-card {
  position: relative;
  border-radius: 28px;
  overflow: hidden;
  border: 1.5px solid var(--en-border);
  box-shadow: var(--en-shadow);
  background: var(--en-surface);
  aspect-ratio: 4 / 5;
  animation: enrollRevealLeft 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes enrollRevealLeft {
  from {
    opacity: 0;
    transform: translateY(18px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.eenroll-portrait-halo {
  position: absolute;
  top: 8%;
  left: 16%;
  width: 72%;
  aspect-ratio: 1 / 1;
  border-radius: 50%;
  border: 1.5px solid rgba(231, 188, 120, 0.45);
  box-shadow: 0 0 42px rgba(231, 188, 120, 0.25);
  pointer-events: none;
  z-index: 1;
}

.eenroll-model-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 18%;
  display: block;
}

.eenroll-corner-floral {
  position: absolute;
  left: 6px;
  bottom: 10px;
  width: 118px;
  height: 150px;
  pointer-events: none;
  z-index: 2;
}

.eenroll-floating-cards {
  position: absolute;
  left: 18px;
  right: 18px;
  bottom: 20px;
  z-index: 3;
  display: grid;
  gap: 10px;
  max-width: 280px;
}

.eenroll-feature-pill {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 15px;
  border-radius: 16px;
  background: var(--en-glass);
  backdrop-filter: blur(10px);
  border: 1px solid var(--en-border);
  box-shadow: 0 12px 26px rgba(20, 10, 4, 0.16);
  animation: enrollFloatCard 0.6s cubic-bezier(0.22, 1, 0.36, 1) both;
  transition: transform 0.28s ease, border-color 0.28s ease;
}

@keyframes enrollFloatCard {
  from {
    opacity: 0;
    transform: translateX(-16px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.eenroll-feature-pill:hover {
  transform: translateY(-2px) translateX(4px);
  border-color: var(--en-gold-bright);
}

.eenroll-feature-icon {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, #F0CB8B 0%, #C9954E 100%);
  color: #241106;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.eenroll-feature-pill strong {
  display: block;
  font-family: var(--font-serif);
  font-size: 16px;
  color: var(--en-text);
  line-height: 1.15;
}

.eenroll-feature-pill span {
  display: block;
  font-size: 11.8px;
  color: var(--en-muted);
}

/* ---- RIGHT SIDE: HEADING & FORM CARD ---- */
.eenroll-heading-block {
  text-align: center;
  margin-bottom: 18px;
  animation: enrollRevealRight 0.6s cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes enrollRevealRight {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.eenroll-heading-block h1 {
  font-family: var(--font-serif);
  font-size: clamp(36px, 4.4vw, 52px);
  font-weight: 700;
  line-height: 1.05;
  margin: 0 0 6px;
  color: var(--en-text);
}

.eenroll-heading-block h1 em {
  font-style: italic;
  font-weight: 500;
  background: linear-gradient(135deg, #D5A45C 0%, #B4792B 65%, #8E5B1E 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

html[data-theme="dark"] .eenroll-heading-block h1 em {
  background: linear-gradient(135deg, #FAE2B2 0%, #D5A45C 65%, #AA732E 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.eenroll-heading-block h2 {
  font-family: var(--font-serif);
  font-size: 19px;
  font-weight: 700;
  margin: 0 0 6px;
  color: var(--en-text);
}

.eenroll-heading-block p {
  max-width: 460px;
  margin: 0 auto;
  font-size: 13.8px;
  line-height: 1.55;
  color: var(--en-muted);
}

.eenroll-form-card {
  border-radius: 24px;
  background: var(--en-surface);
  border: 1.5px solid var(--en-border);
  box-shadow: var(--en-shadow);
  overflow: visible;
  position: relative;
  z-index: 4;
  transition: box-shadow 0.35s ease, border-color 0.35s ease;
  animation: enrollRevealRight 0.72s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.eenroll-form-card:hover {
  border-color: var(--en-gold-bright);
  box-shadow: var(--en-glow);
}

.eenroll-card-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  padding: 15px 20px;
  background: var(--en-header-cap);
  color: var(--en-header-text);
  border-radius: 22px 22px 0 0;
  border-bottom: 1.5px solid rgba(213, 164, 92, 0.45);
  font-family: var(--font-serif);
  font-size: 20px;
  font-weight: 700;
}

.eenroll-form-body {
  padding: 22px 24px 20px;
  display: grid;
  gap: 14px;
}

.eenroll-error-banner {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 11px 14px;
  border-radius: 12px;
  background: rgba(185, 56, 48, 0.12);
  border: 1px solid rgba(185, 56, 48, 0.38);
  color: #C73E35;
  font-size: 13.2px;
  font-weight: 600;
}

html[data-theme="dark"] .eenroll-error-banner {
  background: rgba(220, 72, 62, 0.18);
  color: #FF9F98;
}

.eenroll-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.eenroll-field label {
  font-size: 13px;
  font-weight: 700;
  color: var(--en-text);
}

.eenroll-field label span {
  color: #D24C44;
}

.eenroll-input-box {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  height: 45px;
  padding: 0 14px;
  border-radius: 12px;
  border: 1px solid var(--en-border);
  background: var(--en-input-bg);
  transition: border-color 0.25s ease, box-shadow 0.25s ease, transform 0.2s ease;
}

.eenroll-input-box:focus-within {
  border-color: var(--en-gold);
  box-shadow: 0 0 0 3px rgba(201, 149, 78, 0.2);
}

.eenroll-input-icon {
  color: var(--en-gold);
  flex-shrink: 0;
}

.eenroll-input-box input,
.eenroll-input-box select {
  width: 100%;
  height: 100%;
  border: none;
  outline: none;
  background: transparent;
  color: var(--en-text);
  font-size: 13.8px;
  font-family: inherit;
  appearance: none;
}

.eenroll-input-box select {
  cursor: pointer;
  padding-right: 22px;
}

.eenroll-input-box select option {
  background: var(--en-input-bg);
  color: var(--en-text);
}

.eenroll-select-arrow {
  position: absolute;
  right: 13px;
  pointer-events: none;
  color: var(--en-muted);
}

/* ---- LUXURY CUSTOM DROPDOWN ---- */
.eenroll-field-raised {
  position: relative;
  z-index: 60;
}

.eenroll-custom-select {
  position: relative;
  width: 100%;
}

.eenroll-select-trigger {
  width: 100%;
  height: 46px;
  padding: 0 14px;
  border-radius: 13px;
  border: 1px solid var(--en-border);
  background: linear-gradient(135deg, #FFFBF3 0%, #FBF0DF 100%);
  color: var(--en-text);
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13.8px;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(201, 149, 78, 0.1);
  transition: border-color 0.25s ease, box-shadow 0.25s ease, background 0.25s ease;
}

html[data-theme="dark"] .eenroll-select-trigger {
  background: linear-gradient(135deg, #1E120B 0%, #150C07 100%);
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35);
}

.eenroll-select-trigger:hover,
.eenroll-custom-select.is-open .eenroll-select-trigger {
  border-color: var(--en-gold);
  box-shadow: 0 0 0 3px rgba(201, 149, 78, 0.22), 0 8px 20px rgba(201, 149, 78, 0.18);
}

.eenroll-trigger-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.eenroll-trigger-label strong {
  font-weight: 600;
  color: var(--en-text);
}

.eenroll-trigger-meta {
  font-style: normal;
  font-weight: 700;
  color: var(--en-gold);
}

.eenroll-placeholder {
  color: var(--en-muted);
}

.eenroll-custom-chevron {
  color: var(--en-gold);
  flex-shrink: 0;
  transition: transform 0.26s ease;
}

.eenroll-custom-select.is-open .eenroll-custom-chevron {
  transform: rotate(180deg);
}

.eenroll-dropdown-menu {
  position: absolute;
  top: calc(100% + 7px);
  left: 0;
  right: 0;
  z-index: 120;
  border-radius: 16px;
  padding: 7px;
  background: #FFF9EF;
  border: 1.5px solid rgba(201, 149, 78, 0.52);
  box-shadow: 0 20px 44px rgba(53, 32, 20, 0.22), 0 0 0 1px rgba(255, 255, 255, 0.65) inset;
  animation: enrollDropIn 0.22s cubic-bezier(0.22, 1, 0.36, 1) both;
}

html[data-theme="dark"] .eenroll-dropdown-menu {
  background: #1C110A;
  border-color: rgba(213, 164, 92, 0.52);
  box-shadow: 0 22px 48px rgba(0, 0, 0, 0.65), 0 0 20px rgba(213, 164, 92, 0.16);
}

@keyframes enrollDropIn {
  from {
    opacity: 0;
    transform: translateY(-6px) scale(0.985);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.eenroll-dropdown-scroll {
  max-height: 256px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-right: 2px;
  scrollbar-width: thin;
  scrollbar-color: var(--en-gold) transparent;
}

.eenroll-dropdown-scroll::-webkit-scrollbar {
  width: 6px;
}

.eenroll-dropdown-scroll::-webkit-scrollbar-thumb {
  background: rgba(201, 149, 78, 0.55);
  border-radius: 999px;
}

.eenroll-dropdown-option {
  width: 100%;
  border: 1px solid transparent;
  border-radius: 11px;
  padding: 10px 12px;
  background: transparent;
  color: var(--en-text);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 13.6px;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition: background 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
}

.eenroll-opt-main {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}

.eenroll-opt-icon {
  color: var(--en-gold);
  flex-shrink: 0;
}

.eenroll-opt-label {
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.eenroll-opt-right {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.eenroll-opt-meta {
  font-size: 12.2px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(201, 149, 78, 0.16);
  color: #8E5B1E;
}

html[data-theme="dark"] .eenroll-opt-meta {
  color: #F4CF8E;
}

.eenroll-dropdown-option:hover:not(.selected) {
  background: linear-gradient(135deg, #FFF3DF 0%, #F7E5C8 100%);
  border-color: rgba(201, 149, 78, 0.45);
  transform: translateX(2px);
}

html[data-theme="dark"] .eenroll-dropdown-option:hover:not(.selected) {
  background: rgba(213, 164, 92, 0.16);
  border-color: rgba(213, 164, 92, 0.42);
}

.eenroll-dropdown-option.selected {
  background: linear-gradient(135deg, #4B2415 0%, #2C1409 100%);
  color: #FFF7EB;
  border-color: rgba(214, 160, 75, 0.65);
  box-shadow: 0 6px 16px rgba(53, 32, 20, 0.22);
}

html[data-theme="dark"] .eenroll-dropdown-option.selected {
  background: linear-gradient(135deg, #E8BE76 0%, #C68D42 100%);
  color: #241106;
}

.eenroll-dropdown-option.selected .eenroll-opt-icon {
  color: #F4CF8E;
}

html[data-theme="dark"] .eenroll-dropdown-option.selected .eenroll-opt-icon {
  color: #241106;
}

.eenroll-dropdown-option.selected .eenroll-opt-meta {
  background: rgba(255, 248, 238, 0.18);
  color: #FFF4DC;
}

html[data-theme="dark"] .eenroll-dropdown-option.selected .eenroll-opt-meta {
  background: rgba(36, 17, 6, 0.18);
  color: #241106;
}

.eenroll-dropdown-empty {
  padding: 14px;
  text-align: center;
  font-size: 13px;
  color: var(--en-muted);
}

.eenroll-textarea-box {
  padding: 10px 14px;
  border-radius: 12px;
  border: 1px solid var(--en-border);
  background: var(--en-input-bg);
  transition: border-color 0.25s ease, box-shadow 0.25s ease;
}

.eenroll-textarea-box:focus-within {
  border-color: var(--en-gold);
  box-shadow: 0 0 0 3px rgba(201, 149, 78, 0.2);
}

.eenroll-textarea-box textarea {
  width: 100%;
  border: none;
  outline: none;
  background: transparent;
  color: var(--en-text);
  font-size: 13.8px;
  font-family: inherit;
  resize: vertical;
  min-height: 66px;
}

.eenroll-options-toggle-wrap {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}

.eenroll-options-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: transparent;
  border: none;
  padding: 4px 0;
  color: var(--en-gold);
  font-size: 12.8px;
  font-weight: 700;
  cursor: pointer;
}

.eenroll-fee-chip {
  padding: 4px 11px;
  border-radius: 999px;
  background: rgba(201, 149, 78, 0.16);
  border: 1px solid var(--en-border);
  font-size: 12.2px;
  font-weight: 700;
  color: var(--en-text);
}

.eenroll-extra-box {
  padding: 13px;
  border-radius: 14px;
  background: rgba(201, 149, 78, 0.08);
  border: 1px solid var(--en-border);
  display: grid;
  gap: 12px;
}

.eenroll-extra-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.eenroll-payment-pills {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.eenroll-pay-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 9px 10px;
  border-radius: 11px;
  border: 1px solid var(--en-border);
  background: var(--en-input-bg);
  color: var(--en-text);
  font-size: 12.2px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.25s ease;
}

.eenroll-pay-pill.active {
  background: linear-gradient(135deg, #F0CB8B 0%, #C9954E 100%);
  color: #241106;
  border-color: var(--en-gold);
}

.eenroll-submit-btn {
  position: relative;
  overflow: hidden;
  width: 100%;
  height: 48px;
  border-radius: 999px;
  border: 1px solid rgba(255, 244, 222, 0.65);
  background: linear-gradient(135deg, #F2CE8A 0%, #C68D42 100%);
  color: #241106;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 12px 28px rgba(198, 141, 66, 0.34);
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}

.eenroll-submit-btn::after {
  content: "";
  position: absolute;
  top: 0;
  left: -80%;
  width: 60%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.45), transparent);
  transform: skewX(-20deg);
  transition: left 0.55s ease;
}

.eenroll-submit-btn:hover::after { left: 135%; }

.eenroll-submit-btn:hover:not(:disabled) {
  transform: translateY(-2px) scale(1.01);
  box-shadow: var(--en-glow);
}

.eenroll-submit-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.eenroll-safe-note {
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 12px;
  color: var(--en-muted);
}

/* ---- LOADING & SUCCESS STATES ---- */
.eenroll-loading {
  min-height: 70vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: var(--en-muted);
}

.eenroll-spinner {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 3px solid var(--en-border);
  border-top-color: var(--en-gold);
  animation: enrollSpin 0.8s linear infinite;
}

@keyframes enrollSpin {
  to { transform: rotate(360deg); }
}

.eenroll-success-wrap {
  min-height: 72vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.eenroll-success-card {
  width: min(640px, 100%);
  padding: 34px 28px;
  border-radius: 26px;
  background: var(--en-surface);
  border: 1.5px solid var(--en-gold);
  box-shadow: var(--en-glow);
  text-align: center;
}

.eenroll-success-badge {
  width: 68px;
  height: 68px;
  margin: 0 auto 16px;
  border-radius: 50%;
  background: linear-gradient(135deg, #F0CB8B 0%, #C9954E 100%);
  color: #241106;
  display: grid;
  place-items: center;
}

.eenroll-success-eyebrow {
  font-size: 11px;
  letter-spacing: 2.2px;
  font-weight: 700;
  color: var(--en-gold);
}

.eenroll-success-card h1 {
  font-family: var(--font-serif);
  font-size: clamp(28px, 4vw, 40px);
  margin: 10px 0 8px;
  color: var(--en-text);
}

.eenroll-success-card h1 em {
  font-style: italic;
  color: var(--en-gold);
}

.eenroll-success-card p {
  margin: 0 auto 20px;
  max-width: 460px;
  color: var(--en-muted);
  font-size: 14.5px;
}

.eenroll-success-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  padding: 16px;
  border-radius: 16px;
  background: var(--en-input-bg);
  border: 1px solid var(--en-border);
  text-align: left;
  margin-bottom: 22px;
}

.eenroll-success-grid span {
  display: block;
  font-size: 11.5px;
  color: var(--en-muted);
}

.eenroll-success-grid strong {
  font-size: 13.8px;
  color: var(--en-text);
}

.eenroll-success-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.eenroll-secondary-btn {
  height: 44px;
  border-radius: 999px;
  border: 1px solid var(--en-border);
  background: var(--en-input-bg);
  color: var(--en-text);
  font-size: 13.8px;
  font-weight: 600;
  cursor: pointer;
}

/* ---- RESPONSIVE ---- */
@media (max-width: 960px) {
  .eenroll-split-grid {
    grid-template-columns: 1fr;
  }
  .eenroll-left-stage {
    position: static;
  }
  .eenroll-portrait-card {
    aspect-ratio: 16 / 10;
  }
  .eenroll-floating-cards {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    max-width: none;
  }
}

@media (max-width: 640px) {
  .elora-enroll-shell {
    padding: 18px 0 46px;
  }
  .eenroll-portrait-card {
    aspect-ratio: auto;
    min-height: 360px;
  }
  .eenroll-floating-cards {
    grid-template-columns: 1fr;
  }
  .eenroll-form-body {
    padding: 18px 16px;
  }
  .eenroll-extra-row,
  .eenroll-payment-pills,
  .eenroll-success-grid {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .eenroll-petal,
  .eenroll-portrait-card,
  .eenroll-feature-pill,
  .eenroll-heading-block,
  .eenroll-form-card,
  .eenroll-submit-btn::after {
    animation: none !important;
    transition: none !important;
  }
}
`;
