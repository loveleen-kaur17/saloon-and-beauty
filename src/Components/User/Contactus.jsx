import { useRef } from "react";
import { toast } from "react-toastify";
import { ArrowRight, Mail, MapPin, Phone, Sparkles } from "lucide-react";
import { useScrollReveal } from "../../utils/scrollReveal";

export default function ContactUs() {
  const sectionRef = useRef(null);
  useScrollReveal(sectionRef, ".bg-contact-container", []);

  const savedName = localStorage.getItem("name") || "";
  const savedEmail = localStorage.getItem("email") || "";

  return (
    <>
      <section className="up-section bg-contact" id="contact" ref={sectionRef}>
        <div className="up-container">
          <div className="bg-contact-heading">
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

          <div className="up-card bg-contact-container">
            {/* LEFT INFO */}
            <div className="bg-contact-info">
              <h2>Let&apos;s Talk Beauty</h2>
              <p className="bg-contact-info-sub">
                Whether you want to book an appointment or learn a new beauty
                skill, our team is here for you.
              </p>

              <div className="bg-contact-items">
                <div className="bg-contact-item">
                  <span className="bg-contact-icon">
                    <MapPin size={18} />
                  </span>
                  <div>
                    <h3>Visit Our Salon</h3>
                    <p>Elora Beauty Salon &amp; Academy</p>
                    <p>Luxury Beauty Studio &amp; Training Center</p>
                  </div>
                </div>

                <div className="bg-contact-item">
                  <span className="bg-contact-icon">
                    <Phone size={18} />
                  </span>
                  <div>
                    <h3>Call Us</h3>
                    <p>9115761290, 9056672498</p>
                  </div>
                </div>

                <div className="bg-contact-item">
                  <span className="bg-contact-icon">
                    <Mail size={18} />
                  </span>
                  <div>
                    <h3>Email Us</h3>
                    <p>kaur17loveleen@gmail.com</p>
                    <p>sumitirani17@gmail.com</p>
                  </div>
                </div>
              </div>

              <div className="bg-contact-note">
                <Sparkles size={18} />
                <p>
                  Your beauty journey starts with a conversation. We look
                  forward to welcoming you!
                </p>
              </div>
            </div>

            {/* RIGHT FORM */}
            <div className="bg-contact-form-wrapper">
              <h2>Send Us a Message</h2>
              <p className="bg-contact-form-subtitle">
                Fill in your details and tell us how we can help.
              </p>

              <form
                className="bg-contact-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  toast.success(
                    "Thank you for contacting Elora Beauty Academy! Our team will respond shortly."
                  );
                  event.currentTarget.reset();
                }}
              >
                <div className="bg-contact-form-row">
                  <div className="bg-contact-field">
                    <label htmlFor="contact-name">Full Name</label>
                    <input
                      type="text"
                      id="contact-name"
                      name="name"
                      defaultValue={savedName}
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
                      defaultValue={savedEmail}
                      placeholder="Your email address"
                      required
                    />
                  </div>
                </div>

                <div className="bg-contact-field">
                  <label htmlFor="contact-subject">I&apos;m Interested In</label>
                  <select
                    id="contact-subject"
                    name="subject"
                    defaultValue=""
                    required
                  >
                    <option value="" disabled>
                      Select a service
                    </option>
                    <option value="salon">Salon Services</option>
                    <option value="makeup">Bridal Makeup</option>
                    <option value="skincare">Skin &amp; Facial Care</option>
                    <option value="hair">Hair Styling</option>
                    <option value="nails">Nail Art</option>
                    <option value="courses">Beauty Academy Courses</option>
                    <option value="other">Other Enquiry</option>
                  </select>
                </div>

                <div className="bg-contact-field">
                  <label htmlFor="contact-message">Your Message</label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows="5"
                    placeholder="Tell us how we can help you..."
                    required
                  />
                </div>

                <button type="submit" className="up-btn up-btn-primary">
                  <span>Send Message</span>
                  <ArrowRight size={16} />
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .bg-contact {
          background: var(--up-bg);
          color: var(--text);
        }

        .bg-contact-heading {
          max-width: 680px;
          margin: 0 auto 42px;
          text-align: center;
        }

        .bg-contact-heading .up-heading {
          font-size: clamp(32px, 4vw, 48px);
        }

        .bg-contact-container {
          display: grid;
          grid-template-columns: 0.88fr 1.12fr;
          overflow: hidden;
        }

        .bg-contact-container:hover {
          transform: none;
        }

        .bg-contact-info {
          background: var(--up-coffee-grad);
          color: #FFF8EF;
          padding: clamp(28px, 4vw, 44px);
          display: flex;
          flex-direction: column;
          position: relative;
        }

        .bg-contact-info h2 {
          font-family: var(--font-serif);
          color: #FFF8EF;
          font-size: 28px;
          margin: 0 0 10px;
        }

        .bg-contact-info-sub {
          color: #E5D4C1;
          font-size: 14px;
          line-height: 1.7;
          margin: 0 0 28px;
        }

        .bg-contact-items {
          display: flex;
          flex-direction: column;
          gap: 22px;
        }

        .bg-contact-item {
          display: flex;
          align-items: flex-start;
          gap: 14px;
        }

        .bg-contact-icon {
          width: 42px;
          height: 42px;
          border-radius: 50%;
          background: rgba(214, 163, 84, 0.18);
          border: 1px solid rgba(214, 163, 84, 0.4);
          color: #E4BA75;
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }

        .bg-contact-item h3 {
          font-family: var(--font-serif);
          color: #FFF8EF;
          font-size: 17px;
          margin: 0 0 4px;
        }

        .bg-contact-item p {
          color: #DFCBB5;
          font-size: 13px;
          line-height: 1.6;
          margin: 0;
          overflow-wrap: anywhere;
        }

        .bg-contact-note {
          margin-top: auto;
          padding-top: 24px;
          border-top: 1px solid rgba(214, 163, 84, 0.28);
          display: flex;
          align-items: flex-start;
          gap: 10px;
          color: #E4BA75;
        }

        .bg-contact-note svg {
          flex-shrink: 0;
          margin-top: 2px;
        }

        .bg-contact-note p {
          margin: 0;
          color: #EBD8C3;
          font-family: var(--font-serif);
          font-style: italic;
          font-size: 14.5px;
          line-height: 1.6;
        }

        .bg-contact-form-wrapper {
          padding: clamp(28px, 4vw, 44px);
          background: var(--up-surface);
        }

        .bg-contact-form-wrapper h2 {
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: 28px;
          margin: 0 0 8px;
        }

        .bg-contact-form-subtitle {
          color: var(--muted);
          font-size: 14px;
          margin: 0 0 26px;
        }

        .bg-contact-form {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .bg-contact-form-row {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
        }

        .bg-contact-field {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .bg-contact-field label {
          font-size: 12.5px;
          font-weight: 600;
          color: var(--brown);
        }

        .bg-contact-field input,
        .bg-contact-field select,
        .bg-contact-field textarea {
          width: 100%;
          padding: 12px 14px;
          border-radius: 10px;
          border: 1px solid var(--border);
          background: var(--up-input-bg);
          color: var(--text);
          font-size: 13.5px;
          outline: none;
          transition: border-color 0.25s ease;
        }

        .bg-contact-field input:focus,
        .bg-contact-field select:focus,
        .bg-contact-field textarea:focus {
          border-color: var(--gold);
        }

        .bg-contact-field textarea {
          resize: vertical;
          min-height: 120px;
        }

        @media (max-width: 880px) {
          .bg-contact-container {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 560px) {
          .bg-contact-form-row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </>
  );
}
