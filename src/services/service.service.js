import apiClient from '@/api/axios'
import { ENDPOINTS } from '@/api/endpoints'
import { buildQueryString } from '@/api/queryParams'

export async function getServices(params = {}) {
  const { data } = await apiClient.get(`${ENDPOINTS.SERVICES.LIST}${buildQueryString(params)}`)
  return data
}

export async function getService(id) {
  const { data } = await apiClient.get(ENDPOINTS.SERVICES.DETAILS(id))
  return data
}

export async function createService(formData) {
  const { data } = await apiClient.post(ENDPOINTS.SERVICES.CREATE, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function updateService(id, formData) {
  const { data } = await apiClient.patch(ENDPOINTS.SERVICES.UPDATE(id), formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function deleteService(id) {
  const { data } = await apiClient.delete(ENDPOINTS.SERVICES.DELETE(id))
  return data
}
