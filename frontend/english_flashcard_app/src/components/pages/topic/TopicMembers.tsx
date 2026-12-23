import { memo, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import UserAvatar from "../../UserAvatar";
import { memberToUserData } from "../../../utils";
import TopicMemberSettingModal from "./TopicMemberSettingModal";
import type { RootState } from "../../../stores/store";

const TopicMembers = memo(() => {
  const { topicId } = useParams();
  const allMembers = useSelector(
    (state: RootState) => state.topicDetail?.members ?? [],
  );
  const [showModal, setShowModal] = useState(false);

  const defaultDisplayedMembers = useMemo(
    () => allMembers.slice(0, 15),
    [allMembers],
  );

  return (
    <>
      <div className="d-flex align-items-center">
        {defaultDisplayedMembers.map((memberSettings) => (
          <span key={memberSettings.id} className="me-2">
            <UserAvatar
              user={memberToUserData(memberSettings)}
              size={45}
              className="member-avatar"
            />
          </span>
        ))}

        {defaultDisplayedMembers.length > 0 && (
          <button
            type="button"
            className="btn p-0 text-secondary ms-1"
            onClick={() => setShowModal(true)}
            style={{ fontSize: "1.5rem", fontWeight: "bold" }}
          >
            &#x2026;
          </button>
        )}
      </div>

      {defaultDisplayedMembers.length === 0 && (
        <div className="text-muted text-center">No subscribers yet.</div>
      )}

      <TopicMemberSettingModal
        allMembers={allMembers}
        topicId={topicId}
        show={showModal}
        onHide={() => setShowModal(false)}
      />
    </>
  );
});

export default TopicMembers;
