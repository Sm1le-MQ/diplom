<!-- src/App.vue -->
<template>
  <div id="app">
    <router-view />
    <Notification 
      v-if="notification.show" 
      :message="notification.message" 
      :type="notification.type"
      @close="closeNotification"
    />
  </div>
</template>

<script>
import { ref, provide } from 'vue'
import { useRouter } from 'vue-router'
import { useUniversityStore } from './stores/universityStore'
import Notification from './components/Notification.vue'

export default {
  name: 'App',
  
  components: {
    Notification
  },

  setup() {
    const store = useUniversityStore()
    const router = useRouter()
    
    const notification = ref({
      show: false,
      message: '',
      type: 'info'
    })

    const showNotification = (message, type = 'info') => {
      notification.value = {
        show: true,
        message,
        type
      }
      
      setTimeout(() => {
        notification.value.show = false
      }, 4000)
    }

    const closeNotification = () => {
      notification.value.show = false
    }

    provide('notify', showNotification)

    // Проверка авторизации при загрузке
    if (store.isAuthenticated) {
      router.push(`/${store.currentUserType}`)
    }

    return {
      notification,
      closeNotification
    }
  }
}
</script>

<style>
#app {
  width: 100%;
  min-height: 100vh;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
}
</style>