
import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import gsap from "gsap";
import Lenis from "lenis";

import {
  addappointment,
  SingleService,
  GetAllInstructors
} from "../../services/AdminService";

import { toast } from "react-toastify";

function BookAppointment() {
  const nav = useNavigate();
  const { id } = useParams();

  const isLoggedIn = Boolean(localStorage.getItem("token"));

  const [service, setService] = useState(null);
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

  // Smooth scrolling with Lenis
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true
    });

    let frame;

    const animate = (time) => {
      lenis.raf(time);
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

  // Fetch selected service
  useEffect(() => {
    const fetchService = async () => {
      try {
        setServiceLoading(true);

        const res = await SingleService({ _id: id });

        if (res.data.success) {
          let serviceData = res.data.data;

          if (Array.isArray(serviceData)) {
            serviceData = serviceData[0];
          }

          setService(serviceData || null);
        } else {
          setService(null);
          toast.error("Service not found");
        }

      } catch (error) {
        console.log("Service Error:", error);
        setService(null);
        toast.error("Unable to load service");

      } finally {
        setServiceLoading(false);
      }
    };

    if (id) {
      fetchService();
    } else {
      setServiceLoading(false);
    }
  }, [id]);

  // Fetch beauticians
  useEffect(() => {
    const fetchBeauticians = async () => {
      try {
        setBeauticianLoading(true);

        const res = await GetAllInstructors();

        if (res.data.success) {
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

  // GSAP card animation
  useEffect(() => {
    if (!beauticianGridRef.current || beauticians.length === 0) {
      return;
    }

    const cards = beauticianGridRef.current.querySelectorAll(
      ".beautician-card"
    );

    const animation = gsap.fromTo(
      cards,
      {
        opacity: 0,
        y: 40,
        scale: 0.9,
        rotateX: 8
      },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        rotateX: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: "power3.out"
      }
    );

    return () => animation.kill();
  }, [beauticians]);

  // Profile popup animation
  useEffect(() => {
    if (!selectedBeautician) return;

    const timeline = gsap.timeline();

    if (overlayRef.current && modalRef.current) {
      timeline.fromTo(
        overlayRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.3 }
      );

      timeline.fromTo(
        modalRef.current,
        {
          opacity: 0,
          scale: 0.85,
          y: 40
        },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.55,
          ease: "back.out(1.5)"
        },
        "-=0.1"
      );
    }

    return () => timeline.kill();
  }, [selectedBeautician]);

  // 3D card tilt
  const handleCardMove = (e) => {
    const card = e.currentTarget;

    const rect = card.getBoundingClientRect();

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -5;
    const rotateY = ((x - centerX) / centerX) * 5;

    gsap.to(card, {
      rotateX,
      rotateY,
      scale: 1.025,
      duration: 0.3,
      ease: "power2.out"
    });
  };

  const handleCardLeave = (e) => {
    gsap.to(e.currentTarget, {
      rotateX: 0,
      rotateY: 0,
      scale: 1,
      duration: 0.5,
      ease: "power3.out"
    });
  };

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
      step
    };

    sessionStorage.setItem(
      "pendingBooking",
      JSON.stringify(bookingData)
    );

    sessionStorage.setItem(
      "bookingRedirect",
      `/bookappointment/${id}`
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

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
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
        time
      };

      const res = await addappointment(data);

      if (res.data.success) {
        toast.success("Appointment booked successfully!");

        sessionStorage.removeItem("pendingBooking");
        sessionStorage.removeItem("bookingRedirect");

        setPhone("");
        setDate("");
        setTime("");
        setBeauticianId("");

        nav("/");
      } else {
        toast.error(res.data.message || "Appointment not added");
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
      <style>{`

/* MAIN PAGE */

.booking-page {
  min-height: 100vh;
  padding: 45px 5%;
  background:
    radial-gradient(circle at 10% 15%, #eadbc6 0%, transparent 30%),
    #faf5ed;
  color: #49372b;
  font-family: Arial, sans-serif;
}

.booking-title {
  text-align: center;
  margin-bottom: 42px;
}

.booking-title span {
  color: #a77943;
  font-size: 11px;
  letter-spacing: 3px;
}

.booking-title h1 {
  font: 500 48px Georgia, serif;
  margin: 13px 0;
  color: #49372b;
}

.booking-title p {
  color: #81766c;
  font-size: 14px;
  line-height: 1.7;
}

/* STEP NAVIGATION */

.booking-steps {
  max-width: 700px;
  margin: 0 auto 38px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.booking-step {
  display: flex;
  align-items: center;
  gap: 9px;
  color: #a99a89;
  font-size: 11px;
  letter-spacing: 1px;
}

.booking-step-number {
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  border: 1px solid #d8c5ac;
  border-radius: 50%;
  font-size: 12px;
}

.booking-step.active {
  color: #94652f;
  font-weight: 700;
}

.booking-step.active .booking-step-number {
  background: #a77943;
  border-color: #a77943;
  color: white;
}

.booking-step-line {
  height: 1px;
  width: 55px;
  background: #dfcfbb;
  margin: 0 13px;
}

/* LAYOUT */

.booking-layout {
  max-width: 1200px;
  margin: auto;
  display: grid;
  grid-template-columns: 1.4fr 0.85fr;
  gap: 25px;
  align-items: start;
}

.booking-section,
.booking-form {
  background: #fffdf9;
  border: 1px solid #eadbc9;
  border-radius: 20px;
  padding: 27px;
  box-shadow: 0 15px 40px #5744380c;
}

.booking-form {
  position: sticky;
  top: 100px;
}

.booking-section h2,
.booking-form h2 {
  font: 500 27px Georgia, serif;
  color: #49372b;
  margin: 0 0 9px;
}

.booking-subtitle {
  color: #81766c;
  font-size: 13px;
  line-height: 1.7;
  margin-bottom: 23px;
}

/* SERVICE CARD */

.service-feature {
  display: grid;
  grid-template-columns: 125px 1fr;
  gap: 17px;
  padding: 13px;
  background: #f8f0e5;
  border: 1px solid #eadbc9;
  border-radius: 14px;
  margin-bottom: 23px;
}

.service-feature-image {
  width: 100%;
  height: 115px;
  object-fit: cover;
  border-radius: 10px;
  background: #e8d8c3;
}

.service-feature-content {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
}

.service-feature-content small {
  color: #a77943;
  letter-spacing: 1.5px;
  font-size: 9px;
  margin-bottom: 7px;
}

.service-feature-content h3 {
  color: #49372b;
  font: 500 21px Georgia, serif;
  margin: 0 0 6px;
  overflow-wrap: anywhere;
}

.service-description {
  color: #81766c;
  font-size: 11px;
  line-height: 1.5;
  margin: 0 0 8px;
}

.service-meta {
  display: flex;
  gap: 13px;
  flex-wrap: wrap;
  font-size: 11px;
  color: #80582e;
}

.service-price {
  color: #87531f;
  font: 500 19px Georgia, serif;
}

/* BEAUTICIAN CARDS */

.beautician-cards {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
  perspective: 1200px;
}

.beautician-card {
  position: relative;
  overflow: hidden;
  width: 100%;
  padding: 0;
  border: 1px solid #e8d9c6;
  border-radius: 17px;
  background: #fffaf3;
  text-align: left;
  cursor: pointer;
  transform-style: preserve-3d;
  transition: border-color .3s, box-shadow .3s;
}

.beautician-card:hover {
  border-color: #b89462;
  box-shadow: 0 20px 40px #57443825;
}

.beautician-card.selected {
  border: 2px solid #b89462;
  box-shadow: 0 12px 30px #b8946235;
}

.beautician-image-wrap {
  height: 220px;
  position: relative;
  overflow: hidden;
  background: linear-gradient(145deg, #f2e5d2, #d8c1a2);
}

.beautician-avatar {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  transition: transform .8s ease;
}

.beautician-card:hover .beautician-avatar {
  transform: scale(1.1);
}

.beautician-image-wrap::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    #2c21131c 5%,
    transparent 35%,
    #21170aab 100%
  );
  pointer-events: none;
}

.beautician-icon {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #76542f;
  font: 500 48px Georgia, serif;
}

.beautician-photo-label {
  position: absolute;
  top: 13px;
  left: 13px;
  z-index: 2;
  color: white;
  background: #3a2b1d75;
  padding: 7px 10px;
  border-radius: 30px;
  font-size: 8px;
  letter-spacing: 1px;
  backdrop-filter: blur(8px);
}

.beautician-selected-mark {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 2;
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #b89462;
  color: white;
}

.beautician-content {
  padding: 16px;
}

.beautician-content h3 {
  font: 500 20px Georgia, serif;
  color: #49372b;
  margin: 0 0 7px;
}

.beautician-specialization {
  color: #a77943;
  font-size: 11px;
  line-height: 1.5;
  display: block;
  min-height: 18px;
}

.beautician-card-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  margin-top: 13px;
  padding-top: 11px;
  border-top: 1px solid #eee1d1;
}

.beautician-experience {
  font-size: 10px;
  color: #806b58;
}

.beautician-profile-link {
  color: #95652f;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: .5px;
  white-space: nowrap;
}

.booking-empty {
  grid-column: 1 / -1;
  padding: 30px;
  text-align: center;
  color: #81766c;
  background: #faf5ed;
  border: 1px dashed #dfcbb1;
  border-radius: 12px;
}

/* DATE AND TIME */

.booking-field {
  margin-bottom: 18px;
}

.booking-field label {
  display: block;
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 8px;
  color: #574438;
}

.booking-field input,
.booking-field select {
  width: 100%;
  box-sizing: border-box;
  padding: 13px;
  border: 1px solid #eadbc9;
  border-radius: 9px;
  outline: none;
  background: #fffefa;
  color: #49372b;
  font-size: 13px;
}

.booking-field input:focus,
.booking-field select:focus {
  border-color: #b78143;
}

.booking-field input:read-only {
  background: #f8f1e8;
  color: #76695e;
}

.booking-field input[type="date"] {
  color-scheme: light;
}

/* SELECTED SUMMARY */

.selected-beautician-summary {
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 12px;
  background: #f8f0e5;
  border: 1px solid #eadbc9;
  border-radius: 12px;
  margin-bottom: 18px;
}

.selected-beautician-summary img {
  width: 48px;
  height: 48px;
  object-fit: cover;
  border-radius: 50%;
}

.selected-beautician-summary strong {
  display: block;
  color: #87531f;
  font-family: Georgia, serif;
  font-size: 15px;
}

.selected-beautician-summary small {
  color: #81766c;
  font-size: 10px;
}

.booking-summary {
  background: #f8eddd;
  border: 1px solid #eadbc9;
  border-radius: 12px;
  padding: 15px;
  margin: 20px 0;
}

.booking-summary-row {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  margin: 7px 0;
  color: #806b58;
  font-size: 12px;
}

.booking-summary-row strong {
  color: #87531f;
  text-align: right;
}

.booking-summary-total {
  border-top: 1px solid #dfcbb1;
  padding-top: 12px;
  margin-top: 12px;
  font-size: 14px;
}

.booking-summary-total strong {
  font: 500 21px Georgia, serif;
  color: #87531f;
}

/* BUTTONS */

.booking-button {
  width: 100%;
  padding: 15px;
  border: none;
  border-radius: 30px;
  background: #a77943;
  color: white;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: .6px;
  cursor: pointer;
  transition: .3s;
}

.booking-button:hover {
  background: #76502c;
  transform: translateY(-2px);
  box-shadow: 0 10px 22px #a7794330;
}

.booking-button:disabled {
  opacity: .6;
  cursor: not-allowed;
  transform: none;
}

.back-button {
  width: 100%;
  padding: 13px;
  border: 1px solid #d9c5ab;
  border-radius: 30px;
  background: transparent;
  color: #80582e;
  cursor: pointer;
  margin-bottom: 10px;
}

/* PROFILE POPUP */

.beautician-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: rgba(37, 28, 21, .65);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
}

.beautician-modal {
  width: 100%;
  max-width: 400px;
  max-height: 88vh;
  overflow-y: auto;
  position: relative;
  background: #fffaf3;
  border: 1px solid #ead9c2;
  border-radius: 20px;
  padding: 24px;
  box-shadow: 0 20px 60px #1e140a35;
}

.modal-close {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 32px;
  height: 32px;
  border: 1px solid #eadbc9;
  border-radius: 50%;
  background: #f5eadb;
  color: #574438;
  font-size: 21px;
  cursor: pointer;
}

.modal-profile {
  text-align: center;
}

.modal-image-wrap {
  width: 90px;
  height: 90px;
  padding: 3px;
  border-radius: 50%;
  margin: 0 auto 13px;
  background: linear-gradient(135deg, #b89462, #ead8bd, #a77943);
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
  background: #f1e2ce;
  color: #87531f;
  font-size: 30px;
}

.modal-tag {
  color: #a77943;
  font-size: 9px;
  letter-spacing: 1.8px;
}

.modal-profile h2 {
  font: 500 25px Georgia, serif;
  color: #574438;
  margin: 9px 0;
}

.modal-specialization {
  display: inline-block;
  color: #95652f;
  background: #f4eadc;
  border: 1px solid #eadbc9;
  padding: 6px 12px;
  border-radius: 30px;
  font-size: 11px;
  margin-bottom: 15px;
}

.modal-details {
  background: #fffdf9;
  border: 1px solid #eee1d1;
  border-radius: 11px;
  padding: 3px 13px;
  margin-top: 5px;
}

.modal-info {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 11px 0;
  border-bottom: 1px solid #eee5d9;
  text-align: left;
  font-size: 12px;
}

.modal-info:last-child {
  border-bottom: none;
}

.modal-info span {
  color: #8b7b6d;
}

.modal-info strong {
  color: #574438;
  text-align: right;
}

.modal-bio-section,
.modal-skills {
  text-align: left;
  margin-top: 15px;
}

.modal-section-heading,
.modal-skills h4 {
  color: #574438;
  font: 500 17px Georgia, serif;
  margin: 0 0 8px;
}

.modal-bio {
  color: #796d62;
  font-size: 12px;
  line-height: 1.7;
  padding: 11px;
  background: #f8f1e8;
  border-left: 3px solid #b89462;
  border-radius: 0 9px 9px 0;
  white-space: pre-wrap;
}

.skill-list {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.skill-list span {
  padding: 7px 11px;
  background: #f3e8d8;
  border: 1px solid #e9d7bd;
  color: #80582e;
  border-radius: 30px;
  font-size: 10px;
}

.modal-select-btn {
  width: 100%;
  padding: 13px;
  margin-top: 18px;
  border: none;
  border-radius: 30px;
  background: #a77943;
  color: white;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

/* RESPONSIVE */

@media(max-width: 900px) {
  .booking-layout {
    grid-template-columns: 1fr;
  }

  .booking-form {
    position: static;
  }
}

@media(max-width: 550px) {
  .booking-page {
    padding: 28px 12px;
  }

  .booking-title h1 {
    font-size: 34px;
  }

  .booking-section,
  .booking-form {
    padding: 17px;
  }

  .beautician-cards {
    gap: 10px;
  }

  .beautician-image-wrap {
    height: 155px;
  }

  .beautician-content {
    padding: 11px 9px;
  }

  .beautician-content h3 {
    font-size: 15px;
  }

  .service-feature {
    grid-template-columns: 95px 1fr;
    gap: 10px;
    padding: 9px;
  }

  .service-feature-image {
    height: 105px;
  }

  .service-feature-content h3 {
    font-size: 17px;
  }

  .booking-step {
    gap: 5px;
    font-size: 8px;
  }

  .booking-step-line {
    width: 18px;
    margin: 0 5px;
  }
}

@media(max-width: 350px) {
  .beautician-cards {
    grid-template-columns: 1fr;
  }

  .beautician-image-wrap {
    height: 210px;
  }
}

@media(prefers-reduced-motion: reduce) {
  .beautician-card,
  .booking-button {
    transition: none;
  }
}

      `}</style>

      <main className="booking-page">

        <header className="booking-title">
          <span>BEAUTY & GLOW · APPOINTMENT STUDIO</span>

          <h1>A moment of beauty.</h1>

          <p>
            Your personal beauty experience begins here.
            Choose your expert, time and treatment.
          </p>
        </header>

        {/* STEP NAVIGATION */}

        <div className="booking-steps">

          {[
            "YOUR EXPERT",
            "YOUR TIME",
            "YOUR DETAILS"
          ].map((item, index) => (
            <div
              className={
                step === index + 1
                  ? "booking-step active"
                  : "booking-step"
              }
              key={item}
            >
              <span className="booking-step-number">
                {index + 1}
              </span>

              <span>{item}</span>

              {index !== 2 && (
                <span className="booking-step-line" />
              )}
            </div>
          ))}

        </div>

        <div className="booking-layout">

          {/* LEFT SECTION */}

          <section className="booking-section">

            {step === 1 && (
              <>
                <h2>Meet your beauty expert</h2>

                <p className="booking-subtitle">
                  Choose the professional who will take care of you.
                  Explore their profile before selecting.
                </p>

                <div
                  className="beautician-cards"
                  ref={beauticianGridRef}
                >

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
                        className={
                          beauticianId === item._id
                            ? "beautician-card selected"
                            : "beautician-card"
                        }
                        onClick={() => setSelectedBeautician(item)}
                        onMouseMove={handleCardMove}
                        onMouseLeave={handleCardLeave}
                      >

                        <div className="beautician-image-wrap">

                          {item.profileImage ? (
                            <img
                              src={item.profileImage}
                              alt={item.name}
                              className="beautician-avatar"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                                e.currentTarget.nextElementSibling.style.display = "flex";
                              }}
                            />
                          ) : null}

                          <div
                            className="beautician-icon"
                            style={{
                              display: item.profileImage ? "none" : "flex"
                            }}
                          >
                            {item.name?.charAt(0)?.toUpperCase() || "B"}
                          </div>

                          <span className="beautician-photo-label">
                            BEAUTY PROFESSIONAL
                          </span>

                          {beauticianId === item._id && (
                            <span className="beautician-selected-mark">
                              ✓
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
                              ✧ {item.experience
                                ? `${item.experience} Years Experience`
                                : "Experience not added"}
                            </span>

                            <span className="beautician-profile-link">
                              {beauticianId === item._id
                                ? "SELECTED ✓"
                                : "VIEW PROFILE →"}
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
                <h2>Choose your appointment time</h2>

                <p className="booking-subtitle">
                  Select a convenient date and time for your visit.
                </p>

                <div className="booking-field">
                  <label>Appointment Date *</label>

                  <input
                    type="date"
                    value={date}
                    min={new Date().toLocaleDateString("en-CA")}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>

                <div className="booking-field">
                  <label>Available Time *</label>

                  <select
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    required
                  >
                    <option value="">Choose your preferred time</option>

                    {[
                      "10:00 AM",
                      "11:00 AM",
                      "12:00 PM",
                      "01:00 PM",
                      "02:00 PM",
                      "03:00 PM",
                      "04:00 PM",
                      "05:00 PM"
                    ].map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}

                  </select>
                </div>

                <div className="booking-summary">
                  <div className="booking-summary-row">
                    <span>Selected date</span>
                    <strong>{date || "Not selected"}</strong>
                  </div>

                  <div className="booking-summary-row">
                    <span>Selected time</span>
                    <strong>{time || "Not selected"}</strong>
                  </div>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <h2>Your personal details</h2>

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

            {step < 3 ? (
              <button
                type="button"
                className="booking-button"
                style={{ marginTop: 25 }}
                onClick={handleContinue}
                disabled={
                  (step === 1 && (beauticianLoading || !beauticians.length)) ||
                  (step === 2 && (!date || !time))
                }
              >
                Continue →
              </button>
            ) : (
              <button
                type="submit"
                form="appointment-form"
                className="booking-button"
                style={{ marginTop: 15 }}
                disabled={booking || !service}
              >
                {booking ? "Booking..." : "Confirm Appointment"}
              </button>
            )}

            {step > 1 && (
              <button
                type="button"
                className="back-button"
                style={{ marginTop: 12 }}
                onClick={() => setStep(step - 1)}
              >
                ← Go Back
              </button>
            )}

          </section>

          {/* RIGHT SUMMARY */}

          <aside className="booking-form">

            <h2>Your appointment</h2>

            <p className="booking-subtitle">
              Everything you need, in one place.
            </p>

            {/* ACTUAL SELECTED SERVICE */}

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

                <small>YOUR SELECTED SERVICE</small>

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
                    <span>◷ {service.duration}</span>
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
              <p className="service-description">
                {service.description}
              </p>
            )}

            {/* SELECTED BEAUTICIAN */}

            {selectedBeauticianData && (
              <div className="selected-beautician-summary">

                {selectedBeauticianData.profileImage && (
                  <img
                    src={selectedBeauticianData.profileImage}
                    alt={selectedBeauticianData.name}
                  />
                )}

                <div>
                  <small>YOUR BEAUTY EXPERT</small>

                  <strong>
                    {selectedBeauticianData.name}
                  </strong>

                  <small>
                    {selectedBeauticianData.specialization}
                  </small>
                </div>

              </div>
            )}

            {/* SUMMARY */}

            <div className="booking-summary">

              <div className="booking-summary-row">
                <span>Service</span>
                <strong>
                  {service?.serviceName || "Not selected"}
                </strong>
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

            </div>

            <p className="service-description">
              Your appointment will be confirmed after successful submission.
            </p>

          </aside>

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
              >
                ×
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

                <span className="modal-tag">
                  BEAUTY & GLOW PROFESSIONAL
                </span>

                <h2>{selectedBeautician.name}</h2>

                <p className="modal-specialization">
                  {selectedBeautician.specialization ||
                    "Specialization not provided"}
                </p>

                <div className="modal-details">

                  {selectedBeautician.experience != null && (
                    <div className="modal-info">
                      <span>Experience</span>
                      <strong>
                        {selectedBeautician.experience} Years
                      </strong>
                    </div>
                  )}

                  {selectedBeautician.qualification && (
                    <div className="modal-info">
                      <span>Qualification</span>
                      <strong>
                        {selectedBeautician.qualification}
                      </strong>
                    </div>
                  )}

                </div>

                {selectedBeautician.bio && (
                  <div className="modal-bio-section">

                    <h3 className="modal-section-heading">
                      About Me
                    </h3>

                    <p className="modal-bio">
                      {selectedBeautician.bio}
                    </p>

                  </div>
                )}

                {Array.isArray(selectedBeautician.skills) &&
                  selectedBeautician.skills.length > 0 && (
                    <div className="modal-skills">

                      <h4>Professional Skills</h4>

                      <div className="skill-list">

                        {selectedBeautician.skills.map(
                          (skill, index) => (
                            <span key={index}>
                              {skill}
                            </span>
                          )
                        )}

                      </div>

                    </div>
                  )}

                <button
                  type="button"
                  className="modal-select-btn"
                  onClick={handleSelectBeautician}
                >
                  Select This Beautician
                </button>

              </div>

            </div>
          </div>
        )}

      </main>
    </>
  );
}

export default BookAppointment;
