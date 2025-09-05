'use client';

import { useCallback, useState } from 'react';
import { useFileUpload } from '@/hooks/useFileUpload';
import { useUrlUpload } from '@/hooks/useUrlUpload';

export const FileUploader = () => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadMode, setUploadMode] = useState<'file' | 'url'>('file');
  const [url, setUrl] = useState('');
  const {
    uploadFile,
    isUploading: isFileUploading,
    error: fileError,
    reset: resetFile,
  } = useFileUpload();
  const {
    uploadUrl,
    isUploading: isUrlUploading,
    error: urlError,
    reset: resetUrl,
  } = useUrlUpload();

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);

      const files = Array.from(e.dataTransfer.files);
      if (files.length > 0) {
        uploadFile(files[0]);
      }
    },
    [uploadFile],
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        uploadFile(files[0]);
      }
    },
    [uploadFile],
  );

  const clearError = useCallback(() => {
    if (uploadMode === 'file') {
      resetFile();
    } else {
      resetUrl();
    }
  }, [uploadMode, resetFile, resetUrl]);

  const handleUrlSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (url.trim()) {
        uploadUrl(url.trim());
      }
    },
    [url, uploadUrl],
  );

  const isUploading = isFileUploading || isUrlUploading;
  const error = fileError || urlError;

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Upload Document
        </h2>
        <p className="text-gray-600">
          {uploadMode === 'file'
            ? 'Upload a .txt or .pdf file to get started'
            : 'Enter a URL to upload content from'}
        </p>
      </div>

      {/* Toggle Switch */}
      <div className="mb-6">
        <div className="flex items-center justify-center space-x-4">
          <span
            className={`text-sm font-medium ${uploadMode === 'file' ? 'text-blue-600' : 'text-gray-500'}`}
          >
            File Upload
          </span>
          <button
            type="button"
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
              uploadMode === 'url' ? 'bg-blue-600' : 'bg-gray-200'
            }`}
            onClick={() => {
              setUploadMode(uploadMode === 'file' ? 'url' : 'file');
              clearError();
            }}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                uploadMode === 'url' ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
          <span
            className={`text-sm font-medium ${uploadMode === 'url' ? 'text-blue-600' : 'text-gray-500'}`}
          >
            URL Upload
          </span>
        </div>
      </div>

      {uploadMode === 'file' ? (
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            isDragOver
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-300 hover:border-gray-400'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="space-y-4">
            <div className="mx-auto w-12 h-12 text-gray-400">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                />
              </svg>
            </div>

            <div>
              <p className="text-lg font-medium text-gray-900">
                {isDragOver
                  ? 'Drop your file here'
                  : 'Drag and drop your file here'}
              </p>
              <p className="text-sm text-gray-500 mt-1">or click to browse</p>
            </div>

            <input
              type="file"
              accept=".txt,.pdf"
              onChange={handleFileSelect}
              className="hidden"
              id="file-upload"
              disabled={isUploading}
            />
            <label
              htmlFor="file-upload"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isUploading ? 'Uploading...' : 'Choose File'}
            </label>
          </div>
        </div>
      ) : (
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8">
          <div className="space-y-4">
            <div className="mx-auto w-12 h-12 text-gray-400">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                />
              </svg>
            </div>

            <div>
              <p className="text-lg font-medium text-gray-900 mb-2">
                Enter URL to upload content
              </p>
              <p className="text-sm text-gray-500">
                Paste a URL to extract and process content
              </p>
            </div>

            <form onSubmit={handleUrlSubmit} className="space-y-4">
              <div>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com/document.pdf"
                  className="w-full px-3 text-black py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  disabled={isUploading}
                  required
                />
              </div>
              <button
                type="submit"
                disabled={isUploading || !url.trim()}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isUploading ? 'Processing...' : 'Upload from URL'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* {dataSources.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-medium text-gray-900 mb-3">Uploaded Documents</h3>
          <div className="space-y-3">
            {dataSources.map((doc) => (
              <div 
                key={doc.id} 
                className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                  activeDocumentId === doc.id 
                    ? 'bg-blue-50 border-blue-200' 
                    : 'bg-green-50 border-green-200 hover:bg-green-100'
                }`}
                onClick={() => handleDocumentSelect(doc.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-green-800">{doc.title}</h4>
                      <p className="text-xs text-green-600">
                        Uploaded: {new Date(doc.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  {activeDocumentId === doc.id && (
                    <div className="flex items-center space-x-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        Active
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )} */}

      {error && (
        <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg
                className="h-5 w-5 text-red-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-800">{error.message}</p>
            </div>
            <div className="ml-auto pl-3">
              <button
                onClick={clearError}
                className="text-sm text-red-600 hover:text-red-800 font-medium"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
