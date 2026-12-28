
export const BASE_URL = "http://localhost:2000";

export const ADMIN_BASE_URL = BASE_URL + "/admin";
export const CUSTOMER_BASE_URL = BASE_URL + "/api";
export const STUDENT_BASE_URL = BASE_URL + "/student";
export const BEAUTICIAN_BASE_URL = BASE_URL + "/beautician";

export const CATEGORY_BASE_URL = BASE_URL + "/admin/category";
export const PUBLIC_CATEGORY_BASE_URL = CUSTOMER_BASE_URL + "/category";

// ================= AUTH =================

export const REGISTER = "/register";
export const LOGIN = "/login";

// ================= SERVICES =================

export const SERVICES = "/service/add";
export const ALLSERVICES = "/service/all";
export const SINGLESERVICE = "/service/single";
export const UPDATESERVICE = "/service/update";
export const HARDDELETE = "/service/harddelete";
export const SOFTDELETE = "/service/softdelete";

// ================= COURSES =================

export const COURSES = "/course/add";
export const COURSESALL = "/course/all";
export const SINGLECOURSE = "/course/single";
export const COURSESOFTDELETE = "/course/softdelete";
export const UPDATECOURSE = "/course/update";

// ================= APPOINTMENTS =================

export const ADDAPOINTMENT = "/appointment/add";
export const ALLADDAPOINTMENT = "/appointment/all";
export const UPDATEADDAPOINTMENT = "/appointment/update";
export const SOFTDELETEADDAPOINTMENT = "/appointment/softdelete";

// ================= USERS =================

export const ALLUSERS = "/user/all";
export const INSTRUCTORS = "/user/instructors";
export const TOGGLE_USER_STATUS = "/user/toggle-status";
export const DELETE_USER = "/user/delete";

// ================= CATEGORIES =================

export const ALLCATEGORY = "/all";
export const ADD_CATEGORY = "/add";
export const TOGGLE_CATEGORY_STATUS = "/toggle-status";
export const DELETE_CATEGORY = "/delete";

// ================= PROFILE =================

export const MYPROFILE = "/profile";
export const UPDATEPROFILE = "/profile/update";
export const CHANGEPASSWORD = "/changepassword";

// ================= BEAUTICIAN PANEL =================

export const BEAUTICIAN_DASHBOARD = "/dashboard";
export const BEAUTICIAN_APPOINTMENTS = "/appointment/all";
export const BEAUTICIAN_UPDATE_APPOINTMENT = "/appointment/status";
export const BEAUTICIAN_CLIENTS = "/clients";

// ================= DASHBOARD =================

export const DASHBOARD = "/dashboard";

// ================= ENROLLMENT =================

export const ENROLLMENT_ADD = "/enrollment/add";
export const ENROLLMENT_MY = "/enrollment/my";
export const ENROLLMENTS_ALL = "/enrollment/all";
export const ENROLLMENT_SINGLE = "/enrollment/single";
export const ENROLLMENT_UPDATE = "/enrollment/update";
export const ENROLLMENT_TOGGLE_STATUS = "/enrollment/toggle-status";
export const ENROLLMENT_DELETE = "/enrollment/delete";
export const STUDENT_ENROLLMENTS = "/enrollments";

// ================= PAYMENT =================

export const CREATE_PAYMENT_ORDER = "/api/payment/create-order";
export const VERIFY_PAYMENT = "/api/payment/verify-payment";
export const GET_ALL_PAYMENTS = "/api/payment/all";
