<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import {
  createSchedule,
  deleteSchedule,
  fetchAvailableTickets,
  fetchSales,
  fetchSchedules,
  generateSeats,
  refundSale,
  sellTicket,
  updateSchedule
} from './api/client.js'

const toast = ref('')
function showToast(msg, isError = false) {
  toast.value = msg
  toastError.value = isError
  clearTimeout(showToast._t)
  showToast._t = setTimeout(() => (toast.value = ''), 4000)
}
const toastError = ref(false)

const filters = reactive({
  trainNumber: '',
  originStation: '',
  destinationStation: '',
  departureFrom: '',
  departureTo: ''
})

const schedules = ref([])
const loading = ref(false)
const selectedId = ref(null)

const selected = computed(() => schedules.value.find((s) => s.id === selectedId.value) ?? null)

const form = reactive({
  trainNumber: '',
  originStation: '',
  destinationStation: '',
  departureTime: '',
  arrivalTime: '',
  basePrice: ''
})

const editingId = ref(null)
const isEditing = computed(() => editingId.value != null)

const seatForm = reactive({ carriageCount: 4, seatsPerCarriage: 20 })

const sellForm = reactive({
  ticketId: '',
  passengerName: '',
  idCardNumber: '',
  salePrice: ''
})

const availableTickets = ref([])
const sales = ref([])

async function loadSchedules() {
  loading.value = true
  try {
    const params = {}
    if (filters.trainNumber.trim()) params.trainNumber = filters.trainNumber.trim()
    if (filters.originStation.trim()) params.originStation = filters.originStation.trim()
    if (filters.destinationStation.trim()) params.destinationStation = filters.destinationStation.trim()
    if (filters.departureFrom) params.departureFrom = toIsoLocal(filters.departureFrom)
    if (filters.departureTo) params.departureTo = toIsoLocal(filters.departureTo)
    schedules.value = await fetchSchedules(params)
    if (selectedId.value && !schedules.value.some((s) => s.id === selectedId.value)) {
      selectedId.value = null
    }
  } catch (e) {
    showToast(e.message, true)
  } finally {
    loading.value = false
  }
}

function toIsoLocal(dtLocal) {
  if (!dtLocal) return ''
  const s = dtLocal.length === 16 ? `${dtLocal}:00` : dtLocal
  return s
}

function resetForm() {
  form.trainNumber = ''
  form.originStation = ''
  form.destinationStation = ''
  form.departureTime = ''
  form.arrivalTime = ''
  form.basePrice = ''
  editingId.value = null
}

function startCreate() {
  resetForm()
}

function startEdit(row) {
  editingId.value = row.id
  form.trainNumber = row.trainNumber
  form.originStation = row.originStation
  form.destinationStation = row.destinationStation
  form.departureTime = formatForInput(row.departureTime)
  form.arrivalTime = formatForInput(row.arrivalTime)
  form.basePrice = String(row.basePrice)
}

