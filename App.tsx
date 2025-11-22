import React, { useState, useCallback } from 'react';
import { AppState, StoryData, GeneratedImages } from './types';
import { generateStory, generateImage } from './services/geminiService';
import { ProgressBar } from './components/ProgressBar';
import { Level1 } from './components/Level1';
import { Level2 } from './components/Level2';
import { Level3 } from './components/Level3';
import { BookOpen, Sparkles, Loader2 } from 'lucide-react';

const TOPICS = ["A hungry cat", "A lost robot", "A happy dog", "A magic seed", "A rainy day"];

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(AppState.IDLE);
  const [story, setStory] = useState<StoryData | null>(null);
  const [images, setImages] = useState<GeneratedImages>({ beginning: null, middle: null, end: null });
  const [loadingMessage, setLoadingMessage] = useState('');

  const startNewStory = useCallback(async (topic?: string) => {
    setState(AppState.GENERATING);
    setLoadingMessage('Writing a new story...');
    
    const selectedTopic = topic || TOPICS[Math.floor(Math.random() * TOPICS.length)];

    try {
      // 1. Generate Text
      const storyData = await generateStory(selectedTopic);
      setStory(storyData);
      
      // 2. Generate Images
      setLoadingMessage('Drawing pictures...');
      
      // Generate images in parallel for speed
      const [img1, img2, img3] = await Promise.all([
        generateImage(storyData.imagePrompts[0]),
        generateImage(storyData.imagePrompts[1]),
        generateImage(storyData.imagePrompts[2])
      ]);

      setImages({
        beginning: img1,
        middle: img2,
        end: img3
      });

      setState(AppState.LEVEL_1_ORIENTATION);
    } catch (error) {
      console.error("Failed to start story:", error);
      setLoadingMessage('Oops! Something went wrong. Try again.');
      setTimeout(() => setState(AppState.IDLE), 2000);
    }
  }, []);

  const renderContent = () => {
    switch (state) {
      case AppState.IDLE:
        return (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
            <div className="bg-white p-8 rounded-3xl shadow-xl max-w-lg w-full border-4 border-blue-100">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <BookOpen size={40} className="text-blue-600" />
              </div>
              <h1 className="text-4xl font-bold text-slate-800 mb-4 comic-font">Ready to Read?</h1>
              <p className="text-slate-600 mb-8 text-lg">Pick a topic and let's go on an adventure!</p>
              
              <div className="grid grid-cols-1 gap-3">
                {TOPICS.map((t) => (
                  <button 
                    key={t}
                    onClick={() => startNewStory(t)}
                    className="bg-white border-2 border-slate-200 hover:border-blue-400 hover:bg-blue-50 text-slate-700 font-semibold py-3 px-6 rounded-xl transition-all"
                  >
                    {t}
                  </button>
                ))}
                <button 
                  onClick={() => startNewStory()}
                  className="mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-xl shadow-lg transition-transform hover:scale-105 flex items-center justify-center gap-2"
                >
                  <Sparkles size={20} /> Surprise Me!
                </button>
              </div>
            </div>
          </div>
        );

      case AppState.GENERATING:
        return (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
             <Loader2 className="animate-spin text-blue-600 mb-4" size={48} />
             <h2 className="text-2xl font-bold text-slate-700 comic-font">{loadingMessage}</h2>
             <p className="text-slate-500 mt-2">Using Gemini AI to create your lesson...</p>
          </div>
        );

      case AppState.LEVEL_1_ORIENTATION:
        return story && (
          <Level1 
            story={story} 
            images={images} 
            onComplete={() => setState(AppState.LEVEL_2_SEQUENCING)} 
          />
        );

      case AppState.LEVEL_2_SEQUENCING:
        return story && (
          <Level2 
            story={story} 
            images={images} 
            onComplete={() => setState(AppState.LEVEL_3_COMPREHENSION)} 
          />
        );

      case AppState.LEVEL_3_COMPREHENSION:
        return story && (
          <Level3 
            story={story} 
            onComplete={() => setState(AppState.IDLE)} 
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-2 rounded-lg">
              <BookOpen size={24} />
            </div>
            <span className="text-xl font-bold text-slate-800 comic-font hidden sm:inline">ReadStep</span>
          </div>
          
          {story && state !== AppState.IDLE && state !== AppState.GENERATING && (
             <h1 className="text-lg font-semibold text-slate-600 truncate max-w-[200px]">{story.title}</h1>
          )}

          {state !== AppState.IDLE && (
            <button 
              onClick={() => setState(AppState.IDLE)}
              className="text-sm font-medium text-slate-400 hover:text-red-500 transition-colors"
            >
              Quit
            </button>
          )}
        </div>
      </header>

      <main className="pt-8 px-4">
        {state !== AppState.IDLE && state !== AppState.GENERATING && (
          <ProgressBar currentState={state} />
        )}
        
        {renderContent()}
      </main>
    </div>
  );
};

export default App;