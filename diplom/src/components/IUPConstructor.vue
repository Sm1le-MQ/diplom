<!-- src/components/IUPConstructor.vue -->
<template>
  <div class="iup-constructor">
    <!-- Шапка с прогрессом -->
    <div class="iup-header">
      <div class="iup-title">
        <i class="fas fa-clipboard-list"></i>
        <h2>Индивидуальный учебный план</h2>
      </div>
      
      <div class="iup-progress-card">
        <div class="progress-info">
          <span class="progress-label">Прогресс составления</span>
          <span class="progress-value">{{ selectedCredits }} / {{ currentSemesterMax }} кредитов</span>
        </div>
        <div class="progress-bar-container">
          <div class="progress-bar" :style="{ width: progressPercentage + '%' }"></div>
        </div>
        <div class="progress-status" :class="progressStatus.class">
          <i :class="progressStatus.icon"></i>
          {{ progressStatus.text }}
        </div>
      </div>
    </div>

    <!-- Информация о студенте и дедлайне -->
    <div class="info-bar">
      <div class="info-item">
        <i class="fas fa-user-graduate"></i>
        <span><strong>Студент:</strong> {{ studentName }}</span>
      </div>
      <div class="info-item">
        <i class="fas fa-users"></i>
        <span><strong>Группа:</strong> {{ studentGroup }}</span>
      </div>
      <div class="info-item">
        <i class="fas fa-calendar-alt"></i>
        <span><strong>Семестр:</strong> 1 семестр</span>
      </div>
      <div class="info-item deadline" v-if="deadline">
        <i class="fas fa-hourglass-half"></i>
        <span><strong>До окончания:</strong> {{ formatDeadline }}</span>
      </div>
    </div>

    <!-- Основной контент -->
    <div class="iup-content">
      <!-- Левая колонка - доступные курсы -->
      <div class="available-courses">
        <div class="section-header">
          <h3><i class="fas fa-book-open"></i> Доступные курсы на 1 семестр</h3>
          <div class="filters">
            <select class="filter-select" v-model="typeFilter">
              <option value="all">Все типы</option>
              <option value="Обязательный">Обязательные</option>
              <option value="По выбору">По выбору</option>
            </select>
            <select class="filter-select" v-model="teacherFilter">
              <option value="all">Все преподаватели</option>
              <option v-for="teacher in uniqueTeachers" :key="teacher" :value="teacher">
                {{ teacher }}
              </option>
            </select>
            <select class="filter-select" v-model="dayFilter">
              <option value="all">Все дни</option>
              <option value="Понедельник">Понедельник</option>
              <option value="Вторник">Вторник</option>
              <option value="Среда">Среда</option>
              <option value="Четверг">Четверг</option>
              <option value="Пятница">Пятница</option>
              <option value="Суббота">Суббота</option>
            </select>
          </div>
        </div>

        <div class="courses-grid">
          <div 
            v-for="course in filteredAvailableCourses" 
            :key="course.id"
            class="course-card"
            :class="{
              'selected': isCourseSelected(course),
              'conflict': hasConflict(course),
              'disabled': !canSelectCourse(course) && !isCourseSelected(course)
            }"
            @click="toggleCourse(course)"
          >
            <div class="course-header">
              <h4>{{ course.name }}</h4>
              <span class="course-type" :class="course.typeClass">{{ course.type }}</span>
            </div>
            
            <div class="course-teacher">
              <i class="fas fa-chalkboard-teacher"></i>
              {{ course.teacher }}
            </div>
            
            <div class="course-schedule">
              <div class="schedule-item">
                <i class="fas fa-calendar-day"></i>
                {{ course.day }}, {{ course.time }}
              </div>
              <div class="schedule-item">
                <i class="fas fa-door-open"></i>
                {{ course.room }}
              </div>
            </div>
            
            <div class="course-footer">
              <div class="course-credits">
                <i class="fas fa-star"></i>
                {{ course.credits }} кредитов
              </div>
              <div class="course-badge" :class="getDifficultyClass(course.difficulty)">
                {{ course.difficulty }}
              </div>
            </div>

            <div v-if="isCourseSelected(course)" class="selected-overlay">
              <i class="fas fa-check-circle"></i>
            </div>
          </div>

          <div v-if="filteredAvailableCourses.length === 0" class="no-courses">
            <i class="fas fa-search"></i>
            <p>Нет доступных курсов по выбранным фильтрам</p>
          </div>
        </div>
      </div>

      <!-- Правая колонка - выбранные курсы -->
      <div class="selected-courses">
        <div class="section-header">
          <h3><i class="fas fa-check-circle"></i> Выбранные курсы ({{ semesterSelectedCourses.length }})</h3>
          <button class="clear-btn" @click="clearSemester" v-if="semesterSelectedCourses.length > 0">
            <i class="fas fa-trash-alt"></i> Очистить
          </button>
        </div>

        <div class="selected-list">
          <div v-for="course in semesterSelectedCourses" :key="course.id" class="selected-item">
            <div class="item-info">
              <div class="item-name">{{ course.name }}</div>
              <div class="item-details">
                <span><i class="fas fa-user"></i> {{ course.teacher }}</span>
                <span><i class="fas fa-clock"></i> {{ course.day }}, {{ course.time }}</span>
                <span><i class="fas fa-door-open"></i> {{ course.room }}</span>
              </div>
            </div>
            <div class="item-credits">{{ course.credits }} кр.</div>
            <button class="remove-btn" @click="removeCourse(course)">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <div v-if="semesterSelectedCourses.length === 0" class="empty-selected">
            <i class="fas fa-shopping-cart"></i>
            <p>Выберите курсы из левой колонки</p>
          </div>
        </div>

        <!-- Сводка по семестру -->
        <div class="semester-summary">
          <div class="summary-row">
            <span>Всего кредитов:</span>
            <span class="summary-value" :class="{ 'warning': currentSemesterCredits < currentSemesterMin || currentSemesterCredits > currentSemesterMax }">
              {{ currentSemesterCredits }} / {{ currentSemesterMax }}
            </span>
          </div>
          <div class="summary-row">
            <span>Обязательные курсы:</span>
            <span class="summary-value">{{ requiredCount }} / {{ requiredTotal }}</span>
          </div>
          <div class="summary-row">
            <span>Курсы по выбору:</span>
            <span class="summary-value">{{ electiveCount }}</span>
          </div>
          <div class="summary-row warning" v-if="currentSemesterCredits < currentSemesterMin">
            <i class="fas fa-exclamation-triangle"></i>
            Минимум {{ currentSemesterMin }} кредитов
          </div>
          <div class="summary-row warning" v-if="currentSemesterCredits > currentSemesterMax">
            <i class="fas fa-exclamation-triangle"></i>
            Превышен максимум {{ currentSemesterMax }} кредитов
          </div>
          <div class="summary-row success" v-if="currentSemesterCredits >= currentSemesterMin && currentSemesterCredits <= currentSemesterMax">
            <i class="fas fa-check-circle"></i>
            Можно подтвердить
          </div>
        </div>

        <!-- Предпросмотр расписания -->
        <div class="weekly-preview">
          <h4><i class="fas fa-calendar-week"></i> Предпросмотр расписания</h4>
          <div class="preview-grid">
            <div v-for="day in weekDays" :key="day" class="preview-day">
              <div class="day-name">{{ day }}</div>
              <div class="day-lessons">
                <div 
                  v-for="course in getCoursesForDay(day)" 
                  :key="course.id"
                  class="preview-lesson"
                  :class="course.typeClass"
                >
                  <span class="lesson-time">{{ course.time }}</span>
                  <span class="lesson-name">{{ course.name }}</span>
                </div>
                <div v-if="getCoursesForDay(day).length === 0" class="no-lesson">
                  —
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Кнопки действий -->
        <div class="action-buttons">
          <button class="btn btn-secondary" @click="saveDraft">
            <i class="fas fa-save"></i> Сохранить черновик
          </button>
          <button 
            class="btn btn-primary" 
            @click="submitIUP"
            :disabled="!canSubmit"
          >
            <i class="fas fa-check-circle"></i> Подтвердить ИУП
          </button>
        </div>
      </div>
    </div>

    <!-- Модальное окно подтверждения -->
    <div v-if="showConfirmModal" class="modal-overlay" @click.self="showConfirmModal = false">
      <div class="modal-content">
        <div class="modal-header">
          <h3><i class="fas fa-check-circle"></i> Подтверждение ИУП</h3>
          <button class="close-btn" @click="showConfirmModal = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <div class="modal-body">
          <p>Вы уверены, что хотите подтвердить индивидуальный учебный план?</p>
          
          <div class="summary-box">
            <div class="summary-line">
              <span>Всего курсов:</span>
              <strong>{{ semesterSelectedCourses.length }}</strong>
            </div>
            <div class="summary-line">
              <span>Всего кредитов:</span>
              <strong>{{ currentSemesterCredits }}</strong>
            </div>
          </div>

          <p class="warning-text">
            <i class="fas fa-info-circle"></i>
            После подтверждения изменить ИУП будет нельзя без обращения к диспетчеру
          </p>
        </div>

        <div class="modal-footer">
          <button class="btn btn-secondary" @click="showConfirmModal = false">
            Отмена
          </button>
          <button class="btn btn-primary" @click="confirmSubmit">
            Да, подтвердить
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'

