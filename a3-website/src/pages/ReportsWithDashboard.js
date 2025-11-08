import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DataVisualizationDashboard from "../components/DataVisualization";
import "../styles/reports-dashboard.css";

export default function ReportsWithDashboard() {
  // State for reports and analytics
  const [reports, setReports] = useState([]);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDashboard, setShowDashboard] = useState(true);

  // Fetch reports list
  const fetchReports = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/reports");
      if (!response.ok) throw new Error("Failed to fetch reports");
      const data = await response.json();
      setReports(data);
    } catch (err) {
      console.error("Failed to fetch reports: ", err);
      setError(err.message);
    }
  };

  // Fetch analytics data for dashboard
  const fetchAnalytics = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/analytics");
      if (!response.ok) throw new Error("Failed to fetch analytics");
      const data = await response.json();
      setAnalyticsData(data);
    } catch (err) {
      console.error("Failed to fetch analytics: ", err);
      // Analytics failure shouldn't block the reports page
      setAnalyticsData(null);
    }
  };

  // Fetch data on component mount
  useEffect(() => {
    const fetchAllData = async () => {
      setLoading(true);
      await Promise.all([fetchReports(), fetchAnalytics()]);
      setLoading(false);
    };

    fetchAllData();

    // Optional: Set up auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchReports();
      fetchAnalytics();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // Format data for the dashboard
  const reportData = analyticsData?.predictions || [];

  return (
    <div className="page">
      <div className="page-header">
        <h2>Analytics & Reports</h2>
        <p>View comprehensive analytics and browse all email scan reports.</p>
      </div>

      {/* Toggle Dashboard / Reports View */}
      <div className="view-toggle">
        <button
          className={`toggle-btn ${showDashboard ? "active" : ""}`}
          onClick={() => setShowDashboard(true)}
        >
          Dashboard View
        </button>
        <button
          className={`toggle-btn ${!showDashboard ? "active" : ""}`}
          onClick={() => setShowDashboard(false)}
        >
          Reports List
        </button>
      </div>

      {/* Error state */}
      {error && !showDashboard && (
        <div className="error-banner">
          <p>⚠️ {error}</p>
        </div>
      )}

      {/* Dashboard View */}
      {showDashboard && (
        <div className="dashboard-section">
          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading analytics...</p>
            </div>
          ) : analyticsData && analyticsData.predictions.length > 0 ? (
            <>
              <DataVisualizationDashboard reportData={reportData} />

              <div className="analytics-summary">
                <h3>Summary Statistics</h3>
                <div className="summary-grid">
                  <div className="summary-item">
                    <span className="label">Total Scans</span>
                    <span className="value">{analyticsData.total_predictions}</span>
                  </div>
                  <div className="summary-item">
                    <span className="label">Spam Detected</span>
                    <span className="value spam">{analyticsData.spam_count}</span>
                  </div>
                  <div className="summary-item">
                    <span className="label">Legitimate</span>
                    <span className="value ham">{analyticsData.ham_count}</span>
                  </div>
                  <div className="summary-item">
                    <span className="label">Spam Rate</span>
                    <span className="value">{analyticsData.spam_percentage.toFixed(1)}%</span>
                  </div>
                  <div className="summary-item">
                    <span className="label">Avg Confidence</span>
                    <span className="value">{(analyticsData.average_confidence * 100).toFixed(1)}%</span>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="empty-dashboard">
              <p>No analytics data available yet.</p>
              <p className="sub-text">Start scanning emails to see visualizations appear here.</p>
            </div>
          )}
        </div>
      )}

      {/* Reports List View */}
      {!showDashboard && (
        <div className="reports-section">
          <div className="card-list">
            <div className="card">
              <div className="card-title">
                Recent Reports
                {reports.length > 0 && <span className="badge">{reports.length}</span>}
              </div>

              {loading ? (
                <div className="loading-list">
                  <p>Loading reports...</p>
                </div>
              ) : reports.length > 0 ? (
                <ul className="list">
                  {reports.map((r) => (
                    <li key={r.date} className="report-item">
                      <Link to={`/reports/${r.date}`} className="report-link">
                        <span className="date">{r.date}</span>
                        <span className="count">{r.count} predictions</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="empty-reports">
                  <p>No reports available yet.</p>
                  <p className="sub-text">Scan emails to generate reports.</p>
                </div>
              )}
            </div>

            <div className="card info-card">
              <div className="card-title">How to Use</div>
              <ul className="info-list">
                <li>Go to the <strong>Home</strong> page to scan emails</li>
                <li>Each scan is automatically saved to a daily report</li>
                <li>Click on a report date to see detailed predictions</li>
                <li>View analytics in the <strong>Dashboard View</strong></li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
