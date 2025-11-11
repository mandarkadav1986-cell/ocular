import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { PdfIcon, SendIcon, SpinnerIcon } from './icons';

// Declare global variables from CDN scripts to satisfy TypeScript
declare const jspdf: any;
declare const html2canvas: any;

interface ReportDisplayProps {
  report: string | null;
  isLoading: boolean;
  error: string | null;
  chatHistory: ChatMessage[];
  isChatting: boolean;
  onSendMessage: (message: string) => void;
}

const ReportSkeleton: React.FC = () => (
  <div className="animate-pulse space-y-4">
    <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/3"></div>
    <div className="space-y-2">
      <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded"></div>
      <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-5/6"></div>
    </div>
    <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/4 pt-4"></div>
    <div className="space-y-2">
      <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded"></div>
      <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-4/6"></div>
    </div>
     <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/4 pt-4"></div>
    <div className="space-y-2">
      <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-5/6"></div>
      <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded"></div>
       <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-4/6"></div>
    </div>
  </div>
);

const FormattedReport: React.FC<{ report: string }> = ({ report }) => {
  // Simple markdown-like formatting
  const formattedText = report
    .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-slate-800 dark:text-slate-100">$1</strong>') // Bold
    .replace(/\n/g, '<br />'); // Newlines

  return (
    <div
      id="report-content"
      className="prose prose-slate dark:prose-invert max-w-none text-slate-600 dark:text-slate-300"
      dangerouslySetInnerHTML={{ __html: formattedText }}
    />
  );
};


export const ReportDisplay: React.FC<ReportDisplayProps> = ({ report, isLoading, error, chatHistory, isChatting, onSendMessage }) => {
  const [input, setInput] = useState('');
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [chatHistory, isChatting, report]);

  const handleExportPdf = async () => {
    const reportElement = document.getElementById('report-content');
    if (!reportElement) return;

    try {
      const { jsPDF } = jspdf;
      const canvas = await html2canvas(reportElement, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      
      const pdf = new jsPDF({
        orientation: 'p',
        unit: 'px',
        format: [canvas.width + 40, canvas.height + 40]
      });
      
      pdf.addImage(imgData, 'PNG', 20, 20, canvas.width, canvas.height);
      pdf.save('Ocularysis_AI_Report.pdf');
    } catch (e) {
      console.error("Failed to generate PDF:", e);
      alert("Could not generate PDF. Please try again.");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isChatting) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  const renderContent = () => {
    if (isLoading) {
      return <ReportSkeleton />;
    }
    if (error) {
      return (
        <div className="text-center text-red-500 bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">
          <h3 className="font-semibold">Analysis Failed</h3>
          <p>{error}</p>
        </div>
      );
    }
    if (report) {
      return <FormattedReport report={report} />;
    }
    return (
       <div className="text-center text-slate-500 dark:text-slate-400 h-full flex flex-col justify-center items-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="w-16 h-16 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <h3 className="text-lg font-medium text-slate-700 dark:text-slate-200">Analysis Report</h3>
        <p>The generated report will be displayed here.</p>
      </div>
    );
  };
  
  return (
    <div className="w-full h-full flex flex-col">
      <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-200 dark:border-slate-700 flex-shrink-0">
        <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">
          AI Analysis Report
        </h2>
        {report && !isLoading && (
          <button
            onClick={handleExportPdf}
            className="inline-flex items-center px-3 py-1.5 border border-slate-300 dark:border-slate-600 text-sm font-medium rounded-md text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-800"
          >
            <PdfIcon className="h-4 w-4 mr-2" />
            Export PDF
          </button>
        )}
      </div>
      
      <div ref={scrollContainerRef} className="flex-grow overflow-y-auto pr-2 pb-4">
        {renderContent()}

        {report && chatHistory.length > 0 && (
          <div className="mt-6 border-t border-slate-200 dark:border-slate-700 pt-4">
            <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-4">Discussion</h3>
            <div className="space-y-4">
              {chatHistory.map((msg, index) => (
                <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-xl p-3 rounded-xl ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100'}`}>
                    <p className="text-sm" style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {isChatting && chatHistory[chatHistory.length - 1]?.role === 'user' && (
           <div className="flex justify-start mt-4">
             <div className="max-w-md p-3 rounded-xl bg-slate-200 dark:bg-slate-700">
               <div className="flex items-center space-x-2">
                 <div className="w-2 h-2 bg-slate-500 rounded-full animate-pulse"></div>
                 <div className="w-2 h-2 bg-slate-500 rounded-full animate-pulse [animation-delay:0.2s]"></div>
                 <div className="w-2 h-2 bg-slate-500 rounded-full animate-pulse [animation-delay:0.4s]"></div>
               </div>
             </div>
           </div>
        )}
      </div>
      
      {report && !error && !isLoading && (
        <form onSubmit={handleSubmit} className="mt-auto flex-shrink-0 flex items-center space-x-2 border-t border-slate-200 dark:border-slate-700 pt-4">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a follow-up question..."
            className="flex-grow block w-full rounded-md border-slate-300 dark:border-slate-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-slate-700 dark:text-slate-100 disabled:opacity-50"
            disabled={isChatting}
            aria-label="Chat input"
          />
          <button
            type="submit"
            disabled={!input.trim() || isChatting}
            className="inline-flex items-center justify-center p-2.5 border border-transparent rounded-full shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-slate-400 dark:focus:ring-offset-slate-800"
            aria-label="Send message"
          >
            {isChatting ? <SpinnerIcon className="w-5 h-5 animate-spin" /> : <SendIcon className="w-5 h-5" />}
          </button>
        </form>
      )}
    </div>
  );
};