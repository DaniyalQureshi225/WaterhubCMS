export const loginPayload = {
  email: '',
  password: '',
}

export function buildPlanPayload(form) {
  return {
    name: form.name.trim(),
    price: Number(form.price),
    currency: (form.currency || 'PKR').trim().toUpperCase(),
    duration: parseInt(form.duration, 10),
    durationType: form.durationType,
    description: (form.description || '').trim(),
    features: (form.features || []).map((f) => f.trim()).filter(Boolean),
    status: (form.status || 'ACTIVE').toUpperCase() === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE',
  }
}