export default {
  name: 'IUPConstructor',

  props: {
    studentId: {
      type: String,
      required: true
    },
    studentName: {
      type: String,
      required: true
    },
    studentGroup: {
      type: String,
      required: true
    },
    deadline: {
      type: Date,
      default: null
    },
    existingIUP: {
      type: Object,
      default: () => ({})
    },
    isSubmitted: {
      type: Boolean,
      default: false
    }
  },

  emits: ['save', 'submit', 'update'],

  setup(props, { emit }) {
    const currentSemesterId = ref(1)
    const typeFilter = ref('all')
    const teacherFilter = ref('all')
    const dayFilter = ref('all')
    const showConfirmModal = ref(false)
    
    // Выбранные курсы по семестрам
    const selectedBySemester = ref({})

    // Семестры
    const semesters = [
      { id: 1, name: '1 семестр', maxCredits: 30, minCredits: 20 },
      { id: 2, name: '2 семестр', maxCredits: 30, minCredits: 20 },
      { id: 3, name: '3 семестр', maxCredits: 30, minCredits: 20 },
      { id: 4, name: '4 семестр', maxCredits: 30, minCredits: 20 },
      { id: 5, name: '5 семестр', maxCredits: 30, minCredits: 20 },
      { id: 6, name: '6 семестр', maxCredits: 30, minCredits: 20 },
      { id: 7, name: '7 семестр', maxCredits: 30, minCredits: 20 },
      { id: 8, name: '8 семестр', maxCredits: 30, minCredits: 20 }
    ]

    const weekDays = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота']

    // Доступные курсы для 1 семестра
    const availableCourses = ref([
      // Обязательные курсы 1 семестр
      {
        id: 1,
        name: 'Высшая математика',
        teacher: 'Иванова М.И.',
        room: 'А210',
        type: 'Обязательный',
        typeClass: 'badge-required',
        credits: 5,
        day: 'Понедельник',
        time: '08:00-09:50',
        semester: 1,
        difficulty: 'Сложный'
      },
      {
        id: 2,
        name: 'Программирование на Python',
        teacher: 'Бекетова Г.Ж.',
        room: 'Б301',
        type: 'Обязательный',
        typeClass: 'badge-required',
        credits: 5,
        day: 'Понедельник',
        time: '10:00-11:50',
        semester: 1,
        difficulty: 'Средний'
      },
      {
        id: 3,
        name: 'История Казахстана',
        teacher: 'Козлов И.В.',
        room: 'Д201',
        type: 'Обязательный',
        typeClass: 'badge-required',
        credits: 3,
        day: 'Вторник',
        time: '08:00-09:50',
        semester: 1,
        difficulty: 'Легкий'
      },
      {
        id: 4,
        name: 'Английский язык',
        teacher: 'Сидорова А.П.',
        room: 'Д105',
        type: 'Обязательный',
        typeClass: 'badge-required',
        credits: 3,
        day: 'Вторник',
        time: '10:00-11:50',
        semester: 1,
        difficulty: 'Средний'
      },
      {
        id: 5,
        name: 'Физическая культура',
        teacher: 'Спорт П.А.',
        room: 'Спортзал',
        type: 'Обязательный',
        typeClass: 'badge-required',
        credits: 2,
        day: 'Среда',
        time: '08:00-09:50',
        semester: 1,
        difficulty: 'Легкий'
      },
      {
        id: 6,
        name: 'Введение в специальность',
        teacher: 'Петров В.В.',
        room: 'А101',
        type: 'Обязательный',
        typeClass: 'badge-required',
        credits: 2,
        day: 'Среда',
        time: '10:00-11:50',
        semester: 1,
        difficulty: 'Легкий'
      },

      // Курсы по выбору 1 семестр
      {
        id: 7,
        name: 'Основы экономики',
        teacher: 'Экономов Э.Э.',
        room: 'Д101',
        type: 'По выбору',
        typeClass: 'badge-elective',
        credits: 3,
        day: 'Четверг',
        time: '08:00-09:50',
        semester: 1,
        difficulty: 'Средний'
      },
      {
        id: 8,
        name: 'Логика',
        teacher: 'Мыслитель Л.Л.',
        room: 'А305',
        type: 'По выбору',
        typeClass: 'badge-elective',
        credits: 3,
        day: 'Четверг',
        time: '10:00-11:50',
        semester: 1,
        difficulty: 'Средний'
      },
      {
        id: 9,
        name: 'Экология',
        teacher: 'Природов П.П.',
        room: 'Б110',
        type: 'По выбору',
        typeClass: 'badge-elective',
        credits: 2,
        day: 'Пятница',
        time: '08:00-09:50',
        semester: 1,
        difficulty: 'Легкий'
      }
    ])

    // Computed
    const currentSemester = computed(() => {
      return semesters.find(s => s.id === currentSemesterId.value)
    })

    const currentSemesterMax = computed(() => {
      return currentSemester.value?.maxCredits || 30
    })

    const currentSemesterMin = computed(() => {
      return currentSemester.value?.minCredits || 20
    })

    const semesterSelectedCourses = computed(() => {
      return selectedBySemester.value[currentSemesterId.value] || []
    })

    const currentSemesterCredits = computed(() => {
      return semesterSelectedCourses.value.reduce((sum, c) => sum + (c.credits || 0), 0)
    })

    const selectedCredits = computed(() => {
      return currentSemesterCredits.value
    })

    const progressPercentage = computed(() => {
      return Math.min(100, (currentSemesterCredits.value / currentSemesterMax.value) * 100)
    })

    const progressStatus = computed(() => {
      if (currentSemesterCredits.value === 0) {
        return { class: 'status-warning', icon: 'fas fa-exclamation-circle', text: 'Начните выбирать курсы' }
      } else if (currentSemesterCredits.value < currentSemesterMin.value) {
        return { class: 'status-info', icon: 'fas fa-info-circle', text: `Нужно еще ${currentSemesterMin.value - currentSemesterCredits.value} кредитов` }
      } else if (currentSemesterCredits.value <= currentSemesterMax.value) {
        return { class: 'status-success', icon: 'fas fa-check-circle', text: 'Можно подтверждать' }
      } else {
        return { class: 'status-warning', icon: 'fas fa-exclamation-triangle', text: 'Превышен лимит кредитов' }
      }
    })

    const canSubmit = computed(() => {
      const credits = currentSemesterCredits.value
      const min = currentSemesterMin.value
      const max = currentSemesterMax.value
      
      console.log('Checking canSubmit:', { credits, min, max })
      
      return credits >= min && credits <= max
    })

    const formatDeadline = computed(() => {
      if (!props.deadline) return 'Нет ограничений'
      return props.deadline.toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
        hour: '2-digit',
        minute: '2-digit'
      })
    })

    const uniqueTeachers = computed(() => {
      const teachers = new Set()
      availableCourses.value.forEach(c => teachers.add(c.teacher))
      return Array.from(teachers)
    })

    const filteredAvailableCourses = computed(() => {
      return availableCourses.value.filter(course => {
        if (typeFilter.value !== 'all' && course.type !== typeFilter.value) return false
        if (teacherFilter.value !== 'all' && course.teacher !== teacherFilter.value) return false
        if (dayFilter.value !== 'all' && course.day !== dayFilter.value) return false
        return true
      })
    })

    const requiredCount = computed(() => {
      return semesterSelectedCourses.value.filter(c => c.type === 'Обязательный').length
    })

    const requiredTotal = computed(() => {
      return availableCourses.value.filter(c => c.type === 'Обязательный').length
    })

    const electiveCount = computed(() => {
      return semesterSelectedCourses.value.filter(c => c.type === 'По выбору').length
    })

    // Методы
    const isCourseSelected = (course) => {
      return semesterSelectedCourses.value.some(c => c.id === course.id)
    }

    const canSelectCourse = (course) => {
      if (currentSemesterCredits.value + course.credits > currentSemesterMax.value) {
        return false
      }
      if (hasTimeConflict(course)) {
        return false
      }
      return true
    }

    const hasTimeConflict = (course) => {
      return semesterSelectedCourses.value.some(c => 
        c.day === course.day && c.time === course.time
      )
    }

    const hasConflict = (course) => {
      return hasTimeConflict(course)
    }

    const getDifficultyClass = (difficulty) => {
      const classes = {
        'Легкий': 'badge-easy',
        'Средний': 'badge-medium',
        'Сложный': 'badge-hard'
      }
      return classes[difficulty] || 'badge-medium'
    }

    const getCoursesForDay = (day) => {
      return semesterSelectedCourses.value.filter(c => c.day === day)
    }

    // Сохранение в localStorage
    const saveToLocalStorage = () => {
      try {
        localStorage.setItem('iup_current', JSON.stringify(selectedBySemester.value))
        console.log('Автосохранение:', selectedBySemester.value)
      } catch (e) {
        console.error('Ошибка сохранения:', e)
      }
    }

    const toggleCourse = (course) => {
      console.log('Toggling course:', course)
      
      const semesterCourses = selectedBySemester.value[currentSemesterId.value] || []
      
      if (isCourseSelected(course)) {
        selectedBySemester.value[currentSemesterId.value] = semesterCourses.filter(c => c.id !== course.id)
        emit('update', selectedBySemester.value)
        saveToLocalStorage()
        console.log('Course removed')
      } else {
        if (hasTimeConflict(course)) {
          alert('В это время уже есть занятие!')
          return
        }
        
        if (currentSemesterCredits.value + course.credits > currentSemesterMax.value) {
          alert(`Нельзя добавить: превышен лимит кредитов (максимум ${currentSemesterMax.value})`)
          return
        }
        
        selectedBySemester.value[currentSemesterId.value] = [...semesterCourses, course]
        emit('update', selectedBySemester.value)
        saveToLocalStorage()
        console.log('Course added')
      }
    }

    const removeCourse = (course) => {
      const semesterCourses = selectedBySemester.value[currentSemesterId.value] || []
      selectedBySemester.value[currentSemesterId.value] = semesterCourses.filter(c => c.id !== course.id)
      emit('update', selectedBySemester.value)
      saveToLocalStorage()
    }

    const clearSemester = () => {
      if (confirm('Очистить все выбранные курсы?')) {
        selectedBySemester.value[currentSemesterId.value] = []
        emit('update', selectedBySemester.value)
        saveToLocalStorage()
      }
    }

    const saveDraft = () => {
      emit('save', selectedBySemester.value)
      saveToLocalStorage()
      alert('Черновик сохранен!')
    }

    const submitIUP = () => {
      console.log('Submit clicked, canSubmit:', canSubmit.value)
      console.log('Current credits:', currentSemesterCredits.value)
      console.log('Min:', currentSemesterMin.value, 'Max:', currentSemesterMax.value)
      
      if (canSubmit.value) {
        showConfirmModal.value = true
      } else {
        const credits = currentSemesterCredits.value
        const min = currentSemesterMin.value
        const max = currentSemesterMax.value
        
        if (credits < min) {
          alert(`Нужно выбрать минимум ${min} кредитов. Сейчас: ${credits}`)
        } else if (credits > max) {
          alert(`Превышен максимум в ${max} кредитов. Сейчас: ${credits}`)
        }
      }
    }

    const confirmSubmit = () => {
      console.log('Confirming IUP submission with data:', selectedBySemester.value)
      
      if (!selectedBySemester.value[1] || selectedBySemester.value[1].length === 0) {
        alert('Ошибка: не выбрано ни одного курса!')
        return
      }
      
      emit('submit', JSON.parse(JSON.stringify(selectedBySemester.value)))
      
      localStorage.setItem('iup_confirmed', JSON.stringify(selectedBySemester.value))
      localStorage.removeItem('iup_current')
      
      showConfirmModal.value = false
      
      alert('✅ ИУП успешно подтвержден! Теперь перейдите в раздел "Расписание"')
    }

    onMounted(() => {
      console.log('IUPConstructor mounted')
      console.log('Existing IUP from props:', props.existingIUP)
      
      if (props.existingIUP && Object.keys(props.existingIUP).length > 0) {
        console.log('Loading from props')
        selectedBySemester.value = JSON.parse(JSON.stringify(props.existingIUP))
      } else {
        const saved = localStorage.getItem('iup_current')
        if (saved) {
          try {
            console.log('Loading from localStorage')
            selectedBySemester.value = JSON.parse(saved)
          } catch (e) {
            console.error('Error loading from localStorage', e)
            selectedBySemester.value = { 1: [] }
          }
        } else {
          selectedBySemester.value = { 1: [] }
        }
      }
      
      console.log('Final selected courses:', selectedBySemester.value)
    })

    return {
      currentSemesterId,
      typeFilter,
      teacherFilter,
      dayFilter,
      showConfirmModal,
      semesters,
      weekDays,
      selectedBySemester,
      semesterSelectedCourses,
      currentSemesterMax,
      currentSemesterMin,
      currentSemesterCredits,
      selectedCredits,
      progressPercentage,
      progressStatus,
      canSubmit,
      formatDeadline,
      uniqueTeachers,
      filteredAvailableCourses,
      requiredCount,
      requiredTotal,
      electiveCount,
      isCourseSelected,
      canSelectCourse,
      hasConflict,
      getDifficultyClass,
      getCoursesForDay,
      toggleCourse,
      removeCourse,
      clearSemester,
      saveDraft,
      submitIUP,
      confirmSubmit
    }
  }
}
</script>

