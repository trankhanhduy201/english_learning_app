import type { Topic, TopicMember } from "../topics";
import type { Vocabulary } from "../vocabularies";
import type { User } from "../users";
import type { Notification } from "../notifications";
import type { TPaginationResult } from "./thunks";
import type { LanguageCode } from "../common";
import type { ApiPaginationMeta } from "../api";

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
