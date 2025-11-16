"use client";

import { useEffect } from "react";
import { useState } from "react";
import IngredientInput from "./IngredientInput";
import ImageUpload from "./ImageUpload";

export default function RecipeMain() {
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [diet, setDiet] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [maxTime, setMaxTime] = useState("");

  const [loading, setLoading] = useState(false);
  const [recipes, setRecipes] = useState<any[]>([]);

    useEffect(() => {
      localStorage.removeItem("lastRecipes");
      setRecipes([]);
    }, []);


//addtofavorite

const addToFavorites = (recipe: any) => {
  const saved = JSON.parse(localStorage.getItem("favorites") || "[]");
  const exists = saved.some((r: any) => r.name === recipe.name);
  if (exists) {
    alert("Already added to favorites");
    return;
  }
  const updated = [...saved, recipe];
  localStorage.setItem("favorites", JSON.stringify(updated));
  // 🔥 Tell Favorites page to update liv
  window.dispatchEvent(new Event("favoritesUpdated"));
};

 const [ratings, setRatings] = useState<{ [key: string]: number }>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("ratings");
      return saved ? JSON.parse(saved) : {};
    }
    return {};
  });

const rateRecipe = (recipe: any, value: string) => {
  const rating = parseInt(value);
  if (!rating || rating < 1 || rating > 5) return;

  const newRatings = { ...ratings, [recipe.name]: rating };
  setRatings(newRatings);
  localStorage.setItem("ratings", JSON.stringify(newRatings));
  alert(`You rated ${recipe.name} ${rating}⭐`);
};

console.log("Current ingredients:", ingredients);
const updateIngredients = (newItems: string[]) => {
  setIngredients(newItems);
  setRecipes([]);
  localStorage.removeItem("lastRecipes");
};


 const handleGenerate = async () => {
  if (ingredients.length === 0) {
    alert("Please add at least one ingredient.");
    return;
  }

  setLoading(true);

  try {
    const response = await fetch("/api/recipes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ingredients, diet, difficulty, maxTime }),
    });

    const data = await response.json();
    console.log("API Response:", data);

    if (data?.recipes) {
      setRecipes(data.recipes);
      localStorage.setItem("lastRecipes", JSON.stringify(data.recipes));
    } else {
      alert("❌ AI did not return recipes. Try again.");
    }
  } catch (error) {
    console.error("Recipe API Error:", error);
    alert("❌ Server error. Try again later.");
  }

  setLoading(false);
  setIngredients([]);
};


  return (
    <div className="min-h-screen w-full flex justify-center items-start pt-24 bg-gradient from-blue-100 to-blue-200">

      <main className="w-full max-w-4xl flex flex-col items-center">

        {/* Header */}
        <div className="flex flex-col items-center w-full bg-white shadow-xl rounded-t-2xl p-6">
          <h1 className="text-3xl font-bold">🍽️ Smart Recipe Generator</h1>
          <p className="text-gray-600 mt-2">
            Enter ingredients or upload an image to generate recipes!
          </p>
        </div>

        {/* Form */}
        <div className="flex flex-col items-center w-full bg-blue-50 shadow-xl rounded-b-2xl gap-6 p-6">

          <IngredientInput
            onChange={updateIngredients}
            ingredients={ingredients}
          />

          <ImageUpload onDetected={updateIngredients} />

          {/* Dropdowns */}
          <div className="flex flex-wrap gap-4 mt-4 w-full justify-center">

            <select
              value={diet}
              onChange={(e) => setDiet(e.target.value)}
              className="border p-2 rounded-md bg-white shadow-sm"
            >
              <option value="">Diet preference</option>
              <option value="vegetarian">Vegetarian</option>
              <option value="vegan">Vegan</option>
              <option value="gluten-free">Gluten-free</option>
            </select>

            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="border p-2 rounded-md bg-white shadow-sm"
            >
              <option value="">Difficulty</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>

            <input
              type="number"
              placeholder="Max time (mins)"
              value={maxTime}
              onChange={(e) => setMaxTime(e.target.value)}
              className="border p-2 rounded-md bg-white shadow-sm"
            />
          </div>

          {/* Generate Button */}
                 <button
                    onClick={handleGenerate}
                    disabled={loading}
                    className={`w-full py-3 rounded-xl font-semibold text-lg shadow-md transition
                      ${loading ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600 text-white hover:bg-blue-700"}`}
                  >
                    {loading ? "Generating..." : "Generate Recipes"}
              </button>


        </div>

        {/* Results */}
        <div className="mt-10 w-full px-4">

          {loading && (
            <p className="text-center text-lg font-semibold">
              ⏳ Generating recipes...
            </p>
          )}

          {/* Display Recipes */}
             {recipes.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">

             {recipes.map((recipe, idx) => (
                <div key={idx} className="bg-white p-5 rounded-xl shadow-md">
                  <h2 className="text-xl font-bold">{recipe.name}</h2>

                  <p className="text-gray-600 mt-2">
                    ⏱ {recipe.time} mins | ⭐ {recipe.difficulty} | 🥗 {recipe.diet}
                  </p>

                 <h3 className="mt-3 font-semibold">Ingredients:</h3>
                    <ul className="list-disc ml-6 text-gray-700">
                      {recipe.ingredients?.map((item: string, i: number) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>

                    {/* Instructions */}
                    {recipe.instructions && (
                      <>
                        <h3 className="mt-3 font-semibold">Instructions:</h3>
                        <ol className="list-decimal ml-6 text-gray-700">
                          {recipe.instructions.map((step: string, i: number) => (
                            <li key={i} className="mb-1">{step}</li>
                          ))}
                        </ol>
                      </>
                    )}

                    {/* Nutrition */}
                    {recipe.nutrition && (
                      <p className="mt-3 text-gray-700">
                        🔥 {recipe.nutrition.calories ?? "N/A"} kcal
                        {recipe.nutrition.protein && ` | 💪 Protein: ${recipe.nutrition.protein}`}
                      </p>
                    )}

          {/* Add favorites button and rating select here */}
          <div className="mt-3 flex gap-3 items-center">
                <button
                onClick={() => addToFavorites(recipe)}
                  className="bg-red-400 text-white px-3 py-1 rounded-md hover:bg-red-600"
                >
                  Favorite
                </button>

                    <select
                      onChange={(e) => rateRecipe(recipe, e.target.value)}
                      value={ratings[recipe.name] || ""} // show saved rating
                      className="border-none p-1 rounded-md"
                    >
                      <option value="">Rate</option>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                          {n}⭐
                        </option>
                      ))}
                </select>

          </div>
          
       </div>
           ))}
      </div>
    )}

          {/* SHOW ADDED INGREDIENTS */}
            {ingredients.length > 0 && (
            <div className="mt-6 w-full bg-white p-4 rounded-xl shadow">
              <h3 className="font-bold mb-2 text-lg">Ingredients Added:</h3>
              <div className="flex flex-wrap gap-2">
                {ingredients.map((item, idx) => (
                  <span
                    key={idx}
                    className="bg-blue-200 text-blue-800 px-3 py-1 rounded-full text-sm shadow"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
  )}               
        </div>

      </main>
    </div>
  );
}
