<!-- src/components/Schedule.vue -->
<template>
  <div class="schedule-container">
    <!-- Заголовок -->
    <div class="schedule-header">
      <div class="schedule-title">
        <i :class="icon"></i>
        <h2>{{ title }}</h2>
      </div>
      
      <div class="schedule-controls">
        <!-- Для студента в режиме ИУП -->
        <div v-if="userType === 'student' && isIUPMode" class="iup-controls">
          <div class="iup-status">
            <span :class="['badge', iupCompleted ? 'badge-success' : 'badge-warning']">
              <i :class="iupCompleted ? 'fas fa-check-circle' : 'fas fa-clock'"></i>
              {{ iupCompleted ? 'ИУП составлен' : 'Составление ИУП' }}
            </span>
            <span v-if="!iupCompleted" class="deadline">
              До {{ formatDeadline }}
            </span>
          </div>
          <div class="iup-progress">
            <div class="progress-bar" style="width: 200px;">
              <div class="progress-fill" :style="{ width: iupProgress + '%' }"></div>
            </div>
            <span>{{ selectedCredits }} / 30 кредитов</span>
          </div>
        </div>

        <!-- Стандартные контролы -->
        <template v-else>
          <div class="week-selector">
            <button class="btn-nav" @click="prevWeek" :disabled="currentWeek === 1">
              <i class="fas fa-chevron-left"></i>
            </button>
            <span class="current-week">{{ currentWeek }} неделя ({{ getWeekDates }})</span>
            <button class="btn-nav" @click="nextWeek" :disabled="currentWeek === 16">
              <i class="fas fa-chevron-right"></i>
            </button>
          </div>

          <!-- Фильтры для диспетчера -->
          <div v-if="userType === 'dispatcher'" class="filters">
            <select class="form-control" v-model="selectedGroup">
              <option value="">Все группы</option>
              <option v-for="group in groups" :key="group" :value="group">{{ group }}</option>
            </select>
            
            <select class="form-control" v-model="selectedTeacher">
              <option value="">Все преподаватели</option>
              <option v-for="teacher in teachers" :key="teacher.id" :value="teacher.id">
                {{ teacher.name }}
              </option>
            </select>
            
            <select class="form-control" v-model="selectedBuilding">
              <option value="">Все корпуса</option>
              <option value="А">Корпус А</option>
              <option value="Б">Корпус Б</option>
              <option value="Д">Корпус Д</option>
            </select>
          </div>

          <!-- Фильтр для преподавателя -->
          <div v-if="userType === 'teacher'" class="filters">
            <select class="form-control" v-model="selectedGroup">
              <option value="">Все группы</option>
              <option v-for="group in teacherGroups" :key="group" :value="group">{{ group }}</option>
            </select>
          </div>
        </template>

        <!-- Кнопки действий -->
        <div class="actions">
          <button v-if="userType === 'student' && isIUPMode" class="btn" @click="saveIUP" :disabled="!canSaveIUP">
            <i class="fas fa-save"></i> Сохранить ИУП
          </button>
          <button class="btn-icon" @click="exportSchedule" title="Экспорт">
            <i class="fas fa-download"></i>
          </button>
          <button class="btn-icon" @click="printSchedule" title="Печать">
            <i class="fas fa-print"></i>
          </button>
          <button v-if="userType === 'dispatcher'" class="btn-icon" @click="editMode = !editMode" title="Режим редактирования">
            <i class="fas fa-edit"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Расписание (таблица) -->
    <div class="schedule-table-wrapper">
      <table class="schedule-table">
        <thead>
          <tr>
            <th class="time-column">Время</th>
            <th v-for="day in weekDays" :key="day.name" :style="{ background: day.color }">
              <div class="day-header">
                <span class="day-name">{{ day.name }}</span>
                <span class="day-date">{{ getDayDate(day) }}</span>
              </div>
            </th>
          </tr>
        </thead>
        <tbody>
          <!-- Пары (8 занятий в день) -->
          <tr v-for="lesson in timeSlots" :key="lesson.number" class="lesson-row">
            <td class="time-cell">
              <div class="lesson-time">
                <span class="lesson-number">{{ lesson.number }} пара</span>
                <span class="lesson-hours">{{ lesson.start }} - {{ lesson.end }}</span>
              </div>
            </td>
            
            <!-- Ячейки для каждого дня -->
            <td v-for="day in weekDays" :key="day.name" class="lesson-cell">
              <!-- Для студента в режиме ИУП - показываем доступные курсы -->
              <div v-if="userType === 'student' && isIUPMode" class="iup-lesson-selector">
                <button 
                  v-for="course in getAvailableCourses(day.name, lesson.number)"
                  :key="course.id"
                  class="course-option"
                  :class="{ selected: isCourseSelected(day.name, lesson.number, course) }"
                  @click="toggleCourse(day.name, lesson.number, course)"
                >
                  <div class="course-name">{{ course.name }}</div>
                  <div class="course-teacher">
                    <i class="fas fa-user"></i> {{ course.teacher }}
                  </div>
                  <div class="course-details">
                    <span><i class="fas fa-door-open"></i> {{ course.room }}</span>
                    <span class="course-credits">{{ course.credits }} кр.</span>
                  </div>
                  <div class="course-type" :class="getCourseTypeClass(course.type)">
                    {{ course.type }}
                  </div>
                  <div v-if="isCourseSelected(day.name, lesson.number, course)" class="selected-check">
                    <i class="fas fa-check-circle"></i>
                  </div>
                </button>
                
                <div v-if="getAvailableCourses(day.name, lesson.number).length === 0" class="no-courses">
                  <i class="fas fa-clock"></i>
                  <span>Нет доступных курсов</span>
                </div>
              </div>

              <!-- Для остальных - показываем занятия -->
              <div v-else>
                <div 
                  v-for="item in getLessonsForDayAndTime(day.name, lesson.number)"
                  :key="item.id"
                  class="lesson-card"
                  :class="{
                    'lecture': item.type === 'Лекция',
                    'practice': item.type === 'Практика',
                    'lab': item.type === 'Лабораторная',
                    'current': isCurrentLesson(item)
                  }"
                  @click="onLessonClick(item)"
                >
                  <div class="lesson-subject">{{ item.subject }}</div>
                  <div class="lesson-teacher">
                    <i class="fas fa-user"></i> {{ item.teacher }}
                  </div>
                  <div class="lesson-details">
                    <span class="lesson-room">
                      <i class="fas fa-door-open"></i> {{ item.room }}
                    </span>
                    <span class="lesson-type">
                      <i class="fas" :class="getTypeIcon(item.type)"></i> {{ item.type }}
                    </span>
                  </div>
                  <div v-if="item.group" class="lesson-group">
                    <i class="fas fa-users"></i> {{ item.group }}
                  </div>
                  
                  <!-- Кнопки редактирования для диспетчера -->
                  <div v-if="userType === 'dispatcher' && editMode" class="lesson-actions">
                    <button class="btn-icon small" @click.stop="editLesson(item)">
                      <i class="fas fa-pen"></i>
                    </button>
                    <button class="btn-icon small" @click.stop="deleteLesson(item)">
                      <i class="fas fa-trash"></i>
                    </button>
                  </div>
                </div>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Легенда -->
    <div class="schedule-legend">
      <div class="legend-item">
        <span class="legend-color lecture"></span>
        <span>Лекция</span>
      </div>
      <div class="legend-item">
        <span class="legend-color practice"></span>
        <span>Практика</span>
      </div>
      <div class="legend-item">
        <span class="legend-color lab"></span>
        <span>Лабораторная</span>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'

