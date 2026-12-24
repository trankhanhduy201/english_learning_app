import { useState } from "react";

interface UseConfirmModalArgs {
  submitActionCallback?: () => Promise<void> | void;
}

interface UseConfirmModalReturn {
  isShowModal: boolean;
  isSubmitting: boolean;
  showConfirmModal: () => void;
  hideConfirmModal: () => void;
  onClickNo: () => void;
  onClickYes: () => Promise<void>;
}

const useConfirmModal = (
  { submitActionCallback }: UseConfirmModalArgs
): UseConfirmModalReturn => {
  const [isShowModal, setIsShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const showConfirmModal = () => setIsShowModal(true);
  const hideConfirmModal = () => setIsShowModal(false);

  const onClickYes = async () => {
    try {
      setIsSubmitting(true);
      await submitActionCallback?.();
      hideConfirmModal();
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    isShowModal,
    isSubmitting,
    showConfirmModal,
    hideConfirmModal,
    onClickNo: hideConfirmModal,
    onClickYes,
  };
};

export default useConfirmModal;
