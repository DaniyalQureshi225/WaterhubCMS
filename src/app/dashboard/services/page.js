'use client'

import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Plus, ChevronRight, Search, ArrowUpDown, RefreshCw, AlertTriangle } from 'lucide-react'
import { useAdminServices } from '@/hooks/useAdminServices'
import {
  createService,
  updateService,
  deleteService,
} from '@/services/service.service'
import ServiceTable from '@/components/services/ServiceTable'
import ServiceTableSkeleton from '@/components/services/ServiceTableSkeleton'
import ServiceFormDrawer from '@/components/services/ServiceFormDrawer'
import ServiceDetailDrawer from '@/components/services/ServiceDetailDrawer'
import DeleteServiceDialog from '@/components/services/DeleteServiceDialog'
import EmptyState from '@/components/services/EmptyState'
import { getApiErrorMessage } from '@/utils/subscriptionNormalizer'
import useAuthStore from '@/store/authStore'

const ITEMS_PER_PAGE = 10

export default function ServicesPage() {
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('newest')
  const [formOpen, setFormOpen] = useState(false)
  const [editingService, setEditingService] = useState(null)
  const [viewingService, setViewingService] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)
  const canManage =
    !user?.role || ['ADMIN', 'SUPER_ADMIN'].includes(String(user.role).toUpperCase())

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 350)
    return () => clearTimeout(timer)
  }, [searchInput])

  const apiParams = useMemo(
    () => ({
      page,
      limit: ITEMS_PER_PAGE,
      search: search || undefined,
      sort,
    }),
    [page, search, sort],
  )

  const { data, isLoading, isError, error, isFetching, refetch } = useAdminServices(apiParams)

  const services = useMemo(() => data?.services || [], [data])
  const meta = data?.meta || {}

  const invalidateServices = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-services'] })
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditingService(null)
  }

  const createMutation = useMutation({
    mutationFn: (formData) => createService(formData),
    onSuccess: () => {
      toast.success('Service created successfully')
      invalidateServices()
      if (page !== 1) setPage(1)
      closeForm()
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to create service'))
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, formData }) => updateService(id, formData),
    onSuccess: (_, variables) => {
      toast.success('Service updated successfully')
      invalidateServices()
      queryClient.invalidateQueries({ queryKey: ['admin-service', variables.id] })
      closeForm()
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to update service'))
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteService(id),
    onSuccess: (_, id) => {
      toast.success('Service deleted successfully')
      queryClient.removeQueries({ queryKey: ['admin-service', id] })
      if (services.length === 1 && page > 1) {
        setPage((current) => current - 1)
      }
      invalidateServices()
      setDeleteTarget(null)
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to delete service'))
    },
  })

  function handleCreate() {
    if (!canManage) return
    createMutation.reset()
    setEditingService(null)
    setFormOpen(true)
  }

  function handleEdit(service) {
    if (!canManage) return
    updateMutation.reset()
    setEditingService(service)
    setFormOpen(true)
  }

  function handleDelete(service) {
    if (!canManage) return
    deleteMutation.reset()
    setDeleteTarget(service)
  }

  function handleClearSearch() {
    setSearchInput('')
    setSearch('')
    setPage(1)
  }

  function handleSortChange(value) {
    setSort(value)
    setPage(1)
  }

  const existingNames = useMemo(
    () => services.map((service) => ({ id: service.id, name: service.name })),
    [services],
  )

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-sm text-slate-500">
            <span className="text-slate-500">Dashboard</span>
            <ChevronRight size={14} />
            <span className="text-slate-900 font-medium">Services</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">Manage Services</h1>
          <p className="text-sm text-slate-500 mt-1">
            Create and manage the services offered through WaterHub.
          </p>
        </div>
        {canManage && (
          <button
            type="button"
            onClick={handleCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 transition-all duration-200 flex-shrink-0"
          >
            <Plus size={16} />
            Create Service
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 min-w-0">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search services by name..."
              aria-label="Search services by name"
              maxLength={100}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="relative">
            <ArrowUpDown
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              aria-hidden="true"
            />
            <select
              value={sort}
              onChange={(event) => handleSortChange(event.target.value)}
              aria-label="Sort services"
              className="pl-8 pr-8 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {isLoading ? (
        <ServiceTableSkeleton rows={ITEMS_PER_PAGE} />
      ) : isError ? (
        <div
          role="alert"
          className="bg-white rounded-xl border border-red-200 shadow-sm flex flex-col items-center justify-center py-20 px-6 text-center"
        >
          <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mb-4">
            <AlertTriangle size={24} className="text-red-500" aria-hidden="true" />
          </div>
          <p className="text-sm font-medium text-red-600">
            {getApiErrorMessage(error, 'Failed to load services.')}
          </p>
          <p className="text-sm text-slate-500 mt-1">
            Please check your connection and try again.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg transition-colors"
          >
            <RefreshCw size={15} />
            Try again
          </button>
        </div>
      ) : services.length === 0 ? (
        <EmptyState
          hasSearch={Boolean(search)}
          canCreate={canManage}
          onCreate={handleCreate}
          onClearSearch={handleClearSearch}
        />
      ) : (
        <ServiceTable
          services={services}
          meta={meta}
          page={page}
          canManage={canManage}
          onPageChange={setPage}
          onView={setViewingService}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}

      {formOpen && (
        <ServiceFormDrawer
          service={editingService}
          existingNames={existingNames}
          mutation={editingService ? updateMutation : createMutation}
          onSubmit={(formData) => {
            if (editingService) {
              updateMutation.mutate({ id: editingService.id, formData })
            } else {
              createMutation.mutate(formData)
            }
          }}
          onClose={closeForm}
        />
      )}

      {viewingService && (
        <ServiceDetailDrawer
          key={viewingService.id}
          serviceId={viewingService.id}
          fallbackService={viewingService}
          onClose={() => setViewingService(null)}
        />
      )}

      <DeleteServiceDialog
        service={deleteTarget}
        isPending={deleteMutation.isPending}
        error={deleteMutation.error}
        onClose={() => {
          if (!deleteMutation.isPending) setDeleteTarget(null)
        }}
        onConfirm={() => {
          if (deleteTarget && !deleteMutation.isPending) {
            deleteMutation.mutate(deleteTarget.id)
          }
        }}
      />
    </div>
  )
}
