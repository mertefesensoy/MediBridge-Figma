import { useState } from 'react';
import { Search, Paperclip, Send, MessageSquare } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';

interface Message {
  id: string;
  author: string;
  text: string;
  timestamp: string;
  isOwn: boolean;
}

interface Conversation {
  id: string;
  name: string;
  role?: string;
  lastMessage: string;
  timestamp: string;
  unread: boolean;
  critical?: boolean;
  messages: Message[];
}

const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-001',
    name: 'Hemşire Demir',
    role: 'Hemşire',
    lastMessage: 'Troponin sonucu geldi. Lütfen kontrol edin.',
    timestamp: '2026-05-14T10:00:00',
    unread: true,
    critical: true,
    messages: [
      {
        id: 'msg-001',
        author: 'Hemşire Demir',
        text: 'Dr. Erçetin, Ayşe Yılmaz için acil lab sonuçları var.',
        timestamp: '2026-05-14T09:55:00',
        isOwn: false,
      },
      {
        id: 'msg-002',
        author: 'Hemşire Demir',
        text: 'Troponin sonucu geldi. Lütfen kontrol edin.',
        timestamp: '2026-05-14T10:00:00',
        isOwn: false,
      },
    ],
  },
  {
    id: 'conv-002',
    name: 'Dr. Ahmet Yılmaz',
    role: 'Kardiyoloji',
    lastMessage: 'Sevk için teşekkürler',
    timestamp: '2026-05-14T08:15:00',
    unread: false,
    messages: [
      {
        id: 'msg-003',
        author: 'Ben',
        text: 'Güvenli sevk linki gönderiyorum. Hasta Selin Aksoy, kompleks aritmi vakası.',
        timestamp: '2026-05-14T08:00:00',
        isOwn: true,
      },
      {
        id: 'msg-004',
        author: 'Dr. Ahmet Yılmaz',
        text: 'Aldım, teşekkürler. Kayıtları inceledim.',
        timestamp: '2026-05-14T08:10:00',
        isOwn: false,
      },
      {
        id: 'msg-005',
        author: 'Dr. Ahmet Yılmaz',
        text: 'Sevk için teşekkürler',
        timestamp: '2026-05-14T08:15:00',
        isOwn: false,
      },
    ],
  },
  {
    id: 'conv-003',
    name: 'Sistem Bildirimi',
    role: 'Sistem',
    lastMessage: 'Yarınki randevu listesi hazır',
    timestamp: '2026-05-13T18:00:00',
    unread: false,
    messages: [
      {
        id: 'msg-006',
        author: 'Sistem',
        text: 'Yarınki randevu listesi hazır',
        timestamp: '2026-05-13T18:00:00',
        isOwn: false,
      },
      {
        id: 'msg-007',
        author: 'Sistem',
        text: '15 Mayıs 2026 için 12 randevu planlandı.',
        timestamp: '2026-05-13T18:00:00',
        isOwn: false,
      },
    ],
  },
  {
    id: 'conv-004',
    name: 'Selin Kaya',
    role: 'Resepsiyon',
    lastMessage: 'Hasta Mehmet Demir geldi, bekliyor',
    timestamp: '2026-05-13T09:30:00',
    unread: false,
    messages: [
      {
        id: 'msg-008',
        author: 'Selin Kaya',
        text: 'Hasta Mehmet Demir geldi, bekliyor',
        timestamp: '2026-05-13T09:30:00',
        isOwn: false,
      },
      {
        id: 'msg-009',
        author: 'Ben',
        text: 'Tamam, 5 dakika içinde başlatıyorum.',
        timestamp: '2026-05-13T09:32:00',
        isOwn: true,
      },
    ],
  },
];

