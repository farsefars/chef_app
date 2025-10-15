import type { Ingredient } from '../types';

const commonFractions: { [key: string]: number } = {
  '⅛': 1 / 8, '¼': 1 / 4, '⅓': 1 / 3, '⅜': 3 / 8, '½': 1 / 2, '⅝': 5 / 8, '⅔': 2 / 3, '¾': 3 / 4, '⅞': 7 / 8
};

/**
 * Converts a decimal value to a common fraction symbol if it's close enough.
 * @param value The decimal part of a number (should be < 1).
 * @param tolerance How close the decimal needs to be to a fraction's value.
 * @returns A fraction symbol string or null.
 */
function decimalToFriendlyFraction(value: number, tolerance = 0.05): string | null {
  if (value < tolerance) return null; // Too small to be a meaningful fraction
  for (const [fraction, decimal] of Object.entries(commonFractions)) {
    if (Math.abs(value - decimal) < tolerance) {
      return fraction;
    }
  }
  return null;
}

/**
 * Generates a user-friendly display string for an ingredient, converting decimals
 * to fractions and hiding non-sensical small amounts.
 * @param ingredient The ingredient to format.
 * @returns A clean string for display, e.g., "1 ½ cups flour" or just "Flour".
 */
export function getFriendlyIngredientDisplayName(ingredient: Ingredient): string {
  if (!ingredient.originalAmount) {
    return ingredient.name;
  }

  // Find the numeric part at the start of the originalAmount string.
  const amountMatch = ingredient.originalAmount.match(/^(\d*\.?\d+)/);
  if (!amountMatch) {
    // No leading number, so it's a descriptive amount like "a pinch".
    return `${ingredient.originalAmount} ${ingredient.name}`;
  }

  const value = parseFloat(amountMatch[0]);
  const textPart = ingredient.originalAmount.substring(amountMatch[0].length).trim();

  const integerPart = Math.floor(value);
  const decimalPart = value - integerPart;

  let displayAmount = '';
  const fraction = decimalToFriendlyFraction(decimalPart);

  if (integerPart > 0) {
    displayAmount += integerPart;
    if (fraction) {
      displayAmount += ` ${fraction}`;
    }
  } else if (fraction) {
    displayAmount = fraction;
  } else {
    // If there's no integer and it's not a friendly fraction,
    // it's likely a confusing amount (e.g., 0.2 onions). Hide it.
    if (value < 1) {
      return ingredient.name;
    }
    // Otherwise, it's a larger decimal amount, show it with one decimal place.
    displayAmount = parseFloat(value.toFixed(1)).toString();
  }

  return `${displayAmount} ${textPart} ${ingredient.name}`.replace(/\s+/g, ' ').trim();
}


export function scaleIngredient(ingredient: Ingredient, newServings: number, baseServings: number): Ingredient {
  if (newServings === baseServings || !newServings) {
    return ingredient;
  }

  const scaleFactor = newServings / baseServings;

  // Scale metric amount (e.g., "250g")
  const amountMatch = ingredient.amount.match(/(\d*\.?\d+)/);
  let newAmountString = ingredient.amount;

  if (amountMatch) {
    const originalAmount = parseFloat(amountMatch[1]);
    const newAmount = originalAmount * scaleFactor;
    // Keep metric units precise with up to 2 decimal places.
    const formattedAmount = parseFloat(newAmount.toFixed(2));
    newAmountString = ingredient.amount.replace(amountMatch[1], String(formattedAmount));
  }

  // Scale originalAmount if it exists (e.g., "1/2", "4", "2 cloves")
  let newOriginalAmount = ingredient.originalAmount;
  if (ingredient.originalAmount) {
    const originalText = ingredient.originalAmount;
    let valueToScale: number | null = null;
    let textToKeep = '';

    // Regex to match a fraction like "1/2" at the start of the string
    const fractionMatch = originalText.match(/^(\d*\.?\d+)\s*\/\s*(\d*\.?\d+)/);
    
    if (fractionMatch) {
        const num = parseFloat(fractionMatch[1]);
        const den = parseFloat(fractionMatch[2]);
        if (den !== 0) {
            valueToScale = num / den;
            textToKeep = originalText.substring(fractionMatch[0].length).trim();
        }
    } else {
        // If not a fraction, match a regular number at the start
        const numberMatch = originalText.match(/^(\d*\.?\d+)/);
        if (numberMatch) {
            valueToScale = parseFloat(numberMatch[0]);
            textToKeep = originalText.substring(numberMatch[0].length).trim();
        }
    }
    
    if (valueToScale !== null) {
        const newCount = valueToScale * scaleFactor;
        // Format to an integer if it's a whole number, otherwise one decimal place.
        const formattedCount = (newCount % 1 === 0) ? newCount.toFixed(0) : parseFloat(newCount.toFixed(1)).toString();
        newOriginalAmount = `${formattedCount} ${textToKeep}`.trim();
    }
  }

  return {
    ...ingredient,
    amount: newAmountString,
    originalAmount: newOriginalAmount,
  };
}

export function scaleInstruction(
  instruction: string,
  originalIngredients: Ingredient[],
  scaledIngredients: Ingredient[],
  baseServings: number,
  newServings: number
): string {
  if (baseServings === newServings || !newServings) {
    return instruction;
  }

  let scaledInstruction = instruction;

  originalIngredients.forEach((origIng, index) => {
    const scaledIng = scaledIngredients[index];

    // Find the numeric part and the unit part of the original amount string.
    const origMatch = origIng.amount.match(/(\d*\.?\d+)\s*(.*)/);

    if (origMatch && origIng.amount !== scaledIng.amount) {
      const origAmountValue = origMatch[1];
      // Escape any special regex characters in the unit string (e.g., '.')
      const origUnit = origMatch[2].trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

      // Create a regex to find the amount and unit in the instruction.
      // \b ensures we match whole words. This is important to not replace '1' in '10'.
      // It handles optional whitespace between the number and unit.
      const searchRegex = new RegExp(`\\b${origAmountValue}\\s*${origUnit}\\b`, 'g');

      // The replacement is the full new amount string from the scaled ingredient.
      const newAmountString = scaledIng.amount;

      scaledInstruction = scaledInstruction.replace(searchRegex, newAmountString);
    }
  });

  return scaledInstruction;
}

export function getIngredientsByName(
  names: string[],
  allIngredients: Ingredient[]
): Ingredient[] {
  if (!names || names.length === 0) return [];

  const ingredientMap = new Map(allIngredients.map(ing => [ing.name.toLowerCase(), ing]));

  return names
    .map(name => ingredientMap.get(name.toLowerCase()))
    .filter((ing): ing is Ingredient => !!ing);
}
