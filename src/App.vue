<script setup>
import { ref } from 'vue'
import Login from './Login.vue'

// 组织列表：每项有 id(字符串) 和 name(中文显示)
const orgList = [
  { id: '101', name: '供应商门户组织' },
  { id: '102', name: '客户门户组织' },
  { id: '1001308033228241', name: '深圳市贤俊龙彩印有限公司' },
  { id: '1001706097653667', name: '青岛市贤俊龙彩印有限公司' },
  { id: '1001804169484507', name: '贵州贤俊龙彩印有限公司' },
  { id: '1001806081904029', name: '广州市贤俊龙彩印有限公司' },
  { id: '1001906240110069', name: '湖北浩和智能包装科技有限公司' },
  { id: '1001907080965414', name: '西安万里鹏城彩印有限公司' },
  { id: '1001907080991499', name: '西安浩秦智能包装科技有限公司' },
  { id: '1001907080993059', name: '深圳市优码锐诚数码科技有限公司' },
  { id: '1001907081000265', name: '贤俊龙(深圳)包装科技有限公司' },
  { id: '1001907081555492', name: '深圳市永轩信息科技有限公司' },
  { id: '1001909260112152', name: '深圳市鸿海鑫印刷制品有限公司' },
  { id: '1001911210613227', name: '合并账簿' },
  { id: '1002012290628335', name: '东莞市贤俊龙包装科技有限公司' },
  { id: '1002104200121685', name: '永太和印刷有限公司' }
]

// 行状态映射（0-5 共 6 种）
const statusOptions = [
  { value: '0', label: '开立（创建）' },
  { value: '1', label: '审核中' },
  { value: '2', label: '已审核' },
  { value: '3', label: '关闭' },
  { value: '4', label: '开工' },
  { value: '5', label: '自然关闭' },
  { value: '6', label: '部分完工' }
]

// 认证状态
const isAuthenticated = ref(!!localStorage.getItem('auth_token'))
function onLogin(token) {
  localStorage.setItem('auth_token', token)
  isAuthenticated.value = true
}

// 表单绑定
const selectedOrgId = ref(orgList[0].id)
const docNo = ref('') // 工单号
const docLineNo = ref('') // 工序行号
const selectedStatus = ref(statusOptions[0].value)

// 日志：存在 localStorage 中，键名
const LOG_KEY = 'mo_process_line_modify_logs'
const logs = ref([])
const showLogsModal = ref(false) // 控制日志弹窗显示

function loadLogs() {
  try {
    const raw = localStorage.getItem(LOG_KEY)
    logs.value = raw ? JSON.parse(raw) : []
  } catch (e) {
    logs.value = []
  }
}

function saveLogs() {
  localStorage.setItem(LOG_KEY, JSON.stringify(logs.value))
}

function showLogs() {
  loadLogs()
  showLogsModal.value = true
}

function closeLogsModal() {
  showLogsModal.value = false
}

loadLogs()

// 记录并提交修改（前端示例）。真实环境请参考下方说明，用后端安全执行 SQL。
const isSubmitting = ref(false)
const message = ref('')

async function applyChange() {
  if (!docNo.value || !docLineNo.value) {
    message.value = '请填写工单号和工序行号。'
    return
  }
  isSubmitting.value = true
  message.value = ''

  const org = orgList.find(o => o.id === selectedOrgId.value)
  // 构造发送给后端的真实 payload（包含 ID/编码）
  const payload = {
    OrgID: selectedOrgId.value,
    DocNo: docNo.value,
    DocLineNo: docLineNo.value,
    NewStatus: selectedStatus.value
  }

  // 为日志准备仅显示中文标签的记录（不包含任何 ID 或编码）
  const statusLabel = (statusOptions.find(s => s.value === selectedStatus.value) || {}).label || ''
  const displayLog = {
    time: new Date().toISOString(),
    OrgName: org ? org.name : '',
    DocNo: docNo.value,
    DocLineNo: docLineNo.value,
    NewStatusLabel: statusLabel
  }

  // 记录日志（仅保存可读中文标签，不保存 ID/编码）
  logs.value.unshift(displayLog)
  // 限制日志数量（例如 200 条）
  if (logs.value.length > 200) logs.value.length = 200
  saveLogs()

  // 示范性地调用后端 API（需开发真实后端来执行 SQL Server 修改）
  try {
    const headers = { 'Content-Type': 'application/json' }
    const token = localStorage.getItem('auth_token')
    if (token) headers['Authorization'] = `Bearer ${token}`

    const res = await fetch('/api/updateStatus', {
      method: 'POST',
      headers,
      body: JSON.stringify(payload)
    })

    if (!res.ok) {
      const data = await res.json().catch(() => null)
      message.value = (data && data.message) ? data.message : `后端返回错误: ${res.status}`
    } else {
      const data = await res.json().catch(() => null)
      message.value = (data && data.message) ? data.message : '已提交修改。'
    }
  } catch (err) {
    message.value = '后端不可达，修改已记录到本地日志。'
  }

  isSubmitting.value = false
}
</script>

