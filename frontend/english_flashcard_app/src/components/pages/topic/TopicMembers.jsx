import { memo, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import UserAvatar from "../../../commons/userAvatar";
import { memberToUserData } from "../../../commons/topicMember";
import TopicMemberSettingModal from "./TopicMemberSettingModal";

const TopicMembers = memo(() => {
  const { topicId } = useParams();
  const allMembers = useSelector((state) => state.topicDetail?.members ?? []);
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
