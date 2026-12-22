import { useCallback, useState } from "react";
import { DEFAULT_LANG } from "../constants/languages";
import type { LanguageCode } from "../types/common";
import type { OriginVocab } from "./useOriginVocabs";

interface UseFilterVocabsArgs {
  getOriginVocabs: (lang: string, reverse?: boolean) => OriginVocab[];
}

const useFilterVocabs = ({ getOriginVocabs }: UseFilterVocabsArgs) => {
  const [isReverse, setIsReverse] = useState(false);
  const [filterTypes, setFilterTypes] = useState<Record<string, true>>({});
  const [filterLang, setFilterLang] = useState<LanguageCode>(DEFAULT_LANG);

  const getFilterVocabs = useCallback(
    (
      lang: string,
      types: Record<string, true>,
      reverse: boolean,
    ): OriginVocab[] =>
      getOriginVocabs(lang, reverse)
        .filter((vocab) => Object.keys(types).length === 0 || vocab.type in types)
        .map((vocab, index) => ({ ...vocab, idx: index })),
    [getOriginVocabs],
  );

  const onReverseVocabs = useCallback(
    () => setIsReverse((state) => !state),
    [],
  );
  const onFilterVocabsByLang = useCallback(
    (lang: LanguageCode) => setFilterLang(lang),
    [],
  );
  const onFilterVocabsByTypes = useCallback(
    (type: string) => {
      setFilterTypes((currentTypes) => {
        if (type in currentTypes) {
          const nextTypes = { ...currentTypes };
          delete nextTypes[type];
          return nextTypes;
        }
        return { ...currentTypes, [type]: true };
      });
    },
    [],
  );

  return {
    isReverse,
    filterTypes,
    filterLang,
    getFilterVocabs,
    onReverseVocabs,
    onFilterVocabsByTypes,
    onFilterVocabsByLang,
  };
};

export default useFilterVocabs;
