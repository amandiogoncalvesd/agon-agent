import { useState, useEffect, useCallback } from 'react';
import { messageService } from '../services/supabase/messageService';
import { Message } from '../types';

export function useMessages(userId?: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMessages = useCallback(async () => {
    if (!userId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await messageService.getMessages(userId);
      setMessages(data);
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar mensagens');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchMessages();
    if (!userId) return;
    const unsubscribe = messageService.subscribeToMessages(userId, (newMessage) => {
      setMessages(prev => [newMessage, ...prev]);
    });
    return unsubscribe;
  }, [fetchMessages, userId]);

  const sendMessage = async (receiverId: string, content: string) => {
    if (!userId) throw new Error('Utilizador não autenticado');
    try {
      const sent = await messageService.sendMessage(userId, receiverId, content);
      setMessages(prev => [sent, ...prev]);
      return sent;
    } catch (err: any) {
      setError(err.message || 'Erro ao enviar mensagem');
      throw err;
    }
  };

  const markAsRead = async (messageId: string) => {
    try {
      await messageService.markAsRead(messageId);
      setMessages(prev => prev.map(m => m.id === messageId ? { ...m, isRead: true } : m));
    } catch (err: any) {
      setError(err.message || 'Erro ao marcar mensagem');
    }
  };

  return {
    messages,
    loading,
    error,
    fetchMessages,
    sendMessage,
    markAsRead
  };
}
