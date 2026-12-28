
import { useEffect, useMemo, useState } from "react";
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
  CalendarDays,
  UserRound,
  GraduationCap,
  CreditCard,
  ShieldCheck,
  MapPin,
  Phone,
  Mail,
  BookOpen,
} from "lucide-react";

import { getmyprofile, login } from "../../services/AuthService";
import {
  GetAllInstructors,
  AllCourse,
  AddEnrollment,
  CreatePaymentOrder,
  VerifyPayment,
} from "../../services/AdminService";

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
  "Beauty Expert";

const trainerImage = (trainer) =>
  trainer?.profileImage ||
  trainer?.image ||
  trainer?.photo ||
  "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=500";

const courseImage = (course) =>
  course?.image ||
  course?.courseImage ||
  "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=700";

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

export default function StudentEnrollment() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [step, setStep] = useState(1);
  const [trainers, setTrainers] = useState([]);
  const [courses, setCourses] = useState([]);

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const [selectedTrainer, setSelectedTrainer] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [paymentType, setPaymentType] = useState("Full");

  const [showTrainer, setShowTrainer] = useState(null);
  const [paymentCompleted, setPaymentCompleted] = useState(false);
  const [paymentInfo, setPaymentInfo] = useState(null);

  const [formData, setFormData] = useState({
    studentName: "",
    email: "",
    phone: "",
    age: "",
    dateOfBirth: "",
    qualification: "",
    address: "",
    batch: "",
    preferredDate: "",
  });

  const steps = [
    "Trainer",
    "Course",
    "Details",
    "Schedule",
    "Payment",
  ];

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);

      const [trainerRes, courseRes] = await Promise.all([
        GetAllInstructors(),
        AllCourse(),
      ]);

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

          const trainer = trainerList.find(
            (item) =>
              String(item._id) === String(course.trainerId?._id || course.trainerId)
          );

          if (trainer) setSelectedTrainer(trainer);
          setStep(trainer ? 3 : 2);
        }
      }
    } catch (error) {
      console.error(error);
      toast.error("Unable to load enrollment details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fillProfile();
  }, []);

  const fillProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const response = await getmyprofile();
      const user = response?.data?.data || response?.data?.user || response?.data;

      if (!user) return;

      setFormData((prev) => ({
        ...prev,
        studentName: user.name || user.fullName || prev.studentName,
        email: user.email || prev.email,
        phone: user.phone || user.phoneNumber || prev.phone,
        age: user.age || prev.age,
        dateOfBirth: user.dateOfBirth || user.dob
          ? String(user.dateOfBirth || user.dob).slice(0, 10)
          : prev.dateOfBirth,
        qualification: user.qualification || prev.qualification,
        address: user.address || prev.address,
      }));
    } catch (error) {
      console.log("Profile not loaded:", error);
    }
  };

  const updateField = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const totalAmount = Number(selectedCourse?.fee || 0);

  const paidAmount = useMemo(() => {
    if (paymentType === "Advance") {
      return Math.round(totalAmount * 0.2);
    }

    return totalAmount;
  }, [paymentType, totalAmount]);

  const remainingAmount = totalAmount - paidAmount;

  const validateStep = () => {
    if (step === 1 && !selectedTrainer) {
      toast.error("Please select a trainer");
      return false;
    }

    if (step === 2 && !selectedCourse) {
      toast.error("Please select a course");
      return false;
    }

    if (step === 3) {
      const {
        studentName,
        email,
        phone,
        age,
        dateOfBirth,
        qualification,
        address,
      } = formData;

      if (
        !studentName.trim() ||
        !email.trim() ||
        !phone.trim() ||
        !age ||
        !dateOfBirth ||
        !qualification.trim() ||
        !address.trim()
      ) {
        toast.error("Please fill all student details");
        return false;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        toast.error("Please enter a valid email");
        return false;
      }

      if (!/^[6-9]\d{9}$/.test(phone)) {
        toast.error("Enter a valid 10 digit phone number");
        return false;
      }

      if (Number(age) < 10 || Number(age) > 100) {
        toast.error("Please enter a valid age");
        return false;
      }
    }

    if (step === 4) {
      if (!formData.batch || !formData.preferredDate) {
        toast.error("Please select batch and preferred date");
        return false;
      }

      const selectedDate = new Date(
        `${formData.preferredDate}T00:00:00`
      );

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (selectedDate < today) {
        toast.error("Preferred date cannot be in the past");
        return false;
      }
    }

    return true;
  };

  const nextStep = () => {
    if (!validateStep()) return;
    setStep((prev) => Math.min(prev + 1, 5));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const previousStep = () => {
    setStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const completeEnrollment = async () => {
    if (processing) return;

    if (!selectedCourse || !selectedTrainer) {
      toast.error("Please select trainer and course");
      return;
    }

    if (!validateStep()) return;

    if (!totalAmount || totalAmount <= 0) {
      toast.error("Invalid course fee");
      return;
    }

    setProcessing(true);

    try {
      // STEP 1: Save enrollment in MongoDB

      const enrollmentPayload = {
        name: formData.studentName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        age: Number(formData.age),
        dob: formData.dateOfBirth,
        qualification: formData.qualification.trim(),
        address: formData.address.trim(),
        batch: formData.batch,
        preferredDate: formData.preferredDate,
        courseId: selectedCourse._id,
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
        enrollmentResponse?.data?.data ||
        enrollmentResponse?.data?.result;

      const enrollmentId = enrollment?._id;

      if (!enrollmentId) {
        throw new Error("Enrollment ID not received from server");
      }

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

      // STEP 4: Open Razorpay Checkout

      const options = {
        key: order.key,
        amount: order.amount,
        currency: order.currency || "INR",
        name: "Elora Beauty Academy",
        description: selectedCourse.courseName,
        order_id: order.orderId,

        prefill: {
          name: formData.studentName,
          email: formData.email,
          contact: formData.phone,
        },

        theme: {
          color: "#B89462",
        },

        handler: async function (response) {
          try {
            // STEP 5: Verify payment on backend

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

            setPaymentCompleted(true);
            toast.success("Payment verified successfully!");
            window.scrollTo({ top: 0, behavior: "smooth" });
          } catch (error) {
            console.error(error);
            toast.error(
              error?.response?.data?.message ||
              error.message ||
              "Payment verification failed"
            );
          } finally {
            setProcessing(false);
          }
        },

        modal: {
          ondismiss: function () {
            setProcessing(false);
            toast.info("Payment window closed. You can try again.");
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();

    } catch (error) {
      console.error("Enrollment/payment error:", error);

      toast.error(
        error?.response?.data?.message ||
        error.message ||
        "Something went wrong"
      );

      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="enrollment-loading">
        <div className="enrollment-loader"></div>
        <p>Preparing your academy experience...</p>
      </div>
    );
  }

  if (paymentCompleted) {
    return (
      <div className="enrollment-success">
        <div className="success-card">
          <div className="success-icon">
            <Check size={38} />
          </div>

          <span className="success-eyebrow">ELORA BEAUTY ACADEMY</span>

          <h1>You're officially enrolled!</h1>

          <p>
            Your payment has been successfully verified.
            Welcome to your beauty learning journey.
          </p>

          <div className="success-details">
            <div>
              <span>Course</span>
              <strong>{selectedCourse?.courseName}</strong>
            </div>

            <div>
              <span>Payment type</span>
              <strong>{paymentInfo?.paymentType} Payment</strong>
            </div>

            <div>
              <span>Paid amount</span>
              <strong>₹{paymentInfo?.paidAmount}</strong>
            </div>

            <div>
              <span>Remaining amount</span>
              <strong>₹{paymentInfo?.remainingAmount}</strong>
            </div>

            <div>
              <span>Preferred date</span>
              <strong>{formData.preferredDate}</strong>
            </div>

            <div>
              <span>Batch</span>
              <strong>{formData.batch}</strong>
            </div>
          </div>

          <button
            className="enroll-primary"
            onClick={() => navigate("/")}
          >
            Back to Home <ArrowRight size={17} />
          </button>
        </div>

        <style>{enrollStyles}</style>
      </div>
    );
  }

  return (
    <div className="enrollment-page">
      <div className="enrollment-container">

        <div className="enrollment-heading">
          <span className="enrollment-eyebrow">
            <Sparkles size={15} /> YOUR NEXT CHAPTER STARTS HERE
          </span>

          <h1>Begin your <i>beauty journey.</i></h1>

          <p>
            A thoughtful learning experience, guided by professionals
            who believe in your potential.
          </p>
        </div>

        {/* Progress */}

        <div className="enrollment-progress">
          {steps.map((item, index) => (
            <div
              className={`progress-step ${
                step >= index + 1 ? "active" : ""
              }`}
              key={item}
            >
              <div className="progress-number">
                {step > index + 1 ? <Check size={15} /> : index + 1}
              </div>

              <span>{item}</span>
            </div>
          ))}
        </div>

        {/* STEP 1: TRAINER */}

        {step === 1 && (
          <section className="enrollment-section">
            <div className="section-heading">
              <span>01 — MEET YOUR MENTOR</span>
              <h2>Choose your <i>trainer.</i></h2>
              <p>Learn from professionals who bring passion and experience.</p>
            </div>

            {trainers.length === 0 ? (
              <div className="empty-enrollment">
                No trainers available at the moment.
              </div>
            ) : (
              <div className="trainer-grid">
                {trainers.map((trainer) => (
                  <div
                    className={`trainer-card ${
                      selectedTrainer?._id === trainer._id
                        ? "selected"
                        : ""
                    }`}
                    key={trainer._id}
                  >
                    <div
                      className="trainer-image"
                      onClick={() => setShowTrainer(trainer)}
                    >
                      <img
                        src={trainerImage(trainer)}
                        alt={trainerName(trainer)}
                      />

                      <span className="trainer-view">View profile</span>
                    </div>

                    <div className="trainer-content">
                      <h3>{trainerName(trainer)}</h3>

                      <p>
                        {trainer.specialization ||
                          trainer.categoryName ||
                          "Beauty Professional"}
                      </p>

                      <div className="trainer-meta">
                        <span>
                          <Clock size={14} />
                          {trainer.experience || "Experienced"}
                        </span>
                      </div>

                      <button
                        className={`trainer-select ${
                          selectedTrainer?._id === trainer._id
                            ? "chosen"
                            : ""
                        }`}
                        onClick={() => setSelectedTrainer(trainer)}
                      >
                        {selectedTrainer?._id === trainer._id
                          ? "Selected"
                          : "Choose trainer"}

                        <Check size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* STEP 2: COURSE */}

        {step === 2 && (
          <section className="enrollment-section">
            <div className="section-heading">
              <span>02 — FIND YOUR PASSION</span>
              <h2>Select your <i>course.</i></h2>
              <p>Choose the course that matches your goals.</p>
            </div>

            <div className="course-grid">
              {courses.map((course) => (
                <div
                  className={`course-card ${
                    selectedCourse?._id === course._id
                      ? "selected"
                      : ""
                  }`}
                  key={course._id}
                >
                  <div className="course-image">
                    <img
                      src={courseImage(course)}
                      alt={course.courseName}
                    />
                  </div>

                  <div className="course-content">
                    <span className="course-category">
                      {course.category || "Professional Course"}
                    </span>

                    <h3>{course.courseName}</h3>

                    <p>
                      {course.description ||
                        "Explore your creativity and build professional skills."}
                    </p>

                    <div className="course-footer">
                      <div>
                        <small>Course fee</small>
                        <strong>₹{course.fee}</strong>
                      </div>

                      <button
                        className="course-select"
                        onClick={() => setSelectedCourse(course)}
                      >
                        {selectedCourse?._id === course._id
                          ? <Check size={18} />
                          : <ArrowRight size={18} />}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {courses.length === 0 && (
              <div className="empty-enrollment">
                No courses available right now.
              </div>
            )}
          </section>
        )}

        {/* STEP 3: STUDENT DETAILS */}

        {step === 3 && (
          <section className="enrollment-section">
            <div className="section-heading">
              <span>03 — A LITTLE ABOUT YOU</span>
              <h2>Your <i>details.</i></h2>
              <p>Tell us a little about yourself to complete your registration.</p>
            </div>

            <div className="enrollment-form">
              <div className="form-grid">
                <div className="form-field">
                  <label>Full name</label>
                  <div className="input-wrap">
                    <UserRound size={17} />
                    <input
                      name="studentName"
                      value={formData.studentName}
                      onChange={updateField}
                      placeholder="Enter your full name"
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label>Email address</label>
                  <div className="input-wrap">
                    <Mail size={17} />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={updateField}
                      placeholder="Enter your email"
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label>Phone number</label>
                  <div className="input-wrap">
                    <Phone size={17} />
                    <input
                      name="phone"
                      maxLength={10}
                      value={formData.phone}
                      onChange={updateField}
                      placeholder="10 digit mobile number"
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label>Age</label>
                  <input
                    type="number"
                    name="age"
                    value={formData.age}
                    onChange={updateField}
                    placeholder="Your age"
                  />
                </div>

                <div className="form-field">
                  <label>Date of birth</label>
                  <input
                    type="date"
                    name="dateOfBirth"
                    value={formData.dateOfBirth}
                    onChange={updateField}
                  />
                </div>

                <div className="form-field">
                  <label>Qualification</label>
                  <input
                    name="qualification"
                    value={formData.qualification}
                    onChange={updateField}
                    placeholder="Your qualification"
                  />
                </div>

                <div className="form-field full-field">
                  <label>Full address</label>
                  <div className="input-wrap">
                    <MapPin size={17} />
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={updateField}
                      placeholder="Enter your complete address"
                      rows={3}
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* STEP 4: SCHEDULE */}

        {step === 4 && (
          <section className="enrollment-section">
            <div className="section-heading">
              <span>04 — PLAN YOUR LEARNING</span>
              <h2>Choose your <i>schedule.</i></h2>
              <p>Select your preferred batch and joining date.</p>
            </div>

            <div className="schedule-card">
              <div className="schedule-field">
                <label>
                  <Clock size={17} /> Preferred batch
                </label>

                <div className="batch-grid">
                  {[
                    { name: "Morning", icon: <Sun size={22} />, time: "Morning sessions" },
                    { name: "Afternoon", icon: <Sparkles size={22} />, time: "Afternoon sessions" },
                    { name: "Evening", icon: <Moon size={22} />, time: "Evening sessions" },
                  ].map((batch) => (
                    <button
                      type="button"
                      key={batch.name}
                      className={`batch-option ${
                        formData.batch === batch.name ? "selected" : ""
                      }`}
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          batch: batch.name,
                        }))
                      }
                    >
                      {batch.icon}
                      <strong>{batch.name}</strong>
                      <small>{batch.time}</small>
                    </button>
                  ))}
                </div>
              </div>

              <div className="schedule-field date-field">
                <label>
                  <CalendarDays size={17} /> Preferred joining date
                </label>

                <input
                  type="date"
                  name="preferredDate"
                  min={new Date().toLocaleDateString("en-CA")}
                  value={formData.preferredDate}
                  onChange={updateField}
                />
              </div>
            </div>
          </section>
        )}

        {/* STEP 5: PAYMENT */}

        {step === 5 && (
          <section className="enrollment-section">
            <div className="section-heading">
              <span>05 — FINAL STEP</span>
              <h2>Review & <i>payment.</i></h2>
              <p>Review your details and choose how you would like to pay.</p>
            </div>

            <div className="review-layout">
              <div className="review-card">
                <div className="review-course">
                  <img
                    src={courseImage(selectedCourse)}
                    alt={selectedCourse?.courseName}
                  />

                  <div>
                    <span>Your selected course</span>
                    <h3>{selectedCourse?.courseName}</h3>
                    <p>{selectedCourse?.duration || "Professional course"}</p>
                  </div>
                </div>

                <div className="review-details">
                  <h3>Student information</h3>

                  <div>
                    <span>Student</span>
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
                    <span>Trainer</span>
                    <strong>{trainerName(selectedTrainer)}</strong>
                  </div>

                  <div>
                    <span>Qualification</span>
                    <strong>{formData.qualification}</strong>
                  </div>

                  <div>
                    <span>Preferred batch</span>
                    <strong>{formData.batch}</strong>
                  </div>

                  <div>
                    <span>Preferred date</span>
                    <strong>{formData.preferredDate}</strong>
                  </div>
                </div>
              </div>

              <div className="payment-card">
                <span className="payment-eyebrow">SECURE CHECKOUT</span>
                <h3>Choose payment.</h3>

                <button
                  className={`payment-option ${
                    paymentType === "Full" ? "selected" : ""
                  }`}
                  onClick={() => setPaymentType("Full")}
                >
                  <div className="payment-radio">
                    {paymentType === "Full" && <Check size={13} />}
                  </div>

                  <div>
                    <strong>Full payment</strong>
                    <small>Pay the complete course fee</small>
                  </div>

                  <b>₹{totalAmount}</b>
                </button>

                <button
                  className={`payment-option ${
                    paymentType === "Advance" ? "selected" : ""
                  }`}
                  onClick={() => setPaymentType("Advance")}
                >
                  <div className="payment-radio">
                    {paymentType === "Advance" && <Check size={13} />}
                  </div>

                  <div>
                    <strong>20% advance</strong>
                    <small>Pay now, remaining later</small>
                  </div>

                  <b>₹{Math.round(totalAmount * 0.2)}</b>
                </button>

                <div className="payment-summary">
                  <div>
                    <span>Total course fee</span>
                    <strong>₹{totalAmount}</strong>
                  </div>

                  <div>
                    <span>Paying now</span>
                    <strong>₹{paidAmount}</strong>
                  </div>

                  <div className="remaining-row">
                    <span>Remaining amount</span>
                    <strong>₹{remainingAmount}</strong>
                  </div>
                </div>

                <div className="secure-note">
                  <ShieldCheck size={18} />
                  <span>Secure payment powered by Razorpay</span>
                </div>

                <button
                  className="enroll-primary pay-button"
                  onClick={completeEnrollment}
                  disabled={processing}
                >
                  {processing ? (
                    "Please wait..."
                  ) : (
                    <>
                      <CreditCard size={18} />
                      Pay ₹{paidAmount}
                    </>
                  )}
                </button>

                <p className="payment-note">
                  Your enrollment is saved before payment.
                  Confirmation appears after payment verification.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* NAVIGATION */}

        <div className="enrollment-navigation">
          {step > 1 ? (
            <button
              className="enroll-back"
              onClick={previousStep}
              disabled={processing}
            >
              <ArrowLeft size={17} /> Back
            </button>
          ) : (
            <button
              className="enroll-back"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft size={17} /> Go back
            </button>
          )}

          {step < 5 && (
            <button
              className="enroll-primary"
              onClick={nextStep}
            >
              Continue <ArrowRight size={17} />
            </button>
          )}
        </div>
      </div>

      {/* TRAINER PROFILE MODAL */}

      {showTrainer && (
        <div
          className="trainer-modal-overlay"
          onClick={() => setShowTrainer(null)}
        >
          <div
            className="trainer-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="trainer-modal-close"
              onClick={() => setShowTrainer(null)}
            >
              <X size={20} />
            </button>

            <img
              src={trainerImage(showTrainer)}
              alt={trainerName(showTrainer)}
            />

            <div>
              <span>MEET YOUR MENTOR</span>
              <h2>{trainerName(showTrainer)}</h2>
              <p>
                {showTrainer.specialization ||
                  showTrainer.categoryName ||
                  "Beauty Professional"}
              </p>

              <p>{showTrainer.bio || showTrainer.description || "An experienced professional dedicated to helping students develop their beauty skills."}</p>

              <p>
                Experience: {showTrainer.experience || "Professional"}
              </p>

              <button
                className="enroll-primary"
                onClick={() => {
                  setSelectedTrainer(showTrainer);
                  setShowTrainer(null);
                }}
              >
                Choose this trainer <Check size={17} />
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{enrollStyles}</style>
    </div>
  );
}

const enrollStyles = `
.enrollment-page {
  min-height: 100vh;
  background: #F8F3EB;
  color: #574438;
  padding: 65px 5% 90px;
  font-family: Arial, sans-serif;
}

.enrollment-container {
  max-width: 1180px;
  margin: auto;
}

.enrollment-heading {
  text-align: center;
  margin-bottom: 48px;
}

.enrollment-eyebrow,
.section-heading > span,
.success-eyebrow {
  color: #B89462;
  font-size: 11px;
  letter-spacing: 2.5px;
  font-weight: 700;
}

.enrollment-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.enrollment-heading h1,
.section-heading h2,
.success-card h1 {
  font-family: Georgia, serif;
  font-weight: 400;
  font-size: clamp(34px, 5vw, 56px);
  margin: 17px 0 12px;
  color: #574438;
}

.enrollment-heading h1 i,
.section-heading h2 i,
.success-card h1 i {
  color: #B89462;
  font-weight: 400;
}

.enrollment-heading p,
.section-heading p {
  color: #8D7D70;
  font-size: 14px;
  line-height: 1.8;
}

.enrollment-progress {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: clamp(12px, 4vw, 55px);
  margin-bottom: 65px;
  border-bottom: 1px solid #E7DDD0;
  padding-bottom: 25px;
}

.progress-step {
  display: flex;
  align-items: center;
  gap: 9px;
  color: #A99A8C;
  font-size: 12px;
}

.progress-number {
  height: 29px;
  width: 29px;
  border-radius: 50%;
  border: 1px solid #D7C9B9;
  display: grid;
  place-items: center;
  font-size: 12px;
}

.progress-step.active {
  color: #574438;
}

.progress-step.active .progress-number {
  background: #B89462;
  border-color: #B89462;
  color: white;
}

.section-heading {
  margin-bottom: 32px;
}

.section-heading h2 {
  font-size: clamp(30px, 4vw, 42px);
  margin: 12px 0;
}

.trainer-grid,
.course-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 23px;
}

.trainer-card,
.course-card {
  background: #FFFCF7;
  border: 1px solid #E9DFD2;
  overflow: hidden;
  transition: .3s ease;
}

.trainer-card.selected,
.course-card.selected {
  border: 1px solid #B89462;
  box-shadow: 0 8px 25px rgba(184,148,98,.13);
}

.trainer-card:hover,
.course-card:hover {
  transform: translateY(-4px);
}

.trainer-image,
.course-image {
  height: 245px;
  position: relative;
  overflow: hidden;
  cursor: pointer;
}

.trainer-image img,
.course-image img {
  height: 100%;
  width: 100%;
  object-fit: cover;
  transition: transform .5s ease;
}

.trainer-card:hover img,
.course-card:hover img {
  transform: scale(1.04);
}

.trainer-view {
  position: absolute;
  bottom: 13px;
  left: 13px;
  background: rgba(255,252,247,.94);
  padding: 8px 13px;
  font-size: 11px;
  color: #574438;
}

.trainer-content,
.course-content {
  padding: 22px;
}

.trainer-content h3,
.course-content h3 {
  font-family: Georgia, serif;
  font-size: 22px;
  font-weight: 400;
  margin: 0 0 7px;
}

.trainer-content p,
.course-content p {
  color: #8D7D70;
  font-size: 13px;
  line-height: 1.7;
}

.trainer-meta {
  color: #8D7D70;
  font-size: 12px;
  margin: 15px 0;
}

.trainer-meta span {
  display: flex;
  align-items: center;
  gap: 7px;
}

.trainer-select,
.course-select {
  width: 100%;
  border: 1px solid #DCCDBB;
  color: #574438;
  background: transparent;
  padding: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  transition: .2s;
}

.trainer-select.chosen {
  background: #B89462;
  color: white;
  border-color: #B89462;
}

.course-image {
  height: 210px;
  cursor: default;
}

.course-category {
  color: #B89462;
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 1.5px;
}

.course-content h3 {
  margin-top: 12px;
}

.course-content p {
  min-height: 60px;
}

.course-footer {
  border-top: 1px solid #E9DFD2;
  padding-top: 17px;
  margin-top: 15px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.course-footer div {
  display: grid;
  gap: 5px;
}

.course-footer small {
  color: #988778;
  font-size: 11px;
}

.course-footer strong {
  font-family: Georgia, serif;
  font-size: 22px;
  font-weight: 400;
}

.course-select {
  width: 42px;
  height: 42px;
  justify-content: center;
  background: #F1E8DB;
  border: 0;
}

.enrollment-form,
.schedule-card,
.review-card,
.payment-card {
  background: #FFFCF7;
  border: 1px solid #E9DFD2;
  padding: 32px;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 23px;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.form-field label,
.schedule-field label {
  font-size: 12px;
  font-weight: 600;
  color: #574438;
}

.form-field input,
.form-field textarea,
.date-field input {
  width: 100%;
  padding: 14px 15px;
  border: 1px solid #E3D8CA;
  background: #FFFEFB;
  color: #574438;
  outline: none;
  font: inherit;
  font-size: 13px;
  box-sizing: border-box;
}

.form-field input:focus,
.form-field textarea:focus,
.date-field input:focus {
  border-color: #B89462;
}

.input-wrap {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  border: 1px solid #E3D8CA;
  background: #FFFEFB;
  padding: 0 13px;
}

.input-wrap svg {
  flex-shrink: 0;
  margin-top: 14px;
  color: #B89462;
}

.input-wrap input,
.input-wrap textarea {
  border: 0;
  padding-left: 0;
  background: transparent;
}

.input-wrap:focus-within {
  border-color: #B89462;
}

.full-field {
  grid-column: 1 / -1;
}

.schedule-card {
  display: grid;
  gap: 35px;
}

.schedule-field {
  display: grid;
  gap: 17px;
}

.schedule-field label {
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 14px;
}

.schedule-field label svg {
  color: #B89462;
}

.batch-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 15px;
}

.batch-option {
  background: #FFFEFB;
  border: 1px solid #E5DACD;
  color: #574438;
  padding: 22px 12px;
  display: grid;
  justify-items: center;
  gap: 10px;
  cursor: pointer;
  transition: .2s;
}

.batch-option svg {
  color: #B89462;
}

.batch-option strong {
  font-family: Georgia, serif;
  font-size: 19px;
  font-weight: 400;
}

.batch-option small {
  color: #948474;
  font-size: 11px;
}

.batch-option.selected {
  border-color: #B89462;
  background: #F7F0E5;
}

.date-field input {
  max-width: 420px;
}

.review-layout {
  display: grid;
  grid-template-columns: 1.3fr .9fr;
  gap: 24px;
  align-items: start;
}

.review-course {
  display: flex;
  gap: 18px;
  align-items: center;
  padding-bottom: 25px;
  border-bottom: 1px solid #E9DFD2;
}

.review-course img {
  width: 110px;
  height: 100px;
  object-fit: cover;
}

.review-course span,
.review-details span,
.payment-eyebrow {
  color: #B89462;
  font-size: 10px;
  letter-spacing: 1.3px;
}

.review-course h3 {
  font-family: Georgia, serif;
  font-size: 22px;
  font-weight: 400;
  margin: 8px 0;
}

.review-course p {
  color: #8D7D70;
  font-size: 12px;
}

.review-details h3 {
  font-family: Georgia, serif;
  font-weight: 400;
  font-size: 21px;
  margin: 25px 0;
}

.review-details > div,
.payment-summary > div {
  display: flex;
  justify-content: space-between;
  gap: 15px;
  padding: 12px 0;
  border-bottom: 1px solid #F0E8DF;
}

.review-details > div span,
.payment-summary span {
  color: #988778;
  font-size: 12px;
  letter-spacing: 0;
}

.review-details > div strong,
.payment-summary strong {
  font-size: 12px;
  text-align: right;
  overflow-wrap: anywhere;
}

.payment-card h3 {
  font-family: Georgia, serif;
  font-size: 26px;
  font-weight: 400;
  margin: 12px 0 25px;
}

.payment-option {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 15px 12px;
  margin-bottom: 12px;
  border: 1px solid #E5DACD;
  background: #FFFEFB;
  text-align: left;
  color: #574438;
  cursor: pointer;
}

.payment-option.selected {
  border-color: #B89462;
  background: #F8F2E8;
}

.payment-radio {
  height: 19px;
  width: 19px;
  border: 1px solid #B89462;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: white;
  background: transparent;
}

.payment-option.selected .payment-radio {
  background: #B89462;
}

.payment-option > div:nth-child(2) {
  flex: 1;
  display: grid;
  gap: 6px;
}

.payment-option strong {
  font-size: 13px;
}

.payment-option small {
  color: #988778;
  font-size: 10px;
}

.payment-option b {
  font-family: Georgia, serif;
  font-size: 17px;
  font-weight: 400;
}

.payment-summary {
  margin-top: 24px;
  border-top: 1px solid #E9DFD2;
}

.remaining-row strong {
  color: #B89462;
}

.secure-note {
  display: flex;
  align-items: center;
  gap: 9px;
  color: #8D7D70;
  font-size: 11px;
  margin: 20px 0;
}

.secure-note svg {
  color: #B89462;
}

.enroll-primary {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  padding: 14px 25px;
  background: #B89462;
  color: white;
  border: 1px solid #B89462;
  font-size: 12px;
  letter-spacing: .5px;
  cursor: pointer;
  transition: .2s;
}

.enroll-primary:hover {
  background: #967448;
  border-color: #967448;
}

.enroll-primary:disabled {
  opacity: .6;
  cursor: not-allowed;
}

.pay-button {
  width: 100%;
}

.payment-note {
  font-size: 10px;
  color: #988778;
  line-height: 1.7;
  text-align: center;
  margin-top: 14px;
}

.enrollment-navigation {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 35px;
}

.enroll-back {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 13px 20px;
  background: transparent;
  color: #806E5D;
  border: 1px solid #DCCDBB;
  cursor: pointer;
}

.enroll-back:disabled {
  opacity: .5;
  cursor: not-allowed;
}

.empty-enrollment {
  background: #FFFCF7;
  border: 1px solid #E9DFD2;
  padding: 35px;
  text-align: center;
  color: #8D7D70;
}

.trainer-modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: rgba(45,34,26,.55);
  display: grid;
  place-items: center;
  padding: 20px;
}

.trainer-modal {
  position: relative;
  width: min(700px, 100%);
  background: #FFFCF7;
  display: grid;
  grid-template-columns: .85fr 1.15fr;
  overflow: hidden;
}

.trainer-modal > img {
  width: 100%;
  height: 100%;
  min-height: 350px;
  object-fit: cover;
}

.trainer-modal > div {
  padding: 38px 28px;
}

.trainer-modal > div > span {
  font-size: 10px;
  letter-spacing: 2px;
  color: #B89462;
}

.trainer-modal h2 {
  font-family: Georgia, serif;
  font-weight: 400;
  font-size: 29px;
}

.trainer-modal p {
  font-size: 13px;
  line-height: 1.8;
  color: #8D7D70;
}

.trainer-modal-close {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 35px;
  height: 35px;
  border: 0;
  background: #F8F3EB;
  color: #574438;
  display: grid;
  place-items: center;
  cursor: pointer;
}

.enrollment-loading {
  min-height: 70vh;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 15px;
  background: #F8F3EB;
  color: #574438;
}

.enrollment-loader {
  width: 35px;
  height: 35px;
  border: 3px solid #E5DACD;
  border-top-color: #B89462;
  border-radius: 50%;
  animation: enrollSpin .8s linear infinite;
}

@keyframes enrollSpin {
  to { transform: rotate(360deg); }
}

.enrollment-success {
  min-height: 100vh;
  background: #F8F3EB;
  padding: 70px 20px;
  display: grid;
  place-items: center;
  color: #574438;
}

.success-card {
  background: #FFFCF7;
  border: 1px solid #E9DFD2;
  padding: 45px;
  max-width: 620px;
  width: 100%;
  text-align: center;
}

.success-icon {
  width: 65px;
  height: 65px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #EDE6D8;
  color: #967448;
  margin: 0 auto 25px;
}

.success-card h1 {
  font-size: 39px;
}

.success-card > p {
  color: #8D7D70;
  line-height: 1.8;
  font-size: 13px;
}

.success-details {
  margin: 30px 0;
  border-top: 1px solid #E9DFD2;
}

.success-details > div {
  display: flex;
  justify-content: space-between;
  gap: 15px;
  padding: 13px 0;
  border-bottom: 1px solid #E9DFD2;
  font-size: 12px;
}

.success-details span {
  color: #988778;
}

.success-details strong {
  text-align: right;
}

@media (max-width: 850px) {
  .trainer-grid,
  .course-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .review-layout {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .enrollment-page {
    padding: 45px 16px 65px;
  }

  .enrollment-progress {
    justify-content: flex-start;
    overflow-x: auto;
    gap: 20px;
  }

  .progress-step {
    flex-shrink: 0;
  }

  .progress-step span {
    font-size: 10px;
  }

  .trainer-grid,
  .course-grid,
  .form-grid,
  .batch-grid {
    grid-template-columns: 1fr;
  }

  .enrollment-form,
  .schedule-card,
  .review-card,
  .payment-card {
    padding: 20px;
  }

  .trainer-image {
    height: 260px;
  }

  .full-field {
    grid-column: auto;
  }

  .trainer-modal {
    grid-template-columns: 1fr;
    max-height: 90vh;
    overflow-y: auto;
  }

  .trainer-modal > img {
    height: 230px;
    min-height: 230px;
  }

  .success-card {
    padding: 28px 18px;
  }

  .success-card h1 {
    font-size: 31px;
  }
}
`;
