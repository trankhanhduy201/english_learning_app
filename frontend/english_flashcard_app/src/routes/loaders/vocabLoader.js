import store from "../../stores/store";
import { getVocabThunk, getVocabsThunk } from "../../stores/actions/vocabAction";

export const getVocabFilters = ({ request }) => {
  const searchParams = new URL(request.url).searchParams;
  return {
    page: searchParams.get('page') || 1,
    text_search: searchParams.get('text_search') || '',
    created_by: searchParams.get('created_by') || '',
  };
};

export const getVocabs = async ({ request, params }) => {
  try {
    const { topicId } = params;
    const filters = getVocabFilters({ request })

    const response = await store
      .dispatch(getVocabsThunk({ 
        topicId, inclTranslations: true, filters 
      }))
      .unwrap();

    return {
      vocabs: response.data ?? [],
      paginations: response.meta?.paginations ?? null,
    };
  } catch (error) {
    throw new Response("", { status: 404 });
  }
};

export const getVocab = async ({ request, params }) => {
  try {
    let vocabPromise = null;
    const { topicId, vocabId } = params;
    if (params.vocabId !== "new") {
      vocabPromise = store
        .dispatch(getVocabThunk({ 
          topicId,
          vocabId,
          inclTranslations: true 
        }))
        .unwrap()
        .then((resp) => resp.data);
    }
    return { vocabPromise };
  } catch (error) {
    throw new Response("", { status: 404 });
  }
};
