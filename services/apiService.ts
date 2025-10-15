import type { Recipe } from '../types';

const STORAGE_KEY = 'gemini-recipes-db-mock';

// This file mocks a backend API that would be powered by Azure Cosmos DB.
// It uses localStorage to simulate a persistent database and adds artificial
// delays to simulate network latency.

async function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Fetches all recipes from the mock database.
 */
export async function getRecipes(): Promise<Recipe[]> {
  await delay(500); // Simulate network latency
  const storedRecipes = localStorage.getItem(STORAGE_KEY);
  return storedRecipes ? JSON.parse(storedRecipes) : [];
}

/**
 * Adds a new recipe to the mock database.
 */
export async function addRecipe(recipe: Omit<Recipe, 'id'>): Promise<Recipe> {
  await delay(500);
  const recipes = await getRecipes();
  const newRecipe = { ...recipe, id: new Date().toISOString() };
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...recipes, newRecipe]));
  return newRecipe;
}

/**
 * Updates an existing recipe in the mock database.
 */
export async function updateRecipe(recipe: Recipe): Promise<Recipe> {
  if (!recipe.id) {
    throw new Error('Recipe must have an id to be updated');
  }
  await delay(500);
  const recipes = await getRecipes();
  const updatedRecipes = recipes.map(r => r.id === recipe.id ? recipe : r);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedRecipes));
  return recipe;
}

/**
 * Deletes a recipe from the mock database.
 */
export async function deleteRecipe(recipeId: string): Promise<void> {
  await delay(500);
  let recipes = await getRecipes();
  recipes = recipes.filter(r => r.id !== recipeId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
}
