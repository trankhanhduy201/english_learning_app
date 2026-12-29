import * as transApi from "../../services/transApi";
import type { ActionFunctionArgs } from "react-router-dom";
import type {
  ApiResp,
  Translation,
} from "../../types";
import { isErrorResult, requireRouteId } from "../../utils";
import type { ActionResult } from "../../types";
import {
  validateCreateTranslationTab,
  validateRawData,
} from "../../validations";

export const editTrans = async ({
  request,
  params,
}: ActionFunctionArgs): Promise<
  ActionResult<ApiResp<Translation>>
> => {
  const validatedData = await validateRawData(
    Object.fromEntries(await request.formData()),
    validateCreateTranslationTab,
  );
  if (isErrorResult(validatedData)) return validatedData;

  const translationId = requireRouteId(params.transId, "Translation ID");
  return transApi.updateTrans(translationId, {
    ...validatedData,
    id: translationId,
  });
};
