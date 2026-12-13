'use client'

import { useEffect, useRef, useState } from 'react'
import { X, Image as ImageIcon, Calendar, Clock, AlertTriangle, RefreshCw, Loader2 } from 'lucide-react'
import { formatDateTime } from '@/utils/dateUtils'
import { getApiErrorMessage } from '@/utils/subscriptionNormalizer'
import { useServiceDetail } from '@/hooks/useAdminServices'

function DetailSkeleton() {
  return (
    <div className="space-y-6" aria-hidden="true">
      <div className="w-full min-h-[220px] rounded-xl bg-slate-100 animate-pulse" />
      <div className="space-y-2">
        <div className="h-2.5 w-16 rounded bg-slate-100 animate-pulse" />
        <div className="h-5 w-48 rounded bg-slate-100 animate-pulse" />
      </div>
      <div className="space-y-2">
        <div className="h-2.5 w-24 rounded bg-slate-100 animate-pulse" />
        <div className="h-3 w-full rounded bg-slate-100 animate-pulse" />
        <div className="h-3 w-5/6 rounded bg-slate-100 animate-pulse" />
        <div className="h-3 w-2/3 rounded bg-slate-100 animate-pulse" />
      </div>
    </div>
  )
}

export default function ServiceDetailDrawer({ serviceId, fallbackService, onClose }) {
  const [failedSrc, setFailedSrc] = useState(null)
  const closeButtonRef = useRef(null)
  const onCloseRef = useRef(onClose)

  const { data, isLoading, isFetching, isError, error, refetch } = useServiceDetail(serviceId)

  const service = data || fallbackService || null
  const status = error?.response?.status
  const isNotFound = status === 404 || error?.isNotFound

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape') onCloseRef.current?.()
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  if (!serviceId) return null

  const showImage = service?.imageUrl && failedSrc !== service.imageUrl
  const errorMessage = getApiErrorMessage(error, 'Failed to load service details.')

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-50" aria-hidden="true" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="service-detail-title"
        aria-busy={isLoading}
        className="fixed inset-y-0 right-0 z-50 w-full max-w-xl bg-white shadow-2xl flex flex-col"
      >
        <div className="flex items-center justify-between px-6 h-[70px] border-b border-slate-200 flex-shrink-0">
          <h2 id="service-detail-title" className="text-lg font-semibold text-slate-900">
            Service Details
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {isError && isNotFound ? (
            <div className="flex flex-col items-center justify-center text-center py-16">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
                <AlertTriangle size={28} className="text-slate-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900">Service Not Found</h3>
              <p className="text-sm text-slate-500 mt-1 max-w-sm">
                This service no longer exists or may have been deleted. Close this panel to refresh
                the listing.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium transition-colors"
              >
                Close
              </button>
            </div>
          ) : isLoading && !service ? (
            <DetailSkeleton />
          ) : (
            <>
              {isError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5 text-sm text-red-700">
                    <AlertTriangle size={17} className="mt-0.5 flex-shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                  {!isNotFound && (
                    <button
                      type="button"
                      onClick={() => refetch()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-medium text-red-700 hover:bg-red-100 whitespace-nowrap"
                    >
                      <RefreshCw size={12} />
                      Retry
                    </button>
                  )}
                </div>
              )}

              {isFetching && service && (
                <p className="flex items-center gap-2 text-xs text-slate-400">
                  <Loader2 size={12} className="animate-spin" />
                  Loading latest service details...
                </p>
              )}

              {service ? (
                <>
                  <div className="w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center min-h-[220px] max-h-[420px]">
                    {showImage ? (
                      <img
                        src={service.imageUrl}
                        alt={service.name ? `${service.name} image` : 'Service image'}
                        className="w-full max-h-[420px] object-contain"
                        onError={() => setFailedSrc(service.imageUrl)}
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 py-16 text-slate-400">
                        <ImageIcon size={40} aria-hidden="true" />
                        <span className="text-sm">Image unavailable</span>
                      </div>
                    )}
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                      Service Name
                    </span>
                    <h3 className="text-xl font-bold text-slate-900 break-words">{service.name}</h3>
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                      Description
                    </span>
                    <p className="text-sm text-slate-700 whitespace-pre-wrap break-words">
                      {service.description || 'No description provided.'}
                    </p>
                  </div>

                  <div className="border-t border-slate-100 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex items-start gap-2">
                      <Calendar size={16} className="text-slate-400 mt-0.5" aria-hidden="true" />
                      <div>
                        <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-0.5">
                          Created
                        </span>
                        <p className="text-sm font-medium text-slate-900">
                          {formatDateTime(service.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Clock size={16} className="text-slate-400 mt-0.5" aria-hidden="true" />
                      <div>
                        <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-0.5">
                          Updated
                        </span>
                        <p className="text-sm font-medium text-slate-900">
                          {formatDateTime(service.updatedAt)}
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-16 text-sm text-slate-500">
                  Service details are unavailable.
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  )
}
