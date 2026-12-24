import type { MemberUserData, TopicMember } from "../types";

export const memberToUserData = (
  member: TopicMember,
): MemberUserData => ({
  username: member.member_username,
  full_name: member.member_name,
  first_name: "",
  last_name: "",
  avatar: member.member_avatar,
});
