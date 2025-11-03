import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export default function Reports() {
  
  // GET REPORTS
  const [reports, setReports] = useState([]);

  useEffect(() => {
    async function fetchReports() {
      try {
        const response = await fetch("http://localhost:5000/api/reports");
        const data = await response.json();
        setReports(data);
      } catch (error) {
        console.error("Failed to fetch reports: ", error)
      }
    }

    fetchReports();
  }, []);
  
  return (
    <div className="page">
      <h2>Reports</h2>
      <p>Browse all reports or jump to a recent one.</p>

      <div className="card-list">
        <div className="card">
          <div className="card-title">Recent Reports</div>
          <ul className="list">
            {reports.map((r) => (
              <li key={r.id}>
                <Link to={`/reports/${r.date}`}>{r.date} ({r.count} predictions)</Link>
              </li>
            ))}
          </ul>
        </div>

        {/* <div className="card">
          <div className="card-title">Example / Dummy Report</div>
          <Link className="btn primary" to="/reports/RPT-EXAMPLE">Open dummy report</Link>
        </div> */}
      </div>
    </div>
  );
}
