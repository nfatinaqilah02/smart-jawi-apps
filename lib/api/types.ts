export type GameType = 'speech' | 'writing';

export interface User {
  id: number;
  name: string;
  email: string | null;
  is_guest: boolean;
  device_id?: string | null;
  email_verified_at: string | null;
  created_at: string;
}

export interface AuthPayload {
  token: string;
  token_type: string;
  user: User;
}

export interface WritingGuide {
  arabic_char?: string;
  font_url?: string;
  canvas_size?: number;
  padding?: number;
  font_size_ratio?: number;
  fill_color?: string;
  outline_color?: string;
  outline_dash?: number[];
  outline_width?: number;
  border_color?: string;
  border_width?: number;
  ink_color?: string;
  ink_stroke_width?: number;
  submit_layer?: 'drawing_only' | string;
}

export interface Letter {
  id: number;
  name: string;
  arabic_char: string;
  audio_url: string | null;
  audio_url_full: string | null;
  reference_image: string | null;
  is_completed?: boolean;
  writing_template_url?: string | null;
  writing_guide?: WritingGuide | null;
}

export interface Attempt {
  id: number;
  letter_id: number;
  type: GameType;
  score: number;
  is_correct: boolean;
  transcription?: string | null;
  audio_url?: string | null;
  audio_url_full?: string | null;
  drawing_url?: string | null;
  ai_response?: Record<string, unknown>;
  created_at: string;
}

export interface Progress {
  type: GameType;
  total: number;
  completed: number;
  percentage: number;
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}

export interface WritingTemplateSource {
  uri: string;
  headers?: Record<string, string>;
}
