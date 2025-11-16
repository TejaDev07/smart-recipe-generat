"use client";

import { useState } from "react";

export default function IngredientInput({
  onChange,
  ingredients,
}: {
  onChange: (ingredients: string[]) => void;
  ingredients: string[];
}) {
  const [input, setInput] = useState("");

  const handleAdd = () => {
    if (!input.trim()) return;

    const newItems = input
      .split(",")
      .map((i) => i.trim())
      .filter((i) => i !== "");

    const updatedIngredients = [...ingredients, ...newItems];

    onChange(updatedIngredients);
    setInput("");
  };

  return (
    <div className="w-full bg-white p-4 rounded-xl shadow-md">
      <label className="font-medium text-lg">Enter Ingredients</label>
      <input
        type="text"
        placeholder="e.g., tomato, onion, cheese"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        className="border p-3 w-full mt-2 rounded-lg shadow-sm bg-gray-50"
      />

      <button
        onClick={handleAdd}
        className="mt-3 bg-green-600 text-white py-2 px-4 rounded-lg shadow hover:bg-green-700"
      >
        Add Ingredients
      </button>
    </div>
  );
}
