import React, { useState, useCallback } from 'react';
import { AppState, StoryData, GeneratedImages, Week } from './types';
import { generateStory, generateImage } from './services/geminiService';
import { ProgressBar } from './components/ProgressBar';
import { Level1 } from './components/Level1';
import { Level2 } from './components/Level2';
import { Level3 } from './components/Level3';
import { Week2Activities } from './components/Week2Activities';
import { Week3Activities } from './components/Week3Activities';
import { BookOpen, Sparkles, Loader2, Calendar, Star, Shuffle, Edit3 } from 'lucide-react';

// Grade 2 IB PYP Aligned Topics
const TOPICS = [
  "Being principled when finding a lost toy",
  "Showing empathy to a sad friend",
  "Being a risk-taker on the playground",
  "Sharing the planet by recycling",
  "Being open-minded about new food",
  "Communicating clearly in class",
  "Reflecting on a busy school day",
  "Balancing work and play time",
  "Inquiring about how plants grow",
  "Being a caring community member"
];

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(AppState.IDLE);
  const [currentWeek, setCurrentWeek] = useState<Week>(Week.ONE);
  const [story, setStory] = useState<StoryData | null>(null);
  const [images, setImages] = useState<GeneratedImages>({ beginning: null, middle: null, end: null, vocab: [] });
  const [loadingMessage, setLoadingMessage] = useState('');
  const [customTopic, setCustomTopic] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);

  const startNewStory = useCallback(async (topic?: string) => {
    setState(AppState.GENERATING);
    setLoadingMessage('Writing a new story...');
    
    // If no topic provided, pick random one
    const selectedTopic = topic || TOPICS[Math.floor(Math.random() * TOPICS.length)];

    try {
      // 1. Generate Text
      const storyData = await generateStory(selectedTopic);
      setStory(storyData);
      
      // 2. Generate Images
      setLoadingMessage('Drawing pictures...');
      
      // Always generate main story images
      const imagePromises = [
        generateImage(storyData.imagePrompts[0]),
        generateImage(storyData.imagePrompts[1]),
        generateImage(storyData.imagePrompts[2])
      ];

      // If Week 2, generate vocab images too
      let vocabImagePromises: Promise<string>[] = [];
      if (currentWeek === Week.TWO && storyData.vocabulary) {
        vocabImagePromises = storyData.vocabulary.map(v => generateImage(v.imagePrompt));
      }

      const [img1, img2, img3] = await Promise.all(imagePromises);
      const vocabImgs = await Promise.all(vocabImagePromises);

      setImages({
        beginning: img1,
        middle: img2,
        end: img3,
        vocab: vocabImgs
      });

      // Set initial state based on Week
      if (currentWeek === Week.ONE) setState(AppState.LEVEL_1_ORIENTATION);
      else if (currentWeek === Week.TWO) setState(AppState.WEEK_2_LEVEL_1);
      else if (currentWeek === Week.THREE) setState(AppState.WEEK_3_LEVEL_1);

    } catch (error) {
      console.error("Failed to start story:", error);
      setLoadingMessage('Oops! Something went wrong. Try again.');
      setTimeout(() => setState(AppState.IDLE), 2000);
    }
  }, [currentWeek]);

  const handleCompletion = () => {
    setState(AppState.COMPLETE);
  };

  const renderContent = () => {
    switch (state) {
      case AppState.IDLE:
        return (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4 animate-fade-in">
            <div className="bg-white p-8 rounded-3xl shadow-xl max-w-lg w-full border-4 border-blue-100">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <BookOpen size={40} className="text-blue-600" />
              </div>
              <h1 className="text-4xl font-bold text-slate-800 mb-2 comic-font">ReadStep</h1>
              <p className="text-slate-500 mb-6 font-medium">IB PYP Reading Assistant • Grade 2</p>

              {/* Week Selector */}
              <div className="mb-8 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <label className="block text-sm font-bold text-slate-400 mb-2 uppercase tracking-wide">Select Curriculum</label>
                <div className="grid grid-cols-1 gap-2">
                  {Object.values(Week).map((week) => (
                    <button
                      key={week}
                      onClick={() => setCurrentWeek(week)}
                      className={`
                        flex items-center gap-3 p-3 rounded-lg transition-all border-2 text-left
                        ${currentWeek === week 
                          ? 'bg-white border-blue-500 shadow-md ring-2 ring-blue-100' 
                          : 'border-transparent hover:bg-white hover:border-slate-300'
                        }
                      `}
                    >
                      <div className={`p-2 rounded-full ${currentWeek === week ? 'bg-blue-100 text-blue-600' : 'bg-slate-200 text-slate-500'}`}>
                        <Calendar size={18} />
                      </div>
                      <div>
                        <span className={`block font-bold ${currentWeek === week ? 'text-blue-900' : 'text-slate-600'}`}>{week.split(':')[0]}</span>
                        <span className="text-xs text-slate-500">{week.split(':')[1]}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="grid grid-cols-1 gap-3">
                <div className="flex justify-between items-center mb-2">
                  <p className="text-slate-600 text-lg font-medium">Choose a Theme:</p>
                  <button 
                    onClick={() => {
                      const randomTopic = TOPICS[Math.floor(Math.random() * TOPICS.length)];
                      startNewStory(randomTopic);
                    }}
                    className="text-sm text-blue-600 font-bold flex items-center gap-1 hover:underline"
                  >
                    <Shuffle size={14} /> Shuffle
                  </button>
                </div>
                
                {/* Show 3 random topics from the list */}
                {TOPICS.slice(0, 3).map((t) => (
                  <button 
                    key={t}
                    onClick={() => startNewStory(t)}
                    className="bg-white border-2 border-slate-200 hover:border-blue-400 hover:bg-blue-50 text-slate-700 font-semibold py-3 px-6 rounded-xl transition-all text-left"
                  >
                    {t}
                  </button>
                ))}

                {!showCustomInput ? (
                  <button 
                    onClick={() => setShowCustomInput(true)}
                    className="mt-2 text-slate-400 hover:text-blue-600 text-sm font-bold flex items-center justify-center gap-2 py-2"
                  >
                    <Edit3 size={16} /> Type my own topic
                  </button>
                ) : (
                  <div className="mt-2 flex gap-2">
                    <input 
                      type="text" 
                      value={customTopic}
                      onChange={(e) => setCustomTopic(e.target.value)}
                      placeholder="e.g. A dinosaur at the dentist"
                      className="flex-1 border-2 border-slate-300 rounded-xl px-4 py-2 focus:outline-none focus:border-blue-500"
                      onKeyDown={(e) => e.key === 'Enter' && customTopic && startNewStory(customTopic)}
                    />
                    <button 
                      onClick={() => customTopic && startNewStory(customTopic)}
                      className="bg-blue-600 text-white px-4 rounded-xl font-bold"
                    >
                      Go
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      case AppState.GENERATING:
        return (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
             <Loader2 className="animate-spin text-blue-600 mb-4" size={48} />
             <h2 className="text-2xl font-bold text-slate-700 comic-font">{loadingMessage}</h2>
             <p className="text-slate-500 mt-2">Using Gemini AI to create your IB lesson...</p>
          </div>
        );

      case AppState.COMPLETE:
        return (
          <div className="flex flex-col items-center justify-center py-12 animate-fade-in text-center">
            <div className="w-24 h-24 bg-yellow-400 rounded-full flex items-center justify-center mb-6 animate-bounce shadow-xl">
              <Star size={48} className="text-white fill-current" />
            </div>
            <h2 className="text-4xl font-bold text-blue-600 comic-font mb-4">You Did It!</h2>
            <p className="text-xl text-slate-600 mb-8">Great job showing commitment to {currentWeek}!</p>
            <button 
              onClick={() => setState(AppState.IDLE)}
              className="bg-blue-600 text-white px-8 py-3 rounded-full font-bold text-lg hover:bg-blue-700 transition-colors"
            >
              Back to Home
            </button>
          </div>
        );

      // --- WEEK 1 ROUTES ---
      case AppState.LEVEL_1_ORIENTATION:
        return story && <Level1 story={story} images={images} onComplete={() => setState(AppState.LEVEL_2_SEQUENCING)} />;
      case AppState.LEVEL_2_SEQUENCING:
        return story && <Level2 story={story} images={images} onComplete={() => setState(AppState.LEVEL_3_COMPREHENSION)} />;
      case AppState.LEVEL_3_COMPREHENSION:
        return story && <Level3 story={story} onComplete={handleCompletion} />;

      // --- WEEK 2 ROUTES ---
      case AppState.WEEK_2_LEVEL_1:
        return story && <Week2Activities story={story} vocabImages={images.vocab || []} level={1} onLevelComplete={() => setState(AppState.WEEK_2_LEVEL_2)} />;
      case AppState.WEEK_2_LEVEL_2:
        return story && <Week2Activities story={story} vocabImages={images.vocab || []} level={2} onLevelComplete={() => setState(AppState.WEEK_2_LEVEL_3)} />;
      case AppState.WEEK_2_LEVEL_3:
        return story && <Week2Activities story={story} vocabImages={images.vocab || []} level={3} onLevelComplete={handleCompletion} />;

      // --- WEEK 3 ROUTES ---
      case AppState.WEEK_3_LEVEL_1:
        return story && <Week3Activities story={story} level={1} onLevelComplete={() => setState(AppState.WEEK_3_LEVEL_2)} />;
      case AppState.WEEK_3_LEVEL_2:
        return story && <Week3Activities story={story} level={2} onLevelComplete={() => setState(AppState.WEEK_3_LEVEL_3)} />;
      case AppState.WEEK_3_LEVEL_3:
        return story && <Week3Activities story={story} level={3} onLevelComplete={handleCompletion} />;

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-12 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2" onClick={() => setState(AppState.IDLE)}>
            <div className="bg-blue-600 text-white p-2 rounded-lg cursor-pointer">
              <BookOpen size={24} />
            </div>
            <div className="hidden sm:block">
               <span className="text-xl font-bold text-slate-800 comic-font block leading-none">ReadStep</span>
               {state !== AppState.IDLE && <span className="text-xs text-blue-500 font-bold uppercase tracking-wider">IB PYP Grade 2</span>}
            </div>
          </div>
          
          {story && state !== AppState.IDLE && state !== AppState.GENERATING && (
             <h1 className="text-lg font-semibold text-slate-600 truncate max-w-[200px] md:max-w-md">{story.title}</h1>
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
        {state !== AppState.IDLE && state !== AppState.GENERATING && state !== AppState.COMPLETE && (
          <ProgressBar currentState={state} currentWeek={currentWeek} />
        )}
        
        {renderContent()}
      </main>
    </div>
  );
};

export default App;