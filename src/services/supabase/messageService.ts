import { supabase } from '../../lib/supabase/client';
import { Message } from '../../types';

export interface SupabaseMessage {
  id: string;
  sender_id: string;
  receiver_id: string;
  texto: string;
  lido: boolean;
  created_at: string;
}

export const messageService = {
  async getMessages(userId: string): Promise<Message[]> {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map(m => mapMessage(m, userId));
  },

  async sendMessage(senderId: string, receiverId: string, content: string): Promise<Message> {
    const { data, error } = await supabase
      .from('messages')
      .insert({
        sender_id: senderId,
        receiver_id: receiverId,
        texto: content,
        lido: false
      })
      .select()
      .single();
    if (error) throw error;
    return mapMessage(data, senderId);
  },

  async markAsRead(messageId: string): Promise<void> {
    const { error } = await supabase
      .from('messages')
      .update({ lido: true })
      .eq('id', messageId);
    if (error) throw error;
  },

  subscribeToMessages(userId: string, callback: (message: Message) => void) {
    const channel = supabase
      .channel('messages-channel')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages'
      }, (payload) => {
        const msg = payload.new as any;
        if (msg.sender_id === userId || msg.receiver_id === userId) {
          callback(mapMessage(msg, userId));
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }
};

function mapMessage(m: any, currentUserId: string): Message {
  return {
    id: m.id,
    sender_id: m.sender_id,
    receiver_id: m.receiver_id,
    senderName: m.sender_id === currentUserId ? 'Eu' : 'Remetente',
    recipientName: m.receiver_id === currentUserId ? 'Eu' : 'Destinatário',
    subject: m.assunto || 'Mensagem',
    content: m.texto || m.content || '',
    createdAt: m.created_at,
    isRead: m.lido || false
  };
}
