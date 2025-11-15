// import { NextResponse } from "next/server";
// import OpenAI from "openai";

// const client = new OpenAI({
//   apiKey: process.env.OPENAI_API_KEY,
// });

// export async function POST(req: Request) {
//   try {
//     const { ingredients, diet, difficulty, maxTime } = await req.json();

//     const prompt = `
//       Generate 2 recipes as JSON ONLY. 
//       Use this structure exactly:

//       {
//         "recipes": [
//           {
//             "name": "",
//             "time": 0,
//             "diet": "",
//             "difficulty": "",
//             "ingredients": [],
//             "instructions": []
//           }
//         ]
//       }

//       User ingredients: ${ingredients.join(", ")}
//       Diet: ${diet || "any"}
//       Difficulty: ${difficulty || "any"}
//       Max Cooking Time: ${maxTime || "any"} minutes
//     `;

//     const completion = await client.chat.completions.create({
//       model: "gpt-4o-mini",
//       messages: [{ role: "user", content: prompt }],
//     });

//     const raw = completion.choices[0].message.content;

//     if (!raw) {
//       return NextResponse.json({ recipes: [] });
//     }

//     // Safe parse
//     const jsonStart = raw.indexOf("{");
//     const jsonEnd = raw.lastIndexOf("}");

//     if (jsonStart === -1 || jsonEnd === -1) {
//       return NextResponse.json({ recipes: [] });
//     }

//     const jsonText = raw.slice(jsonStart, jsonEnd + 1);
//     const data = JSON.parse(jsonText);

//     return NextResponse.json(data);
//   } catch (error) {
//     console.error("API ERROR:", error);
//     return NextResponse.json(
//       { error: "Failed to generate recipes" },
//       { status: 500 }
//     );
//   }
// }









import { NextResponse } from "next/server";
import recipesData from "../../../data/recipes.json";

interface Recipe {
  name: string;
  ingredients: string[];
  instructions: string[];
  diet: string;
  difficulty: string;
  time: number;
  nutrition: {
    calories: number;
    protein: string;
  };
}

export async function POST(req: Request) {
  try {
    const { ingredients, diet, difficulty, maxTime } = await req.json();

    // Normalize input
    const userIngredients = (ingredients || []).map((i: string) => i.toLowerCase());

    // Filter recipes
    const filtered: Recipe[] = (recipesData as Recipe[]).filter((recipe) => {
      const hasAllIngredients = userIngredients.every((ing: string) =>
        recipe.ingredients.map((i) => i.toLowerCase()).includes(ing)
      );

      const matchesDiet = diet ? recipe.diet === diet : true;
      const matchesDifficulty = difficulty ? recipe.difficulty === difficulty : true;
      const matchesTime = maxTime ? recipe.time <= Number(maxTime) : true;

      return hasAllIngredients && matchesDiet && matchesDifficulty && matchesTime;
    });

    return NextResponse.json({ recipes: filtered });
  } catch (error) {
    console.error("Error in /api/recipes:", error);
    return NextResponse.json(
      { error: "Failed to fetch recipes" },
      { status: 500 }
    );
  }
}
