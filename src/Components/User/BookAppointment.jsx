
import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import gsap from "gsap";

import {
  addappointment,
  SingleService,
  GetAllInstructors
} from "../../services/AdminService";

import { toast } from "react-toastify";

function BookAppointment() {
  const nav = useNavigate();
  const { id } = useParams();

  const [service, setService] = useState(null);

  const [beauticians, setBeauticians] = useState([]);
  const [beauticianId, setBeauticianId] = useState("");
  const [selectedBeautician, setSelectedBeautician] = useState(null);

  const [name, setName] = useState(
    localStorage.getItem("name") || ""
  );

  const [email, setEmail] = useState(
    localStorage.getItem("email") || ""
  );

  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const [serviceLoading, setServiceLoading] = useState(true);
  const [beauticianLoading, setBeauticianLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  // GSAP Refs
  const beauticianGridRef = useRef(null);
  const overlayRef = useRef(null);
  const modalRef = useRef(null);

  // Fetch Selected Service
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

  // Fetch All Active Beauticians
  useEffect(() => {
    const fetchBeauticians = async () => {
      try {
        setBeauticianLoading(true);

        const res = await GetAllInstructors();

        console.log("Beautician Data:", res.data.data);

        if (res.data.success) {
          setBeauticians(res.data.data || []);
        } else {
          setBeauticians([]);
          toast.error("Unable to load beauticians");
        }
      } catch (error) {
        console.log(
          "Beautician Error:",
          error.response?.data || error.message
        );

        setBeauticians([]);
        toast.error("Unable to load beauticians");
      } finally {
        setBeauticianLoading(false);
      }
    };

    fetchBeauticians();
  }, []);

  // GSAP Beautician Cards Animation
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
        y: 35,
        scale: 0.95
      },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.7,
        stagger: 0.12,
        ease: "power3.out"
      }
    );

    return () => animation.kill();
  }, [beauticians]);

  // GSAP Profile Popup Animation
  useEffect(() => {
    if (!selectedBeautician) return;

    const overlay = overlayRef.current;
    const modal = modalRef.current;

    if (!overlay || !modal) return;

    const timeline = gsap.timeline();

    timeline.fromTo(
      overlay,
      {
        opacity: 0
      },
      {
        opacity: 1,
        duration: 0.3,
        ease: "power2.out"
      }
    );

    timeline.fromTo(
      modal,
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

    return () => timeline.kill();
  }, [selectedBeautician]);

  // Close Popup
  const closeBeauticianPopup = () => {
    setSelectedBeautician(null);
  };

  // Select Beautician
  const handleSelectBeautician = () => {
    if (!selectedBeautician?._id) return;

    setBeauticianId(selectedBeautician._id);
    setSelectedBeautician(null);

    toast.success("Beautician selected!");
  };

  // Book Appointment
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!service) {
      toast.error("Selected service not found");
      return;
    }

    if (!beauticianId) {
      toast.error("Please select a beautician");
      return;
    }

    if (!/^[6-9][0-9]{9}$/.test(phone)) {
      toast.error("Enter valid 10 digit phone number");
      return;
    }

    if (!date || !time) {
      toast.error("Please select appointment date and time");
      return;
    }

    try {
      setBooking(true);

      const data = {
        name,
        phone,
        serviceId: service._id,
        serviceName: service.serviceName,
        beauticianId,
        date,
        time
      };

      const res = await addappointment(data);

      if (res.data.success) {
        toast.success("Appointment booked successfully!");

        setPhone("");
        setDate("");
        setTime("");
        setBeauticianId("");

        nav("/");
      } else {
        toast.error(
          res.data.message || "Appointment not added"
        );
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

  return (
    <>
      <style>{`

        .booking-page {
          background: #faf5ed;
          min-height: 100vh;
          padding: 35px 6%;
          color: #382b20;
          font-family: Arial, sans-serif;
        }

        .booking-title {
          text-align: center;
          margin-bottom: 35px;
        }

        .booking-title span {
          color: #a77943;
          font-size: 12px;
          letter-spacing: 3px;
        }

        .booking-title h1 {
          font-family: Georgia, serif;
          font-size: 38px;
          font-weight: 500;
          margin: 12px 0;
        }

        .booking-title p {
          color: #81766c;
          font-size: 14px;
        }

        .booking-layout {
          display: grid;
          grid-template-columns: 1.5fr 1fr;
          gap: 25px;
          max-width: 1150px;
          margin: auto;
          align-items: start;
        }

        .booking-section,
        .booking-form {
          background: #fffdf9;
          border: 1px solid #eadbc9;
          border-radius: 16px;
          padding: 25px;
          box-shadow: 0 8px 25px #5d422010;
        }

        .booking-section h2,
        .booking-form h2 {
          font-family: Georgia, serif;
          font-weight: 500;
          font-size: 25px;
          margin: 0 0 8px;
        }

        .booking-subtitle {
          color: #81766c;
          font-size: 13px;
          margin-bottom: 22px;
        }

        /* BEAUTICIAN CARDS */

        .beautician-cards {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 15px;
        }

        .beautician-card {
          padding: 20px 17px;
          border: 1px solid #eadbc9;
          border-radius: 15px;
          background: #fffaf3;
          cursor: pointer;
          text-align: left;
          color: #382b20;
          width: 100%;
          min-width: 0;
          position: relative;
          overflow: hidden;
          transition:
            border-color 0.3s ease,
            background 0.3s ease,
            box-shadow 0.3s ease,
            transform 0.3s ease;
        }

        .beautician-card:hover {
          border-color: #b78143;
          background: #fff6e9;
          box-shadow: 0 12px 28px #7c54251c;
          transform: translateY(-5px);
        }

        .beautician-card.selected {
          border: 2px solid #b78143;
          background: #f6ead9;
          box-shadow: 0 5px 15px #b7814320;
        }

        .beautician-avatar {
          width: 90px;
          height: 90px;
          border-radius: 50%;
          object-fit: cover;
          border: 3px solid #eadbc9;
          display: block;
          margin-bottom: 15px;
          background: #f1e2ce;
        }

        .beautician-icon {
          width: 90px;
          height: 90px;
          border-radius: 50%;
          background: #f1e2ce;
          color: #87531f;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 28px;
          margin-bottom: 15px;
        }

        .beautician-card h3 {
          font-family: Georgia, serif;
          font-size: 19px;
          font-weight: 500;
          margin: 0 0 7px;
          color: #574438;
        }

        .beautician-specialization {
          display: block;
          color: #87531f;
          font-size: 12px;
          line-height: 1.6;
          margin-top: 9px;
        }

        .selected-label {
          display: block;
          color: #87531f;
          font-size: 11px;
          margin-top: 14px;
          font-weight: 600;
          letter-spacing: 0.4px;
        }

        .card-experience {
          display: inline-block;
          color: #81766c;
          background: #f3e9dc;
          padding: 6px 10px;
          border-radius: 20px;
          font-size: 11px;
          margin-top: 10px;
        }

        /* BOOKING FORM */

        .booking-field {
          margin-bottom: 17px;
        }

        .booking-field label {
          display: block;
          font-size: 13px;
          font-weight: 600;
          margin-bottom: 8px;
        }

        .booking-field input,
        .booking-field select {
          width: 100%;
          box-sizing: border-box;
          padding: 12px;
          border: 1px solid #eadbc9;
          border-radius: 8px;
          outline: none;
          background: #fffefa;
          color: #382b20;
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

        .booking-summary {
          background: #f8eddd;
          border-radius: 9px;
          padding: 15px;
          display: flex;
          justify-content: space-between;
          gap: 10px;
          margin: 20px 0;
          font-size: 13px;
        }

        .booking-summary strong {
          color: #87531f;
          font-size: 17px;
        }

        .booking-button {
          width: 100%;
          padding: 14px;
          border: none;
          border-radius: 8px;
          background: #b78143;
          color: white;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: 0.3s;
        }

        .booking-button:hover {
          background: #87531f;
        }

        .booking-button:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .booking-empty {
          padding: 20px;
          text-align: center;
          background: #f8eddd;
          color: #81766c;
          border-radius: 8px;
          grid-column: 1 / -1;
        }

        .selected-service {
          background: #f8eddd;
          padding: 14px;
          border-radius: 9px;
          margin-bottom: 20px;
        }

        .selected-service small {
          color: #81766c;
          display: block;
          margin-bottom: 6px;
        }

        .selected-service strong {
          color: #87531f;
          font-family: Georgia, serif;
          font-size: 18px;
        }

        .selected-beautician-summary {
          background: #f8eddd;
          border: 1px solid #eadbc9;
          padding: 12px;
          border-radius: 9px;
          margin-bottom: 18px;
          font-size: 13px;
        }

        .selected-beautician-summary strong {
          color: #87531f;
        }

        /* POPUP OVERLAY */

        .beautician-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          background: rgba(35, 25, 18, 0.52);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          overflow-y: auto;
        }

        /* PROFILE MODAL */

        .beautician-modal {
          width: 100%;
          max-width: 460px;
          max-height: 90vh;
          overflow-y: auto;
          position: relative;
          background: #fffaf3;
          border: 1px solid #e8d6bf;
          border-radius: 22px;
          padding: 35px;
          box-shadow: 0 25px 80px rgba(0, 0, 0, 0.2);
          transform-origin: center;
        }

        .modal-close {
          position: absolute;
          top: 14px;
          right: 18px;
          width: 35px;
          height: 35px;
          border: none;
          border-radius: 50%;
          background: #f1e4d3;
          color: #574438;
          font-size: 25px;
          cursor: pointer;
          transition: 0.3s;
        }

        .modal-close:hover {
          background: #e6d1b7;
          transform: rotate(90deg);
        }

        .modal-profile {
          text-align: center;
        }

        .modal-avatar {
          width: 125px;
          height: 125px;
          border-radius: 50%;
          object-fit: cover;
          border: 4px solid #d5b58d;
          margin: 5px auto 20px;
          display: block;
          background: #f1e2ce;
        }

        .modal-fallback {
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f1e2ce;
          color: #87531f;
          font-size: 38px;
        }

        .modal-tag {
          color: #a77943;
          font-size: 10px;
          letter-spacing: 2.5px;
        }

        .modal-profile h2 {
          font-family: Georgia, serif;
          font-size: 30px;
          font-weight: 500;
          color: #574438;
          margin: 12px 0 7px;
        }

        .modal-specialization {
          color: #a77943;
          font-size: 14px;
          margin-bottom: 25px;
        }

        .modal-info {
          display: flex;
          justify-content: space-between;
          gap: 15px;
          padding: 13px 0;
          border-bottom: 1px solid #eadbc9;
          text-align: left;
          font-size: 13px;
        }

        .modal-info span {
          color: #81766c;
        }

        .modal-info strong {
          color: #574438;
          text-align: right;
        }

        .modal-bio {
          color: #81766c;
          font-size: 13px;
          line-height: 1.8;
          margin: 20px 0;
          text-align: left;
        }

        .modal-skills {
          text-align: left;
          margin: 22px 0;
        }

        .modal-skills h4 {
          color: #574438;
          font-family: Georgia, serif;
          font-size: 17px;
          font-weight: 500;
          margin-bottom: 12px;
        }

        .skill-list {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .skill-list span {
          padding: 8px 12px;
          background: #f1e4d3;
          color: #87531f;
          border-radius: 20px;
          font-size: 12px;
        }

        .modal-select-btn {
          width: 100%;
          padding: 14px;
          margin-top: 25px;
          border: none;
          border-radius: 9px;
          background: #b78143;
          color: white;
          font-size: 14px;
          cursor: pointer;
          transition: 0.3s;
        }

        .modal-select-btn:hover {
          background: #87531f;
          transform: translateY(-2px);
        }

        @media (max-width: 800px) {
          .booking-layout {
            grid-template-columns: 1fr;
          }

          .booking-page {
            padding: 25px 15px;
          }

          .booking-title h1 {
            font-size: 32px;
          }
        }

        @media (max-width: 480px) {
          .beautician-modal {
            padding: 28px 20px;
          }

          .modal-profile h2 {
            font-size: 25px;
          }
        }

        @media (max-width: 420px) {
          .beautician-cards {
            grid-template-columns: 1fr;
          }

          .booking-section,
          .booking-form {
            padding: 18px;
          }
        }

      `}</style>

      <main className="booking-page">

        {/* PAGE TITLE */}

        <div className="booking-title">
          <span>BEAUTY & GLOW SALON</span>

          <h1>Book Your Appointment</h1>

          <p>
            Choose your beautician and enjoy a little time for yourself.
          </p>
        </div>

        <div className="booking-layout">

          {/* BEAUTICIAN SECTION */}

          <section className="booking-section">

            <h2>Choose Your Beautician</h2>

            <p className="booking-subtitle">
              Meet our professionals and choose your preferred beautician.
            </p>

            <div
              className="beautician-cards"
              ref={beauticianGridRef}
            >

              {beauticianLoading ? (
                <div className="booking-empty">
                  Loading beauticians...
                </div>
              ) : beauticians.length === 0 ? (
                <div className="booking-empty">
                  No beauticians available.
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
                  >

                    {item.profileImage ? (
                      <img
                        src={item.profileImage}
                        alt={item.name}
                        className="beautician-avatar"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="beautician-icon">
                        ✦
                      </div>
                    )}

                    <h3>{item.name}</h3>

                    <span className="beautician-specialization">
                      {item.specialization || "Specialization not provided"}
                    </span>

                    {item.experience != null && (
                      <span className="card-experience">
                        {item.experience} Years Experience
                      </span>
                    )}

                    <span className="selected-label">
                      {beauticianId === item._id
                        ? "✓ Selected · View Profile"
                        : "View Profile →"}
                    </span>

                  </button>
                ))
              )}

            </div>
          </section>

          {/* BOOKING FORM */}

          <section className="booking-form">

            <h2>Your Details</h2>

            <p className="booking-subtitle">
              Complete the form to continue.
            </p>

            <div className="selected-service">
              <small>Selected Service</small>

              <strong>
                {serviceLoading
                  ? "Loading service..."
                  : service?.serviceName || "Service not found"}
              </strong>
            </div>

            {beauticianId && (
              <div className="selected-beautician-summary">
                <span>Selected Beautician: </span>

                <strong>
                  {beauticians.find(
                    (item) => item._id === beauticianId
                  )?.name || "Beautician selected"}
                </strong>
              </div>
            )}

            <form onSubmit={handleSubmit}>

              <div className="booking-field">
                <label>Full Name *</label>

                <input
                  type="text"
                  value={name}
                  readOnly
                  required
                />
              </div>

              <div className="booking-field">
                <label>Email Address</label>

                <input
                  type="email"
                  value={email}
                  readOnly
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
                <label>Appointment Time *</label>

                <select
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  required
                >
                  <option value="">Choose time</option>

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
                <span>
                  {service?.serviceName || "No service selected"}
                </span>

                <strong>
                  ₹{Number(service?.price || 0).toLocaleString("en-IN")}
                </strong>
              </div>

              <button
                className="booking-button"
                type="submit"
                disabled={
                  booking ||
                  serviceLoading ||
                  beauticianLoading ||
                  !service ||
                  beauticians.length === 0
                }
              >
                {booking ? "Booking..." : "Book Appointment"}
              </button>

            </form>
          </section>

        </div>

        {/* BEAUTICIAN PROFILE POPUP */}

        {selectedBeautician && (
          <div
            className="beautician-overlay"
            ref={overlayRef}
            onClick={closeBeauticianPopup}
          >

            <div
              className="beautician-modal"
              ref={modalRef}
              onClick={(e) => e.stopPropagation()}
            >

              <button
                type="button"
                className="modal-close"
                onClick={closeBeauticianPopup}
                aria-label="Close profile"
              >
                ×
              </button>

              <div className="modal-profile">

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
                    ✦
                  </div>
                )}

                <span className="modal-tag">
                  BEAUTY & GLOW PROFESSIONAL
                </span>

                <h2>{selectedBeautician.name}</h2>

                <p className="modal-specialization">
                  {selectedBeautician.specialization ||
                    "Specialization not provided"}
                </p>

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

                {selectedBeautician.bio && (
                  <p className="modal-bio">
                    {selectedBeautician.bio}
                  </p>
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
                  Select Beautician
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
