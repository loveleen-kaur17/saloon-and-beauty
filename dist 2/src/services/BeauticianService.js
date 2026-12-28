



import axios from "axios";
import { BEAUTICIAN_APPOINTMENTS, BEAUTICIAN_BASE_URL, BEAUTICIAN_CLIENTS, BEAUTICIAN_DASHBOARD, BEAUTICIAN_UPDATE_APPOINTMENT, CHANGEPASSWORD, MYPROFILE, UPDATEPROFILE } from "../endpoints.js";

// Token Header
const getHeaders = () => ({
  headers: {
    Authorization: localStorage.getItem("token"),
  },
});

// Dashboard
export const getBeauticianDashboard = () =>
  axios.get(
    BEAUTICIAN_BASE_URL + BEAUTICIAN_DASHBOARD,
    getHeaders()
  );

// My Appointments
export const getMyAppointments = (data = {}) =>
  axios.post(
    BEAUTICIAN_BASE_URL + BEAUTICIAN_APPOINTMENTS,
    data,
    getHeaders()
  );

// Update Appointment Status
export const updateAppointmentStatus = (data) =>
  axios.post(
    BEAUTICIAN_BASE_URL + BEAUTICIAN_UPDATE_APPOINTMENT,
    data,
    getHeaders()
  );

// My Clients
export const getMyClients = () =>
  axios.get(
    BEAUTICIAN_BASE_URL + BEAUTICIAN_CLIENTS,
    getHeaders()
  );

// My Profile
export const getBeauticianProfile = () =>
  axios.get(
    BEAUTICIAN_BASE_URL + MYPROFILE,
    getHeaders()
  );

// Update Profile
export const updateBeauticianProfile = (data) =>
  axios.post(
    BEAUTICIAN_BASE_URL + UPDATEPROFILE,
    data,
    getHeaders()
  );

// Change Password
export const changeBeauticianPassword = (data) =>
  axios.post(
    BEAUTICIAN_BASE_URL + CHANGEPASSWORD,
    data,
    getHeaders()
  );