export default {
  name: 'Schedule',

  props: {
    userType: {
      type: String,
      required: true
    },
    userGroup: {
      type: String,
      default: ''
    },
    userId: {
      type: String,
      default: ''
    },
    title: {
      type: String,
      default: 'Расписание занятий'
    },
    icon: {
      type: String,
      default: 'fas fa-calendar-alt'
    },
    isIUPMode: {
      type: Boolean,
      default: false
    }
  },

  emits: ['lesson-click', 'lesson-edit', 'lesson-delete', 'export', 'print', 'course-selected', 'course-removed', 'iup-saved'],

  setup(props, { emit }) {
    const currentWeek = ref(1)
    const selectedGroup = ref(props.userGroup || '')
    const selectedTeacher = ref('')
    const selectedBuilding = ref('')
    const editMode = ref(false)
    
    // Для ИУП студента
    const selectedCourses = ref([])
    const iupDeadline = ref(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)) // Через 7 дней

    // Дни недели
    const weekDays = [
      { name: 'Понедельник', color: '#667eea' },
      { name: 'Вторник', color: '#43e97b' },
      { name: 'Среда', color: '#f093fb' },
      { name: 'Четверг', color: '#f5576c' },
      { name: 'Пятница', color: '#ff9f43' },
      { name: 'Суббота', color: '#5f27cd' }
    ]

    // Время занятий (8:00 - 17:00, 8 занятий)
    const timeSlots = [
      { number: 1, start: '08:00', end: '08:50' },
      { number: 2, start: '09:00', end: '09:50' },
      { number: 3, start: '10:00', end: '10:50' },
      { number: 4, start: '11:00', end: '11:50' },
      { number: 5, start: '12:00', end: '12:50' },
      { number: 6, start: '13:00', end: '13:50' },
      { number: 7, start: '14:00', end: '14:50' },
      { number: 8, start: '15:00', end: '15:50' }
    ]

    // Группы
    const groups = [
      'ИС-21', 'ИС-22', 'ИС-23', 'ИС-24',
      'ПИ-21', 'ПИ-22', 'ПИ-23', 'ПИ-24',
      'ВТ-21', 'ВТ-22', 'ВТ-23', 'ВТ-24'
    ]

    // Преподаватели
    const teachers = [
      { id: 'T001', name: 'Бекетова Г.Ж.' },
      { id: 'T002', name: 'Иванова М.И.' },
      { id: 'T003', name: 'Петров В.В.' },
      { id: 'T004', name: 'Сидорова А.П.' },
      { id: 'T005', name: 'Козлов И.В.' },
      { id: 'T006', name: 'Смирнов А.А.' }
    ]

    // Доступные курсы для ИУП
    const availableCourses = ref([
      {
        id: 1,
        name: 'Высшая математика',
        teacher: 'Иванова М.И.',
        room: 'А210',
        type: 'Лекция',
        credits: 3,
        day: 'Понедельник',
        timeSlot: 1,
        group: 'ИС-24'
      },
      {
        id: 2,
        name: 'Высшая математика',
        teacher: 'Иванова М.И.',
        room: 'Б115',
        type: 'Практика',
        credits: 2,
        day: 'Понедельник',
        timeSlot: 2,
        group: 'ИС-24'
      },
      {
        id: 3,
        name: 'Программирование',
        teacher: 'Бекетова Г.Ж.',
        room: 'А301',
        type: 'Лекция',
        credits: 3,
        day: 'Понедельник',
        timeSlot: 3,
        group: 'ИС-24'
      },
      {
        id: 4,
        name: 'Программирование',
        teacher: 'Бекетова Г.Ж.',
        room: 'Б204',
        type: 'Практика',
        credits: 2,
        day: 'Понедельник',
        timeSlot: 4,
        group: 'ИС-24'
      },
      {
        id: 5,
        name: 'Английский язык',
        teacher: 'Сидорова А.П.',
        room: 'Д105',
        type: 'Практика',
        credits: 2,
        day: 'Вторник',
        timeSlot: 1,
        group: 'ИС-24'
      },
      {
        id: 6,
        name: 'История Казахстана',
        teacher: 'Козлов И.В.',
        room: 'Д201',
        type: 'Лекция',
        credits: 2,
        day: 'Вторник',
        timeSlot: 3,
        group: 'ИС-24'
      },
      {
        id: 7,
        name: 'Базы данных',
        teacher: 'Петров В.В.',
        room: 'Б301',
        type: 'Лекция',
        credits: 3,
        day: 'Среда',
        timeSlot: 1,
        group: 'ИС-24'
      },
      {
        id: 8,
        name: 'Базы данных',
        teacher: 'Петров В.В.',
        room: 'Б308',
        type: 'Лабораторная',
        credits: 2,
        day: 'Среда',
        timeSlot: 3,
        group: 'ИС-24'
      }
    ])

    // Данные расписания
    const scheduleData = ref({
      'Понедельник': [
        {
          id: 1,
          number: 1,
          subject: 'Программирование',
          teacher: 'Бекетова Г.Ж.',
          room: 'А301',
          type: 'Лекция',
          group: 'ИС-24',
          week: 1
        }
      ]
    })

    // Computed
    const getWeekDates = computed(() => {
      const start = new Date()
      start.setDate(start.getDate() + (currentWeek.value - 1) * 7)
      const end = new Date(start)
      end.setDate(end.getDate() + 6)
      
      return `${start.toLocaleDateString()} - ${end.toLocaleDateString()}`
    })

    const teacherGroups = computed(() => {
      if (props.userType === 'teacher') {
        return ['ИС-24', 'ПИ-24', 'ВТ-24']
      }
      return []
    })

    // Для ИУП студента
    const iupProgress = computed(() => {
      return (selectedCourses.value.length / 8) * 100
    })

    const selectedCredits = computed(() => {
      return selectedCourses.value.reduce((sum, course) => sum + course.credits, 0)
    })

    const iupCompleted = computed(() => {
      return selectedCredits.value >= 20 && selectedCredits.value <= 30
    })

    const canSaveIUP = computed(() => {
      return iupCompleted.value && selectedCourses.value.length > 0
    })

    const formatDeadline = computed(() => {
      return iupDeadline.value.toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
        hour: '2-digit',
        minute: '2-digit'
      })
    })

    // Методы
    const getDayDate = (day) => {
      const today = new Date()
      const dayIndex = weekDays.findIndex(d => d.name === day.name)
      const date = new Date(today)
      date.setDate(today.getDate() + (dayIndex - today.getDay() + 1) + (currentWeek.value - 1) * 7)
      return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'numeric' })
    }

    const getLessonsForDayAndTime = (day, lessonNumber) => {
      let lessons = scheduleData.value[day] || []
      lessons = lessons.filter(l => l.number === lessonNumber && l.week === currentWeek.value)
      
      if (props.userType === 'student' && props.userGroup) {
        lessons = lessons.filter(l => l.group === props.userGroup)
      } else if (props.userType === 'teacher' && props.userId) {
        lessons = lessons.filter(l => l.teacher.includes('Бекетова'))
      } else if (props.userType === 'dispatcher') {
        if (selectedGroup.value) {
          lessons = lessons.filter(l => l.group === selectedGroup.value)
        }
        if (selectedTeacher.value) {
          lessons = lessons.filter(l => l.teacher.includes(teachers.find(t => t.id === selectedTeacher.value)?.name || ''))
        }
        if (selectedBuilding.value) {
          lessons = lessons.filter(l => l.room.startsWith(selectedBuilding.value))
        }
      }
      
      return lessons
    }

    // Методы для ИУП студента
    const getAvailableCourses = (day, timeSlot) => {
      return availableCourses.value.filter(course => 
        course.day === day && 
        course.timeSlot === timeSlot &&
        course.group === props.userGroup
      )
    }

    const isCourseSelected = (day, timeSlot, course) => {
      return selectedCourses.value.some(c => 
        c.id === course.id
      )
    }

    const toggleCourse = (day, timeSlot, course) => {
      const index = selectedCourses.value.findIndex(c => c.id === course.id)
      
      if (index === -1) {
        // Проверяем, нет ли конфликта по времени
        const conflict = selectedCourses.value.some(c => 
          c.day === day && c.timeSlot === timeSlot
        )
        
        if (conflict) {
          alert('В это время уже выбрано другое занятие!')
          return
        }
        
        selectedCourses.value.push(course)
        emit('course-selected', course)
      } else {
        selectedCourses.value.splice(index, 1)
        emit('course-removed', course)
      }
    }

    const saveIUP = () => {
      if (canSaveIUP.value) {
        emit('iup-saved', selectedCourses.value)
      }
    }

    const getTypeIcon = (type) => {
      const icons = {
        'Лекция': 'fa-book',
        'Практика': 'fa-pencil-alt',
        'Лабораторная': 'fa-flask'
      }
      return icons[type] || 'fa-book'
    }

    const getCourseTypeClass = (type) => {
      const classes = {
        'Лекция': 'badge-lecture',
        'Практика': 'badge-practice',
        'Лабораторная': 'badge-lab'
      }
      return classes[type] || 'badge-info'
    }

    const isCurrentLesson = (lesson) => {
      const now = new Date()
      const currentHour = now.getHours()
      const currentMin = now.getMinutes()
      
      const [startHour, startMin] = timeSlots[lesson.number - 1].start.split(':')
      
      return currentHour === parseInt(startHour) && 
             currentMin >= parseInt(startMin) && 
             currentMin <= parseInt(startMin) + 50
    }

    const prevWeek = () => {
      if (currentWeek.value > 1) {
        currentWeek.value--
      }
    }

    const nextWeek = () => {
      if (currentWeek.value < 16) {
        currentWeek.value++
      }
    }

    const onLessonClick = (lesson) => {
      emit('lesson-click', lesson)
    }

    const editLesson = (lesson) => {
      emit('lesson-edit', lesson)
    }

    const deleteLesson = (lesson) => {
      if (confirm(`Удалить занятие "${lesson.subject}"?`)) {
        emit('lesson-delete', lesson)
      }
    }

    const exportSchedule = () => {
      emit('export', { week: currentWeek.value })
    }

    const printSchedule = () => {
      emit('print', { week: currentWeek.value })
    }

    onMounted(() => {
      if (props.userType === 'student' && props.userGroup) {
        selectedGroup.value = props.userGroup
      }
    })

    return {
      currentWeek,
      selectedGroup,
      selectedTeacher,
      selectedBuilding,
      editMode,
      weekDays,
      timeSlots,
      groups,
      teachers,
      teacherGroups,
      selectedCourses,
      iupDeadline,
      getWeekDates,
      iupProgress,
      selectedCredits,
      iupCompleted,
      canSaveIUP,
      formatDeadline,
      getDayDate,
      getLessonsForDayAndTime,
      getAvailableCourses,
      isCourseSelected,
      toggleCourse,
      saveIUP,
      getTypeIcon,
      getCourseTypeClass,
      isCurrentLesson,
      prevWeek,
      nextWeek,
      onLessonClick,
      editLesson,
      deleteLesson,
      exportSchedule,
      printSchedule
    }
  }
}
</script>

