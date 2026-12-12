'use client'

import { useState } from 'react'
import toast from 'react-hot-toast'
import { ChevronRight, Clock, RefreshCw, AlertTriangle, Info, CheckCircle, X } from 'lucide-react'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { useTrialDuration, useUpdateTrialDuration } from '@/hooks/useTrialDuration'
import { formatDateTime } from '@/utils/dateUtils'
import { getApiErrorMessage } from '@/utils/subscriptionNormalizer'
import useAuthStore from '@/store/authStore'

export default function TrialConfigurationPage() {
  const user = useAuthStore((s) => s.user)
  const canAct = !user?.role || ['ADMIN', 'SUPER_ADMIN'].includes(String(user.role).toUpperCase())

  const { data: trialConfig, isLoading, isFetching, isError, error, refetch } = useTrialDuration()
  const updateMutation = useUpdateTrialDuration()

  const [draftDays, setDraftDays] = useState(null)
  const [validationError, setValidationError] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)

  const daysInput = draftDays !== null
    ? draftDays
    : (trialConfig?.days != null ? String(trialConfig.days) : '')

  function validate() {
    const trimmed = String(daysInput).trim()
    if (!trimmed) {
      setValidationError('Trial duration is required.')
      return false
    }
    const num = Number(trimmed)
    if (Number.isNaN(num) || !Number.isInteger(num)) {
      setValidationError('Trial duration must be a whole integer.')
      return false
    }
    if (num < 1 || num > 365) {
      setValidationError('Trial duration must be between 1 and 365 days.')
      return false
    }
    setValidationError('')
    return true
  }

  function handleRequestSave(e) {
    e.preventDefault()
    if (!canAct) return
    if (!validate()) return
    setConfirmOpen(true)
  }

  function handleConfirmedSave() {
    const days = parseInt(String(daysInput).trim(), 10)
    updateMutation.mutate(days, {
      onSuccess: (res) => {
        toast.success(res?.message || `Trial duration updated to ${days} day${days === 1 ? '' : 's'}.`)
        setDraftDays(null)
        setConfirmOpen(false)
      },
      onError: (err) => {
        setConfirmOpen(false)
        toast.error(getApiErrorMessage(err, 'Failed to update trial duration.'))
      },
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-sm text-slate-500">
            <span>Dashboard</span>
            <ChevronRight size={14} />
            <span>Subscriptions</span>
            <ChevronRight size={14} />
            <span className="text-slate-900 font-medium">Trial Configuration</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">Trial Configuration</h1>
          <p className="text-sm text-slate-500 mt-1">
            Configure the free trial duration granted to newly registered sellers.
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex items-center gap-2 px-4 py-2.5 border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg transition-colors disabled:opacity-60"
        >
          <RefreshCw size={15} className={isFetching ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm text-red-700">
            <AlertTriangle size={17} />
            <span>{getApiErrorMessage(error, 'Failed to load trial duration configuration.')}</span>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-3 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-medium text-red-700 hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Clock size={18} className="text-blue-600" />
              <h2 className="text-base font-semibold text-slate-900">Update Free Trial Duration</h2>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin h-7 w-7 border-3 border-blue-600 border-t-transparent rounded-full" />
              </div>
            ) : (
              <form onSubmit={handleRequestSave} className="space-y-5">
                <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
                  <Info size={18} className="text-blue-600 mt-0.5 flex-shrink-0" />
                  <p className="text-xs leading-relaxed">
                    Changing the trial duration affects <strong>only newly created trials</strong> when new sellers register. Existing trial subscriptions are not modified.
                  </p>
                </div>

                <div className="max-w-sm">
                  <label htmlFor="trial-days-input" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Trial Duration (Days) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="trial-days-input"
                      type="number"
                      step="1"
                      min="1"
                      max="365"
                      value={daysInput}
                      onChange={(e) => {
                        setDraftDays(e.target.value)
                        if (validationError) setValidationError('')
                      }}
                      disabled={!canAct || updateMutation.isPending}
                      placeholder="7"
                      className={`w-full px-3.5 py-2.5 pr-14 rounded-lg border text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50 ${
                        validationError ? 'border-red-300 bg-red-50' : 'border-slate-300 bg-white'
                      }`}
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                      days
                    </span>
                  </div>
                  {validationError && <p className="text-xs text-red-600 mt-1.5">{validationError}</p>}
                  <p className="text-xs text-slate-400 mt-1.5">Allowed range: 1 to 365 days (integer only).</p>
                </div>

                {canAct ? (
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={updateMutation.isPending}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-lg shadow-blue-600/25 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
                    >
                      <CheckCircle size={16} />
                      {updateMutation.isPending ? 'Saving...' : 'Save Trial Duration'}
                    </button>
                  </div>
                ) : (
                  <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3">
                    You do not have permission to update trial configuration.
                  </p>
                )}
              </form>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-base font-semibold text-slate-900">Current Configuration</h2>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="bg-slate-50 rounded-xl p-4">
              <span className="text-xs text-slate-500 block">Current Trial Duration</span>
              <span className="text-2xl font-bold text-slate-900 mt-0.5 block">
                {trialConfig?.days != null ? `${trialConfig.days} Day${trialConfig.days === 1 ? '' : 's'}` : 'N/A'}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Default Value</span>
              <span className="font-medium text-slate-900">
                {trialConfig?.defaultDays != null ? `${trialConfig.defaultDays} Days` : '7 Days'}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Last Updated</span>
              <span className="font-medium text-slate-900">
                {trialConfig?.updatedAt ? formatDateTime(trialConfig.updatedAt) : 'Not available'}
              </span>
            </div>
            {trialConfig?.updatedBy && (
              <div>
                <span className="text-xs text-slate-500 block">Updated By</span>
                <span className="font-medium text-slate-900">{trialConfig.updatedBy}</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {confirmOpen && (
        <>
          <div className="fixed inset-0 bg-black/40 z-50" onClick={() => !updateMutation.isPending && setConfirmOpen(false)} />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between px-6 h-[64px] border-b border-slate-200">
                <h2 className="text-lg font-semibold text-slate-900">Confirm Trial Duration Change</h2>
                <button
                  type="button"
                  onClick={() => setConfirmOpen(false)}
                  disabled={updateMutation.isPending}
                  className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 space-y-4 text-sm text-slate-700">
                <p>
                  Update default free trial duration to <strong>{daysInput} day{Number(daysInput) === 1 ? '' : 's'}</strong>?
                </p>
                <div className="rounded-xl border border-blue-200 bg-blue-50 p-3.5 text-xs text-blue-800">
                  This applies only to newly registered sellers going forward. Existing trial subscriptions will remain unchanged.
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-200 bg-slate-50/60">
                <button
                  type="button"
                  onClick={() => setConfirmOpen(false)}
                  disabled={updateMutation.isPending}
                  className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmedSave}
                  disabled={updateMutation.isPending}
                  className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-60"
                >
                  {updateMutation.isPending ? 'Saving...' : 'Confirm & Save'}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
