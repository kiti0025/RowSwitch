<template>
  <div class="login-wrapper">
    <div class="premium-card login-card">
      <div class="header-icon">🔐</div>
      <div class="header-content">
        <h1>工序行状态管理系统</h1>
      </div>
      
      <form @submit.prevent="submit" class="login-form">
        <div class="form-group">
          <div class="input-wrapper">
            <input v-model="username" placeholder="用户名" required autocomplete="username" class="custom-input" />
            <div class="input-icon">👤</div>
          </div>
        </div>
        
        <div class="form-group">
          <div class="input-wrapper">
            <input v-model="password" type="password" placeholder="密码" required autocomplete="current-password" class="custom-input" />
            <div class="input-icon">🔒</div>
          </div>
        </div>
        
        <div class="action-section">
          <button type="submit" :disabled="loading" class="primary-button">
            <span v-if="loading" class="button-loader">⏳</span>
            <span v-else class="button-icon">🚀</span>
            <span class="button-text">{{ loading ? '登录中...' : '登录系统' }}</span>
          </button>
        </div>
        
        <div v-if="error" class="message-box error-message">
          <span class="message-icon">⚠️</span>
          <span class="message-text">{{ error }}</span>
        </div>
        
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const emit = defineEmits(['login-success'])

const username = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')

async function submit() {
  error.value = ''
  loading.value = true
  try {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: username.value, password: password.value })
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      error.value = data.message || `登录失败: ${res.status}`
      loading.value = false
      return
    }
    const token = data.token
    if (!token) {
      error.value = '未收到 token' 
      loading.value = false
      return
    }
    emit('login-success', token)
  } catch (e) {
    error.value = '无法连接到后端'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-wrapper {
  display: flex;
  min-height: 100vh;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  background: linear-gradient(135deg, #0a0a1f 0%, #1a1a3f 50%, #2a2a5f 100%);
}

.login-card {
  width: 480px;
  max-width: 90vw;
  padding: 3rem;
}

.login-card .premium-card {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.header-icon {
  font-size: 12rem; /* 放大3倍（4rem × 3 = 12rem） */
  opacity: 0.95;
  filter: drop-shadow(0 6px 12px rgba(255,215,0,0.4));
  align-self: center;
  display: flex;
  align-items: center; /* 垂直居中 */
  justify-content: center; /* 水平居中 */
  height: 12rem; /* 设置高度与字体大小一致 */
}

.header-content {
  text-align: center;
}

.header-content h1 {
  color: #fff8e6;
  font-size: 2.5rem;
  font-weight: 900;
  letter-spacing: 1px;
  margin-bottom: 0.8rem;
  text-shadow: 0 3px 6px rgba(0,0,0,0.4);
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

.login-form {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.form-group {
  margin-bottom: 0;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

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
  box-shadow: 0 0 0 6px rgba(255, 215, 0, 0.2);
}

.input-icon {
  position: absolute;
  left: 1.5rem;
  font-size: 1.5rem;
  color: rgba(255, 255, 255, 0.7);
}

.action-section {
  display: flex;
  justify-content: center;
}

.primary-button {
  background: linear-gradient(135deg, #ffd700 0%, #ffb84d 100%);
  border: none;
  padding: 1.2rem 2.5rem;
  border-radius: 16px;
  color: #1b1200;
  font-size: 1.2rem;
  font-weight: 900;
  cursor: pointer;
  transition: all 0.4s ease;
  display: flex;
  align-items: center;
  gap: 0.8rem;
  box-shadow: 0 8px 25px rgba(255,184,77,0.4);
}

.primary-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 12px 35px rgba(255,184,77,0.6);
}

.primary-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.button-loader, .button-icon {
  font-size: 1.3rem;
}

.message-box {
  padding: 1rem 1.5rem;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 0.8rem;
  font-size: 1.1rem;
  font-weight: 700;
}

.error-message {
  background: rgba(255, 87, 34, 0.2);
  border: 1px solid rgba(255, 87, 34, 0.4);
  color: #ffb3a7;
}

.message-icon {
  font-size: 1.3rem;
}

.hint {
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.9rem;
  text-align: center;
  margin-top: 1rem;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .login-wrapper {
    padding: 1rem;
  }
  
  .login-card {
    padding: 2rem;
  }
  
  .header-content h1 {
    font-size: 2rem;
  }
  
}
</style>