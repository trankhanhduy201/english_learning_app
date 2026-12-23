import useConfirmModal from "../hooks/useConfirmModal";
import ConfirmModal from "./ConfirmModal";
import { memo } from "react";
import { useFetcher } from "react-router-dom";
import type { logout } from "../routes/actions/loginAction";
import type { RouteData } from "../types";

interface LogoutItemProps {
  children: React.ReactNode;
  revokeTokens?: boolean;
}

const LogoutItem = memo(({
  children,
  revokeTokens = false,
}: LogoutItemProps) => {
  const logoutFetcher = useFetcher<RouteData<ReturnType<typeof logout>>>();
  const confirmLogoutModal = useConfirmModal({
    submitActionCallback: async () => {
      return new Promise((resolve) => {
        setTimeout(() => {
          return resolve(
            (async () => {
              const formData = new FormData();
              formData.append("_not_revalidate", "1");
              formData.append(
                "revoke_tokens",
                String(revokeTokens ? 1 : 0),
              );
              return await logoutFetcher.submit(formData, {
                action: '/logout',
                method: 'post'
              })}
            )()
          );
        }, 3000);
      });
    },
  });

  return (
    <>
      <div onClick={() => confirmLogoutModal.showConfirmModal()}>
        {children}
      </div>
      {confirmLogoutModal.isShowModal && (
        <ConfirmModal
          message={revokeTokens 
            ? "Are you sure you want to logout all machines? " 
            : "Are you sure you want to logout?"
          }
          isShow={confirmLogoutModal.isShowModal}
          isSubmmiting={confirmLogoutModal.isSubmmiting}
          onClose={confirmLogoutModal.onClickNo}
          onSubmit={confirmLogoutModal.onClickYes}
        />
      )}
    </>
  );
});

export default LogoutItem;
