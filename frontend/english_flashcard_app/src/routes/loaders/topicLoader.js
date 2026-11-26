import { redirect } from "react-router-dom";
import store from "../../stores/store";
import { getTopicsThunk, getTopicThunk } from "../../stores/actions/topicAction";
import { getVocabsThunk } from "../../stores/actions/vocabAction";
import { getMembers } from "../../services/topicApi";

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
        topics: resp.data ?? [],
        paginations: resp.meta?.paginations ?? null,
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
    const membersPromise = getMembers(topicId).then((resp) =>
      resp.status === "error" ? [] : resp.data ?? []
    );

    const vocabsPromise = store
      .dispatch(getVocabsThunk({ topicId, inclTranslations: true }))
      .unwrap()
      .then(async (resp) => ({
        vocabs: resp.data ?? [],
        paginations: resp.meta?.paginations ?? null,
        members: await membersPromise,
      }));

    const topicData = store
      .dispatch(getTopicThunk({ topicId }))
      .unwrap()
      .then((resp) => resp.data);

    return {
      topicData,
      vocabsPromise,
    };
  } catch (error) {
    throw new Response("", { status: 404 });
  }
};
