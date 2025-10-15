import { GoogleGenAI, Type } from "@google/genai";
import type { Recipe } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const recipeSchema = {
  type: Type.OBJECT,
  properties: {
    recipeName: {
      type: Type.STRING,
      description: "The title of the recipe."
    },
    description: {
      type: Type.STRING,
      description: "A short, enticing description of the dish."
    },
    baseServings: {
      type: Type.INTEGER,
      description: "The number of servings the recipe is originally designed for."
    },
    ingredients: {
      type: Type.ARRAY,
      description: "A list of all ingredients for the recipe.",
      items: {
        type: Type.OBJECT,
        properties: {
          name: {
            type: Type.STRING,
            description: "The name of the ingredient (e.g., 'tomato', 'garlic')."
          },
          amount: {
            type: Type.STRING,
            description: "The quantity of the ingredient for the base serving size. This MUST be converted to grams (g) for solids or milliliters (ml) for liquids. For example, '250g' or '500ml'."
          },
          originalAmount: {
            type: Type.STRING,
            description: "If the original recipe specified a count (e.g., '4 tomatoes', '2 cloves garlic'), provide that count description here as a string (e.g., '4', '2 cloves'). Omit this field if not applicable."
          },
        },
        required: ["name", "amount"],
      },
    },
    steps: {
      type: Type.ARRAY,
      description: "The step-by-step instructions for preparing the recipe.",
      items: {
        type: Type.OBJECT,
        properties: {
          stepNumber: {
            type: Type.INTEGER,
            description: "The sequential number of the cooking step."
          },
          instruction: {
            type: Type.STRING,
            description: "The main instruction for this step. Include any time durations in the text (e.g., 'simmer for 10 minutes')."
          },
          ingredientsInStep: {
            type: Type.ARRAY,
            description: "An array of the exact names of ingredients used in this specific step's main instruction. The names must match the names in the main ingredients list.",
            items: {
              type: Type.STRING
            }
          },
          parallelPrep: {
            type: Type.STRING,
            description: "Suggestions for tasks (like prepping for future steps) that can be done in parallel during this step. If none, state 'Focus on the current step.'"
          },
          ingredientsInPrep: {
            type: Type.ARRAY,
            description: "An array of the exact names of ingredients to be prepped in the 'parallelPrep' suggestion. Empty if none. The names must match the names in the main ingredients list.",
            items: {
              type: Type.STRING
            }
          },
          timers: {
            type: Type.ARRAY,
            description: "An array of all time durations in minutes mentioned in the instruction. For example, if the instruction is 'Bake for 25 minutes, then rest for 5 minutes', this should be [25, 5].",
            items: {
              type: Type.INTEGER,
            }
          }
        },
        required: ["stepNumber", "instruction", "ingredientsInStep", "parallelPrep", "ingredientsInPrep", "timers"],
      },
    },
  },
  required: ["recipeName", "description", "baseServings", "ingredients", "steps"],
};

export async function parseRecipeFromMarkdown(markdown: string): Promise<Recipe> {
  const model = 'gemini-2.5-flash';

  const systemInstruction = `You are an expert recipe parser. Your primary function is to convert recipes from any format into a structured JSON object, with a strong emphasis on standardizing all measurements to the metric system (grams and milliliters). You must always respond in the requested JSON format.`;

  const prompt = `
Parse the following recipe provided in Markdown format into a clear, actionable JSON object.

Here are the specific requirements:
1.  **Extract Key Information**: Identify the recipe name, a brief description, the base serving size, ingredients, and cooking steps.
2.  **Standardize and Preserve Units**: This is the most critical instruction. You MUST convert all ingredient quantities to grams (g) for solids and milliliters (ml) for liquids and place this in the 'amount' field. For common non-standard items like '1 clove garlic' or '1 onion', provide a reasonable metric estimate (e.g., '5g' for a clove of garlic, '150g' for a medium onion). The 'amount' field must be a string containing a number and the unit (g or ml). CRUCIALLY, if the original recipe specified a count (e.g., '4 tomatoes', '2 cloves garlic'), you MUST also capture this original count description in the 'originalAmount' field as a string (e.g., '4', '2 cloves'). If no count was specified, this field should be omitted.
3.  **Identify Timers**: For each step, extract any mentioned time durations into a 'timers' array, with each value representing minutes.
4.  **Optimize Workflow**: For each cooking step, suggest preparation tasks for subsequent steps that can be done in parallel. If there are no parallel tasks, state "Focus on the current step."
5.  **List Ingredients Per Step**: For each step, create two lists of exact ingredient names: one for ingredients used in the main instruction ('ingredientsInStep'), and one for ingredients mentioned in the parallel prep task ('ingredientsInPrep'). These names must exactly match the names provided in the main ingredients list.
6.  **Format Output**: Your response must be ONLY the JSON object that adheres to the provided schema. Do not include any other text, explanations, or markdown formatting.

Here is the recipe to parse:
---
${markdown}
---
`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: recipeSchema,
      },
    });

    const jsonText = response.text.trim();
    const parsedJson = JSON.parse(jsonText);
    return { ...parsedJson, servings: parsedJson.baseServings };

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to parse the recipe. The format might be unsupported or the API is currently unavailable.");
  }
}
