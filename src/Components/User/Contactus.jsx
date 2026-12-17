
import { useRef } from "react";
import { toast } from "react-toastify";
import { useScrollReveal } from "../../utils/scrollReveal";

export default function ContactUs() {
  const sectionRef = useRef(null);
  useScrollReveal(sectionRef, ".bg-contact-container", []);

  const savedName = localStorage.getItem("name") || "";
  const savedEmail = localStorage.getItem("email") || "";

  return (
    <>
      <style>{`
        .bg-contact {
          --c-cream: #F8F3EB;
          --c-ivory: #FBF8F2;
          --c-gold: #B89462;
          --c-mocha: #574438;
          --c-muted: #88796B;
          --c-line: #E5D8C7;

          padding: 85px 7%;
          background: var(--c-cream);
          color: var(--c-mocha);
          font-family: var(--font-sans);
          overflow: hidden;
        }

        .bg-contact * {
          box-sizing: border-box;
        }

        /* HEADING */

        .bg-contact-heading {
          max-width: 760px;
          margin: 0 auto 48px;
          text-align: center;
        }

        .bg-contact-eyebrow {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 13px;
          margin-bottom: 18px;
          color: var(--c-gold);
          font-size: 11px;
          letter-spacing: 3.5px;
        }

        .bg-contact-eyebrow span {
          width: 35px;
          height: 1px;
          background: var(--c-gold);
        }

        .bg-contact-heading h1 {
          margin: 0 0 15px;
          font-family: var(--font-serif);
          font-size: clamp(38px, 4vw, 51px);
          line-height: 1.2;
          font-weight: 600;
          letter-spacing: -1px;
        }

        .bg-contact-heading h1 span {
          color: var(--c-gold);
          font-style: italic;
        }

        .bg-contact-heading > p {
          max-width: 600px;
          margin: auto;
          color: var(--c-muted);
          font-size: 16px;
          line-height: 1.9;
        }

        /* MAIN CONTAINER */

        .bg-contact-container {
          display: grid;
          grid-template-columns: .85fr 1.15fr;
          max-width: 1160px;
          margin: auto;
          background: var(--c-ivory);
          border: 1px solid var(--c-line);
          box-shadow: 0 18px 50px rgba(87,68,56,.07);
        }

        /* LEFT INFORMATION */

        .bg-contact-info {
          position: relative;
          padding: 45px 38px;
          background: #EFE3D5;
          overflow: hidden;
        }

        .bg-contact-info::after {
          content: "ELORA";
          position: absolute;
          right: -10px;
          bottom: -28px;
          color: rgba(184,148,98,.10);
          font-family: Georgia, serif;
          font-size: 105px;
          letter-spacing: 4px;
          pointer-events: none;
        }

        .bg-contact-info-heading {
          position: relative;
          z-index: 1;
          margin-bottom: 35px;
        }

        .bg-contact-info-heading h2,
        .bg-contact-form-wrapper h2 {
          margin: 0 0 12px;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 30px;
          font-weight: 500;
          line-height: 1.3;
        }

        .bg-contact-info-heading > p,
        .bg-contact-form-subtitle {
          color: var(--c-muted);
          font-size: 13px;
          line-height: 1.9;
          margin: 0;
        }

        /* CONTACT DETAILS */

        .bg-contact-item {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: flex-start;
          gap: 16px;
          margin-top: 27px;
        }

        .bg-contact-icon {
          display: grid;
          place-items: center;
          width: 45px;
          height: 45px;
          flex-shrink: 0;
          border: 1px solid rgba(184,148,98,.5);
          border-radius: 50%;
          background: var(--c-ivory);
          color: var(--c-gold);
          font-size: 21px;
        }

        .bg-contact-item h3 {
          margin: 2px 0 7px;
          font-family: Georgia, serif;
          font-size: 18px;
          font-weight: 500;
        }

        .bg-contact-item p {
          margin: 4px 0;
          color: var(--c-muted);
          font-size: 12px;
          line-height: 1.8;
          overflow-wrap: anywhere;
        }

        .bg-contact-note {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: flex-start;
          gap: 12px;
          margin-top: 35px;
          padding-top: 23px;
          border-top: 1px solid #DCCBB8;
        }

        .bg-contact-note span {
          color: var(--c-gold);
          font-size: 24px;
        }

        .bg-contact-note p {
          margin: 2px 0;
          color: var(--c-muted);
          font-family: Georgia, serif;
          font-size: 15px;
          font-style: italic;
          line-height: 1.8;
        }

        /* FORM */

        .bg-contact-form-wrapper {
          padding: 45px 42px;
        }

        .bg-contact-form-subtitle {
          margin-bottom: 30px;
        }

        .bg-contact-form {
          display: flex;
          flex-direction: column;
          gap: 21px;
        }

        .bg-contact-form-row {
          display: grid;
          grid-template-columns: repeat(2, minmax(0,1fr));
          gap: 18px;
        }

        .bg-contact-field {
          display: flex;
          flex-direction: column;
          gap: 9px;
          min-width: 0;
        }

        .bg-contact-field label {
          color: var(--c-mocha);
          font-size: 12px;
          font-weight: 600;
          letter-spacing: .3px;
        }

        .bg-contact-field input,
        .bg-contact-field select,
        .bg-contact-field textarea {
          width: 100%;
          padding: 13px 14px;
          border: 1px solid var(--c-line);
          border-radius: 3px;
          outline: none;
          background: #FFFEFC;
          color: var(--c-mocha);
          font-family: Arial, sans-serif;
          font-size: 13px;
          transition: border-color .3s, box-shadow .3s;
        }

        .bg-contact-field input,
        .bg-contact-field select {
          min-height: 47px;
        }

        .bg-contact-field textarea {
          min-height: 130px;
          line-height: 1.7;
          resize: vertical;
        }

        .bg-contact-field input:focus,
        .bg-contact-field select:focus,
        .bg-contact-field textarea:focus {
          border-color: var(--c-gold);
          box-shadow: 0 0 0 3px rgba(184,148,98,.10);
        }

        .bg-contact-field input::placeholder,
        .bg-contact-field textarea::placeholder {
          color: #AA9B8F;
        }

        /* BUTTON */

        .bg-contact-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 17px;
          width: fit-content;
          min-width: 175px;
          padding: 14px 23px;
          border: 1px solid var(--c-gold);
          border-radius: 3px;
          background: var(--c-gold);
          color: white;
          font-size: 13px;
          letter-spacing: .3px;
          cursor: pointer;
          transition: .3s ease;
        }

        .bg-contact-button:hover {
          background: var(--c-mocha);
          border-color: var(--c-mocha);
        }

        .bg-contact-button span {
          font-size: 19px;
          transition: transform .3s ease;
        }

        .bg-contact-button:hover span {
          transform: translateX(5px);
        }

        /* TABLET */

        @media (max-width: 900px) {
          .bg-contact {
            padding: 70px 5%;
          }

          .bg-contact-container {
            grid-template-columns: 1fr 1.2fr;
          }

          .bg-contact-info {
            padding: 35px 25px;
          }

          .bg-contact-form-wrapper {
            padding: 35px 28px;
          }

          .bg-contact-form-row {
            grid-template-columns: 1fr;
            gap: 20px;
          }
        }

        /* MOBILE */

        @media (max-width: 650px) {
          .bg-contact {
            padding: 55px 5%;
          }

          .bg-contact-heading {
            margin-bottom: 32px;
          }

          .bg-contact-heading h1 {
            font-size: 34px;
          }

          .bg-contact-heading > p {
            font-size: 13px;
          }

          .bg-contact-container {
            grid-template-columns: 1fr;
          }

          .bg-contact-info {
            padding: 32px 24px;
          }

          .bg-contact-form-wrapper {
            padding: 32px 24px;
          }

          .bg-contact-info-heading h2,
          .bg-contact-form-wrapper h2 {
            font-size: 26px;
          }

          .bg-contact-form-row {
            grid-template-columns: 1fr;
          }

          .bg-contact-button {
            width: 100%;
          }
        }

        @media (max-width: 380px) {
          .bg-contact-heading h1 {
            font-size: 30px;
          }

          .bg-contact-info,
          .bg-contact-form-wrapper {
            padding: 27px 18px;
          }

          .bg-contact-item {
            gap: 12px;
          }
        }
      `}</style>

      <section className="bg-contact" id="contact" ref={sectionRef}>

        <div className="bg-contact-heading">
          <div className="bg-contact-eyebrow">
            <span></span>
            GET IN TOUCH
            <span></span>
          </div>

          <h1>
            We'd Love to
            <span> Hear From You</span>
          </h1>

          <p>
            Have a question about our beauty services or academy courses?
            Get in touch with us. We're always happy to help you.
          </p>
        </div>

        <div className="bg-contact-container">

          <div className="bg-contact-info">

            <div className="bg-contact-info-heading">
              <h2>Let's Talk Beauty</h2>
              <p>
                Whether you want to book an appointment or learn a new
                beauty skill, our team is here for you.
              </p>
            </div>

            <div className="bg-contact-item">
              <div className="bg-contact-icon">⌖</div>
              <div>
                <h3>Visit Our Salon</h3>
                <p>Elora Beauty Salon & Academy</p>
                <p>Luxury Beauty Studio & Training Center</p>
              </div>
            </div>

            <div className="bg-contact-item">
              <div className="bg-contact-icon">☎</div>
              <div>
                <h3>Call Us</h3>
                <p>9115761290, 9056672498</p>
              </div>
            </div>

            <div className="bg-contact-item">
              <div className="bg-contact-icon">✉</div>
              <div>
                <h3>Email Us</h3>
                <p>kaur17loveleen@gmail.com</p>
                <p>sumitirani17@gmail.com</p>
              </div>
            </div>

            <div className="bg-contact-note">
              <span>✧</span>
              <p>
                Your beauty journey starts with a conversation.
                We look forward to welcoming you!
              </p>
            </div>

          </div>

          <div className="bg-contact-form-wrapper">
            <h2>Send Us a Message</h2>

            <p className="bg-contact-form-subtitle">
              Fill in your details and tell us how we can help.
            </p>

            <form
              className="bg-contact-form"
              onSubmit={(event) => {
                event.preventDefault();
                toast.success("Thank you for contacting Elora Beauty Academy! Our team will respond shortly.");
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
                <label htmlFor="contact-subject">I'm Interested In</label>
                <select
                  id="contact-subject"
                  name="subject"
                  defaultValue=""
                  required
                >
                  <option value="" disabled>Select a service</option>
                  <option value="salon">Salon Services</option>
                  <option value="makeup">Bridal Makeup</option>
                  <option value="skincare">Skin & Facial Care</option>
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

              <button type="submit" className="bg-contact-button">
                Send Message <span>→</span>
              </button>

            </form>
          </div>

        </div>
      </section>
    </>
  );
}
