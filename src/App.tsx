import React, { useState, useRef } from 'react';
import { Canvas } from './components/Canvas';
import { Toolbar } from './components/Toolbar';
import { ApiSettings } from './components/ApiSettings';
import { ApiKeys, HiggsfieldResponse } from './types';
import { submitEnhanceRequest, checkRequestStatus } from './services/api';
import { Sparkles, Loader2, AlertCircle, Download, ExternalLink } from 'lucide-react';
import { cn } from './utils/cn';

function App() {
  // Canvas State
  const [color, setColor] = useState('#000000');
  const [lineWidth, setLineWidth] = useState(5);
  const [isEraser, setIsEraser] = useState(false);
  const [canUndo, setCanUndo] = useState(false);
  const [triggerClear, setTriggerClear] = useState(0);
  const [triggerUndo, setTriggerUndo] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // API State
  const [apiKeys, setApiKeys] = useState<ApiKeys>({ apiKey: '', apiSecret: '' });
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStatus, setGenerationStatus] = useState<string>('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleEnhance = async () => {
    if (!canvasRef.current) return;
    if (!apiKeys.apiKey || !apiKeys.apiSecret) {
      setError("Please configure your Higgsfield API keys first.");
      return;
    }

    setIsGenerating(true);
    setError(null);
    setGeneratedImage(null);
    setGenerationStatus('Preparing upload...');

    try {
      // 1. Get Base64 Image
      const base64Image = canvasRef.current.toDataURL('image/png');

      // 2. Submit Request
      setGenerationStatus('Submitting to Higgsfield AI...');
      const response = await submitEnhanceRequest(base64Image, apiKeys);
      
      if (response.status === 'queued' || response.status === 'in_progress') {
        const requestId = response.request_id;
        pollStatus(requestId);
      } else if (response.status === 'completed' && response.images) {
        setGeneratedImage(response.images[0].url);
        setIsGenerating(false);
      } else {
        throw new Error(`Unexpected status: ${response.status}`);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || err.message || "Failed to enhance image");
      setIsGenerating(false);
    }
  };

  const pollStatus = async (requestId: string) => {
    const pollInterval = setInterval(async () => {
      try {
        setGenerationStatus('Enhancing your masterpiece...');
        const statusData = await checkRequestStatus(requestId, apiKeys);
        
        if (statusData.status === 'completed' && statusData.images) {
          clearInterval(pollInterval);
          setGeneratedImage(statusData.images[0].url);
          setIsGenerating(false);
          setGenerationStatus('Completed!');
        } else if (statusData.status === 'failed' || statusData.status === 'nsfw') {
          clearInterval(pollInterval);
          setError(`Generation ${statusData.status}: ${statusData.error || 'Unknown error'}`);
          setIsGenerating(false);
        }
        // If queued or in_progress, continue polling
      } catch (err) {
        clearInterval(pollInterval);
        setError("Error checking status");
        setIsGenerating(false);
      }
    }, 2000); // Poll every 2 seconds
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 font-sans text-gray-900">
      <div className="max-w-5xl mx-auto">
        
        {/* Header */}
        <header className="mb-8 text-center space-y-2">
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl">
            Sketch<span className="text-indigo-600">Enhance</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Draw your idea and let AI transform it into an anime masterpiece.
          </p>
        </header>

        {/* Settings */}
        <ApiSettings apiKeys={apiKeys} setApiKeys={setApiKeys} />

        {/* Main Workspace */}
        <div className="grid lg:grid-cols-[1fr_auto] gap-8 items-start">
          
          {/* Left Column: Canvas & Tools */}
          <div className="flex flex-col gap-6 w-full max-w-3xl mx-auto lg:mx-0">
            <Canvas
              width={800}
              height={600}
              color={color}
              lineWidth={lineWidth}
              isEraser={isEraser}
              onHistoryChange={setCanUndo}
              triggerClear={triggerClear}
              triggerUndo={triggerUndo}
              onCanvasReady={(canvas) => (canvasRef.current = canvas)}
            />
            
            <Toolbar
              color={color}
              setColor={setColor}
              lineWidth={lineWidth}
              setLineWidth={setLineWidth}
              isEraser={isEraser}
              setIsEraser={setIsEraser}
              onUndo={() => setTriggerUndo(prev => prev + 1)}
              onClear={() => setTriggerClear(prev => prev + 1)}
              canUndo={canUndo}
            />

            {/* Enhance Button */}
            <div className="flex justify-center mt-4">
              <button
                onClick={handleEnhance}
                disabled={isGenerating}
                className={cn(
                  "group relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white transition-all duration-200 bg-indigo-600 rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600 hover:bg-indigo-700 hover:scale-105 shadow-lg shadow-indigo-200",
                  isGenerating && "opacity-75 cursor-wait"
                )}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    {generationStatus}
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2 animate-pulse" />
                    Enhance ✨
                  </>
                )}
              </button>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3 text-red-700 animate-in fade-in slide-in-from-top-2">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold">Error</h3>
                  <p className="text-sm">{error}</p>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Result */}
          <div className="w-full lg:w-80 flex flex-col gap-4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 min-h-[300px] flex flex-col">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-500" />
                Result
              </h2>
              
              <div className="flex-1 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden relative group">
                {generatedImage ? (
                  <>
                    <img 
                      src={generatedImage} 
                      alt="Enhanced AI Result" 
                      className="w-full h-full object-contain"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-sm">
                      <a 
                        href={generatedImage} 
                        target="_blank" 
                        rel="noreferrer"
                        className="p-2 bg-white rounded-full text-gray-900 hover:bg-gray-100 transition-colors"
                        title="Open full size"
                      >
                        <ExternalLink size={20} />
                      </a>
                    </div>
                  </>
                ) : (
                  <div className="text-center p-6 text-gray-400">
                    {isGenerating ? (
                      <div className="flex flex-col items-center gap-3">
                        <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
                        <span className="text-sm">Processing...</span>
                      </div>
                    ) : (
                      <>
                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Sparkles className="w-6 h-6 text-gray-300" />
                        </div>
                        <p className="text-sm">Enhanced image will appear here</p>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-indigo-50 rounded-xl p-4 border border-indigo-100">
              <h3 className="text-sm font-semibold text-indigo-900 mb-2">Tips for best results</h3>
              <ul className="text-xs text-indigo-700 space-y-1.5 list-disc list-inside">
                <li>Draw clear, closed shapes</li>
                <li>Use colors to guide the AI</li>
                <li>Focus on the main subject</li>
                <li>Don't worry about small details</li>
              </ul>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default App;
