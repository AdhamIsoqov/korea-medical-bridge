'use client';

import React, { useRef, useState } from 'react';
import { FileText, Loader2, Trash2, UploadCloud } from 'lucide-react';

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  accept?: string;
  helperText?: string;
  aspectClass?: string;
}

export function ImageUpload({
  value,
  onChange,
  label = 'Rasm yuklash',
  accept = 'image/jpeg,image/png,image/webp,image/gif',
  helperText = 'JPEG, PNG, WebP (max 2MB) — avtomatik WebP formatga o‘tkaziladi',
  aspectClass = 'aspect-video',
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (file: File) => {
    setError('');
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const json = (await res.json()) as { success?: boolean; url?: string; error?: string };

      if (!res.ok || !json.success || !json.url) {
        setError(json.error || 'Yuklashda xatolik yuz berdi');
        return;
      }

      onChange(json.url);
    } catch {
      setError('Server bilan aloqa xatosi');
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  const isPdf = value.toLowerCase().endsWith('.pdf');

  return (
    <div className="space-y-2">
      {label && <label className="block text-sm font-medium text-slate-700">{label}</label>}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const dropped = e.dataTransfer.files?.[0];
          if (dropped) {
            void handleFile(dropped);
          }
        }}
        className={`rounded-xl border-2 border-dashed p-4 transition-colors ${
          dragging
            ? 'border-blue-500 bg-blue-50/70'
            : 'border-slate-300 bg-slate-50/60 hover:border-slate-400'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => {
            const selected = e.target.files?.[0];
            if (selected) {
              void handleFile(selected);
            }
          }}
        />

        {value ? (
          <div className="space-y-3">
            {isPdf ? (
              <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                <div className="flex items-center gap-2.5 text-sm text-slate-800">
                  <FileText className="h-5 w-5 text-red-600" />
                  <a
                    href={value}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-blue-700 hover:underline break-all"
                  >
                    {value}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => onChange('')}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  O‘chirish
                </button>
              </div>
            ) : (
              <div className="relative overflow-hidden rounded-lg border border-slate-200 bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={value}
                  alt={label}
                  className={`w-full max-h-56 object-cover ${aspectClass}`}
                />
                <button
                  type="button"
                  onClick={() => onChange('')}
                  className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-lg bg-white/95 px-2.5 py-1.5 text-xs font-semibold text-red-600 shadow hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Olib tashlash
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={uploading}
                onClick={() => inputRef.current?.click()}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                {uploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <UploadCloud className="h-3.5 w-3.5" />
                )}
                Almashtirish
              </button>
              <span className="text-xs text-slate-500 break-all">{value}</span>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-4 text-center">
            <UploadCloud className="h-8 w-8 text-slate-400" />
            <p className="mt-2 text-sm text-slate-600">
              Faylni shu yerga tashlang yoki
            </p>
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="mt-2 inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {uploading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {uploading ? 'Yuklanmoqda...' : 'Fayl tanlash'}
            </button>
            <p className="mt-2 text-xs text-slate-500">{helperText}</p>
          </div>
        )}
      </div>

      {error && <p className="text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
