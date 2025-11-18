import { useState } from "react";
import "./index.css";

function App() {
  const [cvFile, setCvFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState(null);
  const [pdfFilename, setPdfFilename] = useState("");

  const handleFileChange = (e) => {
    setCvFile(e.target.files[0] || null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResults(null);

    if (!cvFile) {
      setError("Please upload a CV PDF file.");
      return;
    }
    if (!jobDescription.trim()) {
      setError("Please paste a job description.");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("cv", cvFile);
      formData.append("jobDescription", jobDescription);

      const response = await fetch(
        "http://localhost:3001/api/optimize-for-job",
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to analyze CV");
      }

      const data = await response.json();
      setResults(data.analysis);
      setPdfFilename(data.pdfFilename || "");
    } catch (err) {
      console.error(err);
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!pdfFilename) return;
    const url = `http://localhost:3001/api/download/${pdfFilename}`;
    window.open(url, "_blank");
  };

  return (
    <div className="app">
      <div className="card">
        <h1>CV Optimizer</h1>
        <h2>Optimize your CV for a specific job</h2>

        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label>Upload CV (PDF only)</label>
            <input
              type="file"
              accept="application/pdf"
              onChange={handleFileChange}
            />
          </div>

          <div className="form-group">
            <label>Job description</label>
            <textarea
              rows={6}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description here..."
            />
          </div>

          {error && <div className="error">{error}</div>}

          <button type="submit" disabled={loading}>
            {loading ? "Analyzing..." : "Optimize CV"}
          </button>
        </form>

        {loading && <div className="loading">Working with Gemini…</div>}

        {results && (
          <div className="results">
            <h3>Analysis</h3>

            {results.matchScore !== null && (
              <p>
                <strong>Match score:</strong> {results.matchScore}/100
              </p>
            )}

            {results.skillsToHighlight?.length > 0 && (
              <>
                <h4>Skills to highlight</h4>
                <ul>
                  {results.skillsToHighlight.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
              </>
            )}

            {results.missingSkills?.length > 0 && (
              <>
                <h4>Missing skills</h4>
                <ul>
                  {results.missingSkills.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
              </>
            )}

            {results.suggestedChanges?.length > 0 && (
              <>
                <h4>Suggested changes</h4>
                <ul>
                  {results.suggestedChanges.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
              </>
            )}

            {results.specificRecommendations?.length > 0 && (
              <>
                <h4>Specific recommendations</h4>
                <ul>
                  {results.specificRecommendations.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
              </>
            )}

            {pdfFilename && (
              <div className="download-section">
                <button onClick={handleDownload}>
                  Download improved CV (PDF)
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
