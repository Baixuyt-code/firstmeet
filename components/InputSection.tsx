import React from 'react';
import { Tone, AspectRatio, ImageSize, GlobalSettings } from '../types';

interface InputSectionProps {
  idea: string;
  setIdea: (val: string) => void;
  tone: Tone;
  setTone: (val: Tone) => void;
  settings: GlobalSettings;
  setSettings: (val: GlobalSettings) => void;
  onGenerate: () => void;
  isGenerating: boolean;
}

const InputSection: React.FC<InputSectionProps> = ({
  idea,
  setIdea,
  tone,
  setTone,
  settings,
  setSettings,
  onGenerate,
  isGenerating
}) => {
  return (
    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 shadow-xl mb-8">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Main Input */}
        <div className="md:col-span-8 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              What's your post about?
            </label>
            <textarea
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="e.g., Launching a new eco-friendly coffee mug made from recycled bamboo..."
              className="w-full h-32 bg-slate-900 border border-slate-700 rounded-lg p-4 text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
            />
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Tone of Voice
              </label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value as Tone)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                {Object.values(Tone).map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            
            <div className="flex-1">
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Image Quality (Size)
              </label>
              <select
                value={settings.imageSize}
                onChange={(e) => setSettings({ ...settings, imageSize: e.target.value as ImageSize })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                {Object.values(ImageSize).map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Sidebar Controls */}
        <div className="md:col-span-4 flex flex-col justify-between space-y-6">
           <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700/50">
             <div className="flex items-center justify-between mb-2">
               <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                 Image Aspect Ratio
               </label>
               <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full">Pro</span>
             </div>
             <p className="text-xs text-slate-500 mb-3">
               Default behavior is auto-optimized per platform. Select an override below.
             </p>
             <select
                value={settings.customAspectRatio || 'AUTO'}
                onChange={(e) => {
                  const val = e.target.value;
                  setSettings({ 
                    ...settings, 
                    customAspectRatio: val === 'AUTO' ? undefined : val as AspectRatio 
                  });
                }}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-sm text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="AUTO">Auto (Optimal for Platform)</option>
                {Object.values(AspectRatio).map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
           </div>

           <button
            onClick={onGenerate}
            disabled={isGenerating || !idea.trim()}
            className={`w-full py-4 rounded-lg font-bold text-lg shadow-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] 
              ${isGenerating || !idea.trim() 
                ? 'bg-slate-700 text-slate-400 cursor-not-allowed' 
                : 'bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white hover:shadow-indigo-500/25'
              }`}
           >
             {isGenerating ? (
               <div className="flex items-center justify-center gap-2">
                 <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                   <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                   <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                 </svg>
                 Creating Campaign...
               </div>
             ) : (
               'Generate Campaign'
             )}
           </button>
        </div>
      </div>
    </div>
  );
};

export default InputSection;
