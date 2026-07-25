export interface Conversation {
  id: string;
  name?: string | null;
  phone_number: string;
  profile_picture?: string | null;
  last_message?: string | null;
  last_message_at?: string | null;
  unread_count: number;
  label_id?: string | null;
  label_name?: string | null;
  label_color?: string | null;
  labeled_at?: string | null;
  is_archived: boolean;
  ai_disabled: boolean;
}

export interface Message {
  id: string;
  conversation_id?: string | null;
  direction: 'incoming' | 'outgoing' | string;
  content?: string | null;
  media_type?: string | null;
  media_url?: string | null;
  file_name?: string | null;
  status?: 'sending' | 'sent' | 'delivered' | 'read' | 'failed' | string | null;
  created_at?: string | null;
  wa_message_id?: string | null;
  ai_provider?: string | null;
}

export interface Label {
  id: string;
  name: string;
  color?: string | null;
  ai_enabled: boolean;
}

export interface Payment {
  id?: string | null;
  conversation_id?: string | null;
  phone_number?: string | null;
  image_path?: string | null;
  created_at?: string | null;
  payment_type?: string | null;
}

export interface MiniBotMessage {
  dir?: 'in' | 'out' | string | null;
  content?: string | null;
  ts?: number | null;
  type?: string | null;
  media_url?: string | null;
}

export interface MiniBotResponse {
  ok: boolean;
  messages: MiniBotMessage[];
}

export interface WsEvent {
  type?: string;
  data?: any;
}
