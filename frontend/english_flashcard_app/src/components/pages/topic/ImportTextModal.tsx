import { memo, useCallback, useEffect } from "react";
import { useFetcher, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { LANGUAGES } from "../../../constants";
import { DEFAULT_LANG } from "../../../configs";
import FieldErrors from "../../../components/FieldErrors";
import Dropdown from "../../../components/Dropdown";
import type { RootState } from "../../../stores/store";
import type { importVocabs } from "../../../routes/actions/vocabAction";
import type { RouteData } from "../../../types";
import { getErrorFields, getErrorMessages, isErrorResult } from "../../../utils";

const ImportTextModal = memo(() => {
  const fetcher = useFetcher<RouteData<ReturnType<typeof importVocabs>>>();
  const navigate = useNavigate();
  const topic = useSelector(
    (state: RootState) => state.topicDetail?.topic ?? null,
  );
  const importErrors = getErrorFields(fetcher.data);

  const onClose = useCallback(
    () => navigate(`/topic/${topic?.id}`), 
    [navigate, topic?.id]
  );

  useEffect(() => {
    if (
      fetcher.state === "idle"
      && fetcher.data
      && !isErrorResult(fetcher.data)
    ) {
      onClose(); // Close modal when import is successful
    }
  }, [fetcher.state, fetcher.data, onClose]);

  return (
    <div
      className={`modal fade show d-block`}
      tabIndex="-1"
      role="dialog"
      style={{ background: "rgba(0, 0, 0, 0.5)" }}
    >
      <div className="modal-dialog modal-xl" role="document">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Import Vocabulary</h5>
          </div>
          <div className="modal-body">
            <fetcher.Form
              method="post"
              action={`/topic/${topic?.id}/vocab/import`}
            >
              <input type="hidden" name="_not_revalidate" defaultValue="1" />
              <input type="hidden" name="_form_name" value="importing_vocab" />
              <input type="hidden" name="import_type" value="text" />
              <input type="hidden" name="language_from" value={topic?.learning_language ?? ""} />
              <div className="mb-3 col-lg-4">
                <label htmlFor="language_to" className="form-label">
                  Which language do you want to translate?
                </label>
                <Dropdown
                  name="language_to"
                  defaultValue={DEFAULT_LANG}
                  options={Object.values(LANGUAGES)}
                />
                {importErrors?.language_to && (
                  <FieldErrors
                    errors={getErrorMessages(importErrors.language_to)}
                  />
                )}
              </div>
              <div className="mb-3">
                <label htmlFor="import_text" className="form-label">
                  Paste vocabularies here (one per line)
                </label>
                <textarea
                  name="import_text"
                  className="form-control"
                  rows="15"
                  placeholder="Paste vocabularies here..."
                  disabled={fetcher.state === "submitting"}
                ></textarea>
                {importErrors?.import_text && (
                  <FieldErrors
                    errors={getErrorMessages(importErrors.import_text)}
                  />
                )}
              </div>
              <div className="d-flex justify-content-start mt-3 text-end">
                <button
                  type="button"
                  className="btn btn-secondary w-sm-50 me-2"
                  onClick={onClose}
                  disabled={fetcher.state === "submitting"}
                >
                  <i className="bi bi-cross"></i>{" "}
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary w-sm-50"
                  disabled={fetcher.state === "submitting"}
                >
                  <i className="bi bi-upload"></i>{" "}
                  {fetcher.state === "submitting" ? "Importing..." : "Import"}
                </button>
              </div>
              {importErrors?.language_from && (
                <FieldErrors
                  errors={getErrorMessages(importErrors.language_from)}
                />
              )}
            </fetcher.Form>
          </div>
        </div>
      </div>
    </div>
  );
});

export default ImportTextModal;
