<!-- src/components/ScheduleBuilder.vue -->
<template>
  <div class="schedule-builder">
    <div class="builder-header">
      <h2><i class="fas fa-calendar-alt"></i> Составление расписания</h2>
      <p class="info">Нажмите на ячейку, чтобы добавить предмет, или перетащите предмет из списка</p>
    </div>

    <div class="builder-content">
      <!-- Левая колонка - доступные предметы -->
      <div class="available-courses">
        <h3>Доступные предметы (из ИУП)</h3>
        <div class="courses-list">
          <div 
            v-for="course in availableCourses" 
            :key="course.id"
            class="course-item"
            draggable="true"
            @dragstart="onDragStart($event, course)"
          >
            <div class="course-name">{{ course.name }}</div>
            <div class="course-teacher">{{ course.teacher }}</div>
            <div class="course-credits">{{ course.credits }} кр.</div>
          </div>
          
          <div v-if="availableCourses.length === 0" class="empty-list">
            <i class="fas fa-info-circle"></i>
            <p>Все предметы уже добавлены в расписание</p>
          </div>
        </div>
      </div>

      <!-- Правая колонка - сетка расписания -->
      <div class="schedule-grid-container">
        <div class="schedule-grid">
          <!-- Заголовки дней -->
          <div class="grid-header">
            <div class="time-cell">Время</div>
            <div v-for="day in days" :key="day" class="day-cell">{{ day }}</div>
          </div>

          <!-- Строки с временными слотами -->
          <div v-for="slot in timeSlots" :key="slot.id" class="grid-row">
            <div class="time-cell">{{ slot.time }}</div>
            
            <div 
              v-for="day in days" 
              :key="day"
              class="slot-cell"
              :class="{ 'has-lesson': getLesson(day, slot.id) }"
              @click="openCourseSelector(day, slot.id)"
              @drop="onDrop($event, day, slot.id)"
              @dragover.prevent
              @dragenter.prevent
            >
              <div v-if="getLesson(day, slot.id)" class="placed-lesson">
                <div class="lesson-name">{{ getLesson(day, slot.id).name }}</div>
                <div class="lesson-teacher">{{ getLesson(day, slot.id).teacher }}</div>
                <div class="lesson-room">{{ getLesson(day, slot.id).room || 'Ауд.' }}</div>
                <button class="remove-btn" @click.stop="removeLesson(day, slot.id)">
                  <i class="fas fa-times"></i>
                </button>
              </div>
              <div v-else class="empty-slot">
                +
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Модальное окно выбора предмета -->
    <div v-if="showSelector" class="modal-overlay" @click.self="showSelector = false">
      <div class="modal-content">
        <h3>Выберите предмет</h3>
        <div class="modal-course-list">
          <div 
            v-for="course in availableCourses" 
            :key="course.id"
            class="modal-course-item"
            @click="placeCourse(selectedDay, selectedSlot, course)"
          >
            <div class="modal-course-name">{{ course.name }}</div>
            <div class="modal-course-teacher">{{ course.teacher }}</div>
            <div class="modal-course-credits">{{ course.credits }} кр.</div>
          </div>
          
          <div v-if="availableCourses.length === 0" class="modal-empty">
            Нет доступных предметов
          </div>
        </div>
        <button class="close-btn" @click="showSelector = false">Закрыть</button>
      </div>
    </div>

    <!-- Кнопка сохранения -->
    <div class="builder-footer">
      <button class="save-btn" @click="saveSchedule">
        <i class="fas fa-save"></i> Сохранить расписание
      </button>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'

