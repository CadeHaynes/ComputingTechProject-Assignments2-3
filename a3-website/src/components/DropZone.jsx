import React, { useState } from "react";
import "./DropZone.css";

export default function DropZone({ onFiles }) {
  const [isOver, setIsOver] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsOver(true);
  };
  const handleDragLeave = () => setIsOver(false);
  const handleDrop = (e) => {
    e.preventDefault();
    setIsOver(false);
    const files = Array.from(e.dataTransfer.files || []);
    if (files.length) onFiles(files);
  };
  const onPick = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length) onFiles(files);
  };

  return (
    <div
      className={`dropzone ${isOver ? "over" : ""}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="dz-content">
        <div className="dz-icon" aria-hidden>📄</div>
        <h3>Drag & drop files here</h3>
        <p>or click to browse</p>
        <label className="btn primary">
          Browse
          <input hidden type="file" multiple onChange={onPick} />
        </label>
      </div>
    </div>
  );
}
