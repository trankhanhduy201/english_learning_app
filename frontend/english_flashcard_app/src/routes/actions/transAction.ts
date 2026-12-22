import * as transApi from "../../services/transApi";
import type { ActionFunctionArgs } from "react-router-dom";
import { validateCreateTranslationTab } from "../../validations/createTranslationTabValidation";
import type {
  ApiResp,
  Translation,
  UpdateTranslationRequest,
} from "../../types";
import { requireRouteId } from "../../utils/routes";
import type { ActionResult } from "../../types/routes";

export const editTrans = async ({
  request,
  params,
}: ActionFunctionArgs): Promise<
  ActionResult<ApiResp<Translation>>
> => {
  const formData = await request.formData();
  const rawData = Object.fromEntries(formData);
  const validation = await validateCreateTranslationTab(rawData);

  if (validation.errors) {
    return {
      status: "error",
      errors: validation.errors,
    };
  }
  if (!validation.validatedData) {
    throw new Error("Translation validation returned no data");
  }

  const translationId = requireRouteId(params.transId, "Translation ID");
  return transApi.updateTrans(translationId, {
    ...validation.validatedData,
    id: translationId,
  });
};
