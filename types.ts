export interface Ingredient {
  name: string;
  amount: string;
  originalAmount?: string;
}

export interface Step {
  stepNumber: number;
  instruction: string;
  ingredientsInStep: string[]; // for the main instruction
  parallelPrep: string;
  ingredientsInPrep: string[]; // for the parallel prep task
  timers: number[]; // e.g., [10, 5] for 10 minutes and 5 minutes
}

export interface Recipe {
  id?: string;
  recipeName: string;
  description: string;
  ingredients: Ingredient[];
  steps: Step[];
  baseServings: number;
  servings?: number;
  rating?: number; // 0-5 stars
  notes?: string;
}