function formatForInput(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function buildScheduleBody() {
  const price = Number(form.basePrice)
  return {
    trainNumber: form.trainNumber.trim(),
    originStation: form.originStation.trim(),
    destinationStation: form.destinationStation.trim(),
    departureTime: toIsoLocal(form.departureTime),
    arrivalTime: toIsoLocal(form.arrivalTime),
    basePrice: Number.isFinite(price) ? price : NaN
  }
}

async function submitSchedule() {
  try {
    const body = buildScheduleBody()
    if (!body.departureTime || !body.arrivalTime) {
      showToast('请填写开车时间与到达时间', true)
      return
    }
    if (!Number.isFinite(body.basePrice)) {
      showToast('请填写有效的基准票价', true)
      return
    }
    if (isEditing.value) {
      await updateSchedule(editingId.value, body)
      showToast('车次已更新')
    } else {
      await createSchedule(body)
      showToast('车次已创建')
    }
    resetForm()
    await loadSchedules()
  } catch (e) {
    showToast(e.message, true)
  }
}

async function onDelete(row) {
  if (!confirm(`确定删除车次 ${row.trainNumber}（ID ${row.id}）？`)) return
  try {
    await deleteSchedule(row.id)
    showToast('已删除')
    if (selectedId.value === row.id) selectedId.value = null
    await loadSchedules()
  } catch (e) {
    showToast(e.message, true)
  }
}

async function selectSchedule(id) {
  selectedId.value = id
  await refreshTicketData()
}

async function refreshTicketData() {
  if (!selectedId.value) {
    availableTickets.value = []
    sales.value = []
    return
  }
  try {
    const [av, sl] = await Promise.all([
      fetchAvailableTickets(selectedId.value),
      fetchSales(selectedId.value)
    ])
    availableTickets.value = av
    sales.value = sl
  } catch (e) {
    showToast(e.message, true)
  }
}

async function onGenerateSeats() {
  if (!selectedId.value) return
  try {
    await generateSeats(selectedId.value, {
      carriageCount: Number(seatForm.carriageCount),
      seatsPerCarriage: Number(seatForm.seatsPerCarriage)
    })
    showToast('座位库存已生成')
    await loadSchedules()
    await refreshTicketData()
  } catch (e) {
    showToast(e.message, true)
  }
}

async function onSell() {
  try {
    const body = {
      ticketId: Number(sellForm.ticketId),
      passengerName: sellForm.passengerName.trim(),
      idCardNumber: sellForm.idCardNumber.trim() || undefined,
      salePrice: sellForm.salePrice.trim() ? Number(sellForm.salePrice) : undefined
    }
    await sellTicket(body)
    showToast('售票成功')
    sellForm.ticketId = ''
    sellForm.passengerName = ''
    sellForm.idCardNumber = ''
    sellForm.salePrice = ''
    await loadSchedules()
    await refreshTicketData()
  } catch (e) {
    showToast(e.message, true)
  }
}

async function onRefund(saleId) {
  if (!confirm('确认办理退票？')) return
  try {
    await refundSale(saleId, {})
    showToast('退票成功')
    await loadSchedules()
    await refreshTicketData()
  } catch (e) {
    showToast(e.message, true)
  }
}

function pickTicket(t) {
  sellForm.ticketId = String(t.id)
}

function clearFilters() {
  filters.trainNumber = ''
  filters.originStation = ''
  filters.destinationStation = ''
  filters.departureFrom = ''
  filters.departureTo = ''
  loadSchedules()
}

onMounted(() => {
  loadSchedules()
})
</script>

<template>
  <div class="app">
    <header class="hero">
      <div class="hero-inner">
        <p class="eyebrow">Vue 3 · 课设演示</p>
        <h1>火车售票管理信息系统</h1>
        <p class="sub">
          对接 Spring Boot 后端：车次管理、座位库存、售票、退票与多条件查询。请先启动后端（默认
          <code>localhost:8080</code>），本页通过 Vite 代理访问 <code>/api</code>。
        </p>
      </div>
    </header>

    <div v-if="toast" class="toast" :class="{ err: toastError }">{{ toast }}</div>

    <main class="layout">
      <section class="card">
        <h2>查询车次</h2>
        <p class="hint">支持车次号、发站、到站模糊匹配；发车时间为本地时间区间（可选）。</p>
        <div class="grid filters">
          <label>
            <span>车次号</span>
            <input v-model="filters.trainNumber" placeholder="如 G1001" />
          </label>
          <label>
            <span>发站</span>
            <input v-model="filters.originStation" placeholder="如 北京" />
          </label>
          <label>
            <span>到站</span>
            <input v-model="filters.destinationStation" placeholder="如 上海" />
          </label>
          <label>
            <span>发车起</span>
            <input v-model="filters.departureFrom" type="datetime-local" />
          </label>
          <label>
            <span>发车止</span>
            <input v-model="filters.departureTo" type="datetime-local" />
          </label>
        </div>
        <div class="row">
          <button type="button" class="primary" :disabled="loading" @click="loadSchedules">
            {{ loading ? '查询中…' : '查询' }}
          </button>
          <button type="button" class="ghost" @click="clearFilters">清空条件</button>
        </div>
      </section>

      <section class="card">
        <div class="card-head">
          <h2>{{ isEditing ? '编辑车次' : '新增车次' }}</h2>
          <button v-if="isEditing" type="button" class="ghost sm" @click="resetForm">取消编辑</button>
        </div>
        <div class="grid form-grid">
          <label><span>车次号</span><input v-model="form.trainNumber" /></label>
          <label><span>发站</span><input v-model="form.originStation" /></label>
          <label><span>到站</span><input v-model="form.destinationStation" /></label>
          <label><span>开车时间</span><input v-model="form.departureTime" type="datetime-local" /></label>
          <label><span>到达时间</span><input v-model="form.arrivalTime" type="datetime-local" /></label>
          <label><span>基准票价</span><input v-model="form.basePrice" type="number" min="0" step="0.01" /></label>
        </div>
        <div class="row">
          <button type="button" class="primary" @click="submitSchedule">{{ isEditing ? '保存修改' : '创建车次' }}</button>
          <button v-if="!isEditing" type="button" class="ghost" @click="startCreate">清空表单</button>
        </div>
      </section>

      <section class="card">
        <h2>车次列表</h2>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>选择</th>
                <th>车次</th>
                <th>区间</th>
                <th>开车</th>
                <th>到达</th>
                <th>基准价</th>
                <th>余票</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!schedules.length">
                <td colspan="8" class="empty">暂无数据，请新增车次或调整查询条件</td>
              </tr>
              <tr v-for="row in schedules" :key="row.id" :class="{ active: row.id === selectedId }">
                <td>
                  <input type="radio" :value="row.id" v-model="selectedId" @change="selectSchedule(row.id)" />
                </td>
                <td class="mono">{{ row.trainNumber }}</td>
                <td>{{ row.originStation }} → {{ row.destinationStation }}</td>
                <td class="muted sm">{{ row.departureTime?.replace('T', ' ') }}</td>
                <td class="muted sm">{{ row.arrivalTime?.replace('T', ' ') }}</td>
                <td>¥{{ row.basePrice }}</td>
                <td><span class="pill">{{ row.availableTicketCount }}</span></td>
                <td class="actions">
                  <button type="button" class="link" @click="startEdit(row)">编辑</button>
                  <button type="button" class="link danger" @click="onDelete(row)">删除</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="card ticket-panel" :class="{ dim: !selectedId }">
        <h2>车票与售票（需先选中一行车次）</h2>
        <template v-if="selected">
          <p class="hint">
            当前：<strong>{{ selected.trainNumber }}</strong> · ID {{ selected.id }} · 余票
            {{ selected.availableTicketCount }}
          </p>

          <div class="subblock">
            <h3>生成座位库存</h3>
            <div class="row tight">
              <label class="inline">
                车厢数
                <input v-model.number="seatForm.carriageCount" type="number" min="1" max="50" class="narrow" />
              </label>
              <label class="inline">
                每车厢座位数
                <input v-model.number="seatForm.seatsPerCarriage" type="number" min="1" max="200" class="narrow" />
              </label>
              <button type="button" class="secondary" @click="onGenerateSeats">生成座位</button>
              <button type="button" class="ghost" @click="refreshTicketData">刷新余票/售票</button>
            </div>
          </div>

          <div class="subblock two-col">
            <div>
              <h3>可售座位</h3>
              <p class="hint sm">点击一行可将 <code>ticketId</code> 填入右侧售票表单。</p>
              <ul class="ticket-list">
                <li v-if="!availableTickets.length" class="empty">无可售座位（可能未生成库存或已售罄）</li>
                <li
                  v-for="t in availableTickets"
                  :key="t.id"
                  class="ticket-item"
                  @click="pickTicket(t)"
                >
                  <span>{{ t.carriageNumber }} 车 {{ t.seatNumber }} 座</span>
                  <span class="muted sm">#{{ t.id }}</span>
                </li>
              </ul>
            </div>
            <div>
              <h3>售票</h3>
              <div class="stack">
                <label><span>车票 ID（ticketId）</span><input v-model="sellForm.ticketId" placeholder="从左侧列表选择或手动输入" /></label>
                <label><span>乘客姓名</span><input v-model="sellForm.passengerName" /></label>
                <label><span>身份证号（可选）</span><input v-model="sellForm.idCardNumber" /></label>
                <label><span>售价（可选，默认基准价）</span><input v-model="sellForm.salePrice" type="number" min="0" step="0.01" /></label>
                <button type="button" class="primary" @click="onSell">确认售票</button>
              </div>
            </div>
          </div>

          <div class="subblock">
            <h3>售票记录 · 退票</h3>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>售票ID</th>
                    <th>座位</th>
                    <th>乘客</th>
                    <th>金额</th>
                    <th>售出时间</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-if="!sales.length">
                    <td colspan="6" class="empty">暂无售票记录</td>
                  </tr>
                  <tr v-for="s in sales" :key="s.id">
                    <td class="mono">{{ s.id }}</td>
                    <td>{{ s.carriageNumber }} 车 {{ s.seatNumber }} 座</td>
                    <td>{{ s.passengerName }}</td>
                    <td>¥{{ s.salePrice }}</td>
                    <td class="muted sm">{{ s.saleTime?.replace('T', ' ') }}</td>
                    <td><button type="button" class="link danger" @click="onRefund(s.id)">退票</button></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </template>
        <p v-else class="empty">请在「车次列表」中选中一个车次。</p>
      </section>
    </main>

    <footer class="foot">
      <span>前端开发服务器：<code>npm run dev</code> · 端口 5173 · API 代理至后端 8080</span>
    </footer>
  </div>
</template>

<style>
:root {
  --bg: #0f1419;
  --surface: #1a222d;
  --surface2: #232d3b;
  --border: #2f3d4d;
  --text: #e8eef4;
  --muted: #8b9cb0;
  --accent: #3d9cf0;
  --accent2: #2b7fc4;
  --danger: #f07178;
  --radius: 12px;
  --font: ui-sans-serif, system-ui, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: var(--font);
  background: var(--bg);
  color: var(--text);
  line-height: 1.5;
  min-height: 100vh;
}

code {
  font-size: 0.9em;
  background: var(--surface2);
  padding: 0.1em 0.35em;
  border-radius: 4px;
}

.app {
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 1.25rem 3rem;
}

.hero {
  padding: 2.5rem 0 1.5rem;
  border-bottom: 1px solid var(--border);
  margin-bottom: 1.75rem;
}

.hero-inner h1 {
  margin: 0.25rem 0 0.5rem;
  font-size: 1.75rem;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.eyebrow {
  margin: 0;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--accent);
  font-weight: 600;
}

.sub {
  margin: 0;
  max-width: 52rem;
  color: var(--muted);
  font-size: 0.95rem;
}

.layout {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 1.35rem 1.5rem;
}

.card.ticket-panel.dim {
  opacity: 0.88;
}

.card h2 {
  margin: 0 0 0.75rem;
  font-size: 1.1rem;
  font-weight: 600;
}

.card h3 {
  margin: 0 0 0.5rem;
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--text);
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 0.75rem;
}

