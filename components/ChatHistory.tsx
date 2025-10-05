import React from 'react';
import { Conversation } from '../types';
import { PlusIcon } from './icons';

interface ChatHistoryProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
}

const ChatHistory: React.FC<ChatHistoryProps> = ({
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewConversation,
}) => {
  return (
    <aside className="w-64 bg-gray-800 border-r border-gray-700 flex flex-col">
      <div className="p-4 border-b border-gray-700">
        <button
          onClick={onNewConversation}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-gray-600 rounded-lg text-gray-200 hover:bg-gray-700"
        >
          <PlusIcon className="w-5 h-5" />
          <span>שיחה חדשה</span>
        </button>
      </div>
      <nav className="flex-1 overflow-y-auto p-2">
        <ul>
          {conversations.map(convo => (
            <li key={convo.id}>
              <button
                onClick={() => onSelectConversation(convo.id)}
                className={`w-full text-left px-4 py-2 rounded-lg truncate ${
                  activeConversationId === convo.id ? 'bg-slate-700 text-white' : 'hover:bg-gray-700 text-gray-300'
                }`}
              >
                {convo.title}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <div className="p-4 border-t border-gray-700 text-center text-xs text-gray-400">
        O&O Strategy Advisor
      </div>
    </aside>
  );
};

export default ChatHistory;