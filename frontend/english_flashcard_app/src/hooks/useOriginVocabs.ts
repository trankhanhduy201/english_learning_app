import { useCallback, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import _ from "lodash";
import { EMPTY_VOCAB } from "../components/Flashcard";
import { ERROR_TYPE } from "../constants/alerts";
import { setAlert } from "../stores/slices/alertSlice";
import type { AppDispatch } from "../stores/store";
import type { LanguageCode } from "../types/common";
import type { Vocabulary } from "../types/vocabularies";

export interface OriginVocab {
  idx: number | string;
  word: string;
  type: string;
  language: LanguageCode | string;
  translations: Array<{ translation: string }>;
  topic_id: number | string;
  vocab_id: number | string;
  audio: string | null;
}

interface OriginVocabGroups {
  originDatas: Record<string, OriginVocab[]>;
  reverseDatas: Record<string, OriginVocab[]>;
}

interface UseOriginVocabsArgs {
  vocabsPromise: Promise<Vocabulary[]>;
}

const getOriginDatas = (vocabs: Vocabulary[]): OriginVocabGroups => {
  const newDatas = vocabs.reduce<{
    originDatas: OriginVocab[];
    reverseDatas: OriginVocab[];
  }>(
    (persistence, vocab) => {
      const originDatas = vocab.translations.map((translation) => ({
        ...EMPTY_VOCAB,
        word: vocab.word,
        type: translation.type ?? "",
        language: translation.language,
        audio: vocab.audio,
        topic_id: vocab.topic,
        vocab_id: vocab.id,
        translations: [{ translation: translation.translation }],
      }));

      const reverseDatas = vocab.translations.map((translation) => ({
        ...EMPTY_VOCAB,
        word: translation.translation,
        type: translation.type ?? "",
        language: translation.language,
        audio: vocab.audio,
        topic_id: vocab.topic,
        vocab_id: vocab.id,
        translations: [{ translation: vocab.word }],
      }));

      return {
        originDatas: [...persistence.originDatas, ...originDatas],
        reverseDatas: [...persistence.reverseDatas, ...reverseDatas],
      };
    },
    {
      originDatas: [],
      reverseDatas: [],
    },
  );

  return {
    originDatas: _.groupBy(newDatas.originDatas, "language"),
    reverseDatas: _.groupBy(newDatas.reverseDatas, "language"),
  };
};

const useOriginVocabs = ({ vocabsPromise }: UseOriginVocabsArgs) => {
  const dispatch = useDispatch<AppDispatch>();
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [originVocabs, setOriginVocabs] = useState<OriginVocabGroups>({
    originDatas: {},
    reverseDatas: {},
  });

  const getOriginVocabs = useCallback(
    (lang: string, reverse = false): OriginVocab[] => {
      const results = reverse
        ? originVocabs.reverseDatas
        : originVocabs.originDatas;
      return results[lang] ?? [];
    },
    [originVocabs],
  );

  useEffect(() => {
    const getVocabs = async () => {
      try {
        setOriginVocabs(getOriginDatas(await vocabsPromise));
        setIsLoadingData(true);
      } catch {
        dispatch(
          setAlert({
            type: ERROR_TYPE,
            message: "Can not get vocabularies",
          }),
        );
        setIsLoadingData(false);
      }
    };

    void getVocabs();
  }, [dispatch, vocabsPromise]);

  return {
    isLoadingData,
    ...originVocabs,
    getOriginVocabs,
  };
};

export default useOriginVocabs;
