import React, { useState, useMemo } from 'react';
import type { Recipe } from '../types';
import { RecipeCard } from './RecipeCard';
import { SearchIcon } from './icons/SearchIcon';
import { BookOpenIcon } from './icons/BookOpenIcon';
import { PlusIcon } from './icons/PlusIcon';
import { Spinner } from './Spinner';

interface RecipeLibraryProps {
  recipes: Recipe[];
  onSelectRecipe: (recipe: Recipe) => void;
  onDeleteRecipe: (id: string) => void;
  onNewRecipeClick: () => void;
  isLoading: boolean;
  error: string | null;
}

export const RecipeLibrary: React.FC<RecipeLibraryProps> = ({ recipes, onSelectRecipe, onDeleteRecipe, onNewRecipeClick, isLoading, error }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredRecipes = useMemo(() => {
    if (!searchTerm.trim()) {
      return recipes.sort((a,b) => (b.rating || 0) - (a.rating || 0));
    }
    return recipes.filter(recipe =>
      recipe.recipeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      recipe.description.toLowerCase().includes(searchTerm.toLowerCase())
    ).sort((a,b) => (b.rating || 0) - (a.rating || 0));
  }, [recipes, searchTerm]);

  if (isLoading) {
    return (
      <div className="text-center p-12 bg-white rounded-xl shadow-lg">
        <Spinner className="w-12 h-12 text-teal-600 mx-auto mb-4" />
        <p className="text-slate-600">Loading your recipe library...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-12 bg-red-100 border-l-4 border-red-500 text-red-700 rounded-lg shadow-lg">
        <h3 className="font-bold text-xl">Failed to load recipes</h3>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-lg">
        <h2 className="text-3xl font-bold text-slate-700 mb-4">My Recipe Library</h2>
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search recipes..."
            className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-shadow duration-200"
          />
        </div>
      </div>

      {filteredRecipes.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredRecipes.map(recipe => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              onSelect={() => onSelectRecipe(recipe)}
              onDelete={() => onDeleteRecipe(recipe.id!)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center p-12 bg-white rounded-xl shadow-lg">
          <BookOpenIcon className="mx-auto w-16 h-16 text-slate-300 mb-4" />
          <h3 className="text-2xl font-bold text-slate-600">
            {recipes.length > 0 ? "No recipes found" : "Your library is empty"}
          </h3>
          <p className="text-slate-500 mt-2">
            {recipes.length > 0
              ? "Try a different search term."
              : "Click the '+' to add your first recipe!"}
          </p>
        </div>
      )}
      
      <button 
        onClick={onNewRecipeClick}
        className="sm:hidden fixed bottom-20 right-4 w-14 h-14 bg-teal-600 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-teal-700 transition-transform duration-200 active:scale-90 z-20"
        aria-label="Add New Recipe"
      >
        <PlusIcon className="w-8 h-8"/>
      </button>

    </div>
  );
};
