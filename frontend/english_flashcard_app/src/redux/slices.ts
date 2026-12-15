import type { Topic, TopicMember } from "../types/topics";
import type { Vocabulary } from "../types/vocabularies";
import type { User } from "../types/users";
import type { Notification } from "../types/notifications";
import type { TPaginationResult } from "./thunks";
import type { LanguageCode } from "../types/common";
import type { ApiPaginationMeta } from "../types/api";

export interface AlertItem {
  idx: number;
  type: string;
  message: string;
}

export type AlertState = AlertItem[];

export interface SidebarState {
  isOpen: boolean;
}

export type LangState = LanguageCode;

export interface TopicVocabFilter {
  text_search: string;
  created_by: string;
  page: number;
}

export interface TopicState {
  topic: Topic | null;
  vocabs: TPaginationResult<Vocabulary>;
  members: TopicMember[];
  vocabFilters: TopicVocabFilter;
  force_reload_vocab: boolean;
}

export interface NotificationSocketMessage {
  message_id: string;
  status: "pending" | "received";
  [key: string]: unknown;
}

export interface NotificationState {
  items: Notification[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  websocketStatus: string;
  lastSocketMessage: NotificationSocketMessage | null;
}

export interface StoreState {
  alerts: AlertState;
  lang: LangState;
  notifications: NotificationState;
  sidebar: SidebarState;
  user: User | null;
  topicDetail: TopicState;
}

export type PaginationMeta = ApiPaginationMeta["paginations"];
