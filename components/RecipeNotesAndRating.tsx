import React, { useState } from 'react';
import type { Recipe } from '../types';
import { StarRating } from './StarRating';
import { SaveIcon } from './icons/SaveIcon';

interface RecipeNotesAndRatingProps {
  recipe: Recipe;
  onSave: (recipe: Recipe) => void;
}

export const RecipeNotesAndRating: React.FC<RecipeNotesAndRatingProps> = ({ recipe, onSave }) => {
  const [notes, setNotes] = useState(recipe.notes || '');
  const [rating, setRating] = useState(recipe.rating || 0);
  const [isDirty, setIsDirty] = useState(false);

  const handleSave = () => {
    onSave({ ...recipe, notes, rating });
    setIsDirty(false);
  };
  
  const handleRatingChange = (newRating: number) => {
    setRating(newRating);
    setIsDirty(true);
  };
  
  const handleNotesChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setNotes(e.target.value);
    setIsDirty(true);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg">
      <h3 className="text-2xl font-bold text-slate-700 mb-4">My Notes & Rating</h3>
      <div className="space-y-4">
        <div>
          <label className="font-semibold text-slate-600">Rating</label>
          <div className="mt-1">
            <StarRating rating={rating} onRatingChange={handleRatingChange} />
          </div>
        </div>
        <div>
          <label htmlFor="notes" className="font-semibold text-slate-600">Notes</label>
          <textarea
            id="notes"
            value={notes}
            onChange={handleNotesChange}
            placeholder="e.g., 'Used less sugar', 'Great for parties!'"
            className="w-full mt-1 p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-shadow duration-200"
            rows={4}
          />
        </div>
        {isDirty && (
          <div className="flex justify-end">
            <button
              onClick={handleSave}
              className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white font-bold rounded-lg hover:bg-teal-700 transition-colors"
              aria-label="Save Notes and Rating"
            >
              <SaveIcon className="w-5 h-5" />
              <span>Save Changes</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