<style scoped>
.iup-constructor {
  background: white;
  border-radius: 20px;
  padding: 30px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.iup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  flex-wrap: wrap;
  gap: 20px;
}

.iup-title {
  display: flex;
  align-items: center;
  gap: 15px;
}

.iup-title i {
  font-size: 32px;
  color: #667eea;
}

.iup-title h2 {
  font-size: 1.8em;
  color: #2c3e50;
  margin: 0;
}

.iup-progress-card {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 15px;
  min-width: 350px;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.progress-label {
  color: #666;
  font-weight: 500;
}

.progress-value {
  font-weight: 600;
  color: #667eea;
}

.progress-bar-container {
  height: 8px;
  background: #e1e5eb;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 10px;
}

.progress-bar {
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  transition: width 0.3s;
}

.progress-status {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9em;
}

.progress-status.status-success {
  color: #43e97b;
}

.progress-status.status-warning {
  color: #f5576c;
}

.progress-status.status-info {
  color: #667eea;
}

.info-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 30px;
  background: #f8f9fa;
  padding: 15px 25px;
  border-radius: 12px;
  margin-bottom: 30px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #2c3e50;
}

.info-item i {
  color: #667eea;
  width: 20px;
}

.info-item.deadline {
  color: #f5576c;
}

.info-item.deadline i {
  color: #f5576c;
}

