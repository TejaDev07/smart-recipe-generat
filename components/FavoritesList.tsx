"use client";
import { useEffect, useState } from "react";

type Recipe = {
  name: string;
  time: number;
  diet?: string;
  difficulty?: string;
  ingredients: string[];
  instructions?: string;
  nutrition?: any;
};

export default function FavoritesList() {
  const [favorites, setFavorites] = useState<Recipe[]>([]);

  const loadFavorites = () => {
    const saved = JSON.parse(localStorage.getItem("favorites") || "[]");
    setFavorites(saved);
  };

  useEffect(() => {
    loadFavorites();

    // Listen to localStorage changes
    const handleStorageChange = () => loadFavorites();
    window.addEventListener("favoritesUpdated", handleStorageChange);

    return () => {
      window.removeEventListener("favoritesUpdated", handleStorageChange);
    };
  }, []);

  const deleteFavorite = (name: string) => {
    const updated = favorites.filter((f) => f.name !== name);
    setFavorites(updated);
    localStorage.setItem("favorites", JSON.stringify(updated));

    // Dispatch update event
    window.dispatchEvent(new Event("favoritesUpdated"));
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-xl shadow-md p-6 mt-6">
      <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
        ⭐ Favorite Recipes
      </h2>

      {favorites.length === 0 && (
        <p className="text-gray-500 text-center py-4">No favorites yet.</p>
      )}

      <ul className="space-y-3">
        {favorites.map((item, index) => (
          <li
            key={index}
            className="flex justify-between items-center bg-gray-100 px-4 py-2 rounded-lg"
          >
            <div>
              <p className="text-gray-800 font-semibold">{item.name}</p>
              <p className="text-gray-500 text-sm">
                ⏱ {item.time} mins • {item.diet ?? "No diet"} •{" "}
                {item.difficulty ?? "N/A"}
              </p>
            </div>

            <button
              onClick={() => deleteFavorite(item.name)}
              className="text-red-600 hover:bg-red-100 px-3 py-1 rounded-lg transition"
            >
              ❌
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
