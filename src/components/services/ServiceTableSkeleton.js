'use client'

export default function ServiceTableSkeleton({ rows = 6 }) {
  return (
    <div
      className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden"
      aria-busy="true"
    >
      <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/60">
        <span className="sr-only">Loading services...</span>
        <div className="h-3 w-36 rounded bg-slate-200 animate-pulse" />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[880px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              {['Image', 'Service Name', 'Description', 'Created', 'Updated', 'Actions'].map(
                (heading) => (
                  <th
                    key={heading}
                    className={`text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3 ${
                      heading === 'Actions' ? 'text-right' : 'text-left'
                    }`}
                  >
                    {heading}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {Array.from({ length: rows }).map((_, index) => (
              <tr key={index}>
                <td className="px-4 py-3.5">
                  <div className="w-14 h-14 rounded-lg bg-slate-100 animate-pulse" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="h-3.5 w-32 rounded bg-slate-100 animate-pulse" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="space-y-2">
                    <div className="h-3 w-56 max-w-full rounded bg-slate-100 animate-pulse" />
                    <div className="h-3 w-40 max-w-full rounded bg-slate-100 animate-pulse" />
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <div className="h-3.5 w-28 rounded bg-slate-100 animate-pulse" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="h-3.5 w-28 rounded bg-slate-100 animate-pulse" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center justify-end gap-2">
                    <div className="w-7 h-7 rounded-lg bg-slate-100 animate-pulse" />
                    <div className="w-7 h-7 rounded-lg bg-slate-100 animate-pulse" />
                    <div className="w-7 h-7 rounded-lg bg-slate-100 animate-pulse" />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 bg-slate-50/50">
        <div className="h-3 w-28 rounded bg-slate-200 animate-pulse" />
        <div className="h-6 w-36 rounded bg-slate-200 animate-pulse" />
      </div>
    </div>
  )
}
