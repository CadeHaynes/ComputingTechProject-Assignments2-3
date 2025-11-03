import React, { useState, useCallback } from "react";
import DropZone from "../components/DropZone";
import TextPasteArea from "../components/TextPasteArea";
import QueuePanel from "../components/QueuePanel";
import ResultsPanel from "../components/ResultsPanel";

export default function Home() {
  const [queue, setQueue] = useState([]);
  const [pastedText, setPastedText] = useState("");
  const [results, setResults] = useState([]);

  const handleAddFiles = useCallback((files) => {
    setQueue((q) => [...q, ...files]);
  }, []);

  const removeFromQueue = (idx) => setQueue((q) => q.filter((_, i) => i !== idx));
  const clearQueue = () => setQueue([]);

  /*
  const handleAnalyse = () => {
    const summaries = [];
    if (queue.length) {
      summaries.push({ title: `${queue.length} file(s) analysed`, summary: "Stub analysis complete. Replace with API." });
    }
    if (pastedText.trim()) {
      summaries.push({ title: "Text input analysed", summary: `${Math.min(pastedText.length, 80)} chars processed... (stub)` });
    }
    setResults(summaries);
  };
  */

  const handleAnalyse = async () => {
    const summaries = [];

    // FILE ANALYSIS
    if (queue.length) {
      for (const file of queue)
        try {
          const text = await file.text();

          // COMMUNICATE WITH BACKEND
          const response = await fetch("http://localhost:5000/api/scan-email", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: text }), 
          });

          const result = await response.json();

          summaries.push({
            title: `File: ${file.name}`, 
            summary: `Label: ${result.label === 1 ? "Spam" : "Ham"} (Score: ${result.score.toFixed(2)})`, 
          });
        } catch (error) {

          // ERROR MESSAGE FOR FILE ANALYSIS
          summaries.push({
            title: `File: ${file.name}`, 
            summary: `Error: ${error.message}`, 
          })
        }
    }

    // STRING ANALYSIS
    if (pastedText.trim()) {
      try {
        // COMMUNICATE WITH BACKEND
          const response = await fetch("http://localhost:5000/api/scan-email", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: pastedText }), 
          });

          const result = await response.json();

          summaries.push({
            title: `Text input`, 
            summary: `Label: ${result.label === 1 ? "Spam" : "Ham"} (Score: ${result.score.toFixed(2)})`, 
          });
      } catch (error) {

        // ERROR MESSAGE FOR STRING ANALYSIS
        summaries.push({
          title: `Text input`, 
          summary: `Error: ${error.message}`, 
        })
      }
    }

    // SET RESULTS
    setResults(summaries);
  }

  const handleReset = () => {
    setQueue([]);
    setPastedText("");
    setResults([]);
  };

  return (
    <div className="grid-3">
      <section>
        <QueuePanel items={queue} onClear={clearQueue} onRemove={removeFromQueue} />
      </section>

      <section>
        <div className="stack gap-16">
          <DropZone onFiles={handleAddFiles} />
          <TextPasteArea value={pastedText} onChange={setPastedText} />
          <div className="actions">
            <button className="btn primary lg" onClick={handleAnalyse}>Analyse</button>
            <button className="btn lg" onClick={handleReset}>Reset</button>
          </div>
        </div>
      </section>

      <section>
        <ResultsPanel results={results} />
      </section>
    </div>
  );
}
