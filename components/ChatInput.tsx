import React, { useState, useEffect } from 'react';
import { SendIcon, MicIcon, StopIcon } from './icons';
import { useVoiceRecognition } from '../hooks/useVoiceRecognition';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  initialValue?: string;
  conversationId: string;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading, initialValue, conversationId }) => {
  const [inputValue, setInputValue] = useState(initialValue || '');

  const handleTranscript = (transcript: string) => {
    setInputValue(prev => prev + transcript);
  };

  const {
    isListening,
    startListening,
    stopListening,
    error: voiceError,
    browserSupportsSpeechRecognition,
  } = useVoiceRecognition(handleTranscript);
  
  useEffect(() => {
    setInputValue(initialValue || '');
  }, [initialValue, conversationId]);
  
  useEffect(() => {
    if (voiceError) {
      console.error(voiceError);
    }
  }, [voiceError]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() && !isLoading) {
      onSendMessage(inputValue);
      setInputValue('');
    }
  };
  
  const handleVoiceButtonClick = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <div className="p-4 bg-gray-900 border-t border-gray-700">
      <form onSubmit={handleSubmit} className="relative">
        <textarea
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="כתוב את הודעתך כאן..."
          className="w-full p-3 pl-24 bg-gray-800 border border-gray-600 rounded-lg resize-none text-gray-200 placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          rows={10}
          disabled={isLoading}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
        />
        <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
          {browserSupportsSpeechRecognition && (
            <button
              type="button"
              onClick={handleVoiceButtonClick}
              className={`p-2 rounded-full ${isListening ? 'bg-red-500 text-white' : 'hover:bg-gray-700 text-gray-300'}`}
              title={isListening ? 'הפסק הקלטה' : 'התחל הקלטה'}
              disabled={isLoading}
            >
              {isListening ? <StopIcon className="w-5 h-5" /> : <MicIcon className="w-5 h-5" />}
            </button>
          )}
          <button
            type="submit"
            className="p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:bg-blue-500 disabled:opacity-50"
            disabled={isLoading || !inputValue.trim()}
            title="שלח"
          >
            <SendIcon className="w-5 h-5" />
          </button>
        </div>
      </form>
      {voiceError && <p className="text-red-500 text-sm mt-1 text-right">{voiceError}</p>}
    </div>
  );
};

export default ChatInput;