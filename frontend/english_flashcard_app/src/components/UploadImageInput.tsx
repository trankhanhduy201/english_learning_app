import { memo, useCallback, useEffect, useRef, useState } from "react";
import { resolveAvatarUrl } from "./UserAvatar";

const DEFAULT_PLACEHOLDER_URL = "https://ui-avatars.com/api/?name=User&background=0D6EFD&color=fff&size=200";

interface UploadImageInputProps {
  name: string;
  imageUrl?: string | null;
  placeholderUrl?: string;
  width?: number;
  height?: number;
  shape?: "rounded" | "circle";
  disabled?: boolean;
}

const UploadImageInput = memo(({ 
  name,
  imageUrl = null,
  placeholderUrl = DEFAULT_PLACEHOLDER_URL,
  width = 150,
  height = 150,
  shape = "rounded", // "rounded" | "circle"
  disabled = false,
}: UploadImageInputProps) => {
  const [ preview, setPreview ] = useState<string | null>(null);
  const [ defaultImage, setDefaultImage ] = useState<string | null>(null);
  const [ isHover, setIsHover ] = useState(false);
  const [ removeRequested, setRemoveRequested ] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const onChangeImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
      const blobImageUrl = URL.createObjectURL(file);
      setPreview(blobImageUrl);
      setRemoveRequested(false);
    }
  }

  const onRemoveImage = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;
    if (inputRef.current) {
      inputRef.current.value = '';
    }
    if (preview) {
      URL.revokeObjectURL(preview);
      setPreview(null);
    }

    if (defaultImage) {
      setDefaultImage(null);
      setRemoveRequested(true);
    }
  }, [preview, defaultImage, disabled]);

  const openFileDialog = useCallback(() => {
    if (disabled) return;
    inputRef.current?.click();
  }, [disabled]);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.value = '';
    }

    if (!imageUrl) {
      setDefaultImage(null);
      setRemoveRequested(false);
      return;
    }
    setDefaultImage(resolveAvatarUrl(imageUrl));
    setRemoveRequested(false);
  }, [imageUrl]);

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const displayedSrc = preview || defaultImage || placeholderUrl;
  const shapeClassName = shape === "circle" ? "rounded-circle" : "rounded";
  const canRemove = Boolean(preview || defaultImage);

  return (
    <>
      <input 
        ref={inputRef}
        type="file" 
        className="form-control" 
        name={name}
        accept="image/*"
        onChange={onChangeImage}
        disabled={disabled}
        style={{ display: "none" }}
      />

      {removeRequested && (
        <input type="hidden" name={`${name}_remove`} value="1" />
      )}

      {displayedSrc && (
        <div className="d-flex justify-content-center">
          <div
            className={`position-relative border ${shapeClassName} overflow-hidden`}
            style={{ width: `${width}px`, height: `${height}px`, cursor: disabled ? "not-allowed" : "pointer" }}
            onMouseEnter={() => setIsHover(true)}
            onMouseLeave={() => setIsHover(false)}
            onClick={openFileDialog}
            role="button"
            tabIndex={disabled ? -1 : 0}
            onKeyDown={(e) => {
              if (disabled) return;
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openFileDialog();
              }
            }}
            aria-disabled={disabled}
          >
            <img
              className={`img-fluid ${shapeClassName}`}
              src={displayedSrc}
              alt="Selected image"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
              loading="lazy"
            />

            <div
              className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
              style={{
                background: "rgba(0,0,0,0.35)",
                opacity: isHover ? 1 : 0,
                transition: "opacity 0.15s ease-in-out",
              }}
            >
              <div className="d-flex align-items-center" style={{ gap: "14px" }}>
                <i className="bi bi-camera-fill text-white" style={{ fontSize: "1.5rem" }}></i>
                {canRemove && (
                  <button
                    type="button"
                    className="btn p-0 border-0 bg-transparent text-white"
                    onClick={onRemoveImage}
                    aria-label="Remove image"
                    disabled={disabled}
                  >
                    <i className="bi bi-trash-fill" style={{ fontSize: "1.4rem" }}></i>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {!displayedSrc && (
        <div className="d-flex justify-content-center">
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={openFileDialog}
            disabled={disabled}
          >
            <i className="bi bi-camera-fill"></i> Choose image
          </button>
        </div>
      )}
    </>
  )
});

export default UploadImageInput;