
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { getmyprofile, login } from "../../services/AuthService";
import {
  GetAllInstructors,
  AllCourse,
} from "../../services/AdminService";

const steps = ["Trainer", "Course", "Details", "Schedule", "Review"];

const emptyForm = {
  studentName: "",
  email: "",
  phone: "",
  age: "",
  dateOfBirth: "",
  qualification: "",
  address: "",
  batch: "",
  preferredDate: "",
};

const getArray = (res, keys = []) => {
  const data = res?.data;

  if (Array.isArray(data)) return data;

  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
    if (Array.isArray(data?.data?.[key])) return data.data[key];
  }

  if (Array.isArray(data?.data)) return data.data;

  return [];
};

const trainerName = (item) =>
  item?.name || item?.fullName || item?.username || "Beauty Expert";

const trainerImage = (item) =>
  item?.image ||
  item?.profileImage ||
  item?.profilePhoto ||
  item?.photo ||
  "";

const courseImage = (item) =>
  item?.image || item?.courseImage || "";

const styles = `
.elora-enroll {
  --cream:#F8F0E7;
  --ivory:#FFFAF4;
  --gold:#B9874D;
  --brown:#50382A;
  --muted:#8A7768;
  --line:#EAD9C7;
  min-height:100vh;
  padding:18px;
  background:var(--cream);
  color:var(--brown);
  font-family:Arial,sans-serif;
}

.elora-enroll * {
  box-sizing:border-box;
}

.enroll-shell {
  max-width:1450px;
  margin:auto;
  min-height:720px;
  background:var(--ivory);
  border:1px solid var(--line);
  box-shadow:0 15px 50px #50382A0D;
}

.enroll-header {
  min-height:78px;
  padding:12px 30px;
  display:grid;
  grid-template-columns:1fr 2fr 1fr;
  align-items:center;
  border-bottom:1px solid var(--line);
}

.enroll-logo {
  display:flex;
  align-items:center;
  gap:9px;
}

.logo-symbol {
  height:38px;
  width:29px;
  border:1px solid var(--gold);
  border-radius:50%;
  display:grid;
  place-items:center;
  color:var(--gold);
  font:22px Georgia,serif;
}

.enroll-logo strong {
  display:block;
  font:17px Georgia,serif;
  letter-spacing:1px;
}

.enroll-logo span {
  display:block;
  font-size:8px;
  letter-spacing:1.5px;
  margin-top:2px;
}

.step-progress {
  display:flex;
  justify-content:center;
  align-items:center;
}

.progress-item {
  flex:1;
  max-width:105px;
  display:flex;
  align-items:center;
  flex-direction:column;
  position:relative;
  gap:7px;
  color:#A99B8D;
  font-size:10px;
}

.progress-item:not(:last-child)::after {
  content:"";
  position:absolute;
  top:13px;
  left:calc(50% + 15px);
  width:calc(100% - 30px);
  height:1px;
  background:#E2D3C3;
}

.progress-circle {
  width:27px;
  height:27px;
  border-radius:50%;
  border:1px solid #D9C8B6;
  background:#FFF9F1;
  display:grid;
  place-items:center;
  font-size:11px;
  z-index:1;
}

.progress-item.active {
  color:var(--brown);
}

.progress-item.active .progress-circle {
  background:var(--gold);
  color:white;
  border-color:var(--gold);
}

.help-label {
  text-align:right;
  font-size:11px;
}

.help-label span {
  color:var(--gold);
}

/* MAIN LAYOUT */

.enroll-main {
  display:grid;
  grid-template-columns:245px minmax(0,1fr);
  height:650px;
  min-height:650px;
  overflow:hidden;
}

.enroll-sidebar {
  position:relative;
  overflow:hidden;
  height:650px;
  min-height:650px;
  padding:65px 28px;
  background:#F4E8D9;
  border-right:1px solid var(--line);
}

.sidebar-eyebrow {
  font-size:9px;
  letter-spacing:1.5px;
  color:var(--gold);
  margin-bottom:18px;
}

.sidebar-eyebrow span {
  display:inline-block;
  width:17px;
  height:1px;
  background:var(--gold);
  vertical-align:middle;
  margin-right:6px;
}

.enroll-sidebar h1 {
  font:400 32px/1.12 Georgia,serif;
  margin:0 0 17px;
}

.enroll-sidebar h1 i {
  color:#A87848;
}

.enroll-sidebar>p {
  font-size:11px;
  line-height:1.8;
  color:#786758;
}

.sidebar-points {
  list-style:none;
  padding:0;
  margin-top:30px;
}

.sidebar-points li {
  font-size:10px;
  margin:17px 0;
  color:#6D5846;
}

.sidebar-flower {
  position:absolute;
  bottom:15px;
  left:30px;
  font:100px Georgia,serif;
  color:#B8874D38;
}

.sidebar-script {
  font:italic 28px/1.4 Georgia,serif;
  color:var(--gold);
  margin-top:50px;
  transform:rotate(-8deg);
}

/* CONTENT */

.enroll-content {
  height:650px;
  min-height:650px;
  min-width:0;
  padding:42px 45px 30px;
  display:flex;
  flex-direction:column;
  overflow-y:auto;
  overflow-x:hidden;
  scrollbar-width:thin;
  scrollbar-color:#D6B995 transparent;
}

.enroll-content::-webkit-scrollbar {
  width:5px;
}

.enroll-content::-webkit-scrollbar-thumb {
  background:#D6B995;
  border-radius:10px;
}

.content-heading {
  margin-bottom:28px;
  flex-shrink:0;
}

.content-heading>span {
  font-size:9px;
  letter-spacing:1.7px;
  color:var(--gold);
}

.content-heading h2 {
  font:400 29px Georgia,serif;
  margin:9px 0 7px;
}

.content-heading p {
  color:var(--muted);
  font-size:11px;
  line-height:1.7;
  margin:0;
}

.trainer-grid,
.course-grid {
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  gap:16px;
  flex-shrink:0;
}

.trainer-card,
.course-card {
  background:#FFFCF8;
  border:1px solid #E8D9C9;
  border-radius:8px;
  overflow:hidden;
  transition:.3s;
}

.trainer-card:hover,
.trainer-card.selected,
.course-card:hover,
.course-card.selected {
  border-color:var(--gold);
  transform:translateY(-3px);
  box-shadow:0 8px 24px #8F643A1F;
}

.trainer-select {
  width:100%;
  height:190px;
  padding:0;
  border:0;
  background:#E9D8C7;
  position:relative;
  cursor:pointer;
  display:block;
}

.trainer-select img,
.modal-photo img {
  width:100%;
  height:100%;
  object-fit:cover;
  object-position:center top;
}

.image-placeholder {
  width:100%;
  height:100%;
  display:grid;
  place-items:center;
  background:linear-gradient(145deg,#E8D6C3,#C5A88A);
  color:white;
  font:42px Georgia,serif;
}

.trainer-check,
.course-check {
  position:absolute;
  top:9px;
  right:9px;
  width:23px;
  height:23px;
  border-radius:50%;
  display:grid;
  place-items:center;
  background:var(--gold);
  color:white;
  font-size:12px;
}

.trainer-info {
  padding:14px 10px 15px;
  text-align:center;
}

.trainer-info h3 {
  font:400 16px Georgia,serif;
  margin:0 0 5px;
}

.trainer-info p {
  color:var(--muted);
  font-size:10px;
  margin:0 0 9px;
}

.experience-label {
  display:block;
  font-size:9px;
  color:var(--gold);
}

.text-link {
  border:0;
  background:transparent;
  color:var(--brown);
  font-size:10px;
  margin-top:13px;
  cursor:pointer;
  border-bottom:1px solid #D7B98F;
  padding-bottom:3px;
}

.course-image {
  height:145px;
  position:relative;
  background:#E9D8C7;
  overflow:hidden;
}

.course-image img {
  width:100%;
  height:100%;
  object-fit:cover;
}

.course-image-placeholder {
  height:100%;
  display:grid;
  place-items:center;
  font:25px Georgia,serif;
  letter-spacing:4px;
  color:#A37B51;
  background:#E9D8C7;
}

.course-info {
  padding:13px;
}

.course-info>span {
  color:var(--gold);
  font-size:8px;
  letter-spacing:1px;
}

.course-info h3 {
  font:400 17px Georgia,serif;
  margin:8px 0;
}

.course-info p {
  color:var(--muted);
  font-size:10px;
  margin:0;
}

.course-bottom {
  display:flex;
  justify-content:space-between;
  align-items:center;
  border-top:1px solid var(--line);
  margin-top:13px;
  padding-top:10px;
}

.course-bottom strong {
  font-size:13px;
}

.course-bottom span {
  color:var(--gold);
}

/* STUDENT DETAILS */

.profile-autofill {
  background:#F0E9DC;
  color:#6D654C;
  padding:11px 14px;
  margin-bottom:22px;
  font-size:10px;
  border-left:2px solid #A58A5A;
  flex-shrink:0;
}

.profile-autofill span {
  margin-right:8px;
  color:#8A754D;
}

.form-grid {
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:20px 18px;
  flex-shrink:0;
}

.field {
  display:flex;
  flex-direction:column;
  gap:8px;
}

.field label {
  font-size:10px;
  font-weight:600;
  color:#604B3B;
}

.field input,
.field textarea {
  width:100%;
  border:1px solid #E9DCCE;
  background:#FFFCF8;
  padding:13px;
  outline:none;
  color:var(--brown);
  font-size:11px;
  border-radius:5px;
  font-family:Arial,sans-serif;
}

.field input:focus,
.field textarea:focus {
  border-color:var(--gold);
  box-shadow:0 0 0 3px #B8874D17;
}

.field textarea {
  resize:vertical;
  min-height:80px;
}

.full-field {
  grid-column:1/-1;
}

/* BATCH */

.batch-grid {
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  gap:15px;
  flex-shrink:0;
}

.batch-card {
  position:relative;
  min-height:150px;
  border:1px solid #E8D9C9;
  background:#FFFCF8;
  border-radius:8px;
  display:flex;
  align-items:center;
  justify-content:center;
  flex-direction:column;
  gap:10px;
  cursor:pointer;
  color:var(--brown);
  transition:.25s;
}

.batch-card.selected {
  border-color:var(--gold);
  background:#F8EFE3;
  box-shadow:0 5px 18px #8F643A1A;
}

.batch-icon {
  color:var(--gold);
  font-size:25px;
}

.batch-card strong {
  font:400 17px Georgia,serif;
}

.batch-card small {
  color:var(--muted);
  font-size:10px;
}

.batch-check {
  position:absolute;
  top:8px;
  right:9px;
  color:var(--gold);
}

.date-field {
  margin-top:28px;
  max-width:350px;
  flex-shrink:0;
}

/* REVIEW */

.review-card {
  background:#FFFCF8;
  border:1px solid #E9DCCE;
  border-radius:8px;
  padding:20px;
  flex-shrink:0;
}

.review-row {
  display:flex;
  align-items:center;
  gap:14px;
  padding:8px 0 17px;
}

.review-avatar {
  width:48px;
  height:48px;
  flex-shrink:0;
  border-radius:6px;
  overflow:hidden;
  display:grid;
  place-items:center;
  background:#EAD9C7;
  color:var(--gold);
  font:20px Georgia,serif;
}

.review-avatar img {
  width:100%;
  height:100%;
  object-fit:cover;
}

.review-description {
  flex:1;
  min-width:0;
}

.review-description span,
.review-details span {
  display:block;
  font-size:9px;
  color:var(--muted);
  margin-bottom:5px;
}

.review-description strong,
.review-details strong {
  display:block;
  font-size:11px;
  overflow-wrap:anywhere;
}

.review-row>button {
  background:transparent;
  border:0;
  color:var(--gold);
  font-size:10px;
  cursor:pointer;
}

.review-divider {
  height:1px;
  background:var(--line);
  margin:8px 0 20px;
}

.review-details {
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:20px;
}

.total-fee {
  display:flex;
  justify-content:space-between;
  border-top:1px solid var(--line);
  padding-top:17px;
  margin-top:22px;
  font-size:12px;
}

.total-fee strong {
  font-size:17px;
  color:var(--gold);
}

/* BUTTONS */

.form-actions {
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:12px;
  margin-top:auto;
  padding-top:35px;
  flex-shrink:0;
}

.gold-btn,
.previous-btn {
  padding:13px 23px;
  border-radius:30px;
  font-size:10px;
  letter-spacing:.4px;
  cursor:pointer;
  transition:.25s;
}

.gold-btn {
  background:#A66F36;
  border:1px solid #A66F36;
  color:white;
}

.gold-btn:hover {
  background:var(--brown);
  border-color:var(--brown);
}

.gold-btn:disabled {
  opacity:.5;
  cursor:not-allowed;
}

.previous-btn {
  background:transparent;
  border:1px solid #D9C4AD;
  color:var(--brown);
}

.previous-btn:hover {
  border-color:var(--gold);
  background:#F8EFE3;
}

.enroll-footer {
  border-top:1px solid var(--line);
  padding:17px 28px;
  display:flex;
  justify-content:space-between;
  font-size:9px;
  letter-spacing:1.5px;
  color:var(--muted);
}

.loading-message,
.empty-message {
  text-align:center;
  padding:65px 20px;
  color:var(--muted);
  font:17px Georgia,serif;
}

/* TRAINER PROFILE MODAL */

.profile-overlay {
  position:fixed;
  inset:0;
  z-index:1000;
  background:#30221994;
  display:grid;
  place-items:center;
  padding:20px;
}

.profile-modal {
  width:min(650px,100%);
  background:var(--ivory);
  display:grid;
  grid-template-columns:42% 58%;
  position:relative;
  border-radius:8px;
  overflow:hidden;
  box-shadow:0 20px 70px #0003;
}

.modal-photo {
  min-height:380px;
  background:#EAD9C7;
}

.modal-details {
  padding:45px 28px;
}

.eyebrow {
  font-size:9px;
  color:var(--gold);
  letter-spacing:2px;
}

.modal-details h2 {
  font:400 27px Georgia,serif;
  margin:12px 0 6px;
}

.modal-details>p {
  font-size:11px;
  color:var(--muted);
  line-height:1.7;
}

.modal-stat {
  border-top:1px solid var(--line);
  padding:13px 0;
  display:flex;
  justify-content:space-between;
  gap:10px;
  font-size:10px;
}

.modal-stat span {
  color:var(--muted);
}

.modal-close {
  position:absolute;
  top:10px;
  right:13px;
  z-index:2;
  border:0;
  background:transparent;
  font-size:25px;
  color:var(--brown);
  cursor:pointer;
}

/* LOGIN */

.login-screen {
  max-width:700px;
  min-height:650px;
  margin:35px auto;
  padding:40px 35px;
  background:#FFFAF4;
  border:1px solid var(--line);
  text-align:center;
  position:relative;
  overflow:hidden;
}

.login-decoration {
  position:absolute;
  right:10px;
  top:10px;
  color:#E8D0B6;
  font:110px Georgia,serif;
}

.login-logo {
  justify-content:center;
  position:relative;
  margin-bottom:55px;
}

.login-content {
  max-width:390px;
  margin:auto;
  position:relative;
}

.login-content h1 {
  font:400 43px Georgia,serif;
  margin:17px 0;
}

.login-content h1 i {
  color:var(--gold);
}

.login-content>p {
  font-size:12px;
  color:var(--muted);
  line-height:1.8;
}

.login-features {
  text-align:left;
  background:#F8EFE3;
  padding:18px 22px;
  margin:25px 0;
}

.login-features div {
  font-size:11px;
  margin:12px 0;
  color:#6D5846;
}

.login-submit {
  width:100%;
  margin-top:20px;
  padding:16px;
}

.register-link,
.back-login {
  display:block;
  margin:18px auto 0;
  border:0;
  background:none;
  color:var(--muted);
  font-size:11px;
  cursor:pointer;
}

.register-link strong {
  color:var(--gold);
}

.login-form {
  text-align:left;
  margin-top:25px;
}

.password-wrap {
  position:relative;
}

.password-wrap input {
  padding-right:55px;
}

.password-wrap button {
  position:absolute;
  right:10px;
  top:12px;
  border:0;
  background:none;
  color:var(--gold);
  font-size:10px;
  cursor:pointer;
}

.back-login {
  margin:20px auto;
}

.login-footer {
  margin-top:65px;
  font-size:10px;
  letter-spacing:4px;
  color:var(--gold);
}

/* LOADING & SUCCESS */

.loading-screen {
  max-width:600px;
  margin:100px auto;
  text-align:center;
  padding:50px;
  background:#FFFAF4;
}

.loading-flower {
  font:60px Georgia,serif;
  color:var(--gold);
}

.loading-screen h2 {
  font:26px Georgia,serif;
}

.loading-screen p {
  font-size:12px;
  color:var(--muted);
}

.success-screen {
  max-width:700px;
  margin:35px auto;
  padding:75px 35px;
  background:#FFFAF4;
  border:1px solid var(--line);
  text-align:center;
}

.success-circle {
  width:58px;
  height:58px;
  border:1px solid var(--gold);
  border-radius:50%;
  display:grid;
  place-items:center;
  margin:0 auto 22px;
  color:var(--gold);
  font-size:25px;
}

.success-screen h1 {
  font:400 42px/1.2 Georgia,serif;
  margin:17px 0;
}

.success-screen h1 i {
  color:var(--gold);
}

.success-screen>p {
  color:var(--muted);
  font-size:12px;
  line-height:1.8;
}

.success-info {
  max-width:450px;
  margin:30px auto;
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:1px;
  background:var(--line);
  border:1px solid var(--line);
}

.success-info>div {
  padding:16px;
  background:#FFF9F1;
}

.success-info span {
  display:block;
  color:var(--muted);
  font-size:9px;
  margin-bottom:7px;
}

.success-info strong {
  font-size:11px;
  overflow-wrap:anywhere;
}

.success-note {
  font-size:10px!important;
  margin-bottom:20px;
}

/* TABLET */

@media(max-width:900px) {
  .enroll-header {
    grid-template-columns:1fr;
    gap:18px;
    justify-items:center;
  }

  .help-label {
    display:none;
  }

  .enroll-main {
    height:auto;
    min-height:0;
    grid-template-columns:1fr;
    overflow:visible;
  }

  .enroll-sidebar {
    height:auto;
    min-height:220px;
    padding:30px;
    border-right:0;
    border-bottom:1px solid var(--line);
  }

  .enroll-sidebar h1 {
    font-size:27px;
  }

  .sidebar-flower {
    display:none;
  }

  .enroll-content {
    height:auto;
    min-height:600px;
    overflow:visible;
  }

  .form-actions {
    margin-top:35px;
  }
}

/* MOBILE */

@media(max-width:600px) {
  .elora-enroll {
    padding:7px;
  }

  .enroll-content {
    padding:28px 17px;
    min-height:550px;
  }

  .step-progress {
    width:100%;
  }

  .progress-item {
    font-size:9px;
  }

  .trainer-grid,
  .course-grid {
    grid-template-columns:repeat(2,minmax(0,1fr));
    gap:10px;
  }

  .trainer-select {
    height:155px;
  }

  .course-image {
    height:120px;
  }

  .form-grid,
  .review-details {
    grid-template-columns:1fr;
  }

  .full-field {
    grid-column:auto;
  }

  .batch-grid {
    gap:8px;
  }

  .batch-card {
    min-height:125px;
  }

  .batch-card strong {
    font-size:14px;
  }

  .batch-card small {
    font-size:9px;
  }

  .form-actions {
    flex-wrap:wrap;
  }

  .form-actions button {
    flex:1;
  }

  .profile-modal {
    grid-template-columns:1fr;
    max-width:380px;
    max-height:90vh;
    overflow-y:auto;
  }

  .modal-photo {
    height:220px;
    min-height:220px;
  }

  .modal-details {
    padding:25px;
  }

  .login-screen {
    padding:45px 17px;
  }

  .login-content h1 {
    font-size:35px;
  }

  .success-screen {
    padding:55px 17px;
  }
}

@media(max-width:380px) {
  .trainer-grid,
  .course-grid {
    grid-template-columns:1fr;
  }
}
`;

