import { useEffect, useState } from "react";
import {
  CreditCard,
  IndianRupee,
  Clock,
  RefreshCw,
  Search,
  Eye,
  Sparkles
} from "lucide-react";
import { GetAllPayments } from "../../services/AdminService";
import Pagination from "../Common/Pagination";

export default function ManagePayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [methodFilter, setMethodFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;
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
    } catch (err) {
      console.log("Get Payments Error:", err);

      setError(
        err.response?.data?.message ||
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
      maximumFractionDigits: 0
    }).format(Number(amount) || 0);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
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
      (payment.paymentFor === "Appointment" ? "Appointment" : "Course");

    return {
      id: payment.razorpayPaymentId || payment.razorpayOrderId || payment._id,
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
      paymentId: payment.razorpayPaymentId || "—"
    };
  };

  const paymentRows = payments.map(getPaymentDetails);

  // SEARCH AND FILTER
  const filteredPayments = paymentRows.filter((payment) => {
    const searchValue = search.toLowerCase().trim();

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

  const paginatedPayments = filteredPayments.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // VERIFIED AMOUNT RECEIVED
  const totalPaid = payments
    .filter((p) => ["Paid", "Partially Paid"].includes(p.paymentStatus))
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
        .payment-id-cell {
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 12.5px;
          font-weight: 600;
          color: var(--adm-text-strong);
        }

        .payment-person {
          display: block;
          font-weight: 700;
          color: var(--adm-text-strong);
        }

        .payment-email {
          display: block;
          font-size: 11.8px;
          color: var(--adm-muted);
          margin-top: 2px;
        }

        .payment-type-sub {
          font-size: 11.5px;
          color: var(--adm-muted);
          margin-top: 2px;
        }

        .payment-status {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 4px 11px;
          border-radius: 999px;
          font-size: 11.8px;
          font-weight: 700;
          white-space: nowrap;
        }

        .payment-paid {
          background: var(--adm-success-bg);
          color: var(--adm-success-text);
        }

        .payment-partial {
          background: var(--adm-badge-bg);
          color: var(--adm-badge-text);
        }

        .payment-pending {
          background: var(--adm-warn-bg);
          color: var(--adm-warn-text);
        }

        .payment-failed {
          background: var(--adm-danger-bg);
          color: var(--adm-danger-text);
        }

        .payment-retry {
          margin-top: 10px;
          height: 36px;
          padding: 0 18px;
          border-radius: 9px;
          border: none;
          background: var(--adm-primary-btn);
          color: var(--adm-primary-btn-text);
          font-weight: 700;
          cursor: pointer;
        }

        .payment-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
          background: rgba(24, 12, 5, 0.56);
          backdrop-filter: blur(5px);
        }

        .payment-modal {
          width: 100%;
          max-width: 500px;
          max-height: 88vh;
          overflow-y: auto;
          padding: 24px;
          background: var(--adm-surface);
          border: 1px solid var(--adm-border-strong);
          border-radius: 18px;
          box-shadow: 0 24px 60px rgba(24, 10, 3, 0.3);
          color: var(--adm-text);
          animation: admFadeUp 0.25s ease both;
        }

        .payment-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
          padding-bottom: 10px;
          border-bottom: 1px solid var(--adm-border);
        }

        .payment-modal-header h3 {
          margin: 0;
          font-size: 22px;
          color: var(--adm-text-strong);
        }

        .payment-modal-close {
          width: 34px;
          height: 34px;
          border: 1px solid var(--adm-border);
          border-radius: 50%;
          background: var(--adm-surface-alt);
          color: var(--adm-text-strong);
          font-size: 20px;
          cursor: pointer;
        }

        .payment-detail-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 14px;
          padding: 10px 0;
          border-bottom: 1px solid var(--adm-border);
          font-size: 13.5px;
        }

        .payment-detail-row span:first-child {
          color: var(--adm-muted);
        }

        .payment-detail-row strong {
          color: var(--adm-text-strong);
          text-align: right;
          word-break: break-word;
        }

        .payment-modal-done {
          margin-top: 18px;
          width: 100%;
          height: 40px;
          border: none;
          border-radius: 10px;
          background: var(--adm-primary-btn);
          color: var(--adm-primary-btn-text);
          font-weight: 700;
          font-size: 13.5px;
          cursor: pointer;
        }

        .pay-spin {
          animation: paySpin 0.8s linear infinite;
        }

        @keyframes paySpin {
          to { transform: rotate(360deg); }
        }
      `}</style>

      <div className="manage-services-page">
        {/* HEADER — IDENTICAL TO SERVICES PAGE */}
        <div className="service-page-header">
          <div>
            <p>Track student course and appointment payments.</p>
            <h2>Payments</h2>
          </div>

          <button
            type="button"
            className="service-add-btn"
            onClick={loadPayments}
            disabled={loading}
          >
            <RefreshCw size={15} className={loading ? "pay-spin" : ""} />
            <span>{loading ? "Refreshing..." : "Refresh Payments"}</span>
          </button>
        </div>

        {/* STATISTICS CARDS — IDENTICAL TO SERVICES PAGE */}
        <div className="service-stats">
          <div className="service-stat-card elora-stat-row">
            <div className="elora-stat-icon gold">
              <CreditCard size={22} />
            </div>
            <div>
              <h3>{payments.length}</h3>
              <p>Total Payments</p>
            </div>
          </div>

          <div className="service-stat-card elora-stat-row">
            <div className="elora-stat-icon green">
              <IndianRupee size={22} />
            </div>
            <div>
              <h3>{formatAmount(totalPaid)}</h3>
              <p>Total Amount Received</p>
            </div>
          </div>

          <div className="service-stat-card elora-stat-row">
            <div className="elora-stat-icon blush">
              <Clock size={22} />
            </div>
            <div>
              <h3>{formatAmount(pendingAmount)}</h3>
              <p>Outstanding Amount</p>
            </div>
          </div>
        </div>

        {/* SEARCH AND FILTERS — IDENTICAL TO SERVICES BAR */}
        <div className="service-filter-bar">
          <div className="service-search-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search ID, student or course..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter payments by status"
          >
            <option value="All">All Statuses</option>
            <option value="Paid">Paid</option>
            <option value="Partially Paid">Partially Paid</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
          </select>

          <select
            value={methodFilter}
            onChange={(e) => {
              setMethodFilter(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter payments by method"
          >
            <option value="All">All Methods</option>
            <option value="Razorpay">Razorpay</option>
            <option value="UPI">UPI</option>
            <option value="Card">Card</option>
            <option value="Cash">Cash</option>
            <option value="Bank Transfer">Bank Transfer</option>
          </select>
        </div>

        {/* PAYMENTS TABLE — IDENTICAL TO SERVICES TABLE */}
        <div className="service-table-wrapper">
          <table className="service-table" style={{ minWidth: "920px" }}>
            <thead>
              <tr>
                <th>#</th>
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
              {loading ? (
                <tr>
                  <td colSpan="9" className="service-no-data">
                    Loading payments...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="9" className="service-no-data">
                    {error}
                    <div>
                      <button
                        className="payment-retry"
                        type="button"
                        onClick={loadPayments}
                      >
                        Try Again
                      </button>
                    </div>
                  </td>
                </tr>
              ) : paginatedPayments.length > 0 ? (
                paginatedPayments.map((payment, index) => {
                  const rowNum = (currentPage - 1) * pageSize + index + 1;
                  const toneIdx = index % 4;
                  return (
                    <tr key={payment.id}>
                      <td>{rowNum}</td>

                      <td className="payment-id-cell">
                        {String(payment.id).slice(-12)}
                      </td>

                      <td>
                        <span className="payment-person">
                          {payment.student}
                        </span>
                        <span className="payment-email">{payment.email}</span>
                      </td>

                      <td>
                        <span className={`elora-cat-pill tone-${toneIdx}`}>
                          <Sparkles size={12} />
                          {payment.item}
                        </span>
                      </td>

                      <td>
                        <strong>{formatAmount(payment.amount)}</strong>
                        <div className="payment-type-sub">{payment.type}</div>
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
                        <div className="service-actions">
                          <button
                            className="service-action-btn service-view-btn"
                            type="button"
                            title="View Payment Details"
                            aria-label="View Payment Details"
                            onClick={() => setSelectedPayment(payment)}
                          >
                            <Eye size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="9" className="service-no-data">
                    {payments.length === 0
                      ? "No payments found yet."
                      : "No payments match your search or filters."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          totalItems={filteredPayments.length}
          pageSize={pageSize}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
          label="payments"
          alwaysShow
        />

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
                <h3 className="adm-serif">Payment Details</h3>
                <button
                  className="payment-modal-close"
                  type="button"
                  onClick={() => setSelectedPayment(null)}
                  aria-label="Close modal"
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
