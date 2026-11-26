import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Link, useFetcher, useSearchParams } from "react-router-dom";
import ImportTextModal from "../topic/ImportTextModal";
import ListVocabTable from "./ListVocabTable";
import LoadingOverlay from "../../LoadingOverlay";
import DeleteConfirmButton from "../../DeleteConfirmButton";
import useAudio from "../../../hooks/useAudio";
import { useTopicContext } from "../../../contexts/TopicContext";
import useFetchAudioNotification from "../../../hooks/useFetchAudioNotification";
import Pagination from "../../Pagination";
import { getUserDisplayName } from "../../../commons/userAvatar";
import { useSelector } from "react-redux";
import useVocabParams from "../../../hooks/useVocabParams";

const ListVocabDetail = memo(({
  vocabDatas,
  paginations,
  members = [],
  topicId,
  onDeleteVocabSuccess,
  isSearching,
  searchText,
  selectedAuthor,
  onSearchVocab,
  onAuthorFilter,
  onPageChange,
}) => {
  const [ showImportTextModal, setShowImportTextModal ] = useState(false);
  const { audioRef, onPlayAudio } = useAudio();
  const delVocabFetcher = useFetcher();
  const { topic } = useTopicContext();
  const currentUser = useSelector((state) => state.user ?? {});

  const onCloseImportTextModal = useCallback(() => {
    setShowImportTextModal(false);
  });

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

    for (const member of members) {
      if (!member.member_id || seen.has(String(member.member_id))) continue;
      seen.add(String(member.member_id));
      result.push({
        id: member.member_id,
        name: member.member_name || member.member_username || "User",
      });
    }
    return result;
  }, [currentUser, members, topic]);

  return (
    <>
      <audio ref={audioRef} />
      <div className="position-relative">
        {delVocabFetcher.state === "submitting" && (
          <LoadingOverlay position="absolute" background="white" />
        )}
        <ListVocabTable
          vocabs={vocabDatas}
          topicId={topicId}
          isSearching={isSearching}
          onSearchVocab={onSearchVocab}
          searchText={searchText}
          authors={authors}
          selectedAuthor={selectedAuthor}
          onAuthorFilter={onAuthorFilter}
          onPlayAudio={onPlayAudio}
          delVocabFetcher={delVocabFetcher}
          onDeleteVocabSuccess={onDeleteVocabSuccess}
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
              to={`/topic/${topicId}/vocab/export`}
              className="btn btn-secondary me-2"
            >
              <i className="bi bi-download"></i>
              <span className="btn-text --d-sm-none"> Export</span>
            </Link>
            <button
              onClick={() => setShowImportTextModal(true)}
              className="btn btn-secondary me-2"
            >
              <i className="bi bi-upload"></i>
              <span className="btn-text --d-sm-none"> Import</span>
            </button>
            <Link
              to={`/topic/${topicId}/vocab/new`}
              className="btn btn-secondary me-2"
            >
              <i className="bi bi-plus-circle"></i>
              <span className="btn-text --d-sm-none"> New</span>
            </Link>
            <DeleteConfirmButton
              label="Delete all"
              action={`/topic/${topicId}/vocab/delete`}
              formName={"deleting_all_vocab"}
              confirmMessage={`Are you sure you want to delete all vocabularies of "${topic?.name}" topic?`}
            />
          </div>
        </div>
        {showImportTextModal && (
          <ImportTextModal
            topicId={topicId}
            learningLang={topic?.learning_language} // <-- use context value
            onClose={onCloseImportTextModal}
          />
        )}
      </div>
    </>
  );
});

const ListVocab = memo(({ vocabData, topicId }) => {
  const [searchParams] = useSearchParams();
  const initialParams = useMemo(() => ({
    text_search: searchParams.get("text_search") || "",
    created_by: searchParams.get("created_by") || "",
    page: searchParams.get("page") || 1,
  }), [searchParams]);
  const {
    vocabs,
    setVocabs,
    paginations,
    isFetching,
    searchText,
    selectedAuthor,
    onSearchVocab,
    onAuthorFilter,
    onPageChange,
    removeVocab,
  } = useVocabParams({ topicId, initialVocabData: vocabData, initialParams });
  const { audioDatas } = useFetchAudioNotification();

  const handleDeleteVocabSuccess = useCallback((vocabId) => {
    removeVocab(vocabId);
  }, [removeVocab]);

  useEffect(() => {
    if (!audioDatas) return;
    setVocabs(prev => prev.map(item => {
      if (item.word in audioDatas) {
        return { ...item, audio: audioDatas[item.word] };
      }
      return item;
    }));
  }, [audioDatas, setVocabs])
  
  return (
    <ListVocabDetail
      vocabDatas={vocabs}
      paginations={paginations}
      members={vocabData?.members ?? []}
      topicId={topicId}
      onDeleteVocabSuccess={handleDeleteVocabSuccess}
      isSearching={isFetching}
      searchText={searchText}
      selectedAuthor={selectedAuthor}
      onSearchVocab={onSearchVocab}
      onAuthorFilter={onAuthorFilter}
      onPageChange={onPageChange}
    />
  )
});

export default ListVocab;