export function Mesajlar() {
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(
    MOCK_CONVERSATIONS[0]
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [messageInput, setMessageInput] = useState('');

  const filteredConversations = MOCK_CONVERSATIONS.filter(conv =>
    conv.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getTimeAgo = (timestamp: string) => {
    const now = new Date();
    const date = new Date(timestamp);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins} dk önce`;
    if (diffHours < 24) return `${diffHours} saat önce`;
    if (diffDays === 1) return 'Dün';
    if (diffDays < 7) return `${diffDays} gün önce`;
    return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
  };

  const formatMessageTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  };

  const handleSendMessage = () => {
    if (!messageInput.trim()) return;
    // In a real app, this would send the message
    setMessageInput('');
  };

  return (
    <div className="h-[calc(100vh-80px)] flex" style={{ backgroundColor: 'var(--mb-surface)' }}>
      {/* Left Pane - Conversation List */}
      <div
        className="w-96 flex flex-col border-r"
        style={{ backgroundColor: 'var(--mb-surface-card)', borderColor: 'var(--mb-border)' }}
      >
        {/* Search */}
        <div className="p-4 border-b" style={{ borderColor: 'var(--mb-border)' }}>
          <div
            className="flex items-center gap-2 px-3 py-2 rounded-lg"
            style={{ backgroundColor: 'var(--mb-surface)' }}
          >
            <Search className="w-4 h-4" style={{ color: 'var(--mb-text-muted)' }} />
            <input
              type="text"
              placeholder="Mesajlarda ara..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent outline-none text-sm"
              style={{ color: 'var(--mb-text)' }}
            />
          </div>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto">
          {filteredConversations.length === 0 && searchQuery ? (
            <div className="p-8">
              <EmptyState
                icon={<Search className="w-12 h-12" />}
                title="Sonuç bulunamadı"
                description="Arama kriterlerinize uygun mesaj bulunamadı."
              />
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="p-8">
              <EmptyState
                icon={<MessageSquare className="w-12 h-12" />}
                title="Henüz mesaj yok"
                description="Yeni mesajlar burada görünecektir."
              />
            </div>
          ) : (
            <>
          {filteredConversations.map(conv => (
            <button
              key={conv.id}
              onClick={() => setSelectedConversation(conv)}
              className="w-full px-4 py-3 flex items-start gap-3 border-b transition-colors hover:bg-opacity-50"
              style={{
                backgroundColor:
                  selectedConversation?.id === conv.id ? 'var(--mb-accent)' : 'transparent',
                borderColor: 'var(--mb-border)',
              }}
            >
              {/* Avatar */}
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-semibold"
                style={{
                  backgroundColor: conv.role === 'Sistem' ? '#6B7280' : 'var(--mb-primary)',
                  color: 'white',
                }}
              >
                {conv.name.charAt(0)}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0 text-left">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm" style={{ color: 'var(--mb-text)' }}>
                      {conv.name}
                    </span>
                    {conv.critical && (
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: 'var(--mb-danger)' }}
                      />
                    )}
                  </div>
                  <span className="text-xs flex-shrink-0" style={{ color: 'var(--mb-text-muted)' }}>
                    {getTimeAgo(conv.timestamp)}
                  </span>
                </div>
                {conv.role && (
                  <div className="text-xs mb-1" style={{ color: 'var(--mb-text-muted)' }}>
                    {conv.role}
                  </div>
                )}
                <p
                  className="text-sm truncate"
                  style={{
                    color: conv.unread ? 'var(--mb-text)' : 'var(--mb-text-muted)',
                    fontWeight: conv.unread ? 600 : 400,
                  }}
                >
                  {conv.lastMessage}
                </p>
              </div>
            </button>
          ))}
          </>
          )}
        </div>
      </div>

      {/* Right Pane - Conversation View */}
      {selectedConversation ? (
        <div className="flex-1 flex flex-col" style={{ backgroundColor: 'var(--mb-surface-card)' }}>
          {/* Header */}
          <div className="px-6 py-4 border-b" style={{ borderColor: 'var(--mb-border)' }}>
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold"
                style={{
                  backgroundColor:
                    selectedConversation.role === 'Sistem' ? '#6B7280' : 'var(--mb-primary)',
                  color: 'white',
                }}
              >
                {selectedConversation.name.charAt(0)}
              </div>
              <div>
                <div className="font-medium" style={{ color: 'var(--mb-text)' }}>
                  {selectedConversation.name}
                </div>
                {selectedConversation.role && (
                  <div className="text-sm" style={{ color: 'var(--mb-text-muted)' }}>
                    {selectedConversation.role}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {selectedConversation.messages.map(msg => (
              <div key={msg.id} className={`flex ${msg.isOwn ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-md px-4 py-2 rounded-lg ${
                    msg.isOwn ? 'rounded-br-none' : 'rounded-bl-none'
                  }`}
                  style={{
                    backgroundColor: msg.isOwn ? 'var(--mb-primary)' : 'var(--mb-surface)',
                    color: msg.isOwn ? 'white' : 'var(--mb-text)',
                  }}
                >
                  {!msg.isOwn && (
                    <div className="text-xs font-medium mb-1" style={{ opacity: 0.8 }}>
                      {msg.author}
                    </div>
                  )}
                  <p className="text-sm leading-relaxed">{msg.text}</p>
                  <div
                    className="text-xs mt-1"
                    style={{ opacity: 0.7, color: msg.isOwn ? 'white' : 'var(--mb-text-muted)' }}
                  >
                    {formatMessageTime(msg.timestamp)}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Input */}
          <div className="p-4 border-t" style={{ borderColor: 'var(--mb-border)' }}>
            <div
              className="flex items-end gap-2 px-4 py-3 rounded-lg"
              style={{ backgroundColor: 'var(--mb-surface)' }}
            >
              <button className="p-1.5 rounded hover:bg-gray-200 transition-colors">
                <Paperclip className="w-5 h-5" style={{ color: 'var(--mb-text-muted)' }} />
              </button>
              <textarea
                value={messageInput}
                onChange={e => setMessageInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder="Mesaj yazın..."
                rows={1}
                className="flex-1 bg-transparent outline-none resize-none text-sm"
                style={{ color: 'var(--mb-text)', maxHeight: '120px' }}
              />
              <button
                onClick={handleSendMessage}
                disabled={!messageInput.trim()}
                className="p-2 rounded-lg transition-colors"
                style={{
                  backgroundColor: messageInput.trim() ? 'var(--mb-primary)' : 'var(--mb-surface)',
                  color: messageInput.trim() ? 'white' : 'var(--mb-text-muted)',
                  cursor: messageInput.trim() ? 'pointer' : 'not-allowed',
                }}
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          className="flex-1 flex items-center justify-center"
          style={{ backgroundColor: 'var(--mb-surface-card)' }}
        >
          <p style={{ color: 'var(--mb-text-muted)' }}>Bir sohbet seçin</p>
        </div>
      )}
    </div>
  );
}
