import React, { useState, useEffect } from 'react';
import { StoryData } from '../types';
import { Hand } from 'lucide-react';

interface Level1Props {
  story: StoryData;
  images: { beginning: string | null };
  onComplete: () => void;
}

export const Level1: React.FC<Level1Props> = ({ story, images, onComplete }) => {
  const [words, setWords] = useState<{ text: string; active: boolean }[]>([]);
  const [isTrackingComplete, setIsTrackingComplete] = useState(false);

  useEffect(() => {
    // Split full text into words for tracking
    const wordList = story.fullText.split(/\s+/).map(w => ({ text: w, active: false }));
    setWords(wordList);
  }, [story]);

  const handleWordClick = (index: number) => {
    // Only allow clicking the next inactive word
    const firstInactiveIndex = words.findIndex(w => !w.active);
    
    if (index === firstInactiveIndex) {
      const newWords = [...words];
      newWords[index].active = true;
      setWords(newWords);

      if (index === words.length - 1) {
        setIsTrackingComplete(true);
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col items-center animate-fade-in">
      <h2 className="text-2xl font-bold text-blue-600 mb-4 comic-font">Level 1: Picture Walk & Read</h2>
      
      <div className="grid md:grid-cols-2 gap-8 items-center w-full">
        {/* Picture Support */}
        <div className="bg-white p-4 rounded-2xl shadow-lg border-2 border-blue-100">
          <div className="aspect-square w-full bg-slate-100 rounded-xl overflow-hidden mb-4 relative">
            {images.beginning ? (
              <img 
                src={images.beginning} 
                alt="Story Beginning" 
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex items-center justify-center h-full text-slate-400">Loading Image...</div>
            )}
            <div className="absolute bottom-2 right-2 bg-white/90 px-3 py-1 rounded-full text-sm font-bold text-blue-600 shadow-sm">
              Look! Who is this?
            </div>
          </div>
        </div>

        {/* Finger Tracking Text */}
        <div className="bg-white p-6 rounded-2xl shadow-lg border-2 border-green-100">
          <div className="flex items-center gap-2 mb-4 text-slate-500 text-sm font-medium">
            <Hand size={18} className="text-green-500" />
            <span>Tap each word to read along</span>
          </div>
          
          <div className="text-3xl leading-relaxed font-medium comic-font flex flex-wrap gap-3">
            {words.map((word, idx) => (
              <span
                key={idx}
                onClick={() => handleWordClick(idx)}
                className={`
                  px-2 py-1 rounded-lg cursor-pointer transition-all duration-200 select-none
                  ${word.active 
                    ? 'bg-green-100 text-green-700 scale-105 font-bold' 
                    : idx === words.findIndex(w => !w.active) 
                      ? 'bg-yellow-50 border-b-4 border-yellow-300 text-slate-800 animate-pulse' // Highlight current target
                      : 'text-slate-400 hover:text-slate-600'
                  }
                `}
              >
                {word.text}
              </span>
            ))}
          </div>

          {isTrackingComplete && (
            <button
              onClick={onComplete}
              className="mt-8 w-full bg-green-500 hover:bg-green-600 text-white text-xl font-bold py-4 rounded-xl shadow-lg transform transition-all hover:scale-105 active:scale-95"
            >
              Good Job! Next Level →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};