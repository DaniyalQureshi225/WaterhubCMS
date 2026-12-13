'use client'

import { useState } from 'react'
import {
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
} from 'lucide-react'
import { formatDateTime } from '@/utils/dateUtils'

function ServiceThumbnail({ src, alt }) {
  const [failedSrc, setFailedSrc] = useState(null)

  if (!src || failedSrc === src) {
    return (
      <div
        className="w-14 h-14 rounded-lg bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center border border-slate-200 flex-shrink-0"
        title="Image unavailable"
      >
        <ImageIcon size={20} className="text-blue-500" aria-hidden="true" />
        <span className="sr-only">Image unavailable</span>
      </div>
    )
  }

  return (
    <div className="w-14 h-14 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 flex-shrink-0">
      <img
        src={src}
        alt={alt ? `${alt} image` : 'Service image'}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover"
        onError={() => setFailedSrc(src)}
      />
    </div>
  )
}

function DescriptionCell({ text }) {
  const [expanded, setExpanded] = useState(false)
  const limit = 100

  if (!text) {
    return <span className="text-sm text-slate-400">-</span>
  }

  const isLong = text.length > limit

  return (
    <div className="max-w-[320px]">
      <p
        className={`text-sm text-slate-600 break-words ${
          !expanded && isLong ? 'line-clamp-2' : ''
        }`}
      >
        {text}
      </p>
      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          className="mt-1 text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors"
        >
          {expanded ? 'View less' : 'View more'}
        </button>
      )}
    </div>
  )
}

function ActionButton({ label, onClick, icon: Icon, danger = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`p-2 rounded-lg transition-colors ${
        danger
          ? 'text-slate-400 hover:text-red-600 hover:bg-red-50'
          : 'text-slate-400 hover:text-blue-600 hover:bg-blue-50'
      }`}
    >
      <Icon size={16} aria-hidden="true" />
    </button>
  )
}

export default function ServiceTable({
  services,
  meta,
  page,
  canManage = true,
  onPageChange,
  onView,
  onEdit,
  onDelete,
}) {
  const total = Number(meta?.total ?? services.length)
  const totalPages = Math.max(1, Number(meta?.totalPages) || 1)
  const limit = Number(meta?.limit) || services.length || 10
  const start = total === 0 ? 0 : (page - 1) * limit + 1
  const end = total === 0 ? 0 : Math.min(start + services.length - 1, total)

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[880px]" aria-label="Services">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th
                scope="col"
                className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3"
              >
                Image
              </th>
              <th
                scope="col"
                className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3"
              >
                Service Name
              </th>
              <th
                scope="col"
                className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3"
              >
                Description
              </th>
              <th
                scope="col"
                className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3"
              >
                Created Date
              </th>
              <th
                scope="col"
                className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3"
              >
                Updated Date
              </th>
              <th
                scope="col"
                className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {services.map((service) => (
              <tr key={service.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3.5">
                  <ServiceThumbnail src={service.imageUrl} alt={service.name} />
                </td>
                <td className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => onView(service)}
                    className="text-sm font-medium text-slate-900 text-left hover:text-blue-600 transition-colors"
                  >
                    {service.name}
                  </button>
                </td>
                <td className="px-4 py-3.5">
                  <DescriptionCell text={service.description} />
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap">
                  <span className="text-sm text-slate-600">{formatDateTime(service.createdAt)}</span>
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap">
                  <span className="text-sm text-slate-600">{formatDateTime(service.updatedAt)}</span>
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center justify-end gap-1">
                    <ActionButton label="View service" icon={Eye} onClick={() => onView(service)} />
                    {canManage && (
                      <>
                        <ActionButton
                          label="Edit service"
                          icon={Pencil}
                          onClick={() => onEdit(service)}
                        />
                        <ActionButton
                          label="Delete service"
                          icon={Trash2}
                          onClick={() => onDelete(service)}
                          danger
                        />
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 border-t border-slate-100 bg-slate-50/50">
        <span className="text-xs text-slate-500">
          {total === 0
            ? 'No services'
            : `Showing ${start}–${end} of ${total} ${total === 1 ? 'service' : 'services'}`}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            aria-label="Previous page"
            className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-xs text-slate-600 font-medium">
            Page {Math.min(page, totalPages)} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            aria-label="Next page"
            className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
