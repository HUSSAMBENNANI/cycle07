import React, { useState } from 'react';
import type { Conversation, Label } from '../types';
import { BrandMark } from './BrandMark';
import { Search, RefreshCw, CreditCard, Bot, Archive } from 'lucide-react';

interface ConversationsScreenProps {
  conversations: Conversation[];
  labels: Label[];
  isConnected: boolean;
  onSelectConversation: (conv: Conversation) => void;
  onOpenMiniBot: (phone: string, name: string) => void;
  onOpenPayments: () => void;
  onRefresh: () => void;
  onToggleArchive: (id: string) => void;
  onChangeLabel: (id: string, labelId: string) => void;
}

export const ConversationsScreen: React.FC<ConversationsScreenProps> = ({
  conversations,
  labels,
  isConnected,
  onSelectConversation,
  onOpenMiniBot,
  onOpenPayments,
  onRefresh,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLabel, setSelectedLabel] = useState<string>('all');
  const [showArchived, setShowArchived] = useState(false);

  // Filter conversations
  const filtered = conversations.filter((c) => {
    // Archive check
    if (showArchived ? !c.is_archived : c.is_archived) return false;

    // Label filter check
    if (selectedLabel !== 'all') {
      if (selectedLabel === 'cycle_07') {
        if (c.label_name?.toLowerCase().trim() !== 'cycle 07') return false;
      } else if (c.label_id !== selectedLabel) {
        return false;
      }
    }

    // Search query check
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const phoneMatch = c.phone_number.toLowerCase().includes(q);
    const nameMatch = c.name?.toLowerCase().includes(q);
    const msgMatch = c.last_message?.toLowerCase().includes(q);
    return phoneMatch || nameMatch || msgMatch;
  });

  const formatTime = (iso?: string | null) => {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: '#F7F5FB', direction: 'rtl' }}>
      {/* Top Bar Header */}
      <div
        style={{
          padding: '16px 20px 12px 20px',
          background: '#FFFFFF',
          borderBottom: '1px solid #E9E3F1',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <BrandMark compact />
            <div>
              <h1 style={{ fontSize: '20px', fontWeight: 800, color: '#20182B', lineHeight: 1.2 }}>Cycle 07</h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                <div
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: isConnected ? '#19A873' : '#FFA043',
                  }}
                />
                <span style={{ fontSize: '12px', fontWeight: 600, color: isConnected ? '#19A873' : '#FFA043' }}>
                  {isConnected ? 'مباشر' : 'جاري الاتصال'}
                </span>
              </div>
            </div>
          </div>

          {/* Header Action Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              onClick={onOpenPayments}
              title="المدفوعات"
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '12px',
                border: 'none',
                backgroundColor: '#EDE3FF',
                color: '#6D35D5',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                cursor: 'pointer',
              }}
            >
              <CreditCard size={20} />
            </button>

            <button
              onClick={onRefresh}
              title="تحديث"
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '12px',
                border: 'none',
                backgroundColor: '#F0ECF7',
                color: '#766C82',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                cursor: 'pointer',
              }}
            >
              <RefreshCw size={19} />
            </button>

            <button
              onClick={() => setShowArchived(!showArchived)}
              title="المؤرشفة"
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '12px',
                border: 'none',
                backgroundColor: showArchived ? '#6D35D5' : '#F0ECF7',
                color: showArchived ? '#FFFFFF' : '#766C82',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                cursor: 'pointer',
              }}
            >
              <Archive size={19} />
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search size={18} color="#766C82" style={{ position: 'absolute', right: '14px', pointerEvents: 'none' }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث بالرقم أو الإسم أو المحتوى..."
            style={{
              width: '100%',
              height: '44px',
              borderRadius: '14px',
              border: '1px solid #E9E3F1',
              padding: '0 42px 0 14px',
              fontSize: '14px',
              color: '#20182B',
              backgroundColor: '#F7F5FB',
              outline: 'none',
              fontFamily: 'inherit',
            }}
          />
        </div>

        {/* Labels Filter Scroll */}
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
          <button
            onClick={() => setSelectedLabel('all')}
            style={{
              padding: '6px 14px',
              borderRadius: '20px',
              border: 'none',
              fontSize: '13px',
              fontWeight: 600,
              backgroundColor: selectedLabel === 'all' ? '#6D35D5' : '#F0ECF7',
              color: selectedLabel === 'all' ? '#FFFFFF' : '#766C82',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            الكل
          </button>
          <button
            onClick={() => setSelectedLabel('cycle_07')}
            style={{
              padding: '6px 14px',
              borderRadius: '20px',
              border: 'none',
              fontSize: '13px',
              fontWeight: 600,
              backgroundColor: selectedLabel === 'cycle_07' ? '#6D35D5' : '#F0ECF7',
              color: selectedLabel === 'cycle_07' ? '#FFFFFF' : '#766C82',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            Cycle 07
          </button>
          {labels.map((lbl) => (
            <button
              key={lbl.id}
              onClick={() => setSelectedLabel(lbl.id)}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: 'none',
                fontSize: '13px',
                fontWeight: 600,
                backgroundColor: selectedLabel === lbl.id ? '#6D35D5' : '#F0ECF7',
                color: selectedLabel === lbl.id ? '#FFFFFF' : '#766C82',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {lbl.name}
            </button>
          ))}
        </div>
      </div>

      {/* Conversations List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#766C82' }}>
            <p style={{ fontSize: '16px', fontWeight: 600 }}>لا توجد محادثات مطابقة</p>
          </div>
        ) : (
          filtered.map((conv) => (
            <div
              key={conv.id}
              onClick={() => onSelectConversation(conv)}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '18px',
                padding: '14px 16px',
                marginBottom: '10px',
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                transition: 'all 0.15s ease',
                position: 'relative',
              }}
            >
              {/* Avatar */}
              <div
                style={{
                  width: '52px',
                  height: '52px',
                  borderRadius: '18px',
                  background: 'linear-gradient(135deg, #6D35D5 0%, #FF2B9A 100%)',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  color: '#FFFFFF',
                  fontSize: '20px',
                  fontWeight: 700,
                  flexShrink: 0,
                  overflow: 'hidden',
                }}
              >
                {conv.profile_picture ? (
                  <img src={conv.profile_picture} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  (conv.name || conv.phone_number).charAt(0).toUpperCase()
                )}
              </div>

              {/* Info */}
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#20182B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {conv.name || conv.phone_number}
                  </h3>
                  <span style={{ fontSize: '12px', color: '#766C82', fontWeight: 500 }}>
                    {formatTime(conv.last_message_at)}
                  </span>
                </div>

                <p
                  style={{
                    fontSize: '13px',
                    color: conv.unread_count > 0 ? '#20182B' : '#766C82',
                    fontWeight: conv.unread_count > 0 ? 600 : 400,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {conv.last_message || 'رسالة وسائط'}
                </p>

                {/* Badges row */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}>
                  {conv.label_name && (
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 600,
                        backgroundColor: '#EDE3FF',
                        color: '#6D35D5',
                        padding: '2px 8px',
                        borderRadius: '10px',
                      }}
                    >
                      {conv.label_name}
                    </span>
                  )}
                </div>
              </div>

              {/* Right Action & Unread Badge */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                {conv.unread_count > 0 && (
                  <div
                    style={{
                      backgroundColor: '#6D35D5',
                      color: '#FFFFFF',
                      fontSize: '12px',
                      fontWeight: 700,
                      borderRadius: '12px',
                      padding: '2px 8px',
                      minWidth: '22px',
                      textAlign: 'center',
                    }}
                  >
                    {conv.unread_count}
                  </div>
                )}

                {/* MiniBot Action Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenMiniBot(conv.phone_number, conv.name || conv.phone_number);
                  }}
                  title="فتح Mini-Bot"
                  style={{
                    border: 'none',
                    backgroundColor: '#F0ECF7',
                    color: '#6D35D5',
                    borderRadius: '10px',
                    padding: '6px 10px',
                    fontSize: '12px',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    cursor: 'pointer',
                  }}
                >
                  <Bot size={14} />
                  <span>Mini-Bot</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