<template>
  <div class="app-container">
    <Login v-if="!isAuthenticated" @login-success="onLogin" />
    <div v-else>
      <div class="premium-card">
      <div class="header-section">
        <div class="header-icon">⚙️</div>
        <div class="header-content">
          <h1>工序行状态管理系统</h1>
          <div class="system-tags">
            <span class="premium-tag">企业级</span>
            <span class="version-tag">v2.0</span>
          </div>
        </div>
      </div>

      <div class="form-section">
<div class="form-group">
          <div class="select-wrapper">
            <select v-model="selectedOrgId" class="custom-select">
              <option v-for="org in orgList" :key="org.id" :value="org.id">{{ org.name }}</option>
            </select>
            <div class="select-arrow">▼</div>
          </div>
        </div>

        <div class="form-grid">
          <div class="form-group">
            <div class="input-wrapper">
              <input v-model="docNo" placeholder="工单号" class="custom-input" />
              <div class="input-icon">📋</div>
            </div>
          </div>

          <div class="form-group">
            <div class="input-wrapper">
              <input v-model="docLineNo" placeholder="工序行号" class="custom-input" />
              <div class="input-icon">🔢</div>
            </div>
          </div>

          <div class="form-group">
            <div class="select-wrapper">
              <select v-model="selectedStatus" class="custom-select">
                <option v-for="s in statusOptions" :key="s.value" :value="s.value">{{ s.label }}</option>
              </select>
              <div class="select-arrow">▼</div>
            </div>
          </div>
        </div>

        <div class="action-section">
          <button @click="applyChange" :disabled="isSubmitting" class="primary-button">
            <span v-if="isSubmitting" class="button-loader">⏳</span>
            <span v-else class="button-icon">🚀</span>
            <span class="button-text">{{ isSubmitting ? '提交中...' : '执行修改' }}</span>
          </button>
          
          <div class="secondary-actions">
            <button @click="showLogs" class="secondary-button">
              <span class="button-icon">📜</span>
              <span class="button-text">查看日志</span>
            </button>
          </div>
        </div>

        <div v-if="message" class="message-box" :class="{ 'error-message': message.includes('错误') }">
          <span class="message-icon">{{ message.includes('错误') ? '⚠️' : 'ℹ️' }}</span>
          <span class="message-text">{{ message }}</span>
        </div>
      </div>
    </div>

    <!-- 日志弹窗 -->
    <div v-if="showLogsModal" class="modal-overlay" @click="closeLogsModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>操作日志</h2>
          <span class="log-count">{{ logs.length }} 条记录</span>
          <button @click="closeLogsModal" class="close-button">✕</button>
        </div>
        
        <div class="logs-container">
          <div v-if="logs.length === 0" class="empty-state">
            <div class="empty-icon">📜</div>
            <div class="empty-text">暂无操作记录</div>
            <div class="empty-subtext">执行修改操作后，日志将显示在这里</div>
          </div>

          <div v-for="(l, idx) in logs" :key="idx" class="log-card">
            <div class="log-header">
              <div class="log-time">{{ new Date(l.time).toLocaleString('zh-CN', { 
                year: 'numeric', month: '2-digit', day: '2-digit',
                hour: '2-digit', minute: '2-digit', second: '2-digit'
              }) }}</div>
              <div class="log-index">#{{ idx + 1 }}</div>
            </div>
            <div class="log-content">
              <div class="log-row">
                <span class="log-label">组织:</span>
                <span class="log-value">{{ l.OrgName }}</span>
              </div>
              <div class="log-row">
                <span class="log-label">工单:</span>
                <span class="log-value">{{ l.DocNo }}</span>
              </div>
              <div class="log-row">
                <span class="log-label">行号:</span>
                <span class="log-value">{{ l.DocLineNo }}</span>
              </div>
              <div class="log-row">
                <span class="log-label">新状态:</span>
                <span class="log-value status-badge">
                  {{ l.NewStatusLabel }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  </div>
</template>

<style scoped>
/* 全局样式重置 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

/* 应用容器 */
.app-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #0a0a1f 0%, #1a1a3f 50%, #0f0f23 100%);
  padding: 2rem;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  display: flex;
  justify-content: center;
  align-items: flex-start;
}

