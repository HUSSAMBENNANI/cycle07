import React, { useState } from 'react';
import { AnimatedSky } from './AnimatedSky';
import { BrandMark } from './BrandMark';
import { Link, User, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';

interface LoginScreenProps {
  initialUrl: string;
  isLoading: boolean;
  errorMessage: string | null;
  onLogin: (url: string, user: string, pass: string) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  initialUrl,
  isLoading,
  errorMessage,
  onLogin,
}) => {
  const [url, setUrl] = useState(initialUrl || 'http://212.47.79.43:7777');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim() && username.trim() && password.trim()) {
      onLogin(url.trim(), username.trim(), password.trim());
    }
  };

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: '#F7F5FB', overflowY: 'auto' }}>
      {/* Sky Header */}
      <div style={{ position: 'relative', width: '100%', height: '260px', flexShrink: 0 }}>
        <AnimatedSky height="260px" showBirds={true} />
        
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 2,
            color: '#FFFFFF',
          }}
        >
          <BrandMark />
          <h1 style={{ fontSize: '28px', fontWeight: 900, letterSpacing: '2px', marginTop: '14px', margin: '14px 0 4px 0' }}>
            BONJOUR
          </h1>
          <p style={{ fontSize: '14px', opacity: 0.85, fontWeight: 500, direction: 'rtl' }}>
            كل محادثاتك، بسرعة وفي مكان واحد
          </p>
        </div>
      </div>

      {/* Login Card Form */}
      <div
        style={{
          flex: 1,
          backgroundColor: '#FFFFFF',
          borderTopLeftRadius: '34px',
          borderTopRightRadius: '34px',
          marginTop: '-30px',
          zIndex: 3,
          padding: '28px 24px',
          display: 'flex',
          flexDirection: 'column',
          direction: 'rtl',
        }}
      >
        <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#20182B', marginBottom: '4px' }}>
          مرحباً بعودتك
        </h2>
        <p style={{ fontSize: '14px', color: '#766C82', marginBottom: '24px' }}>
          أدخل معلوماتك للاتصال بمساحة العمل
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Server URL */}
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#766C82', marginBottom: '6px' }}>
              عنوان السيرفر
            </label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Link size={18} color="#766C82" style={{ position: 'absolute', right: '14px', pointerEvents: 'none' }} />
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="http://212.47.79.43:7777"
                dir="ltr"
                style={{
                  width: '100%',
                  height: '52px',
                  borderRadius: '16px',
                  border: '1.5px solid #E9E3F1',
                  padding: '0 16px 0 44px',
                  fontSize: '15px',
                  color: '#20182B',
                  outline: 'none',
                  backgroundColor: '#FFFFFF',
                  fontFamily: 'inherit',
                }}
              />
            </div>
          </div>

          {/* Username */}
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#766C82', marginBottom: '6px' }}>
              اسم المستخدم
            </label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <User size={18} color="#766C82" style={{ position: 'absolute', right: '14px', pointerEvents: 'none' }} />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="اسم المستخدم"
                style={{
                  width: '100%',
                  height: '52px',
                  borderRadius: '16px',
                  border: '1.5px solid #E9E3F1',
                  padding: '0 44px 0 16px',
                  fontSize: '15px',
                  color: '#20182B',
                  outline: 'none',
                  backgroundColor: '#FFFFFF',
                  fontFamily: 'inherit',
                }}
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#766C82', marginBottom: '6px' }}>
              كلمة المرور
            </label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Lock size={18} color="#766C82" style={{ position: 'absolute', right: '14px', pointerEvents: 'none' }} />
              <input
                type={passwordVisible ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{
                  width: '100%',
                  height: '52px',
                  borderRadius: '16px',
                  border: '1.5px solid #E9E3F1',
                  padding: '0 44px 0 44px',
                  fontSize: '15px',
                  color: '#20182B',
                  outline: 'none',
                  backgroundColor: '#FFFFFF',
                  fontFamily: 'inherit',
                }}
              />
              <button
                type="button"
                onClick={() => setPasswordVisible(!passwordVisible)}
                aria-label={passwordVisible ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                style={{
                  position: 'absolute',
                  left: '12px',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '4px',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                {passwordVisible ? <EyeOff size={18} color="#766C82" /> : <Eye size={18} color="#766C82" />}
              </button>
            </div>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div
              style={{
                backgroundColor: 'rgba(229, 75, 101, 0.08)',
                color: '#E54B65',
                borderRadius: '14px',
                padding: '12px 14px',
                fontSize: '14px',
                fontWeight: 500,
              }}
            >
              {errorMessage}
            </div>
          )}

          {/* Login Button */}
          <button
            type="submit"
            disabled={isLoading || !url || !username || !password}
            style={{
              marginTop: '10px',
              width: '100%',
              height: '56px',
              borderRadius: '18px',
              border: 'none',
              backgroundColor: '#6D35D5',
              color: '#FFFFFF',
              fontSize: '17px',
              fontWeight: 700,
              cursor: isLoading ? 'not-allowed' : 'pointer',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              boxShadow: '0 8px 20px rgba(109, 53, 213, 0.3)',
              transition: 'all 0.2s ease',
              opacity: (isLoading || !url || !username || !password) ? 0.6 : 1,
            }}
          >
            {isLoading ? <Loader2 size={24} className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} /> : 'دخول'}
          </button>
        </form>
      </div>
    </div>
  );
};
