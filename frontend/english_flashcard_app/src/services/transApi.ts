import { callApi } from "./apiService";
import type {
  ApiCallOptions,
  ApiResp,
  UpdateTranslationRequest,
  Translation,
} from "../types";

export const updateTrans = async (
  id: string | number,
  data: UpdateTranslationRequest,
  options: ApiCallOptions = {},
): Promise<ApiResp<Translation>> =>
  callApi<Translation>(`/translations/${id}/`, {
    method: "PUT",
    body: JSON.stringify(data),
    ...options,
  });
