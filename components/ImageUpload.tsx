"use client";

import { useState } from "react";
import * as ml5 from "ml5";

export default function ImageUpload({ onDetected }: { onDetected: (ingredients: string[]) => void }) {
  const [loading, setLoading] = useState(false);
  const [detectedItems, setDetectedItems] = useState<string[]>([]);

  const handleImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    const img = document.createElement("img");
    img.src = URL.createObjectURL(file);

    img.onload = async () => {
      try {
        const detector = await ml5.objectDetector("cocossd");
        const results = await detector.detect(img);

        const items = results.map(r => r.label); // get detected object names
        setDetectedItems(items);
        onDetected(items); // send to parent component
      } catch (err) {
        console.error("Detection error:", err);
        alert("Failed to detect objects in image.");
      } finally {
        setLoading(false);
      }
    };
  };

  return (
    <div className="w-full bg-white p-4 rounded-xl shadow-md mt-4">
      <label className="font-medium text-lg">Upload Image</label>
      <input
        type="file"
        onChange={handleImage}
        className="border p-3 w-full mt-2 bg-gray-50 rounded-lg shadow-sm"
      />

      {loading && <p className="mt-2 text-gray-600">⏳ Detecting ingredients...</p>}

      {detectedItems.length > 0 && (
        <div className="mt-2">
          <p className="text-gray-700 font-semibold">Detected items:</p>
          <div className="flex flex-wrap gap-2 mt-1">
            {detectedItems.map((item, idx) => (
              <span key={idx} className="bg-green-200 text-green-800 px-3 py-1 rounded-full text-sm shadow">
                {item}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
