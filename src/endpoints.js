
export const BASE_URL = "http://localhost:2000";

export const ADMIN_BASE_URL = BASE_URL + "/admin";
export const CUSTOMER_BASE_URL = BASE_URL + "/api";
export const STUDENT_BASE_URL = BASE_URL + "/student";
export const BEAUTICIAN_BASE_URL = BASE_URL + "/beautician";

// Protected Category API (Admin)
export const CATEGORY_BASE_URL = BASE_URL + "/admin/category";

// Public Category API (Registration)
export const PUBLIC_CATEGORY_BASE_URL = CUSTOMER_BASE_URL + "/category";

// Auth APIs
export const REGISTER = "/register";
export const LOGIN = "/login";

// Service APIs
export const SERVICES = "/service/add";
export const ALLSERVICES = "/service/all";
export const SINGLESERVICE = "/service/single";
export const UPDATESERVICE = "/service/update";
export const HARDDELETE = "/service/harddelete";
export const SOFTDELETE = "/service/softdelete";

// Course APIs
export const COURSES = "/course/add";
export const COURSESALL = "/course/all";
export const SINGLECOURSE = "/course/single";
export const COURSESOFTDELETE = "/course/softdelete";
export const UPDATECOURSE = "/course/update";

// Appointment APIs
export const ADDAPOINTMENT = "/appointment/add";
export const ALLADDAPOINTMENT = "/appointment/all";
export const UPDATEADDAPOINTMENT = "/appointment/update";
export const SOFTDELETEADDAPOINTMENT = "/appointment/softdelete";

// Category API
export const ALLCATEGORY = "/all";

// User APIs
export const ALLUSERS = "/user/all";

// PROFILE APIs
export const MYPROFILE = "/profile";

// Instructor / Beautician API
export const INSTRUCTORS = "/user/instructors";

export const UPDATEPROFILE = "/profile/update";
export const CHANGEPASSWORD = "/changepassword";
