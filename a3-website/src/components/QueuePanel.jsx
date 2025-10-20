import React from "react";
import "./QueuePanel.css";

export default function QueuePanel({ items, onClear, onRemove }) {
  return (
    <div className="panel">
      <div className="panel-header">
        <span>Queued Files</span>
        <button className="btn small" onClick={onClear} disabled={!items.length}>Clear</button>
      </div>
      <div className="panel-body">
        {items.length === 0 ? (
          <div className="muted">No files remaining</div>
        ) : (
          <ul className="chip-list">
            {items.map((f, idx) => (
              <li key={idx} className="chip">
                <span className="chip-label">{f.name}</span>
                <button className="chip-remove" onClick={() => onRemove(idx)} aria-label={`remove ${f.name}`}>×</button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
