import React from "react";
import { Link } from "react-router-dom";

export default function Reports({ recent = [] }) {
  return (
    <div className="page">
      <h2>Reports</h2>
      <p>Browse all reports or jump to a recent one.</p>

      <div className="card-list">
        <div className="card">
          <div className="card-title">Recent Reports</div>
          <ul className="list">
            {recent.map((r) => (
              <li key={r.id}>
                <Link to={`/reports/${r.id}`}>{r.title}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="card">
          <div className="card-title">Example / Dummy Report</div>
          <Link className="btn primary" to="/reports/RPT-EXAMPLE">Open dummy report</Link>
        </div>
      </div>
    </div>
  );
}