<style scoped>
.schedule-container {
  background: white;
  border-radius: 15px;
  padding: 25px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.08);
}

.schedule-header {
  margin-bottom: 30px;
}

.schedule-title {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
}

.schedule-title i {
  font-size: 28px;
  color: #667eea;
}

.schedule-title h2 {
  font-size: 1.5em;
  color: #2c3e50;
  margin: 0;
}

.schedule-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  align-items: center;
  justify-content: space-between;
}

/* IUP Controls */
.iup-controls {
  display: flex;
  align-items: center;
  gap: 20px;
  background: #f8f9fa;
  padding: 10px 20px;
  border-radius: 10px;
  flex-wrap: wrap;
}

.iup-status {
  display: flex;
  align-items: center;
  gap: 15px;
}

.deadline {
  color: #f5576c;
  font-size: 0.9em;
  font-weight: 500;
}

.iup-progress {
  display: flex;
  align-items: center;
  gap: 15px;
}

.iup-progress span {
  font-size: 0.9em;
  color: #666;
  min-width: 100px;
}

.week-selector {
  display: flex;
  align-items: center;
  gap: 15px;
  background: #f8f9fa;
  padding: 8px 15px;
  border-radius: 10px;
}

.btn-nav {
  width: 36px;
  height: 36px;
  border: none;
  background: white;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}

