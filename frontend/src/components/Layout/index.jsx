import Sidebar from "../Sidebar";
import "./styles.css";

export default function Layout({ children }) {
  return (
    <div className="layout">
      <Sidebar />
      <main className="layout-content">{children}</main>
    </div>
  );
}