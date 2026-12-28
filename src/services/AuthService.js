
import axios from "axios";
import {
  ALLSERVICES,
  BASE_URL,
  CUSTOMER_BASE_URL,
  LOGIN,
  MYPROFILE,
  UPDATEPROFILE,
  CHANGEPASSWORD,
  REGISTER,
  SINGLESERVICE,
  INSTRUCTORS
} from "../endpoints";


export const setData = (data) => {
  localStorage.setItem("token", data.token || "");
  localStorage.setItem("email", data.email || "");
  localStorage.setItem("userType", data.userType ?? "");
  localStorage.setItem("name", data.name || "");
  if (data.userId) {
    localStorage.setItem("userId", data.userId);
  }
  if (data.autoId) {
    localStorage.setItem("autoId", data.autoId);
  }

  window.dispatchEvent(new Event("authChanged"));
};


export const Register = async (data) => {
  const result = await axios.post(`${CUSTOMER_BASE_URL}${REGISTER}`, data);
  return result.data;
};


export const login = async (data) => {
  const result = await axios.post(`${CUSTOMER_BASE_URL}${LOGIN}`, data);
  return result.data;
};


export function GetAllServices() {
  return axios.post(CUSTOMER_BASE_URL + ALLSERVICES, {});
}


export function GetSingleService(data) {
  return axios.post(CUSTOMER_BASE_URL + SINGLESERVICE, data);
}


// Get My Profile
export function getmyprofile() {
  return axios.get(CUSTOMER_BASE_URL + MYPROFILE, {
    headers: {
      Authorization: localStorage.getItem("token")
    }
  });
}


// Update My Profile
// Update My Profile
export function updateMyProfile(data) {
  return axios.post(
    CUSTOMER_BASE_URL + UPDATEPROFILE,
    data,
    {
      headers: {
        Authorization: localStorage.getItem("token")
      }
    }
  );
}

// Change My Password
export function changeMyPassword(data) {
  return axios.post(
    CUSTOMER_BASE_URL + CHANGEPASSWORD,
    data,
    {
      headers: {
        Authorization: localStorage.getItem("token")
      }
    }
  );
}

// Get All Beauticians
export function getAllBeauticians() {
  return axios.post(
    ADMIN_BASE_URL + INSTRUCTORS,
    {},
    {
      headers: {
        Authorization: localStorage.getItem("token")
      }
    }
  );
}
