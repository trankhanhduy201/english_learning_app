import { memo, useEffect } from "react";
import { useFetcher, useParams } from "react-router-dom";
import {
  LANGUAGES,
  translationTypes as transType,
} from "../../../constants";
import type { RefObject } from "react";
import type { createTranslationTab } from "../../../routes/actions/vocabAction";
import type { RouteData, UpdateTranslationRequest } from "../../../types";
import { getErrorFields, getErrorMessages } from "../../../utils";

type FormControl =
  | HTMLInputElement
  | HTMLSelectElement
  | HTMLTextAreaElement;

const getFormControl = (
  form: HTMLFormElement,
  name: string,
): FormControl => {
  const control = form.elements.namedItem(name);
  if (
    control instanceof HTMLInputElement
    || control instanceof HTMLSelectElement
    || control instanceof HTMLTextAreaElement
  ) {
    return control;
  }
  throw new Error(`Missing form control: ${name}`);
};

interface CreateLanguageTabFormProps {
  onCreated: (item: UpdateTranslationRequest) => void;
  vocabFormRef: RefObject<HTMLFormElement>;
}

const CreateLanguageTabForm = memo(({
  onCreated,
  vocabFormRef,
}: CreateLanguageTabFormProps) => {
  const { topicId } = useParams();
  const actionPath = `/topic/${topicId}/vocab/translation_tab/create`;
  const fetcher =
    useFetcher<RouteData<ReturnType<typeof createTranslationTab>>>();
  const errors = getErrorFields(fetcher.data);
  const isSubmitting = fetcher.state === "submitting";

  const submitTranslation = () => {
    const form = vocabFormRef.current;
    if (!form) throw new Error("Vocabulary form is not mounted");

    const formData = new FormData();
    formData.append("_form_name", "create_translation");
    formData.append(
      "translation",
      getFormControl(form, "translation_tab[translation]").value,
    );
    formData.append(
      "language",
      getFormControl(form, "translation_tab[language]").value,
    );
    formData.append(
      "type",
      getFormControl(form, "translation_tab[type]").value,
    );
    formData.append(
      "note",
      getFormControl(form, "translation_tab[note]").value,
    );

    fetcher.submit(formData, {
      action: actionPath,
      method: "post",
    });
  };

  useEffect(() => {
    const result = fetcher.data;
    if (!result || result.status !== "success") return;

    onCreated(result.item);
    const form = vocabFormRef.current;
    if (!form) throw new Error("Vocabulary form is not mounted");
    getFormControl(form, "translation_tab[translation]").value = "";
    getFormControl(form, "translation_tab[language]").value = "";
    getFormControl(form, "translation_tab[type]").value = "";
    getFormControl(form, "translation_tab[note]").value = "";
  }, [fetcher.data, onCreated, vocabFormRef]);

  return (
    <div>
      <div className="mb-3">
        <label htmlFor="textInput" className="form-label">
          Translation
        </label>
        <input
          type="text"
          className={`form-control ${errors?.translation ? "is-invalid" : ""}`}
          id="textInput"
          name="translation_tab[translation]"
          placeholder="Translation..."
        />
        {errors?.translation && (
          <div className="invalid-feedback">
            {getErrorMessages(errors.translation).join(", ")}
          </div>
        )}
      </div>
      <div className="mb-3">
        <div className="row">
          <div className="col-12 col-sm-6 mb-3 mb-sm-0">
            <label htmlFor="languageSelect" className="form-label">
              Select Language
            </label>
            <select
              className={`form-select ${errors?.language ? "is-invalid" : ""}`}
              id="languageSelect"
              name="translation_tab[language]"
            >
              <option value="">-- No choice --</option>
              {Object.values(LANGUAGES).map((lang) => (
                <option key={lang.key} value={lang.key}>
                  {lang.text}
                </option>
              ))}
            </select>
            {errors?.language && (
              <div className="invalid-feedback">
                {getErrorMessages(errors.language).join(", ")}
              </div>
            )}
          </div>
          <div className="col-12 col-sm-6">
            <label htmlFor="type" className="form-label">
              Type
            </label>
            <select
              id="type"
              className={`form-control ${errors?.type ? "is-invalid" : ""}`}
              name="translation_tab[type]"
            >
              <option value="">-- No choice --</option>
              {transType.getDatas().map((v) => (
                <option key={v.key} value={v.key}>
                  {v.text}
                </option>
              ))}
            </select>
            {errors?.type && (
              <div className="invalid-feedback">
                {getErrorMessages(errors.type).join(", ")}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="mb-3">
        <label htmlFor="note" className="form-label">
          Note
        </label>
        <textarea
          className={`form-control ${errors?.note ? "is-invalid" : ""}`}
          rows={4}
          placeholder="Examples..."
          id="note"
          name="translation_tab[note]"
        ></textarea>
        {errors?.note && (
          <div className="invalid-feedback">
            {getErrorMessages(errors.note).join(", ")}
          </div>
        )}
      </div>
      <div className="mb-3 text-end">
        <button
          type="button"
          className="btn btn-secondary w-sm-100"
          disabled={isSubmitting}
          onClick={submitTranslation}
        >
          <i className="bi bi-plus-circle"></i> Add
        </button>
      </div>
    </div>
  );
});

export default CreateLanguageTabForm;
