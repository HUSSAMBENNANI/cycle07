import React, { useState, useEffect, useRef } from 'react';
import type { MiniBotMessage } from '../types';
import { ArrowRight, Bot, Send, RefreshCw, Loader2 } from 'lucide-react';

interface MiniBotScreenProps {
  phone: string;
  name: string;
  messages: MiniBotMessage[];
  isLoading: boolean;
  errorMessage: string | null;
  onBack: () => void;
  onRefresh: () => void;
  onSendMessage: (content: string) => void;
}

export const MiniBotScreen: React.FC<MiniBotScreenProps> = ({
  phone,
  name,
  messages,
  isLoading,
  errorMessage,
  onBack,
  onRefresh,
  onSendMessage,
}) => {
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!inputText.trim()) return;
    onSendMessage(inputText.trim());
    setInputText('');
  };

  const formatTime = (ts?: number | null) => {
    if (!ts) return '';
    try {
      const d = new Date(ts);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: '#F7F5FB', direction: 'rtl' }}>
      {/* Top Header */}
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
              background: 'linear-gradient(135deg, #08B7E8 0%, #6D35D5 100%)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              color: '#FFFFFF',
            }}
          >
            <Bot size={22} />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#20182B', lineHeight: 1.2 }}>{name}</h2>
              <span style={{ fontSize: '11px', fontWeight: 700, backgroundColor: '#E0F7FC', color: '#08B7E8', padding: '2px 6px', borderRadius: '8px' }}>
                Mini-Bot
              </span>
            </div>
            <p style={{ fontSize: '12px', color: '#766C82', fontWeight: 500 }}>{phone}</p>
          </div>
        </div>

        <button
          onClick={onRefresh}
          title="تحديث المحادثة"
          style={{
            width: '38px',
            height: '38px',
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
          <RefreshCw size={18} />
        </button>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '40px' }}>
            <Loader2 size={30} color="#6D35D5" className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} />
          </div>
        ) : messages.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: '#766C82' }}>
            <p style={{ fontSize: '14px', fontWeight: 600 }}>لا توجد رسائل سابقة فـ Mini-Bot</p>
          </div>
        ) : (
          messages.map((msg, index) => {
            const isOut = msg.dir === 'out';

            return (
              <div key={index} style={{ display: 'flex', justifyContent: isOut ? 'flex-start' : 'flex-end' }}>
                <div
                  style={{
                    maxWidth: '80%',
                    backgroundColor: isOut ? '#6D35D5' : '#FFFFFF',
                    color: isOut ? '#FFFFFF' : '#20182B',
                    borderRadius: isOut ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
                    padding: '12px 16px',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
                  }}
                >
                  <p style={{ fontSize: '14px', lineHeight: 1.4, whiteSpace: 'pre-wrap' }}>{msg.content}</p>
                  {msg.ts && (
                    <div style={{ fontSize: '11px', opacity: 0.7, textAlign: 'left', marginTop: '4px' }}>
                      {formatTime(msg.ts)}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}

        {errorMessage && (
          <div style={{ backgroundColor: 'rgba(229, 75, 101, 0.08)', color: '#E54B65', borderRadius: '12px', padding: '10px 14px', fontSize: '13px' }}>
            {errorMessage}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div style={{ padding: '12px 16px', background: '#FFFFFF', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="إرسال عبر Mini-Bot..."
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
            backgroundColor: '#08B7E8',
            color: '#FFFFFF',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            cursor: inputText.trim() ? 'pointer' : 'not-allowed',
            opacity: inputText.trim() ? 1 : 0.5,
          }}
        >
          <Send size={18} style={{ transform: 'rotate(180deg)' }} />
        </button>
      </div>
    </div>
  );
};
