
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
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

        .beautician-cards {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 15px;
        }

        .beautician-card {
          padding: 18px 15px;
          border: 1px solid #eadbc9;
          border-radius: 13px;
          background: #fffaf3;
          cursor: pointer;
          text-align: left;
          color: #382b20;
          transition: .2s;
          width: 100%;
        }

        .beautician-card:hover {
          border-color: #b78143;
          transform: translateY(-3px);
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
          margin-bottom: 14px;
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
          margin-bottom: 14px;
        }

        .beautician-card h3 {
          font-size: 16px;
          margin: 0 0 7px;
        }

        .beautician-email {
          display: block;
          color: #81766c;
          font-size: 12px;
          overflow-wrap: anywhere;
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
          margin-top: 12px;
          font-weight: 600;
        }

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

        <div className="booking-title">
          <span>BEAUTY & GLOW SALON</span>
          <h1>Book Your Appointment</h1>
          <p>
            Choose your beautician and enjoy a little time for yourself.
          </p>
        </div>

        <div className="booking-layout">

          {/* Beauticians */}
          <section className="booking-section">

            <h2>Choose Your Beautician</h2>

            <p className="booking-subtitle">
              Select a beautician for your appointment.
            </p>

            <div className="beautician-cards">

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
                    onClick={() => setBeauticianId(item._id)}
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

                    <span className="beautician-email">
                      {item.email}
                    </span>

                    <span className="beautician-specialization">
                      Specialization: {item.specialization || "Not specified"}
                    </span>

                    <span className="selected-label">
                      {beauticianId === item._id
                        ? "✓ Selected"
                        : "Select Beautician"}
                    </span>

                  </button>
                ))
              )}

            </div>
          </section>

          {/* Booking Form */}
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
      </main>
    </>
  );
}

export default BookAppointment;
