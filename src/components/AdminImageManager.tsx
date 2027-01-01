import { useRef, useState, type ChangeEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Link2,
  Loader2,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  createImageItemId,
  isAllowedImageUrl,
  PHOTO_LABEL_SUGGESTIONS,
  VEHICLE_IMAGE_PRESETS,
  type AdminImageItem,
} from '../utils/admin';
import {
  compressCarPhoto,
  formatFileSize,
  MAX_VEHICLE_IMAGES,
} from '../utils/imageUpload';
import { SafeImage } from './SafeImage';

interface AdminImageManagerProps {
  images: AdminImageItem[];
  onChange: (images: AdminImageItem[]) => void;
  error?: string;
  loadingExisting?: boolean;
}

export function AdminImageManager({
  images,
  onChange,
  error,
  loadingExisting = false,
}: AdminImageManagerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [urlInput, setUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  const remainingSlots = Math.max(0, MAX_VEHICLE_IMAGES - images.length);

  function ensurePrimary(list: AdminImageItem[]): AdminImageItem[] {
    if (list.length === 0) return list;
    if (list.some((item) => item.isPrimary)) return list;
    return list.map((item, idx) => ({ ...item, isPrimary: idx === 0 }));
  }

  async function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (files.length === 0) return;

    setLocalError(null);
    setUploadNotice(null);

    if (remainingSlots <= 0) {
      setLocalError(`Maximum of ${MAX_VEHICLE_IMAGES} photos reached. Remove one to upload another.`);
      return;
    }

    const selected = files.slice(0, remainingSlots);
    const skippedCount = files.length - selected.length;

    setUploading(true);
    try {
      const added: AdminImageItem[] = [];
      let totalBytes = 0;

      for (let i = 0; i < selected.length; i += 1) {
        const result = await compressCarPhoto(selected[i]);
        totalBytes += result.sizeBytes;
        const suggestedLabel =
          PHOTO_LABEL_SUGGESTIONS[images.length + i] ?? `Photo ${images.length + i + 1}`;
        added.push({
          id: createImageItemId(images.length + i),
          src: result.dataUrl,
          label: suggestedLabel,
          isPrimary: images.length === 0 && i === 0,
        });
      }

      onChange(ensurePrimary([...images, ...added]));
      setUploadNotice(
        `Added ${added.length} ${added.length === 1 ? 'photo' : 'photos'} (${formatFileSize(totalBytes)} optimized).` +
          (skippedCount > 0 ? ` ${skippedCount} extra skipped (max ${MAX_VEHICLE_IMAGES}).` : '')
      );
    } catch (err) {
      setLocalError(
        err instanceof Error ? err.message : 'Unable to process selected photo.'
      );
    } finally {
      setUploading(false);
    }
  }

  function handleAddUrl() {
    setLocalError(null);
    setUploadNotice(null);
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setLocalError('Paste an HTTPS image URL first.');
      return;
    }
    if (remainingSlots <= 0) {
      setLocalError(`Maximum of ${MAX_VEHICLE_IMAGES} photos reached.`);
      return;
    }
    if (!trimmed.startsWith('https://') || !isAllowedImageUrl(trimmed)) {
      setLocalError('Please enter a valid https:// image URL without spaces.');
      return;
    }
    const nextItem: AdminImageItem = {
      id: createImageItemId(images.length),
      src: trimmed,
      label: PHOTO_LABEL_SUGGESTIONS[images.length] ?? `Photo ${images.length + 1}`,
      isPrimary: images.length === 0,
    };
    onChange(ensurePrimary([...images, nextItem]));
    setUrlInput('');
  }

  function handleAddPreset(src: string, label: string) {
    setLocalError(null);
    setUploadNotice(null);
    if (images.some((item) => item.src === src)) {
      setLocalError(`"${label}" is already attached.`);
      return;
    }
    if (remainingSlots <= 0) {
      setLocalError(`Maximum of ${MAX_VEHICLE_IMAGES} photos reached.`);
      return;
    }
    const nextItem: AdminImageItem = {
      id: createImageItemId(images.length),
      src,
      label: label.slice(0, 60),
      isPrimary: images.length === 0,
    };
    onChange(ensurePrimary([...images, nextItem]));
  }

  function handleSetPrimary(id: string) {
    onChange(
      images.map((item) => ({
        ...item,
        isPrimary: item.id === id,
      }))
    );
  }

  function handleLabelChange(id: string, value: string) {
    onChange(
      images.map((item) =>
        item.id === id ? { ...item, label: value.slice(0, 60) } : item
      )
    );
  }

  function handleRemove(id: string) {
    setLocalError(null);
    setUploadNotice(null);
    const filtered = images.filter((item) => item.id !== id);
    onChange(ensurePrimary(filtered));
  }

  function handleMove(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const copy = [...images];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    onChange(copy);
  }

  const displayError = localError || error;

  return (
    <div className="space-y-4 rounded-xl border border-[#272730] bg-[#0F0F12]/70 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="font-display text-sm font-semibold text-[#F4F4F6]">
            Vehicle Photos & Gallery
          </h4>
          <p className="mt-0.5 text-xs text-[#A1A1AA] tabular-nums">
            {images.length} / {MAX_VEHICLE_IMAGES} photos attached · First or starred photo is the cover card image.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleFileSelect}
            className="sr-only"
            id="admin-photo-file-input"
          />
          <button
            type="button"
            disabled={uploading || remainingSlots <= 0}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#E5A93C] px-3.5 text-xs font-semibold text-[#0F0F12] transition-colors hover:bg-[#F0B94D] disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{uploading ? 'Optimizing...' : 'Upload Photos'}</span>
          </button>
        </div>
      </div>

      {/* Add via HTTPS URL */}
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <label htmlFor="admin-add-image-url" className="sr-only">
            Add photo by HTTPS URL
          </label>
          <Link2
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#71717A]"
            aria-hidden="true"
          />
          <input
            id="admin-add-image-url"
            type="url"
            placeholder="Or paste an https:// image URL and click Add..."
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddUrl();
              }
            }}
            className="h-9 w-full rounded-lg border border-[#272730] bg-[#18181D] pl-8 pr-3 text-xs text-[#F4F4F6] placeholder:text-[#71717A] focus:border-[#E5A93C] focus:outline-none"
          />
        </div>
        <button
          type="button"
          disabled={remainingSlots <= 0}
          onClick={handleAddUrl}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-lg border border-[#272730] bg-[#18181D] px-3.5 text-xs font-medium text-[#D4D4D8] hover:border-[#3F3F4A] hover:text-[#F4F4F6] disabled:opacity-50"
        >
          <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add URL</span>
        </button>
      </div>

      {/* Quick Showroom Presets */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-[11px] font-medium text-[#71717A]">Quick presets:</span>
        {VEHICLE_IMAGE_PRESETS.map((preset) => {
          const isAttached = images.some((item) => item.src === preset.src);
          return (
            <button
              key={preset.src}
              type="button"
              disabled={isAttached || remainingSlots <= 0}
              onClick={() => handleAddPreset(preset.src, preset.label)}
              className={`rounded-md border px-2 py-1 text-[11px] transition-colors ${
                isAttached
                  ? 'border-[#E5A93C]/40 bg-[#E5A93C]/10 text-[#E5A93C] opacity-80'
                  : 'border-[#272730] bg-[#18181D] text-[#A1A1AA] hover:border-[#3F3F4A] hover:text-[#F4F4F6] disabled:opacity-40'
              }`}
            >
              {isAttached ? `✓ ${preset.label}` : `+ ${preset.label}`}
            </button>
          );
        })}
      </div>

      {uploadNotice ? (
        <p className="text-xs text-[#E5A93C]">{uploadNotice}</p>
      ) : null}

      {displayError ? (
        <p className="rounded-md border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
          {displayError}
        </p>
      ) : null}

      {/* Photo Grid */}
      {loadingExisting ? (
        <p className="py-2 text-xs text-[#A1A1AA]">Loading full vehicle gallery...</p>
      ) : null}

      {images.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#3F3F4A] bg-[#18181D]/50 px-4 py-8 text-center">
          <p className="text-xs font-medium text-[#D4D4D8]">No photos attached yet</p>
          <p className="mt-1 text-xs text-[#71717A]">
            Upload JPG, PNG, or WebP photos from your phone or computer (auto-compressed for fast loading).
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <datalist id="photo-label-suggestions">
            {PHOTO_LABEL_SUGGESTIONS.map((label) => (
              <option key={label} value={label} />
            ))}
          </datalist>

          {images.map((img, index) => (
            <div
              key={img.id}
              className={`flex flex-col overflow-hidden rounded-lg border bg-[#18181D] transition-colors ${
                img.isPrimary ? 'border-[#E5A93C]' : 'border-[#272730]'
              }`}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0F0F12]">
                <SafeImage
                  src={img.src}
                  alt={img.label || `Vehicle photo ${index + 1}`}
                  fallbackLabel={`Photo ${index + 1}`}
                  className="h-full w-full object-cover"
                />
                {img.isPrimary ? (
                  <span className="absolute left-2 top-2 rounded bg-[#E5A93C] px-2 py-0.5 text-[10px] font-bold text-[#0F0F12]">
                    Cover
                  </span>
                ) : null}
                <span className="absolute right-2 top-2 rounded bg-[#0F0F12]/80 px-1.5 py-0.5 text-[10px] font-medium text-[#E4E4E7] tabular-nums">
                  {index + 1}
                </span>
              </div>

              <div className="space-y-2 p-2.5">
                <div>
                  <label htmlFor={`photo-label-${img.id}`} className="sr-only">
                    Label for photo {index + 1}
                  </label>
                  <input
                    id={`photo-label-${img.id}`}
                    list="photo-label-suggestions"
                    type="text"
                    value={img.label}
                    placeholder="e.g. Interior Cabin"
                    onChange={(e) => handleLabelChange(img.id, e.target.value)}
                    className="h-8 w-full rounded border border-[#272730] bg-[#0F0F12] px-2 text-xs text-[#F4F4F6] placeholder:text-[#71717A] focus:border-[#E5A93C] focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => handleMove(index, -1)}
                      aria-label={`Move photo ${index + 1} left`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#272730] bg-[#0F0F12] text-[#A1A1AA] hover:text-[#F4F4F6] disabled:opacity-35"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={index === images.length - 1}
                      onClick={() => handleMove(index, 1)}
                      aria-label={`Move photo ${index + 1} right`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#272730] bg-[#0F0F12] text-[#A1A1AA] hover:text-[#F4F4F6] disabled:opacity-35"
                    >
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    {!img.isPrimary ? (
                      <button
                        type="button"
                        onClick={() => handleSetPrimary(img.id)}
                        className="inline-flex h-7 items-center gap-1 rounded border border-[#272730] bg-[#0F0F12] px-2 text-[11px] font-medium text-[#D4D4D8] hover:border-[#E5A93C] hover:text-[#E5A93C]"
                      >
                        <Star className="h-3 w-3" aria-hidden="true" />
                        <span>Cover</span>
                      </button>
                    ) : null}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemove(img.id)}
                    aria-label={`Remove photo ${index + 1}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded border border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
