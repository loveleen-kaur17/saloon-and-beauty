
export const BASE_URL = "http://localhost:2000";

export const ADMIN_BASE_URL = BASE_URL + "/admin";
export const CUSTOMER_BASE_URL = BASE_URL + "/api";
export const STUDENT_BASE_URL = BASE_URL + "/student";
export const BEAUTICIAN_BASE_URL = BASE_URL + "/beautician";

export const CATEGORY_BASE_URL = BASE_URL + "/admin/category";
export const PUBLIC_CATEGORY_BASE_URL = CUSTOMER_BASE_URL + "/category";

export const REGISTER = "/register";
export const LOGIN = "/login";

// Services
export const SERVICES = "/service/add";
export const ALLSERVICES = "/service/all";
export const SINGLESERVICE = "/service/single";
export const UPDATESERVICE = "/service/update";
export const HARDDELETE = "/service/harddelete";
export const SOFTDELETE = "/service/softdelete";

// Courses
export const COURSES = "/course/add";
export const COURSESALL = "/course/all";
export const SINGLECOURSE = "/course/single";
export const COURSESOFTDELETE = "/course/softdelete";
export const UPDATECOURSE = "/course/update";

// Appointments
export const ADDAPOINTMENT = "/appointment/add";
export const ALLADDAPOINTMENT = "/appointment/all";
export const UPDATEADDAPOINTMENT = "/appointment/update";
export const SOFTDELETEADDAPOINTMENT = "/appointment/softdelete";

// Users and Categories
export const ALLCATEGORY = "/all";
export const ALLUSERS = "/user/all";
export const INSTRUCTORS = "/user/instructors";
export const TOGGLE_USER_STATUS = "/user/toggle-status";
export const DELETE_USER = "/user/delete";

// Profile
export const MYPROFILE = "/profile";
export const UPDATEPROFILE = "/profile/update";
export const CHANGEPASSWORD = "/changepassword";

// Beautician Panel
export const BEAUTICIAN_DASHBOARD = "/dashboard";
export const BEAUTICIAN_APPOINTMENTS = "/appointment/all";
export const BEAUTICIAN_UPDATE_APPOINTMENT = "/appointment/status";
export const BEAUTICIAN_CLIENTS = "/clients";

export const DASHBOARD = "/dashboard";
