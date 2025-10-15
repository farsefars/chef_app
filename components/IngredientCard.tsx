import React, { useState } from 'react';
import type { Ingredient } from '../types';
import { ClipboardListIcon } from './icons/ClipboardListIcon';
import { getFriendlyIngredientDisplayName } from '../utils/recipeUtils';

interface IngredientCardProps {
  ingredients: Ingredient[];
}

export const IngredientCard: React.FC<IngredientCardProps> = ({ ingredients }) => {
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  const handleCheck = (ingredientName: string) => {
    setCheckedItems(prev => ({
      ...prev,
      [ingredientName]: !prev[ingredientName]
    }));
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg">
      <div className="flex items-center gap-3 mb-4">
        <ClipboardListIcon className="w-8 h-8 text-amber-500" />
        <h3 className="text-2xl font-bold text-slate-700">Ingredients</h3>
      </div>
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3">
        {ingredients.map((ingredient, index) => (
          <li key={`${ingredient.name}-${index}`} className="flex items-start gap-2">
            <input
              type="checkbox"
              id={`ing-${index}`}
              checked={!!checkedItems[`${ingredient.name}-${index}`]}
              onChange={() => handleCheck(`${ingredient.name}-${index}`)}
              className="mt-1.5 h-4 w-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500 cursor-pointer"
            />
            <label 
              htmlFor={`ing-${index}`} 
              className={`cursor-pointer transition-colors ${checkedItems[`${ingredient.name}-${index}`] ? 'text-slate-400 line-through' : 'text-slate-800'}`}
            >
              <span className="font-semibold">{getFriendlyIngredientDisplayName(ingredient)}</span>
              <span className="text-slate-500 ml-1">({ingredient.amount})</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
};
