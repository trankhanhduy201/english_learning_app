interface TopicMemberUserFields {
  member_username?: string | null;
  member_name?: string | null;
  member_first_name?: string | null;
  member_last_name?: string | null;
  member_avatar?: string | null;
}

export interface MemberUserData {
  username: string;
  full_name: string;
  first_name: string;
  last_name: string;
  avatar: string | null;
}

export const memberToUserData = (
  member: TopicMemberUserFields,
): MemberUserData => ({
  username: member.member_username ?? "",
  full_name: member.member_name ?? "",
  first_name: member.member_first_name ?? "",
  last_name: member.member_last_name ?? "",
  avatar: member.member_avatar ?? null,
});
