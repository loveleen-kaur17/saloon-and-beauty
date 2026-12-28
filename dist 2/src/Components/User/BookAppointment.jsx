import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import gsap from "gsap";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Sparkles,
  X,
} from "lucide-react";

import {
  addappointment,
  AllServices,
  SingleService,
  GetAllInstructors,
  CreatePaymentOrder,
  VerifyPayment,
} from "../../services/AdminService";

import { toast } from "react-toastify";

const LotusMark = ({ size = 24 }) => (
  <svg
    width={size}
    height={Math.round((size * 22) / 34)}
    viewBox="0 0 38 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="booking-lotus-svg"
    aria-hidden="true"
  >
    <path
      d="M19 2C16.2 7.5 16.2 13.5 19 19C21.8 13.5 21.8 7.5 19 2Z"
      fill="currentColor"
    />
    <path
      d="M19 19C14 15.5 11.5 10.5 12 5.5C15.5 8 17.8 13 19 19Z"
      fill="currentColor"
      opacity="0.88"
    />
    <path
      d="M19 19C24 15.5 26.5 10.5 26 5.5C22.5 8 20.2 13 19 19Z"
      fill="currentColor"
      opacity="0.88"
    />
    <path
      d="M18 19.5C11.5 18 7 14 5.5 9.5C10.5 10.5 14.5 14.5 18 19.5Z"
      fill="currentColor"
      opacity="0.7"
    />
    <path
      d="M20 19.5C26.5 18 31 14 32.5 9.5C27.5 10.5 23.5 14.5 20 19.5Z"
      fill="currentColor"
      opacity="0.7"
    />
  </svg>
);

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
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
};



