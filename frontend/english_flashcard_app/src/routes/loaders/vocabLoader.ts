import store from "../../stores/store";
import type { LoaderFunctionArgs } from "react-router-dom";
import { getVocabThunk, getVocabsThunk } from "../../stores/actions/vocabAction";
import type { GetVocabsRequest, PaginationResult, Vocabulary } from "../../types";
import { getRouteId, requireRouteId } from "../../utils/routes";

export const getVocabFilters = (
  { request }: Pick<LoaderFunctionArgs, "request">
): GetVocabsRequest => {
  const searchParams = new URL(request.url).searchParams;
  return {
    page: searchParams.get("page") ?? "1",
    text_search: searchParams.get("text_search") ?? "",
    created_by: getRouteId(searchParams.get("created_by") ?? undefined),
  };
};

export const getVocabs = async (
  { request, params }: LoaderFunctionArgs
): Promise<{
  vocabs: Vocabulary[];
  paginations: PaginationResult<Vocabulary>["pagination"];
}> => {
  try {
    const topicId = requireRouteId(params.topicId, "Topic ID");
    const filters = getVocabFilters({ request });

    const response = await store
      .dispatch(getVocabsThunk({ 
        topicId, inclTranslations: true, filters 
      }))
      .unwrap();

    return {
      vocabs: response.items,
      paginations: response.pagination,
    };
  } catch (error: unknown) {
    throw new Response("", { status: 404 });
  }
};

export const getVocab = async (
  { params }: LoaderFunctionArgs
): Promise<{ 
  vocabPromise: Promise<Vocabulary> | null 
}> => {
  try {
    const topicId = requireRouteId(params.topicId, "Topic ID");
    const vocabParam = params.vocabId;
    let vocabPromise: Promise<Vocabulary> | null = null;
    if (vocabParam !== "new") {
      const vocabId = requireRouteId(vocabParam, "Vocabulary ID");
      vocabPromise = store
        .dispatch(getVocabThunk({ 
          topicId,
          vocabId,
          inclTranslations: true 
        }))
        .unwrap();
    }
    return { vocabPromise };
  } catch (error: unknown) {
    throw new Response("", { status: 404 });
  }
};
