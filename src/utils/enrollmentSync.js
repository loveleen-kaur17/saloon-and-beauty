// Shared synchronization & normalization helpers for Beauty Academy enrollments

const SYNC_STORAGE_KEY = "elora-enrollment-sync";
const SYNC_META_KEY = "elora-enrollment-meta-v1";
const SYNC_CHANNEL_NAME = "elora-enrollment-sync";
const SYNC_EVENT_NAME = "elora:enrollmentUpdated";

export const formatEnrollmentDate = (date) => {
  if (!date) return "N/A";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "N/A";
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const readTrainerMetaMap = () => {
  try {
    if (typeof window === "undefined" || !window.localStorage) return {};
    const raw = window.localStorage.getItem(SYNC_META_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

export const recordEnrollmentTrainerMeta = ({
  enrollmentId,
  email,
  courseId,
  courseName,
  trainer,
}) => {
  try {
    if (typeof window === "undefined" || !window.localStorage || !trainer) return;
    const map = readTrainerMetaMap();
    const meta = {
      trainerId: trainer._id || "",
      trainerName:
        trainer.name || trainer.fullName || trainer.username || "Elora Faculty",
      trainerImage: trainer.profileImage || trainer.image || trainer.photo || "",
      courseName: courseName || "",
      updatedAt: Date.now(),
    };

    if (enrollmentId) {
      map[`id:${enrollmentId}`] = meta;
    }
    if (email && courseId) {
      map[`ec:${email.trim().toLowerCase()}::${courseId}`] = meta;
    }
    if (email && courseName) {
      map[`ecn:${email.trim().toLowerCase()}::${courseName.trim().toLowerCase()}`] =
        meta;
    }

    window.localStorage.setItem(SYNC_META_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
};

const getStoredTrainerMeta = ({ enrollmentId, email, courseId, courseName }) => {
  const map = readTrainerMetaMap();
  if (enrollmentId && map[`id:${enrollmentId}`]) {
    return map[`id:${enrollmentId}`];
  }
  const cleanEmail = (email || "").trim().toLowerCase();
  if (cleanEmail && courseId && map[`ec:${cleanEmail}::${courseId}`]) {
    return map[`ec:${cleanEmail}::${courseId}`];
  }
  const cleanCourse = (courseName || "").trim().toLowerCase();
  if (cleanEmail && cleanCourse && map[`ecn:${cleanEmail}::${cleanCourse}`]) {
    return map[`ecn:${cleanEmail}::${cleanCourse}`];
  }
  return null;
};

export const notifyEnrollmentSync = (detail = {}) => {
  try {
    if (typeof window === "undefined") return;

    window.dispatchEvent(new CustomEvent(SYNC_EVENT_NAME, { detail }));

    if (window.localStorage) {
      window.localStorage.setItem(
        SYNC_STORAGE_KEY,
        JSON.stringify({ timestamp: Date.now(), ...detail })
      );
    }

    if (typeof BroadcastChannel !== "undefined") {
      const channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
      channel.postMessage({ type: SYNC_EVENT_NAME, ...detail });
      channel.close();
    }
  } catch {
    // Ignore cross-tab notification errors in restricted contexts
  }
};

export const subscribeEnrollmentSync = (onSync, pollIntervalMs = 5000) => {
  if (typeof window === "undefined") return () => {};

  let channel = null;

  const trigger = () => {
    onSync?.();
  };

  const handleStorage = (event) => {
    if (event.key === SYNC_STORAGE_KEY || event.key === SYNC_META_KEY) {
      trigger();
    }
  };

  const handleVisibility = () => {
    if (typeof document !== "undefined" && document.visibilityState === "visible") {
      trigger();
    }
  };

  window.addEventListener(SYNC_EVENT_NAME, trigger);
  window.addEventListener("storage", handleStorage);
  window.addEventListener("focus", trigger);
  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", handleVisibility);
  }

  try {
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
      channel.onmessage = trigger;
    }
  } catch {
    channel = null;
  }

  const intervalId =
    pollIntervalMs > 0 ? window.setInterval(trigger, pollIntervalMs) : null;

  return () => {
    window.removeEventListener(SYNC_EVENT_NAME, trigger);
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener("focus", trigger);
    if (typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", handleVisibility);
    }
    if (channel) {
      try {
        channel.close();
      } catch {
        // Ignore close errors
      }
    }
    if (intervalId) {
      window.clearInterval(intervalId);
    }
  };
};

const findTrainerObject = (trainerRef, trainersList) => {
  if (!trainerRef) return null;
  if (typeof trainerRef === "object" && trainerRef.name) return trainerRef;
  const targetId = typeof trainerRef === "object" ? trainerRef._id : trainerRef;
  if (!targetId) return null;
  return (
    trainersList.find((t) => String(t._id) === String(targetId)) || null
  );
};

export const resolveCourseTrainer = ({
  course,
  enrollment,
  trainersList = [],
  storedMeta = null,
}) => {
  const fromEnrollment = findTrainerObject(
    enrollment?.trainerId || enrollment?.instructor,
    trainersList
  );
  if (fromEnrollment) {
    return {
      name: fromEnrollment.name || fromEnrollment.fullName || "Elora Faculty",
      image: fromEnrollment.profileImage || fromEnrollment.image || "",
    };
  }

  if (storedMeta?.trainerName) {
    return {
      name: storedMeta.trainerName,
      image: storedMeta.trainerImage || "",
    };
  }

  const fromCourse =
    findTrainerObject(course?.trainerId, trainersList) ||
    findTrainerObject(course?.instructor, trainersList) ||
    trainersList.find((t) => t.name && t.name === course?.trainerName) ||
    null;

  if (fromCourse) {
    return {
      name: fromCourse.name || fromCourse.fullName || "Elora Faculty",
      image: fromCourse.profileImage || fromCourse.image || "",
    };
  }

  const fallbackName =
    enrollment?.trainerName ||
    course?.trainerName ||
    course?.instructorName ||
    "Elora Faculty";

  return { name: fallbackName, image: "" };
};

export const mergeAdminEnrollments = ({
  enrollmentsList = [],
  allUsers = [],
  coursesList = [],
  trainersList = [],
  paymentsList = [],
}) => {
  const courseById = new Map();
  const courseByName = new Map();
  coursesList.forEach((c) => {
    if (c._id) courseById.set(String(c._id), c);
    if (c.courseName) courseByName.set(c.courseName.trim().toLowerCase(), c);
  });

  const userById = new Map();
  const userByEmail = new Map();
  allUsers.forEach((u) => {
    if (u._id) userById.set(String(u._id), u);
    if (u.email) userByEmail.set(u.email.trim().toLowerCase(), u);
  });

  const paymentByEnrollmentId = new Map();
  paymentsList.forEach((pay) => {
    const eid = pay?.enrollmentId?._id || pay?.enrollmentId;
    if (eid && !paymentByEnrollmentId.has(String(eid))) {
      paymentByEnrollmentId.set(String(eid), pay);
    }
  });

  const rows = [];
  const coveredKeys = new Set();
  const coveredEnrollmentIds = new Set();
  const coveredUserIds = new Set();

  // 1. Primary source: real Enrollment documents from MongoDB (/admin/enrollment/all)
  const sortedEnrollments = [...enrollmentsList].sort(
    (a, b) =>
      new Date(b.createdAt || 0).getTime() -
      new Date(a.createdAt || 0).getTime()
  );

  sortedEnrollments.forEach((enrollment) => {
    if (!enrollment?._id || enrollment.isDelete === true) return;
    const enrollmentId = String(enrollment._id);
    coveredEnrollmentIds.add(enrollmentId);

    const rawCourse =
      enrollment.courseId && typeof enrollment.courseId === "object"
        ? enrollment.courseId
        : null;
    const courseId =
      rawCourse?._id ||
      (typeof enrollment.courseId === "string" ? enrollment.courseId : "") ||
      "";
    const matchedCourse =
      (courseId && courseById.get(String(courseId))) ||
      rawCourse ||
      (enrollment.courseName &&
        courseByName.get(String(enrollment.courseName).trim().toLowerCase())) ||
      null;

    const courseName =
      rawCourse?.courseName ||
      matchedCourse?.courseName ||
      enrollment.courseName ||
      "Course";

    const rawUser =
      enrollment.userId && typeof enrollment.userId === "object"
        ? enrollment.userId
        : enrollment.studentUser && typeof enrollment.studentUser === "object"
          ? enrollment.studentUser
          : null;

    const email = (enrollment.email || rawUser?.email || "").trim();
    const emailKey = email.toLowerCase();

    const matchedUser =
      (rawUser?._id && userById.get(String(rawUser._id))) ||
      (typeof enrollment.userId === "string" &&
        userById.get(String(enrollment.userId))) ||
      (emailKey && userByEmail.get(emailKey)) ||
      rawUser ||
      null;

    const dedupeKey = `enroll:${enrollmentId}`;
    if (coveredKeys.has(dedupeKey)) return;
    coveredKeys.add(dedupeKey);

    if (matchedUser && Number(matchedUser.userType) === 3) {
      coveredUserIds.add(String(matchedUser._id));
    }

    const storedMeta = getStoredTrainerMeta({
      enrollmentId,
      email,
      courseId,
      courseName,
    });

    const trainer = resolveCourseTrainer({
      course: matchedCourse,
      enrollment,
      trainersList,
      storedMeta,
    });

    const matchedPayment =
      enrollment.payment || paymentByEnrollmentId.get(enrollmentId) || null;

    const statusStr = enrollment.status || "Enrolled";
    const isEnrolledActive =
      statusStr !== "Inactive" && statusStr !== "Cancelled";

    const courseFee =
      matchedPayment?.totalAmount ??
      matchedCourse?.fee ??
      rawCourse?.fee ??
      enrollment.courseFee ??
      null;

    const amountValue =
      matchedPayment &&
      ["Paid", "Partially Paid"].includes(matchedPayment.paymentStatus)
        ? matchedPayment.paidAmount
        : courseFee;

    const createdAt = enrollment.createdAt || enrollment.preferredDate || null;

    rows.push({
      _id: enrollmentId,
      rowType: "enrollment",
      enrollmentId,
      userId: matchedUser?._id || null,
      paymentRecordId: matchedPayment?._id || null,
      name: enrollment.name || matchedUser?.name || "Student",
      email: email || "N/A",
      phone: enrollment.phone || matchedUser?.phone || "N/A",
      gender: matchedUser?.gender || enrollment.gender || "N/A",
      profileImage: matchedUser?.profileImage || "",
      courseId: courseId || null,
      course: courseName,
      courseName,
      courseImage: matchedCourse?.image || rawCourse?.image || "",
      trainerId:
        enrollment.trainerId?._id ||
        enrollment.trainerId ||
        matchedCourse?.trainerId?._id ||
        matchedCourse?.trainerId ||
        null,
      trainerName: trainer.name,
      trainerImage: trainer.image || enrollment.trainerImage || "",
      createdAt,
      enrollmentDate: formatEnrollmentDate(createdAt),
      status: isEnrolledActive,
      isEnrolled: isEnrolledActive,
      statusLabel: isEnrolledActive ? statusStr : "Inactive",
      amountValue,
      totalAmount: courseFee ?? amountValue,
      remainingAmount: matchedPayment?.remainingAmount ?? 0,
      paymentStatus: matchedPayment?.paymentStatus || "Pending",
      paymentType: matchedPayment?.paymentType || "Full",
      batch: enrollment.batch || "",
      preferredDate: enrollment.preferredDate || "",
      qualification: enrollment.qualification || "",
      address: enrollment.address || "",
      canManageUser: true,
    });
  });

  // 2. Fallback: Course Payments whose enrollment was not in enrollmentsList
  const sortedPayments = [...paymentsList].sort(
    (a, b) =>
      new Date(b.createdAt || 0).getTime() -
      new Date(a.createdAt || 0).getTime()
  );

  sortedPayments.forEach((payment) => {
    const isCoursePayment =
      payment.paymentFor === "Course" ||
      Boolean(payment.enrollmentId) ||
      (Boolean(payment.courseId) && !payment.appointmentId);

    if (!isCoursePayment) return;

    const enrollment =
      payment.enrollmentId && typeof payment.enrollmentId === "object"
        ? payment.enrollmentId
        : {};
    const enrollmentId =
      enrollment._id ||
      (typeof payment.enrollmentId === "string" ? payment.enrollmentId : "");

    if (enrollmentId && coveredEnrollmentIds.has(String(enrollmentId))) {
      return;
    }

    const rawCourse =
      payment.courseId && typeof payment.courseId === "object"
        ? payment.courseId
        : null;
    const courseId =
      rawCourse?._id ||
      (typeof payment.courseId === "string" ? payment.courseId : "") ||
      enrollment.courseId?._id ||
      enrollment.courseId ||
      "";
    const matchedCourse =
      (courseId && courseById.get(String(courseId))) ||
      rawCourse ||
      (enrollment.course &&
        courseByName.get(String(enrollment.course).trim().toLowerCase())) ||
      null;

    const courseName =
      rawCourse?.courseName ||
      matchedCourse?.courseName ||
      enrollment.course ||
      "Course";

    const rawUser =
      payment.userId && typeof payment.userId === "object"
        ? payment.userId
        : null;
    const email = (
      enrollment.email ||
      rawUser?.email ||
      payment.email ||
      ""
    ).trim();
    const emailKey = email.toLowerCase();

    const matchedUser =
      (rawUser?._id && userById.get(String(rawUser._id))) ||
      (enrollment.userId && userById.get(String(enrollment.userId))) ||
      (emailKey && userByEmail.get(emailKey)) ||
      null;

    const dedupeKey = enrollmentId
      ? `enroll:${enrollmentId}`
      : `${emailKey}::${courseName.trim().toLowerCase()}`;

    if (coveredKeys.has(dedupeKey)) return;
    coveredKeys.add(dedupeKey);

    if (matchedUser && Number(matchedUser.userType) === 3) {
      coveredUserIds.add(String(matchedUser._id));
    }

    const storedMeta = getStoredTrainerMeta({
      enrollmentId,
      email,
      courseId,
      courseName,
    });

    const trainer = resolveCourseTrainer({
      course: matchedCourse,
      enrollment,
      trainersList,
      storedMeta,
    });

    const linkedStudentUserId =
      matchedUser && Number(matchedUser.userType) === 3 ? matchedUser._id : null;

    const userStatusFlag =
      matchedUser && Number(matchedUser.userType) === 3
        ? matchedUser.status === true || matchedUser.status === "true"
        : enrollment.status !== false && enrollment.status !== "Inactive";

    const createdAt = enrollment.createdAt || payment.createdAt || null;
    const amountValue =
      payment.paidAmount ?? payment.totalAmount ?? matchedCourse?.fee ?? null;

    rows.push({
      _id: enrollmentId || linkedStudentUserId || payment._id,
      rowType: enrollmentId ? "enrollment" : "user",
      userId: linkedStudentUserId,
      enrollmentId: enrollmentId || null,
      paymentRecordId: payment._id,
      name: enrollment.name || matchedUser?.name || rawUser?.name || "Student",
      email: email || "N/A",
      phone:
        enrollment.phone || matchedUser?.phone || rawUser?.phone || "N/A",
      gender: matchedUser?.gender || enrollment.gender || "N/A",
      profileImage:
        matchedUser?.profileImage || rawUser?.profileImage || "",
      course: courseName,
      courseName,
      courseImage: matchedCourse?.image || rawCourse?.image || "",
      trainerName: trainer.name,
      trainerImage: trainer.image,
      createdAt,
      enrollmentDate: formatEnrollmentDate(createdAt),
      status: userStatusFlag,
      isEnrolled: userStatusFlag,
      statusLabel: userStatusFlag ? "Enrolled" : "Inactive",
      amountValue,
      totalAmount: payment.totalAmount ?? matchedCourse?.fee ?? amountValue,
      remainingAmount: payment.remainingAmount ?? 0,
      paymentStatus: payment.paymentStatus || "Pending",
      paymentType: payment.paymentType || "Full",
      batch: enrollment.batch || "",
      preferredDate: enrollment.preferredDate || "",
      canManageUser: Boolean(linkedStudentUserId || enrollmentId),
    });
  });

  // 3. Directly registered / admin-managed Student accounts (userType === 3) without a separate enrollment record
  allUsers
    .filter((u) => Number(u.userType) === 3 && !coveredUserIds.has(String(u._id)))
    .forEach((student) => {
      const courseName = (student.course || "").trim() || "N/A";
      const matchedCourse =
        courseName !== "N/A"
          ? courseByName.get(courseName.toLowerCase())
          : null;

      const matchedPayment = paymentsList.find((pay) => {
        const payUserId = pay?.userId?._id || pay?.userId;
        const payEnrollId = pay?.enrollmentId?._id || pay?.enrollmentId;
        const payEmail =
          pay?.userId?.email || pay?.enrollmentId?.email || pay?.email || "";
        return (
          (payUserId && String(payUserId) === String(student._id)) ||
          (payEnrollId && String(payEnrollId) === String(student._id)) ||
          (payEmail &&
            student.email &&
            payEmail.toLowerCase() === student.email.trim().toLowerCase())
        );
      });

      const storedMeta = getStoredTrainerMeta({
        enrollmentId: student._id,
        email: student.email,
        courseId: matchedCourse?._id,
        courseName,
      });

      const trainer = resolveCourseTrainer({
        course: matchedCourse,
        enrollment: student,
        trainersList,
        storedMeta,
      });

      const isActive = student.status === true || student.status === "true";
      const amountValue =
        matchedPayment?.paidAmount ??
        matchedPayment?.totalAmount ??
        matchedCourse?.fee ??
        null;

      rows.push({
        ...student,
        rowType: "user",
        userId: student._id,
        enrollmentId: null,
        name: student.name || "Student",
        email: student.email || "N/A",
        phone: student.phone || "N/A",
        course: courseName,
        courseName: courseName === "N/A" ? "General Academy" : courseName,
        courseImage: matchedCourse?.image || "",
        trainerName: trainer.name,
        trainerImage: trainer.image,
        createdAt: student.createdAt,
        enrollmentDate: formatEnrollmentDate(student.createdAt),
        status: isActive,
        isEnrolled: isActive,
        statusLabel: isActive ? "Enrolled" : "Inactive",
        amountValue,
        totalAmount: matchedPayment?.totalAmount ?? matchedCourse?.fee ?? amountValue,
        remainingAmount: matchedPayment?.remainingAmount ?? 0,
        paymentStatus: matchedPayment?.paymentStatus || null,
        paymentType: matchedPayment?.paymentType || null,
        batch: student.batch || "",
        preferredDate: student.preferredDate || "",
        canManageUser: true,
      });
    });

  return rows.sort(
    (a, b) =>
      new Date(b.createdAt || 0).getTime() -
      new Date(a.createdAt || 0).getTime()
  );
};
