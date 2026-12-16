"use client";

import { useEffect, useRef, useState } from "react";
import { uploadService } from "@/services/uploadService";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  onUploadImageFile?: (file: File) => Promise<string>;
  placeholder?: string;
}

export default function RichTextEditor({
  value,
  onChange,
  onUploadImageFile,
  placeholder = "Nhập chi tiết liệu trình Spa, thời gian ưu đãi, lưu ý chăm sóc da...",
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [sourceMode, setSourceMode] = useState(false);
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [imageAltInput, setImageAltInput] = useState("");
  const [imageCaptionInput, setImageCaptionInput] = useState("");
  const [insertingImage, setInsertingImage] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);

  useEffect(() => {
    const el = editorRef.current;
    if (!el || sourceMode) return;
    if (el.innerHTML !== (value || "")) {
      el.innerHTML = value || "";
    }
  }, [value, sourceMode]);

  const saveSelection = () => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || !editorRef.current) return;
    const range = sel.getRangeAt(0);
    if (editorRef.current.contains(range.commonAncestorContainer)) {
      savedRangeRef.current = range.cloneRange();
    }
  };

  const restoreSelection = () => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const sel = window.getSelection();
    if (!sel) return;
    sel.removeAllRanges();

    if (savedRangeRef.current) {
      sel.addRange(savedRangeRef.current);
    } else {
      const range = document.createRange();
      range.selectNodeContents(el);
      range.collapse(false);
      sel.addRange(range);
    }
  };

  const exec = (command: string, arg?: string) => {
    if (sourceMode) return;
    restoreSelection();
    document.execCommand(command, false, arg);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
    saveSelection();
  };

  const handleLink = () => {
    if (sourceMode) return;
    saveSelection();
    const url = window.prompt("Nhập đường dẫn (URL):");
    if (!url) return;
    exec("createLink", url.trim());
  };

  const openImageModal = () => {
    if (sourceMode) return;
    saveSelection();
    setImageUrlInput("");
    setImageAltInput("");
    setImageCaptionInput("");
    setImageError(null);
    setImageModalOpen(true);
  };

  const insertImageHtmlToEditor = (
    rawUrl: string,
    altText?: string,
    captionText?: string,
  ) => {
    const trimmed = rawUrl.trim();
    if (!trimmed) {
      setImageError("Vui lòng nhập URL ảnh hoặc tải ảnh từ máy tính.");
      return;
    }

    const resolved = uploadService.resolveImageUrl(trimmed);
    const safeAlt = (altText || captionText || "Hình ảnh bài viết Spa").replace(
      /"/g,
      "&quot;",
    );
    const cleanCaption = (captionText || "").trim();

    const imgHtml = cleanCaption
      ? `<figure class="my-3"><img src="${resolved}" alt="${safeAlt}" class="h-auto max-w-full rounded-lg" /><figcaption class="mt-1.5 text-center text-xs italic text-slate-500">${cleanCaption}</figcaption></figure><p><br/></p>`
      : `<p><img src="${resolved}" alt="${safeAlt}" class="my-3 h-auto max-w-full rounded-lg" /></p><p><br/></p>`;

    restoreSelection();
    document.execCommand("insertHTML", false, imgHtml);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
    saveSelection();
    setImageModalOpen(false);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setInsertingImage(true);
    setImageError(null);
    try {
      let uploadedUrl = "";
      if (onUploadImageFile) {
        uploadedUrl = await onUploadImageFile(file);
      } else {
        const res = await uploadService.uploadImage(file);
        uploadedUrl = typeof res === "string" ? res : res?.url || "";
      }

      if (!uploadedUrl) {
        throw new Error("Missing image url");
      }

      insertImageHtmlToEditor(
        uploadedUrl,
        imageAltInput || file.name.replace(/\.[^.]+$/, ""),
        imageCaptionInput,
      );
    } catch {
      setImageError("Tải ảnh lên thất bại, vui lòng thử lại.");
    } finally {
      setInsertingImage(false);
      e.target.value = "";
    }
  };

  return (
    <div className="overflow-hidden rounded-lg border border-slate-300 bg-white">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50 px-2.5 py-2 text-xs">
        <button
          type="button"
          disabled={sourceMode}
          onClick={() => exec("formatBlock", "H2")}
          className="rounded border border-slate-200 bg-white px-2 py-1 font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
          title="Tiêu đề mục"
        >
          H2
        </button>
        <button
          type="button"
          disabled={sourceMode}
          onClick={() => exec("formatBlock", "H3")}
          className="rounded border border-slate-200 bg-white px-2 py-1 font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
          title="Tiêu đề phụ"
        >
          H3
        </button>
        <button
          type="button"
          disabled={sourceMode}
          onClick={() => exec("bold")}
          className="rounded border border-slate-200 bg-white px-2.5 py-1 font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
          title="In đậm"
        >
          B
        </button>
        <button
          type="button"
          disabled={sourceMode}
          onClick={() => exec("italic")}
          className="rounded border border-slate-200 bg-white px-2.5 py-1 italic text-slate-700 hover:bg-slate-100 disabled:opacity-40"
          title="In nghiêng"
        >
          I
        </button>
        <button
          type="button"
          disabled={sourceMode}
          onClick={() => exec("underline")}
          className="rounded border border-slate-200 bg-white px-2.5 py-1 underline text-slate-700 hover:bg-slate-100 disabled:opacity-40"
          title="Gạch chân"
        >
          U
        </button>
        <button
          type="button"
          disabled={sourceMode}
          onClick={() => exec("insertUnorderedList")}
          className="rounded border border-slate-200 bg-white px-2.5 py-1 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
          title="Danh sách gạch đầu dòng"
        >
          • Danh sách
        </button>
        <button
          type="button"
          disabled={sourceMode}
          onClick={() => exec("insertOrderedList")}
          className="rounded border border-slate-200 bg-white px-2.5 py-1 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
          title="Danh sách đánh số"
        >
          1. Danh sách
        </button>
        <button
          type="button"
          disabled={sourceMode}
          onClick={handleLink}
          className="rounded border border-slate-200 bg-white px-2.5 py-1 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
          title="Chèn liên kết"
        >
          Link
        </button>
        <button
          type="button"
          disabled={sourceMode}
          onClick={openImageModal}
          className="rounded border border-slate-200 bg-white px-2.5 py-1 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
          title="Chèn hình ảnh"
        >
          Ảnh
        </button>
        <button
          type="button"
          disabled={sourceMode}
          onClick={() => exec("removeFormat")}
          className="rounded border border-slate-200 bg-white px-2.5 py-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
          title="Xóa định dạng"
        >
          Xóa format
        </button>

        <button
          type="button"
          onClick={() => setSourceMode((prev) => !prev)}
          className={`ml-auto rounded border px-2.5 py-1 font-medium ${
            sourceMode
              ? "border-[#0E98D8] bg-[#0E98D8] text-white"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
          }`}
        >
          {sourceMode ? "Trình soạn" : "HTML"}
        </button>
      </div>

      {sourceMode ? (
        <textarea
          rows={10}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full p-3.5 font-mono text-xs text-slate-800 focus:outline-none"
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          data-placeholder={placeholder}
          onInput={(e) => {
            onChange((e.currentTarget as HTMLDivElement).innerHTML);
            saveSelection();
          }}
          onKeyUp={saveSelection}
          onMouseUp={saveSelection}
          onBlur={saveSelection}
          className="min-h-[240px] max-w-none p-4 text-sm leading-relaxed text-slate-800 focus:outline-none empty:before:pointer-events-none empty:before:text-slate-400 empty:before:content-[attr(data-placeholder)] [&_figcaption]:mt-1.5 [&_figcaption]:text-center [&_figcaption]:text-xs [&_figcaption]:italic [&_figcaption]:text-slate-500 [&_figure]:my-3 [&_h2]:mb-2 [&_h2]:mt-4 [&_h2]:text-lg [&_h2]:font-bold [&_h3]:mb-1.5 [&_h3]:mt-3 [&_h3]:text-base [&_h3]:font-semibold [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-1.5 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-6"
        />
      )}

      {imageModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900">
                Chèn ảnh vào nội dung bài viết
              </h4>
              <button
                type="button"
                onClick={() => setImageModalOpen(false)}
                className="text-xs font-semibold text-slate-400 hover:text-slate-700"
              >
                Đóng
              </button>
            </div>

            {imageError && (
              <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {imageError}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  URL ảnh
                </label>
                <input
                  type="text"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  placeholder="/uploads/lieu-trinh-spa.jpg hoặc https://..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-[#0E98D8] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Mô tả ảnh (Alt)
                </label>
                <input
                  type="text"
                  value={imageAltInput}
                  onChange={(e) => setImageAltInput(e.target.value)}
                  placeholder="Mô tả ngắn về hình ảnh..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-[#0E98D8] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tiêu đề / Chú thích ảnh
                </label>
                <input
                  type="text"
                  value={imageCaptionInput}
                  onChange={(e) => setImageCaptionInput(e.target.value)}
                  placeholder="Ví dụ: Công nghệ HIFU giúp làn da săn chắc hơn..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-[#0E98D8] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={insertingImage}
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                  >
                    {insertingImage ? "Đang tải..." : "Tải từ máy tính"}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setImageModalOpen(false)}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    disabled={insertingImage}
                    onClick={() =>
                      insertImageHtmlToEditor(
                        imageUrlInput,
                        imageAltInput,
                        imageCaptionInput,
                      )
                    }
                    className="rounded-lg bg-[#0E98D8] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0c82b9] disabled:opacity-50"
                  >
                    Chèn ảnh
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
