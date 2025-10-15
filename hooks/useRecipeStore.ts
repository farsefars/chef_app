import { useState, useEffect, useCallback } from 'react';
import type { Recipe } from '../types';

const STORAGE_KEY = 'gemini-recipes';

export function useRecipeStore() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);

  useEffect(() => {
    try {
      const storedRecipes = localStorage.getItem(STORAGE_KEY);
      if (storedRecipes) {
        setRecipes(JSON.parse(storedRecipes));
      }
    } catch (error) {
      console.error("Failed to load recipes from local storage", error);
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const saveRecipesToStorage = useCallback((updatedRecipes: Recipe[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedRecipes));
      setRecipes(updatedRecipes);
    } catch (error) {
      console.error("Failed to save recipes to local storage", error);
    }
  }, []);

  const addRecipe = useCallback((recipe: Omit<Recipe, 'id'>): Recipe => {
    const newRecipe = { ...recipe, id: new Date().toISOString() };
    const updatedRecipes = [...recipes, newRecipe];
    saveRecipesToStorage(updatedRecipes);
    return newRecipe;
  }, [recipes, saveRecipesToStorage]);

  const updateRecipe = useCallback((updatedRecipe: Recipe) => {
    if (!updatedRecipe.id) return;
    const updatedRecipes = recipes.map(r => r.id === updatedRecipe.id ? updatedRecipe : r);
    saveRecipesToStorage(updatedRecipes);
  }, [recipes, saveRecipesToStorage]);

  const deleteRecipe = useCallback((recipeId: string) => {
    const updatedRecipes = recipes.filter(r => r.id !== recipeId);
    saveRecipesToStorage(updatedRecipes);
  }, [recipes, saveRecipesToStorage]);

  return { recipes, addRecipe, updateRecipe, deleteRecipe };
}
