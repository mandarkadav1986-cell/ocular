import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { ReportDisplay } from './components/ReportDisplay';
import { ApiKeyModal } from './components/ApiKeyModal';
import { analyzeOphthalmicImage, buildInitialPrompt, fileToGenerativePart } from './services/geminiService';
import { useApiKey } from './hooks/useApiKey';
import { ScanType, ChatMessage } from './types';
import { GoogleGenAI, Chat } from "@google/genai";

const App: React.FC = () => {
  const { apiKey, isKeyLoaded } = useApiKey();
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [scanType, setScanType] = useState<ScanType>(ScanType.OCT);
  const [report, setReport] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Chat state
  const [chat, setChat] = useState<Chat | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isChatting, setIsChatting] = useState<boolean>(false);

  const handleAnalysis = useCallback(async () => {
    if (!imageFile) {
      setError('Please upload an image first.');
      return;
    }
    if (!apiKey) {
      setError('Please set your Gemini API key first.');
      setIsApiKeyModalOpen(true);
      return;
    }

    setIsLoading(true);
    setError(null);
    setReport(null);
    setChat(null);
    setChatHistory([]);

    try {
      const generatedReport = await analyzeOphthalmicImage(imageFile, scanType, apiKey);
      setReport(generatedReport);

      // Initialize chat session
      const ai = new GoogleGenAI({ apiKey });

      const imagePart = await fileToGenerativePart(imageFile);
      const promptText = buildInitialPrompt(scanType);

      const initialHistory = [
        { role: "user", parts: [imagePart, {text: promptText}] },
        { role: "model", parts: [{text: generatedReport}] },
      ];

      const newChat = ai.chats.create({
        model: 'gemini-2.5-flash',
        history: initialHistory
      });
      setChat(newChat);

    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred during analysis.');
    } finally {
      setIsLoading(false);
    }
  }, [imageFile, scanType, apiKey]);

  const handleSendMessage = useCallback(async (message: string) => {
    if (!chat) return;

    setChatHistory(prev => [...prev, { role: 'user', text: message }]);
    setIsChatting(true);

    try {
      const responseStream = await chat.sendMessageStream({ message });
      
      let currentResponse = "";
      setChatHistory(prev => [...prev, { role: 'model', text: "" }]);

      for await (const chunk of responseStream) {
        currentResponse += chunk.text;
        setChatHistory(prev => {
            const newHistory = [...prev];
            const lastMessage = newHistory[newHistory.length - 1];
            if (lastMessage.role === 'model') {
                lastMessage.text = currentResponse;
            }
            return newHistory;
        });
      }

    } catch (err) {
      console.error(err);
      const errorMessage = "Sorry, I encountered an error. Please try again.";
      setChatHistory(prev => {
        const newHistory = [...prev];
        const lastMessage = newHistory[newHistory.length - 1];
        if (lastMessage.role === 'model') {
            lastMessage.text = errorMessage;
        } else {
            newHistory.push({ role: 'model', text: errorMessage });
        }
        return newHistory;
      });
    } finally {
      setIsChatting(false);
    }
  }, [chat]);


  const handleImageUpload = (file: File | null) => {
    setImageFile(file);
    setReport(null);
    setError(null);
    setChat(null);
    setChatHistory([]);
  }
  
  if (!isKeyLoaded) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex items-center justify-center">
        {/* You can add a loading spinner here for better UX */}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-sans">
      <Header onApiKeyClick={() => setIsApiKeyModalOpen(true)} isApiKeySet={!!apiKey} />
      <ApiKeyModal isOpen={isApiKeyModalOpen} onClose={() => setIsApiKeyModalOpen(false)} />
      
      <main className="container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700">
            <ImageUploader
              onImageUpload={handleImageUpload}
              scanType={scanType}
              onScanTypeChange={setScanType}
              onAnalyze={handleAnalysis}
              isAnalyzing={isLoading}
              isApiKeySet={!!apiKey}
            />
          </div>
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 min-h-[500px] lg:min-h-0 flex flex-col">
            <ReportDisplay
              report={report}
              isLoading={isLoading}
              error={error}
              chatHistory={chatHistory}
              isChatting={isChatting}
              onSendMessage={handleSendMessage}
            />
          </div>
        </div>
        <footer className="text-center mt-8 text-slate-500 dark:text-slate-400 text-sm">
          <p>Ocularysis AI &copy; 2024. For investigational and educational use only.</p>
        </footer>
      </main>
    </div>
  );
};

export default App;
