'use client'

import { useState, useEffect } from 'react'
import { Image as ImageIcon, Maximize2, X, Download, AlertCircle } from 'lucide-react'
import apiClient from '@/api/axios'
import { getImageUrl } from '@/api/imageUrl'

export default function ScreenshotPreview({
  path,
  alt = 'Payment Screenshot',
  emptyMessage = 'No payment screenshot uploaded',
  downloadName = 'payment-screenshot',
}) {
  const resolvedUrl = getImageUrl(path)
  const [fallbackState, setFallbackState] = useState({ url: null, src: null, failed: false })
  const [previewOpen, setPreviewOpen] = useState(false)

  const activeForUrl = fallbackState.url === resolvedUrl
  const imgSrc = activeForUrl && fallbackState.src ? fallbackState.src : resolvedUrl
  const failed = activeForUrl && fallbackState.failed

  useEffect(() => {
    const srcToRevoke = fallbackState.src
    return () => {
      if (srcToRevoke && srcToRevoke.startsWith('blob:')) {
        URL.revokeObjectURL(srcToRevoke)
      }
    }
  }, [fallbackState.src])

  async function handleImageError() {
    if (!resolvedUrl || (activeForUrl && (fallbackState.src || fallbackState.failed))) {
      setFallbackState({ url: resolvedUrl, src: null, failed: true })
      return
    }
    try {
      const { data } = await apiClient.get(resolvedUrl, { responseType: 'blob' })
      const blobUrl = URL.createObjectURL(data)
      setFallbackState({ url: resolvedUrl, src: blobUrl, failed: false })
    } catch {
      setFallbackState({ url: resolvedUrl, src: null, failed: true })
    }
  }

  if (!resolvedUrl) {
    return (
      <div className="w-full aspect-video rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center">
        <div className="flex flex-col items-center gap-2 text-slate-400">
          <ImageIcon size={36} />
          <span className="text-sm">{emptyMessage}</span>
        </div>
      </div>
    )
  }

  if (failed) {
    return (
      <div className="w-full aspect-video rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-2 text-slate-500 text-center">
          <AlertCircle size={28} className="text-amber-500" />
          <span className="text-sm font-medium text-slate-700">Unable to load screenshot preview</span>
          <a
            href={resolvedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-blue-600 hover:underline break-all"
          >
            Open screenshot in new tab
          </a>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="space-y-2">
        <div className="relative group rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
          <img
            src={imgSrc}
            alt={alt}
            onError={handleImageError}
            onClick={() => setPreviewOpen(true)}
            className="w-full max-h-96 object-contain cursor-zoom-in mx-auto"
          />
          <div className="absolute top-3 right-3 flex items-center gap-2 opacity-90 group-hover:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900/75 hover:bg-slate-900 text-white text-xs font-medium shadow"
            >
              <Maximize2 size={13} /> Preview
            </button>
            <a
              href={imgSrc || resolvedUrl}
              download={downloadName}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/90 hover:bg-white text-slate-700 text-xs font-medium shadow border border-slate-200"
            >
              <Download size={13} /> Open
            </a>
          </div>
        </div>
      </div>

      {previewOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center p-4"
          onClick={() => setPreviewOpen(false)}
        >
          <button
            type="button"
            onClick={() => setPreviewOpen(false)}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close preview"
          >
            <X size={24} />
          </button>
          <img
            src={imgSrc}
            alt={alt}
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
          />
        </div>
      )}
    </>
  )
}
