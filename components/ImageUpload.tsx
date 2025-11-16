"use client";

import { useState } from "react";
import Tesseract from "tesseract.js";

export default function ImageUpload({
  onDetected,
}: {
  onDetected: (ingredients: string[]) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [resultText, setResultText] = useState("");

  const handleImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);

    // Run OCR with Tesseract.js
    try {
      const { data } = await Tesseract.recognize(file, "eng", {
        logger: (m) => console.log(m), // optional: shows progress in console
      });

      const text = data.text;
      setResultText(text);

      // Split text into ingredients (handle newlines, commas, spaces)
      const ingredients = text
        .split(/[\n,]+/)
        .map((i) => i.trim().toLowerCase())
        .filter((i) => i.length > 0);

      onDetected(ingredients);
    } catch (error) {
      console.error("OCR error:", error);
      alert("Failed to detect ingredients from image.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-white p-4 rounded-xl shadow-md mt-4">
      <label className="font-medium text-lg">Upload Ingredient Image</label>
      <input
        type="file"
        onChange={handleImage}
        className="border p-3 w-full mt-2 bg-gray-50 rounded-lg shadow-sm"
      />

      {loading && <p className="mt-2 text-gray-600">⏳ Detecting ingredients...</p>}

      {resultText && (
        <p className="mt-2 text-gray-700">
          Detected text: <span className="font-semibold">{resultText}</span>
        </p>
      )}
    </div>
  );
}
