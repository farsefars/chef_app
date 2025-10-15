import React from 'react';
import type { Recipe } from '../types';
import { TrashIcon } from './icons/TrashIcon';
import { StarRating } from './StarRating';

interface RecipeCardProps {
  recipe: Recipe;
  onSelect: () => void;
  onDelete: () => void;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, onSelect, onDelete }) => {

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete();
  };

  return (
    <div 
      className="bg-white rounded-xl shadow-lg overflow-hidden flex flex-col h-full group transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 cursor-pointer"
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyPress={(e) => e.key === 'Enter' && onSelect()}
    >
      <div className="p-6 flex-grow">
        <div className="flex justify-between items-start">
            <h3 className="text-xl font-bold text-teal-700 group-hover:text-teal-600 transition-colors pr-2">{recipe.recipeName}</h3>
            {recipe.rating !== undefined && <StarRating rating={recipe.rating} isReadOnly={true} />}
        </div>
        <p className="text-slate-600 mt-2 text-sm line-clamp-3">{recipe.description}</p>
      </div>
      <div className="p-4 bg-slate-50 flex justify-end items-center gap-2 border-t">
        <button
            onClick={handleDelete}
            className="p-2 text-slate-400 hover:bg-red-100 hover:text-red-600 rounded-full transition-colors"
            aria-label={`Delete ${recipe.recipeName}`}
        >
          <TrashIcon className="w-5 h-5" />
        </button>
        <button 
          onClick={onSelect}
          className="px-4 py-2 bg-teal-600 text-white font-bold text-sm rounded-lg hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition-all duration-200"
        >
          View Recipe
        </button>
      </div>
    </div>
  );
};