/* 高端卡片 */
.premium-card {
  background: linear-gradient(180deg, rgba(255,255,255,0.02), rgba(0,0,0,0.1));
  backdrop-filter: blur(30px);
  -webkit-backdrop-filter: blur(30px);
  border-radius: 28px;
  border: 1px solid rgba(255, 215, 0, 0.15);
  box-shadow: 
    0 30px 80px rgba(0,0,0,0.8), 
    inset 0 1px 0 rgba(255,255,255,0.02),
    0 0 0 1px rgba(255,255,255,0.01);
  width: 100%;
  max-width: 1400px;
  overflow: hidden;
  transition: transform 0.4s ease, box-shadow 0.4s ease;
}

.premium-card:hover {
  transform: translateY(-10px);
  box-shadow: 
    0 45px 120px rgba(0,0,0,0.9), 
    inset 0 1px 0 rgba(255,255,255,0.02),
    0 0 0 1px rgba(255,255,255,0.01);
}

/* 头部区域 */
.header-section {
  background: linear-gradient(135deg, rgba(255, 215, 0, 0.2) 0%, rgba(255, 140, 0, 0.2) 100%);
  padding: 3rem 4rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
  display: flex;
  align-items: center;
  gap: 2.5rem;
}

.header-icon {
  font-size: 4rem;
  opacity: 0.95;
  filter: drop-shadow(0 6px 12px rgba(255,215,0,0.4));
}

.header-content {
  flex: 1;
}

.header-section h1 {
  color: #fff8e6;
  font-size: 3.5rem;
  font-weight: 900;
  letter-spacing: 1px;
  margin-bottom: 0.8rem;
  text-shadow: 0 3px 6px rgba(0,0,0,0.4);
}

.system-tags {
  display: flex;
  gap: 1.2rem;
}

