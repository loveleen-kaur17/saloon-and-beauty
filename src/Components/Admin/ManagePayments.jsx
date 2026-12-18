
import { useEffect, useState } from "react";
import { GetAllPayments } from "../../services/AdminService";

export default function ManagePayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [methodFilter, setMethodFilter] = useState("All");
  const [selectedPayment, setSelectedPayment] = useState(null);

  // FETCH REAL PAYMENTS FROM BACKEND
  const loadPayments = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await GetAllPayments();

      if (res.data.status === true) {
        setPayments(Array.isArray(res.data.data) ? res.data.data : []);
      } else {
        setError(res.data.message || "Unable to fetch payments");
      }
    } catch (error) {
      console.log("Get Payments Error:", error);

      setError(
        error.response?.data?.message ||
        "Something went wrong while fetching payments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayments();
  }, []);

  const formatAmount = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // CONVERT DATABASE PAYMENT INTO DISPLAY DATA
  const getPaymentDetails = (payment) => {
    const enrollment = payment.enrollmentId || {};
    const course = payment.courseId || {};
    const appointment = payment.appointmentId || {};

    const student =
      enrollment.name ||
      appointment.name ||
      payment.userId?.name ||
      "—";

    const email =
      enrollment.email ||
      appointment.email ||
      payment.userId?.email ||
      "—";

    const item =
      course.courseName ||
      appointment.serviceName ||
      (payment.paymentFor === "Appointment"
        ? "Appointment"
        : "Course");

    return {
      id:
        payment.razorpayPaymentId ||
        payment.razorpayOrderId ||
        payment._id,
      student,
      email,
      item,
      amount: payment.paidAmount || 0,
      totalAmount: payment.totalAmount || 0,
      remainingAmount: payment.remainingAmount || 0,
      method: payment.paymentMethod || "Razorpay",
      date: formatDate(payment.createdAt),
      status: payment.paymentStatus || "Pending",
      type: payment.paymentType || "—",
      paymentFor: payment.paymentFor || "—",
      orderId: payment.razorpayOrderId || "—",
      paymentId: payment.razorpayPaymentId || "—",
    };
  };

  const paymentRows = payments.map(getPaymentDetails);

  // SEARCH AND FILTER
  const filteredPayments = paymentRows.filter((payment) => {
    const searchValue = search.toLowerCase();

    const matchesSearch =
      String(payment.id).toLowerCase().includes(searchValue) ||
      payment.student.toLowerCase().includes(searchValue) ||
      payment.email.toLowerCase().includes(searchValue) ||
      payment.item.toLowerCase().includes(searchValue);

    const matchesStatus =
      statusFilter === "All" || payment.status === statusFilter;

    const matchesMethod =
      methodFilter === "All" || payment.method === methodFilter;

    return matchesSearch && matchesStatus && matchesMethod;
  });

  // VERIFIED AMOUNT RECEIVED
  const totalPaid = payments
    .filter((p) =>
      ["Paid", "Partially Paid"].includes(p.paymentStatus)
    )
    .reduce((sum, p) => sum + Number(p.paidAmount || 0), 0);

  // OUTSTANDING AMOUNT
  const pendingAmount = payments.reduce((sum, p) => {
    if (p.paymentStatus === "Pending") {
      return sum + Number(p.totalAmount || 0);
    }

    if (p.paymentStatus === "Partially Paid") {
      return sum + Number(p.remainingAmount || 0);
    }

    return sum;
  }, 0);

  const getStatusClass = (status) => {
    switch (status) {
      case "Paid":
        return "payment-paid";
      case "Partially Paid":
        return "payment-partial";
      case "Pending":
        return "payment-pending";
      case "Failed":
        return "payment-failed";
      default:
        return "payment-pending";
    }
  };

  return (
    <>
      <style>{`
        .payment-page {
          padding: 28px;
          min-height: 100vh;
          background: #faf7f2;
          color: #49352b;
          font-family: Arial, sans-serif;
        }

        .payment-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
          margin-bottom: 24px;
        }

        .payment-heading h2 {
          margin: 0 0 8px;
          font-family: Georgia, serif;
          font-size: 29px;
          color: #49352b;
        }

        .payment-heading p {
          margin: 0;
          color: #8b786b;
          font-size: 14px;
        }

        .payment-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
          margin-bottom: 24px;
        }

        .payment-stat {
          padding: 22px;
          background: #fff;
          border: 1px solid #eee2d5;
          border-radius: 13px;
        }

        .payment-stat span {
          display: block;
          font-size: 13px;
          color: #8b786b;
          margin-bottom: 12px;
        }

        .payment-stat h3 {
          margin: 0;
          font-size: 25px;
          color: #76513b;
        }

        .payment-panel {
          background: white;
          border: 1px solid #eee2d5;
          border-radius: 13px;
          overflow: hidden;
        }

        .payment-toolbar {
          padding: 20px;
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
          border-bottom: 1px solid #f0e7dd;
        }

        .payment-toolbar input,
        .payment-toolbar select {
          padding: 11px 13px;
          border: 1px solid #e5d8ca;
          border-radius: 8px;
          outline: none;
          background: #fffdfa;
          color: #49352b;
          font-size: 13px;
        }

        .payment-search {
          flex: 1;
          min-width: 200px;
        }

        .payment-toolbar input:focus,
        .payment-toolbar select:focus {
          border-color: #b18a58;
        }

        .payment-table-wrap {
          width: 100%;
          overflow-x: auto;
        }

        .payment-table {
          width: 100%;
          min-width: 950px;
          border-collapse: collapse;
          text-align: left;
        }

        .payment-table th {
          padding: 15px;
          background: #fdfaf5;
          color: #8b786b;
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: .4px;
          white-space: nowrap;
        }

        .payment-table td {
          padding: 16px 15px;
          border-top: 1px solid #f2ebe4;
          font-size: 13px;
          vertical-align: middle;
        }

        .payment-table tbody tr:hover {
          background: #fffdfa;
        }

        .payment-id {
          color: #76513b;
          font-weight: 700;
        }

        .payment-person {
          font-weight: 600;
          color: #49352b;
        }

        .payment-email {
          display: block;
          color: #9b897d;
          font-size: 12px;
          margin-top: 5px;
        }

        .payment-status {
          display: inline-block;
          padding: 6px 10px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 700;
          white-space: nowrap;
        }

        .payment-paid {
          color: #24734c;
          background: #e8f6ed;
        }

        .payment-pending {
          color: #946200;
          background: #fff4d5;
        }

        .payment-partial {
          color: #76513b;
          background: #f3e9dc;
        }

        .payment-failed {
          color: #b42318;
          background: #ffebe8;
        }

        .payment-action {
          padding: 7px 12px;
          border-radius: 6px;
          cursor: pointer;
          font-size: 12px;
          font-weight: 600;
          background: white;
          border: 1px solid #d9c4ab;
          color: #76513b;
        }

        .payment-empty {
          text-align: center;
          padding: 40px 20px;
          color: #8b786b;
        }

        .payment-error {
          text-align: center;
          padding: 30px 20px;
          color: #b42318;
        }

        .payment-retry {
          margin-top: 12px;
          padding: 10px 18px;
          background: #76513b;
          color: white;
          border: none;
          border-radius: 7px;
          cursor: pointer;
        }

        .payment-footer {
          padding: 16px 20px;
          color: #8b786b;
          font-size: 13px;
          border-top: 1px solid #f0e7dd;
        }

        .payment-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 1000;
          background: #21170f80;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 18px;
        }

        .payment-modal {
          width: 100%;
          max-width: 470px;
          max-height: 90vh;
          overflow-y: auto;
          padding: 25px;
          background: white;
          border-radius: 14px;
          box-shadow: 0 15px 50px #0002;
        }

        .payment-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
        }

        .payment-modal-header h3 {
          margin: 0;
          font-family: Georgia, serif;
          font-size: 23px;
        }

        .payment-modal-close {
          border: none;
          background: #f7f0e8;
          color: #49352b;
          border-radius: 7px;
          width: 34px;
          height: 34px;
          cursor: pointer;
          font-size: 20px;
        }

        .payment-detail-row {
          display: flex;
          justify-content: space-between;
          gap: 15px;
          padding: 13px 0;
          border-bottom: 1px solid #f0e7dd;
          font-size: 13px;
        }

        .payment-detail-row span:first-child {
          color: #8b786b;
        }

        .payment-detail-row strong {
          text-align: right;
          overflow-wrap: anywhere;
        }

        .payment-modal-done {
          width: 100%;
          margin-top: 20px;
          padding: 12px;
          background: #76513b;
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
        }

        @media (max-width: 800px) {
          .payment-page {
            padding: 17px;
          }

          .payment-stats {
            grid-template-columns: 1fr;
            gap: 12px;
          }

          .payment-stat {
            padding: 17px;
          }

          .payment-stat h3 {
            font-size: 22px;
          }
        }

        @media (max-width: 480px) {
          .payment-heading h2 {
            font-size: 25px;
          }

          .payment-toolbar {
            padding: 14px;
          }

          .payment-search {
            min-width: 100%;
          }

          .payment-toolbar select {
            flex: 1;
            min-width: 120px;
          }
        }
      `}</style>

      <div className="payment-page">
        <div className="payment-heading">
          <div>
            <h2>Manage Payments</h2>
            <p>Track student course and appointment payments.</p>
          </div>

          <button
            className="payment-action"
            type="button"
            onClick={loadPayments}
          >
            Refresh Payments
          </button>
        </div>

        <div className="payment-stats">
          <div className="payment-stat">
            <span>Total Payments</span>
            <h3>{payments.length}</h3>
          </div>

          <div className="payment-stat">
            <span>Total Amount Received</span>
            <h3>{formatAmount(totalPaid)}</h3>
          </div>

          <div className="payment-stat">
            <span>Outstanding Amount</span>
            <h3>{formatAmount(pendingAmount)}</h3>
          </div>
        </div>

        <div className="payment-panel">
          <div className="payment-toolbar">
            <input
              className="payment-search"
              type="text"
              placeholder="Search ID, student or course..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Paid">Paid</option>
              <option value="Partially Paid">Partially Paid</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
            </select>

            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
            >
              <option value="All">All Methods</option>
              <option value="Razorpay">Razorpay</option>
              <option value="UPI">UPI</option>
              <option value="Card">Card</option>
              <option value="Cash">Cash</option>
              <option value="Bank Transfer">Bank Transfer</option>
            </select>
          </div>

          <div className="payment-table-wrap">
            <table className="payment-table">
              <thead>
                <tr>
                  <th>Payment ID</th>
                  <th>Student</th>
                  <th>Course / Service</th>
                  <th>Paid Amount</th>
                  <th>Method</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {!loading &&
                  !error &&
                  filteredPayments.map((payment) => (
                    <tr key={payment.id}>
                      <td className="payment-id">
                        {String(payment.id).slice(-12)}
                      </td>

                      <td>
                        <span className="payment-person">
                          {payment.student}
                        </span>
                        <span className="payment-email">
                          {payment.email}
                        </span>
                      </td>

                      <td>{payment.item}</td>

                      <td>
                        <strong>
                          {formatAmount(payment.amount)}
                        </strong>
                        <div style={{ color: "#9b897d", marginTop: 4 }}>
                          {payment.type}
                        </div>
                      </td>

                      <td>{payment.method}</td>
                      <td>{payment.date}</td>

                      <td>
                        <span
                          className={`payment-status ${getStatusClass(
                            payment.status
                          )}`}
                        >
                          {payment.status}
                        </span>
                      </td>

                      <td>
                        <button
                          className="payment-action"
                          type="button"
                          onClick={() => setSelectedPayment(payment)}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>

            {loading && (
              <div className="payment-empty">
                Loading payments...
              </div>
            )}

            {!loading && error && (
              <div className="payment-error">
                {error}
                <br />
                <button
                  className="payment-retry"
                  type="button"
                  onClick={loadPayments}
                >
                  Try Again
                </button>
              </div>
            )}

            {!loading && !error && filteredPayments.length === 0 && (
              <div className="payment-empty">
                {payments.length === 0
                  ? "No payments found yet."
                  : "No payments match your search or filters."}
              </div>
            )}
          </div>

          <div className="payment-footer">
            Showing {filteredPayments.length} of {payments.length} payments
          </div>
        </div>

        {selectedPayment && (
          <div
            className="payment-modal-backdrop"
            onClick={() => setSelectedPayment(null)}
          >
            <div
              className="payment-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="payment-modal-header">
                <h3>Payment Details</h3>
                <button
                  className="payment-modal-close"
                  type="button"
                  onClick={() => setSelectedPayment(null)}
                >
                  ×
                </button>
              </div>

              <div className="payment-detail-row">
                <span>Payment ID</span>
                <strong>{selectedPayment.id}</strong>
              </div>

              <div className="payment-detail-row">
                <span>Student</span>
                <strong>{selectedPayment.student}</strong>
              </div>

              <div className="payment-detail-row">
                <span>Email</span>
                <strong>{selectedPayment.email}</strong>
              </div>

              <div className="payment-detail-row">
                <span>Course / Service</span>
                <strong>{selectedPayment.item}</strong>
              </div>

              <div className="payment-detail-row">
                <span>Payment For</span>
                <strong>{selectedPayment.paymentFor}</strong>
              </div>

              <div className="payment-detail-row">
                <span>Payment Type</span>
                <strong>{selectedPayment.type}</strong>
              </div>

              <div className="payment-detail-row">
                <span>Total Amount</span>
                <strong>{formatAmount(selectedPayment.totalAmount)}</strong>
              </div>

              <div className="payment-detail-row">
                <span>Paid Amount</span>
                <strong>{formatAmount(selectedPayment.amount)}</strong>
              </div>

              <div className="payment-detail-row">
                <span>Remaining Amount</span>
                <strong>
                  {formatAmount(selectedPayment.remainingAmount)}
                </strong>
              </div>

              <div className="payment-detail-row">
                <span>Payment Method</span>
                <strong>{selectedPayment.method}</strong>
              </div>

              <div className="payment-detail-row">
                <span>Payment Date</span>
                <strong>{selectedPayment.date}</strong>
              </div>

              <div className="payment-detail-row">
                <span>Order ID</span>
                <strong>{selectedPayment.orderId}</strong>
              </div>

              <div className="payment-detail-row">
                <span>Razorpay Payment ID</span>
                <strong>{selectedPayment.paymentId}</strong>
              </div>

              <div className="payment-detail-row">
                <span>Status</span>
                <strong>{selectedPayment.status}</strong>
              </div>

              <button
                className="payment-modal-done"
                type="button"
                onClick={() => setSelectedPayment(null)}
              >
                Close Details
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
