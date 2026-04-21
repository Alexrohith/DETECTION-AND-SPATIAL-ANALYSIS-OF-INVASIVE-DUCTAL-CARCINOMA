import { useState } from "react";

export default function ImageViewer({ original, heatmap }) {
  const [mode, setMode] = useState("overlay");

  return (
    <div className="bg-[#0f172a] p-4 rounded-xl">

      {/* TOGGLE */}
      <div className="flex gap-2 mb-3">
        <button onClick={() => setMode("original")} className="px-3 py-1 bg-gray-700 rounded">Original</button>
        <button onClick={() => setMode("heatmap")} className="px-3 py-1 bg-gray-700 rounded">Heatmap</button>
        <button onClick={() => setMode("overlay")} className="px-3 py-1 bg-cyan-500 rounded text-black">Overlay</button>
      </div>

      {/* IMAGE */}
      <div className="relative w-[500px] h-[500px] rounded-xl overflow-hidden border border-gray-700">

        <img
          src={original}
          className={`absolute w-full h-full object-cover ${mode === "original" ? "opacity-100" : "opacity-0"}`}
        />

        <img
          src={heatmap}
          className={`absolute w-full h-full object-cover ${mode === "heatmap" ? "opacity-100" : "opacity-0"}`}
        />

        {/* Overlay */}
        <img
          src={original}
          className={`absolute w-full h-full object-cover ${mode === "overlay" ? "opacity-100" : "opacity-0"}`}
        />
        <img
          src={heatmap}
          className={`absolute w-full h-full object-cover ${mode === "overlay" ? "opacity-50" : "opacity-0"}`}
        />
      </div>
    </div>
  );
}