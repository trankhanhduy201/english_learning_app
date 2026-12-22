export const TOPIC_STATUS = {
  PRIVATE: {
    key: "private",
    text: "Private",
  },
  PUBLIC: {
    key: "public",
    text: "Public",
  },
} as const;

export const TOPIC_MEMBER_STATUSES = {
  READ_ONLY: {
    key: "read_only",
    text: "Read only",
  },
  EDITABLE: {
    key: "editable",
    text: "Editable",
  },
  BLOCK: {
    key: "block",
    text: "Block",
  },
} as const;
