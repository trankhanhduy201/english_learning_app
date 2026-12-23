
import { memo, useEffect } from "react";
import { useFetcher } from "react-router-dom";
import useConfirmModal from "../hooks/useConfirmModal";
import ConfirmModal from "./ConfirmModal";
import type { FetcherWithComponents } from "react-router-dom";
import { isErrorResult } from "../utils";
import type { editTopic } from "../routes/actions/topicAction";
import type { editVocab } from "../routes/actions/vocabAction";
import type { deleteTopics } from "../routes/actions/topicAction";
import type { deleteVocabs } from "../routes/actions/vocabAction";
import type { RouteData } from "../types";

export type DeleteConfirmFetcherData =
  | RouteData<ReturnType<typeof editTopic>>
  | RouteData<ReturnType<typeof editVocab>>
  | RouteData<ReturnType<typeof deleteTopics>>
  | RouteData<ReturnType<typeof deleteVocabs>>;

interface DeleteConfirmButtonProps {
  action: string;
  method?: "delete" | "post" | "put" | "patch";
  formName?: string;
  allowHideBtnText?: boolean;
  revalidate?: boolean;
  additionalCallback?: ((id?: number | string) => void) | null;
  btnClass?: string;
  color?: string;
  label?: string;
  confirmMessage?: string;
  fetcher?: FetcherWithComponents<DeleteConfirmFetcherData> | null;
  expectedId?: number | string | null;
  disabled?: boolean;
}

const DeleteConfirmButton = memo(
  ({
    action,
    method = "delete",
    formName = "",
    allowHideBtnText = true,
    revalidate = true,
    additionalCallback = null,
    btnClass = "btn-danger",
    color = "white",
    label = "Delete",
    confirmMessage = "Are you sure you want to delete data?",
    fetcher: parentFetcher = null,
    expectedId = null,
    disabled = false,
  }: DeleteConfirmButtonProps) => {
    // Fetcher
    const localFetcher = useFetcher<DeleteConfirmFetcherData>();
    const submitFetcher = parentFetcher ?? localFetcher;

    // Submission state
    const currentSubmittedId =
      expectedId == null
        ? null
        : submitFetcher.formData?.get("_submit_id");

    const isDeletingThisItem =
      submitFetcher.state === "submitting" &&
      (expectedId == null
        ? true
        : String(currentSubmittedId ?? "") === String(expectedId));

    // Confirm modal
    const confirmDeleteModal = useConfirmModal({
      submitActionCallback: async () => {
        const formData = new FormData();

        if (!revalidate) {
          formData.append("_not_revalidate", "1");
        }

        if (formName) {
          formData.append("_form_name", formName);
        }

        if (expectedId != null) {
          formData.append("_submit_id", String(expectedId));
        }

        return await submitFetcher.submit(formData, {
          action,
          method,
        });
      },
    });

    // Success callback
    useEffect(() => {
      if (!additionalCallback) return;

      if (
        submitFetcher.state !== "idle"
        || !submitFetcher.data
        || isErrorResult(submitFetcher.data)
      ) {
        return;
      }

      const responseData = submitFetcher.data;
      const respId =
        typeof responseData === "object"
        && responseData !== null
        && "id" in responseData
        && (
          typeof responseData.id === "number"
          || typeof responseData.id === "string"
        )
          ? responseData.id
          : undefined;
      additionalCallback(respId);
    }, [
      submitFetcher.state,
      submitFetcher.data,
      additionalCallback,
    ]);

    // Button configuration
    const displayLabel = isDeletingThisItem
      ? "Deleting..."
      : label;

    return (
      <>
        <button
          type="button"
          className={`btn ${btnClass}`}
          onClick={() => confirmDeleteModal.showConfirmModal()}
          disabled={isDeletingThisItem || disabled}
        >
          <i
            className="bi bi-trash"
            style={{ color }}
          ></i>

          {label && (
            <span
              className={`btn-text ${
                allowHideBtnText ? "--d-sm-none" : ""
              }`}
              style={{ color }}
            >
              {displayLabel}
            </span>
          )}
        </button>

        {confirmDeleteModal.isShowModal && (
          <ConfirmModal
            message={confirmMessage}
            isShow={confirmDeleteModal.isShowModal}
            isSubmmiting={confirmDeleteModal.isSubmmiting}
            onClose={confirmDeleteModal.onClickNo}
            onSubmit={confirmDeleteModal.onClickYes}
          />
        )}
      </>
    );
  }
);

export default DeleteConfirmButton;