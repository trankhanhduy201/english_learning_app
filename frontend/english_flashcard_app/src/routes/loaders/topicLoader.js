import { redirect } from "react-router-dom";
import store from "../../stores/store";
import {
  getTopicsThunk,
  getTopicThunk,
  getMembersThunk,
} from "../../stores/actions/topicAction";
import { getVocabsThunk } from "../../stores/actions/vocabAction";

export const getFilters = ({ request }) => {
  const searchParams = new URL(request.url).searchParams;
  return {
    'page': searchParams.get('page') || 1,
    'text_search': searchParams.get('text_search') || '',
    'learning_language': searchParams.get('learning_language') || '',
    'only_my_topic': searchParams.get('only_my_topic') || ''
  }
}

export const getTopics = async ({ request }) => {
  try {
    const topicDatas = store
      .dispatch(getTopicsThunk({
        filters: getFilters({ request })
      }))
      .unwrap()
      .then((resp) => ({
        topics: resp.items ?? [],
        paginations: resp.pagination ?? null,
      }));
    return { topicDatas };
  } catch (error) {
    throw new Response("", { status: 400 });
  }
};

export const getTopic = async ({ request, params }) => {
  const { topicId } = params;
  if (isNaN(topicId)) {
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
  } catch (error) {
    throw new Response("", { status: 404 });
  }
};

export const getTopicLearn = async ({ params }) => {
  const { topicId } = params;
  if (isNaN(topicId)) {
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
  } catch (error) {
    throw new Response("", { status: 404 });
  }
};
