<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-icon">
        <i class="fas fa-university"></i>
      </div>
      <h1>Smart University</h1>
      <p class="subtitle">Система управления учебным процессом</p>

      <div class="role-selector">
        <button 
          v-for="role in roles" 
          :key="role.value"
          @click="changeRole(role.value)"
          :class="['role-btn', { active: selectedRole === role.value }]"
        >
          <i :class="role.icon"></i>
          <span>{{ role.name }}</span>
        </button>
      </div>

      <div class="form-group">
        <label>{{ loginLabel }}</label>
        <input 
          v-model="loginId" 
          type="text" 
          class="form-control"
          :placeholder="loginPlaceholder"
        >
      </div>

      <div class="form-group">
        <label>Пароль:</label>
        <input 
          v-model="password" 
          type="password" 
          class="form-control"
          placeholder="********"
        >
      </div>

      <button @click="handleLogin" class="login-btn" :disabled="loading">
        <span v-if="loading">Вход...</span>
        <span v-else>{{ loginButtonText }}</span>
      </button>

      <div class="demo-info">
        <strong>Демо-доступы:</strong>
        <div><i class="fas fa-user-graduate"></i> Студент: ST20240001 / password</div>
        <div><i class="fas fa-chalkboard-teacher"></i> Преподаватель: T001 / teacher123</div>
        <div><i class="fas fa-user-cog"></i> Диспетчер: dispatcher / admin123</div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUniversityStore } from '../stores/universityStore'

export default {
  setup() {
    const router = useRouter()
    const store = useUniversityStore()
    
    const selectedRole = ref('student')
    const loginId = ref('ST20240001')
    const password = ref('password')
    const loading = ref(false)

    const roles = [
      { value: 'student', name: 'Студент', icon: 'fas fa-user-graduate' },
      { value: 'teacher', name: 'Преподаватель', icon: 'fas fa-chalkboard-teacher' },
      { value: 'dispatcher', name: 'Диспетчер', icon: 'fas fa-user-cog' }
    ]

    // Рөлге байланысты өзгеретін мәтіндер
    const loginLabel = computed(() => {
      switch(selectedRole.value) {
        case 'student': return 'Номер студбилета:'
        case 'teacher': return 'Табельный номер:'
        case 'dispatcher': return 'Логин диспетчера:'
        default: return 'Логин:'
      }
    })

    const loginPlaceholder = computed(() => {
      switch(selectedRole.value) {
        case 'student': return 'ST20240001'
        case 'teacher': return 'T001'
        case 'dispatcher': return 'dispatcher'
        default: return 'Введите логин'
      }
    })

    const loginButtonText = computed(() => {
      switch(selectedRole.value) {
        case 'student': return 'Войти как студент'
        case 'teacher': return 'Войти как преподаватель'
        case 'dispatcher': return 'Войти как диспетчер'
        default: return 'Войти'
      }
    })

    // Рөл өзгергенде логин мен парольды автоматты толтыру
    const changeRole = (role) => {
      selectedRole.value = role
      
      switch(role) {
        case 'student':
          loginId.value = 'ST20240001'
          password.value = 'password'
          break
        case 'teacher':
          loginId.value = 'T001'
          password.value = 'teacher123'
          break
        case 'dispatcher':
          loginId.value = 'dispatcher'
          password.value = 'admin123'
          break
      }
    }

    const handleLogin = async () => {
      loading.value = true
      
      const result = store.login(selectedRole.value, loginId.value, password.value)
      
      if (result.success) {
        router.push(`/${selectedRole.value}`)
      } else {
        alert('Неверный логин или пароль')
      }
      
      loading.value = false
    }

    return {
      selectedRole,
      loginId,
      password,
      loading,
      roles,
      loginLabel,
      loginPlaceholder,
      loginButtonText,
      changeRole,
      handleLogin
    }
  }
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.login-card {
  background: white;
  border-radius: 20px;
  padding: 40px;
  width: 100%;
  max-width: 450px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  text-align: center;
}

.login-icon {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 25px;
  color: white;
  font-size: 36px;
}

h1 {
  color: #2c3e50;
  margin-bottom: 10px;
  font-size: 1.8em;
}

.subtitle {
  color: #7f8c8d;
  margin-bottom: 30px;
}

.role-selector {
  display: flex;
  gap: 10px;
  margin-bottom: 30px;
}

.role-btn {
  flex: 1;
  padding: 15px 5px;
  border: 2px solid #e1e5eb;
  background: white;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  font-size: 14px;
  color: #2c3e50;
}

.role-btn i {
  font-size: 24px;
  margin-bottom: 5px;
}

.role-btn:hover {
  border-color: #667eea;
  transform: translateY(-2px);
}

.role-btn.active {
  border-color: #667eea;
  background: #667eea;
  color: white;
}

.form-group {
  margin-bottom: 20px;
  text-align: left;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  color: #2c3e50;
  font-weight: 500;
  font-size: 0.9em;
}

.form-control {
  width: 100%;
  padding: 14px 16px;
  border: 2px solid #e1e5eb;
  border-radius: 10px;
  font-size: 16px;
  transition: border 0.3s;
  background: #f8f9fa;
}

.form-control:focus {
  outline: none;
  border-color: #667eea;
  background: white;
}

.login-btn {
  width: 100%;
  padding: 16px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  margin-top: 10px;
}

.login-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(102, 126, 234, 0.3);
}

.login-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.demo-info {
  background: #f8f9fa;
  padding: 15px;
  border-radius: 10px;
  margin-top: 20px;
  font-size: 0.9em;
  text-align: left;
}

.demo-info strong {
  color: #2c3e50;
  display: block;
  margin-bottom: 10px;
}

.demo-info div {
  margin: 5px 0;
  color: #666;
  display: flex;
  align-items: center;
  gap: 8px;
}

.demo-info i {
  width: 20px;
  color: #667eea;
}
</style>