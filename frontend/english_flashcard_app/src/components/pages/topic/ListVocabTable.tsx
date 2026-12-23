import { memo, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { List } from "react-window";
import DeleteConfirmButton from "../../DeleteConfirmButton";
import { getUserDisplayName } from "../../UserAvatar";
import type { Vocabulary } from "../../../types";
import type { FetcherWithComponents } from "react-router-dom";
import type { DeleteConfirmFetcherData } from "../../DeleteConfirmButton";

interface AuthorOption {
  id: number | string;
  name: string;
}

interface RowProps {
  vocabs: Vocabulary[];
  topicId: string;
  onPlayAudio: ((audio: string) => void) | null;
  delVocabFetcher: FetcherWithComponents<DeleteConfirmFetcherData> | null;
}

interface RowComponentProps extends RowProps {
  index: number;
  style: React.CSSProperties;
}

interface ListVocabTableProps {
  vocabs: Vocabulary[];
  topicId: string;
  isSearching: boolean;
  onSearchText: (text: string) => void;
  searchText?: string;
  authors?: AuthorOption[];
  selectedAuthor?: string;
  onAuthorFilter?: ((author: string) => void) | null;
  onPlayAudio?: ((audio: string) => void) | null;
  delVocabFetcher?: FetcherWithComponents<DeleteConfirmFetcherData> | null;
}

const ROW_HEIGHT = 60;
const LIST_HEIGHT = ROW_HEIGHT * 10;
const LIST_WIDTH = "100%";

const RowComponent = ({
  index,
  style,
  vocabs,
  topicId,
  onPlayAudio,
  delVocabFetcher,
}: RowComponentProps) => {
  const vocab = vocabs[index];

  return (
    <div style={style} className="vocab-row">
      <div className="vocab-cell vocab-index">{index + 1}</div>
      <div className="vocab-cell vocab-word">
        {onPlayAudio && vocab.audio && (
          <Link
            to="#"
            className="audio-link me-2"
            onClick={(e) => {
              e.preventDefault();
              onPlayAudio(vocab.audio);
            }}
          >
            <i className="bi bi-volume-up"></i>
          </Link>
        )}
        <span>{vocab.word}</span>
      </div>
      <div className="vocab-cell vocab-description">{vocab.descriptions}</div>
      <div className="vocab-cell vocab-author">{getUserDisplayName(vocab.created_by)}</div>
      <div className="vocab-cell vocab-actions">
        <div className="actions-container">
          <Link to={`/topic/${topicId}/vocab/${vocab.id}`} className="action-link">
            <i className="bi bi-pencil-square text-dark"></i>
          </Link>
          <DeleteConfirmButton
            action={`/topic/${topicId}/vocab/${vocab.id}/delete`}
            formName={"deleting_vocab_from_list"}
            fetcher={delVocabFetcher}
            btnClass="btn-link p-0"
            color="#212529"
            label=""
            confirmMessage={`Are you sure you want to delete "${vocab.word}"?`}
            allowHideBtnText={true}
            revalidate={false}
            expectedId={vocab.id}
          />
        </div>
      </div>
    </div>
  );
};

const ListVocabTable = memo(
  ({
    vocabs,
    topicId,
    isSearching,
    onSearchText,
    searchText = "",
    authors = [],
    selectedAuthor = "",
    onAuthorFilter = null,
    onPlayAudio = null,
    delVocabFetcher = null,
  }: ListVocabTableProps) => {
    const listRef = useRef(null);
    const itemData = useMemo(
      () => ({ vocabs, topicId, onPlayAudio, delVocabFetcher }),
      [vocabs, topicId, onPlayAudio, delVocabFetcher],
    );

    return (
      <div className="vocab-table-container">
        {/* Header */}
        <div className="vocab-header">
          <div className="vocab-row vocab-header-row">
            <div className="vocab-cell vocab-index">#</div>
            <div className="vocab-cell vocab-word">Word</div>
            <div className="vocab-cell vocab-description">Descriptions</div>
            <div className="vocab-cell vocab-author">Author</div>
            <div className="vocab-cell vocab-actions"></div>
          </div>

          {/* Search Input */}
          <div className="vocab-search-row">
            <input
              type="text"
              name="search_word"
              className="form-control vocab-search-input"
              placeholder="Search word, description..."
              value={searchText}
              onChange={(e) => onSearchText(e.target.value)}
            />
            <select
              className="form-select vocab-author-filter"
              value={selectedAuthor}
              onChange={(e) => onAuthorFilter?.(e.target.value)}
              aria-label="Filter vocabularies by author"
            >
              <option value="">All members</option>
              {authors.map((author) => (
                <option key={author.id} value={author.id}>
                  {author.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Content */}
        <div className="vocab-content">
          {isSearching ? (
            <div className="vocab-message">
              Searching...
            </div>
          ) : vocabs.length > 0 ? (
            <List
              listRef={listRef}
              style={{ height: LIST_HEIGHT, width: LIST_WIDTH }}
              rowComponent={RowComponent}
              rowCount={vocabs.length}
              rowHeight={ROW_HEIGHT}
              rowProps={itemData}
            />
          ) : (
            <div className="vocab-message">No vocabularies found</div>
          )}
        </div>
      </div>
    );
  },
);

export default ListVocabTable;
