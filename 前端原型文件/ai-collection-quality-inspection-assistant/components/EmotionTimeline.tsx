
import React from 'react';
import { DialogueSegment } from '../types';
import { EMOTION_COLORS, EMOTION_LABELS } from '../constants';

interface EmotionTimelineProps {
  segments: DialogueSegment[];
  currentTime: number;
}

const EmotionTimeline: React.FC<EmotionTimelineProps> = ({ segments, currentTime }) => {
  const totalDuration = Math.max(...segments.map(s => s.end), 60);

  return (
    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h4 className="text-sm font-black text-slate-800 uppercase tracking-[0.2em]">情绪波动时序色块</h4>
          <p className="text-[10px] text-slate-400 mt-0.5 font-bold">Emotion Intensity Tracking (LLM Engine)</p>
        </div>
        <div className="flex gap-4">
          {['neutral', 'annoyed', 'angry', 'anxious'].map(e => (
            <div key={e} className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: EMOTION_COLORS[e] }}></div>
              <span className="text-[9px] font-bold text-slate-400 uppercase">{EMOTION_LABELS[e]}</span>
            </div>
          ))}
        </div>
      </div>
      
      <div className="flex-1 flex items-center relative group">
        {/* 背景槽 */}
        <div className="absolute inset-0 bg-slate-50 rounded-2xl h-12 my-auto"></div>
        
        {/* 情绪色块流 */}
        <div className="relative w-full h-12 flex items-center overflow-hidden rounded-2xl shadow-inner">
          {segments.map((segment) => {
            const width = ((segment.end - segment.start) / totalDuration) * 100;
            const left = (segment.start / totalDuration) * 100;
            const isActive = currentTime >= segment.start && currentTime <= segment.end;
            
            return (
              <div
                key={segment.id}
                className="absolute h-full transition-all duration-300 group-hover:opacity-80 hover:!opacity-100 hover:scale-y-110 z-10"
                style={{ 
                  left: `${left}%`, 
                  width: `${width}%`, 
                  backgroundColor: EMOTION_COLORS[segment.emotion],
                  boxShadow: isActive ? `0 0 20px ${EMOTION_COLORS[segment.emotion]}80` : 'none',
                  borderRight: '2px solid rgba(255,255,255,0.2)'
                }}
                title={`${segment.speaker}: ${EMOTION_LABELS[segment.emotion]}`}
              >
                {isActive && (
                   <div className="absolute -top-1 inset-x-0 h-1 bg-white animate-pulse"></div>
                )}
              </div>
            );
          })}
        </div>

        {/* 播放指针 */}
        <div 
          className="absolute h-16 w-0.5 bg-indigo-600 z-20 pointer-events-none transition-all duration-100 ease-linear shadow-xl"
          style={{ left: `${(currentTime / totalDuration) * 100}%` }}
        >
          <div className="absolute -top-1.5 -left-1.5 w-3.5 h-3.5 bg-white border-2 border-indigo-600 rounded-full shadow-lg"></div>
        </div>
      </div>
    </div>
  );
};

export default EmotionTimeline;
