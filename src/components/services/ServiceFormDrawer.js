'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { X, Upload, Image as ImageIcon, AlertCircle, Loader2 } from 'lucide-react'
import { getApiErrorMessage } from '@/utils/subscriptionNormalizer'

const NAME_MIN = 3
const NAME_MAX = 100
const DESCRIPTION_MIN = 10
const DESCRIPTION_MAX = 1000
const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png']
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png']

export const IMAGE_RULE_MESSAGE =
  'Only JPG, JPEG and PNG images are allowed. Maximum size: 5 MB.'

const FORM_ID = 'service-form'

function fileExtension(filename = '') {
  const index = filename.lastIndexOf('.')
  return index >= 0 ? filename.slice(index + 1).toLowerCase() : ''
}

function hasJpegSignature(bytes) {
  return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
}

function hasPngSignature(bytes) {
  return (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  )
}

/**
 * Frontend mirror of the backend image rules. The backend remains authoritative;
 * this only prevents obviously invalid files from being submitted.
 */
async function validateImageFile(file) {
  if (!file) return 'Service image is required'

  const extension = fileExtension(file.name)
  const mimeType = String(file.type || '').toLowerCase()

  if (!ALLOWED_EXTENSIONS.includes(extension) || !ALLOWED_MIME_TYPES.includes(mimeType)) {
    return IMAGE_RULE_MESSAGE
  }

  if (!file.size) return 'The selected image is empty.'
  if (file.size > MAX_IMAGE_BYTES) return 'Image size must not exceed 5 MB.'

  let bytes
  try {
    bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer())
  } catch {
    return 'The selected image could not be read.'
  }

  const isJpeg = hasJpegSignature(bytes)
  const isPng = hasPngSignature(bytes)

  if (!isJpeg && !isPng) {
    return 'The selected file is not a valid JPG or PNG image.'
  }

  if (isPng && extension !== 'png') {
    return 'The selected file content does not match its extension.'
  }

  if (isJpeg && !['jpg', 'jpeg'].includes(extension)) {
    return 'The selected file content does not match its extension.'
  }

  if (isPng && mimeType !== 'image/png') {
    return 'The selected file content does not match its file type.'
  }

  if (isJpeg && !['image/jpeg', 'image/jpg'].includes(mimeType)) {
    return 'The selected file content does not match its file type.'
  }

  return null
}

function getBackendFieldErrors(error) {
  const data = error?.response?.data
  const mapped = {}
  if (!data) return mapped

  if (data.errors && typeof data.errors === 'object' && !Array.isArray(data.errors)) {
    Object.entries(data.errors).forEach(([field, messages]) => {
      if (!['name', 'description', 'image'].includes(field)) return
      mapped[field] = Array.isArray(messages) ? messages[0] : String(messages)
    })
  }

  if (error?.response?.status === 409) {
    mapped.name = data.message || 'A service with this name already exists'
  }

  const message = typeof data.message === 'string' ? data.message : ''
  if (!mapped.image && error?.response?.status === 400 && /image|jpg|jpeg|png|5 mb/i.test(message)) {
    mapped.image = message
  }

  return mapped
}

function FieldError({ id, message }) {
  if (!message) return null
  return (
    <p id={id} role="alert" className="text-xs text-red-500 mt-1 flex items-center gap-1">
      <AlertCircle size={12} aria-hidden="true" />
      {message}
    </p>
  )
}

