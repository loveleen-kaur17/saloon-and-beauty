
import axios from "axios";

import {
  ADMIN_BASE_URL,
  CATEGORY_BASE_URL,
  PUBLIC_CATEGORY_BASE_URL,
  ALLSERVICES,
  SERVICES,
  SINGLESERVICE,
  UPDATESERVICE,
  HARDDELETE,
  SOFTDELETE,
  COURSES,
  COURSESALL,
  SINGLECOURSE,
  COURSESOFTDELETE,
  UPDATECOURSE,
  ADDAPOINTMENT,
  ALLADDAPOINTMENT,
  UPDATEADDAPOINTMENT,
  SOFTDELETEADDAPOINTMENT,
  ALLUSERS,
  INSTRUCTORS,
  ALLCATEGORY,
  CUSTOMER_BASE_URL,
} from "../endpoints";

// ================= TOKEN CONFIG =================

function getToken() {
  return {
    headers: {
      Authorization: localStorage.getItem("token"),
    },
  };
}

// ================= DASHBOARD API =================

export function GetAdminDashboard() {
  return axios.get(
    ADMIN_BASE_URL + "/dashboard",
    getToken()
  );
}

// ================= SERVICE APIs =================

export function AddServices(data) {
  return axios.post(
    ADMIN_BASE_URL + SERVICES,
    data,
    getToken()
  );
}

export function AllServices(data = {}) {
  return axios.post(
    ADMIN_BASE_URL + ALLSERVICES,
    data,
    getToken()
  );
}

export function SingleService(data) {
  return axios.post(
    ADMIN_BASE_URL + SINGLESERVICE,
    data,
    getToken()
  );
}

export function UpdateService(data) {
  return axios.post(
    ADMIN_BASE_URL + UPDATESERVICE,
    data,
    getToken()
  );
}

export function HardDeleteService(data) {
  return axios.post(
    ADMIN_BASE_URL + HARDDELETE,
    data,
    getToken()
  );
}

export function SoftDeleteService(data) {
  return axios.post(
    ADMIN_BASE_URL + SOFTDELETE,
    data,
    getToken()
  );
}

export function ToggleServiceStatus(data) {
  return axios.post(
    ADMIN_BASE_URL + "/service/toggle-status",
    data,
    getToken()
  );
}

// ================= COURSE APIs =================

export function Courseadd(data) {
  return axios.post(
    ADMIN_BASE_URL + COURSES,
    data,
    getToken()
  );
}

export function AllCourse(data = {}) {
  return axios.post(
    ADMIN_BASE_URL + COURSESALL,
    data,
    getToken()
  );
}

export function Singlecourse(data) {
  return axios.post(
    ADMIN_BASE_URL + SINGLECOURSE,
    data,
    getToken()
  );
}

export function UpdateCourse(data) {
  return axios.post(
    ADMIN_BASE_URL + UPDATECOURSE,
    data,
    getToken()
  );
}

// Course Soft Delete
export function SoftDeletecourse(data) {
  return axios.post(
    ADMIN_BASE_URL + COURSESOFTDELETE,
    data,
    getToken()
  );
}

// Course Status Toggle
export function ToggleCourseStatus(data) {
  return axios.post(
    ADMIN_BASE_URL + "/course/toggle-status",
    data,
    getToken()
  );
}

// ================= CATEGORY APIs =================

export function AllCategory() {
  return axios.get(
    CATEGORY_BASE_URL + ALLCATEGORY,
    getToken()
  );
}

export function GetPublicCategories() {
  return axios.get(
    PUBLIC_CATEGORY_BASE_URL + ALLCATEGORY
  );
}

// ================= APPOINTMENT APIs =================

export function addappointment(data) {
  return axios.post(
    CUSTOMER_BASE_URL + ADDAPOINTMENT,
    data,
    getToken()
  );
}

export function allappointment(data) {
  return axios.post(
    ADMIN_BASE_URL + ALLADDAPOINTMENT,
    data,
    getToken()
  );
}

export function updateappointment(data) {
  return axios.post(
    ADMIN_BASE_URL + UPDATEADDAPOINTMENT,
    data,
    getToken()
  );
}

export function softdeleteappointment(data) {
  return axios.post(
    ADMIN_BASE_URL + SOFTDELETEADDAPOINTMENT,
    data,
    getToken()
  );
}

// ================= USER APIs =================

export function GetAllUsers() {
  return axios.post(
    ADMIN_BASE_URL + ALLUSERS,
    {},
    getToken()
  );
}

export function ToggleUserStatus(data) {
  return axios.post(
    ADMIN_BASE_URL + "/user/toggle-status",
    data,
    getToken()
  );
}

// User Soft Delete
export function DeleteUser(data) {
  return axios.post(
    ADMIN_BASE_URL + "/user/delete",
    data,
    getToken()
  );
}

// ================= BEAUTICIAN APIs =================

export function GetAllInstructors() {
  return axios.post(
    ADMIN_BASE_URL + INSTRUCTORS,
    {},
    getToken()
  );
}

// ================= ADD BEAUTICIAN API =================

export function AddBeautician(data) {
  return axios.post(
    ADMIN_BASE_URL + "/user/beautician/add",
    data,
    {
      headers: {
        Authorization: localStorage.getItem("token"),
        "Content-Type": "multipart/form-data"
      }
    }
  );
}