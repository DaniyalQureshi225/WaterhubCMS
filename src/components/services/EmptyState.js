'use client'

import { Wrench, Search, Plus } from 'lucide-react'

export default function EmptyState({ hasSearch, canCreate = true, onCreate, onClearSearch }) {
  if (hasSearch) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12">
        <div className="flex flex-col items-center text-center max-w-sm mx-auto">
          <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
            <Search size={28} className="text-slate-400" aria-hidden="true" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900">No Services Found</h3>
          <p className="text-sm text-slate-500 mt-1 mb-6">
            No services match your search. Try a different service name.
          </p>
          <button
            type="button"
            onClick={onClearSearch}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-medium rounded-lg transition-colors"
          >
            Clear search
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12">
      <div className="flex flex-col items-center text-center max-w-sm mx-auto">
        <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
          <Wrench size={28} className="text-slate-400" aria-hidden="true" />
        </div>
        <h3 className="text-lg font-semibold text-slate-900">No Services Found</h3>
        <p className="text-sm text-slate-500 mt-1 mb-6">
          {canCreate
            ? 'Create your first service to make it available to customers.'
            : 'No services are available yet.'}
        </p>
        {canCreate && (
          <button
            type="button"
            onClick={onCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 transition-all duration-200"
          >
            <Plus size={16} />
            Create First Service
          </button>
        )}
      </div>
    </div>
  )
}
