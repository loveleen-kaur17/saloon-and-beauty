import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  X,
} from "lucide-react";
import { AllServices } from "../../services/AdminService";
import { useScrollReveal } from "../../utils/scrollReveal";

const LotusMark = ({ size = 21 }) => (
  <svg
    width={size}
    height={Math.round((size * 22) / 34)}
    viewBox="0 0 38 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="contact-lotus-svg"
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

const DEFAULT_INTEREST_OPTIONS = [
  { value: "Salon Services", label: "Salon Services" },
  { value: "Bridal Makeup", label: "Bridal Makeup" },
  { value: "Skin & Facial Care", label: "Skin & Facial Care" },
  { value: "Hair Styling", label: "Hair Styling" },
  { value: "Nail Art", label: "Nail Art" },
  { value: "Beauty Academy Courses", label: "Beauty Academy Courses" },
  { value: "Other Enquiry", label: "Other Enquiry" },
];

export default function ContactUs() {
  const sectionRef = useRef(null);
  const dropdownRef = useRef(null);
  useScrollReveal(sectionRef, ".bg-contact-reveal", []);

  const [name, setName] = useState(() => localStorage.getItem("name") || "");
  const [email, setEmail] = useState(() => localStorage.getItem("email") || "");
  const [phone, setPhone] = useState("");
  const [interest, setInterest] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [interestOptions, setInterestOptions] = useState(
    DEFAULT_INTEREST_OPTIONS
  );

  // Load real salon services from backend to populate dropdown when available
  useEffect(() => {
    let mounted = true;
    AllServices()
      .then((res) => {
        if (!mounted) return;
        if (
          (res.data?.success || res.data?.status) &&
          Array.isArray(res.data?.data)
        ) {
          const liveServices = res.data.data
            .filter((s) => s.isDelete !== true && s.serviceName)
            .map((s) => ({
              value: s.serviceName,
              label:
                s.price != null && s.price !== ""
                  ? `${s.serviceName} — ₹${Number(s.price).toLocaleString("en-IN")}`
                  : s.serviceName,
            }));

          if (liveServices.length > 0) {
            setInterestOptions([
              ...liveServices,
              {
                value: "Beauty Academy Courses",
                label: "Beauty Academy Courses",
              },
              { value: "Other Enquiry", label: "Other Enquiry" },
            ]);
          }
        }
      })
      .catch(() => {});

    return () => {
      mounted = false;
    };
  }, []);

  // Close custom dropdown on outside click or Escape key
  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") setDropdownOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const selectedOption = interestOptions.find((opt) => opt.value === interest);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (submitting) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const cleanedPhone = phone.replace(/\s+/g, "");
    const trimmedMessage = message.trim();

    if (!trimmedName || trimmedName.length < 2) {
      toast.error("Please enter your full name");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      toast.error("Please enter a valid email address");
      return;
    }

    if (!/^[6-9][0-9]{9}$/.test(cleanedPhone)) {
      toast.error("Please enter a valid 10-digit phone number");
      return;
    }

    if (!interest) {
      toast.error("Please select what you are interested in");
      setDropdownOpen(true);
      return;
    }

    if (!trimmedMessage || trimmedMessage.length < 5) {
      toast.error("Please enter your message");
      return;
    }

    try {
      setSubmitting(true);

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

            <span
              className="elora-beautician-toast-divider"
              aria-hidden="true"
            />

            <div className="elora-beautician-toast-copy">
              <h4>Message sent!</h4>
              <p>Our Elora team will respond shortly.</p>
            </div>

            <button
              type="button"
              className="elora-beautician-toast-close"
              onClick={closeToast}
              aria-label="Close notification"
            >
              <X size={15} strokeWidth={2.2} />
            </button>
          </div>
        ),
        {
          toastId: "elora-contact-success",
          className: "elora-beautician-toast",
          icon: false,
          closeButton: false,
          hideProgressBar: true,
          autoClose: 2000,
          pauseOnHover: false,
          pauseOnFocusLoss: false,
        }
      );

      setPhone("");
      setInterest("");
      setMessage("");
      setDropdownOpen(false);
    } catch {
      toast.error("Unable to send your message right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="up-section bg-contact" id="contact" ref={sectionRef}>
        <div className="up-container bg-contact-shell">
          <div className="bg-contact-heading bg-contact-reveal">
            <div className="bg-contact-ornament" aria-hidden="true">
              <span className="bg-orn-line" />
              <LotusMark size={28} />
              <span className="bg-orn-line bg-orn-line-right" />
            </div>

            <span className="up-eyebrow">
              <span className="up-eyebrow-line" />
              Get In Touch
              <span className="up-eyebrow-line" />
            </span>

            <h1 className="up-heading">
              We&apos;d Love to <em>Hear From You</em>
            </h1>

            <p className="up-subtitle">
              Have a question about our beauty services or academy courses? Get
              in touch with us. We&apos;re always happy to help you.
            </p>
          </div>

          <div className="bg-contact-container bg-contact-reveal">
            {/* LEFT SIDE – LET'S TALK BEAUTY */}
            <aside className="bg-contact-info">
              <div className="bg-contact-info-glow" aria-hidden="true" />
              <div className="bg-contact-info-content">
                <span className="bg-contact-kicker">
                  Elora Concierge Desk
                </span>
                <h2>
                  Let&apos;s Talk <em>Beauty</em>
                </h2>
                <p className="bg-contact-info-sub">
                  Whether you want to book an appointment or learn a new beauty
                  skill, our team is here for you.
                </p>

                <div className="bg-contact-items">
                  <div className="bg-contact-item">
                    <span className="bg-contact-icon" aria-hidden="true">
                      <MapPin size={17} />
                    </span>
                    <div className="bg-contact-item-body">
                      <h3>Visit Our Salon</h3>
                      <p>Elora Beauty Salon &amp; Academy</p>
                      <p>Luxury Beauty Studio &amp; Training Center</p>
                    </div>
                  </div>

                  <div className="bg-contact-item">
                    <span className="bg-contact-icon" aria-hidden="true">
                      <Phone size={17} />
                    </span>
                    <div className="bg-contact-item-body">
                      <h3>Call Us</h3>
                      <div className="bg-contact-links">
                        <a href="tel:9115761290">9115761290</a>
                        <a href="tel:9056672498">9056672498</a>
                      </div>
                    </div>
                  </div>

                  <div className="bg-contact-item">
                    <span className="bg-contact-icon" aria-hidden="true">
                      <Mail size={17} />
                    </span>
                    <div className="bg-contact-item-body">
                      <h3>Email Us</h3>
                      <div className="bg-contact-links">
                        <a href="mailto:kaur17loveleen@gmail.com">
                          kaur17loveleen@gmail.com
                        </a>
                        <a href="mailto:sumitirani17@gmail.com">
                          sumitirani17@gmail.com
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-contact-note">
                  <span className="bg-contact-note-icon" aria-hidden="true">
                    <Sparkles size={17} />
                  </span>
                  <p>
                    Your beauty journey starts with a conversation. We look
                    forward to welcoming you!
                  </p>
                </div>
              </div>
            </aside>

            {/* RIGHT SIDE – SEND US A MESSAGE */}
            <div className="bg-contact-form-wrapper">
              <div className="bg-contact-form-head">
                <div className="bg-contact-form-title-row">
                  <LotusMark size={24} />
                  <h2>Send Us a Message</h2>
                </div>
                <p className="bg-contact-form-subtitle">
                  Fill in your details and tell us how we can help.
                </p>
              </div>

              <form
                className="bg-contact-form"
                onSubmit={handleSubmit}
                noValidate
              >
                <div className="bg-contact-form-row">
                  <div className="bg-contact-field">
                    <label htmlFor="contact-name">Full Name</label>
                    <input
                      type="text"
                      id="contact-name"
                      name="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      required
                    />
                  </div>

                  <div className="bg-contact-field">
                    <label htmlFor="contact-email">Email Address</label>
                    <input
                      type="email"
                      id="contact-email"
                      name="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Your email address"
                      required
                    />
                  </div>
                </div>

                <div className="bg-contact-form-row">
                  <div className="bg-contact-field">
                    <label htmlFor="contact-phone">Phone Number</label>
                    <input
                      type="tel"
                      id="contact-phone"
                      name="phone"
                      value={phone}
                      maxLength={10}
                      onChange={(e) =>
                        setPhone(e.target.value.replace(/[^\d]/g, ""))
                      }
                      placeholder="10-digit mobile number"
                      required
                    />
                  </div>

                  <div className="bg-contact-field" ref={dropdownRef}>
                    <label id="contact-interest-label">
                      I&apos;m Interested In
                    </label>
                    <div
                      className={`contact-custom-dropdown ${
                        dropdownOpen ? "open" : ""
                      }`}
                    >
                      <button
                        type="button"
                        id="contact-subject"
                        className="contact-dropdown-trigger"
                        aria-haspopup="listbox"
                        aria-expanded={dropdownOpen}
                        aria-labelledby="contact-interest-label"
                        onClick={() => setDropdownOpen((prev) => !prev)}
                      >
                        <span className="contact-trigger-left">
                          <LotusMark size={19} />
                          <span
                            className={`contact-trigger-text ${
                              !selectedOption ? "placeholder" : ""
                            }`}
                          >
                            {selectedOption
                              ? selectedOption.label
                              : "Select a service"}
                          </span>
                        </span>
                        <ChevronDown
                          size={17}
                          className="contact-select-arrow"
                          aria-hidden="true"
                        />
                      </button>

                      <div
                        className="contact-dropdown-menu"
                        role="listbox"
                        aria-labelledby="contact-interest-label"
                      >
                        {interestOptions.map((opt) => {
                          const isSelected = interest === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              className={`contact-dropdown-option ${
                                isSelected ? "selected" : ""
                              }`}
                              onClick={() => {
                                setInterest(opt.value);
                                setDropdownOpen(false);
                              }}
                            >
                              <span className="contact-option-label">
                                {opt.label}
                              </span>
                              {isSelected && (
                                <Check
                                  size={15}
                                  className="contact-option-check"
                                  aria-hidden="true"
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-contact-field">
                  <label htmlFor="contact-message">Your Message</label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows="4"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us how we can help you..."
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="bg-contact-submit-btn"
                  disabled={submitting}
                >
                  <span>
                    {submitting ? "Sending Message..." : "Send Message"}
                  </span>
                  <ArrowRight size={17} />
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .bg-contact {
          padding-block: clamp(42px, 5vw, 68px);
          background:
            radial-gradient(circle at 0% 8%, rgba(214, 160, 75, 0.16) 0%, transparent 40%),
            radial-gradient(circle at 100% 92%, rgba(214, 160, 75, 0.16) 0%, transparent 40%),
            var(--up-bg);
          color: var(--text);
        }

        .bg-contact-shell {
          max-width: 1120px;
        }

        .contact-lotus-svg {
          color: #D6A04B;
          flex-shrink: 0;
        }

        .bg-contact-heading {
          max-width: 620px;
          margin: 0 auto 32px;
          text-align: center;
        }

        .bg-contact-ornament {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          margin-bottom: 8px;
        }

        .bg-orn-line {
          width: 60px;
          height: 1px;
          background: linear-gradient(90deg, transparent, #D6A04B);
        }

        .bg-orn-line-right {
          background: linear-gradient(90deg, #D6A04B, transparent);
        }

        .bg-contact-heading .up-heading {
          font-size: clamp(28px, 3.4vw, 42px);
          margin-bottom: 10px;
        }

        .bg-contact-heading .up-subtitle {
          font-size: 15px;
          line-height: 1.65;
        }

        /* TWO-COLUMN LUXURY PANEL */
        .bg-contact-container {
          display: grid;
          grid-template-columns: 0.86fr 1.14fr;
          border-radius: 22px;
          border: 1.5px solid rgba(214, 160, 75, 0.45);
          box-shadow:
            0 18px 42px rgba(75, 36, 21, 0.11),
            0 6px 20px rgba(214, 160, 75, 0.15);
          background: var(--up-surface);
          position: relative;
        }

        /* LEFT DARK CHOCOLATE PANEL */
        .bg-contact-info {
          background: linear-gradient(158deg, #5C2E1B 0%, #4B2415 54%, #35180D 100%);
          color: #FFF7EB;
          padding: clamp(22px, 3.2vw, 34px);
          border-radius: 20px 0 0 20px;
          display: flex;
          flex-direction: column;
          position: relative;
          overflow: hidden;
        }

        html[data-theme="dark"] .bg-contact-info {
          background: linear-gradient(158deg, #321C11 0%, #24130B 55%, #170C07 100%);
        }

        .bg-contact-info-glow {
          position: absolute;
          top: -70px;
          right: -70px;
          width: 220px;
          height: 220px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(214, 160, 75, 0.24) 0%, transparent 70%);
          pointer-events: none;
        }

        .bg-contact-info-content {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          height: 100%;
        }

        .bg-contact-kicker {
          color: #E3B668;
          font-size: 10.5px;
          font-weight: 700;
          letter-spacing: 2px;
          text-transform: uppercase;
          margin-bottom: 6px;
        }

        .bg-contact-info h2 {
          font-family: var(--font-serif);
          color: #FFF7EB;
          font-size: clamp(24px, 2.4vw, 30px);
          font-weight: 600;
          margin: 0 0 8px;
        }

        .bg-contact-info h2 em {
          font-style: italic;
          color: #E3B668;
        }

        .bg-contact-info-sub {
          color: #EAD8C3;
          font-size: 14px;
          line-height: 1.65;
          margin: 0 0 20px;
        }

        .bg-contact-items {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-bottom: 20px;
        }

        .bg-contact-item {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 11px 13px;
          border-radius: 14px;
          background: rgba(255, 247, 235, 0.06);
          border: 1px solid rgba(214, 160, 75, 0.24);
          transition: transform 0.3s ease, background-color 0.3s ease, border-color 0.3s ease;
        }

        .bg-contact-item:hover {
          transform: translateY(-2px);
          background: rgba(255, 247, 235, 0.11);
          border-color: rgba(214, 160, 75, 0.5);
        }

        .bg-contact-icon {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: rgba(214, 160, 75, 0.18);
          border: 1px solid rgba(214, 160, 75, 0.52);
          color: #E6BC72;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.14);
        }

        .bg-contact-item-body {
          min-width: 0;
        }

        .bg-contact-item h3 {
          font-family: var(--font-serif);
          color: #FFF7EB;
          font-size: 16.5px;
          font-weight: 600;
          margin: 0 0 2px;
        }

        .bg-contact-item p {
          color: #E6D4BF;
          font-size: 13.5px;
          line-height: 1.5;
          margin: 0;
        }

        .bg-contact-links {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .bg-contact-links a {
          color: #E6D4BF;
          font-size: 13.5px;
          line-height: 1.5;
          text-decoration: none;
          overflow-wrap: anywhere;
          transition: color 0.25s ease, transform 0.25s ease;
          display: inline-block;
        }

        .bg-contact-links a:hover {
          color: #F0C97E;
          transform: translateX(3px);
        }

        .bg-contact-note {
          margin-top: auto;
          padding-top: 16px;
          border-top: 1px solid rgba(214, 160, 75, 0.35);
          display: flex;
          align-items: flex-start;
          gap: 10px;
          color: #E6BC72;
        }

        .bg-contact-note-icon {
          margin-top: 2px;
          flex-shrink: 0;
        }

        .bg-contact-note p {
          margin: 0;
          color: #F0DFCB;
          font-family: var(--font-serif);
          font-style: italic;
          font-size: 13.8px;
          line-height: 1.6;
        }

        /* RIGHT FORM PANEL */
        .bg-contact-form-wrapper {
          padding: clamp(22px, 3.2vw, 34px);
          background: linear-gradient(180deg, #FFFDF9 0%, #FFF7EB 100%);
          border-radius: 0 20px 20px 0;
        }

        html[data-theme="dark"] .bg-contact-form-wrapper {
          background: var(--up-surface);
        }

        .bg-contact-form-head {
          margin-bottom: 18px;
        }

        .bg-contact-form-title-row {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-bottom: 4px;
        }

        .bg-contact-form-wrapper h2 {
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: clamp(23px, 2.3vw, 27px);
          font-weight: 600;
          margin: 0;
        }

        .bg-contact-form-subtitle {
          color: var(--muted);
          font-size: 14px;
          margin: 0;
        }

        .bg-contact-form {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .bg-contact-form-row {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 13px;
        }

        .bg-contact-field {
          display: flex;
          flex-direction: column;
          gap: 5px;
          position: relative;
        }

        .bg-contact-field label {
          font-size: 13px;
          font-weight: 600;
          color: var(--brown);
          letter-spacing: 0.2px;
        }

        .bg-contact-field input,
        .bg-contact-field textarea {
          width: 100%;
          padding: 10px 14px;
          border-radius: 11px;
          border: 1px solid rgba(214, 160, 75, 0.45);
          background: var(--up-surface);
          color: var(--brown);
          font-family: var(--font-sans);
          font-size: 14.5px;
          outline: none;
          transition: border-color 0.25s ease, box-shadow 0.25s ease, background-color 0.25s ease;
        }

        .bg-contact-field input {
          height: 45px;
        }

        .bg-contact-field input:hover,
        .bg-contact-field textarea:hover {
          border-color: #D6A04B;
        }

        .bg-contact-field input:focus,
        .bg-contact-field textarea:focus {
          border-color: #D6A04B;
          box-shadow: 0 0 0 3px rgba(214, 160, 75, 0.22);
        }

        .bg-contact-field textarea {
          resize: vertical;
          min-height: 104px;
          line-height: 1.55;
        }

        /* CUSTOM DROPDOWN (MATCHES SELECT SERVICE DESIGN) */
        .contact-custom-dropdown {
          position: relative;
        }

        .contact-dropdown-trigger {
          width: 100%;
          height: 45px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 9px;
          padding: 10px 14px;
          border-radius: 11px;
          border: 1px solid rgba(214, 160, 75, 0.48);
          background: var(--up-surface);
          color: var(--brown);
          font-family: var(--font-sans);
          font-size: 14.5px;
          font-weight: 500;
          text-align: left;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(94, 53, 23, 0.05);
          transition: border-color 0.25s ease, box-shadow 0.25s ease;
        }

        .contact-dropdown-trigger:hover {
          border-color: #D6A04B;
        }

        .contact-custom-dropdown.open .contact-dropdown-trigger {
          border-color: #D6A04B;
          box-shadow: 0 0 0 3px rgba(214, 160, 75, 0.22);
        }

        .contact-trigger-left {
          display: flex;
          align-items: center;
          gap: 9px;
          min-width: 0;
        }

        .contact-trigger-text {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .contact-trigger-text.placeholder {
          color: var(--muted);
        }

        .contact-select-arrow {
          color: var(--brown);
          flex-shrink: 0;
          transition: transform 0.28s ease;
        }

        .contact-custom-dropdown.open .contact-select-arrow {
          transform: rotate(180deg);
        }

        .contact-dropdown-menu {
          position: absolute;
          top: calc(100% + 6px);
          left: 0;
          right: 0;
          max-height: 260px;
          overflow-y: auto;
          background: var(--up-surface);
          border: 1px solid rgba(214, 160, 75, 0.55);
          border-radius: 16px;
          box-shadow: 0 18px 40px rgba(75, 36, 21, 0.16);
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
          transform: translateY(-6px) scale(0.99);
          transform-origin: top center;
          transition: opacity 0.24s ease, transform 0.24s ease, visibility 0.24s ease;
          z-index: 140;
        }

        .contact-custom-dropdown.open .contact-dropdown-menu {
          opacity: 1;
          visibility: visible;
          pointer-events: auto;
          transform: translateY(0) scale(1);
        }

        .contact-dropdown-option {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 12px 16px;
          border: none;
          border-bottom: 1px solid rgba(214, 160, 75, 0.16);
          background: transparent;
          color: var(--brown);
          font-family: var(--font-sans);
          font-size: 14.5px;
          font-weight: 500;
          text-align: left;
          cursor: pointer;
          transition: background 0.2s ease, color 0.2s ease, padding-left 0.2s ease;
        }

        .contact-dropdown-option:last-child {
          border-bottom: none;
        }

        .contact-dropdown-option:hover:not(.selected) {
          background: rgba(214, 160, 75, 0.16);
          color: var(--primary-dark);
          padding-left: 20px;
        }

        html[data-theme="dark"] .contact-dropdown-option:hover:not(.selected) {
          color: var(--gold);
        }

        .contact-dropdown-option.selected {
          background: linear-gradient(135deg, #633419 0%, #4B2415 100%);
          color: #FFFDF9;
          font-weight: 600;
        }

        .contact-option-label {
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .contact-option-check {
          color: #F3E4CE;
          flex-shrink: 0;
        }

        /* FULL-WIDTH SUBMIT BUTTON */
        .bg-contact-submit-btn {
          width: 100%;
          height: 49px;
          margin-top: 2px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          padding: 0 24px;
          border-radius: 999px;
          border: 1.5px solid #D6A04B;
          background: linear-gradient(135deg, #64331A 0%, #4B2415 100%);
          color: #FFF7EB;
          font-family: var(--font-sans);
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          box-shadow: 0 10px 22px rgba(75, 36, 21, 0.2);
          transition: all 0.35s ease;
        }

        .bg-contact-submit-btn:hover:not(:disabled) {
          background: var(--up-gold-grad);
          color: #FFFDF9;
          transform: translateY(-2px);
          box-shadow: 0 16px 32px rgba(184, 121, 50, 0.3);
        }

        .bg-contact-submit-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        html[data-theme="dark"] .bg-contact-submit-btn {
          background: var(--up-gold-grad);
          color: #1F140D;
        }

        @media (max-width: 940px) {
          .bg-contact-container {
            grid-template-columns: 1fr;
          }

          .bg-contact-info {
            border-radius: 20px 20px 0 0;
          }

          .bg-contact-form-wrapper {
            border-radius: 0 0 20px 20px;
          }
        }

        @media (max-width: 600px) {
          .bg-contact-form-row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </>
  );
}
