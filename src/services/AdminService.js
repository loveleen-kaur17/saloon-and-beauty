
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
  ADD_CATEGORY,
  TOGGLE_CATEGORY_STATUS,
  DELETE_CATEGORY,
  CREATE_PAYMENT_ORDER,
  VERIFY_PAYMENT,
  ENROLLMENT_ADD,
  ENROLLMENT_MY,
  ENROLLMENTS_ALL,
  ENROLLMENT_SINGLE,
  ENROLLMENT_UPDATE,
  ENROLLMENT_TOGGLE_STATUS,
  ENROLLMENT_DELETE,
  STUDENT_ENROLLMENTS,
  STUDENT_BASE_URL,
  BASE_URL,
  GET_ALL_PAYMENTS,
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
  return axios.post(ADMIN_BASE_URL + SERVICES, data, getToken());
}

export function AllServices(data = {}) {
  return axios.post(ADMIN_BASE_URL + ALLSERVICES, data, getToken());
}

export function SingleService(data) {
  return axios.post(ADMIN_BASE_URL + SINGLESERVICE, data, getToken());
}

export function UpdateService(data) {
  return axios.post(ADMIN_BASE_URL + UPDATESERVICE, data, getToken());
}

export function HardDeleteService(data) {
  return axios.post(ADMIN_BASE_URL + HARDDELETE, data, getToken());
}

export function SoftDeleteService(data) {
  return axios.post(ADMIN_BASE_URL + SOFTDELETE, data, getToken());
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
  return axios.post(ADMIN_BASE_URL + COURSES, data, getToken());
}

export function AllCourse(data = {}) {
  return axios.post(ADMIN_BASE_URL + COURSESALL, data, getToken());
}

export function Singlecourse(data) {
  return axios.post(ADMIN_BASE_URL + SINGLECOURSE, data, getToken());
}

export function UpdateCourse(data) {
  return axios.post(ADMIN_BASE_URL + UPDATECOURSE, data, getToken());
}

export function SoftDeletecourse(data) {
  return axios.post(ADMIN_BASE_URL + COURSESOFTDELETE, data, getToken());
}

export function ToggleCourseStatus(data) {
  return axios.post(
    ADMIN_BASE_URL + "/course/toggle-status",
    data,
    getToken()
  );
}

// ================= CATEGORY APIs =================

// Get All Categories
export function AllCategory() {
  return axios.get(
    CATEGORY_BASE_URL + ALLCATEGORY,
    getToken()
  );
}

// Add Category
export function AddCategory(data) {
  return axios.post(
    CATEGORY_BASE_URL + ADD_CATEGORY,
    data,
    getToken()
  );
}

// Toggle Category Status
export function ToggleCategoryStatus(data) {
  return axios.post(
    CATEGORY_BASE_URL + TOGGLE_CATEGORY_STATUS,
    data,
    getToken()
  );
}

// Delete Category (Soft Delete)
export function DeleteCategory(data) {
  return axios.post(
    CATEGORY_BASE_URL + DELETE_CATEGORY,
    data,
    getToken()
  );
}

// Get Active Categories (Public)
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

export function allappointment(data = {}) {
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
    CUSTOMER_BASE_URL + INSTRUCTORS,
    {}
  );
}

export function AddBeautician(data) {
  return axios.post(
    ADMIN_BASE_URL + "/user/beautician/add",
    data,
    getToken()
  );
}

// ================= ENROLLMENT APIs =================

export function AddEnrollment(data) {
  const token = localStorage.getItem("token");
  return axios.post(
    CUSTOMER_BASE_URL + ENROLLMENT_ADD,
    data,
    token ? getToken() : undefined
  );
}

export function GetAllEnrollments(data = {}) {
  return axios.post(
    ADMIN_BASE_URL + ENROLLMENTS_ALL,
    data,
    getToken()
  );
}

export function GetSingleEnrollment(data) {
  return axios.post(
    ADMIN_BASE_URL + ENROLLMENT_SINGLE,
    data,
    getToken()
  );
}

export function UpdateEnrollment(data) {
  return axios.post(
    ADMIN_BASE_URL + ENROLLMENT_UPDATE,
    data,
    getToken()
  );
}

export function ToggleEnrollmentStatus(data) {
  return axios.post(
    ADMIN_BASE_URL + ENROLLMENT_TOGGLE_STATUS,
    data,
    getToken()
  );
}

export function DeleteEnrollment(data) {
  return axios.post(
    ADMIN_BASE_URL + ENROLLMENT_DELETE,
    data,
    getToken()
  );
}

export function GetMyEnrollments() {
  const userType = Number(localStorage.getItem("userType"));
  const url =
    userType === 3
      ? STUDENT_BASE_URL + STUDENT_ENROLLMENTS
      : CUSTOMER_BASE_URL + ENROLLMENT_MY;
  return axios.get(url, getToken());
}

// ================= PAYMENT APIs =================
export function CreatePaymentOrder(data) {
  return axios.post(
    BASE_URL + CREATE_PAYMENT_ORDER,
    data,
    getToken()
  );
}

export function VerifyPayment(data) {
  return axios.post(
    BASE_URL + VERIFY_PAYMENT,
    data,
    getToken()
  );
}


export function GetAllPayments() {
  return axios.get(
    BASE_URL + GET_ALL_PAYMENTS,
    getToken()
  );
}


