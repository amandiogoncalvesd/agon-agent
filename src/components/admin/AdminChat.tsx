import { useState, useEffect, useRef } from 'react';
import { Send, Search, Phone, Video, MoreVertical, ArrowLeft, Image as ImageIcon, Paperclip, Smile } from 'lucide-react';
import { User, Message } from '../../types';
import { userService } from '../../services/supabase/userService';
import { messageService } from '../../services/supabase/messageService';
import { supabase } from '../../lib/supabase/client';
import { Loading } from '../ui/Loading';
import { EmptyState } from '../ui/EmptyState';
import Avatar from '../ui/Avatar';

interface AdminChatProps {
  currentUser: User | null;
}

export default function AdminChat({ currentUser }: AdminChatProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [search, setSearch] = useState('');
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    userService.listUsers().then(data => {
      setUsers(data.filter(u => u.id !== currentUser?.id));
      setLoadingUsers(false);
    });
  }, [currentUser]);

  useEffect(() => {
    if (!selectedUser || !currentUser) return;
    setLoadingMessages(true);
    messageService.getMessages(currentUser.id).then(data => {
      const filtered = data.filter(
        m => (m.sender_id === currentUser.id && m.receiver_id === selectedUser.id) ||
             (m.sender_id === selectedUser.id && m.receiver_id === currentUser.id)
      );
      setMessages(filtered.reverse());
      setLoadingMessages(false);
    });

    const unsubscribe = messageService.subscribeToMessages(currentUser.id, (msg) => {
      if (
        (msg.sender_id === currentUser.id && msg.receiver_id === selectedUser.id) ||
        (msg.sender_id === selectedUser.id && msg.receiver_id === currentUser.id)
      ) {
        setMessages(prev => {
          if (prev.some(p => p.id === msg.id)) return prev;
          return [...prev, msg];
        });
      }
    });

    return unsubscribe;
  }, [selectedUser, currentUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedUser || !currentUser) return;
    const content = newMessage.trim();
    setNewMessage('');
    try {
      const sent = await messageService.sendMessage(currentUser.id, selectedUser.id, content);
      setMessages(prev => [...prev, sent]);
    } catch (e) {
      console.error('Send error:', e);
    }
  };

  const filteredUsers = users.filter(u =>
    `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(search.toLowerCase())
  );

  if (loadingUsers) return <Loading message="A carregar conversas..." />;

  return (
    <div className="bg-white border border-gray-100 rounded-3xl overflow-hidden h-[calc(100vh-160px)] min-h-[500px] flex animate-fadeIn">
      {/* Contacts Sidebar */}
      <div className={`${selectedUser ? 'hidden md:flex' : 'flex'} w-full md:w-80 flex-col border-r border-gray-100 bg-[#FAF9F6]`}>
        <div className="p-4 border-b border-gray-100 bg-[#0A2E5D]">
          <h3 className="font-serif font-black text-white text-sm">Conversas</h3>
          <p className="text-[10px] text-white/60 mt-0.5">Comunique com todos os membros</p>
        </div>
        <div className="p-3 border-b border-gray-100">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Pesquisar contactos..."
              className="w-full pl-9 pr-3 py-2 bg-white border border-gray-100 rounded-xl text-xs"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {filteredUsers.length > 0 ? (
            filteredUsers.map(user => {
              const lastMessage = messages.find(m =>
                (m.sender_id === user.id && m.receiver_id === currentUser?.id) ||
                (m.sender_id === currentUser?.id && m.receiver_id === user.id)
              );
              return (
                <button
                  key={user.id}
                  onClick={() => setSelectedUser(user)}
                  className={`w-full p-3 flex items-center gap-3 hover:bg-gray-100 transition-colors text-left border-b border-gray-50 ${
                    selectedUser?.id === user.id ? 'bg-[#C89B3C]/10' : ''
                  }`}
                >
                  <Avatar src={user.avatarUrl} name={`${user.firstName} ${user.lastName}`} size="md" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0A2E5D] truncate">{user.firstName} {user.lastName}</span>
                      {lastMessage && (
                        <span className="text-[9px] text-gray-400 font-mono">
                          {new Date(lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-gray-400 truncate">
                      {lastMessage ? lastMessage.content : user.role}
                    </p>
                  </div>
                </button>
              );
            })
          ) : (
            <div className="p-4">
              <EmptyState icon={Search} title="Nenhum contacto encontrado" />
            </div>
          )}
        </div>
      </div>

      {/* Chat Area */}
      {selectedUser ? (
        <div className="flex-1 flex flex-col bg-[#F8F8F6]">
          {/* Chat Header */}
          <div className="p-3 border-b border-gray-100 bg-white flex items-center gap-3">
            <button
              onClick={() => setSelectedUser(null)}
              className="md:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
            >
              <ArrowLeft size={18} />
            </button>
            <Avatar src={selectedUser.avatarUrl} name={`${selectedUser.firstName} ${selectedUser.lastName}`} size="md" />
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-bold text-[#0A2E5D] truncate">{selectedUser.firstName} {selectedUser.lastName}</h4>
              <p className="text-[10px] text-gray-400">{selectedUser.role} • {selectedUser.status === 'ACTIVE' ? 'Online' : 'Offline'}</p>
            </div>
            <div className="flex items-center gap-1">
              <button className="p-2 text-gray-400 hover:bg-gray-100 rounded-full"><Phone size={16} /></button>
              <button className="p-2 text-gray-400 hover:bg-gray-100 rounded-full"><Video size={16} /></button>
              <button className="p-2 text-gray-400 hover:bg-gray-100 rounded-full"><MoreVertical size={16} /></button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {loadingMessages ? (
              <Loading message="A carregar mensagens..." />
            ) : messages.length > 0 ? (
              messages.map((msg, idx) => {
                const isMe = msg.sender_id === currentUser?.id;
                const showAvatar = !isMe && (idx === 0 || messages[idx - 1].sender_id !== msg.sender_id);
                return (
                  <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    {!isMe && showAvatar && (
                      <div className="mr-2 mt-1">
                        <Avatar src={selectedUser.avatarUrl} name={`${selectedUser.firstName} ${selectedUser.lastName}`} size="xs" />
                      </div>
                    )}
                    <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-xs ${
                      isMe
                        ? 'bg-[#0A2E5D] text-white rounded-br-md'
                        : 'bg-white border border-gray-100 text-[#1C1C1C] rounded-bl-md'
                    }`}>
                      <p className="leading-relaxed">{msg.content}</p>
                      <span className={`text-[9px] mt-1 block ${isMe ? 'text-white/60' : 'text-gray-400'}`}>
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        {isMe && <span className="ml-1">{msg.isRead ? '✓✓' : '✓'}</span>}
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <EmptyState
                icon={Send}
                title="Inicie a conversa"
                description={`Envie uma mensagem para ${selectedUser.firstName} ${selectedUser.lastName}.`}
              />
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-3 bg-white border-t border-gray-100">
            <div className="flex items-end gap-2">
              <button className="p-2 text-gray-400 hover:bg-gray-100 rounded-full"><Smile size={18} /></button>
              <button className="p-2 text-gray-400 hover:bg-gray-100 rounded-full"><Paperclip size={18} /></button>
              <div className="flex-1 bg-gray-50 rounded-2xl px-4 py-2.5">
                <input
                  type="text"
                  value={newMessage}
                  onChange={e => setNewMessage(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendMessage()}
                  placeholder="Escreva uma mensagem..."
                  className="w-full bg-transparent text-xs focus:outline-none"
                />
              </div>
              <button
                onClick={sendMessage}
                disabled={!newMessage.trim()}
                className="p-3 bg-[#C89B3C] text-[#0A2E5D] rounded-full hover:bg-[#0A2E5D] hover:text-white transition-colors disabled:opacity-50"
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="hidden md:flex flex-1 items-center justify-center bg-[#F8F8F6]">
          <EmptyState
            icon={Send}
            title="Selecione uma conversa"
            description="Escolha um membro na lista para iniciar uma conversa privada."
          />
        </div>
      )}
    </div>
  );
}
