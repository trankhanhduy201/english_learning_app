import React from "react";
import { Modal, Button } from "react-bootstrap";
import LoadingSpinner from "./LoadingSpinner";

interface ConfirmModalProps {
  isShow: boolean;
  isSubmitting: boolean;
  message: string;
  onClose: () => void;
  onSubmit: () => void | Promise<void>;
}

const ConfirmModal = ({
  isShow,
  isSubmitting,
  message,
  onClose,
  onSubmit,
}: ConfirmModalProps) => {
  return (
    <Modal show={isShow} /* onHide={onClose} */ centered>
      <Modal.Header /* closeButton */>
        <Modal.Title>Confirm</Modal.Title>
      </Modal.Header>
      <Modal.Body>{message}</Modal.Body>
      <Modal.Footer>
        <Button variant="primary" onClick={onSubmit} disabled={isSubmitting}>
          {isSubmitting && <LoadingSpinner color={"light"} size={"sm"} />} Yes
        </Button>
        <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
          No
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default ConfirmModal;
