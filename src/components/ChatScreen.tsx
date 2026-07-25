import React, { useState, useEffect, useRef } from 'react';
import type { Conversation, Message } from '../types';
import { ArrowRight, Bot, Send, Image, Check, CheckCheck, Clock, Plus, X } from 'lucide-react';

interface ChatScreenProps {
  conversation: Conversation;
  messages: Message[];
  isLoading: boolean;
  quickReplies: string[];
  onBack: () => void;
  onSendMessage: (text: string) => void;
  onSendMedia: (file: File, type: string) => void;
  onOpenMiniBot: (phone: string, name: string) => void;
  onAddQuickReply: (text: string) => void;
  onRemoveQuickReply: (text: string) => void;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({
  conversation,
  messages,
  quickReplies,
  onBack,
  onSendMessage,
  onSendMedia,
  onOpenMiniBot,
  onAddQuickReply,
  onRemoveQuickReply,
}) => {
  const [inputText, setInputText] = useState('');
  const [showAddQuickReply, setShowAddQuickReply] = useState(false);
  const [newQuickReplyText, setNewQuickReplyText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!inputText.trim()) return;
    onSendMessage(inputText.trim());
    setInputText('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    let type = 'document';
    if (file.type.startsWith('image/')) type = 'image';
    else if (file.type.startsWith('video/')) type = 'video';
    else if (file.type.startsWith('audio/')) type = 'audio';

    onSendMedia(file, type);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleCreateQuickReply = () => {
    if (newQuickReplyText.trim()) {
      onAddQuickReply(newQuickReplyText.trim());
      setNewQuickReplyText('');
      setShowAddQuickReply(false);
    }
  };

  const formatTime = (iso?: string | null) => {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  const renderStatus = (status?: string | null) => {
    if (status === 'sending') return <Clock size={12} color="rgba(255,255,255,0.7)" />;
    if (status === 'sent') return <Check size={13} color="rgba(255,255,255,0.85)" />;
    if (status === 'delivered') return <CheckCheck size={13} color="rgba(255,255,255,0.85)" />;
    if (status === 'read') return <CheckCheck size={13} color="#69F0AE" />;
    return null;
  };

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: '#F7F5FB', direction: 'rtl' }}>
      {/* Header */}
      <div
        style={{
          padding: '14px 16px',
          background: '#FFFFFF',
          borderBottom: '1px solid #E9E3F1',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={onBack}
            aria-label="الرجوع"
            style={{
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              padding: '6px',
              display: 'flex',
              alignItems: 'center',
              color: '#20182B',
            }}
          >
            <ArrowRight size={22} />
          </button>

          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #6D35D5 0%, #FF2B9A 100%)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              color: '#FFFFFF',
              fontSize: '17px',
              fontWeight: 700,
            }}
          >
            {(conversation.name || conversation.phone_number).charAt(0).toUpperCase()}
          </div>

          <div>
            <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#20182B', lineHeight: 1.2 }}>
              {conversation.name || conversation.phone_number}
            </h2>
            <p style={{ fontSize: '12px', color: '#766C82', fontWeight: 500 }}>
              {conversation.phone_number}
            </p>
          </div>
        </div>

        <button
          onClick={() => onOpenMiniBot(conversation.phone_number, conversation.name || conversation.phone_number)}
          style={{
            border: 'none',
            backgroundColor: '#EDE3FF',
            color: '#6D35D5',
            borderRadius: '12px',
            padding: '8px 12px',
            fontSize: '13px',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            cursor: 'pointer',
          }}
        >
          <Bot size={16} />
          <span>Mini-Bot</span>
        </button>
      </div>

      {/* Messages List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {messages.map((msg) => {
          const isOutgoing = msg.direction === 'outgoing';

          return (
            <div
              key={msg.id}
              style={{
                display: 'flex',
                justifyContent: isOutgoing ? 'flex-start' : 'flex-end',
              }}
            >
              <div
                style={{
                  maxWidth: '78%',
                  backgroundColor: isOutgoing ? '#6D35D5' : '#FFFFFF',
                  color: isOutgoing ? '#FFFFFF' : '#20182B',
                  borderRadius: isOutgoing ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
                  padding: '12px 16px',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
                  position: 'relative',
                }}
              >
                {/* Media Image */}
                {msg.media_url && msg.media_type?.startsWith('image') && (
                  <img
                    src={msg.media_url}
                    alt=""
                    style={{ width: '100%', borderRadius: '12px', marginBottom: '8px', maxHeight: '240px', objectFit: 'cover' }}
                  />
                )}

                {/* Text Content */}
                {msg.content && (
                  <p style={{ fontSize: '14px', lineHeight: 1.4, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                    {msg.content}
                  </p>
                )}

                {/* Footer Time & Status */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    gap: '4px',
                    marginTop: '4px',
                    fontSize: '11px',
                    opacity: 0.75,
                  }}
                >
                  <span>{formatTime(msg.created_at)}</span>
                  {isOutgoing && renderStatus(msg.status)}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Replies Bar */}
      <div style={{ padding: '8px 16px 4px 16px', display: 'flex', gap: '8px', overflowX: 'auto', background: '#FFFFFF', borderTop: '1px solid #E9E3F1' }}>
        <button
          onClick={() => setShowAddQuickReply(true)}
          title="إضافة رد سريع"
          style={{
            border: '1px dashed #6D35D5',
            backgroundColor: '#EDE3FF',
            color: '#6D35D5',
            borderRadius: '16px',
            padding: '6px 12px',
            fontSize: '12px',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          <Plus size={14} />
          <span>إضافة رد</span>
        </button>

        {quickReplies.map((reply, idx) => (
          <div
            key={idx}
            style={{
              backgroundColor: '#F0ECF7',
              color: '#20182B',
              borderRadius: '16px',
              padding: '6px 12px',
              fontSize: '12px',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              whiteSpace: 'nowrap',
              cursor: 'pointer',
            }}
            onClick={() => onSendMessage(reply)}
          >
            <span>{reply}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemoveQuickReply(reply);
              }}
              style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 0 }}
            >
              <X size={12} color="#766C82" />
            </button>
          </div>
        ))}
      </div>

      {/* Quick Reply Modal */}
      {showAddQuickReply && (
        <div style={{ padding: '10px 16px', backgroundColor: '#FFFFFF', display: 'flex', gap: '8px', borderTop: '1px solid #E9E3F1' }}>
          <input
            type="text"
            value={newQuickReplyText}
            onChange={(e) => setNewQuickReplyText(e.target.value)}
            placeholder="اكتب الرد السريع الجديد..."
            style={{ flex: 1, height: '40px', borderRadius: '12px', border: '1px solid #E9E3F1', padding: '0 12px', fontSize: '13px' }}
          />
          <button
            onClick={handleCreateQuickReply}
            style={{ backgroundColor: '#6D35D5', color: '#FFFFFF', border: 'none', borderRadius: '12px', padding: '0 16px', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
          >
            حفظ
          </button>
          <button
            onClick={() => setShowAddQuickReply(false)}
            style={{ backgroundColor: '#F0ECF7', color: '#766C82', border: 'none', borderRadius: '12px', padding: '0 12px', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
          >
            إلغاء
          </button>
        </div>
      )}

      {/* Input Bar */}
      <div
        style={{
          padding: '12px 16px',
          background: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />

        <button
          onClick={() => fileInputRef.current?.click()}
          title="إرسال صورة / فيديو"
          style={{
            width: '42px',
            height: '42px',
            borderRadius: '14px',
            border: 'none',
            backgroundColor: '#F0ECF7',
            color: '#766C82',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            cursor: 'pointer',
          }}
        >
          <Image size={20} />
        </button>

        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="اكتب رسالة..."
          style={{
            flex: 1,
            height: '44px',
            borderRadius: '16px',
            border: '1px solid #E9E3F1',
            padding: '0 16px',
            fontSize: '14px',
            color: '#20182B',
            outline: 'none',
            backgroundColor: '#F7F5FB',
            fontFamily: 'inherit',
          }}
        />

        <button
          onClick={handleSend}
          disabled={!inputText.trim()}
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '16px',
            border: 'none',
            backgroundColor: '#6D35D5',
            color: '#FFFFFF',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            cursor: inputText.trim() ? 'pointer' : 'not-allowed',
            opacity: inputText.trim() ? 1 : 0.5,
            boxShadow: '0 4px 12px rgba(109, 53, 213, 0.25)',
          }}
        >
          <Send size={18} style={{ transform: 'rotate(180deg)' }} />
        </button>
      </div>
    </div>
  );
};
