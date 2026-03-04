<template>
  <transition name="slide">
    <div v-if="show" class="notification" :class="type">
      <i :class="icon"></i>
      <span>{{ message }}</span>
      <button @click="close" class="close-btn">
        <i class="fas fa-times"></i>
      </button>
    </div>
  </transition>
</template>

<script>
import { ref, watch } from 'vue'

export default {
  name: 'Notification',
  
  props: {
    message: {
      type: String,
      required: true
    },
    type: {
      type: String,
      default: 'info',
      validator: (value) => ['success', 'error', 'info', 'warning'].includes(value)
    },
    duration: {
      type: Number,
      default: 4000
    }
  },

  emits: ['close'],

  setup(props, { emit }) {
    const show = ref(true)
    let timer = null

    const icon = {
      success: 'fas fa-check-circle',
      error: 'fas fa-exclamation-circle',
      info: 'fas fa-info-circle',
      warning: 'fas fa-exclamation-triangle'
    }[props.type]

    const close = () => {
      show.value = false
      emit('close')
    }

    // Автоматическое закрытие
    if (props.duration > 0) {
      timer = setTimeout(close, props.duration)
    }

    // Очистка таймера
    watch(show, (newVal) => {
      if (!newVal && timer) {
        clearTimeout(timer)
      }
    })

    return {
      show,
      icon,
      close
    }
  }
}
</script>

<style scoped>
.notification {
  position: fixed;
  top: 20px;
  right: 20px;
  padding: 15px 25px;
  border-radius: 12px;
  color: white;
  z-index: 1000;
  min-width: 300px;
  max-width: 400px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  display: flex;
  align-items: center;
  gap: 15px;
}

.notification i {
  font-size: 24px;
}

.notification span {
  flex: 1;
}

.close-btn {
  background: transparent;
  border: none;
  color: white;
  cursor: pointer;
  font-size: 18px;
  opacity: 0.7;
  transition: opacity 0.3s;
}

.close-btn:hover {
  opacity: 1;
}

.notification.success {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.notification.error {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.notification.info {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.notification.warning {
  background: linear-gradient(135deg, #feca57 0%, #ff9f43 100%);
}

/* Анимации */
.slide-enter-active,
.slide-leave-active {
  transition: transform 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
  transform: translateX(400px);
}
</style>