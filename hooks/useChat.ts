import { useState, useCallback } from 'react';
import { Conversation, Message, Role } from '../types';
import { getOandOStrategyAdvice } from '../services/geminiService';

const generateId = () => `id_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

const createNewConversation = (): Conversation => ({
  id: generateId(),
  title: 'שיחה חדשה',
  messages: [],
});

export const useChat = () => {
  const [conversations, setConversations] = useState<Conversation[]>([createNewConversation()]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(conversations[0]?.id || null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeConversation = conversations.find(c => c.id === activeConversationId);

  const addConversation = () => {
    const newConversation = createNewConversation();
    setConversations(prev => [...prev, newConversation]);
    setActiveConversationId(newConversation.id);
  };

  const selectConversation = (id: string) => {
    setActiveConversationId(id);
  };

  const sendMessage = useCallback(async (userInput: string) => {
    if (!activeConversation) return;

    const userMessage: Message = {
      id: generateId(),
      role: Role.USER,
      content: userInput,
    };

    const isFirstMessage = activeConversation.messages.length === 0;
    const updatedConversations = conversations.map(c =>
      c.id === activeConversationId
        ? {
            ...c,
            title: isFirstMessage ? userInput.substring(0, 40) + '...' : c.title,
            messages: [...c.messages, userMessage],
          }
        : c
    );
    setConversations(updatedConversations);
    setIsLoading(true);
    setError(null);

    try {
      const history = activeConversation.messages;
      const modelResponse = await getOandOStrategyAdvice(userInput, history);

      const modelMessage: Message = {
        id: generateId(),
        role: Role.MODEL,
        content: modelResponse,
      };

      // Update state with model message
      setConversations(prev =>
        prev.map(c =>
          c.id === activeConversationId
            ? { ...c, messages: [...c.messages, modelMessage] }
            : c
        )
      );
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(errorMessage);
      const errorResponseMessage: Message = {
          id: generateId(),
          role: Role.MODEL,
          content: `מצטערים, התרחשה שגיאה: ${errorMessage}`
      }
      setConversations(prev =>
        prev.map(c =>
          c.id === activeConversationId
            ? { ...c, messages: [...c.messages, errorResponseMessage] }
            : c
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, [activeConversation, activeConversationId, conversations]);

  return {
    conversations,
    activeConversation,
    isLoading,
    error,
    addConversation,
    selectConversation,
    sendMessage,
  };
};