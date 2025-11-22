import React, { useState } from 'react';
import { StoryData } from '../types';
import { HelpCircle, Star, Check } from 'lucide-react';

interface Level3Props {
  story: StoryData;
  onComplete: () => void;
}

export const Level3: React.FC<Level3Props> = ({ story, onComplete }) => {
  const [step, setStep] = useState<'who' | 'what' | 'done'>('who');
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  const currentQuestion = step === 'who' ? story.whQuestions.who : story.whQuestions.what;
  const currentOptions = step === 'who' ? story.whQuestions.whoOptions : story.whQuestions.whatOptions;
  const correctAnswer = step === 'who' ? story.whQuestions.whoAnswer : story.whQuestions.whatAnswer;

  const handleAnswer = (option: string) => {
    setSelectedAnswer(option);
    if (option === correctAnswer) {
      setIsCorrect(true);
      setTimeout(() => {
        if (step === 'who') {
          setStep('what');
          setSelectedAnswer(null);
          setIsCorrect(null);
        } else {
          setStep('done');
        }
      }, 1500);
    } else {
      setIsCorrect(false);
    }
  };

  if (step === 'done') {
    return (
      <div className="flex flex-col items-center justify-center py-12 animate-fade-in text-center">
        <div className="w-24 h-24 bg-yellow-400 rounded-full flex items-center justify-center mb-6 animate-bounce shadow-xl">
          <Star size={48} className="text-white fill-current" />
        </div>
        <h2 className="text-4xl font-bold text-blue-600 comic-font mb-4">You Did It!</h2>
        <p className="text-xl text-slate-600 mb-8">You are a Reading Super Star!</p>
        <button 
          onClick={onComplete}
          className="bg-blue-600 text-white px-8 py-3 rounded-full font-bold text-lg hover:bg-blue-700 transition-colors"
        >
          Read Another Story
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto w-full">
      <h2 className="text-2xl font-bold text-blue-600 mb-6 comic-font text-center">
        Level 3: {step === 'who' ? 'Who is in the story?' : 'What happened?'}
      </h2>

      <div className="bg-white rounded-3xl shadow-xl overflow-hidden border-4 border-indigo-50">
        <div className="bg-indigo-100 p-6 flex items-center gap-4">
          <div className="bg-white p-3 rounded-full">
            <HelpCircle className="text-indigo-600" size={32} />
          </div>
          <h3 className="text-xl font-bold text-indigo-900">{currentQuestion}</h3>
        </div>

        <div className="p-6 grid gap-4">
          {currentOptions.map((option, idx) => {
             const isSelected = selectedAnswer === option;
             const showSuccess = isSelected && isCorrect;
             const showError = isSelected && isCorrect === false;

             return (
              <button
                key={idx}
                onClick={() => handleAnswer(option)}
                disabled={isCorrect === true}
                className={`
                  w-full text-left p-4 rounded-xl border-2 text-lg font-medium transition-all relative
                  ${showSuccess 
                    ? 'bg-green-100 border-green-500 text-green-800' 
                    : showError 
                      ? 'bg-red-50 border-red-300 text-red-800'
                      : 'bg-slate-50 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50'
                  }
                `}
              >
                <span className="flex items-center justify-between">
                  {option}
                  {showSuccess && <Check className="text-green-600" />}
                </span>
              </button>
             );
          })}
        </div>
        
        <div className="bg-slate-50 p-4 text-center text-sm text-slate-400">
          Hint: Think back to the pictures you saw!
        </div>
      </div>
    </div>
  );
};