export default function StudentEnrollment() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [instructors, setInstructors] = useState([]);
  const [courses, setCourses] = useState([]);

  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
  const [loggedIn, setLoggedIn] = useState(
    !!localStorage.getItem("token")
  );

  const [student, setStudent] = useState(null);
  const [selectedTrainer, setSelectedTrainer] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);

  const [formData, setFormData] = useState(emptyForm);

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const [loginMode, setLoginMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // PROFILE DATA

  const fillProfile = (profile) => {
    const user =
      profile?.data?.user ||
      profile?.user ||
      profile?.data ||
      profile;

    setStudent(user);

    setFormData((prev) => ({
      ...prev,
      studentName:
        user?.name ||
        user?.fullName ||
        user?.studentName ||
        localStorage.getItem("name") ||
        "",
      email:
        user?.email ||
        user?.emailAddress ||
        localStorage.getItem("email") ||
        "",
      phone:
        user?.phone ||
        user?.phoneNumber ||
        user?.mobile ||
        "",
      age: user?.age || "",
      dateOfBirth: user?.dateOfBirth
        ? String(user.dateOfBirth).slice(0, 10)
        : "",
      qualification: user?.qualification || user?.education || "",
      address: user?.address || "",
    }));
  };

  const fetchProfile = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setLoggedIn(false);
      setStudent(null);
      return false;
    }

    setProfileLoading(true);

    try {
      const res = await getmyprofile();

      if (
        res?.data?.status === false ||
        res?.data?.success === false
      ) {
        throw new Error("Profile could not be loaded");
      }

      fillProfile(res.data);
      setLoggedIn(true);
      return true;
    } catch (error) {
      console.log("Profile error:", error);
      setLoggedIn(false);
      setStudent(null);
      return false;
    } finally {
      setProfileLoading(false);
    }
  };

  // INITIAL LOAD

  useEffect(() => {
    const loadData = async () => {
      try {
        const [trainerRes, courseRes] = await Promise.all([
          GetAllInstructors(),
          AllCourse(),
        ]);

        setInstructors(
          getArray(trainerRes, ["instructors", "users"])
        );

        setCourses(
          getArray(courseRes, ["courses"])
        );
      } catch (error) {
        console.log(error);
        toast.error("Unable to load trainers and courses");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  useEffect(() => {
    if (localStorage.getItem("token")) {
      fetchProfile();
    }
  }, []);

  // AUTH LISTENER

  useEffect(() => {
    const handleAuth = () => {
      const token = localStorage.getItem("token");

      setLoggedIn(!!token);

      if (token) {
        fetchProfile();
      } else {
        setStudent(null);
        setFormData(emptyForm);
      }
    };

    window.addEventListener("authChanged", handleAuth);
    window.addEventListener("storage", handleAuth);

    return () => {
      window.removeEventListener("authChanged", handleAuth);
      window.removeEventListener("storage", handleAuth);
    };
  }, []);

  // LOGIN

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!loginData.email || !loginData.password) {
      return toast.error("Please enter email and password");
    }

    try {
      const result = await login(loginData);

      if (
        result?.status === false ||
        result?.success === false
      ) {
        return toast.error(result?.message || "Login failed");
      }

      const token = result?.token || result?.data?.token;

      if (!token) {
        return toast.error("Login token not received");
      }

      localStorage.setItem("token", token);

      localStorage.setItem(
        "email",
        result?.email || result?.data?.email || loginData.email
      );

      localStorage.setItem(
        "name",
        result?.name || result?.data?.name || ""
      );

      const userType = result?.userType ?? result?.data?.userType;

      if (userType !== undefined) {
        localStorage.setItem("userType", userType);
      }

      window.dispatchEvent(new Event("authChanged"));

      const success = await fetchProfile();

      if (success) {
        setLoginMode(false);
        toast.success("Login successful! Welcome to Elora.");
      } else {
        toast.error("Login successful, but profile could not be loaded.");
      }
    } catch (error) {
      console.log(error);
      toast.error(
        error?.response?.data?.message || "Invalid login details"
      );
    }
  };

  // COURSE FILTER

  const availableCourses = courses.filter((course) => {
    if (!selectedTrainer) return true;

    const id =
      course.trainerId?._id ||
      course.trainerId ||
      course.instructorId?._id ||
      course.instructorId;

    if (!id) return true;

    return String(id) === String(selectedTrainer._id);
  });

  // FORM HANDLING

  const updateField = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const nextStep = () => {
    if (step === 1 && !selectedTrainer) {
      return toast.error("Please select a trainer");
    }

    if (step === 2 && !selectedCourse) {
      return toast.error("Please select a course");
    }

    if (step === 3) {
      if (
        !formData.studentName.trim() ||
        !formData.email.trim() ||
        !formData.phone.trim() ||
        !formData.qualification.trim() ||
        !formData.address.trim()
      ) {
        return toast.error("Please complete all required details");
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        return toast.error("Enter a valid email");
      }

      if (!/^[6-9]\d{9}$/.test(formData.phone)) {
        return toast.error("Enter a valid 10-digit phone number");
      }
    }

    if (step === 4) {
      if (!formData.batch || !formData.preferredDate) {
        return toast.error("Select batch and joining date");
      }
    }

    setStep((prev) => Math.min(prev + 1, 5));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const previousStep = () => {
    setStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const completeEnrollment = () => {
    console.log("Enrollment details:", {
      trainer: selectedTrainer,
      course: selectedCourse,
      student: formData,
    });

    // Enrollment API will be connected later.
    setSubmitted(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const initials = (name = "") =>
    name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  // LOGIN SCREEN

  if (!loggedIn) {
    return (
      <div className="elora-enroll">
        <style>{styles}</style>

        <div className="login-screen">
          <div className="login-decoration">✿</div>

          <div className="enroll-logo login-logo">
            <div className="logo-symbol">E</div>
            <div>
              <strong>ELORA</strong>
              <span>BEAUTY ACADEMY</span>
            </div>
          </div>

          <div className="login-content">
            <span className="eyebrow">
              YOUR BEAUTY JOURNEY BEGINS HERE
            </span>

            <h1>
              Welcome to <i>Elora</i>
            </h1>

            <p>
              Please login to continue your enrollment and start
              your professional beauty journey.
            </p>

            {loginMode ? (
              <form className="login-form" onSubmit={handleLogin}>
                <div className="field">
                  <label>Email Address</label>
                  <input
                    type="email"
                    value={loginData.email}
                    onChange={(e) =>
                      setLoginData({
                        ...loginData,
                        email: e.target.value,
                      })
                    }
                    placeholder="Enter your email"
                    required
                  />
                </div>

                <div className="field">
                  <label>Password</label>
                  <div className="password-wrap">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={loginData.password}
                      onChange={(e) =>
                        setLoginData({
                          ...loginData,
                          password: e.target.value,
                        })
                      }
                      placeholder="Enter your password"
                      required
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                <button
                  className="gold-btn login-submit"
                  type="submit"
                  disabled={profileLoading}
                >
                  {profileLoading ? "PLEASE WAIT..." : "LOGIN & CONTINUE →"}
                </button>

                <button
                  className="back-login"
                  type="button"
                  onClick={() => setLoginMode(false)}
                >
                  ← Go Back
                </button>
              </form>
            ) : (
              <>
                <div className="login-features">
                  <div>✧ Choose your expert trainer</div>
                  <div>✧ Explore professional courses</div>
                  <div>✧ Complete your enrollment</div>
                </div>

                <button
                  className="gold-btn login-submit"
                  onClick={() => setLoginMode(true)}
                >
                  LOGIN TO CONTINUE →
                </button>

                <button
                  className="register-link"
                  onClick={() =>
                    navigate("/register", {
                      state: { from: "/student-enrollment" },
                    })
                  }
                >
                  Don't have an account? <strong>Register Now</strong>
                </button>
              </>
            )}
          </div>

          <div className="login-footer">
            LEARN · SHINE · GROW
          </div>
        </div>
      </div>
    );
  }

  // LOADING PROFILE

  if (profileLoading && !student) {
    return (
      <div className="elora-enroll">
        <style>{styles}</style>

        <div className="loading-screen">
          <div className="loading-flower">✿</div>
          <h2>Preparing Your Journey</h2>
          <p>Loading your profile...</p>
        </div>
      </div>
    );
  }

  // SUCCESS SCREEN

  if (submitted) {
    return (
      <div className="elora-enroll">
        <style>{styles}</style>

        <div className="success-screen">
          <div className="success-circle">✓</div>
          <span className="eyebrow">ELORA BEAUTY ACADEMY</span>

          <h1>
            Welcome to the<br />
            <i>Elora Family!</i>
          </h1>

          <p>Your enrollment details have been completed.</p>

          <div className="success-info">
            <div>
              <span>Student</span>
              <strong>{formData.studentName}</strong>
            </div>

            <div>
              <span>Course</span>
              <strong>{selectedCourse?.courseName}</strong>
            </div>

            <div>
              <span>Trainer</span>
              <strong>{trainerName(selectedTrainer)}</strong>
            </div>

            <div>
              <span>Batch</span>
              <strong>{formData.batch}</strong>
            </div>
          </div>

          <p className="success-note">
            Frontend confirmation only. Database submission will be
            connected later.
          </p>

          <button
            className="gold-btn"
            onClick={() => {
              setSubmitted(false);
              setStep(1);
              setSelectedTrainer(null);
              setSelectedCourse(null);
            }}
          >
            BACK TO ENROLLMENT
          </button>
        </div>
      </div>
    );
  }

  // MAIN ENROLLMENT PAGE

  return (
    <div className="elora-enroll">
      <style>{styles}</style>

      <div className="enroll-shell">
        <header className="enroll-header">
          <div className="enroll-logo">
            <div className="logo-symbol">E</div>
            <div>
              <strong>ELORA</strong>
              <span>BEAUTY ACADEMY</span>
            </div>
          </div>

          <div className="step-progress">
            {steps.map((item, index) => {
              const number = index + 1;

              return (
                <div
                  key={item}
                  className={`progress-item ${
                    step >= number ? "active" : ""
                  }`}
                >
                  <div className="progress-circle">
                    {step > number ? "✓" : number}
                  </div>
                  <span>{item}</span>
                </div>
              );
            })}
          </div>

          <div className="help-label">
            <span>✧</span> Hello, {formData.studentName.split(" ")[0]}
          </div>
        </header>

        <main className="enroll-main">
          <aside className="enroll-sidebar">
            <div className="sidebar-eyebrow">
              <span /> STEP 0{step}
            </div>

            {step === 1 && (
              <>
                <h1>
                  Meet Our<br />
                  <i>Expert Trainers</i>
                </h1>

                <p>
                  Learn from industry professionals and discover
                  your potential with expert guidance.
                </p>

                <ul className="sidebar-points">
                  <li>✧ Industry Experts</li>
                  <li>✧ Practical Learning</li>
                  <li>✧ Personal Guidance</li>
                </ul>
              </>
            )}

            {step === 2 && (
              <>
                <h1>
                  Discover Your<br />
                  <i>Passion</i>
                </h1>

                <p>
                  Explore our professional courses and choose
                  the perfect program for your dreams.
                </p>

                <ul className="sidebar-points">
                  <li>✧ Professional Courses</li>
                  <li>✧ Expert Training</li>
                  <li>✧ Certification</li>
                </ul>
              </>
            )}

            {step === 3 && (
              <>
                <h1>
                  Your Journey<br />
                  <i>Your Details</i>
                </h1>

                <p>
                  Your profile details have been filled automatically.
                  Review them and update anything if needed.
                </p>
              </>
            )}

            {step === 4 && (
              <>
                <h1>
                  Plan Your<br />
                  <i>Learning Journey</i>
                </h1>

                <p>
                  Select a convenient batch and preferred joining date.
                </p>
              </>
            )}

            {step === 5 && (
              <>
                <h1>
                  Almost<br />
                  <i>There!</i>
                </h1>

                <p>
                  Review your enrollment information before confirmation.
                </p>

                <div className="sidebar-script">
                  Dream Big<br />
                  Glow Forever ♡
                </div>
              </>
            )}

            <div className="sidebar-flower">❀</div>
          </aside>

          <section className="enroll-content">
            {/* TRAINER */}

            {step === 1 && (
              <>
                <div className="content-heading">
                  <span>CHOOSE YOUR MENTOR</span>
                  <h2>Select Your Trainer</h2>
                  <p>Meet the experts who will guide your journey.</p>
                </div>

                {loading ? (
                  <div className="loading-message">
                    Loading trainers...
                  </div>
                ) : instructors.length === 0 ? (
                  <div className="empty-message">
                    No trainers available right now.
                  </div>
                ) : (
                  <div className="trainer-grid">
                    {instructors.map((trainer) => (
                      <article
                        key={trainer._id}
                        className={`trainer-card ${
                          selectedTrainer?._id === trainer._id
                            ? "selected"
                            : ""
                        }`}
                      >
                        <button
                          type="button"
                          className="trainer-select"
                          onClick={() => setSelectedTrainer(trainer)}
                        >
                          {trainerImage(trainer) ? (
                            <img
                              src={trainerImage(trainer)}
                              alt={trainerName(trainer)}
                            />
                          ) : (
                            <div className="image-placeholder">
                              {initials(trainerName(trainer))}
                            </div>
                          )}

                          {selectedTrainer?._id === trainer._id && (
                            <span className="trainer-check">✓</span>
                          )}
                        </button>

                        <div className="trainer-info">
                          <h3>{trainerName(trainer)}</h3>

                          <p>
                            {trainer.specialization || "Beauty Expert"}
                          </p>

                          <span className="experience-label">
                            ✧ {trainer.experience || "Professional"} Experience
                          </span>

                          <button
                            type="button"
                            className="text-link"
                            onClick={() => {
                              setSelectedTrainer(trainer);
                              setShowProfile(true);
                            }}
                          >
                            View Profile →
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* COURSE */}

            {step === 2 && (
              <>
                <div className="content-heading">
                  <span>CHOOSE YOUR COURSE</span>
                  <h2>Explore Our Courses</h2>
                  <p>Choose the program that inspires you.</p>
                </div>

                {availableCourses.length === 0 ? (
                  <div className="empty-message">
                    No courses available.
                  </div>
                ) : (
                  <div className="course-grid">
                    {availableCourses.map((course) => (
                      <article
                        key={course._id}
                        className={`course-card ${
                          selectedCourse?._id === course._id
                            ? "selected"
                            : ""
                        }`}
                        onClick={() => setSelectedCourse(course)}
                      >
                        <div className="course-image">
                          {courseImage(course) ? (
                            <img
                              src={courseImage(course)}
                              alt={course.courseName}
                            />
                          ) : (
                            <div className="course-image-placeholder">
                              ELORA
                            </div>
                          )}

                          {selectedCourse?._id === course._id && (
                            <span className="course-check">✓</span>
                          )}
                        </div>

                        <div className="course-info">
                          <span>
                            {course.category || "BEAUTY ACADEMY"}
                          </span>

                          <h3>{course.courseName}</h3>

                          <p>
                            {course.duration || "Professional Program"}
                          </p>

                          <div className="course-bottom">
                            <strong>
                              {course.fee != null
                                ? `₹${course.fee}`
                                : "Contact Us"}
                            </strong>
                            <span>↗</span>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* STUDENT DETAILS */}

            {step === 3 && (
              <>
                <div className="content-heading">
                  <span>YOUR PROFILE</span>
                  <h2>Student Information</h2>
                  <p>
                    Your information is fetched from your registered account.
                  </p>
                </div>

                <div className="profile-autofill">
                  <span>✓</span>
                  Profile information loaded
                </div>

                <div className="form-grid">
                  <div className="field">
                    <label>Full Name *</label>
                    <input
                      name="studentName"
                      value={formData.studentName}
                      onChange={updateField}
                      placeholder="Your full name"
                    />
                  </div>

                  <div className="field">
                    <label>Email Address *</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={updateField}
                      placeholder="Your email"
                    />
                  </div>

                  <div className="field">
                    <label>Phone Number *</label>
                    <input
                      name="phone"
                      type="tel"
                      maxLength="10"
                      value={formData.phone}
                      onChange={updateField}
                      placeholder="Your phone number"
                    />
                  </div>

                  <div className="field">
                    <label>Age</label>
                    <input
                      type="number"
                      name="age"
                      value={formData.age}
                      onChange={updateField}
                      placeholder="Your age"
                    />
                  </div>

                  <div className="field">
                    <label>Date of Birth</label>
                    <input
                      type="date"
                      name="dateOfBirth"
                      value={formData.dateOfBirth}
                      onChange={updateField}
                    />
                  </div>

                  <div className="field">
                    <label>Qualification *</label>
                    <input
                      name="qualification"
                      value={formData.qualification}
                      onChange={updateField}
                      placeholder="Your qualification"
                    />
                  </div>

                  <div className="field full-field">
                    <label>Address *</label>
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={updateField}
                      placeholder="Your complete address"
                    />
                  </div>
                </div>
              </>
            )}

            {/* SCHEDULE */}

            {step === 4 && (
              <>
                <div className="content-heading">
                  <span>YOUR SCHEDULE</span>
                  <h2>Choose Your Batch</h2>
                  <p>Select the time that works best for you.</p>
                </div>

                <div className="batch-grid">
                  {[
                    {
                      name: "Morning",
                      time: "9 AM – 11 AM",
                      icon: "☀",
                    },
                    {
                      name: "Afternoon",
                      time: "12 PM – 2 PM",
                      icon: "◷",
                    },
                    {
                      name: "Evening",
                      time: "4 PM – 6 PM",
                      icon: "☾",
                    },
                  ].map((batch) => (
                    <button
                      type="button"
                      key={batch.name}
                      className={`batch-card ${
                        formData.batch === batch.name ? "selected" : ""
                      }`}
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          batch: batch.name,
                        }))
                      }
                    >
                      <span className="batch-icon">{batch.icon}</span>
                      <strong>{batch.name}</strong>
                      <small>{batch.time}</small>

                      {formData.batch === batch.name && (
                        <span className="batch-check">✓</span>
                      )}
                    </button>
                  ))}
                </div>

                <div className="field date-field">
                  <label>Preferred Joining Date *</label>
                  <input
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    name="preferredDate"
                    value={formData.preferredDate}
                    onChange={updateField}
                  />
                </div>
              </>
            )}

            {/* REVIEW */}

            {step === 5 && (
              <>
                <div className="content-heading">
                  <span>FINAL REVIEW</span>
                  <h2>Review Your Application</h2>
                  <p>
                    Everything looks good? Complete your application.
                  </p>
                </div>

                <div className="review-card">
                  <div className="review-row">
                    <div className="review-avatar">
                      {trainerImage(selectedTrainer) ? (
                        <img
                          src={trainerImage(selectedTrainer)}
                          alt=""
                        />
                      ) : (
                        initials(trainerName(selectedTrainer))
                      )}
                    </div>

                    <div className="review-description">
                      <span>YOUR TRAINER</span>
                      <strong>{trainerName(selectedTrainer)}</strong>
                    </div>

                    <button
                      type="button"
                      onClick={() => setStep(1)}
                    >
                      Change
                    </button>
                  </div>

                  <div className="review-row">
                    <div className="review-avatar">
                      {courseImage(selectedCourse) ? (
                        <img
                          src={courseImage(selectedCourse)}
                          alt=""
                        />
                      ) : (
                        "E"
                      )}
                    </div>

                    <div className="review-description">
                      <span>YOUR COURSE</span>
                      <strong>{selectedCourse?.courseName}</strong>
                    </div>

                    <button
                      type="button"
                      onClick={() => setStep(2)}
                    >
                      Change
                    </button>
                  </div>

                  <div className="review-divider" />

                  <div className="review-details">
                    <div>
                      <span>Student Name</span>
                      <strong>{formData.studentName}</strong>
                    </div>

                    <div>
                      <span>Email</span>
                      <strong>{formData.email}</strong>
                    </div>

                    <div>
                      <span>Phone</span>
                      <strong>{formData.phone}</strong>
                    </div>

                    <div>
                      <span>Qualification</span>
                      <strong>{formData.qualification}</strong>
                    </div>

                    <div>
                      <span>Batch</span>
                      <strong>{formData.batch}</strong>
                    </div>

                    <div>
                      <span>Joining Date</span>
                      <strong>{formData.preferredDate}</strong>
                    </div>
                  </div>

                  <div className="total-fee">
                    <span>Course Fee</span>
                    <strong>
                      {selectedCourse?.fee != null
                        ? `₹${selectedCourse.fee}`
                        : "To be confirmed"}
                    </strong>
                  </div>
                </div>
              </>
            )}

            {/* ACTION BUTTONS */}

            <div className="form-actions">
              {step > 1 && (
                <button
                  className="previous-btn"
                  onClick={previousStep}
                >
                  ← Previous
                </button>
              )}

              {step < 5 ? (
                <button
                  className="gold-btn"
                  onClick={nextStep}
                  disabled={loading}
                >
                  Continue →
                </button>
              ) : (
                <button
                  className="gold-btn"
                  onClick={completeEnrollment}
                >
                  Complete Application →
                </button>
              )}
            </div>
          </section>
        </main>

        <footer className="enroll-footer">
          <span>ELORA BEAUTY ACADEMY</span>
          <span>LEARN · SHINE · GROW</span>
        </footer>
      </div>

      {/* TRAINER PROFILE MODAL */}

      {showProfile && selectedTrainer && (
        <div
          className="profile-overlay"
          onClick={() => setShowProfile(false)}
        >
          <div
            className="profile-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setShowProfile(false)}
            >
              ×
            </button>

            <div className="modal-photo">
              {trainerImage(selectedTrainer) ? (
                <img
                  src={trainerImage(selectedTrainer)}
                  alt={trainerName(selectedTrainer)}
                />
              ) : (
                <div className="image-placeholder">
                  {initials(trainerName(selectedTrainer))}
                </div>
              )}
            </div>

            <div className="modal-details">
              <span className="eyebrow">MEET YOUR MENTOR</span>

              <h2>{trainerName(selectedTrainer)}</h2>

              <p>
                {selectedTrainer.specialization || "Beauty Expert"}
              </p>

              <div className="modal-stat">
                <span>Experience</span>
                <strong>
                  {selectedTrainer.experience || "Professional"}
                </strong>
              </div>

              {selectedTrainer.qualification && (
                <div className="modal-stat">
                  <span>Qualification</span>
                  <strong>{selectedTrainer.qualification}</strong>
                </div>
              )}

              {selectedTrainer.bio && (
                <p>{selectedTrainer.bio}</p>
              )}

              <button
                className="gold-btn"
                onClick={() => setShowProfile(false)}
              >
                Select This Trainer →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
