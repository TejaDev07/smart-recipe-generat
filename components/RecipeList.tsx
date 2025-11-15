"use client";

import React from "react";

interface Recipe {
  title: string;
  ingredients: string[];
  time: number;
}

interface RecipeListProps {
  recipes: Recipe[];
}

const RecipeList: React.FC<RecipeListProps> = ({ recipes }) => {
  return (
    <div className="recipe-grid">
      {recipes.length === 0 ? (
        <p>No recipes yet. Enter ingredients and click Generate.</p>
      ) : (
        recipes.map((recipe, index) => (
          <div key={index} className="recipe-card">
            <h2>{recipe.title}</h2>

            <p className="section-title">Ingredients:</p>
            <ul>
              {recipe.ingredients.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>

            <p className="time">⏱ {recipe.time} minutes</p>
          </div>
        ))
      )}
    </div>
  );
};

export default RecipeList;
