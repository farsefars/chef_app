
import React, { useState, useCallback } from 'react';
import { RecipeInput } from './components/RecipeInput';
import { RecipeDisplay } from './components/RecipeDisplay';
import { RecipeLibrary } from './components/RecipeLibrary';
import { CookingMode } from './components/CookingMode';
import { ChefHatIcon } from './components/icons/ChefHatIcon';
import { BookOpenIcon } from './components/icons/BookOpenIcon';
import { PlusIcon } from './components/icons/PlusIcon';
import { parseRecipeFromMarkdown } from './services/geminiService';
import { useRecipeStore } from './hooks/useRecipeStore';
import type { Recipe } from './types';

type View = 'library' | 'creator';

const App: React.FC = () => {
  const { recipes, addRecipe, updateRecipe, deleteRecipe } = useRecipeStore();
  const [view, setView] = useState<View>('library');
  const [activeRecipe, setActiveRecipe] = useState<Recipe | null>(null);
  const [recipeMarkdown, setRecipeMarkdown] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isCooking, setIsCooking] = useState<boolean>(false);

  const handleParseRecipe = useCallback(async () => {
    if (!recipeMarkdown.trim()) {
      setError("Please paste a recipe first.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setActiveRecipe(null);

    try {
      const result = await parseRecipeFromMarkdown(recipeMarkdown);
      setActiveRecipe(result);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "An unknown error occurred.");
    } finally {
      setIsLoading(false);
    }
  }, [recipeMarkdown]);

  const handleSaveOrUpdateRecipe = (recipeToSave: Recipe) => {
    if (recipeToSave.id) {
      updateRecipe(recipeToSave);
      setActiveRecipe(recipeToSave);
    } else {
      const savedRecipe = addRecipe(recipeToSave);
      setActiveRecipe(savedRecipe);
    }
  };

  const handleDeleteRecipe = (recipeId: string) => {
    deleteRecipe(recipeId);
    if (activeRecipe?.id === recipeId) {
      setActiveRecipe(null);
      setRecipeMarkdown('');
    }
    setView('library');
  };

  const handleSelectRecipe = (recipe: Recipe) => {
    setActiveRecipe(recipe);
    setRecipeMarkdown('');
    setError(null);
    setView('creator');
  };

  const handleShowCreator = () => {
    setActiveRecipe(null);
    setRecipeMarkdown('');
    setError(null);
    setView('creator');
  };
  
  const handleStartCooking = () => {
    if (activeRecipe) {
      setIsCooking(true);
    }
  };

  if (isCooking && activeRecipe) {
    return <CookingMode recipe={activeRecipe} onExit={() => setIsCooking(false)} />;
  }

  const DesktopNav: React.FC = () => (
    <nav className="hidden sm:flex items-center gap-2 bg-teal-800 p-1 rounded-lg">
      <button
        onClick={() => setView('library')}
        className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors duration-200 ${view === 'library' ? 'bg-white text-teal-700 shadow-inner' : 'bg-transparent text-teal-100 hover:bg-teal-700'}`}
      >
        <BookOpenIcon className="w-5 h-5" />
        <span>Library</span>
      </button>
      <button
        onClick={handleShowCreator}
        className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors duration-200 ${view === 'creator' ? 'bg-white text-teal-700 shadow-inner' : 'bg-transparent text-teal-100 hover:bg-teal-700'}`}
      >
        <PlusIcon className="w-5 h-5" />
        <span>New Recipe</span>
      </button>
    </nav>
  );

  const MobileNav: React.FC = () => (
    <nav className="sm:hidden fixed bottom-0 left-0 right-0 bg-white shadow-[0_-2px_10px_rgba(0,0,0,0.1)] flex justify-around items-center h-16 z-20">
      <button
        onClick={() => setView('library')}
        className={`flex flex-col items-center justify-center gap-1 w-full h-full transition-colors ${view === 'library' ? 'text-teal-600' : 'text-slate-500'}`}
      >
        <BookOpenIcon className="w-6 h-6" />
        <span className="text-xs font-medium">Library</span>
      </button>
      <button
        onClick={handleShowCreator}
        className={`flex flex-col items-center justify-center gap-1 w-full h-full transition-colors ${view === 'creator' ? 'text-teal-600' : 'text-slate-500'}`}
      >
        <PlusIcon className="w-6 h-6" />
        <span className="text-xs font-medium">New Recipe</span>
      </button>
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 pb-16 sm:pb-0">
      <header className="bg-teal-600 shadow-lg text-white p-4 sticky top-0 z-10">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <ChefHatIcon className="w-10 h-10" />
            <h1 className="text-2xl sm:text-3xl font-bold">Chef</h1>
          </div>
          <DesktopNav />
        </div>
      </header>

      <main className="container mx-auto p-4 sm:p-8">
        {view === 'library' && (
          <RecipeLibrary
            recipes={recipes}
            onSelectRecipe={handleSelectRecipe}
            onDeleteRecipe={handleDeleteRecipe}
            onNewRecipeClick={handleShowCreator}
          />
        )}
        {view === 'creator' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <RecipeInput
                markdown={recipeMarkdown}
                // Fix: Pass the `setRecipeMarkdown` state setter to the `RecipeInput` component.
                setMarkdown={setRecipeMarkdown}
                onGenerate={handleParseRecipe}
                isLoading={isLoading}
              />
            </div>
            <div className="lg:col-span-2">
              <RecipeDisplay
                recipe={activeRecipe}
                onRecipeChange={setActiveRecipe}
                isLoading={isLoading}
                error={error}
                onSave={handleSaveOrUpdateRecipe}
                onDelete={handleDeleteRecipe}
                onStartCooking={handleStartCooking}
              />
            </div>
          </div>
        )}
      </main>
      
      <MobileNav />
    </div>
  );
};

export default App;