export default {
  name: 'ScheduleBuilder',

  props: {
    selectedCourses: {
      type: Array,
      required: true
    },
    initialSchedule: {
      type: Object,
      default: () => ({})
    }
  },

  emits: ['update-schedule'],

  setup(props, { emit }) {
    const days = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота']
    
    const timeSlots = [
      { id: 1, time: '08:00 - 09:30' },
      { id: 2, time: '09:40 - 11:10' },
      { id: 3, time: '11:20 - 12:50' },
      { id: 4, time: '13:00 - 14:30' },
      { id: 5, time: '14:40 - 16:10' },
      { id: 6, time: '16:20 - 17:50' }
    ]

    // Локальное расписание
    const localSchedule = ref(JSON.parse(JSON.stringify(props.initialSchedule || {})))
    const showSelector = ref(false)
    const selectedDay = ref('')
    const selectedSlot = ref(null)

    // Предметы, которые еще не в расписании
    const availableCourses = computed(() => {
      // Собираем ID предметов, которые уже в расписании
      const scheduledIds = new Set()
      Object.values(localSchedule.value).forEach(daySlots => {
        Object.values(daySlots).forEach(lesson => {
          if (lesson) scheduledIds.add(lesson.id)
        })
      })
      
      // Возвращаем только те, которых нет в расписании
      return props.selectedCourses.filter(c => !scheduledIds.has(c.id))
    })

    // Получить предмет в ячейке
    const getLesson = (day, slotId) => {
      return localSchedule.value[day]?.[slotId]
    }

    // Drag & Drop
    const onDragStart = (event, course) => {
      event.dataTransfer.setData('text/plain', JSON.stringify(course))
    }

    const onDrop = (event, day, slotId) => {
      const course = JSON.parse(event.dataTransfer.getData('text/plain'))
      placeCourse(day, slotId, course)
    }

    // Разместить предмет
    const placeCourse = (day, slotId, course) => {
      // Проверяем, не занято ли время
      if (localSchedule.value[day]?.[slotId]) {
        alert('Это время уже занято')
        return
      }

      // Проверяем, нет ли уже этого предмета в другой день
      const isPlaced = Object.values(localSchedule.value).some(daySlots =>
        Object.values(daySlots).some(lesson => lesson?.id === course.id)
      )
      
      if (isPlaced) {
        alert('Этот предмет уже добавлен в расписание')
        return
      }

      // Добавляем предмет
      if (!localSchedule.value[day]) {
        localSchedule.value[day] = {}
      }
      
      localSchedule.value[day][slotId] = {
        id: course.id,
        name: course.name,
        teacher: course.teacher,
        room: course.room || 'Аудитория',
        type: course.type || 'Лекция',
        time: timeSlots.find(s => s.id === slotId)?.time
      }
      
      showSelector.value = false
    }

    // Удалить предмет
    const removeLesson = (day, slotId) => {
      if (confirm('Удалить предмет из расписания?')) {
        delete localSchedule.value[day][slotId]
        if (Object.keys(localSchedule.value[day]).length === 0) {
          delete localSchedule.value[day]
        }
      }
    }

    // Открыть модалку выбора
    const openCourseSelector = (day, slotId) => {
      if (!localSchedule.value[day]?.[slotId]) {
        selectedDay.value = day
        selectedSlot.value = slotId
        showSelector.value = true
      }
    }

    // Сохранить расписание
    const saveSchedule = () => {
      emit('update-schedule', localSchedule.value)
      alert('Расписание сохранено!')
    }

    return {
      days,
      timeSlots,
      availableCourses,
      showSelector,
      selectedDay,
      selectedSlot,
      getLesson,
      onDragStart,
      onDrop,
      placeCourse,
      removeLesson,
      openCourseSelector,
      saveSchedule
    }
  }
}
</script>

<style scoped>
.schedule-builder {
  background: white;
  border-radius: 20px;
  padding: 30px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.builder-header {
  margin-bottom: 30px;
}

.builder-header h2 {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #2c3e50;
  font-size: 1.8em;
  margin-bottom: 10px;
}

.builder-header .info {
  color: #666;
  font-size: 1.1em;
}

.builder-content {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 30px;
}

/* Левая колонка - доступные предметы */
.available-courses {
  background: #f8f9fa;
  border-radius: 15px;
  padding: 20px;
}

.available-courses h3 {
  color: #2c3e50;
  margin-bottom: 20px;
  font-size: 1.2em;
}

.courses-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 500px;
  overflow-y: auto;
}

.course-item {
  background: white;
  padding: 15px;
  border-radius: 10px;
  border: 2px solid #e1e5eb;
  cursor: grab;
  transition: all 0.3s;
}

.course-item:hover {
  border-color: #667eea;
  transform: translateX(5px);
  box-shadow: 0 5px 15px rgba(0,0,0,0.1);
}

.course-item:active {
  cursor: grabbing;
}

.course-name {
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 5px;
}

