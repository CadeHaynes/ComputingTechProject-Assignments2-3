import React, { useMemo, useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";

export default function ReportDetail() {
  const { reportId = "RPT-EXAMPLE" } = useParams();
  const [predictions, setPredictions] = useState([]);
  const [sortBy, setSortBy] = useState("spam"); // default sort by score

  useEffect(() => {
    async function fetchPredictions() {
      try {
        const response = await fetch(`http://localhost:5000/api/reports/${reportId}`);
        const data = await response.json();
        setPredictions(data.predictions || []);
      } catch (error) {
        console.error("Failed to fetch report: ", error)
      }
    }

    fetchPredictions();
  }, [reportId]);

  // Sorting predictions
  const sortedPredictions = useMemo(() => {
    if (sortBy === "spam") {
      return [...predictions].sort((a, b) => b.score - a.score);
    } else if (sortBy === "ham") {
      return [...predictions].sort((a, b) => a.score - b.score);
    }
    return predictions;
  }, [sortBy, predictions]);

  // Compute summary stats
  const spamCount = predictions.filter(p => p.label === 1).length;
  const hamCount = predictions.filter(p => p.label === 0).length;
  
  // Converts average to percentage
  const meterWidth = useMemo(() => {
    const avg = predictions.length
      ? predictions.reduce((sum, p) => sum + Number(p.score), 0) / predictions.length
      : 0;
    return Math.round(avg * 100);
  }, [predictions]);

  return (
    <div className="page page--report">
      {/* Header */}
      <div className="report-header">
        <h1 className="report-title">Analysis Report</h1>
        <div className="report-actions">
          <Link className="btn" to="/">Home</Link>
          <Link className="btn" to="/about">About</Link>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="report-grid">
        <section className="panel">
          <div className="panel-title">Summary</div>
          <div className="stats-row">
            <div className="stat">
              <div className="stat-label">Total Predictions</div>
              <div className="stat-value">{predictions.length}</div>
            </div>
            <div className="stat">
              <div className="stat-label">Spam Count</div>
              <div className="stat-value">{spamCount}</div>
            </div>
            <div className="stat">
              <div className="stat-label">Ham Count</div>
              <div className="stat-value">{hamCount}</div>
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-title">Risk Meter</div>
          <div className="risk-meter">
            <div className="risk-fill" style={{ width: `${meterWidth}%` }} />
          </div>
        </section>
      </div>

      {/* Sorting Buttons */}
      <section className="legend-row" style={{ marginTop: 16 }}>
        <button
          className={`legend ${sortBy === "spam" ? "active" : ""}`}
          onClick={() => setSortBy("spam")}
        >
          Sort Spam First
        </button>
        <button
          className={`legend ${sortBy === "ham" ? "active" : ""}`}
          onClick={() => setSortBy("ham")}
        >
          Sort Ham First
        </button>
      </section>

      {/* Predictions Table */}
      <section className="panel" style={{ marginTop: 16 }}>
        <div className="panel-title">Stored Predictions</div>
        <table className="table">
          <colgroup>
            <col style={{ width: "50%" }} />
            <col style={{ width: "25%" }} />
            <col style={{ width: "25%" }} />
          </colgroup>
          <thead>
            <tr>
              <th>Email Snippet</th>
              <th>Label</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            {sortedPredictions.map((p, i) => (
              <tr key={i}>
                <td>{p.email}</td>
                <td>{p.label === 1 ? "Spam" : "Ham"}</td>
                <td>{p.score.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Footer */}
      <div className="muted" style={{ marginTop: 12 }}>
        Showing dummy data for <strong>{reportId}</strong>. Sorted by: <strong>{sortBy}</strong>.
      </div>
    </div>
  );
}