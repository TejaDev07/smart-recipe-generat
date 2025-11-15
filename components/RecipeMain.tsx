"use client";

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

  const [favorites, setFavorites] = useState<any[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("favorites");
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  const [ratings, setRatings] = useState<{ [key: string]: number }>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("ratings");
      return saved ? JSON.parse(saved) : {};
    }
    return {};
  });


const addToFavorites = (recipe: any) => {
  if (!favorites.find((r) => r.name === recipe.name)) {
    const newFavorites = [...favorites, recipe];
    setFavorites(newFavorites);
    localStorage.setItem("favorites", JSON.stringify(newFavorites));
    alert(`${recipe.name} added to favorites!`);
  } else {
    alert(`${recipe.name} is already in favorites!`);
  }
};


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

};
  const handleGenerate = async () => {
    setLoading(true);

    const response = await fetch("/api/recipes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ingredients, diet, difficulty, maxTime }),
    });

    const data = await response.json();
    console.log("API Response:", data);

    setRecipes(data.recipes || []);
    setLoading(false);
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

          <IngredientInput onChange={updateIngredients} />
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
                    {recipe.ingredients.map((item: string, i: number) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>

          {/* Add favorites button and rating select here */}
          <div className="mt-3 flex gap-3 items-center">
            <button
              onClick={() => addToFavorites(recipe)}
              className="bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-600"
            >
              ❤️ Favorite
            </button>

                    <select
                      onChange={(e) => rateRecipe(recipe, e.target.value)}
                      value={ratings[recipe.name] || ""} // show saved rating
                      className="border p-1 rounded-md"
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

{/* Display Favorites Section */}
                   
{favorites.length > 0 && (
  <div className="mt-10 w-full bg-yellow-50 p-4 rounded-xl shadow">
    <h3 className="font-bold mb-2 text-lg">Favorites:</h3>
    <div className="flex flex-wrap gap-2">
      {favorites.map((recipe, idx) => (
        <span
          key={idx}
          className="bg-yellow-200 text-yellow-800 px-3 py-1 rounded-full text-sm shadow"
        >
          {recipe.name}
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