.course-teacher {
  font-size: 0.9em;
  color: #666;
  margin-bottom: 5px;
}

.course-credits {
  font-size: 0.85em;
  color: #f093fb;
  font-weight: 600;
}

.empty-list {
  text-align: center;
  padding: 40px 20px;
  color: #999;
}

.empty-list i {
  font-size: 48px;
  margin-bottom: 10px;
  opacity: 0.3;
}

/* Правая колонка - расписание */
.schedule-grid-container {
  overflow-x: auto;
}

.schedule-grid {
  min-width: 800px;
}

.grid-header {
  display: grid;
  grid-template-columns: 120px repeat(6, 1fr);
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 10px 10px 0 0;
  overflow: hidden;
}

.time-cell, .day-cell {
  padding: 15px;
  text-align: center;
  font-weight: 600;
  border-right: 1px solid rgba(255,255,255,0.1);
}

.time-cell {
  background: rgba(0,0,0,0.1);
}

.grid-row {
  display: grid;
  grid-template-columns: 120px repeat(6, 1fr);
  border-bottom: 1px solid #e1e5eb;
  background: white;
}

.grid-row:hover {
  background: #f8f9fa;
}

.slot-cell {
  min-height: 100px;
  border-right: 1px solid #e1e5eb;
  padding: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.slot-cell:hover {
  background: rgba(102, 126, 234, 0.05);
}

.slot-cell.has-lesson:hover {
  background: rgba(245, 87, 108, 0.05);
}

.empty-slot {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ccc;
  font-size: 24px;
  font-weight: 300;
}

.placed-lesson {
  background: #e8f0fe;
  border-left: 4px solid #667eea;
  padding: 10px;
  border-radius: 8px;
  position: relative;
  height: 100%;
}

.lesson-name {
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 5px;
  font-size: 0.95em;
  padding-right: 25px;
}

.lesson-teacher {
  font-size: 0.85em;
  color: #666;
  margin-bottom: 3px;
}

.lesson-room {
  font-size: 0.8em;
  color: #f093fb;
}

.remove-btn {
  position: absolute;
  top: 5px;
  right: 5px;
  width: 24px;
  height: 24px;
  border: none;
  background: #f5576c;
  color: white;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  opacity: 0;
  transition: opacity 0.3s;
}

.placed-lesson:hover .remove-btn {
  opacity: 1;
}

.remove-btn:hover {
  transform: scale(1.1);
}

/* Модальное окно */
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
  padding: 30px;
  max-width: 500px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
}

.modal-content h3 {
  color: #2c3e50;
  margin-bottom: 20px;
  font-size: 1.5em;
}

.modal-course-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 20px;
}

.modal-course-item {
  padding: 15px;
  border: 2px solid #e1e5eb;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s;
}

.modal-course-item:hover {
  border-color: #667eea;
  background: #f8f9fa;
}

.modal-course-name {
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 5px;
}

.modal-course-teacher {
  font-size: 0.9em;
  color: #666;
  margin-bottom: 3px;
}

.modal-course-credits {
  font-size: 0.85em;
  color: #f093fb;
}

.modal-empty {
  text-align: center;
  padding: 30px;
  color: #999;
  font-size: 1.1em;
}

.close-btn {
  width: 100%;
  padding: 12px;
  border: none;
  background: #f8f9fa;
  border-radius: 10px;
  cursor: pointer;
  font-size: 1em;
  color: #666;
  transition: all 0.3s;
}

.close-btn:hover {
  background: #e1e5eb;
}

/* Футер */
.builder-footer {
  margin-top: 30px;
  text-align: right;
}

.save-btn {
  padding: 15px 40px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
  color: white;
  font-size: 1.1em;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.save-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(67, 233, 123, 0.3);
}

/* Адаптивность */
@media (max-width: 1024px) {
  .builder-content {
    grid-template-columns: 1fr;
  }
  
  .available-courses {
    max-height: 300px;
  }
  
  .courses-list {
    max-height: 200px;
  }
}

@media (max-width: 768px) {
  .schedule-builder {
    padding: 20px;
  }
  
  .builder-header h2 {
    font-size: 1.5em;
  }
  
  .time-cell, .day-cell {
    padding: 10px;
    font-size: 0.9em;
  }
  
  .slot-cell {
    min-height: 80px;
  }
}
</style>