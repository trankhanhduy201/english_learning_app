import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  removeVocab,
  setVocabFilters,
  setVocabItems,
} from "../stores/slices/topicSlice";
import { getVocabsThunk } from "../stores/actions/vocabAction";
import { debounce } from "lodash";

export const useVocabSearch = ({ topicId }) => {
  const filterParams = useSelector(
    (state) => state.topicDetail?.vocabFilters ?? {
      text_search: "",
      created_by: "",
      page: 1,
    },
  );
  const [searchText, setSearchText] = useState("");
  const [isFetching, setIsFetching] = useState(false);
  const dispatch = useDispatch();
  const vocabs = useSelector((state) => state.topicDetail?.vocabs?.items ?? []);
  const paginations = useSelector((state) => state.topicDetail?.vocabs?.pagination ?? null);
  const forceReloadVocab = useSelector((state) => state.topicDetail?.force_reload_vocab ?? false);
  const isInitialFetch = useRef(true);

  const reloadVocabs = useCallback(async () => {
    setIsFetching(true);
    try {
      await dispatch(getVocabsThunk({
        topicId,
        inclTranslations: true,
        filters: filterParams,
      })).unwrap();
    } finally {
      setIsFetching(false);
    }
  }, [dispatch, topicId, filterParams]);

  useEffect(() => {
    if (isInitialFetch.current) {
      isInitialFetch.current = false;
      return;
    }

    reloadVocabs();
  }, [filterParams, reloadVocabs]);

  useEffect(() => {
    if (!forceReloadVocab) return;
    reloadVocabs();
  }, [forceReloadVocab, reloadVocabs]);

  const debouncedTextSearch = useMemo(
    () => debounce((value) => {
      dispatch(setVocabFilters({
        ...filterParams,
        text_search: value,
        page: 1,
      }));
    }, 300),
    [dispatch, filterParams],
  );

  useEffect(
    () => () => debouncedTextSearch.cancel(), 
    [debouncedTextSearch]
  );

  const onSearchText = useCallback((value) => {
    const normalized = (value ?? "").toString().trim();
    setSearchText(normalized);
    debouncedTextSearch(normalized);
  }, [debouncedTextSearch]);

  const onAuthorFilter = useCallback((authorId) => {
    dispatch(setVocabFilters({
      ...filterParams,
      created_by: authorId || "",
      page: 1,
    }));
  }, [dispatch, filterParams]);

  const onPageChange = useCallback((page) => {
    dispatch(setVocabFilters({
      ...filterParams,
      page: Number(page) || 1,
    }));
  }, [dispatch, filterParams]);

  const setVocabs = useCallback((updater) => {
    const nextItems = typeof updater === "function"
      ? updater(vocabs)
      : updater;
    dispatch(setVocabItems(nextItems));
  }, [dispatch, vocabs]);

  const removeVocabById = useCallback((vocabId) => {
    dispatch(removeVocab(vocabId));
  }, [dispatch]);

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
    removeVocab: removeVocabById,
  };
};

export default useVocabSearch;