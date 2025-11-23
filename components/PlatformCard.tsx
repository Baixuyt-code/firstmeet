import React from 'react';
import { SocialPostData, GeneratedImageResult } from '../types';

interface PlatformCardProps {
  platformName: string;
  icon: React.ReactNode;
  data: SocialPostData | null;
  imageState: GeneratedImageResult;
  onRegenerateImage: () => void;
  color: string;
}

const PlatformCard: React.FC<PlatformCardProps> = ({ 
  platformName, 
  icon, 
  data, 
  imageState, 
  onRegenerateImage,
  color
}) => {
  const handleCopy = () => {
    if (data?.text) {
      navigator.clipboard.writeText(data.text);
    }
  };

  const handleDownload = () => {
    if (imageState.imageUrl) {
      const link = document.createElement('a');
      link.href = imageState.imageUrl;
      link.download = `${platformName.toLowerCase()}_post.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className={`bg-slate-800 rounded-xl border border-slate-700 overflow-hidden flex flex-col h-full shadow-lg hover:shadow-xl transition-shadow duration-300`}>
      {/* Header */}
      <div className={`p-4 ${color} flex items-center justify-between`}>
        <div className="flex items-center gap-2 font-bold text-white">
          {icon}
          <span>{platformName}</span>
        </div>
      </div>

      {/* Content Body */}
      <div className="p-4 flex flex-col flex-grow gap-4">
        {/* Text Section */}
        <div className="flex-1 min-h-[120px]">
          <label className="text-xs text-slate-400 uppercase font-semibold tracking-wider mb-2 block">
            Generated Caption
          </label>
          {data ? (
            <div className="relative group">
              <textarea 
                className="w-full h-32 bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm text-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                value={data.text}
                readOnly
              />
              <button 
                onClick={handleCopy}
                className="absolute top-2 right-2 p-1.5 bg-slate-800 rounded-md text-slate-400 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity border border-slate-600"
                title="Copy text"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </button>
            </div>
          ) : (
            <div className="w-full h-32 bg-slate-900/50 rounded-lg animate-pulse flex items-center justify-center">
              <span className="text-slate-600 text-sm">Waiting for input...</span>
            </div>
          )}
        </div>

        {/* Image Section */}
        <div className="mt-auto">
          <div className="flex justify-between items-center mb-2">
            <label className="text-xs text-slate-400 uppercase font-semibold tracking-wider">
              Visual Asset
            </label>
            {data && !imageState.loading && !imageState.imageUrl && (
              <button 
                onClick={onRegenerateImage}
                className="text-xs text-blue-400 hover:text-blue-300 underline"
              >
                Retry Image
              </button>
            )}
          </div>
          
          <div className="relative w-full aspect-square bg-slate-900 rounded-lg border border-slate-700 overflow-hidden flex items-center justify-center group">
            {imageState.loading ? (
              <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-xs text-blue-400 animate-pulse">Generating 3 Pro Image...</span>
              </div>
            ) : imageState.imageUrl ? (
              <>
                <img 
                  src={imageState.imageUrl} 
                  alt={`${platformName} asset`} 
                  className="w-full h-full object-contain"
                />
                {/* Image Overlay Actions */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <button 
                    onClick={handleDownload}
                    className="p-2 bg-white rounded-full text-slate-900 hover:bg-blue-50 transition-colors"
                    title="Download Image"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                  </button>
                  <button 
                    onClick={() => window.open(imageState.imageUrl!, '_blank')}
                    className="p-2 bg-slate-700/80 rounded-full text-white hover:bg-slate-600 transition-colors"
                    title="View Full Size"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </button>
                </div>
              </>
            ) : (
              <span className="text-slate-600 text-xs text-center px-4">
                {imageState.error ? 'Generation Failed' : 'Image will appear here'}
              </span>
            )}
          </div>
          {data && (
            <p className="mt-2 text-[10px] text-slate-500 line-clamp-2" title={data.imagePrompt}>
              Prompt: {data.imagePrompt}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default PlatformCard;
