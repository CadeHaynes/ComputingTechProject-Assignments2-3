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
