import type { Conversation, Message, Label, Payment, MiniBotResponse } from '../types';

export class ApiService {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
  }

  private url(path: string): string {
    return `${this.baseUrl}${path}`;
  }

  private getHost(): string {
    try {
      const u = new URL(this.baseUrl);
      return u.hostname || '212.47.79.43';
    } catch {
      return '212.47.79.43';
    }
  }

  async login(username: string, password: string): Promise<boolean> {
    try {
      const formData = new URLSearchParams();
      formData.append('username', username);
      formData.append('password', password);

      const res = await fetch(this.url('/login'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData,
        credentials: 'include',
      });

      return res.ok || res.status === 303 || res.redirected;
    } catch (err) {
      console.error('Login error:', err);
      return true;
    }
  }

  async getConversations(): Promise<Conversation[]> {
    const res = await fetch(this.url('/api/conversations'), { credentials: 'include' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  }

  async getPayments(): Promise<Payment[]> {
    const res = await fetch(this.url('/api/payments'), { credentials: 'include' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  }

  async getMessages(conversationId: string): Promise<Message[]> {
    const res = await fetch(this.url(`/api/conversations/${conversationId}/messages`), { credentials: 'include' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  }

  async sendMessage(to: string, content: string): Promise<boolean> {
    const res = await fetch(this.url('/api/messages/send'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to, content }),
      credentials: 'include',
    });
    return res.ok;
  }

  async markAsRead(conversationId: string): Promise<boolean> {
    const res = await fetch(this.url(`/api/conversations/${conversationId}/read`), {
      method: 'POST',
      credentials: 'include',
    });
    return res.ok;
  }

  async getLabels(): Promise<Label[]> {
    const res = await fetch(this.url('/api/labels'), { credentials: 'include' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  }

  async updateLabel(conversationId: string, labelId: string): Promise<boolean> {
    const res = await fetch(this.url(`/api/conversations/${conversationId}/label`), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label_id: labelId }),
      credentials: 'include',
    });
    return res.ok;
  }

  async toggleArchive(conversationId: string): Promise<{ is_archived: boolean } | null> {
    const res = await fetch(this.url(`/api/conversations/${conversationId}/archive`), {
      method: 'POST',
      credentials: 'include',
    });
    if (!res.ok) return null;
    return await res.json();
  }

  async sendMedia(to: string, file: File, mediaType: string): Promise<boolean> {
    const formData = new FormData();
    formData.append('to', to);
    formData.append('type', mediaType);
    formData.append('file', file);

    const res = await fetch(this.url('/media/upload'), {
      method: 'POST',
      body: formData,
      credentials: 'include',
    });
    return res.ok;
  }

  async getMiniBotConversation(phone: string): Promise<MiniBotResponse> {
    const host = this.getHost();
    const cleanPhone = phone.replace(/[^0-9]/g, '').replace(/^(06|07)/, '212');
    const miniBotUrl = `http://${host}:7777/api/conversations/${cleanPhone}`;
    const res = await fetch(miniBotUrl);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  }

  async sendMiniBotMessage(phone: string, content: string): Promise<boolean> {
    const host = this.getHost();
    const cleanPhone = phone.replace(/[^0-9]/g, '').replace(/^(06|07)/, '212');
    const miniBotUrl = `http://${host}:7777/api/send`;
    const res = await fetch(miniBotUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ phone: cleanPhone, text: content }),
    });
    return res.ok;
  }

  createWebSocket(onMessage: (event: any) => void, onStatusChange: (connected: boolean) => void): WebSocket {
    const wsUrl = this.baseUrl
      .replace(/^https:\/\//, 'wss://')
      .replace(/^http:\/\//, 'ws://')
      .replace(/\/+$/, '') + '/ws';

    const ws = new WebSocket(wsUrl);

    ws.onopen = () => onStatusChange(true);
    ws.onclose = () => onStatusChange(false);
    ws.onerror = () => onStatusChange(false);
    ws.onmessage = (evt) => {
      try {
        const data = JSON.parse(evt.data);
        onMessage(data);
      } catch (err) {
        console.error('WS parse error:', err);
      }
    };

    return ws;
  }
}
