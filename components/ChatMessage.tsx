import React, { useState } from 'react';
import { Message, Role } from '../types';
import { BotIcon, UserIcon, CopyIcon, CheckIcon, VolumeIcon, DownloadIcon } from './icons';

interface ChatMessageProps {
  message: Message;
}

// A simple and safe markdown parser function
const parseMarkdown = (text: string): string => {
  if (!text) return '';
  
  // Escape HTML to prevent XSS before applying our own formatting
  let processedText = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

  processedText = processedText
    // Headings (e.g., #, ##)
    .replace(/^## (.*$)/gim, '<h2 class="text-xl font-semibold my-3">$1</h2>')
    .replace(/^# (.*$)/gim, '<h1 class="text-2xl font-bold my-4">$1</h1>')
    // Bold (*text*)
    .replace(/\*([^\*]+)\*/g, '<strong>$1</strong>')
    // Newlines
    .replace(/\n/g, '<br />');
    
  return processedText;
};


const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUserModel = message.role === Role.MODEL;
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content)
      .then(() => {
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
      })
      .catch(err => console.error('Failed to copy text: ', err));
  };

  const handleSpeak = () => {
    if ('speechSynthesis' in window && message.content) {
      if(window.speechSynthesis.speaking) {
          window.speechSynthesis.cancel();
          return;
      }
      const utterance = new SpeechSynthesisUtterance(message.content);
      utterance.lang = 'he-IL';
      window.speechSynthesis.speak(utterance);
    } else {
      console.error('Text-to-speech not supported or message is empty.');
    }
  };

  const handleDownload = () => {
    const blob = new Blob([message.content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'o&o-strategy-advice.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className={`group flex items-start gap-4 p-4 relative ${isUserModel ? 'bg-gray-800' : ''}`}
    >
      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${isUserModel ? 'bg-slate-700 text-blue-400' : 'bg-gray-700 text-gray-300'}`}>
        {isUserModel ? <BotIcon className="w-5 h-5" /> : <UserIcon className="w-5 h-5" />}
      </div>
      <div
        className="flex-1 pt-1 text-gray-200 pb-8" // Added padding-bottom to avoid overlap
        style={{ wordWrap: 'break-word' }}
        dangerouslySetInnerHTML={{ __html: parseMarkdown(message.content) }}
      />
      
      {isUserModel && (
        <div className="absolute bottom-2 left-2 flex items-center gap-1 p-1 bg-gray-700 rounded-md opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={handleSpeak} className="p-1.5 text-gray-300 hover:text-white hover:bg-gray-600 rounded" title="הקרא טקסט">
            <VolumeIcon className="w-4 h-4" />
          </button>
          <button onClick={handleDownload} className="p-1.5 text-gray-300 hover:text-white hover:bg-gray-600 rounded" title="הורד כקובץ Markdown">
            <DownloadIcon className="w-4 h-4" />
          </button>
          <button onClick={handleCopy} className="p-1.5 text-gray-300 hover:text-white hover:bg-gray-600 rounded" title="העתק טקסט">
            {isCopied ? <CheckIcon className="w-4 h-4 text-green-400" /> : <CopyIcon className="w-4 h-4" />}
          </button>
        </div>
      )}
    </div>
  );
};

export default ChatMessage;