.premium-tag {
  background: linear-gradient(135deg, #ffd700 0%, #ffb84d 100%);
  color: #1b1200;
  padding: 0.5rem 1.5rem;
  border-radius: 25px;
  font-size: 1rem;
  font-weight: 900;
  box-shadow: 0 6px 15px rgba(255,184,77,0.4);
}

.version-tag {
  background: rgba(255, 255, 255, 0.15);
  color: rgba(255, 255, 255, 0.9);
  padding: 0.5rem 1.2rem;
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 700;
  border: 1px solid rgba(255,255,255,0.25);
}

/* 表单区域 */
.form-section {
  padding: 4rem;
}

/* 表单组 */
.form-group {
  margin-bottom: 3rem;
}

/* 输入包装器 */
.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

/* 自定义输入框 */
.custom-input {
  width: 100%;
  padding: 1.4rem 2rem 1.4rem 5rem;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 16px;
  color: #ffffff;
  font-size: 1.2rem;
  transition: all 0.4s ease;
  backdrop-filter: blur(15px);
  box-shadow: inset 0 3px 6px rgba(0,0,0,0.2);
}

.custom-input:focus {
  outline: none;
  border-color: #ffd700;
  box-shadow: 
    0 0 0 6px rgba(255, 215, 0, 0.2),
    inset 0 3px 6px rgba(0,0,0,0.2);
  background: rgba(255, 255, 255, 0.06);
}

.custom-input::placeholder {
  color: rgba(255, 255, 255, 0.5);
  font-weight: 500;
}

/* 输入图标 */
.input-icon {
  position: absolute;
  left: 2rem;
  font-size: 1.5rem;
  color: rgba(255, 255, 255, 0.8);
  pointer-events: none;
}

/* 选择包装器 */
.select-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

/* 自定义选择框（高端风格） */
.custom-select {
  width: 100%;
  padding: 1.4rem 2rem 1.4rem 5rem;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 16px;
  color: #ffffff;
  font-size: 1.2rem;
  transition: all 0.4s ease;
  backdrop-filter: blur(15px);
  box-shadow: inset 0 3px 6px rgba(0,0,0,0.2);
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
}

/* 修复选择框选项样式 */
.custom-select option {
  background: #1a1a3f;
  color: #ffffff;
  padding: 1rem;
  font-size: 1.1rem;
}

.custom-select:focus {
  outline: none;
  border-color: #ffd700;
  box-shadow: 
    0 0 0 6px rgba(255, 215, 0, 0.2),
    inset 0 3px 6px rgba(0,0,0,0.2);
  background: rgba(255, 255, 255, 0.06);
}

/* 添加全局样式来修复选择框下拉列表 */
:global(select.custom-select) {
  background: rgba(255, 255, 255, 0.03);
}

:global(select.custom-select option) {
  background: #1a1a3f;
  color: #ffffff;
  padding: 1rem;
}

/* 为选择框添加额外的样式修复 */
.select-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.select-wrapper::after {
  content: '';
  position: absolute;
  right: 2rem;
  width: 0;
  height: 0;
  border-left: 6px solid transparent;
  border-right: 6px solid transparent;
  border-top: 8px solid rgba(255, 255, 255, 0.8);
  pointer-events: none;
}

.select-arrow {
  position: absolute;
  right: 2rem;
  font-size: 1.2rem;
  color: rgba(255, 255, 255, 0.8);
  pointer-events: none;
  display: none; /* 隐藏原有的箭头，使用CSS绘制的箭头 */
}

/* 表单网格 */
.form-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 3rem;
}

/* 操作区域 */
.action-section {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  margin-top: 3rem;
}

.primary-button {
  background: linear-gradient(135deg, #ffd700 0%, #ffb84d 100%);
  color: #1b1200;
  border: none;
  padding: 1.4rem 3rem;
  border-radius: 16px;
  font-size: 1.3rem;
  font-weight: 900;
  display: flex;
  align-items: center;
  gap: 1rem;
  cursor: pointer;
  transition: all 0.4s ease;
  box-shadow: 0 8px 25px rgba(255,184,77,0.4);
}

.primary-button:hover:not(:disabled) {
  transform: translateY(-3px);
  box-shadow: 0 12px 35px rgba(255,184,77,0.6);
}

.primary-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
}

.secondary-actions {
  display: flex;
  gap: 1rem;
}

.secondary-button {
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 1.2rem 2.5rem;
  border-radius: 14px;
  font-size: 1.1rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 0.8rem;
  cursor: pointer;
  transition: all 0.4s ease;
  backdrop-filter: blur(15px);
}

.secondary-button:hover {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 215, 0, 0.3);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0,0,0,0.3);
}

.button-icon {
  font-size: 1.4rem;
}

.button-text {
  font-weight: 800;
}

