'use client'

import { useState } from 'react'
import { X, Plus, Trash2 } from 'lucide-react'

const defaultFeatures = ['Order Management', 'Customer Tracking', 'Basic Analytics']

const initialState = {
  name: '',
  price: '',
  currency: 'PKR',
  duration: '1',
  durationType: 'MONTH',
  description: '',
  status: 'ACTIVE',
}

function PlanFormDrawerInner({ onClose, mutation, editPlan }) {
  const [form, setForm] = useState(() => (
    editPlan
      ? {
          name: editPlan.name || '',
          price: editPlan.price != null ? String(editPlan.price) : '',
          currency: (editPlan.currency || 'PKR').toUpperCase(),
          duration: editPlan.duration != null ? String(editPlan.duration) : '1',
          durationType: (editPlan.durationType || 'MONTH').toUpperCase(),
          description: editPlan.description || '',
          status: (editPlan.status || 'ACTIVE').toUpperCase(),
        }
      : initialState
  ))
  const [features, setFeatures] = useState(() => (
    editPlan
      ? (editPlan.features?.length ? [...editPlan.features] : [''])
      : defaultFeatures
  ))
  const [errors, setErrors] = useState({})

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }))
  }

  function handleFeatureChange(index, value) {
    setFeatures((prev) => prev.map((f, i) => (i === index ? value : f)))
  }

  function addFeature() {
    setFeatures((prev) => [...prev, ''])
  }

  function removeFeature(index) {
    setFeatures((prev) => prev.filter((_, i) => i !== index))
  }

  function validate() {
    const e = {}
    const trimmedName = form.name.trim()
    if (!trimmedName) {
      e.name = 'Plan name is required'
    } else if (trimmedName.length > 100) {
      e.name = 'Plan name must be 100 characters or fewer'
    }

    const priceNum = Number(form.price)
    if (!form.price || Number.isNaN(priceNum) || priceNum <= 0) {
      e.price = 'Price must be greater than zero'
    }

    const currencyCode = form.currency.trim().toUpperCase()
    if (!/^[A-Z]{3}$/.test(currencyCode)) {
      e.currency = 'Currency must be a 3-letter uppercase code (e.g. PKR)'
    }

    const durationNum = Number(form.duration)
    if (!form.duration || Number.isNaN(durationNum) || !Number.isInteger(durationNum) || durationNum < 1) {
      e.duration = 'Duration must be an integer >= 1'
    }

    if (!['MONTH', 'YEAR'].includes(form.durationType)) {
      e.durationType = 'Duration type must be MONTH or YEAR'
    }

    if (!['ACTIVE', 'INACTIVE'].includes(form.status)) {
      e.status = 'Status must be ACTIVE or INACTIVE'
    }

    setErrors(e)
    return Object.keys(e).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (mutation.isPending) return
    if (!validate()) return
    mutation.mutate({
      form: {
        ...form,
        currency: form.currency.trim().toUpperCase(),
      },
      features,
      editPlan,
    })
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-50" onClick={() => !mutation.isPending && onClose()} />
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-lg bg-white shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-6 h-[70px] border-b border-slate-200 flex-shrink-0">
          <h2 className="text-lg font-semibold text-slate-900">
            {editPlan ? 'Edit Subscription Plan' : 'Create Subscription Plan'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={mutation.isPending}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {editPlan && (
              <div className="rounded-xl border border-blue-200 bg-blue-50 p-3.5 text-xs text-blue-800">
                Editing this plan updates future purchases only. Existing application and subscription snapshots remain unchanged.
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-medium text-slate-700">
                  Plan Name <span className="text-red-500">*</span>
                </label>
                <span className="text-xs text-slate-400">{form.name.length}/100</span>
              </div>
              <input
                type="text"
                maxLength={100}
                value={form.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="e.g. Monthly Pro"
                disabled={mutation.isPending}
                className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.name ? 'border-red-300 bg-red-50' : 'border-slate-300 bg-white'
                }`}
              />
              {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Price <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  step="any"
                  min="0.01"
                  value={form.price}
                  onChange={(e) => handleChange('price', e.target.value)}
                  placeholder="15000"
                  disabled={mutation.isPending}
                  className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.price ? 'border-red-300 bg-red-50' : 'border-slate-300 bg-white'
                  }`}
                />
                {errors.price && <p className="text-xs text-red-500 mt-1">{errors.price}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Currency <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  maxLength={3}
                  value={form.currency}
                  onChange={(e) => handleChange('currency', e.target.value.toUpperCase())}
                  placeholder="PKR"
                  disabled={mutation.isPending}
                  className={`w-full px-3.5 py-2.5 rounded-lg border text-sm uppercase text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.currency ? 'border-red-300 bg-red-50' : 'border-slate-300 bg-white'
                  }`}
                />
                {errors.currency && <p className="text-xs text-red-500 mt-1">{errors.currency}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Duration <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  step="1"
                  min="1"
                  value={form.duration}
                  onChange={(e) => handleChange('duration', e.target.value)}
                  placeholder="1"
                  disabled={mutation.isPending}
                  className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.duration ? 'border-red-300 bg-red-50' : 'border-slate-300 bg-white'
                  }`}
                />
                {errors.duration && <p className="text-xs text-red-500 mt-1">{errors.duration}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Duration Type <span className="text-red-500">*</span>
                </label>
                <select
                  value={form.durationType}
                  onChange={(e) => handleChange('durationType', e.target.value)}
                  disabled={mutation.isPending}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="MONTH">MONTH</option>
                  <option value="YEAR">YEAR</option>
                </select>
                {errors.durationType && <p className="text-xs text-red-500 mt-1">{errors.durationType}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="Describe what this plan includes..."
                rows={3}
                disabled={mutation.isPending}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Status <span className="text-red-500">*</span>
              </label>
              <select
                value={form.status}
                onChange={(e) => handleChange('status', e.target.value)}
                disabled={mutation.isPending}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
              {errors.status && <p className="text-xs text-red-500 mt-1">{errors.status}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium text-slate-700">Features</label>
                <button
                  type="button"
                  onClick={addFeature}
                  disabled={mutation.isPending}
                  className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
                >
                  <Plus size={14} /> Add Feature
                </button>
              </div>
              <div className="space-y-2">
                {features.map((feature, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={feature}
                      onChange={(e) => handleFeatureChange(idx, e.target.value)}
                      placeholder={`Feature ${idx + 1}`}
                      disabled={mutation.isPending}
                      className="flex-1 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    {features.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeFeature(idx)}
                        disabled={mutation.isPending}
                        className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-200 flex-shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={mutation.isPending}
              className="px-4 py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-lg shadow-blue-600/25 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200"
            >
              {mutation.isPending ? 'Saving...' : editPlan ? 'Update Plan' : 'Create Plan'}
            </button>
          </div>
        </form>
      </div>
    </>
  )
}

export default function PlanFormDrawer({ isOpen, onClose, mutation, editPlan }) {
  if (!isOpen) return null
  return (
    <PlanFormDrawerInner
      key={editPlan?.id || 'create'}
      onClose={onClose}
      mutation={mutation}
      editPlan={editPlan}
    />
  )
}
