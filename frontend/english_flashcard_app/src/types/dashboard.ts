import type { Topic } from "./topics";

export interface DashboardSummary {
  own_topic_count: number;
  own_vocab_count: number;
  member_count: number;
  joined_topic_count: number;
  trending_topics: TrendingTopic[];
}

export type TrendingTopic = Pick<Topic, "id" | "name" | "descriptions" | "status" | "image_info" | "created_by" | "member_count" | "vocab_count">;
