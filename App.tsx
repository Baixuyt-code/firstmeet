import React, { useState, useEffect } from 'react';
import { Tone, GeneratedContent, ImageSize, GeneratedImageResult, GlobalSettings, AspectRatio } from './types';
import InputSection from './components/InputSection';
import PlatformCard from './components/PlatformCard';
import { generateTextContent, generateImage } from './services/gemini';

// Icons
const LinkedInIcon = () => (
  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
);

const TwitterIcon = () => (
  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);

const InstagramIcon = () => (
  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.073-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.163 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
  </svg>
);

const App: React.FC = () => {
  const [apiKeySelected, setApiKeySelected] = useState<boolean>(false);
  const [idea, setIdea] = useState<string>('');
  const [tone, setTone] = useState<Tone>(Tone.PROFESSIONAL);
  const [settings, setSettings] = useState<GlobalSettings>({
    imageSize: ImageSize.ONE_K,
    customAspectRatio: undefined
  });
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<GeneratedContent | null>(null);
  
  // Image states
  const [linkedinImg, setLinkedinImg] = useState<GeneratedImageResult>({ loading: false, imageUrl: null });
  const [twitterImg, setTwitterImg] = useState<GeneratedImageResult>({ loading: false, imageUrl: null });
  const [instagramImg, setInstagramImg] = useState<GeneratedImageResult>({ loading: false, imageUrl: null });

  // Initial API Key Check
  useEffect(() => {
    const checkApiKey = async () => {
      if ((window as any).aistudio) {
        const hasKey = await (window as any).aistudio.hasSelectedApiKey();
        setApiKeySelected(hasKey);
      } else {
        // Fallback for development if not in AI Studio environment
        setApiKeySelected(true); 
      }
    };
    checkApiKey();
  }, []);

  const handleSelectKey = async () => {
    if ((window as any).aistudio) {
      try {
        await (window as any).aistudio.openSelectKey();
        // Assume success if no error, but checking again is safer if possible
        const hasKey = await (window as any).aistudio.hasSelectedApiKey();
        setApiKeySelected(hasKey);
      } catch (err) {
        console.error("Key selection failed or cancelled", err);
        // If error suggests "Requested entity was not found", we should prompt again.
        // For now, we rely on the button remaining visible if hasKey is false.
      }
    }
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setLinkedinImg({ loading: true, imageUrl: null });
    setTwitterImg({ loading: true, imageUrl: null });
    setInstagramImg({ loading: true, imageUrl: null });
    setGeneratedContent(null);

    try {
      // 1. Generate Text Content
      const content = await generateTextContent(idea, tone);
      setGeneratedContent(content);
      
      // 2. Trigger Image Generations in Parallel
      // Note: We use the content's suggested aspect ratio unless the user set a global override
      const liRatio = settings.customAspectRatio || content.linkedin.suggestedAspectRatio || AspectRatio.SQUARE;
      const twRatio = settings.customAspectRatio || content.twitter.suggestedAspectRatio || AspectRatio.LANDSCAPE_16_9;
      const igRatio = settings.customAspectRatio || content.instagram.suggestedAspectRatio || AspectRatio.PORTRAIT_3_4;

      // Handle LinkedIn Image
      generateImage(content.linkedin.imagePrompt, liRatio as AspectRatio, settings.imageSize)
        .then(url => setLinkedinImg({ loading: false, imageUrl: url }))
        .catch(err => {
          if (err.toString().includes("Requested entity was not found")) {
            setApiKeySelected(false);
          }
          setLinkedinImg({ loading: false, imageUrl: null, error: err.message })
        });

      // Handle Twitter Image
      generateImage(content.twitter.imagePrompt, twRatio as AspectRatio, settings.imageSize)
        .then(url => setTwitterImg({ loading: false, imageUrl: url }))
        .catch(err => {
          if (err.toString().includes("Requested entity was not found")) {
            setApiKeySelected(false);
          }
          setTwitterImg({ loading: false, imageUrl: null, error: err.message })
        });

      // Handle Instagram Image
      generateImage(content.instagram.imagePrompt, igRatio as AspectRatio, settings.imageSize)
        .then(url => setInstagramImg({ loading: false, imageUrl: url }))
        .catch(err => {
          if (err.toString().includes("Requested entity was not found")) {
            setApiKeySelected(false);
          }
          setInstagramImg({ loading: false, imageUrl: null, error: err.message })
        });

    } catch (error: any) {
      console.error("Workflow failed", error);
      if (error.toString().includes("Requested entity was not found")) {
        setApiKeySelected(false);
      } else {
        alert("Failed to generate content. Please try again.");
      }
      setLinkedinImg({ loading: false, imageUrl: null });
      setTwitterImg({ loading: false, imageUrl: null });
      setInstagramImg({ loading: false, imageUrl: null });
    } finally {
      setIsGenerating(false);
    }
  };

  const retryImage = (platform: 'linkedin' | 'twitter' | 'instagram') => {
    if (!generatedContent) return;
    
    let prompt = '';
    let ratio: AspectRatio = AspectRatio.SQUARE;
    let setter: any;

    if (platform === 'linkedin') {
      prompt = generatedContent.linkedin.imagePrompt;
      ratio = settings.customAspectRatio || generatedContent.linkedin.suggestedAspectRatio as AspectRatio;
      setter = setLinkedinImg;
    } else if (platform === 'twitter') {
      prompt = generatedContent.twitter.imagePrompt;
      ratio = settings.customAspectRatio || generatedContent.twitter.suggestedAspectRatio as AspectRatio;
      setter = setTwitterImg;
    } else {
      prompt = generatedContent.instagram.imagePrompt;
      ratio = settings.customAspectRatio || generatedContent.instagram.suggestedAspectRatio as AspectRatio;
      setter = setInstagramImg;
    }

    setter({ loading: true, imageUrl: null });
    generateImage(prompt, ratio, settings.imageSize)
      .then(url => setter({ loading: false, imageUrl: url }))
      .catch(err => {
        if (err.toString().includes("Requested entity was not found")) {
          setApiKeySelected(false);
        }
        setter({ loading: false, imageUrl: null, error: err.message })
      });
  };

  if (!apiKeySelected) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-800 p-8 rounded-2xl border border-slate-700 text-center shadow-2xl">
          <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full mx-auto mb-6 flex items-center justify-center">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white mb-3">API Key Required</h1>
          <p className="text-slate-400 mb-6">
            To generate high-quality images with the Gemini 3 Pro model (Nano Banana Pro), you need to select a paid API key.
          </p>
          <button 
            onClick={handleSelectKey}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-semibold transition-colors"
          >
            Select API Key
          </button>
          <div className="mt-4 text-xs text-slate-500">
            <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="underline hover:text-indigo-400">
              Billing Information
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        
        {/* Header */}
        <header className="mb-10 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 mb-4 tracking-tight">
            Social OmniGen
          </h1>
          <p className="text-slate-400 max-w-2xl mx-auto text-lg">
            Create tailored campaigns for every platform in seconds. Powered by Gemini 2.5 Flash & 3 Pro Image.
          </p>
        </header>

        {/* Input Section */}
        <InputSection 
          idea={idea}
          setIdea={setIdea}
          tone={tone}
          setTone={setTone}
          settings={settings}
          setSettings={setSettings}
          onGenerate={handleGenerate}
          isGenerating={isGenerating}
        />

        {/* Results Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <PlatformCard 
            platformName="LinkedIn"
            icon={<LinkedInIcon />}
            color="bg-[#0077b5]"
            data={generatedContent?.linkedin || null}
            imageState={linkedinImg}
            onRegenerateImage={() => retryImage('linkedin')}
          />
          <PlatformCard 
            platformName="Twitter / X"
            icon={<TwitterIcon />}
            color="bg-black"
            data={generatedContent?.twitter || null}
            imageState={twitterImg}
            onRegenerateImage={() => retryImage('twitter')}
          />
          <PlatformCard 
            platformName="Instagram"
            icon={<InstagramIcon />}
            color="bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500"
            data={generatedContent?.instagram || null}
            imageState={instagramImg}
            onRegenerateImage={() => retryImage('instagram')}
          />
        </div>

        {/* Footer */}
        <footer className="mt-16 text-center text-slate-600 text-sm">
          <p>Powered by Google Gemini Models: Flash 2.5 & Pro 3 Image Preview (Nano Banana Pro)</p>
        </footer>

      </div>
    </div>
  );
};

export default App;