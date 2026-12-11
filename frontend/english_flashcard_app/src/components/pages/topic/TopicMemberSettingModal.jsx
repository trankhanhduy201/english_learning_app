import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { Button, Form, InputGroup, Modal, Spinner } from "react-bootstrap";
import { debounce } from "lodash";
import { useFetcher } from "react-router-dom";
import RadioButtons from "../../RadioButtons";
import FieldErrors from "../../FieldErrors";
import { TOPIC_MEMBER_STATUSES } from "../../../configs/appConfig";
import UserAvatar, { getUserDisplayName } from "../../../commons/userAvatar";
import { memberToUserData } from "../../../commons/topicMember";

const TopicMemberSettingModal = memo(({ allMembers, topicId, show, onHide }) => {
  const fetcher = useFetcher();
  const [search, setSearch] = useState("");
  const [initialMap, setInitialMap] = useState();
  const [modalMembers, setModalMembers] = useState({
    displayedMembers: [],
    updatedMembers: {},
  });

  const handleSearch = useMemo(
    () => debounce(
      (value) => setSearch((value ?? "").toString()), 
      300
    ), []
  );

  useEffect(() => {
    return () => handleSearch.cancel();
  }, [handleSearch]);

  useEffect(() => {
    setInitialMap(
      (allMembers || []).reduce((data, item) => {
        data[item.id] = item;
        return data;
      }, {}
    ));
  }, [allMembers]);

  useEffect(() => {
    if (!initialMap) return;

    let filtered = [...Object.values(initialMap)];
    if (search.trim() !== "") {
      filtered = filtered.filter((member) =>
        getUserDisplayName(memberToUserData(member))
          .toLowerCase()
          .includes(search.toLowerCase()),
      );
    }

    filtered.sort((a, b) => {
      if (a.status === "pending") return -1;
      if (b.status === "pending") return 1;
      return new Date(a.joined_at) - new Date(b.joined_at);
    });

    setModalMembers((previous) => ({
      ...previous,
      displayedMembers: filtered,
    }));
  }, [initialMap, search]);

  useEffect(() => {
    if (fetcher.state !== "idle") return;
    if (!fetcher.data) return;
    if (fetcher.data.status === "error") return;

    setModalMembers((previous) => ({
      ...previous,
      updatedMembers: {},
    }));

    let responseData = fetcher.data ?? [];
    if (!Array.isArray(responseData)) {
      responseData = responseData ? [responseData] : [];
    }

    if (responseData.length === 0) return;

    setInitialMap((previous) => {
      const nextMemberData = { ...previous };
      responseData.forEach((item) => {
        const { is_remove, ...updatedItem } = item;
        if (is_remove) {
          delete nextMemberData[item.id];
        } else {
          nextMemberData[item.id] = {
            ...(nextMemberData[item.id] || {}),
            ...updatedItem,
          };
        }
      });
      return nextMemberData;
    });
  }, [fetcher.state, fetcher.data]);

  const changeSettings = useCallback((index, updatedData) => {
    setModalMembers((previous) => {
      const oldSettings = previous.displayedMembers[index];
      if (!oldSettings) return previous;

      const baseStatus = initialMap?.[oldSettings.id]?.status;
      const newSettings = {
        ...oldSettings,
        ...updatedData,
      };

      const displayedMembers = [...previous.displayedMembers];
      const updatedMembers = { ...previous.updatedMembers };

      displayedMembers[index] = newSettings;
      updatedMembers[oldSettings.id] = newSettings;

      if (
        !newSettings.is_remove
        && baseStatus !== undefined
        && newSettings.status === baseStatus
      ) {
        delete updatedMembers[oldSettings.id];
      }

      return {
        ...previous,
        displayedMembers,
        updatedMembers,
      };
    });
  }, [initialMap]);

  const toggleRemove = useCallback(
    (index, isRemove) => changeSettings(index, { is_remove: isRemove }),
    [changeSettings],
  );

  const onChangeStatus = useCallback(
    (index, status) => changeSettings(index, { status }),
    [changeSettings],
  );

  const acceptPendingMember = useCallback((member) => {
    if (!member?.id || member?.status !== "pending") return;

    const formData = new FormData();
    formData.append("_not_revalidate", "1");
    formData.append(
      "updating_member_data",
      JSON.stringify({
        [member.id]: {
          id: member.id,
          status: "read_only",
          is_remove: false,
        }
      })
    );

    fetcher.submit(formData, {
      action: `/topic/${topicId}/members/update`,
      method: "post",
    });
  }, [fetcher, topicId]);

  const updateMemberErrors = useMemo(() => {
    return fetcher.data?.errors?.updating_member_data ?? {};
  }, [fetcher.data]);

  const isUpdateSuccessful = (
    fetcher.state === "idle" &&
    fetcher.data &&
    fetcher.data.status !== "error"
  );

  const getMemberErrors = useCallback((key) => {
    const itemErrors = updateMemberErrors[key];
    if (!itemErrors || typeof itemErrors !== "object") return [];

    return Object.values(itemErrors).reduce((errors, fieldErrors) => {
      if (Array.isArray(fieldErrors)) {
        errors.push(...fieldErrors);
      }
      return errors;
    }, []);
  }, [updateMemberErrors]);

  return (
    <Modal show={show} onHide={onHide}>
      <Modal.Header>
        <div className="w-100">
          {isUpdateSuccessful && (
            <div className="alert alert-success py-2 mb-2" role="alert">
              Topic members are updated successfully
            </div>
          )}

          <InputGroup>
            <Form.Control
              placeholder="Search members..."
              onChange={(event) => handleSearch(event.target.value)}
            />
          </InputGroup>
        </div>
      </Modal.Header>

      <Modal.Body style={{ minHeight: 67 }}>
        {fetcher.state === "submitting" && (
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

        {modalMembers.displayedMembers.length > 0 ? (
          <div className="list-group">
            {modalMembers.displayedMembers.map((memberSettings, index) => (
              <div
                key={memberSettings.id}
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
                    />

                    <Button
                      className="ms-auto me-2"
                      variant="primary"
                      size="sm"
                      onClick={() => toggleRemove(index)}
                      style={{ zIndex: 20 }}
                    >
                      <i className="bi bi-arrow-counterclockwise" /> Undo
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
                    <span>
                      {getUserDisplayName(memberToUserData(memberSettings))}
                    </span>
                  </div>

                  <div className="d-flex align-items-center">
                    {memberSettings.status === "pending" ? (
                      <Button
                        variant="success"
                        size="sm"
                        disabled={
                          fetcher.state === "submitting"
                          || memberSettings.is_remove
                        }
                        onClick={() => acceptPendingMember(memberSettings)}
                      >
                        <i className="bi bi-check-circle text-white me-1" />
                        Accept
                      </Button>
                    ) : (
                      <>
                        <RadioButtons
                          name={`status-${index}`}
                          options={Object.values(TOPIC_MEMBER_STATUSES)}
                          selectedOption={memberSettings.status}
                          disabled={memberSettings.is_remove}
                          onChange={(event) => (
                            onChangeStatus(index, event.target.value)
                          )}
                        />

                        <a
                          className="btn p-0 ms-2"
                          onClick={() => (
                            toggleRemove(index, !memberSettings.is_remove)
                          )}
                          style={{ cursor: "pointer" }}
                        >
                          <i className="bi bi-trash" />
                        </a>
                      </>
                    )}
                  </div>
                </div>

                {getMemberErrors(memberSettings.id).length > 0 && (
                  <FieldErrors
                    errors={getMemberErrors(memberSettings.id)}
                  />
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
          <input type="hidden" name="_not_revalidate" defaultValue="1" />
          <input
            type="hidden"
            name="updating_member_data"
            value={JSON.stringify(modalMembers.updatedMembers)}
          />
          <Button
            type="submit"
            variant="primary"
            disabled={Object.keys(modalMembers.updatedMembers).length === 0}
          >
            <i className="bi bi-pencil-square text-white" />{" "}
            <span className="btn-text">
              {fetcher.state === "submitting" ? "Saving..." : "Save"}
            </span>
          </Button>
        </fetcher.Form>

        <Button variant="secondary" onClick={onHide}>
          <i className="bi bi-arrow-left" /> Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
});

export default TopicMemberSettingModal;
