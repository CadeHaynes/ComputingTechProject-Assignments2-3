import React, { useState } from "react";
import { Routes, Route, Link, useNavigate } from "react-router-dom";
import Home from "./pages/Home";
import About from "./pages/About";
import ReportsWithDashboard from "./pages/ReportsWithDashboard";
import ReportDetail from "./pages/ReportDetail";

const RECENT_REPORTS = [
  { id: "RPT-2025-10-20-001", title: "Weekly Scan – Finance Dept" },
  { id: "RPT-2025-10-18-002", title: "Ad-hoc Upload – Vendor PDFs" },
  { id: "RPT-2025-10-15-003", title: "Monthly Archive – Q3" }
];

export default function App() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();

  const goReport = (id) => {
    setDrawerOpen(false);
    navigate(`/reports/${id}`);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <button
          className="icon-btn"
          aria-label="menu"
          onClick={() => setDrawerOpen(true)}
        >
          ☰
        </button>
        <h1 className="brand">Spam Analyser</h1>

        {/* Top nav with hover dropdown for Reports */}
        <nav className="nav">
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <Link to="/reports">Reports</Link>

          {/* <div className="nav-item dropdown">
            <button className="linklike">Reports ▾</button>
            <div className="dropdown-menu">
              <Link to="/reports">All Reports</Link>
              <div className="menu-label">Recent</div>
              {RECENT_REPORTS.map((r) => (
                <button key={r.id} onClick={() => navigate(`/reports/${r.id}`)}>
                  {r.title}
                </button>
              ))}
            </div>
          </div> */}
        </nav>
      </header>

      {/* Drawer + backdrop */}
      <aside className={`drawer ${drawerOpen ? "open" : ""}`}>
        <div className="drawer-header">
          <strong>Menu</strong>
          <button className="icon-btn" onClick={() => setDrawerOpen(false)}>✕</button>
        </div>
        <ul className="drawer-list">
          <li><Link to="/" onClick={() => setDrawerOpen(false)}>Home</Link></li>
          <li><Link to="/about" onClick={() => setDrawerOpen(false)}>About</Link></li>
          <li><Link to="/reports" onClick={() => setDrawerOpen(false)}>Reports</Link></li>

          {/* Drawer item with hover submenu */}
          {/* <li className="drawer-dropdown">
            <span className="drawer-link">Reports ▸</span>
            <ul className="drawer-submenu">
              <li><Link to="/reports" onClick={() => setDrawerOpen(false)}>All Reports</Link></li>
              <li className="submenu-label">Recent</li>
              {RECENT_REPORTS.map((r) => (
                <li key={r.id}>
                  <button className="drawer-button" onClick={() => goReport(r.id)}>{r.title}</button>
                </li>
              ))}
            </ul>
          </li> */}
        </ul>
      </aside>
      {drawerOpen && <div className="backdrop" onClick={() => setDrawerOpen(false)} />}

      <main className="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/reports" element={<ReportsWithDashboard recent={RECENT_REPORTS} />} />
          <Route path="/reports/:reportId" element={<ReportDetail />} />
        </Routes>
      </main>
    </div>
  );
}
