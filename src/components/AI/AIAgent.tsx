import React, { useState } from "react";
import "./AIAgent.css";

const AIAgent: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState("");
  const [error, setError] = useState("");
  const [question, setQuestion] = useState("");

  const parseResponse = (data: string) => {
    try {
      // Try to parse as JSON
      const parsed = JSON.parse(data);

      // If it's an array, return the array
      if (Array.isArray(parsed)) {
        return parsed;
      }

      // If it's a single object, wrap it in an array
      if (typeof parsed === "object" && parsed !== null) {
        return [parsed];
      }

      // Otherwise return as plain text
      return null;
    } catch {
      // If parsing fails, return null to display as plain text
      return null;
    }
  };

  const formatValue = (value: any): string => {
    if (value === null || value === undefined) return "N/A";
    if (typeof value === "object") return JSON.stringify(value);
    return String(value);
  };

  const handleCustomSearch = async () => {
    setLoading(true);
    setError("");
    setResponse("");
    try {
      const res = await fetch(
        `http://localhost:8080/ai/message?question=${encodeURIComponent(
          question
        )}`
      );
      if (!res.ok) throw new Error("Failed to reach backend AI endpoint");
      const data = await res.text();
      setResponse(data);
    } catch (err: any) {
      setError(err.message || "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const parsedData = parseResponse(response);

  return (
    <div className="aiagent-container">
      <h2>AI Agent</h2>
      <input
        className="aiagent-input"
        type="text"
        placeholder="Ask a question for the AI..."
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        disabled={loading}
      />
      <button
        className="aiagent-btn"
        onClick={handleCustomSearch}
        disabled={loading || !question.trim()}
      >
        Custom Search
      </button>
      {loading && (
        <div className="aiagent-loader">Waking up the backend...</div>
      )}
      {error && <div className="aiagent-error">{error}</div>}
      {response && (
        <div className="aiagent-response">
          <strong>Backend Response:</strong>
          {parsedData ? (
            <div className="aiagent-data-container">
              {parsedData.map((item, index) => (
                <div key={index} className="aiagent-data-card">
                  <div className="aiagent-data-header">Result {index + 1}</div>
                  <div className="aiagent-data-content">
                    {Object.entries(item).map(([key, value]) => (
                      <div key={key} className="aiagent-data-row">
                        <span className="aiagent-data-key">{key}:</span>
                        <span className="aiagent-data-value">
                          {formatValue(value)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="aiagent-plain-text">{response}</div>
          )}
        </div>
      )}
    </div>
  );
};

export default AIAgent;
