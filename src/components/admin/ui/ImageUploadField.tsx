"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { Upload, X, Loader2, Link as LinkIcon } from "lucide-react";
import { useToast } from "@/components/admin/ToastProvider";

interface SingleUploadProps {
  multiple?: false;
  value: string;
  onChange: (url: string) => void;
  label?: string;
}

interface MultiUploadProps {
  multiple: true;
  value: string[];
  onChange: (urls: string[]) => void;
  label?: string;
}

type ImageUploadFieldProps = SingleUploadProps | MultiUploadProps;

export default function ImageUploadField(props: ImageUploadFieldProps) {
  const { showToast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [urlDraft, setUrlDraft] = useState("");

  const uploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: fd,
          credentials: "same-origin",
        });
        const data = (await res.json().catch(() => ({}))) as {
          url?: string;
          error?: string;
        };
        if (!res.ok || !data.url) {
          throw new Error(data.error || "Image upload failed.");
        }
        uploadedUrls.push(data.url);
      }

      if (props.multiple) {
        props.onChange(Array.from(new Set([...props.value, ...uploadedUrls])));
      } else {
        props.onChange(uploadedUrls[0]);
      }
      showToast(
        uploadedUrls.length > 1
          ? `${uploadedUrls.length} images uploaded.`
          : "Image uploaded."
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to upload image.",
        "error"
      );
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    void uploadFiles(e.target.files);
  };

  const handleAddUrl = () => {
    const trimmed = urlDraft.trim();
    if (!trimmed) return;
    if (
      !(
        trimmed.startsWith("/") ||
        trimmed.startsWith("https://") ||
        trimmed.startsWith("http://")
      )
    ) {
      showToast("Enter a valid image path (/...) or http(s) URL.", "error");
      return;
    }
    if (props.multiple) {
      props.onChange(Array.from(new Set([...props.value, trimmed])));
    } else {
      props.onChange(trimmed);
    }
    setUrlDraft("");
  };

  const currentList = props.multiple
    ? props.value
    : props.value
      ? [props.value]
      : [];

  return (
    <div className="space-y-2.5">
      {props.label && (
        <label className="block text-xs font-semibold text-[#191C19]/75">
          {props.label}
        </label>
      )}

      <div
        onClick={() => inputRef.current?.click()}
        className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-[#7D9B84]/55 bg-white/55 px-4 py-5 text-center transition-all hover:border-[#5F7F66] hover:bg-white/80"
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
          multiple={Boolean(props.multiple)}
          onChange={handleFileChange}
          className="hidden"
        />
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#E6EFE7] text-[#4C6E54] transition-transform group-hover:scale-105">
          {uploading ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Upload size={18} />
          )}
        </span>
        <p className="mt-2 text-xs font-semibold text-[#191C19]">
          {uploading
            ? "Uploading..."
            : props.multiple
              ? "Click to upload one or more images"
              : "Click to upload an image"}
        </p>
        <p className="mt-0.5 text-[11px] text-[#191C19]/50">
          JPG, PNG, WebP, AVIF or GIF · Max 5 MB
        </p>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <LinkIcon
            size={13}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#191C19]/35"
          />
          <input
            type="text"
            value={urlDraft}
            onChange={(e) => setUrlDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddUrl();
              }
            }}
            placeholder="Or paste image path (/images/...) or URL"
            className="ql-input h-9 w-full rounded-xl pl-8 pr-3 text-xs text-[#191C19] placeholder:text-[#191C19]/35"
          />
        </div>
        <button
          type="button"
          onClick={handleAddUrl}
          className="h-9 shrink-0 rounded-xl bg-black/[0.06] px-3.5 text-xs font-semibold text-[#191C19]/80 transition-colors hover:bg-black/[0.11]"
        >
          Use URL
        </button>
      </div>

      {currentList.length > 0 && (
        <div className="flex flex-wrap gap-2.5 pt-1">
          {currentList.map((img, idx) => (
            <div
              key={`${img}-${idx}`}
              className="group relative h-20 w-20 overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-sm"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img}
                alt={`Preview ${idx + 1}`}
                className="h-full w-full object-cover"
              />
              {props.multiple && idx === 0 && (
                <span className="absolute bottom-1 left-1 rounded-md bg-[#191C19]/80 px-1.5 py-0.5 text-[9px] font-semibold text-white">
                  Main
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  if (props.multiple) {
                    props.onChange(props.value.filter((_, i) => i !== idx));
                  } else {
                    props.onChange("");
                  }
                }}
                aria-label="Remove image"
                className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#191C19]/75 text-white opacity-0 transition-opacity hover:bg-[#B93A3A] group-hover:opacity-100"
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
