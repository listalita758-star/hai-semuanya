
import React, { useState, useCallback } from 'react';
import { editImageWithGemini } from './services/geminiService';
import { AppStatus } from './types';
import { fileToBase64 } from './utils/fileUtils';
import { ImageUploader } from './components/ImageUploader';
import { ImageDisplay } from './components/ImageDisplay';
import { Spinner } from './components/Spinner';
import { ActionButton } from './components/ActionButton';
import { Header } from './components/Header';
import { DownloadIcon, ResetIcon } from './components/IconComponents';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [originalImage, setOriginalImage] = useState<File | null>(null);
  const [originalImagePreview, setOriginalImagePreview] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleImageSelect = useCallback(async (file: File) => {
    setOriginalImage(file);
    const preview = await fileToBase64(file);
    setOriginalImagePreview(preview as string);
    setStatus(AppStatus.IDLE);
    setEditedImage(null);
    setError(null);
  }, []);

  const handleReset = useCallback(() => {
    setStatus(AppStatus.IDLE);
    setOriginalImage(null);
    setOriginalImagePreview(null);
    setEditedImage(null);
    setPrompt('');
    setError(null);
  }, []);

  const handleSubmit = async () => {
    if (!originalImage || !prompt) {
      setError('Please upload an image and provide an editing prompt.');
      return;
    }

    setStatus(AppStatus.PROCESSING);
    setError(null);
    setEditedImage(null);

    try {
      const base64Data = (await fileToBase64(originalImage)).split(',')[1];
      const mimeType = originalImage.type;
      
      const result = await editImageWithGemini(base64Data, mimeType, prompt);
      
      if (result) {
        setEditedImage(`data:${mimeType};base64,${result}`);
        setStatus(AppStatus.SUCCESS);
      } else {
        throw new Error('The AI model did not return an image. Please try a different prompt.');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      console.error(err);
      setError(errorMessage);
      setStatus(AppStatus.ERROR);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center p-4 sm:p-6 lg:p-8 font-sans">
      <div className="w-full max-w-5xl">
        <Header />

        <main className="mt-8 p-6 bg-gray-800/50 rounded-2xl shadow-2xl backdrop-blur-md border border-gray-700">
          {!originalImagePreview ? (
            <ImageUploader onImageSelect={handleImageSelect} />
          ) : (
            <div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ImageDisplay label="Original" imageUrl={originalImagePreview} />
                <div className="flex flex-col items-center justify-center min-h-[300px] bg-gray-900/50 rounded-xl border-2 border-dashed border-gray-600 p-4">
                  {status === AppStatus.PROCESSING && <Spinner />}
                  {status === AppStatus.SUCCESS && editedImage && (
                    <ImageDisplay label="Edited" imageUrl={editedImage} />
                  )}
                  {status === AppStatus.ERROR && (
                     <div className="text-center text-red-400">
                        <p className="font-semibold">Generation Failed</p>
                        <p className="text-sm mt-2">{error}</p>
                     </div>
                  )}
                  {(status === AppStatus.IDLE || status === AppStatus.ERROR) && !editedImage && (
                    <div className="text-center text-gray-400">
                      <p>Your edited image will appear here.</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-6">
                <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-2">
                  Editing Prompt
                </label>
                <textarea
                  id="prompt"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g., 'Add a birthday hat to the cat' or 'Change the background to a sunny beach'"
                  className="w-full h-24 p-3 bg-gray-900 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200 resize-none"
                  disabled={status === AppStatus.PROCESSING}
                />
              </div>
              
              {error && status !== AppStatus.ERROR && (
                <p className="text-red-400 text-sm mt-2">{error}</p>
              )}

              <div className="mt-6 flex flex-col sm:flex-row gap-4">
                <ActionButton
                  onClick={handleSubmit}
                  disabled={!prompt || status === AppStatus.PROCESSING}
                  isLoading={status === AppStatus.PROCESSING}
                >
                  {status === AppStatus.PROCESSING ? 'Generating...' : 'Generate Edit'}
                </ActionButton>
                
                {editedImage && (
                  <a
                    href={editedImage}
                    download={`edited-${originalImage?.name || 'image.png'}`}
                    className="flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-green-500 transition-all duration-200"
                  >
                    <DownloadIcon />
                    Download
                  </a>
                )}

                <button
                  onClick={handleReset}
                  className="flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 bg-gray-600 text-white font-semibold rounded-lg shadow-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-gray-500 transition-all duration-200"
                >
                  <ResetIcon />
                  Start Over
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
