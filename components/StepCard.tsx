import React, { useState, useMemo } from 'react';
import type { Step, Ingredient } from '../types';
import { HourglassIcon } from './icons/HourglassIcon';
import { Timer } from './Timer';
import { getIngredientsByName, scaleInstruction, getFriendlyIngredientDisplayName } from '../utils/recipeUtils';

interface StepCardProps {
  step: Step;
  originalIngredients: Ingredient[];
  scaledIngredients: Ingredient[];
  baseServings: number;
  newServings: number;
}

export const StepCard: React.FC<StepCardProps> = ({ step, originalIngredients, scaledIngredients, baseServings, newServings }) => {
  const [activeTimers, setActiveTimers] = useState<number[]>([]);

  const scaledInstructionText = useMemo(() => 
    scaleInstruction(step.instruction, originalIngredients, scaledIngredients, baseServings, newServings),
    [step.instruction, originalIngredients, scaledIngredients, baseServings, newServings]
  );

  const stepIngredients = useMemo(() => 
    getIngredientsByName(step.ingredientsInStep, scaledIngredients),
    [step.ingredientsInStep, scaledIngredients]
  );
  
  const prepIngredients = useMemo(() => 
    getIngredientsByName(step.ingredientsInPrep, scaledIngredients),
    [step.ingredientsInPrep, scaledIngredients]
  );

  const handleTimerClick = (durationInMinutes: number) => {
    setActiveTimers(prev => [...prev, durationInMinutes]);
  };
  
  const renderInstruction = (instruction: string, timers: number[]): React.ReactNode => {
    if (!timers || timers.length === 0) return instruction;
    
    let instructionParts: (string | React.ReactElement)[] = [instruction];

    timers.forEach((time) => {
      const regex = new RegExp(`(\\b${time}\\s*(minutes?|mins?)\\b)`, 'gi');
      let newParts: (string | React.ReactElement)[] = [];
      
      instructionParts.forEach((part, index) => {
        if (typeof part === 'string') {
          const subParts = part.split(regex);
          newParts = newParts.concat(
            subParts.map((subPart, subIndex) => {
              if (regex.test(subPart)) {
                return (
                  <button
                    key={`${index}-${subIndex}`}
                    onClick={() => handleTimerClick(time)}
                    className="bg-sky-100 text-sky-800 font-bold px-2 py-1 rounded-md hover:bg-sky-200 transition-colors mx-1"
                  >
                    {subPart}
                  </button>
                );
              }
              return subPart;
            })
          );
        } else {
          newParts.push(part);
        }
      });
      instructionParts = newParts;
    });

    return instructionParts;
  };

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      <div className="p-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="flex-shrink-0 bg-teal-600 text-white w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl">
            {step.stepNumber}
          </div>
          <h4 className="text-xl font-bold text-slate-800">Step {step.stepNumber}</h4>
        </div>
        <p className="text-slate-700 leading-relaxed">
          {renderInstruction(scaledInstructionText, step.timers)}
        </p>

        {stepIngredients.length > 0 && (
          <div className="mt-4 pt-4 border-t border-slate-200">
            <h5 className="font-semibold text-slate-600">You will need:</h5>
            <ul className="list-disc list-inside text-slate-600 mt-1 space-y-1">
              {stepIngredients.map(ing => (
                <li key={ing.name}><span className="font-semibold text-slate-800">{getFriendlyIngredientDisplayName(ing)}</span> ({ing.amount})</li>
              ))}
            </ul>
          </div>
        )}

        {activeTimers.length > 0 && (
          <div className="mt-4 space-y-2">
            {activeTimers.map((duration, index) => (
              <Timer 
                key={index} 
                durationInMinutes={duration} 
                onComplete={() => setActiveTimers(prev => prev.filter((_, i) => i !== index))}
              />
            ))}
          </div>
        )}
      </div>
      {step.parallelPrep && step.parallelPrep !== "Focus on the current step." && (
        <div className="bg-sky-50 border-t border-sky-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <HourglassIcon className="w-6 h-6 text-sky-500" />
            <h5 className="font-semibold text-sky-700">While you wait...</h5>
          </div>
          <p className="text-sky-800">{step.parallelPrep}</p>

          {prepIngredients.length > 0 && (
            <div className="mt-3">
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
    </div>
  );
};
