import React, { useState } from 'react';
import type { Payment } from '../types';
import { ArrowRight, Search, CheckSquare, Square, Image as ImageIcon } from 'lucide-react';

interface PaymentsScreenProps {
  payments: Payment[];
  checkedPayments: string[];
  onBack: () => void;
  onToggleCheck: (id: string) => void;
}

export const PaymentsScreen: React.FC<PaymentsScreenProps> = ({
  payments,
  checkedPayments,
  onBack,
  onToggleCheck,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const filtered = payments.filter((p) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return p.phone_number?.toLowerCase().includes(q) || p.created_at?.toLowerCase().includes(q);
  });

  const formatDate = (iso?: string | null) => {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      return d.toLocaleString([], { dateStyle: 'short', timeStyle: 'short' });
    } catch {
      return iso;
    }
  };

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: '#F7F5FB', direction: 'rtl' }}>
      {/* Header */}
      <div
        style={{
          padding: '16px 20px',
          background: '#FFFFFF',
          borderBottom: '1px solid #E9E3F1',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}
      >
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
        <div>
          <h1 style={{ fontSize: '18px', fontWeight: 800, color: '#20182B' }}>المدفوعات وصل التعبئة</h1>
          <p style={{ fontSize: '12px', color: '#766C82' }}>إجمالي الوصولات: {payments.length}</p>
        </div>
      </div>

      {/* Search */}
      <div style={{ padding: '12px 16px', background: '#FFFFFF', borderBottom: '1px solid #E9E3F1' }}>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search size={18} color="#766C82" style={{ position: 'absolute', right: '14px', pointerEvents: 'none' }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث بالرقم..."
            style={{
              width: '100%',
              height: '42px',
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
      </div>

      {/* Payments List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#766C82' }}>
            <p style={{ fontSize: '15px', fontWeight: 600 }}>لا توجد وصولات مدفوعات</p>
          </div>
        ) : (
          filtered.map((pay, idx) => {
            const payId = pay.id || `pay_${idx}`;
            const isChecked = checkedPayments.includes(payId);

            return (
              <div
                key={payId}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '18px',
                  padding: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                  border: isChecked ? '1.5px solid #19A873' : '1px solid #E9E3F1',
                }}
              >
                {/* Checkbox */}
                <button
                  onClick={() => onToggleCheck(payId)}
                  style={{ border: 'none', background: 'none', cursor: 'pointer', padding: '4px', color: isChecked ? '#19A873' : '#766C82' }}
                >
                  {isChecked ? <CheckSquare size={22} /> : <Square size={22} />}
                </button>

                {/* Receipt Image Thumbnail */}
                <div
                  onClick={() => pay.image_path && setSelectedImage(pay.image_path)}
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '14px',
                    backgroundColor: '#F0ECF7',
                    overflow: 'hidden',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    cursor: pay.image_path ? 'pointer' : 'default',
                    flexShrink: 0,
                  }}
                >
                  {pay.image_path ? (
                    <img src={pay.image_path} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <ImageIcon size={24} color="#766C82" />
                  )}
                </div>

                {/* Details */}
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#20182B' }}>
                    {pay.phone_number || 'غير معروف'}
                  </h3>
                  <p style={{ fontSize: '12px', color: '#766C82', marginTop: '2px' }}>
                    {formatDate(pay.created_at)}
                  </p>
                  {pay.payment_type && (
                    <span style={{ fontSize: '11px', fontWeight: 600, backgroundColor: '#EDE3FF', color: '#6D35D5', padding: '2px 8px', borderRadius: '8px', marginTop: '6px', display: 'inline-block' }}>
                      {pay.payment_type}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Image Preview Overlay Modal */}
      {selectedImage && (
        <div
          onClick={() => setSelectedImage(null)}
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.85)',
            zIndex: 100,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '20px',
          }}
        >
          <img src={selectedImage} alt="وصل التعبئة" style={{ maxWidth: '100%', maxHeight: '80%', borderRadius: '16px' }} />
        </div>
      )}
    </div>
  );
};
