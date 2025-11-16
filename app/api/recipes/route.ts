

import { NextResponse } from "next/server";
import Groq from "groq-sdk";
import recipesData from "../../../data/recipes.json";

const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

type Recipe = {
  name: string;
  time: number;
  diet?: string;
  difficulty?: string;
  ingredients: string[];
  instructions: string[];
  nutrition?: { calories?: number; protein?: string | number };
};

function filterLocalRecipes(
  ingredients: string[],
  diet?: string,
  difficulty?: string,
  maxTime?: string
) {
  const userIngredients = (ingredients || []).map((i) => i.toLowerCase());
  return (recipesData as Recipe[]).filter((r) => {
    const recipeIngredients = r.ingredients.map((x) => x.toLowerCase());

    const overlap = userIngredients.filter((ing) =>
      recipeIngredients.includes(ing)
    );
    const hasOverlap =
      userIngredients.length === 0 ? true : overlap.length > 0;

    const matchesDiet = diet ? r.diet === diet : true;
    const matchesDifficulty = difficulty ? r.difficulty === difficulty : true;
    const matchesTime = maxTime ? r.time <= Number(maxTime) : true;

    return hasOverlap && matchesDiet && matchesDifficulty && matchesTime;
  });
}

export async function POST(req: Request) {
  try {
    const { ingredients = [], diet = "", difficulty = "", maxTime = "" } =
      await req.json();

    const prompt = `
You are an AI chef. Create up to 3 recipes using these ingredients:
Ingredients: ${ingredients.join(", ") || "none"}
Diet: ${diet || "any"} | Difficulty: ${difficulty || "any"} | Max Time: ${maxTime || "any"} minutes

Return ONLY valid JSON in this format:

{
  "recipes": [
    {
      "name": "string",
      "time": number,
      "diet": "string",
      "difficulty": "string",
      "ingredients": ["string","string"],
      "instructions": ["step 1","step 2"],
      "nutrition": { "calories": number, "protein": "12g" }
    }
  ]
}
`;

    // GROQ AI CALL
    const resp = await client.chat.completions.create({
      model: "llama-3.1-8b-instant", // Correct Groq model
      messages: [{ role: "user", content: prompt }],
      max_tokens: 800,
      temperature: 0.7,
    });

    const raw = resp.choices?.[0]?.message?.content;
    if (!raw || typeof raw !== "string") {
      throw new Error("No content from Groq model");
    }

    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    if (start === -1 || end === -1) throw new Error("Invalid JSON from model");

    const jsonText = raw.slice(start, end + 1);

    let data: { recipes: Recipe[] } = { recipes: [] };
    try {
      data = JSON.parse(jsonText);
    } catch (err) {
      throw new Error("Failed to parse model JSON: " + String(err));
    }

    if (!data || !Array.isArray(data.recipes)) {
      throw new Error("Malformed response: recipes missing or not array");
    }

    return NextResponse.json(data);
  } catch (err: any) {
    console.error("Groq call failed — using local recipes. ERROR:", err?.message);

    const fallback = recipesData.slice(0, 6);
    return NextResponse.json({ recipes: fallback });
  }
}
