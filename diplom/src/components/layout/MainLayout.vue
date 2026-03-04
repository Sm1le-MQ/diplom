<!-- src/components/layout/MainLayout.vue -->
<template>
  <div class="dashboard">
    <!-- Header - фиксированный -->
    <header class="dashboard-header">
      <div class="header-left">
        <div class="logo">SMART UNIVERSITY</div>
        <div class="user-info">
          <div class="user-avatar" :style="{ background: userAvatarBg }">
            {{ userAvatar }}
          </div>
          <div>
            <strong>{{ userName }}</strong><br>
            <small>{{ userRole }}</small>
          </div>
        </div>
      </div>
      <div>
        <button class="btn" @click="handleLogout">
          <i class="fas fa-sign-out-alt"></i> Выйти
        </button>
      </div>
    </header>

    <!-- Sidebar -->
    <aside class="sidebar">
      <div 
        v-for="item in navItems" 
        :key="item.id"
        class="nav-item" 
        :class="{ active: currentSection === item.id }"
        @click="navigateTo(item.id)"
      >
        <i :class="item.icon"></i>
        <span class="nav-text">{{ item.name }}</span>
        <span v-if="item.badge" class="badge" :class="item.badgeClass">
          {{ item.badge }}
        </span>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="main-content">
      <slot name="content"></slot>
    </main>
  </div>
</template>

<script>
export default {
  name: 'MainLayout',

  props: {
    userName: { type: String, default: 'Пользователь' },
    userRole: { type: String, default: '' },
    userAvatar: { type: String, default: 'А' },
    userAvatarBg: { type: String, default: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
    navItems: { type: Array, required: true },
    currentSection: { type: String, required: true }
  },

  emits: ['navigate', 'logout'],

  setup(props, { emit }) {
    const navigateTo = (sectionId) => emit('navigate', sectionId)
    const handleLogout = () => emit('logout')
    return { navigateTo, handleLogout }
  }
}
</script>

<style scoped>
.dashboard {
  width: 100%;
  min-height: 100vh;
  background: #f5f7fa;
  position: relative;
}

/* Header */
.dashboard-header {
  background: white;
  padding: 0 30px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  height: 70px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 15px;
}

.logo {
  font-size: 24px;
  color: #667eea;
  font-weight: bold;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  font-size: 18px;
}

.user-info div {
  line-height: 1.4;
}

.user-info strong {
  font-size: 16px;
  color: #2c3e50;
}

.user-info small {
  font-size: 13px;
  color: #7f8c8d;
}

/* Sidebar */
.sidebar {
  width: 250px;
  background: white;
  position: fixed;
  left: 0;
  top: 70px;
  bottom: 0;
  box-shadow: 2px 0 10px rgba(0, 0, 0, 0.05);
  overflow-y: auto;
  z-index: 900;
}

.nav-item {
  padding: 15px 25px;
  display: flex;
  align-items: center;
  gap: 15px;
  cursor: pointer;
  transition: all 0.3s;
  border-left: 3px solid transparent;
  color: #2c3e50;
}

.nav-item:hover {
  background: #f8f9fa;
}

.nav-item.active {
  background: rgba(102, 126, 234, 0.1);
  border-left-color: #667eea;
  color: #667eea;
}

.nav-item i {
  width: 20px;
  text-align: center;
  font-size: 18px;
}

.nav-text {
  font-size: 15px;
  flex: 1;
}

/* Main Content */
.main-content {
  margin-left: 250px;
  padding: 90px 30px 30px 30px;
  min-height: 100vh;
  background: #f5f7fa;
}

/* Badge */
.badge {
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 0.85em;
  font-weight: 500;
  white-space: nowrap;
}

.badge-danger {
  background: rgba(220, 53, 69, 0.1);
  color: #dc3545;
}

.badge-success {
  background: rgba(40, 167, 69, 0.1);
  color: #28a745;
}

/* Button */
.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  white-space: nowrap;
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
}

/* Responsive */
@media (max-width: 768px) {
  .sidebar {
    width: 70px;
  }
  
  .nav-text {
    display: none;
  }
  
  .nav-item {
    padding: 15px;
    justify-content: center;
  }
  
  .nav-item i {
    width: auto;
    margin: 0;
  }
  
  .main-content {
    margin-left: 70px;
  }
  
  .user-info small {
    display: none;
  }
  
  .logo {
    font-size: 18px;
  }
}

@media (max-width: 480px) {
  .user-info div {
    display: none;
  }
  
  .dashboard-header {
    padding: 0 15px;
  }
  
  .btn {
    padding: 8px 12px;
    font-size: 13px;
  }
}
</style>