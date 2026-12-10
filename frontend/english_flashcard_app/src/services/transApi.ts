import { callApi } from "./apiService";
import type { ApiCallOptions, ApiResp } from "./apiService.types";
import type {
  UpdateTranslationRequest,
  TranslationData,
} from "./transApi.types";

export type {
  UpdateTranslationRequest,
  TranslationData,
} from "./transApi.types";

export const updateTrans = async (
  id: string | number,
  data: UpdateTranslationRequest,
  options: ApiCallOptions = {},
): Promise<ApiResp<TranslationData>> =>
  callApi<TranslationData>(`/translations/${id}/`, {
    method: "PUT",
    body: JSON.stringify(data),
    ...options,
  });
