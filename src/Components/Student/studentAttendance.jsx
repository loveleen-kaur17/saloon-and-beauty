
import { useState } from "react";
import {
  CalendarDays,
  Clock,
  CheckCircle2,
  XCircle,
  CalendarCheck,
  CalendarX,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Sparkles,
  Info
} from "lucide-react";

export default function StudentAttendance() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);

  // Attendance API is not available in the currently shared services.
  // Keep records empty rather than showing invented attendance.
  const attendanceRecords = [];
  const scheduleRecords = [];

  const monthNames = [
    "January", "February", "March", "April",
    "May", "June", "July", "August",
    "September", "October", "November", "December"
  ];

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const presentCount = attendanceRecords.filter(
    (item) => item.status === "Present"
  ).length;

  const absentCount = attendanceRecords.filter(
    (item) => item.status === "Absent"
  ).length;

  const totalCount = presentCount + absentCount;

  const attendancePercentage =
    totalCount > 0
      ? Math.round((presentCount / totalCount) * 100)
      : 0;

  const goToPreviousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
    setSelectedDate(null);
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
    setSelectedDate(null);
  };

  const getDateRecord = (day) => {
    const dateString = [
      year,
      String(month + 1).padStart(2, "0"),
      String(day).padStart(2, "0")
    ].join("-");

    return attendanceRecords.find(
      (record) => record.date === dateString
    );
  };

  const selectedRecord = attendanceRecords.find(
    (record) => record.date === selectedDate
  );

  const formatDate = (dateString) => {
    if (!dateString) return "";

    return new Date(`${dateString}T00:00:00`).toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "long",
        year: "numeric"
      }
    );
  };

  const calendarCells = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: totalDays }, (_, index) => index + 1)
  ];

  return (
    <div className="elora-student-attendance">

      {/* HERO */}

      <section className="attendance-hero">
        <div>
          <span className="attendance-eyebrow">
            <Sparkles size={14} />
            YOUR LEARNING PROGRESS
          </span>

          <h1>
            Attendance <span>& Schedule</span>
          </h1>

          <p>
            Keep track of your academy attendance, class dates
            and upcoming learning sessions.
          </p>
        </div>

        <div className="attendance-hero-icon">
          <CalendarCheck size={65} strokeWidth={1} />
        </div>
      </section>


      {/* OVERVIEW */}

      <div className="attendance-heading">
        <div>
          <span>ATTENDANCE OVERVIEW</span>
          <h2>Your Attendance</h2>
          <p>Your attendance performance at a glance.</p>
        </div>
      </div>

      <section className="attendance-stats">

        <div className="attendance-stat-card">
          <div className="attendance-stat-icon">
            <CalendarDays size={21} />
          </div>

          <span>Total Classes</span>
          <strong>{totalCount}</strong>
          <small>Recorded classes</small>
        </div>

        <div className="attendance-stat-card">
          <div className="attendance-stat-icon present">
            <CheckCircle2 size={21} />
          </div>

          <span>Present Days</span>
          <strong>{presentCount}</strong>
          <small>Classes attended</small>
        </div>

        <div className="attendance-stat-card">
          <div className="attendance-stat-icon absent">
            <XCircle size={21} />
          </div>

          <span>Absent Days</span>
          <strong>{absentCount}</strong>
          <small>Classes missed</small>
        </div>

        <div className="attendance-stat-card">
          <div className="attendance-stat-icon percentage">
            <CalendarCheck size={21} />
          </div>

          <span>Attendance Rate</span>
          <strong>{totalCount > 0 ? `${attendancePercentage}%` : "—"}</strong>
          <small>
            {totalCount > 0 ? "Overall attendance" : "Awaiting records"}
          </small>
        </div>

      </section>


      {/* ATTENDANCE CALENDAR */}

      <section className="attendance-calendar-section">

        <div className="attendance-section-title">
          <div>
            <span>MONTHLY TRACKER</span>
            <h2>Attendance Calendar</h2>
            <p>Select a date to view its attendance details.</p>
          </div>
        </div>

        <div className="attendance-calendar-card">

          <div className="attendance-calendar-header">

            <div>
              <h3>
                {monthNames[month]} {year}
              </h3>
              <span>Monthly attendance overview</span>
            </div>

            <div className="attendance-calendar-controls">
              <button
                onClick={goToPreviousMonth}
                aria-label="Previous month"
              >
                <ChevronLeft size={19} />
              </button>

              <button
                onClick={goToNextMonth}
                aria-label="Next month"
              >
                <ChevronRight size={19} />
              </button>
            </div>

          </div>

          <div className="attendance-calendar-grid">

            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
              (day) => (
                <div className="attendance-weekday" key={day}>
                  {day}
                </div>
              )
            )}

            {calendarCells.map((day, index) => {
              if (!day) {
                return (
                  <div
                    className="attendance-calendar-empty"
                    key={`empty-${index}`}
                  />
                );
              }

              const record = getDateRecord(day);

              const dateString = [
                year,
                String(month + 1).padStart(2, "0"),
                String(day).padStart(2, "0")
              ].join("-");

              return (
                <button
                  key={day}
                  className={`
                    attendance-calendar-day
                    ${record?.status === "Present" ? "is-present" : ""}
                    ${record?.status === "Absent" ? "is-absent" : ""}
                    ${selectedDate === dateString ? "is-selected" : ""}
                  `}
                  onClick={() => setSelectedDate(dateString)}
                >
                  <span>{day}</span>

                  {record && (
                    <i
                      className={
                        record.status === "Present"
                          ? "present-dot"
                          : "absent-dot"
                      }
                    />
                  )}
                </button>
              );
            })}

          </div>

          <div className="attendance-calendar-legend">
            <span>
              <i className="present-dot" />
              Present
            </span>

            <span>
              <i className="absent-dot" />
              Absent
            </span>

            <span>
              <i className="no-record-dot" />
              No record
            </span>
          </div>

          {selectedDate && (
            <div className="attendance-selected-date">
              <div>
                <CalendarDays size={19} />
                <strong>{formatDate(selectedDate)}</strong>
              </div>

              {selectedRecord ? (
                <span
                  className={
                    selectedRecord.status === "Present"
                      ? "selected-present"
                      : "selected-absent"
                  }
                >
                  {selectedRecord.status}
                  {selectedRecord.time
                    ? ` · ${selectedRecord.time}`
                    : ""}
                </span>
              ) : (
                <span className="selected-no-record">
                  No attendance record available
                </span>
              )}
            </div>
          )}

        </div>

      </section>


      {/* SCHEDULE */}

      <section className="attendance-schedule-section">

        <div className="attendance-section-title">
          <div>
            <span>YOUR CLASS ROUTINE</span>
            <h2>Upcoming Class Schedule</h2>
            <p>Stay updated with your academy sessions.</p>
          </div>
        </div>

        {scheduleRecords.length > 0 ? (

          <div className="attendance-schedule-list">
            {scheduleRecords.map((item, index) => (
              <div className="attendance-schedule-card" key={index}>
                <div className="schedule-date">
                  <CalendarDays size={22} />
                  <strong>{item.date}</strong>
                </div>

                <div className="schedule-details">
                  <h3>{item.title}</h3>
                  <span>
                    {item.trainer || "Trainer not assigned"}
                  </span>
                </div>

                <div className="schedule-time">
                  <Clock size={17} />
                  {item.time}
                </div>
              </div>
            ))}
          </div>

        ) : (

          <div className="attendance-empty-schedule">
            <div className="attendance-empty-icon">
              <Clock size={30} />
            </div>

            <h3>No Upcoming Classes</h3>

            <p>
              Your class schedule will appear here once your
              academy timetable is available.
            </p>
          </div>

        )}

      </section>


      {/* ATTENDANCE INFORMATION */}

      <section className="attendance-info">

        <div className="attendance-info-icon">
          <Info size={21} />
        </div>

        <div>
          <h3>Attendance Information</h3>
          <p>
            Attendance records and class schedules will be displayed
            here when they are connected to your student account.
            Contact your trainer or academy administrator if you
            need help with attendance details.
          </p>
        </div>

      </section>


      {/* CSS */}

      <style>{`

        .elora-student-attendance {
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

        .attendance-hero {
          min-height: 215px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 35px 42px;
          background: #EDE1D1;
          border-radius: 10px;
        }

        .attendance-eyebrow {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--gold);
          font-family: Arial, sans-serif;
          font-size: 9px;
          letter-spacing: 2px;
        }

        .attendance-hero h1 {
          margin: 17px 0 10px;
          color: var(--dark);
          font-size: 39px;
          font-weight: 400;
        }

        .attendance-hero h1 span {
          color: #A17C58;
          font-style: italic;
        }

        .attendance-hero p {
          max-width: 440px;
          color: #806F60;
          font-family: Arial, sans-serif;
          font-size: 12px;
          line-height: 1.8;
        }

        .attendance-hero-icon {
          width: 125px;
          height: 125px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border: 1px solid rgba(184,148,98,.5);
          border-radius: 50%;
          color: var(--gold);
        }

        /* SECTION HEADINGS */

        .attendance-heading,
        .attendance-section-title {
          margin: 34px 0 19px;
        }

        .attendance-heading span,
        .attendance-section-title span {
          color: var(--gold);
          font-family: Arial, sans-serif;
          font-size: 9px;
          letter-spacing: 2px;
        }

        .attendance-heading h2,
        .attendance-section-title h2 {
          margin: 8px 0 5px;
          color: var(--dark);
          font-size: 25px;
          font-weight: 400;
        }

        .attendance-heading p,
        .attendance-section-title p {
          margin: 0;
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 11px;
        }

        /* STATS */

        .attendance-stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 14px;
        }

        .attendance-stat-card {
          padding: 20px;
          background: white;
          border: 1px solid var(--border);
          border-radius: 7px;
        }

        .attendance-stat-icon {
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          margin-bottom: 15px;
          color: var(--gold);
          background: var(--cream);
          border-radius: 6px;
        }

        .attendance-stat-icon.present {
          color: #7F8C6D;
          background: #F0F1E9;
        }

        .attendance-stat-icon.absent {
          color: #B27D70;
          background: #F6ECE8;
        }

        .attendance-stat-icon.percentage {
          color: #987C57;
        }

        .attendance-stat-card > span {
          display: block;
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 10px;
        }

        .attendance-stat-card > strong {
          display: block;
          margin: 9px 0 5px;
          color: var(--dark);
          font-size: 28px;
          font-weight: 400;
        }

        .attendance-stat-card > small {
          color: #AA9B8D;
          font-family: Arial, sans-serif;
          font-size: 9px;
        }

        /* CALENDAR */

        .attendance-calendar-card {
          padding: 24px;
          background: white;
          border: 1px solid var(--border);
          border-radius: 8px;
        }

        .attendance-calendar-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 23px;
        }

        .attendance-calendar-header h3 {
          margin: 0 0 5px;
          color: var(--dark);
          font-size: 20px;
          font-weight: 400;
        }

        .attendance-calendar-header span {
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 10px;
        }

        .attendance-calendar-controls {
          display: flex;
          gap: 8px;
        }

        .attendance-calendar-controls button {
          width: 34px;
          height: 34px;
          display: grid;
          place-items: center;
          color: var(--brown);
          background: var(--cream);
          border: 1px solid var(--border);
          border-radius: 5px;
          cursor: pointer;
        }

        .attendance-calendar-controls button:hover {
          color: white;
          background: var(--brown);
        }

        .attendance-calendar-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 7px;
        }

        .attendance-weekday {
          padding: 10px 2px;
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 10px;
          text-align: center;
        }

        .attendance-calendar-day {
          min-height: 55px;
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 6px;
          color: var(--brown);
          background: var(--ivory);
          border: 1px solid transparent;
          border-radius: 5px;
          font-family: Arial, sans-serif;
          font-size: 11px;
          cursor: pointer;
          transition: .2s;
        }

        .attendance-calendar-day:hover {
          border-color: var(--gold);
        }

        .attendance-calendar-day.is-present {
          background: #F0F1E9;
        }

        .attendance-calendar-day.is-absent {
          background: #F6ECE8;
        }

        .attendance-calendar-day.is-selected {
          border: 1px solid var(--gold);
          box-shadow: inset 0 0 0 1px var(--gold);
        }

        .attendance-calendar-day i,
        .attendance-calendar-legend i {
          width: 6px;
          height: 6px;
          display: inline-block;
          border-radius: 50%;
        }

        .present-dot {
          background: #84916F;
        }

        .absent-dot {
          background: #B77B70;
        }

        .no-record-dot {
          background: #D4C8B9;
        }

        .attendance-calendar-legend {
          display: flex;
          flex-wrap: wrap;
          gap: 22px;
          margin-top: 20px;
          padding-top: 17px;
          border-top: 1px solid var(--border);
        }

        .attendance-calendar-legend span {
          display: flex;
          align-items: center;
          gap: 7px;
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 10px;
        }

        .attendance-selected-date {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-top: 17px;
          padding: 13px;
          background: var(--cream);
          border-radius: 5px;
          font-family: Arial, sans-serif;
          font-size: 10px;
        }

        .attendance-selected-date > div {
          display: flex;
          align-items: center;
          gap: 9px;
          color: var(--gold);
        }

        .attendance-selected-date strong {
          color: var(--brown);
          font-weight: 500;
        }

        .selected-present {
          color: #788765;
        }

        .selected-absent {
          color: #B77B70;
        }

        .selected-no-record {
          color: var(--muted);
        }

        /* SCHEDULE */

        .attendance-schedule-section {
          margin-top: 35px;
        }

        .attendance-empty-schedule {
          min-height: 215px;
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

        .attendance-empty-icon {
          width: 57px;
          height: 57px;
          display: grid;
          place-items: center;
          color: var(--gold);
          background: var(--cream);
          border-radius: 50%;
        }

        .attendance-empty-schedule h3 {
          margin: 14px 0 7px;
          color: var(--dark);
          font-size: 20px;
          font-weight: 400;
        }

        .attendance-empty-schedule p {
          max-width: 380px;
          margin: 0;
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 11px;
          line-height: 1.8;
        }

        .attendance-schedule-list {
          display: grid;
          gap: 12px;
        }

        .attendance-schedule-card {
          display: flex;
          align-items: center;
          gap: 20px;
          padding: 17px;
          background: white;
          border: 1px solid var(--border);
          border-radius: 7px;
        }

        .schedule-date,
        .schedule-time {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--gold);
          font-family: Arial, sans-serif;
          font-size: 11px;
        }

        .schedule-details {
          flex: 1;
        }

        .schedule-details h3 {
          margin: 0 0 5px;
          color: var(--dark);
          font-size: 15px;
          font-weight: 400;
        }

        .schedule-details span {
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 10px;
        }

        /* INFO */

        .attendance-info {
          display: flex;
          align-items: flex-start;
          gap: 13px;
          margin-top: 22px;
          padding: 19px;
          background: #F2EADF;
          border: 1px solid #E7D8C6;
          border-radius: 7px;
        }

        .attendance-info-icon {
          color: var(--gold);
        }

        .attendance-info h3 {
          margin: 0 0 7px;
          color: var(--dark);
          font-size: 15px;
          font-weight: 400;
        }

        .attendance-info p {
          margin: 0;
          color: #897968;
          font-family: Arial, sans-serif;
          font-size: 10px;
          line-height: 1.8;
        }

        /* RESPONSIVE */

        @media(max-width: 950px) {
          .attendance-stats {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media(max-width: 600px) {
          .attendance-hero {
            min-height: 180px;
            padding: 25px 20px;
          }

          .attendance-hero h1 {
            font-size: 30px;
          }

          .attendance-hero-icon {
            width: 70px;
            height: 70px;
          }

          .attendance-hero-icon svg {
            width: 38px;
          }

          .attendance-stats {
            gap: 9px;
          }

          .attendance-stat-card {
            padding: 14px;
          }

          .attendance-stat-card > strong {
            font-size: 23px;
          }

          .attendance-calendar-card {
            padding: 13px;
          }

          .attendance-calendar-grid {
            gap: 3px;
          }

          .attendance-calendar-day {
            min-height: 43px;
            font-size: 10px;
          }

          .attendance-calendar-legend {
            gap: 12px;
          }

          .attendance-selected-date {
            align-items: flex-start;
            flex-direction: column;
          }

          .attendance-schedule-card {
            align-items: flex-start;
            flex-direction: column;
            gap: 12px;
          }
        }

      `}</style>

    </div>
  );
}
