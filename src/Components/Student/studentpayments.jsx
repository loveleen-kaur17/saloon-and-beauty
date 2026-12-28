
import { useEffect, useState } from "react";
import {
  Wallet,
  IndianRupee,
  Receipt,
  CreditCard,
  Clock,
  CheckCircle2,
  AlertCircle,
  Download,
  CalendarDays,
  BookOpen,
  Sparkles,
  FileText
} from "lucide-react";

import { AllCourse, GetMyEnrollments } from "../../services/AdminService";
import { subscribeEnrollmentSync } from "../../utils/enrollmentSync";

export default function StudentPayments() {
  const [courses, setCourses] = useState([]);
  const [paymentRecords, setPaymentRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudentCourses();
    return subscribeEnrollmentSync(() => fetchStudentCourses(true), 5000);
  }, []);

  const fetchStudentCourses = async (silent = false) => {
    try {
      if (!silent) setLoading(true);

      const [enrollRes, courseRes] = await Promise.allSettled([
        GetMyEnrollments(),
        AllCourse({})
      ]);

      const allCourses =
        courseRes.status === "fulfilled" ? courseRes.value?.data?.data || [] : [];
      const enrollments =
        enrollRes.status === "fulfilled" && enrollRes.value?.data?.success
          ? enrollRes.value.data.data || []
          : [];

      const enrolledCourses = [];
      const records = [];

      enrollments
        .filter((item) => item.status !== "Cancelled")
        .forEach((item) => {
          const populatedCourse =
            item.courseId && typeof item.courseId === "object"
              ? item.courseId
              : allCourses.find(
                  (c) => String(c._id) === String(item.courseId)
                ) || {};

          const courseName =
            populatedCourse.courseName || item.courseName || "Course";

          enrolledCourses.push({
            ...populatedCourse,
            _id: populatedCourse._id || item.courseId || item._id,
            courseName,
            fee: populatedCourse.fee ?? item.courseFee ?? 0
          });

          if (item.payment) {
            const p = item.payment;
            records.push({
              _id: p._id,
              receiptId:
                p.razorpayPaymentId || p.razorpayOrderId || String(p._id).slice(-8),
              courseName,
              date: p.createdAt
                ? new Date(p.createdAt).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric"
                  })
                : "—",
              amount: p.paidAmount ?? p.totalAmount ?? 0,
              method: p.paymentMethod || p.paymentType || "Razorpay",
              status:
                p.paymentStatus === "Paid" || p.paymentStatus === "Partially Paid"
                  ? "Paid"
                  : p.paymentStatus || "Pending"
            });
          }
        });

      setCourses(enrolledCourses);
      setPaymentRecords(records);
    } catch (error) {
      console.error("Student payment course error:", error);
      if (!silent) {
        setCourses([]);
        setPaymentRecords([]);
      }
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const totalFees = courses.reduce(
    (sum, course) => sum + Number(course.fee || 0),
    0
  );

  const totalPaid = paymentRecords
    .filter((payment) => payment.status === "Paid")
    .reduce(
      (sum, payment) => sum + Number(payment.amount || 0),
      0
    );

  const pendingAmount = Math.max(totalFees - totalPaid, 0);

  const formatCurrency = (amount) =>
    Number(amount || 0).toLocaleString("en-IN");

  const downloadReceipt = (payment) => {
    const receiptContent = `
ELORA BEAUTY ACADEMY
PAYMENT RECEIPT

Receipt ID: ${payment.receiptId || "Not available"}
Student: ${localStorage.getItem("name") || "Student"}
Course: ${payment.courseName || "Course"}
Amount: Rs. ${formatCurrency(payment.amount)}
Payment Date: ${payment.date || "Not available"}
Payment Method: ${payment.method || "Not available"}
Status: ${payment.status || "Not available"}

Thank you for choosing Elora Beauty Academy.
    `;

    const blob = new Blob([receiptContent], {
      type: "text/plain;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `Elora-Receipt-${payment.receiptId || "payment"}.txt`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="elora-student-payments">

      {/* HERO */}

      <section className="payments-hero">
        <div>
          <span className="payments-eyebrow">
            <Sparkles size={14} />
            YOUR FINANCIAL OVERVIEW
          </span>

          <h1>
            Fees & <span>Payments</span>
          </h1>

          <p>
            Keep track of your course fees, payment records
            and outstanding balances in one place.
          </p>
        </div>

        <div className="payments-hero-icon">
          <Wallet size={62} strokeWidth={1} />
        </div>
      </section>


      {/* SUMMARY */}

      <div className="payments-heading">
        <div>
          <span>PAYMENT SUMMARY</span>
          <h2>Your Fee Overview</h2>
          <p>A clear overview of your academy fee information.</p>
        </div>
      </div>

      <section className="payments-summary-grid">

        <div className="payment-summary-card">
          <div className="payment-summary-icon">
            <IndianRupee size={21} />
          </div>

          <span>Total Course Fees</span>

          <strong>
            {loading ? "..." : `₹${formatCurrency(totalFees)}`}
          </strong>

          <small>Based on available enrolled courses</small>
        </div>

        <div className="payment-summary-card">
          <div className="payment-summary-icon paid">
            <CheckCircle2 size={21} />
          </div>

          <span>Total Paid</span>

          <strong>
            ₹{formatCurrency(totalPaid)}
          </strong>

          <small>Verified payment records</small>
        </div>

        <div className="payment-summary-card">
          <div className="payment-summary-icon pending">
            <Clock size={21} />
          </div>

          <span>Pending Balance</span>

          <strong>
            {loading ? "..." : `₹${formatCurrency(pendingAmount)}`}
          </strong>

          <small>Estimated balance from available records</small>
        </div>

      </section>


      {/* PAYMENT PROGRESS */}

      <section className="payment-progress-section">

        <div className="payment-progress-heading">
          <div>
            <span>FEE PROGRESS</span>
            <h2>Payment Completion</h2>
          </div>

          <strong>
            {totalFees > 0
              ? `${Math.min(
                  Math.round((totalPaid / totalFees) * 100),
                  100
                )}%`
              : "—"}
          </strong>
        </div>

        <div className="payment-progress-track">
          <div
            className="payment-progress-fill"
            style={{
              width: `${
                totalFees > 0
                  ? Math.min((totalPaid / totalFees) * 100, 100)
                  : 0
              }%`
            }}
          />
        </div>

        <div className="payment-progress-labels">
          <span>Paid: ₹{formatCurrency(totalPaid)}</span>
          <span>Fee: ₹{formatCurrency(totalFees)}</span>
        </div>

        <p className="payment-progress-note">
          Payment progress is calculated from available course fees
          and recorded successful payments.
        </p>

      </section>


      {/* COURSE FEES */}

      <section className="payment-courses-section">

        <div className="payment-section-heading">
          <div>
            <span>COURSE DETAILS</span>
            <h2>My Course Fees</h2>
            <p>Fee information for your enrolled courses.</p>
          </div>
        </div>

        {loading ? (

          <div className="payment-empty-state">
            <div className="payment-loader" />
            <p>Loading course fee details...</p>
          </div>

        ) : courses.length > 0 ? (

          <div className="payment-course-list">
            {courses.map((course) => (
              <div
                className="payment-course-card"
                key={course._id}
              >
                <div className="payment-course-icon">
                  <BookOpen size={22} />
                </div>

                <div className="payment-course-info">
                  <strong>{course.courseName}</strong>
                  <span>
                    {course.category || "Beauty Course"}
                    {course.duration
                      ? ` · ${course.duration}`
                      : ""}
                  </span>
                </div>

                <div className="payment-course-fee">
                  <small>COURSE FEE</small>
                  <strong>
                    ₹{formatCurrency(course.fee)}
                  </strong>
                </div>
              </div>
            ))}
          </div>

        ) : (

          <div className="payment-empty-state">
            <div className="payment-empty-icon">
              <BookOpen size={32} />
            </div>

            <h3>No Course Fee Records</h3>

            <p>
              Your enrolled course fee details will appear here
              when enrollment information is available.
            </p>
          </div>

        )}

      </section>


      {/* PAYMENT HISTORY */}

      <section className="payment-history-section">

        <div className="payment-section-heading">
          <div>
            <span>TRANSACTION RECORDS</span>
            <h2>Payment History</h2>
            <p>View your previous transactions and receipts.</p>
          </div>
        </div>

        {paymentRecords.length > 0 ? (

          <div className="payment-table-wrapper">
            <table className="payment-table">

              <thead>
                <tr>
                  <th>RECEIPT ID</th>
                  <th>COURSE</th>
                  <th>DATE</th>
                  <th>AMOUNT</th>
                  <th>METHOD</th>
                  <th>STATUS</th>
                  <th>RECEIPT</th>
                </tr>
              </thead>

              <tbody>
                {paymentRecords.map((payment, index) => (
                  <tr key={payment._id || index}>
                    <td>{payment.receiptId || "—"}</td>
                    <td>{payment.courseName || "—"}</td>
                    <td>{payment.date || "—"}</td>
                    <td className="payment-table-amount">
                      ₹{formatCurrency(payment.amount)}
                    </td>
                    <td>{payment.method || "—"}</td>
                    <td>
                      <span
                        className={`payment-status ${
                          payment.status === "Paid"
                            ? "payment-success"
                            : "payment-pending"
                        }`}
                      >
                        {payment.status}
                      </span>
                    </td>
                    <td>
                      {payment.status === "Paid" ? (
                        <button
                          className="payment-download-btn"
                          onClick={() => downloadReceipt(payment)}
                          title="Download receipt"
                        >
                          <Download size={16} />
                        </button>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>

        ) : (

          <div className="payment-empty-state">
            <div className="payment-empty-icon">
              <Receipt size={33} />
            </div>

            <h3>No Payment History Yet</h3>

            <p>
              Your successful and pending payment transactions
              will appear here once payment records are connected.
            </p>
          </div>

        )}

      </section>


      {/* PAYMENT INFORMATION */}

      <section className="payment-info-box">

        <div className="payment-info-icon">
          <AlertCircle size={21} />
        </div>

        <div>
          <h3>Payment Assistance</h3>

          <p>
            For fee confirmation, payment status or receipt-related
            questions, please contact the Elora Beauty Academy
            administration.
          </p>
        </div>

      </section>


      {/* CSS */}

      <style>{`

        .elora-student-payments {
          --cream: #F8F3EB;
          --ivory: #FBF8F2;
          --gold: #B89462;
          --brown: #574438;
          --dark: #382A22;
          --muted: #978777;
          --border: #EAE0D3;
          color: var(--brown);
          font-family: Georgia, serif;
        }

        /* HERO */

        .payments-hero {
          min-height: 215px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 35px 42px;
          background: #EDE1D1;
          border-radius: 10px;
        }

        .payments-eyebrow {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--gold);
          font-family: Arial, sans-serif;
          font-size: 9px;
          letter-spacing: 2px;
        }

        .payments-hero h1 {
          margin: 17px 0 10px;
          color: var(--dark);
          font-size: 42px;
          font-weight: 400;
        }

        .payments-hero h1 span {
          color: #A17C58;
          font-style: italic;
        }

        .payments-hero p {
          max-width: 450px;
          color: #806F60;
          font-family: Arial, sans-serif;
          font-size: 12px;
          line-height: 1.8;
        }

        .payments-hero-icon {
          width: 125px;
          height: 125px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border: 1px solid rgba(184,148,98,.5);
          border-radius: 50%;
          color: var(--gold);
        }

        /* HEADINGS */

        .payments-heading,
        .payment-section-heading {
          margin: 34px 0 19px;
        }

        .payments-heading span,
        .payment-section-heading span,
        .payment-progress-heading span {
          color: var(--gold);
          font-family: Arial, sans-serif;
          font-size: 9px;
          letter-spacing: 2px;
        }

        .payments-heading h2,
        .payment-section-heading h2,
        .payment-progress-heading h2 {
          margin: 8px 0 5px;
          color: var(--dark);
          font-size: 25px;
          font-weight: 400;
        }

        .payments-heading p,
        .payment-section-heading p {
          margin: 0;
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 11px;
        }

        /* SUMMARY */

        .payments-summary-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 15px;
        }

        .payment-summary-card {
          padding: 21px;
          background: white;
          border: 1px solid var(--border);
          border-radius: 7px;
        }

        .payment-summary-icon {
          width: 41px;
          height: 41px;
          display: grid;
          place-items: center;
          margin-bottom: 16px;
          color: var(--gold);
          background: var(--cream);
          border-radius: 6px;
        }

        .payment-summary-icon.paid {
          color: #7F8C6D;
          background: #F0F1E9;
        }

        .payment-summary-icon.pending {
          color: #AA8065;
          background: #F5EEE7;
        }

        .payment-summary-card > span {
          display: block;
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 10px;
        }

        .payment-summary-card > strong {
          display: block;
          margin: 10px 0 6px;
          color: var(--dark);
          font-size: 27px;
          font-weight: 400;
        }

        .payment-summary-card > small {
          color: #AA9B8D;
          font-family: Arial, sans-serif;
          font-size: 9px;
        }

        /* PROGRESS */

        .payment-progress-section {
          margin-top: 22px;
          padding: 23px;
          background: white;
          border: 1px solid var(--border);
          border-radius: 8px;
        }

        .payment-progress-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .payment-progress-heading h2 {
          margin-bottom: 0;
        }

        .payment-progress-heading > strong {
          color: var(--gold);
          font-size: 23px;
          font-weight: 400;
        }

        .payment-progress-track {
          height: 9px;
          overflow: hidden;
          margin-top: 22px;
          background: var(--cream);
          border-radius: 20px;
        }

        .payment-progress-fill {
          height: 100%;
          background: #B89462;
          border-radius: 20px;
          transition: width .4s ease;
        }

        .payment-progress-labels {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          margin-top: 11px;
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 9px;
        }

        .payment-progress-note {
          margin: 14px 0 0;
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 10px;
          line-height: 1.7;
        }

        /* COURSE FEES */

        .payment-courses-section,
        .payment-history-section {
          margin-top: 34px;
        }

        .payment-course-list {
          display: grid;
          gap: 11px;
        }

        .payment-course-card {
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 16px;
          background: white;
          border: 1px solid var(--border);
          border-radius: 7px;
        }

        .payment-course-icon {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          color: var(--gold);
          background: var(--cream);
          border-radius: 50%;
        }

        .payment-course-info {
          flex: 1;
          min-width: 0;
        }

        .payment-course-info strong,
        .payment-course-info span {
          display: block;
        }

        .payment-course-info strong {
          color: var(--dark);
          font-size: 14px;
          font-weight: 400;
        }

        .payment-course-info span {
          margin-top: 6px;
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 9px;
        }

        .payment-course-fee {
          text-align: right;
        }

        .payment-course-fee small {
          display: block;
          margin-bottom: 5px;
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 8px;
          letter-spacing: 1px;
        }

        .payment-course-fee strong {
          color: var(--dark);
          font-size: 17px;
          font-weight: 400;
        }

        /* TABLE */

        .payment-table-wrapper {
          width: 100%;
          overflow-x: auto;
          background: white;
          border: 1px solid var(--border);
          border-radius: 7px;
        }

        .payment-table {
          width: 100%;
          min-width: 760px;
          border-collapse: collapse;
          text-align: left;
        }

        .payment-table th {
          padding: 15px 13px;
          color: var(--muted);
          background: var(--ivory);
          border-bottom: 1px solid var(--border);
          font-family: Arial, sans-serif;
          font-size: 8px;
          letter-spacing: 1px;
          font-weight: 500;
        }

        .payment-table td {
          padding: 15px 13px;
          color: var(--brown);
          border-bottom: 1px solid var(--border);
          font-family: Arial, sans-serif;
          font-size: 10px;
        }

        .payment-table tbody tr:last-child td {
          border-bottom: 0;
        }

        .payment-table-amount {
          color: var(--dark) !important;
          font-weight: 600;
        }

        .payment-status {
          display: inline-block;
          padding: 6px 9px;
          border-radius: 3px;
          font-size: 9px;
        }

        .payment-success {
          color: #748260;
          background: #F0F1E9;
        }

        .payment-pending {
          color: #A17C58;
          background: #F5EEE7;
        }

        .payment-download-btn {
          width: 30px;
          height: 30px;
          display: grid;
          place-items: center;
          color: var(--gold);
          background: var(--cream);
          border: 0;
          border-radius: 4px;
          cursor: pointer;
        }

        .payment-download-btn:hover {
          color: white;
          background: var(--brown);
        }

        /* EMPTY */

        .payment-empty-state {
          min-height: 210px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 25px;
          background: white;
          border: 1px solid var(--border);
          border-radius: 8px;
          text-align: center;
        }

        .payment-empty-icon {
          width: 58px;
          height: 58px;
          display: grid;
          place-items: center;
          color: var(--gold);
          background: var(--cream);
          border-radius: 50%;
        }

        .payment-empty-state h3 {
          margin: 13px 0 6px;
          color: var(--dark);
          font-size: 20px;
          font-weight: 400;
        }

        .payment-empty-state p {
          max-width: 390px;
          margin: 0;
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 10px;
          line-height: 1.8;
        }

        .payment-empty-state .payment-loader {
          width: 32px;
          height: 32px;
          border: 3px solid var(--border);
          border-top-color: var(--gold);
          border-radius: 50%;
          animation: paymentSpin .8s linear infinite;
        }

        @keyframes paymentSpin {
          to { transform: rotate(360deg); }
        }

        .payment-empty-state .payment-loader + p {
          margin-top: 13px;
        }

        /* INFO */

        .payment-info-box {
          display: flex;
          align-items: flex-start;
          gap: 13px;
          margin-top: 22px;
          padding: 19px;
          background: #F2EADF;
          border: 1px solid #E7D8C6;
          border-radius: 7px;
        }

        .payment-info-icon {
          color: var(--gold);
        }

        .payment-info-box h3 {
          margin: 0 0 7px;
          color: var(--dark);
          font-size: 15px;
          font-weight: 400;
        }

        .payment-info-box p {
          margin: 0;
          color: #897968;
          font-family: Arial, sans-serif;
          font-size: 10px;
          line-height: 1.8;
        }

        /* RESPONSIVE */

        @media(max-width: 850px) {
          .payments-summary-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media(max-width: 600px) {
          .payments-hero {
            min-height: 180px;
            padding: 25px 20px;
          }

          .payments-hero h1 {
            font-size: 31px;
          }

          .payments-hero-icon {
            width: 70px;
            height: 70px;
          }

          .payments-hero-icon svg {
            width: 38px;
          }

          .payments-summary-grid {
            grid-template-columns: 1fr;
            gap: 10px;
          }

          .payment-summary-card {
            padding: 16px;
          }

          .payment-summary-icon {
            margin-bottom: 10px;
          }

          .payment-progress-section {
            padding: 17px;
          }

          .payment-course-card {
            gap: 9px;
            padding: 12px;
          }

          .payment-course-info strong {
            font-size: 12px;
          }

          .payment-course-fee strong {
            font-size: 14px;
          }

        }

      `}</style>

    </div>
  );
}
