import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFetcher } from "react-router-dom";
import { debounce } from "lodash";

const useVocabParams = ({ topicId, initialVocabData, initialParams = {} }) => {
  const [params, setParams] = useState(() => ({
    text_search: initialParams.text_search || "",
    created_by: initialParams.created_by || "",
    page: Number(initialParams.page) || 1,
  }));
  const [searchText, setSearchText] = useState(params.text_search);
  const [vocabs, setVocabs] = useState(initialVocabData?.vocabs ?? []);
  const [paginations, setPaginations] = useState(initialVocabData?.paginations ?? null);
  const vocabFetcher = useFetcher();
  const { load:loadVocab } = vocabFetcher
  const isInitialFetch = useRef(true);

  useEffect(() => {
    setVocabs(initialVocabData?.vocabs ?? []);
    setPaginations(initialVocabData?.paginations ?? null);
  }, [initialVocabData]);

  useEffect(() => {
    if (isInitialFetch.current) {
      isInitialFetch.current = false;
      return;
    }

    const searchParams = new URLSearchParams();
    searchParams.set("text_search", params.text_search || "");
    searchParams.set("created_by", params.created_by || "");
    searchParams.set("page", String(params.page || 1));

    loadVocab(`/topic/${topicId}/vocab/list?${searchParams.toString()}`);
  }, [topicId, params, loadVocab]);

  useEffect(() => {
    if (!vocabFetcher.data) return;

    setVocabs(vocabFetcher.data.vocabs ?? []);
    setPaginations(vocabFetcher.data.paginations ?? null);
  }, [vocabFetcher.data]);

  const debouncedTextSearch = useMemo(
    () => debounce((value) => {
      setParams((current) => ({
        ...current,
        text_search: value,
        page: 1,
      }));
    }, 300),
    [],
  );

  useEffect(() => () => debouncedTextSearch.cancel(), [debouncedTextSearch]);

  const onSearchVocab = useCallback((value) => {
    const normalized = (value ?? "").toString().trim();
    setSearchText(normalized);
    debouncedTextSearch(normalized);
  }, [debouncedTextSearch]);

  const onAuthorFilter = useCallback((authorId) => {
    setParams((current) => ({
      ...current,
      created_by: authorId || "",
      page: 1,
    }));
  }, []);

  const onPageChange = useCallback((page) => {
    setParams((current) => ({
      ...current,
      page: Number(page) || 1,
    }));
  }, []);

  const removeVocab = useCallback((vocabId) => {
    setVocabs((current) => current.filter((item) => item.id != vocabId));
  }, []);

  return {
    vocabs,
    setVocabs,
    paginations,
    isFetching: vocabFetcher.state !== "idle",
    searchText,
    selectedAuthor: params.created_by,
    onSearchVocab,
    onAuthorFilter,
    onPageChange,
    removeVocab,
  };
};

export default useVocabParams;
