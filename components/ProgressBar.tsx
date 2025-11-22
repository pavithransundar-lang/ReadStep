import React from 'react';
import { AppState } from '../types';
import { CheckCircle2, Circle, Lock } from 'lucide-react';

interface ProgressBarProps {
  currentState: AppState;
}

const steps = [
  { id: AppState.LEVEL_1_ORIENTATION, label: 'Level 1: Read & Track' },
  { id: AppState.LEVEL_2_SEQUENCING, label: 'Level 2: Sequence' },
  { id: AppState.LEVEL_3_COMPREHENSION, label: 'Level 3: Questions' },
];

export const ProgressBar: React.FC<ProgressBarProps> = ({ currentState }) => {
  const getStatus = (stepId: AppState) => {
    const stateOrder = [
      AppState.IDLE, 
      AppState.GENERATING,
      AppState.LEVEL_1_ORIENTATION, 
      AppState.LEVEL_2_SEQUENCING, 
      AppState.LEVEL_3_COMPREHENSION,
      AppState.COMPLETE
    ];
    
    const currentIndex = stateOrder.indexOf(currentState);
    const stepIndex = stateOrder.indexOf(stepId);

    if (currentIndex > stepIndex) return 'completed';
    if (currentIndex === stepIndex) return 'active';
    return 'locked';
  };

  return (
    <div className="w-full max-w-3xl mx-auto mb-8 px-4">
      <div className="flex justify-between items-center relative">
        {/* Connecting Line */}
        <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-200 -z-10 rounded-full" />
        
        {steps.map((step) => {
          const status = getStatus(step.id);
          return (
            <div key={step.id} className="flex flex-col items-center gap-2 bg-slate-50 px-2">
              <div className={`
                w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300
                ${status === 'completed' ? 'bg-green-500 border-green-500 text-white' : ''}
                ${status === 'active' ? 'bg-blue-600 border-blue-600 text-white scale-110 shadow-lg' : ''}
                ${status === 'locked' ? 'bg-white border-slate-300 text-slate-300' : ''}
              `}>
                {status === 'completed' && <CheckCircle2 size={20} />}
                {status === 'active' && <Circle size={20} fill="currentColor" className="text-white" />}
                {status === 'locked' && <Lock size={16} />}
              </div>
              <span className={`text-xs font-bold ${status === 'active' ? 'text-blue-600' : 'text-slate-400'}`}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};