import React from "react";
import "./TextPasteArea.css";

export default function TextPasteArea({ value, onChange }) {
  return (
    <div className="card">
      <div className="card-title">Paste text for analysis</div>
      <textarea
        className="paste-input"
        placeholder="Paste email/message/content here..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={10}
        maxLength={10000}
      />
      <div className="hint">Max 10,000 characters</div>
    </div>
  );
}
