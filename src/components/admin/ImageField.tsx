"use client";

import { demoNotice } from "@/demo/notice";
import { useId, useRef, useState } from "react";
import { getAssetUrl } from "@/utils/assets";
import { IconAlert, IconImage, IconSpinner, IconTrash, IconUpload } from "./icons";

interface ImageFieldProps {
  /** Form field name; a hidden input carries the stored URL. */
  name: string;
  label: string;
  /** A root-relative path such as `/uploads/products/pack-1a2b3c4d.jpg`. */
  value: string;
  hint?: string;
  error?: string;
  /**
   * Upload subdirectory. Whitelisted server-side by `UPLOAD_FOLDERS`.
   *
   * Restated as a literal union rather than imported from `media.ts`: that
   * module is `server-only` and reaches for `node:fs`, which is a build error
   * in this bundle. The two lists have to be kept in step by hand — see the
   * five-place checklist in `src/app/admin/CLAUDE.md`.
   */
  folder?: "products" | "ranges" | "insights" | "testimonials" | "logos" | "seo";
  /** Span both columns of `.adm-form-grid`. */
  wide?: boolean;
  /**
   * Marks the label, for the one field in the panel where an image is not
   * optional (`client_logos.logo_url` is `NOT NULL`, and a logo *is* its
   * image). Presentation only — the refusal lives in the module's Zod schema,
   * because a hidden input cannot be constrained by the browser.
   */
  required?: boolean;
}

const MAX_MB = 5;
const ACCEPT = "image/jpeg,image/png,image/webp";

/**
 * What the drop zone promises about size, per folder.
 *
 * Mirrors `MIN_IMAGE_PX` in `src/lib/admin/media.ts`, which is the rule that
 * actually enforces it. A logo may be a wide, short strip, so the widget must
 * not tell an operator their perfectly good 400x80 mark is too small.
 */
const MIN_NOTE: Record<NonNullable<ImageFieldProps["folder"]>, string> = {
  products: "min 160×160",
  ranges: "min 160×160",
  insights: "min 160×160",
  testimonials: "min 160×160",
  logos: "min 160px on the long side",
  seo: "min 600×300 · 1200×630 is the size to aim for",
};

/**
 * Upload widget for a single image.
 *
 * It uploads **on select** rather than on form submit, so the file survives a
 * validation error anywhere else in the form — a long product form that made
 * you re-pick the image every time it rejected a field would be worse than
 * the text box this replaces. What the form actually submits is the resulting
 * URL, in a hidden input, which keeps the server action's contract unchanged.
 *
 * `XMLHttpRequest`, not `fetch`, because only XHR reports upload progress, and
 * a 5MB pack shot on a slow connection needs a bar rather than a spinner that
 * might mean anything.
 */
export default function ImageField({
  name,
  label,
  value,
  hint,
  error,
  folder = "products",
  wide = false,
  required = false,
}: ImageFieldProps) {
  const inputId = useId();
  const fileInput = useRef<HTMLInputElement>(null);

  const [url, setUrl] = useState(value);
  const [pending, setPending] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [meta, setMeta] = useState<{ width: number | null; height: number | null } | null>(
    null,
  );

  const upload = (file: File) => {
    setFailure(null);

    // Checked here as well as on the server, so an obvious mistake is answered
    // instantly instead of after uploading five megabytes.
    if (!ACCEPT.split(",").includes(file.type)) {
      setFailure("Only JPEG, PNG and WebP images can be uploaded.");
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setFailure(`That file is ${(file.size / 1024 / 1024).toFixed(1)}MB. The limit is ${MAX_MB}MB.`);
      return;
    }

    // The demo has no server to upload to: the picked file is previewed from
    // the browser's memory and goes no further.
    setPending(true);
    setProgress(100);
    const preview = URL.createObjectURL(file);
    const probe = new Image();
    probe.onload = () => {
      setPending(false);
      setUrl(preview);
      setMeta({ width: probe.naturalWidth, height: probe.naturalHeight });
      demoNotice("Demo only: the image is previewed in your browser, not uploaded.");
    };
    probe.onerror = () => {
      setPending(false);
      setFailure("That image could not be read.");
    };
    probe.src = preview;
  };

  const onPick = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) upload(file);
    // Cleared so picking the same file twice still fires `change`.
    event.target.value = "";
  };

  const remove = () => {
    setUrl("");
    setMeta(null);
    setFailure(null);
  };

  const message = failure ?? error;

  return (
    <div className={wide ? "adm-field adm-col-2" : "adm-field"}>
      <span className="adm-field-label">
        {label}
        {required && <span className="text-[var(--adm-danger)] ml-0.5">*</span>}
      </span>

      {/* What the form submits. The widget itself is presentation. */}
      <input type="hidden" name={name} value={url} />

      {url ? (
        <div className="adm-upload-filled">
          {/* A plain `img`: the file was written moments ago, `next/image` is
              unoptimized in this project anyway, and a fixed box is all the
              preview needs. */}
          <img src={getAssetUrl(url)} alt="" className="adm-upload-thumb" />

          <div className="min-w-0 flex-1">
            <p className="adm-upload-name">{url.split("/").pop()}</p>
            <p className="adm-hint">
              {meta?.width && meta?.height ? `${meta.width}×${meta.height} · ` : ""}
              {url.startsWith("/uploads/") ? "Uploaded" : "Bundled with the site"}
            </p>
            <div className="flex flex-wrap gap-2 mt-2.5">
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                disabled={pending}
                className="adm-btn adm-btn-secondary adm-btn-sm"
              >
                {pending ? <IconSpinner className="w-3.5 h-3.5" /> : <IconUpload className="w-3.5 h-3.5" />}
                {pending ? "Replacing…" : "Replace"}
              </button>
              <button
                type="button"
                onClick={remove}
                disabled={pending}
                className="adm-btn adm-btn-ghost adm-btn-sm"
              >
                <IconTrash className="w-3.5 h-3.5" />
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          data-dragging={dragging ? "true" : "false"}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            const file = event.dataTransfer.files?.[0];
            if (file) upload(file);
          }}
          className="adm-upload-zone"
        >
          <span className="adm-upload-icon">
            {pending ? <IconSpinner className="w-5 h-5" /> : <IconImage className="w-5 h-5" />}
          </span>

          {pending ? (
            <>
              <span className="adm-upload-title">Uploading… {progress}%</span>
              <span className="adm-upload-bar" role="progressbar" aria-valuenow={progress}>
                <span className="adm-upload-bar-fill" style={{ width: `${progress}%` }} />
              </span>
            </>
          ) : (
            <>
              <span className="adm-upload-title">
                Drop an image here, or <span className="adm-upload-link">browse</span>
              </span>
              <span className="adm-hint">
                JPEG, PNG or WebP · up to {MAX_MB}MB · {MIN_NOTE[folder]}
              </span>
            </>
          )}
        </label>
      )}

      <input
        ref={fileInput}
        id={inputId}
        type="file"
        accept={ACCEPT}
        onChange={onPick}
        disabled={pending}
        className="sr-only"
      />

      {message ? (
        <p className="adm-field-error flex items-center gap-1.5">
          <IconAlert className="w-3.5 h-3.5 flex-shrink-0" />
          {message}
        </p>
      ) : (
        hint && <p className="adm-hint">{hint}</p>
      )}
    </div>
  );
}
