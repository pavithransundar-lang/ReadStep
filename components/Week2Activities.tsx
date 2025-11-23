
import React, { useState } from 'react';
import { StoryData } from '../types';
import { Search, Book, PenTool, CheckCircle, HelpCircle, Zap, User, Star, ArrowRight, MapPin, Clock } from 'lucide-react';

interface Week2Props {
  story: StoryData;
  vocabImages: string[];
  level: 1 | 2 | 3;
  onLevelComplete: () => void;
}

export const Week2Activities: React.FC<Week2Props> = ({ story, vocabImages, level, onLevelComplete }) => {
  // Level 1 State: Unknown Words
  const [unknownWords, setUnknownWords] = useState<string[]>([]);
  
  // Level 2 State: Vocab Routine
  const [currentVocabIndex, setCurrentVocabIndex] = useState(0);
  const [revealed, setRevealed] = useState({ definition: false, image: false, usage: false });

  // Level 3 State: Keywords
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  // keywordStep: 0 = Action (Verb), 1 = Who (Noun), 2 = Detail (Place/Time/General), 3 = Summary Review
  const [keywordStep, setKeywordStep] = useState<0 | 1 | 2 | 3>(0);
  const [foundKeywords, setFoundKeywords] = useState<{word: string, type: string}[]>([]);
  const [shakeWord, setShakeWord] = useState<string | null>(null);

  // --- Level 1: Unknown Word Awareness ---
  if (level === 1) {
    const words = story.fullText.split(/\s+/);
    
    return (
      <div className="max-w-3xl mx-auto flex flex-col items-center animate-fade-in">
        <h2 className="text-2xl font-bold text-orange-600 mb-2 comic-font">Step 1: Find New Words</h2>
        <p className="text-slate-600 mb-6 text-center">Read the story. Click on any words you don't know.</p>
        
        <div className="bg-white p-8 rounded-2xl shadow-lg border-2 border-orange-100 mb-8 w-full">
          <div className="text-2xl leading-loose font-medium comic-font flex flex-wrap gap-2">
            {words.map((word, idx) => (
              <span
                key={idx}
                onClick={() => {
                  if (unknownWords.includes(word)) {
                    setUnknownWords(prev => prev.filter(w => w !== word));
                  } else {
                    setUnknownWords(prev => [...prev, word]);
                  }
                }}
                className={`
                  px-3 py-1 rounded-lg cursor-pointer transition-all duration-200 select-none border-2
                  ${unknownWords.includes(word)
                    ? 'bg-orange-100 border-orange-400 text-orange-800' 
                    : 'border-transparent hover:bg-slate-50'
                  }
                `}
              >
                {word}
              </span>
            ))}
          </div>
        </div>

        <div className="flex gap-4">
           {unknownWords.length > 0 && (
             <div className="flex items-center gap-2 text-orange-600 font-bold bg-orange-50 px-4 py-2 rounded-full">
               <HelpCircle size={20} />
               <span>{unknownWords.length} words found</span>
             </div>
           )}
           <button
            onClick={onLevelComplete}
            className="bg-orange-500 hover:bg-orange-600 text-white text-xl font-bold py-3 px-8 rounded-xl shadow-lg transition-all"
          >
            I'm Ready! Next Step →
          </button>
        </div>
      </div>
    );
  }

  // --- Level 2: Vocabulary Routine ---
  if (level === 2) {
    const vocab = story.vocabulary[currentVocabIndex];
    const image = vocabImages[currentVocabIndex];

    const nextWord = () => {
      if (currentVocabIndex < story.vocabulary.length - 1) {
        setCurrentVocabIndex(prev => prev + 1);
        setRevealed({ definition: false, image: false, usage: false });
      } else {
        onLevelComplete();
      }
    };

    return (
      <div className="max-w-4xl mx-auto flex flex-col items-center animate-fade-in">
        <h2 className="text-2xl font-bold text-orange-600 mb-6 comic-font">Step 2: Word Power</h2>
        
        <div className="grid md:grid-cols-2 gap-8 w-full">
           {/* Card */}
           <div className="bg-white rounded-3xl shadow-xl overflow-hidden border-4 border-orange-100 p-8 flex flex-col items-center text-center">
              <h3 className="text-4xl font-bold text-slate-800 mb-6 underline decoration-orange-300">{vocab.word}</h3>
              
              {!revealed.definition ? (
                <button 
                  onClick={() => setRevealed(prev => ({ ...prev, definition: true }))}
                  className="w-full py-8 bg-slate-50 rounded-xl border-2 border-dashed border-slate-300 text-slate-400 hover:bg-orange-50 hover:border-orange-300 hover:text-orange-500 transition-all font-bold"
                >
                  Tap to see Meaning
                </button>
              ) : (
                <p className="text-xl text-slate-700 mb-6 animate-fade-in">{vocab.definition}</p>
              )}

              <div className="w-full aspect-square bg-slate-100 rounded-xl mt-4 relative overflow-hidden">
                 {!revealed.image ? (
                   <button 
                      onClick={() => setRevealed(prev => ({ ...prev, image: true }))}
                      className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 hover:bg-blue-50 hover:text-blue-500 transition-all"
                    >
                      <PenTool size={32} className="mb-2" />
                      <span className="font-bold">Tap to Draw (Reveal)</span>
                   </button>
                 ) : (
                   <img src={image} alt={vocab.word} className="w-full h-full object-cover animate-fade-in" />
                 )}
              </div>
           </div>

           {/* Routine Checklist */}
           <div className="flex flex-col justify-center gap-4">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h4 className="font-bold text-slate-400 uppercase text-sm mb-4">Study Routine</h4>
                
                <div className="space-y-4">
                  <div className={`flex items-center gap-4 p-3 rounded-xl ${revealed.definition ? 'bg-green-50 text-green-700' : 'bg-slate-50'}`}>
                    <CheckCircle className={revealed.definition ? 'text-green-500' : 'text-slate-300'} />
                    <span className="font-bold text-lg">1. Say the word</span>
                  </div>
                  
                  <div className={`flex items-center gap-4 p-3 rounded-xl ${revealed.image ? 'bg-green-50 text-green-700' : 'bg-slate-50'}`}>
                    <CheckCircle className={revealed.image ? 'text-green-500' : 'text-slate-300'} />
                    <span className="font-bold text-lg">2. Draw a picture</span>
                  </div>
                  
                  <div 
                    onClick={() => setRevealed(prev => ({ ...prev, usage: true }))}
                    className={`flex items-center gap-4 p-3 rounded-xl cursor-pointer transition-colors ${revealed.usage ? 'bg-green-50 text-green-700' : 'bg-slate-50 hover:bg-orange-50'}`}
                  >
                    <CheckCircle className={revealed.usage ? 'text-green-500' : 'text-slate-300'} />
                    <span className="font-bold text-lg">3. Use it! (Click me)</span>
                  </div>
                </div>
              </div>

              {revealed.usage && (
                <div className="bg-orange-50 p-6 rounded-2xl border border-orange-200 animate-fade-in">
                  <span className="text-orange-800 font-bold block mb-1">Example:</span>
                  <p className="text-lg text-slate-700 italic">"{vocab.exampleSentence}"</p>
                </div>
              )}

              {revealed.definition && revealed.image && revealed.usage && (
                <button
                  onClick={nextWord}
                  className="mt-4 bg-orange-500 hover:bg-orange-600 text-white text-lg font-bold py-3 rounded-xl shadow-lg transition-all"
                >
                  {currentVocabIndex < story.vocabulary.length - 1 ? 'Next Word →' : 'Finish Vocabulary →'}
                </button>
              )}
           </div>
        </div>
      </div>
    );
  }

  // --- Level 3: Keyword Identification ---
  if (level === 3) {
    const sentenceData = story.sentenceStructure[currentSentenceIndex];
    const words = sentenceData.text.split(/\s+/); // Better splitting
    const isFinished = keywordStep === 3;

    // Helper to clean word for comparison
    const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

    // Determine target keyword based on current step
    const getTargetKeyword = () => {
        if (keywordStep === 0) return sentenceData.keywords.action;
        if (keywordStep === 1) return sentenceData.keywords.who;
        return sentenceData.keywords.detail;
    };
    const targetKeyword = getTargetKeyword();

    const getStepInfo = () => {
      switch(keywordStep) {
        case 0: return {
          title: "Find the Action (Verb)",
          prompt: "What is happening?",
          color: "text-red-500",
          bg: "bg-red-50",
          border: "border-red-200",
          icon: <Zap className="text-red-500" />
        };
        case 1: return {
          title: "Find the Who (Noun)",
          prompt: "Who is doing it?",
          color: "text-blue-500",
          bg: "bg-blue-50",
          border: "border-blue-200",
          icon: <User className="text-blue-500" />
        };
        case 2: 
          // Dynamic prompt based on Detail Type
          const type = sentenceData.keywords.detailType;
          let promptText = "What is important?";
          let icon = <Star className="text-green-500" />;
          let title = "Find the Detail";

          if (type === 'place') {
            promptText = "Where is it?";
            title = "Find the Place";
            icon = <MapPin className="text-green-500" />;
          } else if (type === 'time') {
            promptText = "When is it?";
            title = "Find the Time";
            icon = <Clock className="text-green-500" />;
          }

          return {
            title: title,
            prompt: promptText,
            color: "text-green-500",
            bg: "bg-green-50",
            border: "border-green-200",
            icon: icon
          };
        default: return {
          title: "Great Job!",
          prompt: "Sentence Complete!",
          color: "text-purple-500",
          bg: "bg-purple-50",
          border: "border-purple-200",
          icon: <CheckCircle className="text-purple-500" />
        };
      }
    };

    const stepInfo = getStepInfo();

    const handleWordClick = (word: string) => {
      if (isFinished) return;

      const normalizedWord = normalize(word);
      const normalizedTarget = normalize(targetKeyword);
      
      // Check if user clicked the correct word for the CURRENT step
      // We check if the clicked word contains the target stem or vice versa
      if (normalizedWord.includes(normalizedTarget) || normalizedTarget.includes(normalizedWord)) {
        // Correct!
        const type = keywordStep === 0 ? 'action' : keywordStep === 1 ? 'who' : sentenceData.keywords.detailType || 'detail';
        setFoundKeywords(prev => [...prev, { word, type }]);
        
        // Move to next step
        if (keywordStep < 2) {
          setKeywordStep(prev => (prev + 1) as any);
        } else {
          setKeywordStep(3); // Go to summary view
        }
      } else {
        // Incorrect - Shake animation
        setShakeWord(word);
        setTimeout(() => setShakeWord(null), 500);
      }
    };

    const nextSentence = () => {
      if (currentSentenceIndex < story.sentenceStructure.length - 1) {
        setCurrentSentenceIndex(prev => prev + 1);
        setKeywordStep(0);
        setFoundKeywords([]);
      } else {
        onLevelComplete();
      }
    };

    return (
      <div className="max-w-4xl mx-auto flex flex-col items-center animate-fade-in px-4">
        <h2 className="text-2xl font-bold text-orange-600 mb-6 comic-font">Step 3: Keyword Detective</h2>
        
        {/* Progress Stepper */}
        <div className="flex w-full max-w-lg justify-between mb-8 relative">
           <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-200 -z-10 rounded-full" />
           {['Action', 'Who', 'Detail'].map((label, idx) => {
             const isCompleted = idx < keywordStep || isFinished;
             const isCurrent = idx === keywordStep && !isFinished;
             
             let colors = "bg-slate-200 text-slate-400"; // default
             if (idx === 0 && (isCompleted || isCurrent)) colors = "bg-red-500 text-white";
             if (idx === 1 && (isCompleted || isCurrent)) colors = "bg-blue-500 text-white";
             if (idx === 2 && (isCompleted || isCurrent)) colors = "bg-green-500 text-white";

             return (
               <div key={idx} className={`flex flex-col items-center transition-all ${isCurrent ? 'scale-110' : ''}`}>
                 <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold shadow-sm ${colors}`}>
                   {isCompleted ? <CheckCircle size={20} /> : idx + 1}
                 </div>
                 <span className={`text-xs font-bold mt-1 ${isCurrent ? 'text-slate-800' : 'text-slate-400'}`}>{label}</span>
               </div>
             );
           })}
        </div>

        {/* Detective Card */}
        <div className={`w-full bg-white rounded-3xl shadow-xl border-b-8 transition-colors duration-500 ${stepInfo.border} overflow-hidden`}>
          
          {/* Instruction Header */}
          <div className={`${stepInfo.bg} p-6 flex flex-col md:flex-row items-center justify-between gap-4 transition-colors duration-500`}>
             <div className="flex items-center gap-3">
               <div className="bg-white p-3 rounded-full shadow-sm">{stepInfo.icon}</div>
               <div className="text-left">
                 <h3 className={`text-sm uppercase tracking-wider font-bold opacity-60 ${stepInfo.color}`}>{stepInfo.title}</h3>
                 <p className={`text-xl md:text-2xl font-bold ${stepInfo.color}`}>{stepInfo.prompt}</p>
               </div>
             </div>
             
             {!isFinished && (
               <div className="hidden md:block bg-white/50 px-4 py-2 rounded-lg text-sm text-slate-600 font-medium">
                 Tap the word in the sentence below ↓
               </div>
             )}
          </div>

          {/* Sentence Display */}
          <div className="p-8 md:p-12 text-center bg-white min-h-[200px] flex items-center justify-center">
             <div className="text-3xl md:text-4xl leading-loose font-medium comic-font flex flex-wrap justify-center gap-x-4 gap-y-6">
               {words.map((word, idx) => {
                 const found = foundKeywords.find(k => k.word === word);
                 const isAction = found?.type === 'action';
                 const isWho = found?.type === 'who';
                 const isDetail = ['detail', 'place', 'time', 'general'].includes(found?.type || '');

                 // If finished, fade out non-keywords
                 const isFaded = isFinished && !found;

                 return (
                   <span
                     key={idx}
                     onClick={() => handleWordClick(word)}
                     className={`
                       relative px-3 py-1 rounded-xl transition-all duration-300
                       ${shakeWord === word ? 'animate-shake bg-red-100' : ''}
                       ${isFinished && !found ? 'opacity-20 scale-90 blur-[1px]' : 'opacity-100'}
                       ${!found && !isFinished ? 'cursor-pointer hover:bg-slate-100 hover:scale-110 active:scale-95' : ''}
                       ${isAction ? 'bg-red-100 text-red-600 font-bold scale-110 shadow-sm border-2 border-red-200' : ''}
                       ${isWho ? 'bg-blue-100 text-blue-600 font-bold scale-110 shadow-sm border-2 border-blue-200' : ''}
                       ${isDetail ? 'bg-green-100 text-green-600 font-bold scale-110 shadow-sm border-2 border-green-200' : ''}
                     `}
                   >
                     {word}
                     {/* Label badge for found words */}
                     {found && (
                       <span className={`
                         absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full text-white shadow-sm whitespace-nowrap
                         ${isAction ? 'bg-red-500' : isWho ? 'bg-blue-500' : 'bg-green-500'}
                       `}>
                         {found.type}
                       </span>
                     )}
                   </span>
                 );
               })}
             </div>
          </div>
        </div>

        {/* Feedback / Next Button Area */}
        <div className="mt-8 h-20 w-full flex justify-center items-center">
          {isFinished ? (
            <div className="flex flex-col items-center animate-fade-in">
              <p className="text-slate-500 mb-4 font-medium">See? These 3 words tell the whole story!</p>
              <button
                onClick={nextSentence}
                className="bg-orange-500 hover:bg-orange-600 text-white text-xl font-bold py-3 px-10 rounded-full shadow-xl transition-all hover:scale-105 flex items-center gap-2"
              >
                Next Sentence <ArrowRight />
              </button>
            </div>
          ) : (
             <p className="text-slate-400 italic animate-pulse">
               {keywordStep === 0 && "Hint: Look for the action verb (run, eat, play)..."}
               {keywordStep === 1 && "Hint: Look for the person or thing doing it..."}
               {keywordStep === 2 && "Hint: Look for the place, time, or feeling..."}
             </p>
          )}
        </div>
      </div>
    );
  }

  return null;
};
