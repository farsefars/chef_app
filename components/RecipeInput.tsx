
import React from 'react';
import { Spinner } from './Spinner';

interface RecipeInputProps {
  markdown: string;
  setMarkdown: (markdown: string) => void;
  onGenerate: () => void;
  isLoading: boolean;
}

export const RecipeInput: React.FC<RecipeInputProps> = ({ markdown, setMarkdown, onGenerate, isLoading }) => {
  const sampleMarkdown = `# Classic Tomato Bruschetta

A simple yet delicious appetizer that's perfect for any occasion.

## Ingredients
- 4 ripe tomatoes, diced
- 1/2 red onion, finely chopped
- 2 cloves garlic, minced
- 1/4 cup fresh basil, chopped
- 1 tablespoon balsamic vinegar
- 2 tablespoons olive oil
- Salt and pepper to taste
- 1 baguette, sliced 1/2 inch thick

## Instructions
1. In a medium bowl, combine the diced tomatoes, red onion, minced garlic, and chopped basil.
2. Drizzle with balsamic vinegar and olive oil. Season with salt and pepper to taste. Mix gently to combine. Let it sit for at least 10 minutes for the flavors to meld.
3. While the tomato mixture is marinating, preheat your oven to 375°F (190°C). Arrange the baguette slices on a baking sheet.
4. Toast the baguette slices for 5-7 minutes, or until they are golden brown and crispy.
5. Once toasted, rub one side of each baguette slice with a whole garlic clove for extra flavor (optional).
6. Top each toasted baguette slice with a spoonful of the tomato mixture. Serve immediately.
`;

  const handleUseSample = () => {
    setMarkdown(sampleMarkdown);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg h-full flex flex-col">
      <h2 className="text-2xl font-bold text-slate-700 mb-4">Add Your Recipe</h2>
      <p className="text-slate-500 mb-4">Paste your recipe in markdown format below. The more detailed, the better!</p>
      
      <textarea
        value={markdown}
        onChange={(e) => setMarkdown(e.target.value)}
        placeholder="e.g., # My Awesome Recipe..."
        className="w-full flex-grow p-4 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-shadow duration-200 resize-none min-h-[300px]"
        disabled={isLoading}
      />
       <div className="mt-4 flex flex-col sm:flex-row gap-2">
         <button
            onClick={onGenerate}
            disabled={isLoading || !markdown.trim()}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-teal-600 text-white font-bold rounded-lg hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition-all duration-200 disabled:bg-slate-400 disabled:cursor-not-allowed"
          >
            {isLoading ? <><Spinner /> Parsing...</> : '✨ Generate Smart Recipe'}
          </button>
          <button
            onClick={handleUseSample}
            disabled={isLoading}
            className="w-full sm:w-auto px-4 py-3 bg-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-300 transition-colors duration-200 disabled:opacity-50"
          >
            Use Sample
          </button>
       </div>
    </div>
  );
};
