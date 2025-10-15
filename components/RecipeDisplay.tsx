import React, { useEffect, useState } from 'react';
import type { Recipe } from '../types';
import { IngredientCard } from './IngredientCard';
import { StepCard } from './StepCard';
import { Spinner } from './Spinner';
import { useWakeLock } from '../hooks/useWakeLock';
import { SaveIcon } from './icons/SaveIcon';
import { TrashIcon } from './icons/TrashIcon';
import { PlayIcon } from './icons/PlayIcon';
import { RecipeNotesAndRating } from './RecipeNotesAndRating';
import { scaleIngredient } from '../utils/recipeUtils';

interface RecipeDisplayProps {
  recipe: Recipe | null;
  onRecipeChange: (recipe: Recipe) => void;
  isLoading: boolean;
  error: string | null;
  onSave: (recipe: Recipe) => void;
  onDelete: (id: string) => void;
  onStartCooking: () => void;
}

const WelcomeMessage: React.FC = () => (
  <div className="text-center p-8 bg-white rounded-xl shadow-lg h-full flex flex-col justify-center">
    <ChefHatIcon className="w-16 h-16 mx-auto text-slate-300 mb-4" />
    <h2 className="text-2xl font-bold text-teal-600 mb-2">Ready to Cook?</h2>
    <p className="text-slate-600">
      Paste a recipe on the left to get started, or select one from your library.
    </p>
  </div>
);

export const RecipeDisplay: React.FC<RecipeDisplayProps> = ({ recipe, onRecipeChange, isLoading, error, onSave, onDelete, onStartCooking }) => {
  const { requestWakeLock, releaseWakeLock } = useWakeLock();

  useEffect(() => {
    if (recipe) {
      requestWakeLock();
    }
    return () => {
      releaseWakeLock();
    };
  }, [recipe, requestWakeLock, releaseWakeLock]);

  const handleServingsChange = (newServings: number) => {
    if (recipe && newServings > 0) {
      onRecipeChange({ ...recipe, servings: newServings });
    }
  };
  
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-white rounded-xl shadow-lg min-h-[400px]">
        <Spinner className="w-12 h-12 text-teal-600" />
        <p className="mt-4 text-slate-600 text-lg">Parsing your recipe...</p>
        <p className="text-sm text-slate-400">Gemini is thinking about the best way to cook this!</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 bg-red-100 border-l-4 border-red-500 text-red-700 rounded-lg shadow-lg">
        <h3 className="font-bold text-xl">Oops! Something went wrong.</h3>
        <p>{error}</p>
      </div>
    );
  }

  if (!recipe) {
    return <WelcomeMessage />;
  }

  const isSaved = !!recipe.id;
  const scaledIngredients = recipe.ingredients.map(ing => scaleIngredient(ing, recipe.servings || recipe.baseServings, recipe.baseServings));

  return (
    <div className="space-y-8">
      {!isSaved && (
        <div className="p-4 bg-teal-100 border-l-4 border-teal-500 text-teal-800 rounded-lg flex items-center justify-between gap-4 shadow-sm">
          <div>
            <p className="font-bold">Recipe Generated!</p>
            <p className="text-sm">Save it to your library to access it later.</p>
          </div>
          <button
            onClick={() => onSave(recipe)}
            className="flex-shrink-0 flex items-center gap-2 px-4 py-2 bg-teal-600 text-white font-bold rounded-lg hover:bg-teal-700 transition-colors"
            aria-label="Save Recipe to Library"
          >
            <SaveIcon className="w-5 h-5" />
            <span>Save</span>
          </button>
        </div>
      )}

      <div className="p-6 bg-white rounded-xl shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h2 className="text-4xl font-bold text-teal-700">{recipe.recipeName}</h2>
            <p className="mt-2 text-slate-600">{recipe.description}</p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
             {isSaved ? (
                <button 
                  onClick={() => onDelete(recipe.id!)}
                  className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 font-semibold rounded-lg hover:bg-red-200 transition-colors"
                  aria-label="Delete Recipe"
                >
                  <TrashIcon className="w-5 h-5" />
                  <span className="hidden sm:inline">Delete</span>
                </button>
             ) : (
                <button 
                  onClick={() => onSave(recipe)}
                  className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white font-bold rounded-lg hover:bg-teal-700 transition-colors"
                  aria-label="Save Recipe"
                >
                  <SaveIcon className="w-5 h-5" />
                  <span className="hidden sm:inline">Save</span>
                </button>
             )}
          </div>
        </div>
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t pt-4">
          <div className="flex items-center gap-4">
            <span className="font-bold text-slate-700">Servings:</span>
            <div className="flex items-center gap-2">
              <button onClick={() => handleServingsChange((recipe.servings || recipe.baseServings) - 1)} className="w-8 h-8 rounded-full bg-slate-200 hover:bg-slate-300 transition-colors">-</button>
              <span className="text-lg font-bold w-8 text-center">{recipe.servings || recipe.baseServings}</span>
              <button onClick={() => handleServingsChange((recipe.servings || recipe.baseServings) + 1)} className="w-8 h-8 rounded-full bg-slate-200 hover:bg-slate-300 transition-colors">+</button>
            </div>
          </div>
          <button onClick={onStartCooking} className="flex items-center justify-center gap-2 px-6 py-3 bg-amber-500 text-white font-bold rounded-lg hover:bg-amber-600 transition-colors">
            <PlayIcon className="w-6 h-6" />
            <span>Start Cooking</span>
          </button>
        </div>
      </div>
      <IngredientCard ingredients={scaledIngredients} />
      <div className="space-y-6">
        <h3 className="text-2xl font-bold text-slate-700">Instructions</h3>
        {recipe.steps.sort((a, b) => a.stepNumber - b.stepNumber).map(step => (
          <StepCard 
            key={step.stepNumber} 
            step={step}
            originalIngredients={recipe.ingredients}
            scaledIngredients={scaledIngredients}
            baseServings={recipe.baseServings}
            newServings={recipe.servings || recipe.baseServings}
          />
        ))}
      </div>
      {isSaved && (
        <RecipeNotesAndRating recipe={recipe} onSave={onSave} />
      )}
    </div>
  );
};

// Dummy icon to avoid breaking changes if not created yet.
const ChefHatIcon: React.FC<{ className?: string }> = ({ className }) => <div className={className}></div>;