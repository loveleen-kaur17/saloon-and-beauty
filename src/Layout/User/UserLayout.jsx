
import { Outlet } from "react-router-dom";
import "../../styles/user-panel.css";
import UserFooter from "./UserFooter";
import UserHeader from "./UserHeader";

export default function UserLayout() {
  return (
    <div className="elora-user-shell">
      <UserHeader />

      <main className="elora-user-main">
        <Outlet />
      </main>

      <UserFooter />
    </div>
  );
}