function BookAppointment() {
  const nav = useNavigate();
  const { id } = useParams();

  const isLoggedIn = Boolean(localStorage.getItem("token"));

  const [service, setService] = useState(null);
  const [allServices, setAllServices] = useState([]);
  const [beauticians, setBeauticians] = useState([]);

  const [beauticianId, setBeauticianId] = useState("");
  const [selectedBeautician, setSelectedBeautician] = useState(null);

  const [name, setName] = useState(localStorage.getItem("name") || "");
  const [email, setEmail] = useState(localStorage.getItem("email") || "");
  const [phone, setPhone] = useState("");

  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const [step, setStep] = useState(1);

  const [serviceLoading, setServiceLoading] = useState(true);
  const [beauticianLoading, setBeauticianLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [serviceDropdownOpen, setServiceDropdownOpen] = useState(false);

  const [paymentType, setPaymentType] = useState("Full");
  const beauticianGridRef = useRef(null);
  const overlayRef = useRef(null);
  const modalRef = useRef(null);
  const serviceDropdownRef = useRef(null);

  // Close custom Select Service dropdown on outside click or Escape key
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (
        serviceDropdownRef.current &&
        !serviceDropdownRef.current.contains(e.target)
      ) {
        setServiceDropdownOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setServiceDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Beautician horizontal carousel state (matches Home Courses carousel; summary panel remains fixed)
  const [beauticianIndex, setBeauticianIndex] = useState(0);
  const [beauticiansPerView, setBeauticiansPerView] = useState(() => {
    if (typeof window === "undefined") return 3;
    if (window.innerWidth < 640) return 1;
    if (window.innerWidth < 1080) return 2;
    return 3;
  });
  const beauticianTouchStartX = useRef(null);

  useEffect(() => {
    const updateViewCount = () => {
      const w = window.innerWidth;
      setBeauticiansPerView(w < 640 ? 1 : w < 1080 ? 2 : 3);
    };
    window.addEventListener("resize", updateViewCount, { passive: true });
    return () => window.removeEventListener("resize", updateViewCount);
  }, []);

  const maxBeauticianIndex = Math.max(0, beauticians.length - beauticiansPerView);
  const safeBeauticianIndex = Math.min(beauticianIndex, maxBeauticianIndex);

  const handlePrevBeautician = () => {
    if (maxBeauticianIndex <= 0) return;
    setBeauticianIndex((prev) => (prev <= 0 ? maxBeauticianIndex : prev - 1));
  };

  const handleNextBeautician = () => {
    if (maxBeauticianIndex <= 0) return;
    setBeauticianIndex((prev) => (prev >= maxBeauticianIndex ? 0 : prev + 1));
  };

  const handleBeauticianTouchStart = (e) => {
    beauticianTouchStartX.current = e.touches[0].clientX;
  };

  const handleBeauticianTouchEnd = (e) => {
    if (beauticianTouchStartX.current === null) return;
    const diff = beauticianTouchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 42) {
      if (diff > 0) handleNextBeautician();
      else handlePrevBeautician();
    }
    beauticianTouchStartX.current = null;
  };

  // Restore guest booking after login
  useEffect(() => {
    const savedBooking = sessionStorage.getItem("pendingBooking");

    if (savedBooking) {
      try {
        const data = JSON.parse(savedBooking);

        setName(localStorage.getItem("name") || data.name || "");
        setEmail(localStorage.getItem("email") || data.email || "");
        setPhone(data.phone || "");
        setDate(data.date || "");
        setTime(data.time || "");
        setPaymentType(data.paymentType || "Full");
        setBeauticianId(data.beauticianId || "");
        setStep(data.step || 1);
      } catch (error) {
        console.log("Restore Error:", error);
      }
    }
  }, []);

  // Fetch selected service (or all services when visiting /bookappointment directly)
  useEffect(() => {
    const fetchService = async () => {
      try {
        setServiceLoading(true);

        if (id) {
          const res = await SingleService({ _id: id });
          if (res.data?.success) {
            let serviceData = res.data.data;
            if (Array.isArray(serviceData)) {
              serviceData = serviceData[0];
            }
            setService(serviceData || null);
          } else {
            setService(null);
            toast.error("Service not found");
          }
        } else {
          const res = await AllServices();
          if (res.data?.success || res.data?.status) {
            const list = (res.data.data || []).filter(
              (s) => s.isDelete !== true
            );
            setAllServices(list);
            setService(list[0] || null);
          }
        }
      } catch (error) {
        console.log("Service Error:", error);
        setService(null);
        toast.error("Unable to load service");
      } finally {
        setServiceLoading(false);
      }
    };

    fetchService();
  }, [id]);

  // Also load service list so user can always switch services cleanly from Select Service dropdown
  useEffect(() => {
    let mounted = true;
    AllServices()
      .then((res) => {
        if (mounted && (res.data?.success || res.data?.status)) {
          setAllServices(
            (res.data.data || []).filter((s) => s.isDelete !== true)
          );
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  // Fetch beauticians
  useEffect(() => {
    const fetchBeauticians = async () => {
      try {
        setBeauticianLoading(true);

        const res = await GetAllInstructors();

        if (res.data?.success) {
          setBeauticians(res.data.data || []);
        } else {
          setBeauticians([]);
          toast.error("Unable to load beauticians");
        }
      } catch (error) {
        console.log("Beautician Error:", error);
        setBeauticians([]);
        toast.error("Unable to load beauticians");
      } finally {
        setBeauticianLoading(false);
      }
    };

    fetchBeauticians();
  }, []);

  // GSAP card entrance
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReduced || !beauticianGridRef.current || beauticians.length === 0) {
      return undefined;
    }

    const cards =
      beauticianGridRef.current.querySelectorAll(".beautician-card");

    const animation = gsap.fromTo(
      cards,
      { opacity: 0, y: 24 },
      {
        opacity: 1,
        y: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: "power2.out",
        clearProps: "transform,opacity",
      }
    );

    return () => animation.kill();
  }, [beauticians, step]);

  // Profile popup animation
  useEffect(() => {
    if (!selectedBeautician) return undefined;

    const timeline = gsap.timeline();

    if (overlayRef.current && modalRef.current) {
      timeline.fromTo(
        overlayRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.25 }
      );

      timeline.fromTo(
        modalRef.current,
        { opacity: 0, scale: 0.94, y: 20 },
        { opacity: 1, scale: 1, y: 0, duration: 0.35, ease: "power2.out" },
        "-=0.1"
      );
    }

    return () => timeline.kill();
  }, [selectedBeautician]);

  // Select beautician
  const handleSelectBeautician = () => {
    if (!selectedBeautician?._id) return;

    setBeauticianId(selectedBeautician._id);
    setSelectedBeautician(null);

    toast.success(
      ({ closeToast }) => (
        <div className="elora-beautician-toast-inner">
          <div className="elora-beautician-toast-badge" aria-hidden="true">
            <Check size={17} strokeWidth={2.75} />
            <span className="elora-beautician-sparkle elora-bt-sparkle-lg">
              ✦
            </span>
            <span className="elora-beautician-sparkle elora-bt-sparkle-sm">
              ✦
            </span>
          </div>

          <span className="elora-beautician-toast-divider" aria-hidden="true" />

          <div className="elora-beautician-toast-copy">
            <h4>Beautician selected!</h4>
            <p>Your beauty expert is ready.</p>
          </div>

          <button
            type="button"
            className="elora-beautician-toast-close"
            onClick={closeToast}
            aria-label="Close notification"
          >
            <X size={15} strokeWidth={2.2} />
          </button>

          <svg
            className="elora-beautician-toast-leaf"
            width="54"
            height="34"
            viewBox="0 0 60 38"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M4 36C22 34 38 25 53 7"
              stroke="#D6A04B"
              strokeWidth="1.4"
              strokeLinecap="round"
              opacity="0.7"
            />
            <path
              d="M52 8C47 10 43 15 43 20C48 19 52 14 52 8Z"
              fill="#D6A04B"
              opacity="0.68"
            />
            <path
              d="M41 18C35 19 31 23 30 28C36 27 40 23 41 18Z"
              fill="#E5BA70"
              opacity="0.78"
            />
            <path
              d="M56 17C50 18 46 22 45 27C51 26 55 22 56 17Z"
              fill="#C78A32"
              opacity="0.62"
            />
          </svg>
        </div>
      ),
      {
        toastId: "elora-beautician-selected",
        className: "elora-beautician-toast",
        icon: false,
        closeButton: false,
        hideProgressBar: true,
        autoClose: 2000,
        pauseOnHover: false,
        pauseOnFocusLoss: false,
      }
    );
  };

  // Save booking details before login
  const savePendingBooking = () => {
    const bookingData = {
      name,
      email,
      phone,
      date,
      time,
      paymentType,
      beauticianId,
      step,
    };

    sessionStorage.setItem("pendingBooking", JSON.stringify(bookingData));
    sessionStorage.setItem(
      "bookingRedirect",
      id ? `/bookappointment/${id}` : service?._id ? `/bookappointment/${service._id}` : "/bookappointment"
    );
  };

  // Continue to next step
  const handleContinue = () => {
    if (step === 1 && !beauticianId) {
      toast.error("Please select a beautician");
      return;
    }

    if (step === 2 && (!date || !time)) {
      toast.error("Please select date and time");
      return;
    }

    setStep(step + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  
  const submitBookingRequest = async () => {
  if (booking) return;

  if (!service) {
    toast.error("Selected service not found");
    return;
  }

  if (!beauticianId) {
    toast.error("Please select a beautician");
    setStep(1);
    return;
  }

  if (!date || !time) {
    toast.error("Please select date and time");
    setStep(2);
    return;
  }

  if (!name.trim() || !email.trim()) {
    toast.error("Please enter your name and email");
    setStep(3);
    return;
  }

  if (!/^[6-9][0-9]{9}$/.test(phone)) {
    toast.error("Enter valid 10 digit phone number");
    setStep(3);
    return;
  }

  const token = localStorage.getItem("token");

  if (!token) {
    savePendingBooking();
    toast.info("Please login to confirm your appointment");
    nav("/login");
    return;
  }

  let paymentWindowOpened = false;

  try {
    setBooking(true);

    // 1. Load Razorpay checkout
    const scriptLoaded = await loadRazorpayScript();

    if (!scriptLoaded) {
      toast.error("Unable to load Razorpay. Please try again.");
      return;
    }

    // 2. Create appointment
    const appointmentData = {
      name,
      phone,
      serviceId: service._id,
      serviceName: service.serviceName,
      servicePrice: Number(service.price || 0),
      beauticianId,
      date,
      time,
    };

    const appointmentRes = await addappointment(appointmentData);

    if (!appointmentRes.data?.success) {
      toast.error(
        appointmentRes.data?.message || "Appointment not added"
      );
      return;
    }

    const appointmentId = appointmentRes.data?.data?._id;

    if (!appointmentId) {
      toast.error("Appointment ID not received from server");
      return;
    }

    // 3. Create Razorpay order
    const orderRes = await CreatePaymentOrder({
      paymentFor: "Appointment",
      appointmentId,
      paymentType,
    });

    if (!orderRes.data?.status) {
      toast.error(
        orderRes.data?.message || "Unable to create payment order"
      );
      return;
    }

    const orderData = orderRes.data.data;

    if (!orderData?.orderId || !orderData?.key || !orderData?.paymentId) {
      toast.error("Invalid payment order response");
      return;
    }

    // 4. Razorpay checkout options
    const options = {
      key: orderData.key,
      amount: orderData.amount,
      currency: orderData.currency,
      name: "Elora Beauty Academy",
      description: `${service.serviceName} - ${paymentType} Payment`,
      order_id: orderData.orderId,

      prefill: {
        name,
        email,
        contact: phone,
      },

      theme: {
        color: "#B89462",
      },

      // 5. Verify payment after successful checkout
      handler: async function (response) {
        try {
          const verifyRes = await VerifyPayment({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            paymentId: orderData.paymentId,
          });

          if (verifyRes.data?.status) {
            toast.success(
              ({ closeToast }) => (
                <div className="elora-beautician-toast-inner">
                  <div
                    className="elora-beautician-toast-badge"
                    aria-hidden="true"
                  >
                    <Check size={17} strokeWidth={2.75} />
                    <span className="elora-beautician-sparkle elora-bt-sparkle-lg">
                      ✦
                    </span>
                    <span className="elora-beautician-sparkle elora-bt-sparkle-sm">
                      ✦
                    </span>
                  </div>

                  <span
                    className="elora-beautician-toast-divider"
                    aria-hidden="true"
                  />

                  <div className="elora-beautician-toast-copy">
                    <h4>
                      {paymentType === "Advance"
                        ? "Advance payment successful!"
                        : "Payment successful!"}
                    </h4>
                  </div>

                  <button
                    type="button"
                    className="elora-beautician-toast-close"
                    onClick={closeToast}
                    aria-label="Close notification"
                  >
                    <X size={15} strokeWidth={2.2} />
                  </button>

                  <svg
                    className="elora-beautician-toast-leaf"
                    width="54"
                    height="34"
                    viewBox="0 0 60 38"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 36C22 34 38 25 53 7"
                      stroke="#D6A04B"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      opacity="0.7"
                    />
                    <path
                      d="M52 8C47 10 43 15 43 20C48 19 52 14 52 8Z"
                      fill="#D6A04B"
                      opacity="0.68"
                    />
                    <path
                      d="M41 18C35 19 31 23 30 28C36 27 40 23 41 18Z"
                      fill="#E5BA70"
                      opacity="0.78"
                    />
                    <path
                      d="M56 17C50 18 46 22 45 27C51 26 55 22 56 17Z"
                      fill="#C78A32"
                      opacity="0.62"
                    />
                  </svg>
                </div>
              ),
              {
                toastId: "elora-appointment-booked",
                className: "elora-beautician-toast",
                icon: false,
                closeButton: false,
                hideProgressBar: true,
                autoClose: 2000,
                pauseOnHover: false,
                pauseOnFocusLoss: false,
              }
            );

            sessionStorage.removeItem("pendingBooking");
            sessionStorage.removeItem("bookingRedirect");

            setPhone("");
            setDate("");
            setTime("");
            setBeauticianId("");
            setPaymentType("Full");
            setStep(1);

            nav("/");
          } else {
            toast.error(
              verifyRes.data?.message || "Payment verification failed"
            );
          }
        } catch (error) {
          console.log("Payment Verification Error:", error);

          toast.error(
            error.response?.data?.message ||
              "Payment verification failed. Please contact the salon."
          );
        } finally {
          setBooking(false);
        }
      },

      modal: {
        ondismiss: function () {
          setBooking(false);
          toast.info("Payment window closed. Please try again.");
        },
      },
    };

    // 6. Open Razorpay
    const razorpay = new window.Razorpay(options);

    razorpay.on("payment.failed", function (response) {
      console.log("Razorpay Payment Failed:", response.error);

      setBooking(false);

      toast.error(
        response.error?.description || "Payment failed. Please try again."
      );
    });

    razorpay.open();
    paymentWindowOpened = true;
  } catch (error) {
    console.log("Booking / Payment Error:", error);

    toast.error(
      error.response?.data?.message ||
        error.message ||
        "Something went wrong!"
    );
  } finally {
    if (!paymentWindowOpened) {
      setBooking(false);
    }
  }
};



  // Book appointment (form submit)
  const handleSubmit = async (e) => {
    e.preventDefault();
    await submitBookingRequest();
  };

  // Handle prominent Confirm Appointment button in right summary panel
  const handleSummaryConfirm = async () => {
    if (!service) {
      toast.error("Please select a service first");
      return;
    }
    if (!beauticianId) {
      toast.error("Please select a beauty expert first");
      setStep(1);
      return;
    }
    if (!date || !time) {
      if (step === 1) {
        setStep(2);
        toast.info("Please choose your appointment date and time");
      } else {
        toast.error("Please select date and time");
        setStep(2);
      }
      return;
    }
    if (
      step < 3 &&
      (!name.trim() || !email.trim() || !/^[6-9][0-9]{9}$/.test(phone))
    ) {
      setStep(3);
      toast.info("Please confirm your contact details");
      return;
    }
    await submitBookingRequest();
  };

  const serviceImage =
    service?.image ||
    service?.serviceImage ||
    service?.imageUrl ||
    "";

  const servicePrice = Number(service?.price || 0);
  const advanceAmount = Math.round(servicePrice * 0.20);

const payableAmount =
  paymentType === "Advance" ? advanceAmount : servicePrice;

const remainingAmount = servicePrice - payableAmount;

  const selectedBeauticianData = beauticians.find(
    (item) => item._id === beauticianId
  );

  const availableServiceOptions = (() => {
    if (!service?._id) return allServices;
    const exists = allServices.some((s) => s._id === service._id);
    return exists ? allServices : [service, ...allServices];
  })();

  return (
    <>
      <main className="booking-page">
        <div className="up-container booking-container">
          <div className="booking-layout">
            {/* LEFT SECTION */}
            <div className="booking-left-col">
              {/* SELECT SERVICE DROPDOWN CARD */}
              <div className="booking-service-picker" ref={serviceDropdownRef}>
                <div className="booking-picker-label-row">
                  <LotusMark size={24} />
                  <label id="service-select-label">Select Service</label>
                </div>

                <div
                  className={`booking-custom-dropdown ${
                    serviceDropdownOpen ? "open" : ""
                  }`}
                >
                  <button
                    type="button"
                    id="service-select"
                    className="booking-dropdown-trigger"
                    aria-haspopup="listbox"
                    aria-expanded={serviceDropdownOpen}
                    aria-labelledby="service-select-label"
                    disabled={
                      serviceLoading || availableServiceOptions.length === 0
                    }
                    onClick={() => setServiceDropdownOpen((prev) => !prev)}
                  >
                    <span className="booking-trigger-left">
                      <LotusMark size={21} />
                      <span className="booking-trigger-text">
                        {serviceLoading
                          ? "Loading salon services..."
                          : availableServiceOptions.length === 0
                            ? "No services available"
                            : service
                              ? `${service.serviceName} — ₹${Number(
                                  service.price || 0
                                ).toLocaleString("en-IN")}`
                              : "Choose a salon service"}
                      </span>
                    </span>
                    <ChevronDown
                      size={18}
                      className="booking-select-arrow"
                      aria-hidden="true"
                    />
                  </button>

                  {availableServiceOptions.length > 0 && (
                    <div
                      className="booking-dropdown-menu"
                      role="listbox"
                      aria-labelledby="service-select-label"
                    >
                      {availableServiceOptions.map((srv) => {
                        const isSelected = service?._id === srv._id;
                        return (
                          <button
                            key={srv._id}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            className={`booking-dropdown-option ${
                              isSelected ? "selected" : ""
                            }`}
                            onClick={() => {
                              setService(srv);
                              setServiceDropdownOpen(false);
                            }}
                          >
                            <span className="booking-option-main">
                              {srv.serviceName} — ₹
                              {Number(srv.price || 0).toLocaleString("en-IN")}
                            </span>
                            {isSelected && (
                              <Check
                                size={16}
                                className="booking-option-check"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* MAIN LEFT WORKSPACE */}
              <section className="booking-section">
                {/* COMPACT STEP PILLS */}
                <div className="booking-steps" role="tablist" aria-label="Booking steps">
                  {["1. Beauty Expert", "2. Date & Time", "3. Your Details"].map(
                    (item, index) => {
                      const stepNum = index + 1;
                      const isDone = step > stepNum;
                      const isActive = step === stepNum;
                      const canJump =
                        stepNum === 1 ||
                        (stepNum === 2 && Boolean(beauticianId)) ||
                        (stepNum === 3 && Boolean(beauticianId && date && time));

                      return (
                        <button
                          key={item}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          className={`booking-step ${
                            isActive ? "active" : isDone ? "done" : ""
                          }`}
                          onClick={() => {
                            if (canJump || stepNum < step) {
                              setStep(stepNum);
                            } else if (stepNum === 2 && !beauticianId) {
                              toast.info("Select a beauty expert first");
                            } else if (stepNum === 3 && (!date || !time)) {
                              toast.info("Select your date and time first");
                            }
                          }}
                        >
                          <span className="booking-step-number">
                            {isDone ? <Check size={12} /> : stepNum}
                          </span>
                          <span>{item.replace(/^\d+\.\s*/, "")}</span>
                        </button>
                      );
                    }
                  )}
                </div>

                {step === 1 && (
                  <>
                    <div className="booking-expert-header">
                      <div className="booking-expert-title-row">
                        <h2>
                          Meet Your <em>Beauty</em> Expert
                        </h2>
                        <span className="booking-heading-rule" aria-hidden="true" />
                      </div>
                      <p className="booking-subtitle">
                        Choose the professional who will take care of you.
                        Explore their profile before selecting.
                      </p>
                    </div>

                    <div className="beautician-carousel-wrap" ref={beauticianGridRef}>
                      {beauticianLoading ? (
                        <div className="booking-empty">
                          Loading our beauty professionals...
                        </div>
                      ) : beauticians.length === 0 ? (
                        <div className="booking-empty">
                          No beauticians available right now.
                        </div>
                      ) : (
                        <>
                          <div className="beautician-carousel">
                            {beauticians.length > beauticiansPerView && (
                              <button
                                type="button"
                                className="beautician-nav-btn beautician-prev"
                                onClick={handlePrevBeautician}
                                aria-label="Previous beauty experts"
                              >
                                <ChevronLeft size={20} />
                              </button>
                            )}

                            <div
                              className="beautician-viewport"
                              onTouchStart={handleBeauticianTouchStart}
                              onTouchEnd={handleBeauticianTouchEnd}
                            >
                              <div
                                className="beautician-track"
                                style={{
                                  "--beauticians-per-view": beauticiansPerView,
                                  transform: `translate3d(calc(-${safeBeauticianIndex} * (100% / var(--beauticians-per-view))), 0, 0)`,
                                }}
                              >
                                {beauticians.map((item) => (
                                  <div
                                    key={item._id}
                                    className="beautician-slide"
                                  >
                                    <button
                                      type="button"
                                      className={`beautician-card ${
                                        beauticianId === item._id
                                          ? "selected"
                                          : ""
                                      }`}
                                      onClick={() => setSelectedBeautician(item)}
                                    >
                                      <div className="beautician-image-wrap">
                                        {item.profileImage ? (
                                          <img
                                            src={item.profileImage}
                                            alt={item.name}
                                            className="beautician-avatar"
                                            onError={(e) => {
                                              e.currentTarget.style.display =
                                                "none";
                                              e.currentTarget.nextElementSibling.style.display =
                                                "flex";
                                            }}
                                          />
                                        ) : null}

                                        <div
                                          className="beautician-icon"
                                          style={{
                                            display: item.profileImage
                                              ? "none"
                                              : "flex",
                                          }}
                                        >
                                          {item.name
                                            ?.charAt(0)
                                            ?.toUpperCase() || "B"}
                                        </div>

                                        <span className="beautician-photo-label">
                                          Beauty Expert
                                        </span>

                                        {beauticianId === item._id && (
                                          <span className="beautician-selected-mark">
                                            <Check size={14} />
                                          </span>
                                        )}
                                      </div>

                                      <div className="beautician-content">
                                        <h3>{item.name}</h3>
                                        <span className="beautician-specialization">
                                          {item.specialization ||
                                            "Beauty Professional"}
                                        </span>

                                        <div className="beautician-card-bottom">
                                          <span className="beautician-experience">
                                            <BadgeCheck size={14} />
                                            <span>Verified Expert</span>
                                          </span>

                                          <span className="beautician-profile-btn">
                                            {beauticianId === item._id
                                              ? "Selected ✓"
                                              : "View Profile →"}
                                          </span>
                                        </div>
                                      </div>
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {beauticians.length > beauticiansPerView && (
                              <button
                                type="button"
                                className="beautician-nav-btn beautician-next"
                                onClick={handleNextBeautician}
                                aria-label="Next beauty experts"
                              >
                                <ChevronRight size={20} />
                              </button>
                            )}
                          </div>

                          {maxBeauticianIndex > 0 && (
                            <div
                              className="beautician-dots"
                              role="tablist"
                              aria-label="Beauty expert carousel pages"
                            >
                              {Array.from({
                                length: maxBeauticianIndex + 1,
                              }).map((_, idx) => (
                                <button
                                  key={idx}
                                  type="button"
                                  role="tab"
                                  aria-selected={idx === safeBeauticianIndex}
                                  aria-label={`Show beauty experts slide ${idx + 1}`}
                                  className={`beautician-dot ${
                                    idx === safeBeauticianIndex ? "active" : ""
                                  }`}
                                  onClick={() => setBeauticianIndex(idx)}
                                />
                              ))}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </>
                )}

                {step === 2 && (
                  <>
                    <div className="booking-expert-header">
                      <div className="booking-expert-title-row">
                        <h2>
                          Choose Your <em>Appointment</em> Time
                        </h2>
                        <span className="booking-heading-rule" aria-hidden="true" />
                      </div>
                      <p className="booking-subtitle">
                        Select a convenient date and available time slot for
                        your visit.
                      </p>
                    </div>

                    <div className="booking-field">
                      <label htmlFor="appointment-date">
                        <Calendar size={15} /> Appointment Date *
                      </label>
                      <input
                        id="appointment-date"
                        type="date"
                        value={date}
                        min={new Date().toLocaleDateString("en-CA")}
                        onChange={(e) => setDate(e.target.value)}
                        required
                      />
                    </div>

                    <div className="booking-field">
                      <label>
                        <Clock size={15} /> Available Time *
                      </label>
                      <div className="booking-time-grid">
                        {[
                          "10:00 AM",
                          "11:00 AM",
                          "12:00 PM",
                          "01:00 PM",
                          "02:00 PM",
                          "03:00 PM",
                          "04:00 PM",
                          "05:00 PM",
                        ].map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            className={`booking-time-pill ${
                              time === slot ? "selected" : ""
                            }`}
                            onClick={() => setTime(slot)}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {step === 3 && (
                  <>
                    <div className="booking-expert-header">
                      <div className="booking-expert-title-row">
                        <h2>
                          Your <em>Personal</em> Details
                        </h2>
                        <span className="booking-heading-rule" aria-hidden="true" />
                      </div>
                      <p className="booking-subtitle">
                        Just a few details to complete your appointment booking.
                      </p>
                    </div>

                    <form id="appointment-form" onSubmit={handleSubmit}>
                      <div className="booking-field">
                        <label htmlFor="booking-name">Full Name *</label>
                        <input
                          id="booking-name"
                          type="text"
                          placeholder="Enter your full name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          readOnly={isLoggedIn}
                          required
                        />
                      </div>

                      <div className="booking-field">
                        <label htmlFor="booking-email">Email Address *</label>
                        <input
                          id="booking-email"
                          type="email"
                          placeholder="Enter your email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          readOnly={isLoggedIn}
                          required
                        />
                      </div>

                      <div className="booking-field">
                        <label htmlFor="booking-phone">Phone Number *</label>
                        <input
                          id="booking-phone"
                          type="tel"
                          placeholder="10-digit mobile number"
                          value={phone}
                          maxLength={10}
                          onChange={(e) => setPhone(e.target.value)}
                          pattern="[6-9][0-9]{9}"
                          required
                        />
                      </div>

<div className="booking-field">
  <label>
    <Sparkles size={15} />
    Choose Payment Option *
  </label>

  <div className="booking-payment-options">
    <button
      type="button"
      className={`booking-payment-option ${
        paymentType === "Full" ? "selected" : ""
      }`}
      onClick={() => setPaymentType("Full")}
    >
      <span className="booking-payment-radio">
        {paymentType === "Full" && <Check size={12} />}
      </span>

      <span className="booking-payment-copy">
        <strong>Full Payment</strong>
        <small>Pay the complete amount now</small>
      </span>

      <strong className="booking-payment-amount">
        ₹{servicePrice.toLocaleString("en-IN")}
      </strong>
    </button>

    <button
      type="button"
      className={`booking-payment-option ${
        paymentType === "Advance" ? "selected" : ""
      }`}
      onClick={() => setPaymentType("Advance")}
    >
      <span className="booking-payment-radio">
        {paymentType === "Advance" && <Check size={12} />}
      </span>

      <span className="booking-payment-copy">
        <strong>20% Advance</strong>
        <small>Pay the remaining amount later</small>
      </span>

      <strong className="booking-payment-amount">
        ₹{advanceAmount.toLocaleString("en-IN")}
      </strong>
    </button>
  </div>
</div>


                    </form>
                  </>
                )}

                {/* STEP ACTIONS */}
                <div className="booking-step-actions">
                  {step > 1 && (
                    <button
                      type="button"
                      className="up-btn up-btn-outline"
                      onClick={() => setStep(step - 1)}
                    >
                      <ArrowLeft size={16} />
                      <span>Go Back</span>
                    </button>
                  )}

                  {step < 3 ? (
                    <button
                      type="button"
                      className="booking-dark-btn booking-next-btn"
                      onClick={handleContinue}
                      disabled={
                        (step === 1 &&
                          (beauticianLoading || !beauticians.length)) ||
                        (step === 2 && (!date || !time))
                      }
                    >
                      <span>
                        {step === 1
                          ? "Continue to Date & Time"
                          : "Continue to Your Details"}
                      </span>
                      <ArrowRight size={16} />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      form="appointment-form"
                      className="booking-dark-btn booking-next-btn"
                      disabled={booking || !service}
                    >
                      <span>
                        {booking ? "Booking..." : "Confirm Appointment"}
                      </span>
                      <ArrowRight size={16} />
                    </button>
                  )}
                </div>
              </section>
            </div>

            {/* RIGHT SECTION – APPOINTMENT SUMMARY */}
            <aside className="booking-form">
              <div className="booking-summary-heading">
                <LotusMark size={28} />
                <h2>Your Appointment</h2>
              </div>
              <p className="booking-subtitle">
                Everything you need, in one place.
              </p>

              <div className="service-feature">
                {serviceLoading ? (
                  <div className="service-feature-image" />
                ) : serviceImage ? (
                  <img
                    src={serviceImage}
                    alt={service?.serviceName}
                    className="service-feature-image"
                  />
                ) : (
                  <div className="service-feature-image service-feature-placeholder">
                    <Sparkles size={22} />
                  </div>
                )}

                <div className="service-feature-content">
                  <small>Your Selected Service</small>
                  <h3>
                    {serviceLoading
                      ? "Loading..."
                      : service?.serviceName || "Service not found"}
                  </h3>

                  {service?.category && (
                    <p className="service-description">
                      {typeof service.category === "object"
                        ? service.category.categoryName
                        : service.category}
                    </p>
                  )}

                  <div className="service-meta">
                    {service?.duration ? (
                      <span>
                        <Clock size={13} /> {service.duration}
                      </span>
                    ) : (
                      <span />
                    )}
                    {service?.price != null && (
                      <span className="service-price">
                        ₹{servicePrice.toLocaleString("en-IN")}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {service?.description && (
                <p className="service-description-full">
                  {service.description}
                </p>
              )}

              <div className="booking-summary">
                <div className="booking-summary-row">
                  <span>Service</span>
                  <strong>{service?.serviceName || "Not selected"}</strong>
                </div>

                <div className="booking-summary-row">
                  <span>Beautician</span>
                  <strong>
                    {selectedBeauticianData?.name || "Not selected"}
                  </strong>
                </div>

                <div className="booking-summary-row">
                  <span>Date</span>
                  <strong>{date || "Not selected"}</strong>
                </div>

                <div className="booking-summary-row">
                  <span>Time</span>
                  <strong>{time || "Not selected"}</strong>
                </div>

                <div className="booking-summary-row booking-summary-total">
  <span>Total Amount</span>
  <strong>
    ₹{servicePrice.toLocaleString("en-IN")}
  </strong>
</div>

<div className="booking-summary-row">
  <span>Payment Option</span>
  <strong>
    {paymentType === "Full" ? "Full Payment" : "20% Advance"}
  </strong>
</div>

<div className="booking-summary-row">
  <span>Pay Now</span>
  <strong className="booking-pay-now">
    ₹{payableAmount.toLocaleString("en-IN")}
  </strong>
</div>

{paymentType === "Advance" && (
  <div className="booking-summary-row">
    <span>Remaining Balance</span>
    <strong>
      ₹{remainingAmount.toLocaleString("en-IN")}
    </strong>
  </div>
)}
              </div>

              <button
                type="button"
                className="booking-confirm-main-btn"
                onClick={handleSummaryConfirm}
                disabled={booking || serviceLoading}
              >
                <Calendar size={17} />
                <span>{booking ? "Booking..." : "Confirm Appointment"}</span>
                <ArrowRight size={17} />
              </button>
            </aside>
          </div>
        </div>

        {/* BEAUTICIAN PROFILE POPUP */}
        {selectedBeautician && (
          <div
            className="beautician-overlay"
            ref={overlayRef}
            onClick={() => setSelectedBeautician(null)}
          >
            <div
              className="beautician-modal"
              ref={modalRef}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="modal-close"
                onClick={() => setSelectedBeautician(null)}
                aria-label="Close beautician profile"
              >
                <X size={18} />
              </button>

              <div className="modal-profile">
                <div className="modal-image-wrap">
                  {selectedBeautician.profileImage ? (
                    <img
                      src={selectedBeautician.profileImage}
                      alt={selectedBeautician.name}
                      className="modal-avatar"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="modal-avatar modal-fallback">
                      {selectedBeautician.name?.charAt(0)?.toUpperCase() || "B"}
                    </div>
                  )}
                </div>

                <span className="modal-tag">Elora Beauty Professional</span>
                <h2>{selectedBeautician.name}</h2>

                <p className="modal-specialization">
                  {selectedBeautician.specialization ||
                    "Specialization not provided"}
                </p>

                <div className="modal-details">
                  {selectedBeautician.experience != null && (
                    <div className="modal-info">
                      <span>Experience</span>
                      <strong>{selectedBeautician.experience} Years</strong>
                    </div>
                  )}

                  {selectedBeautician.qualification && (
                    <div className="modal-info">
                      <span>Qualification</span>
                      <strong>{selectedBeautician.qualification}</strong>
                    </div>
                  )}
                </div>

                {selectedBeautician.bio && (
                  <div className="modal-bio-section">
                    <h3 className="modal-section-heading">About</h3>
                    <p className="modal-bio">{selectedBeautician.bio}</p>
                  </div>
                )}

                {Array.isArray(selectedBeautician.skills) &&
                  selectedBeautician.skills.length > 0 && (
                    <div className="modal-skills">
                      <h4>Professional Skills</h4>
                      <div className="skill-list">
                        {selectedBeautician.skills.map((skill, index) => (
                          <span key={index}>{skill}</span>
                        ))}
                      </div>
                    </div>
                  )}

                <button
                  type="button"
                  className="up-btn up-btn-primary modal-select-btn"
                  onClick={handleSelectBeautician}
                >
                  Select This Beautician
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <style>{`
        .booking-page {
          min-height: 85vh;
          padding: clamp(24px, 3vw, 40px) 0 clamp(56px, 6vw, 84px);
          background:
            radial-gradient(circle at 0% 0%, rgba(214, 163, 84, 0.16) 0%, transparent 38%),
            radial-gradient(circle at 100% 100%, rgba(214, 163, 84, 0.16) 0%, transparent 38%),
            var(--up-bg);
          color: var(--text);
        }

        .booking-container {
          max-width: 1420px;
        }

        .booking-lotus-svg {
          color: #C79244;
          flex-shrink: 0;
        }

        /* LAYOUT */
        .booking-layout {
          display: grid;
          grid-template-columns: minmax(0, 1.52fr) minmax(320px, 0.85fr);
          gap: 28px;
          align-items: start;
        }

        .booking-left-col {
          display: flex;
          flex-direction: column;
          gap: 22px;
          min-width: 0;
        }

        .booking-service-picker {
          position: relative;
          z-index: 40;
          padding: 18px 22px 20px;
          border-radius: 20px;
          background: linear-gradient(135deg, #FBF0DF 0%, #F6E5CE 100%);
          border: 1px solid rgba(214, 163, 84, 0.45);
          box-shadow: 0 10px 26px rgba(94, 53, 23, 0.07);
        }

        html[data-theme="dark"] .booking-service-picker {
          background: var(--up-surface-soft);
        }

        .booking-picker-label-row {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-bottom: 11px;
        }

        .booking-picker-label-row label {
          font-family: var(--font-serif);
          font-size: 17px;
          font-weight: 600;
          color: var(--brown);
          margin: 0;
        }

        .booking-custom-dropdown {
          position: relative;
        }

        .booking-dropdown-trigger {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 13px 18px;
          border-radius: 999px;
          border: 1px solid rgba(214, 163, 84, 0.52);
          background: var(--up-surface);
          color: var(--brown);
          font-family: var(--font-sans);
          font-size: 15.5px;
          font-weight: 600;
          text-align: left;
          cursor: pointer;
          box-shadow: 0 6px 18px rgba(94, 53, 23, 0.07);
          transition: border-color 0.25s ease, box-shadow 0.25s ease, background-color 0.25s ease;
        }

        .booking-dropdown-trigger:hover:not(:disabled) {
          border-color: var(--gold);
          box-shadow: 0 8px 22px rgba(184, 121, 50, 0.14);
        }

        .booking-custom-dropdown.open .booking-dropdown-trigger {
          border-color: var(--gold);
          box-shadow: 0 0 0 3px rgba(214, 163, 84, 0.22);
        }

        .booking-dropdown-trigger:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .booking-trigger-left {
          display: flex;
          align-items: center;
          gap: 11px;
          min-width: 0;
        }

        .booking-trigger-text {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .booking-select-arrow {
          color: var(--brown);
          flex-shrink: 0;
          transition: transform 0.28s ease;
        }

        .booking-custom-dropdown.open .booking-select-arrow {
          transform: rotate(180deg);
        }

        .booking-dropdown-menu {
          position: absolute;
          top: calc(100% + 6px);
          left: 0;
          right: 0;
          max-height: 290px;
          overflow-y: auto;
          background: var(--up-surface);
          border: 1px solid rgba(214, 163, 84, 0.55);
          border-radius: 18px;
          box-shadow: 0 20px 44px rgba(59, 33, 20, 0.18);
          padding: 0;
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
          transform: translateY(-6px) scale(0.99);
          transform-origin: top center;
          transition: opacity 0.24s ease, transform 0.24s ease, visibility 0.24s ease;
          z-index: 140;
        }

        .booking-custom-dropdown.open .booking-dropdown-menu {
          opacity: 1;
          visibility: visible;
          pointer-events: auto;
          transform: translateY(0) scale(1);
        }

        .booking-dropdown-option {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 13px 22px;
          border: none;
          border-bottom: 1px solid rgba(214, 163, 84, 0.16);
          background: transparent;
          color: var(--brown);
          font-family: var(--font-sans);
          font-size: 15px;
          font-weight: 500;
          text-align: left;
          cursor: pointer;
          transition: background 0.2s ease, color 0.2s ease, padding-left 0.2s ease;
        }

        .booking-dropdown-option:last-child {
          border-bottom: none;
        }

        .booking-dropdown-option:hover:not(.selected) {
          background: rgba(214, 163, 84, 0.16);
          color: var(--primary-dark);
          padding-left: 26px;
        }

        html[data-theme="dark"] .booking-dropdown-option:hover:not(.selected) {
          color: var(--gold);
        }

        .booking-dropdown-option.selected {
          background: linear-gradient(135deg, #633419 0%, #4A2510 100%);
          color: #FFFDF9;
          font-weight: 600;
        }

        .booking-option-main {
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .booking-option-check {
          flex-shrink: 0;
          color: #F5DFBA;
        }

        .booking-section,
        .booking-form {
          background: var(--up-surface);
          border: 1px solid rgba(214, 163, 84, 0.35);
          border-radius: 24px;
          padding: clamp(20px, 2.8vw, 28px);
          box-shadow: var(--up-card-shadow);
        }

        .booking-form {
          position: sticky;
          top: 118px;
        }

        /* COMPACT STEP TABS */
        .booking-steps {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
          margin-bottom: 18px;
        }

        .booking-step {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 6px 13px;
          border-radius: 999px;
          border: 1px solid var(--border);
          background: var(--up-surface-soft);
          color: var(--muted);
          font-size: 12.5px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .booking-step-number {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          border: 1px solid var(--border);
          background: var(--up-surface);
          display: grid;
          place-items: center;
          font-size: 11px;
          flex-shrink: 0;
        }

        .booking-step.active {
          border-color: var(--gold);
          background: rgba(214, 163, 84, 0.16);
          color: var(--brown);
        }

        .booking-step.active .booking-step-number,
        .booking-step.done .booking-step-number {
          background: var(--up-gold-grad);
          border-color: transparent;
          color: #FFFDF9;
        }

        .booking-step.done {
          color: var(--primary);
        }

        /* EXPERT HEADER */
        .booking-expert-header {
          margin-bottom: 20px;
        }

        .booking-expert-title-row {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 6px;
        }

        .booking-section h2 {
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: clamp(24px, 2.5vw, 31px);
          font-weight: 600;
          margin: 0;
          white-space: nowrap;
        }

        .booking-section h2 em {
          font-style: normal;
          color: var(--primary);
        }

        .booking-heading-rule {
          flex: 1;
          height: 1px;
          background: linear-gradient(90deg, rgba(214, 163, 84, 0.65), transparent);
        }

        .booking-subtitle {
          color: var(--muted);
          font-size: 14.5px;
          line-height: 1.6;
          margin: 0;
        }

        /* BEAUTICIAN HORIZONTAL CAROUSEL */
        .beautician-carousel-wrap {
          position: relative;
        }

        .beautician-carousel {
          position: relative;
          padding-inline: 14px;
        }

        .beautician-viewport {
          overflow: hidden;
          margin-inline: -8px;
          padding-block: 8px 16px;
          touch-action: pan-y;
        }

        .beautician-track {
          display: flex;
          will-change: transform;
          transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .beautician-slide {
          flex: 0 0 calc(100% / var(--beauticians-per-view, 3));
          max-width: calc(100% / var(--beauticians-per-view, 3));
          padding-inline: 8px;
          display: flex;
        }

        .beautician-card {
          width: 100%;
          display: flex;
          flex-direction: column;
          padding: 0;
          border: 1px solid rgba(214, 163, 84, 0.45);
          border-radius: 18px;
          background: linear-gradient(180deg, var(--up-surface) 0%, var(--up-surface-soft) 100%);
          text-align: left;
          cursor: pointer;
          overflow: hidden;
          transition: var(--up-transition);
          box-shadow: 0 8px 24px rgba(94, 53, 23, 0.06);
        }

        .beautician-card:hover {
          transform: translateY(-4px);
          border-color: var(--gold);
          box-shadow: var(--up-card-shadow-hover);
        }

        .beautician-card.selected {
          border: 2px solid var(--primary);
          box-shadow: 0 12px 30px rgba(184, 121, 50, 0.24);
        }

        .beautician-image-wrap {
          height: 190px;
          padding: 9px 9px 0;
          position: relative;
          overflow: hidden;
        }

        .beautician-avatar {
          width: 100%;
          height: 100%;
          border-radius: 12px;
          object-fit: cover;
          object-position: top center;
          display: block;
          transition: transform 0.7s ease;
        }

        .beautician-card:hover .beautician-avatar {
          transform: scale(1.05);
        }

        .beautician-icon {
          width: 100%;
          height: 100%;
          border-radius: 12px;
          align-items: center;
          justify-content: center;
          background: var(--up-gold-grad);
          color: #FFFDF9;
          font-family: var(--font-serif);
          font-size: 46px;
        }

        .beautician-photo-label {
          position: absolute;
          top: 18px;
          left: 18px;
          padding: 4px 11px;
          border-radius: 999px;
          background: #5C3118;
          color: #FFF8EF;
          font-size: 11px;
          font-weight: 600;
          box-shadow: 0 4px 12px rgba(43, 23, 13, 0.25);
        }

        .beautician-selected-mark {
          position: absolute;
          top: 18px;
          right: 18px;
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: var(--primary);
          color: #FFFDF9;
          display: grid;
          place-items: center;
          box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
        }

        .beautician-content {
          padding: 14px 15px 15px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .beautician-content h3 {
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: 19px;
          font-weight: 700;
          margin: 0 0 3px;
        }

        .beautician-specialization {
          display: block;
          color: var(--primary);
          font-size: 13px;
          font-weight: 500;
          margin-bottom: 12px;
        }

        .beautician-card-bottom {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 10px;
          margin-top: auto;
          padding-top: 12px;
          border-top: 1px solid rgba(214, 163, 84, 0.25);
        }

        .beautician-experience {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: var(--muted);
          font-size: 12.5px;
          font-weight: 500;
        }

        .beautician-experience svg {
          color: #C79244;
          flex-shrink: 0;
        }

        .beautician-profile-btn {
          align-self: flex-end;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 6px 13px;
          border-radius: 999px;
          background: var(--up-surface-soft);
          border: 1px solid rgba(214, 163, 84, 0.55);
          color: var(--brown);
          font-size: 12px;
          font-weight: 600;
          transition: all 0.25s ease;
        }

        .beautician-card:hover .beautician-profile-btn,
        .beautician-card.selected .beautician-profile-btn {
          background: var(--up-gold-grad);
          color: #FFFDF9;
          border-color: transparent;
        }

        .beautician-nav-btn {
          position: absolute;
          top: 42%;
          transform: translateY(-50%);
          z-index: 4;
          width: 42px;
          height: 42px;
          border-radius: 50%;
          border: 1px solid var(--border);
          background: var(--up-surface);
          color: var(--brown);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 10px 24px var(--shadow);
          transition: all 0.3s ease;
        }

        .beautician-nav-btn:hover {
          background: var(--up-gold-grad);
          color: #FFFDF9;
          border-color: transparent;
          transform: translateY(-50%) scale(1.06);
        }

        .beautician-prev {
          left: -14px;
        }

        .beautician-next {
          right: -14px;
        }

        .beautician-dots {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          margin-top: 6px;
        }

        .beautician-dot {
          width: 9px;
          height: 9px;
          padding: 0;
          border: none;
          border-radius: 999px;
          background: var(--border);
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .beautician-dot.active {
          width: 24px;
          background: var(--primary);
        }

        .booking-empty {
          grid-column: 1 / -1;
          padding: 36px 20px;
          text-align: center;
          color: var(--muted);
          background: var(--up-surface-soft);
          border: 1px dashed var(--border);
          border-radius: 14px;
        }

        /* FIELDS & TIME SLOTS */
        .booking-field {
          margin-bottom: 18px;
        }

        .booking-field label {
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 14px;
          font-weight: 600;
          color: var(--brown);
          margin-bottom: 8px;
        }

        .booking-field input,
        .booking-field select {
          width: 100%;
          padding: 13px 15px;
          border-radius: 12px;
          border: 1px solid var(--border);
          background: var(--up-input-bg);
          color: var(--text);
          font-size: 15px;
          outline: none;
          transition: border-color 0.25s ease;
        }

        .booking-field input:focus {
          border-color: var(--gold);
        }

        .booking-field input:read-only {
          background: var(--up-surface-soft);
          color: var(--muted);
        }

        .booking-time-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 10px;
        }

        .booking-time-pill {
          padding: 11px 8px;
          border-radius: 11px;
          border: 1px solid var(--border);
          background: var(--up-surface-soft);
          color: var(--brown);
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .booking-time-pill:hover {
          border-color: var(--gold);
        }

        .booking-time-pill.selected {
          background: var(--up-gold-grad);
          color: #FFFDF9;
          border-color: transparent;
        }

        .booking-step-actions {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-top: 22px;
        }

        .booking-dark-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 13px 22px;
          border-radius: 999px;
          border: 1px solid rgba(214, 163, 84, 0.35);
          background: var(--up-coffee-grad);
          color: #FFF8EF;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          box-shadow: 0 10px 22px rgba(59, 33, 20, 0.2);
          transition: var(--up-transition);
        }

        .booking-dark-btn:hover:not(:disabled) {
          background: var(--up-gold-grad);
          color: #FFFDF9;
          transform: translateY(-2px);
        }

        .booking-dark-btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .booking-next-btn {
          flex: 1;
        }

        /* RIGHT APPOINTMENT SUMMARY */
        .booking-summary-heading {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 4px;
        }

        .booking-form h2 {
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: clamp(24px, 2.3vw, 29px);
          font-weight: 600;
          margin: 0;
        }

        .booking-form .booking-subtitle {
          margin-bottom: 18px;
        }

        .service-feature {
          display: grid;
          grid-template-columns: 98px 1fr;
          gap: 14px;
          padding: 12px;
          border-radius: 16px;
          background: linear-gradient(135deg, var(--up-surface) 0%, var(--up-surface-soft) 100%);
          border: 1px solid rgba(214, 163, 84, 0.42);
          margin-bottom: 14px;
        }

        .service-feature-image {
          width: 100%;
          height: 94px;
          border-radius: 12px;
          object-fit: cover;
          background: var(--champagne);
        }

        .service-feature-placeholder {
          display: grid;
          place-items: center;
          color: var(--primary);
        }

        .service-feature-content small {
          color: #B47A2D;
          font-size: 10.5px;
          font-weight: 700;
          letter-spacing: 0.9px;
          text-transform: uppercase;
        }

        .service-feature-content h3 {
          font-family: var(--font-sans);
          color: var(--brown);
          font-size: 18px;
          font-weight: 700;
          margin: 3px 0;
        }

        .service-description {
          color: var(--muted);
          font-size: 13px;
          margin: 0 0 8px;
        }

        .service-description-full {
          color: var(--brown);
          font-size: 14px;
          font-weight: 500;
          line-height: 1.55;
          margin: 0 0 16px;
        }

        .service-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          font-size: 13px;
          color: var(--muted);
        }

        .service-meta span {
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }

        .service-price {
          font-family: var(--font-sans);
          color: #B46E24;
          font-size: 17px;
          font-weight: 700;
        }

        .booking-summary {
          background: var(--up-surface-soft);
          border: 1px solid rgba(214, 163, 84, 0.35);
          border-radius: 16px;
          padding: 16px 18px;
          margin-bottom: 18px;
        }

        .booking-summary-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin: 9px 0;
          color: var(--muted);
          font-size: 14px;
        }

        .booking-summary-row strong {
          color: var(--brown);
          font-weight: 600;
          text-align: right;
        }

        .booking-summary-total {
          border-top: 1px solid rgba(214, 163, 84, 0.35);
          padding-top: 12px;
          margin-top: 12px;
          margin-bottom: 0;
          font-size: 15.5px;
          font-weight: 600;
          color: var(--brown);
        }

        .booking-summary-total strong {
          font-family: var(--font-sans);
          color: #B46E24;
          font-size: 20px;
          font-weight: 700;
        }

        .booking-confirm-main-btn {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 14px 24px;
          border-radius: 999px;
          border: 1.5px solid #D6A354;
          background: linear-gradient(135deg, #6E3A1C 0%, #4E2712 100%);
          color: #FFF8EF;
          font-size: 15.5px;
          font-weight: 600;
          cursor: pointer;
          box-shadow: 0 12px 26px rgba(59, 33, 20, 0.24);
          transition: var(--up-transition);
        }

        .booking-confirm-main-btn:hover:not(:disabled) {
          background: var(--up-gold-grad);
          color: #FFFDF9;
          transform: translateY(-2px);
          box-shadow: 0 16px 32px rgba(184, 121, 50, 0.3);
        }

        .booking-confirm-main-btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        html[data-theme="dark"] .booking-confirm-main-btn {
          background: var(--up-gold-grad);
          color: #1F140D;
        }

        /* MODAL */
        .beautician-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          background: rgba(24, 15, 10, 0.68);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
        }

        .beautician-modal {
          width: 100%;
          max-width: 430px;
          max-height: 90vh;
          overflow-y: auto;
          position: relative;
          background: var(--up-surface);
          border: 1px solid var(--border);
          border-radius: 22px;
          padding: 26px;
          box-shadow: var(--shadow-modal);
        }

        .modal-close {
          position: absolute;
          top: 14px;
          right: 14px;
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

        .modal-profile {
          text-align: center;
        }

        .modal-image-wrap {
          width: 92px;
          height: 92px;
          padding: 3px;
          border-radius: 50%;
          margin: 0 auto 12px;
          background: var(--up-gold-grad);
        }

        .modal-avatar {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          object-fit: cover;
        }

        .modal-fallback {
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--up-surface-soft);
          color: var(--primary);
          font-family: var(--font-serif);
          font-size: 30px;
        }

        .modal-tag {
          color: var(--primary);
          font-size: 10.5px;
          font-weight: 700;
          letter-spacing: 1.8px;
          text-transform: uppercase;
        }

        .modal-profile h2 {
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: 26px;
          margin: 8px 0;
        }

        .modal-specialization {
          display: inline-block;
          padding: 6px 14px;
          border-radius: 999px;
          background: var(--up-surface-soft);
          border: 1px solid var(--border);
          color: var(--primary);
          font-size: 12px;
          font-weight: 600;
          margin-bottom: 16px;
        }

        .modal-details {
          background: var(--up-surface-soft);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 4px 14px;
          margin-bottom: 14px;
        }

        .modal-info {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          padding: 10px 0;
          border-bottom: 1px solid var(--border);
          font-size: 13px;
        }

        .modal-info:last-child {
          border-bottom: none;
        }

        .modal-info span {
          color: var(--muted);
        }

        .modal-info strong {
          color: var(--brown);
        }

        .modal-bio-section,
        .modal-skills {
          text-align: left;
          margin-top: 14px;
        }

        .modal-section-heading,
        .modal-skills h4 {
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: 17px;
          margin: 0 0 8px;
        }

        .modal-bio {
          color: var(--muted);
          font-size: 13px;
          line-height: 1.65;
          padding: 12px;
          background: var(--up-surface-soft);
          border-left: 3px solid var(--gold);
          border-radius: 0 10px 10px 0;
          margin: 0;
        }

        .skill-list {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
        }

        .skill-list span {
          padding: 6px 12px;
          border-radius: 999px;
          background: var(--up-surface-soft);
          border: 1px solid var(--border);
          color: var(--brown);
          font-size: 11.5px;
        }

        .modal-select-btn {
          width: 100%;
          margin-top: 18px;
        }

        @media (max-width: 980px) {
          .booking-layout {
            grid-template-columns: 1fr;
          }

          .booking-form {
            position: static;
          }
        }

        @media (max-width: 580px) {
          .booking-section h2 {
            white-space: normal;
          }

          .booking-heading-rule {
            display: none;
          }

          .beautician-carousel {
            padding-inline: 10px;
          }

          .beautician-prev {
            left: -8px;
          }

          .beautician-next {
            right: -8px;
          }

          .beautician-nav-btn {
            width: 36px;
            height: 36px;
          }

          .booking-time-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .booking-step-actions {
            flex-direction: column;
          }

          .booking-step-actions > * {
            width: 100%;
          }

          .booking-step {
            font-size: 11.5px;
            gap: 6px;
            padding: 5px 10px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .beautician-track {
            transition: none;
          }
        }

/* ================= PAYMENT OPTIONS ================= */

.booking-payment-options {
  display: grid;
  gap: 12px;
  margin-top: 12px;
}

.booking-payment-option {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 15px;
  border: 1px solid rgba(214, 163, 84, 0.4);
  border-radius: 14px;
  background: var(--up-surface-soft);
  color: var(--brown);
  text-align: left;
  cursor: pointer;
  transition: all 0.25s ease;
}

.booking-payment-option:hover,
.booking-payment-option.selected {
  border-color: var(--gold);
  background: rgba(214, 163, 84, 0.12);
  box-shadow: 0 5px 16px rgba(94, 53, 23, 0.07);
}

.booking-payment-radio {
  width: 21px;
  height: 21px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border: 1px solid var(--gold);
  border-radius: 50%;
  color: white;
}

.booking-payment-option.selected .booking-payment-radio {
  background: var(--up-gold-grad);
  border-color: transparent;
}

.booking-payment-copy {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}

.booking-payment-copy strong {
  font-size: 14px;
}

.booking-payment-copy small {
  color: var(--muted);
  font-size: 12px;
}

.booking-payment-amount,
.booking-pay-now {
  color: #B46E24 !important;
  font-size: 15px;
  font-weight: 700;
}

      `}</style>
    </>
  );
}

export default BookAppointment;