export default function ServiceFormDrawer({
  service,
  existingNames = [],
  mutation,
  onSubmit,
  onClose,
}) {
  const isEdit = Boolean(service?.id)
  const existingPreview = service?.imageUrl || null

  const [form, setForm] = useState({
    name: service?.name || '',
    description: service?.description || '',
  })
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(existingPreview)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const fileInputRef = useRef(null)
  const objectUrlRef = useRef(null)
  const submitLockRef = useRef(false)
  const firstFieldRef = useRef(null)
  const pendingRef = useRef(Boolean(mutation.isPending))
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    pendingRef.current = Boolean(mutation.isPending)
    if (!mutation.isPending) {
      submitLockRef.current = false
    }
  }, [mutation.isPending])

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    firstFieldRef.current?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape' && !pendingRef.current) {
        onCloseRef.current?.()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    }
  }, [])

  const backendErrors = useMemo(() => getBackendFieldErrors(mutation.error), [mutation.error])

  const shownErrors = useMemo(() => {
    const merged = { ...backendErrors }
    Object.entries(errors).forEach(([field, message]) => {
      if (message) merged[field] = message
    })
    return merged
  }, [backendErrors, errors])

  const generalError =
    mutation.isError && Object.keys(backendErrors).length === 0
      ? getApiErrorMessage(mutation.error, 'Failed to save service')
      : null

  function clearFieldError(field) {
    setErrors((prev) => (prev[field] ? { ...prev, [field]: null } : prev))
    if (mutation.error) mutation.reset()
  }

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
    clearFieldError(field)
  }

  function releaseObjectUrl() {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = null
    }
  }

  function restoreExistingPreview() {
    releaseObjectUrl()
    setFile(null)
    setPreview(existingPreview)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  async function handleImageChange(event) {
    const selected = event.target.files?.[0]
    event.target.value = ''

    if (!selected) return

    const error = await validateImageFile(selected)

    if (error) {
      restoreExistingPreview()
      setErrors((prev) => ({ ...prev, image: error }))
      if (mutation.error) mutation.reset()
      return
    }

    releaseObjectUrl()
    const objectUrl = URL.createObjectURL(selected)
    objectUrlRef.current = objectUrl
    setFile(selected)
    setPreview(objectUrl)
    setErrors((prev) => ({ ...prev, image: null }))
    if (mutation.error) mutation.reset()
  }

  function handleRemoveImage(event) {
    event.preventDefault()
    event.stopPropagation()
    restoreExistingPreview()
    setErrors((prev) => ({ ...prev, image: null }))
    if (mutation.error) mutation.reset()
  }

  function validateFields() {
    const nextErrors = {}
    const name = form.name.trim()
    const description = form.description.trim()

    if (!name) {
      nextErrors.name = 'Service name is required'
    } else if (name.length < NAME_MIN) {
      nextErrors.name = `Service name must be at least ${NAME_MIN} characters`
    } else if (name.length > NAME_MAX) {
      nextErrors.name = `Service name must be at most ${NAME_MAX} characters`
    } else {
      const duplicate = existingNames.some(
        (item) =>
          item.id !== service?.id &&
          String(item.name || '').trim().toLowerCase() === name.toLowerCase(),
      )
      if (duplicate) {
        nextErrors.name = 'A service with this name already exists'
      }
    }

    if (!description) {
      nextErrors.description = 'Service description is required'
    } else if (description.length < DESCRIPTION_MIN) {
      nextErrors.description = `Service description must be at least ${DESCRIPTION_MIN} characters`
    } else if (description.length > DESCRIPTION_MAX) {
      nextErrors.description = `Service description must be at most ${DESCRIPTION_MAX} characters`
    }

    if (!isEdit && !file) {
      nextErrors.image = 'Service image is required'
    }

    return nextErrors
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (mutation.isPending || submitLockRef.current) return

    submitLockRef.current = true
    setSubmitting(true)

    const nextErrors = validateFields()

    if (file) {
      const imageError = await validateImageFile(file)
      if (imageError) nextErrors.image = imageError
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      submitLockRef.current = false
      setSubmitting(false)

      const firstError = ['name', 'description', 'image'].find((field) => nextErrors[field])
      if (firstError) {
        document.getElementById(`service-${firstError}`)?.focus()
      }
      return
    }

    const formData = new FormData()
    formData.append('name', form.name.trim())
    formData.append('description', form.description.trim())
    if (file) formData.append('image', file)

    // Keep the submit lock until the mutation settles so rapid double clicks cannot
    // create two services. The effect above releases it when isPending becomes false.
    onSubmit(formData)
    setSubmitting(false)
  }

  const isBusy = submitting || mutation.isPending

  return (
    <>
      <div
        className="fixed inset-0 bg-black/40 z-50"
        aria-hidden="true"
        onClick={() => {
          if (!isBusy) onClose()
        }}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="service-form-title"
        className="fixed inset-y-0 right-0 z-50 w-full max-w-2xl bg-white shadow-2xl flex flex-col"
      >
        <div className="flex items-center justify-between px-6 h-[70px] border-b border-slate-200 flex-shrink-0">
          <h2 id="service-form-title" className="text-lg font-semibold text-slate-900">
            {isEdit ? 'Edit Service' : 'Create Service'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            aria-label="Close"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <form
          id={FORM_ID}
          onSubmit={handleSubmit}
          noValidate
          className="flex-1 overflow-y-auto p-6 space-y-6"
        >
          <div>
            <label
              htmlFor="service-name"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Service Name <span className="text-red-500">*</span>
            </label>
            <input
              id="service-name"
              ref={firstFieldRef}
              type="text"
              value={form.name}
              onChange={(event) => handleChange('name', event.target.value)}
              placeholder="e.g. Water Tank Cleaning"
              maxLength={NAME_MAX}
              autoComplete="off"
              aria-invalid={Boolean(shownErrors.name)}
              aria-describedby={shownErrors.name ? 'service-name-error' : undefined}
              className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                shownErrors.name ? 'border-red-300 bg-red-50' : 'border-slate-300 bg-white'
              }`}
            />
            <div className="flex items-start justify-between gap-3 mt-1">
              <FieldError id="service-name-error" message={shownErrors.name} />
              <span className="text-xs text-slate-400 ml-auto whitespace-nowrap">
                {form.name.length}/{NAME_MAX}
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="service-description"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              id="service-description"
              value={form.description}
              onChange={(event) => handleChange('description', event.target.value)}
              placeholder="Describe what this service includes..."
              rows={5}
              maxLength={DESCRIPTION_MAX}
              aria-invalid={Boolean(shownErrors.description)}
              aria-describedby={shownErrors.description ? 'service-description-error' : undefined}
              className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none ${
                shownErrors.description
                  ? 'border-red-300 bg-red-50'
                  : 'border-slate-300 bg-white'
              }`}
            />
            <div className="flex items-start justify-between gap-3 mt-1">
              <FieldError id="service-description-error" message={shownErrors.description} />
              <span className="text-xs text-slate-400 ml-auto whitespace-nowrap">
                {form.description.length}/{DESCRIPTION_MAX}
              </span>
            </div>
          </div>

          <div>
            <span
              id="service-image-label"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Image {!isEdit && <span className="text-red-500">*</span>}
              {isEdit && <span className="text-slate-400 font-normal"> (optional replacement)</span>}
            </span>

            <div
              className={`border-2 border-dashed rounded-xl p-4 transition-colors focus-within:ring-2 focus-within:ring-blue-500 ${
                shownErrors.image
                  ? 'border-red-300 bg-red-50'
                  : 'border-slate-300 hover:border-blue-400 hover:bg-blue-50/30'
              }`}
            >
              {preview ? (
                <div className="flex flex-col items-center gap-3">
                  <img
                    src={preview}
                    alt="Service image preview"
                    className="w-full max-h-56 rounded-lg object-contain bg-slate-100"
                  />
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <Upload size={13} />
                      Replace image
                    </button>
                    {file && (
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 bg-white text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <X size={13} />
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full flex flex-col items-center gap-2 py-3 rounded-lg text-center focus:outline-none"
                >
                  <span className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center">
                    <Upload size={22} className="text-slate-400" aria-hidden="true" />
                  </span>
                  <span className="text-sm font-medium text-slate-600">Click to upload an image</span>
                  <span className="text-xs text-slate-400">JPG, JPEG or PNG</span>
                </button>
              )}

              <input
                id="service-image"
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                onChange={handleImageChange}
                aria-labelledby="service-image-label"
                aria-invalid={Boolean(shownErrors.image)}
                aria-describedby={`service-image-help${shownErrors.image ? ' service-image-error' : ''}`}
                className="sr-only"
              />
            </div>

            {file ? (
              <div className="flex items-center justify-between gap-3 mt-2">
                <p className="text-xs text-slate-500 truncate">
                  {file.name} · {(file.size / (1024 * 1024)).toFixed(2)} MB
                </p>
                <button
                  type="button"
                  onClick={restoreExistingPreview}
                  className="text-xs font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap"
                >
                  Remove selected image
                </button>
              </div>
            ) : isEdit && existingPreview ? (
              <p className="text-xs text-slate-500 mt-2">
                Current image will be kept unless you choose a replacement.
              </p>
            ) : null}

            <p
              id="service-image-help"
              className="text-xs text-slate-400 mt-2 flex items-center gap-1.5"
            >
              <ImageIcon size={12} aria-hidden="true" />
              {IMAGE_RULE_MESSAGE}
            </p>
            <FieldError id="service-image-error" message={shownErrors.image} />
          </div>

          {generalError && (
            <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              {generalError}
            </div>
          )}
        </form>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-200 flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            className="px-4 py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form={FORM_ID}
            disabled={isBusy}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-lg shadow-blue-600/25 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200"
          >
            {isBusy && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
            {isBusy
              ? isEdit
                ? 'Updating...'
                : 'Creating...'
              : isEdit
                ? 'Update Service'
                : 'Create Service'}
          </button>
        </div>
      </div>
    </>
  )
}
