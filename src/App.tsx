import React, { useState, useEffect, useRef } from 'react';
import { ApiService } from './services/api';
import type { Conversation, Message, Label, Payment, MiniBotMessage } from './types';
import { LoginScreen } from './components/LoginScreen';
import { ConversationsScreen } from './components/ConversationsScreen';
import { ChatScreen } from './components/ChatScreen';
import { MiniBotScreen } from './components/MiniBotScreen';
import { PaymentsScreen } from './components/PaymentsScreen';

export const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [serverUrl, setServerUrl] = useState(() => localStorage.getItem('server_url') || 'http://212.47.79.43:7777');
  const [api, setApi] = useState<ApiService>(() => new ApiService(serverUrl));
  const [isConnected, setIsConnected] = useState(false);

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [labels, setLabels] = useState<Label[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [checkedPayments, setCheckedPayments] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('checked_payments') || '[]'); } catch { return []; }
  });

  const [currentScreen, setCurrentScreen] = useState<'conversations' | 'chat' | 'minibot' | 'payments'>('conversations');
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);

  const [quickReplies, setQuickReplies] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('quick_replies') || '["شكراً لك", "تم الاستلام", "مرحباً كيف يمكنني مساعدتك؟", "تم التأكيد"]');
    } catch {
      return ["شكراً لك", "تم الاستلام", "مرحباً كيف يمكنني مساعدتك؟", "تم التأكيد"];
    }
  });

  // MiniBot state
  const [miniBotPhone, setMiniBotPhone] = useState('');
  const [miniBotName, setMiniBotName] = useState('');
  const [miniBotMessages, setMiniBotMessages] = useState<MiniBotMessage[]>([]);
  const [miniBotLoading, setMiniBotLoading] = useState(false);
  const [miniBotError, setMiniBotError] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);

  // Auto restore session
  useEffect(() => {
    const savedUrl = localStorage.getItem('server_url');
    const savedUser = localStorage.getItem('username');
    const savedPass = localStorage.getItem('password');

    if (savedUrl && savedUser && savedPass) {
      handleLogin(savedUrl, savedUser, savedPass);
    }
  }, []);

  // Save quick replies
  useEffect(() => {
    localStorage.setItem('quick_replies', JSON.stringify(quickReplies));
  }, [quickReplies]);

  // Save checked payments
  useEffect(() => {
    localStorage.setItem('checked_payments', JSON.stringify(checkedPayments));
  }, [checkedPayments]);

  const handleLogin = async (url: string, user: string, pass: string) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const newApi = new ApiService(url);
      const ok = await newApi.login(user, pass);
      if (ok) {
        setApi(newApi);
        setServerUrl(url);
        localStorage.setItem('server_url', url);
        localStorage.setItem('username', user);
        localStorage.setItem('password', pass);
        setIsLoggedIn(true);

        // Load data
        fetchData(newApi);
        setupWebSocket(newApi);
      } else {
        setErrorMessage('فشل تسجيل الدخول: يرجى التحقق من اسم المستخدم وكلمة المرور');
      }
    } catch (err: any) {
      setErrorMessage(`خطأ في الاتصال بالسيرفر: ${err.message || err}`);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchData = async (service: ApiService) => {
    try {
      const [convs, lbls] = await Promise.all([
        service.getConversations().catch(() => []),
        service.getLabels().catch(() => []),
      ]);

      const cycle07Convs = convs
        .filter((c) => c.label_name?.toLowerCase().trim() === 'cycle 07')
        .sort((a, b) => (b.last_message_at || '').localeCompare(a.last_message_at || ''));

      setConversations(cycle07Convs.length > 0 ? cycle07Convs : convs);
      setLabels(lbls);
    } catch (e) {
      console.error('Error fetching data:', e);
    }
  };

  const setupWebSocket = (service: ApiService) => {
    if (wsRef.current) wsRef.current.close();
    wsRef.current = service.createWebSocket(
      (event) => {
        if (event.type === 'new_message' && event.data?.message) {
          const msg: Message = event.data.message;
          const conv: Conversation = event.data.conversation;

          setConversations((prev) => {
            const idx = prev.findIndex((c) => c.id === conv.id);
            const updated = {
              ...conv,
              last_message: msg.content || 'رسالة وسائط',
              last_message_at: msg.created_at,
            };
            let newList = [...prev];
            if (idx >= 0) newList[idx] = updated;
            else newList.unshift(updated);
            return newList.sort((a, b) => (b.last_message_at || '').localeCompare(a.last_message_at || ''));
          });

          if (selectedConversation?.id === msg.conversation_id) {
            setMessages((prev) => [...prev, msg]);
            service.markAsRead(conv.id);
          }
        }
      },
      (connected) => setIsConnected(connected)
    );
  };

  const handleSelectConversation = async (conv: Conversation) => {
    setSelectedConversation(conv);
    setCurrentScreen('chat');
    setMessagesLoading(true);
    try {
      const msgs = await api.getMessages(conv.id);
      setMessages(msgs);
      api.markAsRead(conv.id);
      setConversations((prev) =>
        prev.map((c) => (c.id === conv.id ? { ...c, unread_count: 0 } : c))
      );
    } catch (err) {
      console.error('Error opening chat:', err);
    } finally {
      setMessagesLoading(false);
    }
  };

  const handleSendMessage = async (text: string) => {
    if (!selectedConversation) return;

    const tempMsg: Message = {
      id: `temp_${Date.now()}`,
      conversation_id: selectedConversation.id,
      direction: 'outgoing',
      content: text,
      status: 'sending',
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, tempMsg]);

    try {
      const ok = await api.sendMessage(selectedConversation.phone_number, text);
      setMessages((prev) =>
        prev.map((m) => (m.id === tempMsg.id ? { ...m, status: ok ? 'sent' : 'failed' } : m))
      );
    } catch {
      setMessages((prev) =>
        prev.map((m) => (m.id === tempMsg.id ? { ...m, status: 'failed' } : m))
      );
    }
  };

  const handleSendMedia = async (file: File, type: string) => {
    if (!selectedConversation) return;
    try {
      await api.sendMedia(selectedConversation.phone_number, file, type);
    } catch (e) {
      console.error('Media upload error:', e);
    }
  };

  const handleOpenMiniBot = async (phone: string, name: string) => {
    setMiniBotPhone(phone);
    setMiniBotName(name);
    setCurrentScreen('minibot');
    setMiniBotLoading(true);
    setMiniBotError(null);
    try {
      const res = await api.getMiniBotConversation(phone);
      setMiniBotMessages(res.messages || []);
    } catch (e: any) {
      setMiniBotError(`تعذر جلب محادثة Mini-Bot حالياً.`);
      setMiniBotMessages([]);
    } finally {
      setMiniBotLoading(false);
    }
  };

  const handleSendMiniBotMessage = async (content: string) => {
    const tempMsg: MiniBotMessage = {
      dir: 'out',
      content,
      ts: Date.now(),
      type: 'text',
    };
    setMiniBotMessages((prev) => [...prev, tempMsg]);
    try {
      await api.sendMiniBotMessage(miniBotPhone, content);
    } catch (e: any) {
      setMiniBotError('فشل في إرسال الرسالة عبر Mini-Bot');
    }
  };

  const handleOpenPayments = async () => {
    setCurrentScreen('payments');
    try {
      const pays = await api.getPayments();
      setPayments(pays);
    } catch (e) {
      console.error('Error fetching payments:', e);
    }
  };

  const handleToggleArchive = async (id: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, is_archived: !c.is_archived } : c))
    );
    await api.toggleArchive(id);
  };

  const handleChangeLabel = async (id: string, labelId: string) => {
    const lbl = labels.find((l) => l.id === labelId);
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, label_id: labelId, label_name: lbl?.name } : c))
    );
    await api.updateLabel(id, labelId);
  };

  const handleAddQuickReply = (text: string) => {
    if (!quickReplies.includes(text)) {
      setQuickReplies([...quickReplies, text]);
    }
  };

  const handleRemoveQuickReply = (text: string) => {
    setQuickReplies(quickReplies.filter((r) => r !== text));
  };

  const handleTogglePaymentCheck = (id: string) => {
    if (checkedPayments.includes(id)) {
      setCheckedPayments(checkedPayments.filter((i) => i !== id));
    } else {
      setCheckedPayments([...checkedPayments, id]);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="app-container">
        <LoginScreen
          initialUrl={serverUrl}
          isLoading={isLoading}
          errorMessage={errorMessage}
          onLogin={handleLogin}
        />
      </div>
    );
  }

  return (
    <div className="app-container">
      {currentScreen === 'conversations' && (
        <ConversationsScreen
          conversations={conversations}
          labels={labels}
          isConnected={isConnected}
          onSelectConversation={handleSelectConversation}
          onOpenMiniBot={handleOpenMiniBot}
          onOpenPayments={handleOpenPayments}
          onRefresh={() => fetchData(api)}
          onToggleArchive={handleToggleArchive}
          onChangeLabel={handleChangeLabel}
        />
      )}

      {currentScreen === 'chat' && selectedConversation && (
        <ChatScreen
          conversation={selectedConversation}
          messages={messages}
          isLoading={messagesLoading}
          quickReplies={quickReplies}
          onBack={() => setCurrentScreen('conversations')}
          onSendMessage={handleSendMessage}
          onSendMedia={handleSendMedia}
          onOpenMiniBot={handleOpenMiniBot}
          onAddQuickReply={handleAddQuickReply}
          onRemoveQuickReply={handleRemoveQuickReply}
        />
      )}

      {currentScreen === 'minibot' && (
        <MiniBotScreen
          phone={miniBotPhone}
          name={miniBotName}
          messages={miniBotMessages}
          isLoading={miniBotLoading}
          errorMessage={miniBotError}
          onBack={() => setCurrentScreen(selectedConversation ? 'chat' : 'conversations')}
          onRefresh={() => handleOpenMiniBot(miniBotPhone, miniBotName)}
          onSendMessage={handleSendMiniBotMessage}
        />
      )}

      {currentScreen === 'payments' && (
        <PaymentsScreen
          payments={payments}
          checkedPayments={checkedPayments}
          onBack={() => setCurrentScreen('conversations')}
          onToggleCheck={handleTogglePaymentCheck}
        />
      )}
    </div>
  );
};
