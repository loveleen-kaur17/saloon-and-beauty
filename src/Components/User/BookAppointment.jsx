import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import gsap from "gsap";
import Lenis from "lenis";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Sparkles,
  X,
} from "lucide-react";

import {
  addappointment,
  AllServices,
  SingleService,
  GetAllInstructors,
} from "../../services/AdminService";

import { toast } from "react-toastify";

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

  const beauticianGridRef = useRef(null);
  const overlayRef = useRef(null);
  const modalRef = useRef(null);

  // Smooth scrolling with Lenis (respects reduced motion)
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReduced) return undefined;

    const lenis = new Lenis({
      duration: 1.0,
      smoothWheel: true,
    });

    let frame;
    const animate = (timeVal) => {
      lenis.raf(timeVal);
      frame = requestAnimationFrame(animate);
    };

    frame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, []);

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

  // Also load service list so user can switch services if desired when no :id
  useEffect(() => {
    if (id) return;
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
  }, [id]);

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

    toast.success("Beautician selected!");
  };

  // Save booking details before login
  const savePendingBooking = () => {
    const bookingData = {
      name,
      email,
      phone,
      date,
      time,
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

  // Book appointment
  const handleSubmit = async (e) => {
    e.preventDefault();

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
      return;
    }

    if (!/^[6-9][0-9]{9}$/.test(phone)) {
      toast.error("Enter valid 10 digit phone number");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      savePendingBooking();
      toast.info("Please login to confirm your appointment");
      nav("/login");
      return;
    }

    try {
      setBooking(true);

      const data = {
        name,
        phone,
        serviceId: service._id,
        serviceName: service.serviceName,
        servicePrice: Number(service.price || 0),
        beauticianId,
        date,
        time,
      };

      const res = await addappointment(data);

      if (res.data?.success) {
        toast.success("Appointment booked successfully!");

        sessionStorage.removeItem("pendingBooking");
        sessionStorage.removeItem("bookingRedirect");

        setPhone("");
        setDate("");
        setTime("");
        setBeauticianId("");

        nav("/");
      } else {
        toast.error(res.data?.message || "Appointment not added");
      }
    } catch (error) {
      console.log("Booking Error:", error);

      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Something went wrong!"
      );
    } finally {
      setBooking(false);
    }
  };

  const serviceImage =
    service?.image ||
    service?.serviceImage ||
    service?.imageUrl ||
    "";

  const servicePrice = Number(service?.price || 0);

  const selectedBeauticianData = beauticians.find(
    (item) => item._id === beauticianId
  );

  return (
    <>
      <main className="booking-page">
        <div className="up-container">
          <header className="booking-title">
            <span className="up-eyebrow">
              <span className="up-eyebrow-line" />
              Elora Appointment Studio
              <span className="up-eyebrow-line" />
            </span>

            <h1 className="up-heading">
              A Moment of <em>Beauty.</em>
            </h1>

            <p className="up-subtitle">
              Your personal beauty experience begins here. Choose your expert,
              time and treatment.
            </p>
          </header>

          {/* STEP NAVIGATION */}
          <div className="booking-steps">
            {["Your Expert", "Your Time", "Your Details"].map(
              (item, index) => (
                <div
                  className={`booking-step ${
                    step === index + 1
                      ? "active"
                      : step > index + 1
                        ? "done"
                        : ""
                  }`}
                  key={item}
                >
                  <span className="booking-step-number">
                    {step > index + 1 ? <Check size={14} /> : index + 1}
                  </span>
                  <span>{item}</span>
                  {index !== 2 && <span className="booking-step-line" />}
                </div>
              )
            )}
          </div>

          <div className="booking-layout">
            {/* LEFT SECTION */}
            <section className="booking-section">
              {!id && allServices.length > 0 && (
                <div className="booking-service-picker">
                  <label htmlFor="service-select">Selected Service</label>
                  <select
                    id="service-select"
                    value={service?._id || ""}
                    onChange={(e) => {
                      const picked = allServices.find(
                        (s) => s._id === e.target.value
                      );
                      setService(picked || null);
                    }}
                  >
                    {allServices.map((srv) => (
                      <option key={srv._id} value={srv._id}>
                        {srv.serviceName} — ₹
                        {Number(srv.price || 0).toLocaleString("en-IN")}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {step === 1 && (
                <>
                  <h2>Meet Your Beauty Expert</h2>
                  <p className="booking-subtitle">
                    Choose the professional who will take care of you. Explore
                    their profile before selecting.
                  </p>

                  <div className="beautician-cards" ref={beauticianGridRef}>
                    {beauticianLoading ? (
                      <div className="booking-empty">
                        Loading our beauty professionals...
                      </div>
                    ) : beauticians.length === 0 ? (
                      <div className="booking-empty">
                        No beauticians available right now.
                      </div>
                    ) : (
                      beauticians.map((item) => (
                        <button
                          type="button"
                          key={item._id}
                          className={`beautician-card ${
                            beauticianId === item._id ? "selected" : ""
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
                                  e.currentTarget.style.display = "none";
                                  e.currentTarget.nextElementSibling.style.display =
                                    "flex";
                                }}
                              />
                            ) : null}

                            <div
                              className="beautician-icon"
                              style={{
                                display: item.profileImage ? "none" : "flex",
                              }}
                            >
                              {item.name?.charAt(0)?.toUpperCase() || "B"}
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
                              {item.specialization || "Beauty Professional"}
                            </span>

                            <div className="beautician-card-bottom">
                              <span className="beautician-experience">
                                <Sparkles size={12} />{" "}
                                {item.experience
                                  ? `${item.experience} Years Exp.`
                                  : "Verified Expert"}
                              </span>

                              <span className="beautician-profile-link">
                                {beauticianId === item._id
                                  ? "Selected ✓"
                                  : "View Profile →"}
                              </span>
                            </div>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <h2>Choose Your Appointment Time</h2>
                  <p className="booking-subtitle">
                    Select a convenient date and time for your visit.
                  </p>

                  <div className="booking-field">
                    <label>
                      <Calendar size={14} /> Appointment Date *
                    </label>
                    <input
                      type="date"
                      value={date}
                      min={new Date().toLocaleDateString("en-CA")}
                      onChange={(e) => setDate(e.target.value)}
                      required
                    />
                  </div>

                  <div className="booking-field">
                    <label>
                      <Clock size={14} /> Available Time *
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
                  <h2>Your Personal Details</h2>
                  <p className="booking-subtitle">
                    Just a few details to complete your appointment.
                  </p>

                  <form id="appointment-form" onSubmit={handleSubmit}>
                    <div className="booking-field">
                      <label>Full Name *</label>
                      <input
                        type="text"
                        placeholder="Enter your full name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        readOnly={isLoggedIn}
                        required
                      />
                    </div>

                    <div className="booking-field">
                      <label>Email Address *</label>
                      <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        readOnly={isLoggedIn}
                        required
                      />
                    </div>

                    <div className="booking-field">
                      <label>Phone Number *</label>
                      <input
                        type="tel"
                        placeholder="10-digit mobile number"
                        value={phone}
                        maxLength={10}
                        onChange={(e) => setPhone(e.target.value)}
                        pattern="[6-9][0-9]{9}"
                        required
                      />
                    </div>
                  </form>
                </>
              )}

              {/* STEP BUTTONS */}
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
                    className="up-btn up-btn-primary booking-next-btn"
                    onClick={handleContinue}
                    disabled={
                      (step === 1 &&
                        (beauticianLoading || !beauticians.length)) ||
                      (step === 2 && (!date || !time))
                    }
                  >
                    <span>Continue</span>
                    <ArrowRight size={16} />
                  </button>
                ) : (
                  <button
                    type="submit"
                    form="appointment-form"
                    className="up-btn up-btn-primary booking-next-btn"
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

            {/* RIGHT SUMMARY */}
            <aside className="booking-form">
              <h2>Your Appointment</h2>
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
                  <div className="service-feature-image" />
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
                    {service?.duration && (
                      <span>
                        <Clock size={12} /> {service.duration}
                      </span>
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

              {selectedBeauticianData && (
                <div className="selected-beautician-summary">
                  {selectedBeauticianData.profileImage ? (
                    <img
                      src={selectedBeauticianData.profileImage}
                      alt={selectedBeauticianData.name}
                    />
                  ) : (
                    <div className="summary-avatar-fallback">
                      {selectedBeauticianData.name?.charAt(0)?.toUpperCase()}
                    </div>
                  )}

                  <div>
                    <small>Your Beauty Expert</small>
                    <strong>{selectedBeauticianData.name}</strong>
                    <small>{selectedBeauticianData.specialization}</small>
                  </div>
                </div>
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
                  <strong>₹{servicePrice.toLocaleString("en-IN")}</strong>
                </div>
              </div>

              <p className="booking-confirm-note">
                Your appointment will be confirmed after successful submission.
              </p>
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
          padding: clamp(32px, 4vw, 54px) 0 clamp(56px, 6vw, 84px);
          background: var(--up-hero-grad);
          color: var(--text);
        }

        .booking-title {
          text-align: center;
          max-width: 640px;
          margin: 0 auto 32px;
        }

        .booking-title .up-heading {
          font-size: clamp(32px, 4vw, 48px);
        }

        /* STEPS */
        .booking-steps {
          max-width: 660px;
          margin: 0 auto 36px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .booking-step {
          display: flex;
          align-items: center;
          gap: 10px;
          color: var(--muted);
          font-size: 13px;
          font-weight: 600;
        }

        .booking-step-number {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: 1px solid var(--border);
          background: var(--up-surface);
          display: grid;
          place-items: center;
          font-size: 13px;
          flex-shrink: 0;
        }

        .booking-step.active,
        .booking-step.done {
          color: var(--primary);
        }

        .booking-step.active .booking-step-number,
        .booking-step.done .booking-step-number {
          background: var(--up-gold-grad);
          border-color: transparent;
          color: #FFFDF9;
        }

        .booking-step-line {
          width: 52px;
          height: 1px;
          background: var(--border);
          margin: 0 12px;
        }

        /* LAYOUT */
        .booking-layout {
          display: grid;
          grid-template-columns: 1.35fr 0.85fr;
          gap: 26px;
          align-items: start;
        }

        .booking-section,
        .booking-form {
          background: var(--up-surface);
          border: 1px solid var(--border);
          border-radius: 22px;
          padding: clamp(20px, 3vw, 30px);
          box-shadow: var(--up-card-shadow);
        }

        .booking-form {
          position: sticky;
          top: 120px;
        }

        .booking-section h2,
        .booking-form h2 {
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: 26px;
          font-weight: 600;
          margin: 0 0 6px;
        }

        .booking-subtitle {
          color: var(--muted);
          font-size: 14px;
          line-height: 1.65;
          margin: 0 0 22px;
        }

        .booking-service-picker {
          margin-bottom: 22px;
          padding: 14px 16px;
          border-radius: 14px;
          background: var(--up-surface-soft);
          border: 1px solid var(--border);
        }

        .booking-service-picker label {
          display: block;
          font-size: 12px;
          font-weight: 700;
          color: var(--primary);
          text-transform: uppercase;
          letter-spacing: 0.8px;
          margin-bottom: 8px;
        }

        .booking-service-picker select {
          width: 100%;
          padding: 11px 14px;
          border-radius: 10px;
          border: 1px solid var(--border);
          background: var(--up-input-bg);
          color: var(--text);
          font-size: 14px;
          outline: none;
        }

        /* BEAUTICIAN CARDS */
        .beautician-cards {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px;
        }

        .beautician-card {
          padding: 0;
          border: 1px solid var(--border);
          border-radius: 18px;
          background: var(--up-surface-soft);
          text-align: left;
          cursor: pointer;
          overflow: hidden;
          transition: var(--up-transition);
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
          height: 215px;
          position: relative;
          overflow: hidden;
          background: var(--champagne);
        }

        .beautician-avatar {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: top center;
          display: block;
          transition: transform 0.7s ease;
        }

        .beautician-card:hover .beautician-avatar {
          transform: scale(1.06);
        }

        .beautician-icon {
          width: 100%;
          height: 100%;
          align-items: center;
          justify-content: center;
          background: var(--up-gold-grad);
          color: #FFFDF9;
          font-family: var(--font-serif);
          font-size: 48px;
        }

        .beautician-photo-label {
          position: absolute;
          top: 12px;
          left: 12px;
          padding: 5px 11px;
          border-radius: 999px;
          background: rgba(43, 23, 13, 0.72);
          color: #FFF8EF;
          font-size: 10.5px;
          font-weight: 600;
          backdrop-filter: blur(6px);
        }

        .beautician-selected-mark {
          position: absolute;
          top: 12px;
          right: 12px;
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: var(--primary);
          color: #FFFDF9;
          display: grid;
          place-items: center;
        }

        .beautician-content {
          padding: 16px;
        }

        .beautician-content h3 {
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: 19px;
          margin: 0 0 4px;
        }

        .beautician-specialization {
          display: block;
          color: var(--primary);
          font-size: 12.5px;
          font-weight: 600;
        }

        .beautician-card-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-top: 12px;
          padding-top: 10px;
          border-top: 1px solid var(--border);
        }

        .beautician-experience {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: var(--muted);
          font-size: 12px;
        }

        .beautician-profile-link {
          color: var(--primary);
          font-size: 12px;
          font-weight: 700;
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
          font-size: 13px;
          font-weight: 600;
          color: var(--brown);
          margin-bottom: 8px;
        }

        .booking-field input,
        .booking-field select {
          width: 100%;
          padding: 13px 15px;
          border-radius: 11px;
          border: 1px solid var(--border);
          background: var(--up-input-bg);
          color: var(--text);
          font-size: 14px;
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
          margin-top: 26px;
        }

        .booking-next-btn {
          flex: 1;
        }

        /* SUMMARY */
        .service-feature {
          display: grid;
          grid-template-columns: 105px 1fr;
          gap: 14px;
          padding: 12px;
          border-radius: 14px;
          background: var(--up-surface-soft);
          border: 1px solid var(--border);
          margin-bottom: 14px;
        }

        .service-feature-image {
          width: 100%;
          height: 98px;
          border-radius: 10px;
          object-fit: cover;
          background: var(--champagne);
        }

        .service-feature-content small {
          color: var(--primary);
          font-size: 10.5px;
          font-weight: 700;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .service-feature-content h3 {
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: 18px;
          margin: 4px 0;
        }

        .service-description {
          color: var(--muted);
          font-size: 12.5px;
          margin: 0 0 6px;
        }

        .service-description-full {
          color: var(--muted);
          font-size: 13px;
          line-height: 1.6;
          margin: 0 0 16px;
        }

        .service-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          font-size: 12.5px;
          color: var(--muted);
        }

        .service-meta span {
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .service-price {
          font-family: var(--font-serif);
          color: var(--primary);
          font-size: 18px;
          font-weight: 700;
        }

        .selected-beautician-summary {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px;
          border-radius: 12px;
          background: var(--up-surface-soft);
          border: 1px solid var(--border);
          margin-bottom: 16px;
        }

        .selected-beautician-summary img,
        .summary-avatar-fallback {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          object-fit: cover;
          flex-shrink: 0;
        }

        .summary-avatar-fallback {
          background: var(--up-gold-grad);
          color: #FFFDF9;
          display: grid;
          place-items: center;
          font-family: var(--font-serif);
          font-size: 18px;
        }

        .selected-beautician-summary small {
          display: block;
          color: var(--muted);
          font-size: 11px;
        }

        .selected-beautician-summary strong {
          display: block;
          color: var(--brown);
          font-family: var(--font-serif);
          font-size: 16px;
        }

        .booking-summary {
          background: var(--up-surface-soft);
          border: 1px solid var(--border);
          border-radius: 14px;
          padding: 16px;
          margin-bottom: 14px;
        }

        .booking-summary-row {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          margin: 8px 0;
          color: var(--muted);
          font-size: 13px;
        }

        .booking-summary-row strong {
          color: var(--brown);
          text-align: right;
        }

        .booking-summary-total {
          border-top: 1px solid var(--border);
          padding-top: 12px;
          margin-top: 12px;
          font-size: 14px;
        }

        .booking-summary-total strong {
          font-family: var(--font-serif);
          color: var(--primary);
          font-size: 22px;
        }

        .booking-confirm-note {
          color: var(--muted);
          font-size: 12.5px;
          margin: 0;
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

        @media (max-width: 920px) {
          .booking-layout {
            grid-template-columns: 1fr;
          }

          .booking-form {
            position: static;
          }
        }

        @media (max-width: 580px) {
          .beautician-cards {
            grid-template-columns: 1fr;
          }

          .booking-time-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .booking-step-line {
            width: 18px;
            margin: 0 6px;
          }

          .booking-step {
            font-size: 11.5px;
            gap: 6px;
          }
        }
      `}</style>
    </>
  );
}

export default BookAppointment;
