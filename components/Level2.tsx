import React, { useState, useEffect } from 'react';
import { StoryData, GeneratedImages } from '../types';
import { ArrowRight, RefreshCw } from 'lucide-react';

interface Level2Props {
  story: StoryData;
  images: GeneratedImages;
  onComplete: () => void;
}

interface CardItem {
  id: string;
  img: string | null;
  label: string; // Internal label for checking correctness
  text: string;
}

export const Level2: React.FC<Level2Props> = ({ story, images, onComplete }) => {
  const [shuffledCards, setShuffledCards] = useState<CardItem[]>([]);
  const [slots, setSlots] = useState<(CardItem | null)[]>([null, null, null]);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    const cards: CardItem[] = [
      { id: 'beg', img: images.beginning, label: 'beginning', text: story.sentences[0] },
      { id: 'mid', img: images.middle, label: 'middle', text: story.sentences[1] },
      { id: 'end', img: images.end, label: 'end', text: story.sentences[2] },
    ];
    // Simple shuffle
    setShuffledCards([...cards].sort(() => Math.random() - 0.5));
  }, [images, story]);

  const handleCardSelect = (card: CardItem) => {
    // Find first empty slot
    const firstEmptyIndex = slots.findIndex(s => s === null);
    if (firstEmptyIndex !== -1) {
      const newSlots = [...slots];
      newSlots[firstEmptyIndex] = card;
      setSlots(newSlots);
      setShuffledCards(prev => prev.filter(c => c.id !== card.id));
      setFeedback(null);
    }
  };

  const handleSlotClick = (index: number) => {
    const card = slots[index];
    if (card) {
      // Return to pool
      setShuffledCards(prev => [...prev, card]);
      const newSlots = [...slots];
      newSlots[index] = null;
      setSlots(newSlots);
      setFeedback(null);
    }
  };

  const checkSequence = () => {
    if (slots.some(s => s === null)) {
      setFeedback("Fill all the boxes first!");
      return;
    }

    const isCorrect = 
      slots[0]?.label === 'beginning' && 
      slots[1]?.label === 'middle' && 
      slots[2]?.label === 'end';

    if (isCorrect) {
      setFeedback("Correct! That's the story!");
      setTimeout(onComplete, 1500);
    } else {
      setFeedback("Not quite right. Try again! Think: What happens first?");
      // Optional: Shake effect or reset could go here
    }
  };

  return (
    <div className="max-w-5xl mx-auto flex flex-col items-center">
      <h2 className="text-2xl font-bold text-blue-600 mb-2 comic-font">Level 2: What Happened?</h2>
      <p className="text-slate-600 mb-6">Put the pictures in order: Beginning, Middle, End.</p>

      {/* Drop Zones (B-M-E) */}
      <div className="grid grid-cols-3 gap-4 w-full mb-8">
        {['Beginning', 'Middle', 'End'].map((label, idx) => (
          <div key={idx} className="flex flex-col items-center">
             <span className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">{label}</span>
             <div 
                onClick={() => handleSlotClick(idx)}
                className={`
                  w-full aspect-square bg-slate-100 rounded-2xl border-4 border-dashed 
                  ${slots[idx] ? 'border-blue-400 bg-blue-50 cursor-pointer' : 'border-slate-200'}
                  flex items-center justify-center relative overflow-hidden transition-all
                `}
             >
                {slots[idx] ? (
                  <img src={slots[idx]?.img || ''} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-slate-300 text-4xl font-bold">{idx + 1}</span>
                )}
             </div>
             {slots[idx] && (
               <p className="mt-2 text-xs text-center text-slate-600 font-medium bg-white px-2 py-1 rounded shadow-sm w-full">
                 {slots[idx]?.text}
               </p>
             )}
          </div>
        ))}
      </div>

      {/* Message Area */}
      <div className="h-8 mb-4 text-center">
        {feedback && (
          <span className={`font-bold text-lg ${feedback.includes("Correct") ? 'text-green-600' : 'text-orange-500'}`}>
            {feedback}
          </span>
        )}
      </div>

      {/* Source Cards */}
      <div className="flex flex-wrap justify-center gap-4 min-h-[150px]">
        {shuffledCards.map((card) => (
          <div 
            key={card.id}
            onClick={() => handleCardSelect(card)}
            className="w-24 h-24 md:w-32 md:h-32 bg-white rounded-xl shadow-md border-2 border-slate-100 cursor-pointer hover:scale-105 transition-transform overflow-hidden"
          >
             <img src={card.img || ''} alt="" className="w-full h-full object-cover" />
          </div>
        ))}
      </div>

      {slots.every(s => s !== null) && (
        <button
          onClick={checkSequence}
          className="mt-8 bg-blue-600 hover:bg-blue-700 text-white text-xl font-bold py-3 px-8 rounded-full shadow-lg transition-all flex items-center gap-2"
        >
          Check My Story <ArrowRight />
        </button>
      )}
    </div>
  );
};