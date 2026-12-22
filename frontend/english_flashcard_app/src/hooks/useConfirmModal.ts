import { useState } from "react";

interface UseConfirmModalArgs {
  submitActionCallback?: () => void | Promise<void>;
}

const useConfirmModal = ({
  submitActionCallback,
}: UseConfirmModalArgs) => {
  const [isShowModal, setIsShowModal] = useState(false);
  const [isSubmmiting, setIsSubmmiting] = useState(false);

  const showConfirmModal = () => setIsShowModal(true);
  const hideConfirmModal = () => setIsShowModal(false);
  const onClickYes = async () => {
    setIsSubmmiting(true);
    if (submitActionCallback) {
      await submitActionCallback();
    }
    setIsSubmmiting(false);
    hideConfirmModal();
  };

  return {
    isShowModal,
    isSubmmiting,
    showConfirmModal,
    hideConfirmModal,
    onClickNo: hideConfirmModal,
    onClickYes,
  };
};

export default useConfirmModal;
