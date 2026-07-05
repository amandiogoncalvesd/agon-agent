import { useState, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Send, User as UserIcon, Check, CheckCircle, MessageSquare } from 'lucide-react';
import { User } from '../../types';
import { useMessages } from '../../hooks/useMessages';
import { Loading } from '../ui/Loading';
import { EmptyState } from '../ui/EmptyState';

interface StudentMessagesTabProps {
  currentUser: User | null;
}

export default function StudentMessagesTab({ currentUser }: StudentMessagesTabProps) {
  const { messages, loading, sendMessage, markAsRead } = useMessages(currentUser?.id);
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');

  const selectedMessage = messages.find(m => m.id === selectedMessageId);

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || !selectedMessage) return;
    try {
      await sendMessage(selectedMessage.sender_id || '', draft);
      setDraft('');
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <Loading message="A carregar mensagens..." className="min-h-[300px]" />;
  }

  if (messages.length === 0) {
    return (
      <EmptyState
        icon={Mail}
        title="Nenhuma mensagem"
        description="O seu centro de mensagens está vazio. As comunicações aparecerão aqui."
        className="min-h-[300px]"
      />
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-gray-150 overflow-hidden flex flex-col lg:flex-row min-h-[400px]">
      {/* Message List */}
      <div className="w-full lg:w-80 border-b lg:border-b-0 lg:border-r border-gray-100">
        <div className="p-4 border-b border-gray-100">
          <h3 className="text-sm font-serif font-black text-[#0A2E5D]">Caixa de Entrada</h3>
        </div>
        <div className="max-h-[300px] lg:max-h-[500px] overflow-y-auto">
          {messages.map((msg) => (
            <button
              key={msg.id}
              onClick={() => {
                setSelectedMessageId(msg.id);
                if (!msg.isRead) markAsRead(msg.id);
              }}
              className={`w-full text-left p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors ${selectedMessageId === msg.id ? 'bg-blue-50/50' : ''}`}
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#0A2E5D]/10 flex items-center justify-center shrink-0">
                  <UserIcon size={14} className="text-[#0A2E5D]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#0A2E5D] truncate">{msg.senderName}</span>
                    {!msg.isRead && <span className="w-2 h-2 bg-[#C89B3C] rounded-full shrink-0" />}
                  </div>
                  <p className="text-[10px] text-gray-500 truncate">{msg.subject}</p>
                  <p className="text-[10px] text-gray-400 truncate">{msg.content.slice(0, 50)}...</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Message Detail */}
      <div className="flex-1 p-4 sm:p-6 flex flex-col">
        {selectedMessage ? (
          <>
            <div className="border-b border-gray-100 pb-4 mb-4">
              <h4 className="font-serif font-black text-sm text-[#0A2E5D] m-0">{selectedMessage.subject}</h4>
              <div className="flex items-center gap-2 mt-1 text-[10px] text-gray-400">
                <span>De: {selectedMessage.senderName}</span>
                <span>•</span>
                <span>{new Date(selectedMessage.createdAt).toLocaleString('pt-PT')}</span>
              </div>
            </div>
            <div className="flex-1 text-xs text-gray-600 leading-relaxed whitespace-pre-wrap mb-4">
              {selectedMessage.content}
            </div>
            <form onSubmit={handleSend} className="flex gap-2">
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Responder..."
                className="flex-1 p-2.5 border rounded-xl text-xs"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                className="px-4 py-2 bg-[#0A2E5D] text-white rounded-xl text-xs font-bold uppercase disabled:opacity-50 flex items-center gap-1.5"
              >
                <Send size={12} /> Enviar
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <EmptyState icon={MessageSquare} title="Selecione uma mensagem" description="Clique numa mensagem para ler e responder." />
          </div>
        )}
      </div>
    </div>
  );
}
