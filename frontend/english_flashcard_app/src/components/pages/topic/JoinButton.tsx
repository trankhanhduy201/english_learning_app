
import { memo, useCallback, useEffect } from "react";
import { useFetcher } from "react-router-dom";
import type { editTopic } from "../../../routes/actions/topicAction";
import type { RouteData, TopicMemberAction, TopicMemberPermissions } from "../../../types";

interface JoinButtonProps {
  buttonType?: "" | "sm" | "lg";
  compact?: boolean;
  topicId: number | string;
  topicMember?: TopicMemberPermissions | null;
  updateTopicMember?: (member: TopicMemberPermissions) => void;
}

const JoinButton = memo(({
  buttonType = '',
  compact = false,
  topicId,
  topicMember = null,
}: JoinButtonProps) => {
  const handleJoinFetcher =
    useFetcher<RouteData<ReturnType<typeof editTopic>>>();

  // Button state
  const hasMemberRecord = Boolean(topicMember?.has_member_record);
  const isAccepted = Boolean(topicMember?.is_accepted);
  const isSubmitting = handleJoinFetcher.state === 'submitting';

  // Button configuration
  const buttonConfig = hasMemberRecord
    ? {
        action: 'leave',
        icon: 'bi-box-arrow-in-left',
        className: 'btn-danger',
        label: isSubmitting
          ? 'Leaving...'
          : isAccepted
            ? 'Leave'
            : 'Confirming',
      }
    : {
        action: 'join',
        icon: 'bi-box-arrow-in-right',
        className: 'btn-primary',
        label: isSubmitting 
          ? 'Joining...' 
          : 'Join',
      };

  const handleJoin = useCallback((action: TopicMemberAction) => {
    const formData = new FormData();
    formData.append("_not_revalidate", "1");

    handleJoinFetcher.submit(formData, {
      action: `/topic/${topicId}/${action}`,
      method: "post"
    });
  }, [handleJoinFetcher, topicId]);

  if (!topicMember || topicMember.is_owner) {
    return null;
  }

  const sizeClass = buttonType ? `btn-${buttonType}` : '';
  const compactClass = compact
    ? 'badge border-0 py-1 px-2 text-uppercase small'
    : '';

  return (
    <button
      type="button"
      className={`btn ${sizeClass} ${compactClass} ${buttonConfig.className} ${compact ? '' : 'ms-auto'}`}
      onClick={() => handleJoin(buttonConfig.action)}
      disabled={isSubmitting}
    >
      <i className={`bi ${buttonConfig.icon} text-white me-1`}></i>
      {buttonConfig.label}
    </button>
  );
});

export default JoinButton;
