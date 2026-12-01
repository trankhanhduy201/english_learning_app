import { useState, useEffect, useMemo, useCallback, memo } from "react";
import { Modal, Button, Form, InputGroup, Spinner } from "react-bootstrap";
import { debounce } from "lodash";
import { useFetcher } from "react-router-dom";
import { useSelector } from "react-redux";
import RadioButtons from "../../RadioButtons";
import FieldErrors from "../../FieldErrors";
import { TOPIC_MEMBER_STATUSES } from "../../../configs/appConfig";
import UserAvatar, { getUserDisplayName } from "../../../commons/userAvatar";
import { memberToUserData } from "../../../commons/topicMember"; 

const TopicMembers = memo(({ defaultMembers, topicId }) => {
  const fetcher = useFetcher();
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState("");
  const [initialMap, setInitialMap] = useState();
  const [modalMembers, setModalMembers] = useState({
    'displayedMembers': [],
    'updatedMembers': {}
  });

  const allMembers = useSelector((state) => state.topicDetail?.members ?? []);

  const handleSearch = useMemo(
    () =>
      debounce((value) => {
        setSearch((value ?? "").toString());
      }, 300),
    []
  );

  useEffect(() => {
    return () => {
      handleSearch.cancel();
    };
  }, [handleSearch]);

  useEffect(() => {
    // For first assignment
    setInitialMap(prev =>
      (allMembers || []).reduce((data, item) => {
        data[item.member_id] = item;
        return data;
      }, {}));
  }, [allMembers]);

  useEffect(() => {
    if (!initialMap) return;

    let filtered = [...Object.values(initialMap)];
    if (search.trim() !== "") {
      filtered = filtered.filter((u) =>
        getUserDisplayName(
          memberToUserData(u)
        )
        .toLowerCase()
        .includes(search.toLowerCase())
      );
    }
    
    // Prioritize pending members
    filtered.sort((a, b) => {
      if (a.status === "pending") return -1;
      if (b.status === "pending") return 1;

      return new Date(a.joined_at) - new Date(b.joined_at);
    });
    setModalMembers(prev => ({ ...prev, displayedMembers: filtered }));
  }, [initialMap, search]);

  useEffect(() => {
    if (fetcher.state !== 'idle') return;
    if (fetcher.data?.status === 'error') return;

    // Reset updated data in modal
    setModalMembers(prev => ({ ...prev, updatedMembers: {} }));

    let respData = fetcher.data ?? [];
    if (!Array.isArray(respData)) {
      respData = respData ? [respData] : [];
    }

    if (respData.length === 0) return;

    // Set data for initial mapping for second time when settings are changed
    setInitialMap(prev => {
      const newMemberDatas = { ...prev };
      respData.forEach(item => {
        const { is_remove, ...updatedItem } = item;
        if (is_remove) {
          delete newMemberDatas[item.member];
        } else {
          newMemberDatas[item.member] = {
            ...(newMemberDatas[item.member] || {}), 
            ...updatedItem
          }
        }
      });
      return newMemberDatas;
    });
  }, [fetcher.state, fetcher.data]);

  const changeSettings = useCallback(
    (index, updatedData) => {
      setModalMembers(prev => {
        const oldSettings = prev.displayedMembers[index];
        if (!oldSettings) return prev;

        const memberId = oldSettings.member_id;
        const baseStatus = initialMap?.[memberId]?.status;

        const newSettings = {
          ...oldSettings,
          ...updatedData
        };

        // Clone state safely
        const nextDisplayedMembers = [...prev.displayedMembers];
        const nextUpdatedMembers = {
          ...prev.updatedMembers
        };

        // Apply updates
        nextDisplayedMembers[index] = newSettings;
        nextUpdatedMembers[memberId] = newSettings;

        // Remove from updatedMembers if unchanged
        if (
          !newSettings.is_remove &&
          baseStatus !== undefined &&
          newSettings.status === baseStatus
        ) {
          delete nextUpdatedMembers[memberId];
        }

        return {
          ...prev,
          displayedMembers: nextDisplayedMembers,
          updatedMembers: nextUpdatedMembers
        };
      });
    },
    [initialMap]
  );

  const toggleRemove = useCallback(
    (index, isRemove) => changeSettings(index, { is_remove: isRemove })
  );

  const onChangeStatus = useCallback(
    (index, status) => changeSettings(index, { status })
  );

  const acceptPendingMember = useCallback((member) => {
    if (!member?.id || member.status !== "pending") return;

    const formData = new FormData();
    formData.append("_not_revalidate", "1");
    formData.append(
      "updating_member_data",
      JSON.stringify({ id: member.id, status: "read_only" })
    );

    fetcher.submit(formData, {
      action: `/topic/${topicId}/members/update`,
      method: "post"
    });
  }, [fetcher, topicId]);

  const defaultDisplayedMembers = useMemo(
    () => {
      const sliceMembers = initialMap
        ? [...Object.values(initialMap)]
        : [];
      return sliceMembers.length > 0
        ? sliceMembers.slice(0, 15)
        : defaultMembers;
    },
    [initialMap, defaultMembers]
  );

  const updateMemberErrors = useMemo(() => {
    return fetcher.data?.errors?.updating_member_data ?? {};
  }, [fetcher.data]);

  const getMemberErrors = useCallback((key) => {
    const itemErrors = updateMemberErrors[key];
    if (!itemErrors || typeof itemErrors !== "object") return [];

    return Object.values(itemErrors).reduce((acc, fieldErrors) => {
      if (Array.isArray(fieldErrors)) {
        acc.push(...fieldErrors);
      }
      return acc;
    }, []);
  }, [updateMemberErrors]);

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

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header>
          <InputGroup>
            <Form.Control
              placeholder="Search members..."
              onChange={(e) => handleSearch(e.target.value)}
            />
          </InputGroup>
        </Modal.Header>

        <Modal.Body style={{ minHeight: 67 }}>
          {(fetcher.state === 'submitting') && (
            <div
              className="position-absolute top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"
              style={{
                backdropFilter: "blur(2px)",
                background: "rgba(255,255,255,0.6)",
                zIndex: 50,
              }}
            >
              <Spinner animation="border" />
            </div>
          )}
          {(modalMembers.displayedMembers && modalMembers.displayedMembers.length > 0) ? (
            <div className="list-group">
              {modalMembers.displayedMembers.map((memberSettings, index) => (
                <div
                  key={memberSettings.member_id}
                  className="list-group-item position-relative"
                  style={{ minHeight: 50 }}
                >
                  {memberSettings.is_remove && (
                    <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center">
                      <div
                        className="position-absolute top-0 start-0 w-100 h-100"
                        style={{
                          background: "rgba(255,255,255,0.65)",
                          zIndex: 10,
                        }}
                      ></div>

                      <Button
                        className="ms-auto me-2"
                        variant="primary"
                        size="sm"
                        onClick={() => toggleRemove(index)}
                        style={{ zIndex: 20 }}
                      >
                        <i className="bi bi-arrow-counterclockwise"></i> Undo
                      </Button>
                    </div>
                  )}

                  <div
                    className="d-flex justify-content-between align-items-center"
                    style={{ opacity: memberSettings.is_remove ? 0.4 : 1 }}
                  >
                    <div className="d-flex align-items-center">
                      <div className="me-2">
                        <UserAvatar
                          user={memberToUserData(memberSettings)}
                          size={35}
                        />
                      </div>
                      <span>{getUserDisplayName(memberToUserData(memberSettings))}</span>
                    </div>

                    <div className="d-flex align-items-center">
                      {memberSettings.status === "pending" ? (
                        <Button
                          variant="success"
                          size="sm"
                          disabled={fetcher.state === "submitting" || memberSettings.is_remove}
                          onClick={() => acceptPendingMember(memberSettings)}
                        >
                          <i className="bi bi-check-circle text-white me-1"></i>
                          Accept
                        </Button>
                      ) : (
                        <>
                          <RadioButtons
                            name={`status-${index}`}
                            options={Object.values(TOPIC_MEMBER_STATUSES)}
                            selectedOption={memberSettings.status}
                            disabled={memberSettings.is_remove}
                            onChange={(e) => onChangeStatus(index, e.target.value)}
                          />

                          <a
                            className="btn p-0 ms-2"
                            onClick={() => toggleRemove(index, !memberSettings.is_remove)}
                            style={{ cursor: "pointer" }}
                          >
                            <i className="bi bi-trash"></i>
                          </a>
                        </>
                      )}
                    </div>
                  </div>

                  {getMemberErrors(memberSettings.id).length > 0 && (
                    <FieldErrors errors={getMemberErrors(memberSettings.id)} />
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-muted text-center">No members found.</div>
          )}
        </Modal.Body>

        <Modal.Footer>
          <fetcher.Form method="post" action={`/topic/${topicId}/members/update`}>
            <input type="hidden" name="_not_revalidate" defaultValue={"1"} />
            <input
              type="hidden"
              name="updating_member_data"
              value={JSON.stringify(modalMembers.updatedMembers)}
            />
            <Button
              type="submit"
              variant="primary"
              disabled={Object.values(modalMembers.updatedMembers).length == 0}
            >
              <i className="bi bi-pencil-square text-white"></i>{" "}
              <span className="btn-text">
                {fetcher.state === "submitting" ? "Saving..." : "Save"}
              </span>
            </Button>
          </fetcher.Form>

          <Button variant="secondary" onClick={() => setShowModal(false)}>
            <i className="bi bi-arrow-left"></i> Close
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
});

export default TopicMembers;
