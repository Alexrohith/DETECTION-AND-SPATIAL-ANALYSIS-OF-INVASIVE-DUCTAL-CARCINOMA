import { useState } from "react";
import axios from "axios";

export default function Dashboard() {
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const [view, setView] = useState("original");
  const [opacity, setOpacity] = useState(0.6);
  const [history, setHistory] = useState([]);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const localPreview = URL.createObjectURL(file);
    setPreview(localPreview);

    const formData = new FormData();
    formData.append("file", file);

    setLoading(true);

    try {
      const res = await axios.post(
        "http://127.0.0.1:8000/predict",
        formData
      );

      setResult(res.data);

      setHistory((prev) => [
        {
          id: Date.now(),
          preview: localPreview,
          prediction: res.data.prediction,
          confidence: res.data.confidence,
          time: new Date().toLocaleString(),
        },
        ...prev,
      ]);
    } catch (err) {
      console.error(err);
      alert("Backend error");
    }

    setLoading(false);
  };

  const heatmapSrc = result
    ? `data:image/png;base64,${result.heatmap}`
    : null;

  // 🔥 CONFIDENCE FIX LOGIC
  const rawConfidence = result?.confidence || 0;
  const THRESHOLD = 0.7;

  let finalConfidence = 0;

  if (rawConfidence >= THRESHOLD) {
    finalConfidence = rawConfidence;
  } else {
    finalConfidence = 1 - rawConfidence;
  }

  let confidenceLevel = "";
  if (finalConfidence > 0.85) confidenceLevel = "High";
  else if (finalConfidence > 0.65) confidenceLevel = "Moderate";
  else confidenceLevel = "Low";

  return (
    <div className="flex bg-[#020617] text-white min-h-screen">

      {/* SIDEBAR */}
      <div className="w-64 bg-[#0b1220] p-6">
        <h1 className="text-cyan-400 text-xl font-bold">
          Sentinel Eye AI
        </h1>

        <div className="mt-10 space-y-4 text-gray-400">
          <p className="hover:text-white cursor-pointer">Dashboard</p>
          <p className="hover:text-white cursor-pointer">Upload</p>
          <p className="hover:text-white cursor-pointer">History</p>
          <p className="hover:text-white cursor-pointer">Reports</p>
          <p className="hover:text-white cursor-pointer">Settings</p>
        </div>
      </div>

      {/* MAIN */}
      <div className="flex-1 p-8 space-y-6">

        {/* TOP GRID */}
        <div className="grid grid-cols-3 gap-6">

          {/* IMAGE VIEWER */}
          <div className="col-span-2 bg-[#0f172a] p-6 rounded-xl shadow">

            <div className="flex justify-between items-center">
              <h2 className="text-lg">Upload Scan</h2>

              <div className="flex gap-2">
                {["original", "heatmap", "overlay"].map((v) => (
                  <button
                    key={v}
                    onClick={() => setView(v)}
                    className={`px-3 py-1 rounded text-sm ${
                      view === v
                        ? "bg-cyan-500 text-black"
                        : "bg-gray-700"
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            <input type="file" onChange={handleUpload} className="mt-3" />

            {loading && (
              <p className="text-cyan-400 mt-4">Analyzing...</p>
            )}

            {/* IMAGE */}
            {preview && (
              <div className="mt-6 flex justify-center">
                <div className="relative w-[450px] h-[450px] rounded-xl overflow-hidden border border-gray-700">

                  {(view === "original" || view === "overlay") && (
                    <img
                      src={preview}
                      className="absolute w-full h-full object-cover"
                    />
                  )}

                  {(view === "heatmap" || view === "overlay") && result && (
                    <img
                      src={heatmapSrc}
                      className="absolute w-full h-full object-cover"
                      style={{
                        opacity: view === "overlay" ? opacity : 1,
                      }}
                    />
                  )}

                </div>
              </div>
            )}

            {/* OPACITY */}
            {view === "overlay" && (
              <div className="mt-4">
                <p className="text-sm text-gray-400">Heatmap Opacity</p>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={opacity}
                  onChange={(e) => setOpacity(e.target.value)}
                  className="w-full"
                />
              </div>
            )}
          </div>

          {/* DETECTION PANEL */}
          <div className="bg-[#111827] p-6 rounded-xl space-y-6 shadow">

            {result ? (
              <>
                <div>
                  <h2 className="text-red-400 text-xl font-bold">
                    {result.prediction}
                  </h2>
                  <p className="text-gray-400 text-sm">
                    AI Detection Result
                  </p>
                </div>

                {/* CONFIDENCE */}
                <div>
                  <p className="text-gray-400">Confidence</p>

                  <div className="w-full bg-gray-700 rounded h-2 mt-2">
                    <div
                      className="bg-cyan-400 h-2 rounded"
                      style={{
                        width: `${finalConfidence * 100}%`,
                      }}
                    />
                  </div>

                  <p className="text-cyan-400 mt-1 text-xl">
                    {(finalConfidence * 100).toFixed(2)}%
                  </p>

                  <p className="text-sm text-gray-400">
                    {confidenceLevel} Confidence
                  </p>
                </div>

                {/* RISK */}
                <div>
                  <p className="text-gray-400">Risk Level</p>

                  <span
                    className={`px-3 py-1 rounded text-sm ${
                      rawConfidence > 0.7
                        ? "bg-red-500"
                        : "bg-green-500"
                    }`}
                  >
                    {rawConfidence > 0.7 ? "High" : "Low"}
                  </span>
                </div>

                <div className="text-sm text-gray-400">
                  <p>Model: ResNet18</p>
                  <p>Inference: ~1.4s</p>
                </div>
              </>
            ) : (
              <p className="text-gray-500">
                Upload an image to see results
              </p>
            )}
          </div>
        </div>

        {/* HEATMAP */}
        {result && (
          <div className="bg-[#0f172a] p-6 rounded-xl shadow">

            <div className="flex justify-between items-center">
              <h2>Tumor Probability Map</h2>

              <button
                onClick={() => {
                  const link = document.createElement("a");
                  link.href = heatmapSrc;
                  link.download = "heatmap.png";
                  link.click();
                }}
                className="bg-cyan-500 text-black px-3 py-1 rounded"
              >
                Export
              </button>
            </div>

            <img
              src={heatmapSrc}
              className="rounded-xl mt-4 mx-auto h-[300px] object-contain"
            />

            <div className="mt-4">
              <p className="text-sm text-gray-400">Intensity</p>
              <div className="h-2 bg-gradient-to-r from-blue-500 via-yellow-400 to-red-500 rounded" />
            </div>
          </div>
        )}

        {/* HISTORY */}
        <div className="bg-[#0f172a] p-6 rounded-xl shadow">
          <h2 className="mb-4">Recent Scans</h2>

          <table className="w-full text-sm">
            <thead className="text-gray-400">
              <tr>
                <th>Preview</th>
                <th>Result</th>
                <th>Confidence</th>
                <th>Time</th>
              </tr>
            </thead>

            <tbody>
              {history.map((item) => (
                <tr key={item.id} className="text-center">
                  <td>
                    <img
                      src={item.preview}
                      className="w-12 mx-auto"
                    />
                  </td>
                  <td>{item.prediction}</td>
                  <td>
                    {(item.confidence * 100).toFixed(2)}%
                  </td>
                  <td>{item.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}