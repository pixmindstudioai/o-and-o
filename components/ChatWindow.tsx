import React, { useRef, useEffect } from 'react';
import { Conversation } from '../types';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import { BotIcon } from './icons';

interface ChatWindowProps {
  conversation: Conversation | undefined;
  isLoading: boolean;
  onSendMessage: (message: string) => void;
  initialPrompt?: string;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ conversation, isLoading, onSendMessage, initialPrompt }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversation?.messages, isLoading]);

  if (!conversation) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-900 text-gray-400">
        בחר שיחה או התחל שיחה חדשה.
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-gray-900">
      <header className="p-4 border-b border-gray-700 bg-gray-800">
        <h2 className="text-xl font-semibold text-gray-100">{conversation.title}</h2>
      </header>
      <main className="flex-1 overflow-y-auto p-4">
        {conversation.messages.length === 0 && !isLoading && (
            <div className="text-center text-gray-400">
                <h3 className="text-lg font-semibold mb-2">ברוך הבא ליועץ האסטרטגיה O&O!</h3>
                <p>כדי להתחיל, אנא מלא את הפרטים בתיבת הטקסט למטה ולחץ על שלח.</p>
                <p>התבנית תעזור לנו להבין את העסק שלך ולספק לך ייעוץ מותאם אישית.</p>
            </div>
        )}
        <div className="divide-y divide-gray-700">
          {conversation.messages.map(msg => (
            <ChatMessage key={msg.id} message={msg} />
          ))}
          {isLoading && (
             <div className="flex items-start gap-4 p-4">
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-slate-700 text-blue-400`}>
                  <BotIcon className="w-5 h-5 animate-pulse" />
                </div>
                <div className="flex-1 pt-2.5">
                  <div className="h-2.5 bg-gray-600 rounded-full w-48 animate-pulse"></div>
                </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>
      <ChatInput
        onSendMessage={onSendMessage}
        isLoading={isLoading}
        initialValue={initialPrompt}
        conversationId={conversation.id}
      />
    </div>
  );
};

export default ChatWindow;