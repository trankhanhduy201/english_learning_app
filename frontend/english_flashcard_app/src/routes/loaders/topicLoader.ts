import { redirect } from "react-router-dom";
import type { LoaderFunctionArgs } from "react-router-dom";
import store from "../../stores/store";
import {
  getTopicsThunk,
  getTopicThunk,
  getMembersThunk,
} from "../../stores/actions/topicAction";
import { getVocabsThunk } from "../../stores/actions/vocabAction";
import type {
  GetTopicsRequest,
  Topic,
  TopicMember,
  PaginationResult,
  Vocabulary,
} from "../../types";
import { getRouteId } from "../../types/routes";

export const getFilters = (
  { request }: Pick<LoaderFunctionArgs, "request">
): GetTopicsRequest => {
  const searchParams = new URL(request.url).searchParams;
  const learningLanguage = searchParams.get("learning_language");
  return {
    page: searchParams.get("page") ?? "1",
    text_search: searchParams.get("text_search") ?? "",
    learning_language:
      learningLanguage === "en" || learningLanguage === "vn" || learningLanguage === "ja"
        ? learningLanguage
        : undefined,
    only_my_topic: searchParams.get("only_my_topic") ?? "",
  };
};

export const getTopics = async (
  { request }: LoaderFunctionArgs
): Promise<{
  topicDatas: Promise<{ 
    topics: Topic[]; 
    paginations: PaginationResult<Topic>["pagination"] 
  }>;
}> => {
  try {
    const topicDatas = store
      .dispatch(getTopicsThunk({
        filters: getFilters({ request })
      }))
      .unwrap()
      .then((resp) => ({
        topics: resp.items,
        paginations: resp.pagination,
      }));
    return { topicDatas };
  } catch (error: unknown) {
    throw new Response("", { status: 400 });
  }
};

export const getTopic = async (
  { params }: LoaderFunctionArgs
): Promise<{
  topicData: Promise<Topic>;
  vocabsPromise: Promise<PaginationResult<Vocabulary>>;
  membersPromise: Promise<TopicMember[]>;
} | Response> => {
  const topicId = getRouteId(params.topicId);
  if (topicId === undefined) {
    return redirect("/topics");
  }

  try {
    const membersPromise = store
      .dispatch(getMembersThunk({ topicId }))
      .unwrap();

    const vocabsPromise = store
      .dispatch(getVocabsThunk({ topicId, inclTranslations: true }))
      .unwrap();

    const topicData = store
      .dispatch(getTopicThunk({ topicId }))
      .unwrap()

    return {
      topicData,
      vocabsPromise,
      membersPromise,
    };
  } catch (error: unknown) {
    throw new Response("", { status: 404 });
  }
};

export const getTopicLearn = async (
  { params }: LoaderFunctionArgs
): Promise<{ vocabsPromise: Promise<Vocabulary[]> } | Response> => {
  
  const topicId = getRouteId(params.topicId);
  if (topicId === undefined) {
    return redirect("/topics");
  }

  try {
    const vocabsPromise = store
      .dispatch(getVocabsThunk({ topicId, inclTranslations: true }))
      .unwrap()
      .then((resp) => resp.items)

    return {
      vocabsPromise
    };
  } catch (error: unknown) {
    throw new Response("", { status: 404 });
  }
};
