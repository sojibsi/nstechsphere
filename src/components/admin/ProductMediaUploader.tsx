'use client';

import React, { useRef, useState } from 'react';
import {
  Upload,
  Image as ImageIcon,
  Film,
  Link as LinkIcon,
  X,
  Star,
  Plus,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { getYouTubeEmbedUrl } from '@/lib/utils/media';

interface ProductMediaUploaderProps {
  images: string[];
  onChangeImages: (urls: string[]) => void;
  videoUrl: string;
  onChangeVideoUrl: (url: string) => void;
}

export function ProductMediaUploader({
  images,
  onChangeImages,
  videoUrl,
  onChangeVideoUrl,
}: ProductMediaUploaderProps) {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const [imageLinkInput, setImageLinkInput] = useState('');
  const [imageUploading, setImageUploading] = useState(false);
  const [imageProgress, setImageProgress] = useState(0);
  const [videoUploading, setVideoUploading] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const [isDraggingImages, setIsDraggingImages] = useState(false);

  const uploadSingleFile = async (
    file: File,
    mediaType: 'image' | 'video',
    onProgress: (pct: number) => void
  ): Promise<string> => {
    const prepRes = await fetch('/api/admin/upload-url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fileName: file.name,
        contentType: file.type || (mediaType === 'video' ? 'video/mp4' : 'image/jpeg'),
        fileSize: file.size,
        mediaType,
      }),
    });

    const prepData = await prepRes.json();
    if (!prepRes.ok || !prepData.signedUrl) {
      throw new Error(prepData?.error || 'Could not initialize file upload.');
    }

    await new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('PUT', prepData.signedUrl, true);
      xhr.setRequestHeader(
        'Content-Type',
        file.type || (mediaType === 'video' ? 'video/mp4' : 'image/jpeg')
      );
      xhr.setRequestHeader('x-upsert', 'true');

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          onProgress(100);
          resolve();
        } else {
          reject(new Error(`Storage upload failed (${xhr.status})`));
        }
      };

      xhr.onerror = () => reject(new Error('Network error during file upload.'));
      xhr.send(file);
    });

    return prepData.publicUrl;
  };

  const handleImageFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploadError('');
    setImageUploading(true);
    setImageProgress(5);

    const files = Array.from(fileList);
    const uploadedUrls: string[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const publicUrl = await uploadSingleFile(file, 'image', (pct) => {
          const overall = Math.round(((i + pct / 100) / files.length) * 100);
          setImageProgress(overall);
        });
        uploadedUrls.push(publicUrl);
      }

      if (uploadedUrls.length > 0) {
        onChangeImages([...images, ...uploadedUrls]);
      }
    } catch (err: any) {
      setUploadError(err?.message || 'Image upload failed. Please try again.');
    } finally {
      setImageUploading(false);
      setImageProgress(0);
      if (imageInputRef.current) imageInputRef.current.value = '';
    }
  };

  const handleVideoFile = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const file = fileList[0];
    setUploadError('');
    setVideoUploading(true);
    setVideoProgress(5);

    try {
      const publicUrl = await uploadSingleFile(file, 'video', setVideoProgress);
      onChangeVideoUrl(publicUrl);
    } catch (err: any) {
      setUploadError(err?.message || 'Video upload failed. Please try again.');
    } finally {
      setVideoUploading(false);
      setVideoProgress(0);
      if (videoInputRef.current) videoInputRef.current.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageLinkInput.trim();
    if (!trimmed) return;
    try {
      new URL(trimmed);
    } catch {
      setUploadError('Please enter a valid image URL starting with https://');
      return;
    }
    setUploadError('');
    if (!images.includes(trimmed)) {
      onChangeImages([...images, trimmed]);
    }
    setImageLinkInput('');
  };

  const handleSetPrimaryImage = (idx: number) => {
    if (idx === 0 || idx >= images.length) return;
    const next = [...images];
    const [picked] = next.splice(idx, 1);
    next.unshift(picked);
    onChangeImages(next);
  };

  const handleRemoveImage = (idx: number) => {
    onChangeImages(images.filter((_, i) => i !== idx));
  };

  const youtubeEmbed = getYouTubeEmbedUrl(videoUrl);

  return (
    <div className="space-y-4">
      {uploadError && (
        <div className="p-3 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 text-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{uploadError}</span>
          </div>
          <button
            type="button"
            onClick={() => setUploadError('')}
            className="p-0.5 hover:opacity-75"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 1. PRODUCT IMAGES GALLERY (FILE UPLOAD + LINK) */}
      <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/40 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5 text-neutral-500" />
              <span>Product Images (Upload from Device or Paste Link)</span>
            </label>
            <p className="text-[11px] text-neutral-400">
              Upload multiple JPG, PNG, WebP or AVIF photos (max 10MB each) or add image links.
            </p>
          </div>
          {images.length > 0 && (
            <span className="text-[11px] font-semibold text-neutral-500 shrink-0">
              {images.length} photo{images.length > 1 ? 's' : ''}
            </span>
          )}
        </div>

        {/* Drag & Drop / File Upload Button */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDraggingImages(true);
          }}
          onDragLeave={() => setIsDraggingImages(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDraggingImages(false);
            handleImageFiles(e.dataTransfer.files);
          }}
          onClick={() => !imageUploading && imageInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
            isDraggingImages
              ? 'border-black dark:border-white bg-black/5 dark:bg-white/5'
              : 'border-neutral-300 dark:border-neutral-700 hover:border-neutral-500 dark:hover:border-neutral-500 bg-white dark:bg-neutral-950'
          }`}
        >
          <input
            ref={imageInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
            multiple
            onChange={(e) => handleImageFiles(e.target.files)}
            className="hidden"
          />

          {imageUploading ? (
            <div className="space-y-2 py-1">
              <div className="flex items-center justify-center gap-2 text-xs font-semibold text-foreground">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Uploading image(s)... {imageProgress}%</span>
              </div>
              <div className="w-full max-w-xs mx-auto h-1.5 rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden">
                <div
                  className="h-full bg-black dark:bg-white transition-all duration-150"
                  style={{ width: `${imageProgress}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2 text-xs">
              <div className="w-8 h-8 rounded-lg bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 flex items-center justify-center shrink-0">
                <Upload className="w-4 h-4 text-foreground" />
              </div>
              <div className="text-center sm:text-left">
                <span className="font-bold text-foreground">Click to upload images</span>{' '}
                <span className="text-neutral-400">or drag &amp; drop files here</span>
              </div>
            </div>
          )}
        </div>

        {/* Paste Image Link Bar */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 flex-1 px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background">
            <LinkIcon className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
            <input
              type="url"
              value={imageLinkInput}
              onChange={(e) => setImageLinkInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddImageUrl();
                }
              }}
              placeholder="Or paste an image URL (https://...)"
              className="w-full text-xs bg-transparent text-foreground outline-none"
            />
          </div>
          <button
            type="button"
            onClick={handleAddImageUrl}
            className="px-3.5 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 hover:bg-neutral-100 dark:hover:bg-neutral-900 text-xs font-bold text-foreground flex items-center gap-1 shrink-0 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Link</span>
          </button>
        </div>

        {/* Image Thumbnails Preview Grid */}
        {images.length > 0 && (
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 pt-1">
            {images.map((url, idx) => (
              <div
                key={`${url}-${idx}`}
                className={`relative aspect-square rounded-xl overflow-hidden border bg-white dark:bg-neutral-950 group ${
                  idx === 0
                    ? 'border-black dark:border-white ring-1 ring-black/10 dark:ring-white/20'
                    : 'border-neutral-200 dark:border-neutral-800'
                }`}
              >
                <img
                  src={url}
                  alt={`Product ${idx + 1}`}
                  className="w-full h-full object-cover"
                />

                {idx === 0 ? (
                  <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-black/85 text-white text-[9px] font-bold uppercase tracking-wider">
                    Cover
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSetPrimaryImage(idx)}
                    title="Set as Primary Cover Photo"
                    className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-black/75 hover:bg-black text-white text-[9px] font-semibold opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5"
                  >
                    <Star className="w-2.5 h-2.5" />
                    <span>Cover</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleRemoveImage(idx)}
                  title="Remove Image"
                  className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-black/75 hover:bg-red-600 text-white flex items-center justify-center transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. PRODUCT VIDEO SECTION (FILE UPLOAD OR MP4/YOUTUBE LINK) */}
      <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/40 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5 text-neutral-500" />
              <span>Product Video (Optional — Upload File or Paste Video Link)</span>
            </label>
            <p className="text-[11px] text-neutral-400">
              Upload MP4 / WebM / MOV video (max 50MB) or paste a YouTube / direct MP4 link.
            </p>
          </div>
          {videoUrl && (
            <button
              type="button"
              onClick={() => onChangeVideoUrl('')}
              className="text-[11px] font-semibold text-red-500 hover:underline shrink-0"
            >
              Remove Video
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <input
            ref={videoInputRef}
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
            onChange={(e) => handleVideoFile(e.target.files)}
            className="hidden"
          />

          <button
            type="button"
            disabled={videoUploading}
            onClick={() => videoInputRef.current?.click()}
            className="px-4 py-2 rounded-xl bg-black text-white dark:bg-white dark:text-black text-xs font-bold flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity shrink-0 disabled:opacity-50"
          >
            {videoUploading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Uploading {videoProgress}%</span>
              </>
            ) : (
              <>
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Video File</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-2 flex-1 px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background">
            <LinkIcon className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => onChangeVideoUrl(e.target.value)}
              placeholder="Or paste MP4 / YouTube video link..."
              className="w-full text-xs bg-transparent text-foreground outline-none"
            />
          </div>
        </div>

        {videoUploading && (
          <div className="w-full h-1.5 rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden">
            <div
              className="h-full bg-black dark:bg-white transition-all duration-150"
              style={{ width: `${videoProgress}%` }}
            />
          </div>
        )}

        {/* Live Video Preview */}
        {videoUrl && !videoUploading && (
          <div className="rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-black aspect-video max-h-56 w-full">
            {youtubeEmbed ? (
              <iframe
                src={youtubeEmbed}
                title="Product Video Preview"
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <video
                src={videoUrl}
                controls
                playsInline
                muted
                className="w-full h-full object-contain bg-black"
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
