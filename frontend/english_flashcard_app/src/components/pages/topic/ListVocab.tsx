import {
  memo,
  useCallback,
  useEffect,
  useMemo,
} from "react";
import { Link, useFetcher, useParams } from "react-router-dom";
import ListVocabTable from "./ListVocabTable";
import LoadingOverlay from "../../LoadingOverlay";
import DeleteConfirmButton from "../../DeleteConfirmButton";
import useAudio from "../../../hooks/useAudio";
import useFetchAudioNotification from "../../../hooks/useFetchAudioNotification";
import Pagination from "../../Pagination";
import { getUserDisplayName } from "../../UserAvatar";
import { useSelector } from "react-redux";
import useVocabSearch from "../../../hooks/useVocabSearch";
import type { Topic, Vocabulary } from "../../../types";
import type { ApiPaginationMeta } from "../../../types";
import type { editVocab } from "../../../routes/actions/vocabAction";
import type { RouteData } from "../../../types";

interface TopicData {
  topicId: string;
  topicName: string;
}

interface AuthorOption {
  id: number | string;
  name: string;
}

interface ListVocabDetailProps {
  topicData: TopicData;
  vocabDatas: Vocabulary[];
  paginations: ApiPaginationMeta["paginations"] | null;
  authors: AuthorOption[];
  isSearching: boolean;
  searchText: string;
  selectedAuthor: string;
  onSearchText: (text: string) => void;
  onAuthorFilter: (author: string) => void;
  onPageChange: (page: number) => void;
}

const ListVocabDetail = memo(({
  topicData,
  vocabDatas,
  paginations,
  authors = [],
  isSearching,
  searchText,
  selectedAuthor,
  onSearchText,
  onAuthorFilter,
  onPageChange,
}: ListVocabDetailProps) => {
  const { audioRef, onPlayAudio } = useAudio();
  const delVocabFetcher =
    useFetcher<RouteData<ReturnType<typeof editVocab>>>();

  return (
    <>
      <audio ref={audioRef} />
      <div className="position-relative">
        {delVocabFetcher.state === "submitting" && (
          <LoadingOverlay position="absolute" background="white" />
        )}
        <ListVocabTable
          vocabs={vocabDatas}
          topicId={topicData.topicId}
          isSearching={isSearching}
          onSearchText={onSearchText}
          searchText={searchText}
          authors={authors}
          selectedAuthor={selectedAuthor}
          onAuthorFilter={onAuthorFilter}
          onPlayAudio={onPlayAudio}
          delVocabFetcher={delVocabFetcher}
        />
        <div className="d-flex justify-content-between mt-2">
          <div className="d-block">
            {vocabDatas.length > 0 && paginations && paginations.total_pages > 1 && (
              <Pagination
                current_page={paginations.current_page}
                total_pages={paginations.total_pages}
                onPageChange={onPageChange}
                className='mb-3'
              />
            )}
          </div>
          <div className="d-block">
            <Link
              to={`/topic/${topicData.topicId}/vocab/export`}
              className="btn btn-secondary me-2"
            >
              <i className="bi bi-download"></i>
              <span className="btn-text --d-sm-none"> Export</span>
            </Link>
            <Link
              to={`/topic/${topicData.topicId}/vocab/import`}
              className="btn btn-secondary me-2"
            >
              <i className="bi bi-upload"></i>
              <span className="btn-text --d-sm-none"> Import</span>
            </Link>
            <Link
              to={`/topic/${topicData.topicId}/vocab/new`}
              className="btn btn-secondary me-2"
            >
              <i className="bi bi-plus-circle"></i>
              <span className="btn-text --d-sm-none"> New</span>
            </Link>
            <DeleteConfirmButton
              label="Delete all"
              action={`/topic/${topicData.topicId}/vocab/delete`}
              formName={"deleting_all_vocab"}
              confirmMessage={`Are you sure you want to delete all vocabularies of "${topicData.topicName}" topic?`}
            />
          </div>
        </div>
      </div>
    </>
  );
});

const ListVocab = memo(() => {
  const { topicId } = useParams()

  const topic = useSelector(
    (state: import("../../../stores/store").RootState) =>
      state.topicDetail?.topic ?? null,
  );
  const currentUser = useSelector(
    (state: import("../../../stores/store").RootState) => state.user ?? null,
  );
  const detailMembers = useSelector(
    (state: import("../../../stores/store").RootState) =>
      state.topicDetail?.members ?? [],
  );
  const {
    vocabs,
    setVocabs,
    paginations,
    isFetching,
    searchText,
    selectedAuthor,
    onSearchText,
    onAuthorFilter,
    onPageChange,
  } = useVocabSearch({ topicId });
  const { audioDatas } = useFetchAudioNotification();
  
  const authors = useMemo(() => {
    const result = [];
    const seen = new Set();
    const currentUserId = currentUser?.id ?? currentUser?.user_id;

    if (currentUserId) {
      seen.add(String(currentUserId));
      result.push({ id: currentUserId, name: "Only me" });
    }

    const owner = topic?.created_by;
    if (owner?.id && currentUserId != owner.id) {
      seen.add(String(owner.id));
      result.push({ id: owner.id, name: getUserDisplayName(owner) });
    }

    for (const member of detailMembers) {
      if (!member.member_id || seen.has(String(member.member_id))) continue;
      seen.add(String(member.member_id));
      result.push({
        id: member.member_id,
        name: member.member_name || member.member_username || "User",
      });
    }

    return result;
  }, [currentUser, detailMembers, topic]);


  useEffect(() => {
    if (!audioDatas) return;
    setVocabs(prev => prev.map(item => {
      if (item.word in audioDatas) {
        return { ...item, audio: audioDatas[item.word] };
      }
      return item;
    }));
  }, [audioDatas, setVocabs])

  if (!topicId) {
    throw new Error("Topic ID is required to list vocabularies");
  }

  return (
    <ListVocabDetail
      topicData={{
        topicId,
        topicName: topic?.name ?? ""
      }}
      vocabDatas={vocabs}
      paginations={paginations}
      authors={authors}
      isSearching={isFetching}
      searchText={searchText}
      selectedAuthor={selectedAuthor}
      onSearchText={onSearchText}
      onAuthorFilter={onAuthorFilter}
      onPageChange={onPageChange}
    />
  )
});

export default ListVocab;