.iup-content {
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 30px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 15px;
}

.section-header h3 {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #2c3e50;
  font-size: 1.2em;
}

.section-header h3 i {
  color: #667eea;
}

.filters {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.filter-select {
  padding: 8px 12px;
  border: 2px solid #e1e5eb;
  border-radius: 8px;
  font-size: 0.9em;
  min-width: 150px;
}

.filter-select:focus {
  outline: none;
  border-color: #667eea;
}

.courses-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
  max-height: 600px;
  overflow-y: auto;
  padding-right: 10px;
}

.course-card {
  background: white;
  border: 2px solid #e1e5eb;
  border-radius: 12px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s;
  position: relative;
}

.course-card:hover:not(.disabled) {
  border-color: #667eea;
  transform: translateY(-3px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.course-card.selected {
  border-color: #43e97b;
  background: rgba(67, 233, 123, 0.02);
}

.course-card.conflict {
  border-color: #f5576c;
  opacity: 0.5;
  cursor: not-allowed;
}

.course-card.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.course-header {
  display: flex;
  justify-content: space-between;
  align-items: start;
  margin-bottom: 12px;
}

.course-header h4 {
  font-size: 1.1em;
  color: #2c3e50;
  margin: 0;
  flex: 1;
}

.course-type {
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 0.75em;
  font-weight: 600;
  white-space: nowrap;
}

.badge-required {
  background: rgba(102, 126, 234, 0.1);
  color: #667eea;
}

.badge-elective {
  background: rgba(67, 233, 123, 0.1);
  color: #43e97b;
}

.course-teacher {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #666;
  font-size: 0.9em;
  margin-bottom: 12px;
}

.course-teacher i {
  color: #667eea;
  width: 16px;
}

.course-schedule {
  background: #f8f9fa;
  padding: 10px;
  border-radius: 8px;
  margin-bottom: 12px;
}

.schedule-item {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #666;
  font-size: 0.9em;
  margin-bottom: 5px;
}

.schedule-item i {
  color: #667eea;
  width: 16px;
}

.course-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.course-credits {
  display: flex;
  align-items: center;
  gap: 5px;
  color: #f093fb;
  font-weight: 600;
}

.course-credits i {
  color: #f093fb;
}

.course-badge {
  padding: 3px 8px;
  border-radius: 12px;
  font-size: 0.8em;
  font-weight: 500;
}

.badge-easy {
  background: rgba(67, 233, 123, 0.1);
  color: #43e97b;
}

.badge-medium {
  background: rgba(255, 193, 7, 0.1);
  color: #ff9f43;
}

.badge-hard {
  background: rgba(245, 87, 108, 0.1);
  color: #f5576c;
}

.selected-overlay {
  position: absolute;
  top: 10px;
  right: 10px;
  color: #43e97b;
  font-size: 24px;
}

.no-courses {
  grid-column: 1 / -1;
  text-align: center;
  padding: 60px;
  color: #999;
}

.no-courses i {
  font-size: 48px;
  margin-bottom: 15px;
  opacity: 0.3;
}

.selected-courses {
  background: #f8f9fa;
  border-radius: 15px;
  padding: 20px;
}

.clear-btn {
  padding: 6px 12px;
  border: none;
  background: #f5576c;
  color: white;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9em;
  display: flex;
  align-items: center;
  gap: 5px;
}

.clear-btn:hover {
  opacity: 0.9;
}

.selected-list {
  max-height: 300px;
  overflow-y: auto;
  margin-bottom: 20px;
}

.selected-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px;
  background: white;
  border-radius: 10px;
  margin-bottom: 10px;
  border-left: 4px solid #667eea;
}

.item-info {
  flex: 1;
}

.item-name {
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 5px;
}

.item-details {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  font-size: 0.85em;
  color: #666;
}

.item-details span {
  display: flex;
  align-items: center;
  gap: 5px;
}

.item-details i {
  width: 14px;
  color: #667eea;
}

.item-credits {
  font-weight: 600;
  color: #f093fb;
  min-width: 60px;
  text-align: center;
}

.remove-btn {
  width: 28px;
  height: 28px;
  border: none;
  background: #f5576c;
  color: white;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
}

.selected-item:hover .remove-btn {
  opacity: 1;
}

.remove-btn:hover {
  transform: scale(1.1);
}

.empty-selected {
  text-align: center;
  padding: 40px;
  color: #999;
}

.empty-selected i {
  font-size: 48px;
  margin-bottom: 10px;
  opacity: 0.3;
}

.semester-summary {
  background: white;
  padding: 20px;
  border-radius: 12px;
  margin-bottom: 20px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid #eee;
}

.summary-row:last-child {
  border-bottom: none;
}

.summary-value {
  font-weight: 600;
  color: #667eea;
}

.summary-value.warning {
  color: #f5576c;
}

.summary-row.warning {
  color: #f5576c;
  font-size: 0.9em;
}

.summary-row.warning i {
  margin-right: 5px;
}

.summary-row.success {
  color: #43e97b;
  font-size: 0.9em;
}

.summary-row.success i {
  margin-right: 5px;
}

.weekly-preview {
  background: white;
  padding: 20px;
  border-radius: 12px;
  margin-bottom: 20px;
}

.weekly-preview h4 {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #2c3e50;
  margin-bottom: 15px;
}

.weekly-preview h4 i {
  color: #667eea;
}

.preview-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.preview-day {
  background: #f8f9fa;
  padding: 10px;
  border-radius: 8px;
}

.day-name {
  font-weight: 600;
  color: #667eea;
  margin-bottom: 8px;
  font-size: 0.9em;
}

.day-lessons {
  min-height: 60px;
}

.preview-lesson {
  padding: 5px;
  margin-bottom: 5px;
  border-radius: 4px;
  font-size: 0.8em;
  border-left: 3px solid;
}

.preview-lesson.badge-required {
  border-left-color: #667eea;
  background: rgba(102, 126, 234, 0.05);
}

.preview-lesson.badge-elective {
  border-left-color: #43e97b;
  background: rgba(67, 233, 123, 0.05);
}

.lesson-time {
  display: block;
  font-weight: 600;
  color: #2c3e50;
}

.lesson-name {
  color: #666;
}

.no-lesson {
  color: #999;
  font-size: 0.8em;
  text-align: center;
  padding: 10px 0;
}

.action-buttons {
  display: flex;
  gap: 15px;
}

.btn {
  flex: 1;
  padding: 15px;
  border: none;
  border-radius: 10px;
  font-size: 1em;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-secondary {
  background: #f8f9fa;
  color: #2c3e50;
  border: 2px solid #e1e5eb;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 20px;
  width: 500px;
  max-width: 90%;
}

.modal-header {
  padding: 20px;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h3 {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #2c3e50;
}

.modal-header h3 i {
  color: #43e97b;
}

.close-btn {
  width: 36px;
  height: 36px;
  border: none;
  background: #f8f9fa;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-body {
  padding: 20px;
}

.summary-box {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 12px;
  margin: 20px 0;
}

.summary-line {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid #eee;
}

.summary-line:last-child {
  border-bottom: none;
}

.warning-text {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #f5576c;
  font-size: 0.9em;
}

.modal-footer {
  padding: 20px;
  border-top: 1px solid #eee;
  display: flex;
  gap: 15px;
}

@media (max-width: 1200px) {
  .iup-content {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .iup-header {
    flex-direction: column;
    align-items: stretch;
  }
  
  .info-bar {
    flex-direction: column;
    gap: 15px;
  }
  
  .filters {
    flex-direction: column;
  }
  
  .filter-select {
    width: 100%;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .preview-grid {
    grid-template-columns: 1fr;
  }
}
</style>