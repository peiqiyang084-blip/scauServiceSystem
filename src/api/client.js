import axios from 'axios'

const client = axios.create({
  baseURL: '',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' }
})

client.interceptors.response.use(
  (r) => r,
  (err) => {
    const d = err.response?.data
    const status = err.response?.status
    let msg =
      (d && typeof d === 'object' && (d.error || d.message)) ||
      (typeof d === 'string' ? d : null) ||
      err.message ||
      '请求失败'
    if (status && !String(msg).includes(String(status))) {
      msg = `[HTTP ${status}] ${msg}`
    }
    return Promise.reject(new Error(msg))
  }
)

export async function fetchSchedules(params) {
  const { data } = await client.get('/api/schedules', { params })
  return data
}

export async function getSchedule(id) {
  const { data } = await client.get(`/api/schedules/${id}`)
  return data
}

export async function createSchedule(body) {
  const { data } = await client.post('/api/schedules', body)
  return data
}

export async function updateSchedule(id, body) {
  const { data } = await client.put(`/api/schedules/${id}`, body)
  return data
}

export async function deleteSchedule(id) {
  await client.delete(`/api/schedules/${id}`)
}

export async function generateSeats(scheduleId, body) {
  await client.post(`/api/schedules/${scheduleId}/seats`, body)
}

export async function fetchAvailableTickets(scheduleId) {
  const { data } = await client.get(`/api/schedules/${scheduleId}/tickets/available`)
  return data
}

export async function fetchSales(scheduleId) {
  const { data } = await client.get(`/api/schedules/${scheduleId}/sales`)
  return data
}

export async function sellTicket(body) {
  const { data } = await client.post('/api/sales', body)
  return data
}

export async function refundSale(saleId, body) {
  const { data } = await client.post(`/api/sales/${saleId}/refund`, body ?? {})
  return data
}
