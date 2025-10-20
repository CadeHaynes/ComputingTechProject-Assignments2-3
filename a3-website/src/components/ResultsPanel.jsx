import React from "react";
import "./ResultsPanel.css";

export default function ResultsPanel({ results }) {
  return (
    <div className="panel">
      <div className="panel-header"><span>Results</span></div>
      <div className="panel-body">
        {results.length === 0 ? (
          <div className="muted">No files analysed</div>
        ) : (
          <div className="stack gap-8">
            {results.map((r, i) => (
              <div key={i} className="result-item">
                <div className="result-title">{r.title}</div>
                <div className="result-text">{r.summary}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
