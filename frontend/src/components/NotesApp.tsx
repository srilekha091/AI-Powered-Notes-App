import { useState } from "react";
import axios from "axios";

export default function NotesApp() {
  const [note, setNote] = useState("");
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSummarize = async () => {
    if (!note.trim()) {
      setError("Please enter some text before summarizing.");
      return;
    }

    setLoading(true);
    setError("");
    setSummary("");

    try {
      const res = await axios.post(
        "http://localhost:8000/api/summarize", // ✅ backend endpoint
        { text: note }, // ✅ must match FastAPI's NoteRequest model
        { headers: { "Content-Type": "application/json" } }
      );

      console.log("Backend response:", res.data); // 👀 debug
      setSummary(res.data.summary);
    } catch (err: any) {
      console.error("Error:", err);
      setError("Something went wrong. Check backend logs.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-white shadow-lg rounded-xl w-full max-w-lg">
      <textarea
        className="w-full border p-2 rounded"
        placeholder="Write your note..."
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <button
        onClick={handleSummarize}
        disabled={!note || loading}
        className="bg-blue-500 text-white px-4 py-2 mt-3 rounded hover:bg-blue-600 disabled:bg-gray-400"
      >
        {loading ? "Summarizing..." : "Summarize with AI"}
      </button>

      {error && <p className="text-red-500 mt-2">{error}</p>}

      {summary && (
        <div className="mt-4 p-3 border rounded bg-gray-100">
          <h3 className="font-bold">Summary:</h3>
          <p>{summary}</p>
        </div>
      )}
    </div>
  );
}
