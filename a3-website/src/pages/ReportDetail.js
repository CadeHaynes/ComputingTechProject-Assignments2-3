import React, { useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";

// Map button to severity priority order
const orderFor = (base) => {
  switch (base) {
    case "critical": return ["Critical", "Warning", "Info"];
    case "warning":  return ["Warning", "Critical", "Info"];
    case "info":     return ["Info", "Critical", "Warning"];
    default:         return ["Critical", "Warning", "Info"];
  }
};

export default function ReportDetail() {
  const { reportId = "RPT-EXAMPLE" } = useParams();
  const [sortBase, setSortBase] = useState("critical"); // default sort

  //  Dummy data 
  const summaryRows = useMemo(() => ([
    { severity: "Critical",  rule: "Malware Signature",   category: "Security",   file: "Invoice.pdf",     location: "Pg.1",   notes: "Malware Detected" },
    { severity: "Critical",  rule: "Ransomware",          category: "Security",   file: "Q2 Results.xls",  location: "Cell C3",notes: "Behaviour detected" },
    { severity: "Warning",   rule: "Phishing Email",      category: "Privacy",    file: "Contract.pdf",    location: "Pg.3",   notes: "Suspicious sender" },
    { severity: "Warning",   rule: "Executable Content",  category: "Security",   file: "Sales.zip",       location: "Sales.exe", notes: "Executable found" },
    { severity: "Info",      rule: "Sensitive Keyword",   category: "Compliance", file: "Notes.txt",       location: "Pg.1, L.2", notes: "Vulgar language" },
    { severity: "Info",      rule: "Unsupported Format",  category: "Quality",    file: "Photo.tiff",      location: "N/A",    notes: "Convert first" },
  ]), []);

  const perFileRows = useMemo(() => ([
    { severity: "Critical", file: "Invoice.pdf",     rule: "Malware Signature",    indicators: "JS hash; Trojan.PDFDropper.A", confidence: "98%", action: "Quarantined & blocked",  impact: "System Compromise" },
    { severity: "Critical", file: "Q2 Results.xls",  rule: "Ransomware",           indicators: "Suspicious VBA macros",        confidence: "96%", action: "Blocked / macros removed", impact: "Ransomware behaviour" },
    { severity: "Warning",  file: "Contract.pdf",    rule: "Phishing Email",       indicators: "Suspicious domain",            confidence: "82%", action: "Flagged & quarantined",    impact: "Phishing attempt" },
    { severity: "Warning",  file: "Sales.zip",       rule: "Executable Content",   indicators: "Archive inspection found exe", confidence: "88%", action: "Quarantine pending",       impact: "Admin review" },
    { severity: "Info",     file: "Notes.txt",       rule: "Sensitive Keyword",    indicators: "Matched vulgar list",          confidence: "74%", action: "Send for review",          impact: "Policy breach" },
    { severity: "Info",     file: "Photo.tiff",      rule: "Unsupported Format",   indicators: "TIFF not allowed",             confidence: "100%",action: "Convert to PNG",           impact: "None" },
  ]), []);

  // Sorting applied to  tables 
  const sortedSummary = useMemo(() => {
    const priority = orderFor(sortBase);
    const rank = (sev) => priority.indexOf(sev);
    return [...summaryRows].sort((a, b) => rank(a.severity) - rank(b.severity));
  }, [summaryRows, sortBase]);

  const sortedDetails = useMemo(() => {
    const priority = orderFor(sortBase);
    const rank = (sev) => priority.indexOf(sev);
    return [...perFileRows].sort((a, b) => rank(a.severity) - rank(b.severity));
  }, [perFileRows, sortBase]);

  return (
    <div className="page page--report">
      <div className="report-header">
        <h1 className="report-title">Analysis Report</h1>
        <div className="report-actions">
          <Link className="btn" to="/">Home</Link>
          <Link className="btn" to="/about">About</Link>
        </div>
      </div>

      {/* Top stats + risk meter */}
      <div className="report-grid">
        <section className="panel">
          <div className="panel-title">Report Generation date and time</div>
          <div className="stats-row">
            <div className="stat"><div className="stat-label">Files Scanned</div><div className="stat-value">X</div></div>
            <div className="stat"><div className="stat-label">Total Size</div><div className="stat-value">X</div></div>
            <div className="stat"><div className="stat-label">Processing Time</div><div className="stat-value">X</div></div>
            <div className="stat"><div className="stat-label">Overall Risk 0–100</div><div className="stat-value">X</div></div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-title">Risk Meter</div>
          <div className="risk-meter">
            <div className="risk-fill" style={{ width: "76%" }} />
          </div>
        </section>
      </div>

      {/* Sorting buttons (Critical, Warning and Info) */}
      <section className="legend-row">
        <button
          className={`legend critical ${sortBase === "critical" ? "active" : ""}`}
          onClick={() => setSortBase("critical")}
        >
          Critical
        </button>
        <button
          className={`legend warning ${sortBase === "warning" ? "active" : ""}`}
          onClick={() => setSortBase("warning")}
        >
          Warning
        </button>
        <button
          className={`legend info ${sortBase === "info" ? "active" : ""}`}
          onClick={() => setSortBase("info")}
        >
          Info
        </button>
      </section>

      {/* Tables */}
      <div className="tables-grid">
        {/* Summary */}
        <section className="panel">
          <div className="panel-title">Summary</div>
          <table className="table sync">
            {/* Matched column widths */}
            <colgroup>
              <col style={{ width: "12%" }} />  {/* Severity */}
              <col style={{ width: "18%" }} />  {/* Rule */}
              <col style={{ width: "14%" }} />  {/* Category */}
              <col style={{ width: "16%" }} />  {/* File */}
              <col style={{ width: "12%" }} />  {/* Location */}
              <col style={{ width: "28%" }} />  {/* Notes */}
            </colgroup>
            <thead>
              <tr>
                <th>Severity</th><th>Rule</th><th>Category</th>
                <th>File</th><th>Location</th><th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {sortedSummary.map((row, i) => (
                <tr key={i} className="fixed-row">
                  <td>{row.severity}</td>
                  <td>{row.rule}</td>
                  <td>{row.category}</td>
                  <td>{row.file}</td>
                  <td>{row.location}</td>
                  <td>{row.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* Per-File Details  */}
        <section className="panel">
          <div className="panel-title">Per-File Details</div>
          <table className="table sync">
            {/* Matched column widths */}
            <colgroup>
              <col style={{ width: "16%" }} />  {/* File */}
              <col style={{ width: "18%" }} />  {/* Rule */}
              <col style={{ width: "28%" }} />  {/* Indicators */}
              <col style={{ width: "10%" }} />  {/* Confidence */}
              <col style={{ width: "16%" }} />  {/* Action Taken */}
              <col style={{ width: "12%" }} />  {/* User Impact */}
            </colgroup>
            <thead>
              <tr>
                <th>File</th><th>Rule</th><th>Indicators</th>
                <th>Confidence</th><th>Action Taken</th><th>User Impact</th>
              </tr>
            </thead>
            <tbody>
              {sortedDetails.map((row, i) => (
                <tr key={i} className="fixed-row">
                  <td>{row.file}</td>
                  <td>{row.rule}</td>
                  <td>{row.indicators}</td>
                  <td>{row.confidence}</td>
                  <td>{row.action}</td>
                  <td>{row.impact}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <div className="muted" style={{ marginTop: 12 }}>
        Showing dummy data for <strong>{reportId}</strong>. Sorted by: <strong>{orderFor(sortBase).join(" → ")}</strong>.
      </div>
    </div>
  );
}
