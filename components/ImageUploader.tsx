import React, { useState, useCallback, DragEvent } from 'react';
import { ScanType } from '../types';
import { SpinnerIcon } from './icons';

interface ImageUploaderProps {
  onImageUpload: (file: File | null) => void;
  scanType: ScanType;
  onScanTypeChange: (scanType: ScanType) => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
  isApiKeySet: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  onImageUpload,
  scanType,
  onScanTypeChange,
  onAnalyze,
  isAnalyzing,
  isApiKeySet,
}) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const handleFileChange = useCallback((file: File | null) => {
    if (file) {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      setPreviewUrl(URL.createObjectURL(file));
      onImageUpload(file);
    } else {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      setPreviewUrl(null);
      onImageUpload(null);
    }
  }, [onImageUpload, previewUrl]);

  const onFileSelected = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileChange(e.target.files?.[0] || null);
  }, [handleFileChange]);
  
  const handleDrop = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  }, [handleFileChange]);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const analyzeButtonTitle = !isApiKeySet
    ? "Please set your API key first"
    : !previewUrl
    ? "Please upload an image first"
    : "";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">1. Upload Image</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Select or drag-and-drop an ophthalmic scan.</p>
      </div>

      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-colors duration-200 ease-in-out
          ${isDragging ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-slate-300 dark:border-slate-600 hover:border-blue-400'}`}
      >
        <input
          type="file"
          id="file-upload"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          accept="image/png, image/jpeg, image/webp, image/dicom"
          onChange={onFileSelected}
          aria-label="Upload ophthalmic scan"
        />
        {previewUrl ? (
          <div className="relative group">
            <img src={previewUrl} alt="Scan preview" className="mx-auto max-h-60 rounded-md shadow-sm" />
             <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-md">
                <button 
                  onClick={() => document.getElementById('file-upload')?.click()}
                  className="text-white font-semibold py-2 px-4 rounded-lg bg-slate-700 hover:bg-slate-600"
                >
                  Change Image
                </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center space-y-2 text-slate-500 dark:text-slate-400">
             <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p>
              <span className="font-semibold text-blue-600 dark:text-blue-400">Click to upload</span> or drag and drop
            </p>
            <p className="text-xs">PNG, JPG, WEBP, or DICOM</p>
          </div>
        )}
      </div>

      <div>
        <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">2. Select Scan Type</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Specify the type of scan for a more accurate analysis.</p>
        <select
          value={scanType}
          onChange={(e) => onScanTypeChange(e.target.value as ScanType)}
          className="mt-2 block w-full rounded-md border-slate-300 dark:border-slate-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-slate-700 dark:text-slate-100"
          aria-label="Select scan type"
        >
          {Object.values(ScanType).map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      <div>
        <button
          onClick={onAnalyze}
          disabled={!previewUrl || isAnalyzing || !isApiKeySet}
          className="w-full inline-flex justify-center items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-slate-400 disabled:cursor-not-allowed dark:focus:ring-offset-slate-800"
          aria-busy={isAnalyzing}
          title={analyzeButtonTitle}
        >
          {isAnalyzing ? (
            <>
              <SpinnerIcon className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" />
              Analyzing...
            </>
          ) : (
            'Analyze Image'
          )}
        </button>
      </div>
    </div>
  );
};