.button-loader {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 消息框 */
.message-box {
  margin-top: 2.5rem;
  padding: 1.4rem 2.2rem;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 14px;
  display: flex;
  align-items: center;
  gap: 1.2rem;
  color: #ffffff;
  font-size: 1.1rem;
  backdrop-filter: blur(15px);
  box-shadow: 0 6px 20px rgba(0,0,0,0.4);
}

.error-message {
  background: rgba(255, 87, 34, 0.2);
  border-color: rgba(255, 87, 34, 0.5);
  color: #ffccbc;
}

.message-icon {
  font-size: 1.4rem;
  flex-shrink: 0;
}

/* 弹窗样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.8);
  backdrop-filter: blur(10px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  animation: fadeIn 0.3s ease;
}

.modal-content {
  background: linear-gradient(180deg, rgba(255,255,255,0.02), rgba(0,0,0,0.1));
  backdrop-filter: blur(30px);
  -webkit-backdrop-filter: blur(30px);
  border-radius: 28px;
  border: 1px solid rgba(255, 215, 0, 0.15);
  box-shadow: 
    0 40px 100px rgba(0,0,0,0.9), 
    inset 0 1px 0 rgba(255,255,255,0.02);
  width: 90%;
  max-width: 1200px;
  max-height: 80vh;
  overflow: hidden;
  animation: slideUp 0.3s ease;
}

.modal-header {
  background: linear-gradient(135deg, rgba(255, 215, 0, 0.2) 0%, rgba(255, 140, 0, 0.2) 100%);
  padding: 2.5rem 3rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h2 {
  color: #fff8e6;
  font-size: 2.5rem;
  font-weight: 900;
  letter-spacing: 0.6px;
  margin: 0;
}

.close-button {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(255, 255, 255, 0.2);
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  font-size: 1.5rem;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-button:hover {
  background: rgba(255, 87, 34, 0.3);
  border-color: rgba(255, 87, 34, 0.5);
  transform: rotate(90deg);
}

/* 日志容器 */
.logs-container {
  padding: 2.5rem;
  max-height: 60vh;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

/* 日志卡片 */
.log-card {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 16px;
  padding: 1.8rem;
  transition: all 0.4s ease;
  box-shadow: 0 6px 20px rgba(0,0,0,0.3);
}

.log-card:hover {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 215, 0, 0.3);
  transform: translateX(10px);
  box-shadow: 0 10px 30px rgba(0,0,0,0.4);
}

/* 日志头部 */
.log-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.2rem;
  padding-bottom: 1.2rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.log-time {
  color: rgba(255, 255, 255, 0.9);
  font-size: 1rem;
  font-family: 'Courier New', monospace;
}

.log-index {
  background: rgba(255, 215, 0, 0.3);
  color: #ffd700;
  padding: 0.4rem 1rem;
  border-radius: 14px;
  font-size: 0.9rem;
  font-weight: 800;
}

/* 日志内容 */
.log-content {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}

.log-row {
  display: flex;
  align-items: center;
  gap: 1.2rem;
  font-size: 1.1rem;
}

.log-label {
  color: rgba(255, 255, 255, 0.8);
  font-weight: 800;
  min-width: 100px;
}

.log-value {
  color: #ffffff;
  font-weight: 700;
}

/* 状态徽章 */
.status-badge {
  background: linear-gradient(135deg, #4caf50 0%, #45a049 100%);
  color: #ffffff;
  padding: 0.5rem 1.2rem;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 800;
  font-family: 'Courier New', monospace;
  box-shadow: 0 3px 10px rgba(76,175,80,0.4);
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 6rem 2rem;
  color: rgba(255, 255, 255, 0.7);
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 2rem;
  opacity: 0.7;
}

.empty-text {
  font-size: 1.6rem;
  font-weight: 800;
  margin-bottom: 1rem;
}

.empty-subtext {
  font-size: 1.1rem;
  opacity: 0.9;
}

/* 滚动条样式 */
.logs-container::-webkit-scrollbar {
  width: 10px;
}

.logs-container::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 5px;
}

.logs-container::-webkit-scrollbar-thumb {
  background: rgba(255, 215, 0, 0.7);
  border-radius: 5px;
}

.logs-container::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 215, 0, 0.9);
}

/* 动画 */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from { 
    opacity: 0;
    transform: translateY(50px) scale(0.9);
  }
  to { 
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .app-container {
    padding: 1rem;
  }
  
  .header-section {
    flex-direction: column;
    align-items: flex-start;
    gap: 2rem;
  }
  
  .header-section h1 {
    font-size: 2.5rem;
  }
  
  .form-section {
    padding: 2.5rem;
  }
  
  .form-grid {
    grid-template-columns: 1fr;
  }
  
  .action-section {
    flex-direction: column;
    align-items: stretch;
  }
  
  .primary-button {
    justify-content: center;
  }
  
  .secondary-actions {
    justify-content: center;
  }
  
  .modal-content {
    width: 95%;
    max-height: 90vh;
  }
  
  .modal-header {
    padding: 2rem;
  }
  
  .modal-header h2 {
    font-size: 2rem;
  }
}
</style>