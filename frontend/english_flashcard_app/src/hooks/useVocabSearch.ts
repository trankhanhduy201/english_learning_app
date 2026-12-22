import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { debounce } from "lodash";
import { getVocabsThunk } from "../stores/actions/vocabAction";
import { setVocabFilters, setVocabItems } from "../stores/slices/topicSlice";
import type { AppDispatch, RootState } from "../stores/store";
import type { Vocabulary } from "../types/vocabularies";
import type { TopicVocabFilter } from "../types/redux/slices";

interface UseVocabSearchArgs {
  topicId: string | undefined;
}

type VocabUpdater =
  | Vocabulary[]
  | ((vocabs: Vocabulary[]) => Vocabulary[]);

export const useVocabSearch = ({ topicId }: UseVocabSearchArgs) => {
  const filterParams = useSelector(
    (state: RootState) => state.topicDetail.vocabFilters,
  );
  const [searchText, setSearchText] = useState("");
  const [isFetching, setIsFetching] = useState(false);
  const dispatch = useDispatch<AppDispatch>();
  const vocabs = useSelector(
    (state: RootState) => state.topicDetail.vocabs.items,
  );
  const paginations = useSelector(
    (state: RootState) => state.topicDetail.vocabs.pagination,
  );
  const forceReloadVocab = useSelector(
    (state: RootState) => state.topicDetail.force_reload_vocab,
  );
  const isInitialFetch = useRef(true);

  const reloadVocabs = useCallback(async () => {
    if (!topicId) return;

    setIsFetching(true);
    try {
      await dispatch(
        getVocabsThunk({
          topicId: Number(topicId),
          inclTranslations: true,
          filters: {
            ...filterParams,
            created_by: filterParams.created_by
              ? Number(filterParams.created_by)
              : undefined,
          },
        }),
      ).unwrap();
    } finally {
      setIsFetching(false);
    }
  }, [dispatch, topicId, filterParams]);

  useEffect(() => {
    if (isInitialFetch.current) {
      isInitialFetch.current = false;
      return;
    }
    void reloadVocabs();
  }, [filterParams, reloadVocabs]);

  useEffect(() => {
    if (!forceReloadVocab) return;
    void reloadVocabs();
  }, [forceReloadVocab, reloadVocabs]);

  const debouncedTextSearch = useMemo(
    () =>
      debounce((value: string) => {
        const nextFilters: Partial<TopicVocabFilter> = {
          ...filterParams,
          text_search: value,
          page: 1,
        };
        dispatch(setVocabFilters(nextFilters));
      }, 300),
    [dispatch, filterParams],
  );

  useEffect(
    () => () => debouncedTextSearch.cancel(),
    [debouncedTextSearch],
  );

  const onSearchText = useCallback(
    (value: string | number | null | undefined) => {
      const normalized = (value ?? "").toString().trim();
      setSearchText(normalized);
      debouncedTextSearch(normalized);
    },
    [debouncedTextSearch],
  );

  const onAuthorFilter = useCallback(
    (authorId: string | number | null | undefined) => {
      dispatch(
        setVocabFilters({
          ...filterParams,
          created_by: authorId ? String(authorId) : "",
          page: 1,
        }),
      );
    },
    [dispatch, filterParams],
  );

  const onPageChange = useCallback(
    (page: string | number) => {
      dispatch(
        setVocabFilters({
          ...filterParams,
          page: Number(page) || 1,
        }),
      );
    },
    [dispatch, filterParams],
  );

  const setVocabs = useCallback(
    (updater: VocabUpdater) => {
      dispatch(setVocabItems(
        typeof updater === "function" ? updater(vocabs) : updater,
      ));
    },
    [dispatch, vocabs],
  );

  return {
    vocabs,
    setVocabs,
    paginations,
    isFetching,
    searchText,
    selectedAuthor: filterParams.created_by,
    onSearchText,
    onAuthorFilter,
    onPageChange,
  };
};

export default useVocabSearch;
