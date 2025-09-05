'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import { useDocumentQuery } from '@/hooks/useDocumentQuery';
import { useDocumentStore } from '@/store/documentStore';
import { useChatStore } from '@/store/chatStore';

export const QuestionForm = () => {
  const [question, setQuestion] = useState('');
  const { queryDocument, isQuerying, queryResult, queryError } =
    useDocumentQuery();
  const documentStore = useDocumentStore();
  const chatStore = useChatStore();

  const activeSessionId = useChatStore((state) => state.activeSessionId);

  const messages = useChatStore((state) => state.messages);
  const messageToRender = useMemo(
    () =>
      messages.filter(
        (message) => message.documentId === documentStore.activeDocumentId,
      ),
    [messages, documentStore.activeDocumentId],
  );
  // Update session ID when we get a response from the backend
  // useEffect(() => {
  //   if (queryResult?.sessionId && queryResult.sessionId !== activeSessionId) {
  //     chatStore.setActiveSessionId(queryResult.sessionId);
  //   }
  // }, [queryResult?.sessionId, activeSessionId, chatStore]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!question.trim() || !documentStore.activeDocumentId) return;

      await queryDocument(
        question.trim(),
        documentStore.activeDocumentId,
        activeSessionId || undefined,
      );
      setQuestion(''); // Clear the input after submitting
    },
    [question, documentStore.activeDocumentId, queryDocument, activeSessionId],
  );

  const handleDocumentChange = useCallback(
    (documentId: string) => {
      documentStore.setActiveDocumentId(documentId || null);
      // Clear session when switching documents
      chatStore.clearSession();
    },
    [documentStore, chatStore],
  );

  const handleNewSession = useCallback(() => {
    chatStore.clearSession();
  }, [chatStore]);

  const isFormDisabled = !documentStore.activeDocumentId || isQuerying;

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Chat with Document
        </h2>
        <p className="text-gray-600">
          {documentStore.dataSources.length > 0
            ? 'Select a document and start a conversation'
            : 'Upload a document first to start chatting'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {documentStore.dataSources.length > 0 && (
          <div>
            <label
              htmlFor="document"
              className="block text-sm font-medium text-black mb-2"
            >
              Select Document
            </label>
            <select
              id="document"
              value={documentStore.activeDocumentId || ''}
              onChange={(e) => handleDocumentChange(e.target.value)}
              className="w-full text-black px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
            >
              <option value="">Choose a document...</option>
              {documentStore.dataSources.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.title}
                </option>
              ))}
            </select>
          </div>
        )}

        {documentStore.activeDocumentId && (
          <div className="flex items-center justify-between">
            <span className="text-sm text-black">
              {activeSessionId ? (
                <>Session ID: {activeSessionId.substring(0, 8)}...</>
              ) : (
                <>
                  New Chat Session - Backend will create session on first query
                </>
              )}
            </span>
            {activeSessionId && (
              <button
                type="button"
                onClick={handleNewSession}
                className="text-sm text-blue-900 hover:text-blue-800 font-medium text-black"
              >
                New Session
              </button>
            )}
          </div>
        )}

        <div className="flex space-x-3">
          <div className="flex-1">
            <textarea
              id="question"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Type your question here..."
              className="w-full text-black px-4 py-3 border border-gray-300 bg-white rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed resize-none text-black"
              rows={2}
              disabled={isFormDisabled}
            />
          </div>
          <button
            type="submit"
            disabled={isFormDisabled || !question.trim()}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-600"
          >
            {isQuerying ? 'Sending...' : 'Send'}
          </button>
        </div>
      </form>

      {/* Chat Messages */}
      {activeSessionId && messageToRender.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-medium text-black mb-4">
            Conversation History
          </h3>
          <div className="space-y-4 max-h-96 overflow-y-auto border border-gray-200 rounded-lg p-4 bg-gray-50">
            {messageToRender.map((message) => (
              <div key={message.id} className="space-y-3">
                {/* User Question */}
                <div className="flex justify-end">
                  <div className="max-w-xs lg:max-w-md px-4 py-2 rounded-lg bg-blue-600 text-white">
                    <p className="text-sm">{message.question}</p>
                    <p className="text-xs text-blue-100 mt-1">
                      {new Date(message.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>

                {/* AI Answer */}
                <div className="flex justify-start">
                  <div className="max-w-xs lg:max-w-md px-4 py-2 rounded-lg bg-white border border-gray-200">
                    <p className="text-sm text-black whitespace-pre-wrap">
                      {message.answer}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(message.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {queryError && (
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
              <p className="text-sm text-red-800">{queryError}</p>
            </div>
          </div>
        </div>
      )}

      {documentStore.dataSources.length === 0 && (
        <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg
                className="h-5 w-5 text-yellow-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h15.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-800">
                Please upload a document first to enable the question form.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
