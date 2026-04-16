
import React from 'react';
import { DialogueSegment, Emotion } from '../types';
import { EMOTION_COLORS, EMOTION_LABELS } from '../constants';
import { Clock, UserCircle, Headset, Quote } from 'lucide-react';

interface TranscriptProps {
  segments: DialogueSegment[];
  activeTimestamp: number;
}

const Transcript: React.FC<TranscriptProps> = ({ segments, activeTimestamp }) => {
  return (
    <div className="flex flex-col h-full bg-white border border-slate-200 rounded-[2rem] overflow-hidden shadow-sm">
      <div className="px-8 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <h3 className="font-bold text-slate-800 flex items-center gap-2">
          <Quote size={20} className="text-indigo-500" />
          通话转写明细
        </h3>
        <div className="flex gap-6 text-[10px] font-black uppercase tracking-widest text-slate-400">
          <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-indigo-500"></span>坐席发话</span>
          <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-emerald-500"></span>客户发话</span>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar bg-white">
        {segments.map((segment) => (
          <div 
            key={segment.id} 
            className={`flex gap-6 ${segment.speaker === 'agent' ? 'flex-row' : 'flex-row-reverse'}`}
          >
            <div className={`shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm ${segment.speaker === 'agent' ? 'bg-indigo-600 text-white' : 'bg-emerald-500 text-white'}`}>
              {segment.speaker === 'agent' ? <Headset size={20}/> : <UserCircle size={20}/>}
            </div>
            
            <div className={`max-w-[70%] ${segment.speaker === 'agent' ? 'items-start' : 'items-end'} flex flex-col`}>
              <div className="flex items-center gap-3 mb-2 px-1">
                <span className="text-xs font-mono font-bold text-slate-400">
                  {formatTime(segment.start)}
                </span>
                <span 
                  className="text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-tight" 
                  style={{ backgroundColor: `${EMOTION_COLORS[segment.emotion]}15`, color: EMOTION_COLORS[segment.emotion] }}
                >
                  情绪: {EMOTION_LABELS[segment.emotion]}
                </span>
              </div>
              
              <div className={`p-5 rounded-3xl text-sm leading-relaxed font-medium shadow-sm border ${
                segment.speaker === 'agent' 
                  ? 'bg-indigo-50/50 text-indigo-950 rounded-tl-none border-indigo-100' 
                  : 'bg-emerald-50/50 text-emerald-950 rounded-tr-none border-emerald-100'
              }`}>
                {segment.text}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

export default Transcript;
