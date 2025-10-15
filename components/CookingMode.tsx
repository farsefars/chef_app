import React, { useState, useEffect, useMemo } from 'react';
import type { Recipe } from '../types';
import { useWakeLock } from '../hooks/useWakeLock';
import { Timer } from './Timer';
import { HourglassIcon } from './icons/HourglassIcon';
import { getIngredientsByName, scaleIngredient, scaleInstruction, getFriendlyIngredientDisplayName } from '../utils/recipeUtils';


interface CookingModeProps {
  recipe: Recipe;
  onExit: () => void;
}

export const CookingMode: React.FC<CookingModeProps> = ({ recipe, onExit }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const { requestWakeLock, releaseWakeLock } = useWakeLock();

  const sortedSteps = recipe.steps.sort((a, b) => a.stepNumber - b.stepNumber);
  const currentStep = sortedSteps[currentStepIndex];

  const scaledIngredients = useMemo(() => 
    recipe.ingredients.map(ing => scaleIngredient(ing, recipe.servings || recipe.baseServings, recipe.baseServings)),
    [recipe.ingredients, recipe.servings, recipe.baseServings]
  );

  const scaledInstructionText = useMemo(() =>
    scaleInstruction(
      currentStep.instruction,
      recipe.ingredients,
      scaledIngredients,
      recipe.baseServings,
      recipe.servings || recipe.baseServings
    ),
    [currentStep.instruction, recipe.ingredients, scaledIngredients, recipe.baseServings, recipe.servings]
  );
  
  const stepIngredients = useMemo(() => 
    getIngredientsByName(currentStep.ingredientsInStep, scaledIngredients),
    [currentStep.ingredientsInStep, scaledIngredients]
  );
  
  const prepIngredients = useMemo(() => 
    getIngredientsByName(currentStep.ingredientsInPrep, scaledIngredients),
    [currentStep.ingredientsInPrep, scaledIngredients]
  );

  const handleNext = () => {
    setCurrentStepIndex(prev => Math.min(prev + 1, sortedSteps.length - 1));
  };

  const handlePrev = () => {
    setCurrentStepIndex(prev => Math.max(prev - 1, 0));
  };
  
  useEffect(() => {
    requestWakeLock();
    return () => {
      releaseWakeLock();
    };
  }, [requestWakeLock, releaseWakeLock]);
  
  return (
    <div className="fixed inset-0 bg-slate-100 flex flex-col z-50">
      <header className="flex-shrink-0 bg-white shadow-md p-4 flex justify-between items-center z-10">
        <div className="text-left">
            <h1 className="text-xl font-bold text-teal-700">{recipe.recipeName}</h1>
            <p className="text-sm text-slate-500">Step {currentStep.stepNumber} of {sortedSteps.length}</p>
        </div>
        <button onClick={onExit} className="px-4 py-2 bg-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-300">Exit</button>
      </header>

      <main className="flex-grow overflow-y-auto p-4 sm:p-8">
        <div className="flex flex-col items-center text-center gap-6">
            <p className="text-3xl sm:text-5xl font-serif text-slate-800 leading-tight max-w-4xl">
              {scaledInstructionText}
            </p>
            
            {stepIngredients.length > 0 && (
                <div className="bg-white shadow-md p-4 rounded-lg max-w-2xl w-full text-left">
                    <h5 className="font-bold text-slate-700 text-xl">You will need:</h5>
                    <ul className="list-disc list-inside text-slate-600 mt-2 text-lg space-y-1">
                        {stepIngredients.map(ing => (
                            <li key={ing.name}><span className="font-semibold">{getFriendlyIngredientDisplayName(ing)}</span> ({ing.amount})</li>
                        ))}
                    </ul>
                </div>
            )}

            {currentStep.parallelPrep && currentStep.parallelPrep !== "Focus on the current step." && (
              <div className="bg-sky-100 text-sky-800 p-4 rounded-lg max-w-2xl w-full text-left">
                  <div className="flex items-center gap-3 mb-2">
                      <HourglassIcon className="w-6 h-6 text-sky-500" />
                      <h5 className="font-semibold text-sky-700 text-lg">While you wait...</h5>
                  </div>
                  <p className="text-lg">{currentStep.parallelPrep}</p>
                  {prepIngredients.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-sky-200">
                      <h6 className="font-semibold text-sky-700">Ingredients to prep:</h6>
                      <ul className="list-disc list-inside text-sky-800 mt-1 space-y-1">
                        {prepIngredients.map(ing => (
                          <li key={ing.name}><span className="font-semibold text-sky-900">{getFriendlyIngredientDisplayName(ing)}</span> ({ing.amount})</li>
                        ))}
                      </ul>
                    </div>
                  )}
              </div>
            )}

            {currentStep.timers.length > 0 && (
              <div className="mt-4 space-y-4 w-full max-w-md">
                {currentStep.timers.map((duration, i) => <Timer key={i} durationInMinutes={duration} isLarge={true} />)}
              </div>
            )}
        </div>
      </main>

      <footer className="flex-shrink-0 bg-white shadow-[0_-2px_5px_rgba(0,0,0,0.05)] p-4">
          <div className="flex justify-between items-center max-w-lg mx-auto gap-4">
            <button onClick={handlePrev} disabled={currentStepIndex === 0} className="w-1/3 px-6 py-3 bg-slate-600 text-white font-bold rounded-lg disabled:bg-slate-300">Previous</button>
            <div className="w-1/3 text-center text-lg font-bold text-slate-700">
                {currentStepIndex + 1} / {sortedSteps.length}
            </div>
            <button onClick={handleNext} disabled={currentStepIndex === sortedSteps.length - 1} className="w-1/3 px-6 py-3 bg-teal-600 text-white font-bold rounded-lg disabled:bg-slate-300">Next</button>
          </div>
      </footer>
    </div>
  );
};
