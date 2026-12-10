import type { TopicAuthor, TopicStatus } from "./topicApi.types";

// Response data types

export interface ImageInfo {
  url: string;
  width?: number | null;
  height?: number | null;
}

export interface TrendingTopicData {
  id: number;
  name: string;
  descriptions: string | null;
  status: TopicStatus;
  image_info: ImageInfo | null;
  created_by: TopicAuthor | null;
  member_count: number;
  vocab_count: number;
}

export interface DashboardSummaryData {
  own_topic_count: number;
  own_vocab_count: number;
  member_count: number;
  joined_topic_count: number;
  trending_topics: TrendingTopicData[];
}
