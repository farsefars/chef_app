import React from 'react';

interface StarRatingProps {
  rating: number;
  onRatingChange?: (rating: number) => void;
  isReadOnly?: boolean;
}

export const StarRating: React.FC<StarRatingProps> = ({ rating, onRatingChange, isReadOnly = false }) => {
  return (
    <div className="flex items-center">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          onClick={() => !isReadOnly && onRatingChange && onRatingChange(star)}
          disabled={isReadOnly}
          className={`text-2xl ${isReadOnly ? 'cursor-default' : 'cursor-pointer'} ${star <= rating ? 'text-amber-400' : 'text-slate-300'} transition-colors`}
          aria-label={`Rate ${star} stars`}
        >
          ★
        </button>
      ))}
    </div>
  );
};
