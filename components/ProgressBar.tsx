import React from 'react';
import { AppState, Week } from '../types';
import { CheckCircle2, Circle, Lock } from 'lucide-react';

interface ProgressBarProps {
  currentState: AppState;
  currentWeek: Week;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ currentState, currentWeek }) => {
  
  const getSteps = (week: Week) => {
    switch (week) {
      case Week.ONE:
        return [
          { id: AppState.LEVEL_1_ORIENTATION, label: 'L1: Track' },
          { id: AppState.LEVEL_2_SEQUENCING, label: 'L2: Sequence' },
          { id: AppState.LEVEL_3_COMPREHENSION, label: 'L3: Questions' },
        ];
      case Week.TWO:
        return [
          { id: AppState.WEEK_2_LEVEL_1, label: 'L1: Words' },
          { id: AppState.WEEK_2_LEVEL_2, label: 'L2: Vocab' },
          { id: AppState.WEEK_2_LEVEL_3, label: 'L3: Keywords' },
        ];
      case Week.THREE:
        return [
          { id: AppState.WEEK_3_LEVEL_1, label: 'L1: Main Idea' },
          { id: AppState.WEEK_3_LEVEL_2, label: 'L2: Details' },
          { id: AppState.WEEK_3_LEVEL_3, label: 'L3: 4-WH' },
        ];
      default: return [];
    }
  };

  const steps = getSteps(currentWeek);

  const getStatus = (stepId: AppState) => {
    // Map states to a linear progress number 0-4
    const stateMap: Record<string, number> = {
      [AppState.IDLE]: 0,
      [AppState.GENERATING]: 0.5,
      // Week 1
      [AppState.LEVEL_1_ORIENTATION]: 1,
      [AppState.LEVEL_2_SEQUENCING]: 2,
      [AppState.LEVEL_3_COMPREHENSION]: 3,
      // Week 2
      [AppState.WEEK_2_LEVEL_1]: 1,
      [AppState.WEEK_2_LEVEL_2]: 2,
      [AppState.WEEK_2_LEVEL_3]: 3,
      // Week 3
      [AppState.WEEK_3_LEVEL_1]: 1,
      [AppState.WEEK_3_LEVEL_2]: 2,
      [AppState.WEEK_3_LEVEL_3]: 3,
      
      [AppState.COMPLETE]: 4
    };

    const currentProgress = stateMap[currentState] || 0;
    const stepProgress = stateMap[stepId] || 0;

    if (currentProgress > stepProgress) return 'completed';
    if (currentProgress === stepProgress) return 'active';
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
            <div key={step.id} className="flex flex-col items-center gap-2 bg-slate-50 px-2 min-w-[80px]">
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