.card-head h2 {
  margin: 0;
}

.hint {
  margin: 0 0 1rem;
  font-size: 0.85rem;
  color: var(--muted);
}

.hint.sm {
  margin-bottom: 0.5rem;
  font-size: 0.8rem;
}

.grid {
  display: grid;
  gap: 0.75rem 1rem;
}

.filters {
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
}

.form-grid {
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
}

label {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-size: 0.8rem;
  color: var(--muted);
}

label span {
  font-weight: 500;
}

input {
  font: inherit;
  padding: 0.5rem 0.65rem;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--surface2);
  color: var(--text);
}

input:focus {
  outline: 2px solid var(--accent);
  outline-offset: 0;
  border-color: transparent;
}

.row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
  margin-top: 1rem;
  align-items: center;
}

.row.tight {
  margin-top: 0.5rem;
}

button {
  font: inherit;
  cursor: pointer;
  border-radius: 8px;
  border: none;
  padding: 0.5rem 1rem;
  font-weight: 600;
  font-size: 0.875rem;
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

button.primary {
  background: linear-gradient(165deg, var(--accent), var(--accent2));
  color: #fff;
}

button.secondary {
  background: var(--surface2);
  color: var(--text);
  border: 1px solid var(--border);
}

button.ghost {
  background: transparent;
  color: var(--muted);
  border: 1px solid var(--border);
}

button.ghost.sm {
  padding: 0.35rem 0.75rem;
  font-size: 0.8rem;
}

button.link {
  background: none;
  border: none;
  color: var(--accent);
  padding: 0.2rem 0.4rem;
  font-weight: 500;
}

button.link.danger {
  color: var(--danger);
}

.table-wrap {
  overflow-x: auto;
  border-radius: 8px;
  border: 1px solid var(--border);
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}

th,
td {
  padding: 0.65rem 0.75rem;
  text-align: left;
  border-bottom: 1px solid var(--border);
}

th {
  background: var(--surface2);
  color: var(--muted);
  font-weight: 600;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

tr:last-child td {
  border-bottom: none;
}

tr.active td {
  background: rgba(61, 156, 240, 0.08);
}

.mono {
  font-variant-numeric: tabular-nums;
  font-family: ui-monospace, monospace;
}

.muted {
  color: var(--muted);
}

.sm {
  font-size: 0.8rem;
}

.empty {
  text-align: center;
  color: var(--muted);
  padding: 1rem !important;
}

.actions {
  white-space: nowrap;
}

.pill {
  display: inline-block;
  padding: 0.15rem 0.5rem;
  border-radius: 999px;
  background: rgba(61, 156, 240, 0.2);
  color: var(--accent);
  font-weight: 600;
  font-size: 0.8rem;
}

.subblock {
  margin-top: 1.25rem;
  padding-top: 1.25rem;
  border-top: 1px solid var(--border);
}

.subblock.two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.25rem;
}

@media (max-width: 768px) {
  .subblock.two-col {
    grid-template-columns: 1fr;
  }
}

.ticket-list {
  list-style: none;
  margin: 0;
  padding: 0;
  max-height: 220px;
  overflow: auto;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface2);
}

.ticket-item {
  display: flex;
  justify-content: space-between;
  padding: 0.45rem 0.65rem;
  border-bottom: 1px solid var(--border);
  cursor: pointer;
  font-size: 0.85rem;
}

.ticket-item:hover {
  background: rgba(61, 156, 240, 0.12);
}

.ticket-item:last-child {
  border-bottom: none;
}

.stack {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.stack .primary {
  align-self: flex-start;
  margin-top: 0.25rem;
}

label.inline {
  flex-direction: row;
  align-items: center;
  gap: 0.5rem;
}

input.narrow {
  width: 4.5rem;
}

.toast {
  position: fixed;
  bottom: 1.5rem;
  left: 50%;
  transform: translateX(-50%);
  z-index: 50;
  padding: 0.65rem 1.25rem;
  border-radius: 999px;
  background: var(--surface2);
  border: 1px solid var(--border);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.35);
  font-size: 0.9rem;
  max-width: min(90vw, 480px);
  text-align: center;
}

.toast.err {
  border-color: var(--danger);
  color: #ffc9cc;
}

.foot {
  margin-top: 2rem;
  padding-top: 1rem;
  border-top: 1px solid var(--border);
  font-size: 0.8rem;
  color: var(--muted);
  text-align: center;
}
</style>
