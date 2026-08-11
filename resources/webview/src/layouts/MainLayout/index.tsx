import { Outlet } from "react-router-dom";
import "./index.scss";

export default function MainLayout() {
  return (
    <div className="layout">
      <main className="page-content">
        <Outlet />
      </main>
    </div>
  );
}
