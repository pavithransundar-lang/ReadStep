import React, { useState, useEffect } from 'react';
import { StoryData } from '../types';
import { Lightbulb, Target, MapPin, Clock, Check } from 'lucide-react';

interface Week3Props {
  story: StoryData;
  level: 1 | 2 | 3;
  onLevelComplete: () => void;
}

export const Week3Activities: React.FC<Week3Props> = ({ story, level, onLevelComplete }) => {
  // --- Level 1 State ---
  const [selectedSentenceIndex, setSelectedSentenceIndex] = useState<number | null>(null);
  
  // --- Shared / General State ---
  const [feedback, setFeedback] = useState<string | null>(null);

  // --- Level 2 State ---
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);

  // --- Level 3 State ---
  const [qIndex, setQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  // Reset state when level changes to prevent stale data from previous levels
  useEffect(() => {
    setSelectedSentenceIndex(null);
    setFeedback(null);
    setSelectedIndices([]);
    setQIndex(0);
    setSelectedOption(null);
    setIsCorrect(null);
  }, [level]);

  // --- Level 1: Main Idea Awareness ---
  if (level === 1) {
    const handleCheck = () => {
      if (selectedSentenceIndex === null) return;
      
      const sentence = story.sentenceStructure[selectedSentenceIndex];
      if (sentence.type === 'main_idea') {
        setFeedback("Correct! This sentence tells us what the story is mostly about.");
        setTimeout(onLevelComplete, 2000);
      } else {
        setFeedback("Not quite. That looks like a detail. Find the sentence that sums up the WHOLE story.");
      }
    };

    return (
      <div className="max-w-3xl mx-auto flex flex-col items-center animate-fade-in">
        <h2 className="text-2xl font-bold text-purple-600 mb-2 comic-font">Step 1: Find the Main Idea</h2>
        <p className="text-slate-600 mb-6">Highlight the sentence that tells the Big Idea (Yellow).</p>

        <div className="bg-white p-8 rounded-2xl shadow-lg border-2 border-purple-100 w-full space-y-4">
          {story.sentenceStructure.map((sentence, idx) => (
            <div 
              key={idx}
              onClick={() => {
                setSelectedSentenceIndex(idx);
                setFeedback(null);
              }}
              className={`
                p-4 rounded-xl cursor-pointer transition-all text-lg font-medium border-2
                ${selectedSentenceIndex === idx 
                  ? 'bg-yellow-100 border-yellow-400 text-yellow-900 shadow-sm' 
                  : 'bg-slate-50 border-transparent hover:bg-slate-100'
                }
              `}
            >
              {sentence.text}
            </div>
          ))}
        </div>

        {feedback && (
          <div className={`mt-6 p-4 rounded-xl font-bold text-lg text-center w-full ${feedback.includes("Correct") ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {feedback}
          </div>
        )}

        {selectedSentenceIndex !== null && !feedback?.includes("Correct") && (
          <button
            onClick={handleCheck}
            className="mt-6 bg-purple-600 hover:bg-purple-700 text-white text-xl font-bold py-3 px-8 rounded-xl shadow-lg transition-all"
          >
            Check Main Idea
          </button>
        )}
      </div>
    );
  }

  // --- Level 2: Detail Awareness ---
  if (level === 2) {
    const toggleSelection = (idx: number) => {
      if (selectedIndices.includes(idx)) {
        setSelectedIndices(prev => prev.filter(i => i !== idx));
      } else {
        setSelectedIndices(prev => [...prev, idx]);
      }
      setFeedback(null);
    };

    const handleCheck = () => {
      // Check if all selected are details
      const allAreDetails = selectedIndices.every(idx => story.sentenceStructure[idx].type === 'detail');
      const foundAtLeastOne = selectedIndices.length > 0;

      if (foundAtLeastOne && allAreDetails) {
        setFeedback("Great! Those are details that support the main idea.");
        setTimeout(onLevelComplete, 2000);
      } else if (!foundAtLeastOne) {
         setFeedback("Pick at least one detail.");
      } else {
        setFeedback("Oops! You picked the Main Idea. Look for the Green details.");
      }
    };

    return (
      <div className="max-w-3xl mx-auto flex flex-col items-center animate-fade-in">
        <h2 className="text-2xl font-bold text-green-600 mb-2 comic-font">Step 2: Find the Details</h2>
        <p className="text-slate-600 mb-6">Highlight the details that tell more about the story (Green).</p>

        <div className="bg-white p-8 rounded-2xl shadow-lg border-2 border-green-100 w-full space-y-4">
          {story.sentenceStructure.map((sentence, idx) => (
            <div 
              key={idx}
              onClick={() => toggleSelection(idx)}
              className={`
                p-4 rounded-xl cursor-pointer transition-all text-lg font-medium border-2
                ${selectedIndices.includes(idx) 
                  ? 'bg-green-100 border-green-400 text-green-900 shadow-sm' 
                  : 'bg-slate-50 border-transparent hover:bg-slate-100'
                }
              `}
            >
              {sentence.text}
            </div>
          ))}
        </div>

        {feedback && (
          <div className={`mt-6 p-4 rounded-xl font-bold text-lg text-center w-full ${feedback.includes("Great") ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {feedback}
          </div>
        )}

        {selectedIndices.length > 0 && !feedback?.includes("Great") && (
          <button
            onClick={handleCheck}
            className="mt-6 bg-green-600 hover:bg-green-700 text-white text-xl font-bold py-3 px-8 rounded-xl shadow-lg transition-all"
          >
            Check Details
          </button>
        )}
      </div>
    );
  }

  // --- Level 3: Expanded WH Questions ---
  if (level === 3) {
    const questions = [
      { key: 'who', icon: <Target />, color: 'bg-blue-100 text-blue-600', label: 'Who?' },
      { key: 'what', icon: <Lightbulb />, color: 'bg-yellow-100 text-yellow-600', label: 'What?' },
      { key: 'where', icon: <MapPin />, color: 'bg-red-100 text-red-600', label: 'Where?' },
      { key: 'when', icon: <Clock />, color: 'bg-green-100 text-green-600', label: 'When?' },
    ].filter(q => story.whQuestions[q.key as keyof typeof story.whQuestions]);

    const currentQ = questions[qIndex];
    if (!currentQ) return null;

    // @ts-ignore
    const questionText = story.whQuestions[currentQ.key];
    // @ts-ignore
    const options = story.whQuestions[`${currentQ.key}Options`];
    // @ts-ignore
    const answer = story.whQuestions[`${currentQ.key}Answer`];

    const handleAnswer = (option: string) => {
      setSelectedOption(option);
      if (option === answer) {
        setIsCorrect(true);
        setTimeout(() => {
          if (qIndex < questions.length - 1) {
            setQIndex(prev => prev + 1);
            setSelectedOption(null);
            setIsCorrect(null);
          } else {
            onLevelComplete();
          }
        }, 1500);
      } else {
        setIsCorrect(false);
      }
    };

    return (
      <div className="max-w-2xl mx-auto w-full animate-fade-in">
        <h2 className="text-2xl font-bold text-purple-600 mb-6 comic-font text-center">
          Step 3: {currentQ.label}
        </h2>

        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border-4 border-slate-100">
          <div className={`${currentQ.color} p-6 flex items-center gap-4`}>
            <div className="bg-white/50 p-3 rounded-full">
              {currentQ.icon}
            </div>
            <h3 className="text-xl font-bold">{questionText}</h3>
          </div>

          <div className="p-6 grid gap-4">
            {options.map((option: string, idx: number) => {
              const isSelected = selectedOption === option;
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
                        : 'bg-slate-50 border-slate-200 hover:border-blue-300 hover:bg-blue-50'
                    }
                  `}
                >
                  <div className="flex items-center justify-between">
                    {option}
                    {showSuccess && <Check className="text-green-600" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
        
        <div className="text-center mt-6 flex justify-center gap-2">
           {questions.map((_, i) => (
             <div key={i} className={`h-2 w-8 rounded-full ${i === qIndex ? 'bg-purple-600' : i < qIndex ? 'bg-green-400' : 'bg-slate-200'}`} />
           ))}
        </div>
      </div>
    );
  }

  return null;
};