.btn-nav:hover:not(:disabled) {
  background: #667eea;
  color: white;
}

.btn-nav:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.current-week {
  font-weight: 600;
  color: #2c3e50;
  min-width: 200px;
  text-align: center;
}

.filters {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.form-control {
  padding: 8px 12px;
  border: 2px solid #e1e5eb;
  border-radius: 8px;
  font-size: 14px;
  min-width: 150px;
}

.form-control:focus {
  outline: none;
  border-color: #667eea;
}

.actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.3);
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-icon {
  width: 36px;
  height: 36px;
  border: none;
  background: #f8f9fa;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-icon:hover {
  background: #667eea;
  color: white;
}

.btn-icon.small {
  width: 28px;
  height: 28px;
  font-size: 12px;
}

/* Таблица расписания */
.schedule-table-wrapper {
  overflow-x: auto;
  margin-bottom: 20px;
}

.schedule-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 1000px;
}

.schedule-table th {
  padding: 15px;
  text-align: center;
  color: white;
  font-weight: 600;
}

.day-header {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.day-name {
  font-size: 1.1em;
}

.day-date {
  font-size: 0.9em;
  opacity: 0.9;
}

.time-column {
  background: #f8f9fa;
  color: #2c3e50 !important;
  font-weight: 600;
}

.time-cell {
  background: #f8f9fa;
  padding: 15px;
  vertical-align: middle;
}

.lesson-time {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.lesson-number {
  font-weight: 600;
  color: #667eea;
}

.lesson-hours {
  font-size: 0.9em;
  color: #666;
}

.lesson-cell {
  padding: 8px;
  vertical-align: top;
  border: 1px solid #e1e5eb;
  background: white;
}

/* IUP Lesson Selector */
.iup-lesson-selector {
  min-height: 100px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.course-option {
  background: #f8f9fa;
  border: 2px solid #e1e5eb;
  border-radius: 8px;
  padding: 10px;
  cursor: pointer;
  transition: all 0.3s;
  text-align: left;
  position: relative;
  width: 100%;
}

.course-option:hover {
  border-color: #667eea;
  transform: translateY(-2px);
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.1);
}

.course-option.selected {
  border-color: #43e97b;
  background: rgba(67, 233, 123, 0.05);
}

.course-name {
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 5px;
  padding-right: 25px;
}

.course-teacher {
  font-size: 0.85em;
  color: #666;
  margin-bottom: 5px;
}

.course-teacher i {
  width: 14px;
  color: #667eea;
}

.course-details {
  display: flex;
  justify-content: space-between;
  font-size: 0.8em;
  color: #888;
  margin-bottom: 5px;
}

.course-details span {
  display: flex;
  align-items: center;
  gap: 3px;
}

.course-credits {
  font-weight: 600;
  color: #f093fb;
}

.course-type {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 0.75em;
  font-weight: 500;
}

.badge-lecture {
  background: rgba(102, 126, 234, 0.1);
  color: #667eea;
}

.badge-practice {
  background: rgba(67, 233, 123, 0.1);
  color: #43e97b;
}

.badge-lab {
  background: rgba(240, 147, 251, 0.1);
  color: #f093fb;
}

.selected-check {
  position: absolute;
  top: 5px;
  right: 5px;
  color: #43e97b;
  font-size: 18px;
}

.no-courses {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
  color: #999;
  gap: 5px;
}

.no-courses i {
  font-size: 24px;
  opacity: 0.3;
}

.no-courses span {
  font-size: 0.85em;
}

/* Lesson Card */
.lesson-card {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 10px;
  margin-bottom: 5px;
  cursor: pointer;
  transition: all 0.3s;
  border-left: 4px solid;
  position: relative;
}

.lesson-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.lesson-card.current {
  box-shadow: 0 0 0 2px #667eea;
}

.lesson-card.lecture {
  border-left-color: #667eea;
}

.lesson-card.practice {
  border-left-color: #43e97b;
}

.lesson-card.lab {
  border-left-color: #f093fb;
}

.lesson-subject {
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 5px;
  font-size: 0.95em;
}

.lesson-teacher {
  font-size: 0.9em;
  color: #666;
  margin-bottom: 5px;
}

.lesson-teacher i {
  width: 16px;
  color: #667eea;
}

.lesson-details {
  display: flex;
  gap: 10px;
  font-size: 0.85em;
  color: #888;
  margin-bottom: 5px;
}

.lesson-details span {
  display: flex;
  align-items: center;
  gap: 3px;
}

.lesson-details i {
  width: 14px;
}

.lesson-room {
  color: #667eea;
}

.lesson-type {
  color: #43e97b;
}

.lesson-group {
  font-size: 0.85em;
  color: #f093fb;
  display: flex;
  align-items: center;
  gap: 3px;
}

.lesson-actions {
  position: absolute;
  top: 5px;
  right: 5px;
  display: flex;
  gap: 3px;
  opacity: 0;
  transition: opacity 0.3s;
}

.lesson-card:hover .lesson-actions {
  opacity: 1;
}

/* Легенда */
.schedule-legend {
  display: flex;
  gap: 20px;
  justify-content: center;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e1e5eb;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9em;
  color: #666;
}

.legend-color {
  width: 20px;
  height: 4px;
  border-radius: 2px;
}

.legend-color.lecture {
  background: #667eea;
}

.legend-color.practice {
  background: #43e97b;
}

.legend-color.lab {
  background: #f093fb;
}

.progress-bar {
  height: 8px;
  background: #e1e5eb;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
  transition: width 0.3s;
}

.badge {
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 0.85em;
  font-weight: 500;
}

.badge-success {
  background: rgba(67, 233, 123, 0.1);
  color: #155724;
}

.badge-warning {
  background: rgba(255, 193, 7, 0.1);
  color: #856404;
}

/* Responsive */
@media (max-width: 768px) {
  .schedule-controls {
    flex-direction: column;
    align-items: stretch;
  }
  
  .iup-controls {
    flex-direction: column;
    align-items: stretch;
  }
  
  .iup-status {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .iup-progress {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .week-selector {
    justify-content: center;
  }
  
  .filters {
    flex-direction: column;
  }
  
  .form-control {
    width: 100%;
  }
  
  .actions {
    justify-content: center;
  }
  
  .course-option {
    padding: 8px;
  }
}
</style>