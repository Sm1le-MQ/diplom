<!-- src/views/StudentView.vue -->
<template>
  <MainLayout
    :user-name="user.name"
    :user-role="`${user.group} | ${user.course} курс`"
    :user-avatar="userAvatar"
    :nav-items="navItems"
    :current-section="currentSection"
    @navigate="handleNavigate"
    @logout="logout"
  >
    <template #content>
      <!-- Главная -->
      <div v-if="currentSection === 'main'" class="section">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title"><i class="fas fa-home"></i> Обзор</h2>
            <div class="badge badge-success">Активный семестр: Осень 2024</div>
          </div>
          
          <div class="stats-grid">
            <div class="stat-card" style="border-top-color: #667eea;">
              <div class="stat-icon" style="color: #667eea;">
                <i class="fas fa-book"></i>
              </div>
              <div class="stat-value">{{ userCourses.length }}</div>
              <div>Активных курсов</div>
            </div>
            <div class="stat-card" style="border-top-color: #43e97b;">
              <div class="stat-icon" style="color: #43e97b;">
                <i class="fas fa-chart-line"></i>
              </div>
              <div class="stat-value">4.2</div>
              <div>Средний балл (GPA)</div>
            </div>
            <div class="stat-card" style="border-top-color: #f093fb;">
              <div class="stat-icon" style="color: #f093fb;">
                <i class="fas fa-credit-card"></i>
              </div>
              <div class="stat-value">120</div>
              <div>Кредитов набрано</div>
            </div>
            <div class="stat-card" style="border-top-color: #f5576c;">
              <div class="stat-icon" style="color: #f5576c;">
                <i class="fas fa-calendar-alt"></i>
              </div>
              <div class="stat-value">14</div>
              <div>Дней до сессии</div>
            </div>
          </div>
        </div>

        <!-- Сегодняшнее расписание -->
        <div class="card">
          <div class="card-header">
            <h2 class="card-title"><i class="fas fa-calendar-day"></i> Расписание на сегодня</h2>
            <div style="color: #666;">{{ todayDate }}</div>
          </div>
          
          <div class="today-schedule">
            <div 
              v-for="lesson in todayLessons" 
              :key="lesson.id"
              class="today-lesson"
              :class="{
                'lecture': lesson.type === 'Лекция',
                'practice': lesson.type === 'Практика',
                'lab': lesson.type === 'Лабораторная'
              }"
            >
              <div class="lesson-time-badge">{{ lesson.time }}</div>
              <div class="lesson-info">
                <div class="lesson-subject">{{ lesson.subject }}</div>
                <div class="lesson-details">
                  <span><i class="fas fa-chalkboard-teacher"></i> {{ lesson.teacher }}</span>
                  <span><i class="fas fa-door-open"></i> {{ lesson.room }}</span>
                  <span><i class="fas fa-tag"></i> {{ lesson.type }}</span>
                </div>
              </div>
              <div v-if="isCurrentLesson(lesson)" class="current-badge">
                Идет сейчас
              </div>
            </div>
            
            <div v-if="todayLessons.length === 0" class="no-lessons">
              <i class="fas fa-calendar-check"></i>
              <p>На сегодня занятий нет</p>
            </div>
          </div>
        </div>

        <!-- Ближайшие дедлайны -->
        <div class="card">
          <div class="card-header">
            <h2 class="card-title"><i class="fas fa-exclamation-circle"></i> Ближайшие дедлайны</h2>
          </div>
          
          <div class="table-responsive">
            <table class="table">
              <thead>
                <tr>
                  <th>Предмет</th>
                  <th>Задание</th>
                  <th>Срок сдачи</th>
                  <th>Статус</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="deadline in deadlines" :key="deadline.id">
                  <td>{{ deadline.subject }}</td>
                  <td>{{ deadline.task }}</td>
                  <td>{{ deadline.date }}</td>
                  <td><span :class="['badge', deadline.statusClass]">{{ deadline.status }}</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- УЧЕБНЫЙ ПЛАН (эталон) -->
      <div v-if="currentSection === 'curriculum'" class="section">
        <CurriculumPlan 
          :user-type="'student'"
          :student-id="studentId"
          :group="user.group"
          title="Учебный план специальности"
          icon="fas fa-book-open"
          :read-only="true"
        />
      </div>

      <!-- ИУП (выбор предметов) -->
      <div v-if="currentSection === 'iup'" class="section">
        <!-- Проверка доступа от диспетчера -->
        <div v-if="!isAccessOpen" class="access-blocked">
          <i class="fas fa-lock fa-4x"></i>
          <h2>Доступ закрыт</h2>
          <p>Диспетчер еще не открыл доступ к составлению ИУП</p>
          <p class="small">Обратитесь к диспетчеру для открытия доступа</p>
        </div>
        
        <div v-else-if="isIUPSubmitted" class="access-blocked success">
          <i class="fas fa-check-circle fa-4x"></i>
          <h2>ИУП уже подтвержден</h2>
          <p>Вы не можете изменить ИУП после подтверждения</p>
          <button class="btn btn-primary" @click="currentSection = 'schedule'">
            Перейти к расписанию
          </button>
        </div>
        
        <div v-else>
          <IUPConstructor 
            :student-id="studentId"
            :student-name="user.name"
            :student-group="user.group"
            :deadline="iupDeadline"
            :existing-iup="existingIUP"
            :is-submitted="isIUPSubmitted"
            @save="handleIUPSave"
            @submit="handleIUPSubmit"
            @update="handleIUPUpdate"
          />
        </div>
      </div>

      <!-- РАСПИСАНИЕ (студент делает сам вручную) -->
      <div v-if="currentSection === 'schedule'" class="section">
        <div v-if="!isIUPSubmitted" class="warning-card">
          <i class="fas fa-exclamation-triangle"></i>
          <h3>Сначала выберите предметы в ИУП</h3>
          <p>Чтобы составить расписание, нужно выбрать предметы в индивидуальном учебном плане</p>
          <button class="btn btn-primary" @click="goToIUP">
            Перейти к ИУП
          </button>
        </div>
        
        <div v-else>
          <ScheduleBuilder 
            :selected-courses="selectedCourses"
            :initial-schedule="userSchedule"
            @update-schedule="updateSchedule"
          />
        </div>
      </div>

      <!-- Успеваемость -->
      <div v-if="currentSection === 'grades'" class="section">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title"><i class="fas fa-chart-line"></i> Успеваемость</h2>
            <div>
              <span style="color: #666; margin-right: 15px;">GPA: <strong>4.2</strong></span>
              <span style="color: #666;">Всего кредитов: <strong>120</strong></span>
            </div>
          </div>
          
          <div class="table-responsive">
            <table class="table">
              <thead>
                <tr>
                  <th>Предмет</th>
                  <th>Преподаватель</th>
                  <th>Текущая</th>
                  <th>Рубеж 1</th>
                  <th>Рубеж 2</th>
                  <th>Итог</th>
                  <th>Буква</th>
                  <th>Статус</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="grade in grades" :key="grade.subject">
                  <td>{{ grade.subject }}</td>
                  <td>{{ grade.teacher }}</td>
                  <td>{{ grade.current }}</td>
                  <td>{{ grade.midterm1 }}</td>
                  <td>{{ grade.midterm2 || '-' }}</td>
                  <td>{{ grade.final }}</td>
                  <td><span :class="['badge', grade.letterClass]">{{ grade.letter }}</span></td>
                  <td><span :class="['badge', grade.statusClass]">{{ grade.status }}</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Мои курсы -->
      <div v-if="currentSection === 'courses'" class="section">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title"><i class="fas fa-book-open"></i> Мои курсы</h2>
            <div class="badge badge-success">{{ userCourses.length }} курсов</div>
          </div>
          
          <div class="course-grid">
            <div v-for="course in userCourses" :key="course.id" class="course-card">
              <div style="display: flex; justify-content: space-between; align-items: start;">
                <h4>{{ course.name }}</h4>
                <span class="badge badge-success">Активен</span>
              </div>
              <p style="color: #666; margin: 10px 0;">{{ course.teacher }}</p>
              <div style="color: #666; margin-top: 15px;">
                <div><i class="fas fa-calendar"></i> {{ course.schedule }}</div>
                <div><i class="fas fa-building"></i> {{ course.room }}</div>
                <div><i class="fas fa-chart-line"></i> Текущая оценка: {{ course.grade }}</div>
              </div>
              <div style="margin-top: 15px; display: flex; gap: 10px;">
                <button class="btn" style="flex: 1; padding: 8px;">
                  <i class="fas fa-folder-open"></i> Материалы
                </button>
                <button class="btn" style="flex: 1; padding: 8px; background: #43e97b;">
                  <i class="fas fa-tasks"></i> Задания
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Личный кабинет -->
      <div v-if="currentSection === 'profile'" class="section">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title"><i class="fas fa-user"></i> Личный кабинет</h2>
          </div>
          
          <div class="form-row">
            <div style="text-align: center;">
              <div class="user-avatar" style="width: 100px; height: 100px; font-size: 36px; margin: 0 auto 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
                {{ userAvatar }}
              </div>
              <button class="btn" style="width: auto; padding: 10px 20px;">
                <i class="fas fa-camera"></i> Сменить фото
              </button>
            </div>
            
            <div>
              <div class="form-group">
                <label>ФИО:</label>
                <input type="text" class="form-control" v-model="profile.name">
              </div>
              <div class="form-group">
                <label>Дата рождения:</label>
                <input type="date" class="form-control" v-model="profile.birthDate">
              </div>
              <div class="form-group">
                <label>Email:</label>
                <input type="email" class="form-control" v-model="profile.email">
              </div>
              <div class="form-group">
                <label>Телефон:</label>
                <input type="tel" class="form-control" v-model="profile.phone">
              </div>
              <button class="btn" style="margin-top: 20px;" @click="saveProfile">
                <i class="fas fa-save"></i> Сохранить изменения
              </button>
            </div>
          </div>
        </div>
      </div>
    </template>
  </MainLayout>
</template>

<script>
import { ref, computed, onMounted, inject, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useUniversityStore } from '../stores/universityStore'
import MainLayout from '../components/layout/MainLayout.vue'
import ScheduleBuilder from '../components/ScheduleBuilder.vue'
import IUPConstructor from '../components/IUPConstructor.vue'
import CurriculumPlan from '../components/CurriculumPlan.vue'

export default {
  name: 'StudentView',

  components: {
    MainLayout,
    ScheduleBuilder,
    IUPConstructor,
    CurriculumPlan
  },

  setup() {
    const router = useRouter()
    const store = useUniversityStore()
    const notify = inject('notify')

    const currentSection = ref('main')
    const user = computed(() => store.currentUser)
    
    const studentId = computed(() => {
      return Object.keys(store.users.students).find(
        id => store.users.students[id] === user.value
      ) || 'ST20240001'
    })

    const userAvatar = computed(() => {
      return user.value?.avatar || user.value?.name?.charAt(0) || 'А'
    })

    // Навигация
    const navItems = [
      { id: 'main', name: 'Главная', icon: 'fas fa-home' },
      { id: 'curriculum', name: 'Учебный план', icon: 'fas fa-book-open' },
      { id: 'iup', name: 'ИУП', icon: 'fas fa-clipboard-list' },
      { id: 'schedule', name: 'Расписание', icon: 'fas fa-calendar-alt' },
      { id: 'grades', name: 'Успеваемость', icon: 'fas fa-chart-line' },
      { id: 'courses', name: 'Мои курсы', icon: 'fas fa-book-open' },
      { id: 'profile', name: 'Личный кабинет', icon: 'fas fa-user' }
    ]

    // ========== ПРОВЕРКА ДОСТУПА ОТ ДИСПЕТЧЕРА ==========
    const isAccessOpen = computed(() => {
      return store.accessSettings?.isOpen || false
    })

    // ========== ДАННЫЕ ==========
    const todayDate = computed(() => {
      const options = { year: 'numeric', month: 'long', day: 'numeric' }
      return new Date().toLocaleDateString('ru-RU', options)
    })

    const todayLessons = ref([])
    const userCourses = ref([])
    const isIUPSubmitted = ref(false)
    const existingIUP = ref({})
    const userSchedule = ref({})
    const selectedCourses = ref([])

    const deadlines = ref([
      {
        id: 1,
        subject: 'Программирование',
        task: 'Лабораторная работа #3',
        date: '12.09.2024',
        status: 'Ожидает',
        statusClass: 'badge-warning'
      },
      {
        id: 2,
        subject: 'Базы данных',
        task: 'Курсовой проект',
        date: '15.09.2024',
        status: 'Срочно',
        statusClass: 'badge-danger'
      }
    ])

    const grades = ref([
      {
        subject: 'Высшая математика',
        teacher: 'Иванова М.И.',
        current: 85,
        midterm1: 88,
        midterm2: 90,
        final: 87.6,
        letter: 'A',
        letterClass: 'badge-success',
        status: 'Сдано',
        statusClass: 'badge-success'
      }
    ])

    const profile = ref({
      name: user.value?.name || 'Жанұзақ Аян',
      birthDate: user.value?.birthDate || '2005-03-15',
      email: user.value?.email || 'ayan.zhanuzak@edu.kz',
      phone: user.value?.phone || '+7 777 123 4567'
    })

    // Дедлайн
    const iupDeadline = computed(() => {
      if (store.accessSettings?.endTime) {
        return new Date(store.accessSettings.endTime)
      }
      const date = new Date()
      date.setDate(date.getDate() + 7)
      return date
    })

    // ========== МЕТОДЫ ==========
    const handleNavigate = (section) => {
      // Проверка доступа для ИУП
      if (section === 'iup' && !isAccessOpen.value) {
        notify('Доступ к ИУП закрыт диспетчером', 'error')
        return
      }
      currentSection.value = section
    }

    const goToIUP = () => {
      currentSection.value = 'iup'
    }

    const isCurrentLesson = (lesson) => {
      const now = new Date()
      const [startHour] = lesson.time.split('-')[0].split(':')
      return now.getHours() === parseInt(startHour)
    }

    // ИУП методы
    const handleIUPSave = (iupData) => {
      localStorage.setItem(`iup_draft_${studentId.value}`, JSON.stringify(iupData))
      notify('Черновик сохранен', 'success')
    }

    const handleIUPSubmit = (iupData) => {
      existingIUP.value = iupData
      isIUPSubmitted.value = true
      
      // Сохраняем выбранные курсы
      const courses = iupData[1] || []
      selectedCourses.value = courses
      userCourses.value = courses.map(c => ({
        id: c.id,
        name: c.name,
        teacher: c.teacher,
        schedule: 'Не назначено',
        room: c.room || 'Аудитория',
        grade: 0
      }))
      
      localStorage.setItem(`iup_${studentId.value}`, JSON.stringify(iupData))
      localStorage.removeItem(`iup_draft_${studentId.value}`)
      
      notify('✅ ИУП подтвержден! Теперь можете составить расписание', 'success')
    }

    const handleIUPUpdate = (iupData) => {
      localStorage.setItem(`iup_draft_${studentId.value}`, JSON.stringify(iupData))
    }

    // Расписание методы (студент делает сам)
    const updateSchedule = (newSchedule) => {
      userSchedule.value = newSchedule
      localStorage.setItem(`schedule_${studentId.value}`, JSON.stringify(newSchedule))
      
      // Обновляем сегодняшние занятия
      updateTodayLessons()
      notify('Расписание сохранено', 'success')
    }

    const updateTodayLessons = () => {
      const days = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота']
      const today = new Date().getDay()
      const todayName = days[today]
      
      if (userSchedule.value[todayName]) {
        todayLessons.value = Object.values(userSchedule.value[todayName]).map(lesson => ({
          id: lesson.id,
          time: lesson.time,
          subject: lesson.name,
          teacher: lesson.teacher,
          room: lesson.room,
          type: lesson.type
        }))
      } else {
        todayLessons.value = []
      }
    }

    const logout = () => {
      store.logout()
      router.push('/')
      notify('Вы вышли из системы', 'info')
    }

    const saveProfile = () => {
      notify('Профиль обновлен', 'success')
    }

    // Загрузка сохраненных данных
    const loadSavedData = () => {
      // Загружаем подтвержденный ИУП
      const savedIUP = localStorage.getItem(`iup_${studentId.value}`)
      if (savedIUP) {
        try {
          existingIUP.value = JSON.parse(savedIUP)
          isIUPSubmitted.value = true
          selectedCourses.value = existingIUP.value[1] || []
          
          userCourses.value = selectedCourses.value.map(c => ({
            id: c.id,
            name: c.name,
            teacher: c.teacher,
            schedule: 'Не назначено',
            room: c.room || 'Аудитория',
            grade: 0
          }))
        } catch (e) {
          console.error('Ошибка загрузки ИУП', e)
        }
      }
      
      // Загружаем черновик ИУП
      const savedDraft = localStorage.getItem(`iup_draft_${studentId.value}`)
      if (savedDraft && !isIUPSubmitted.value) {
        try {
          existingIUP.value = JSON.parse(savedDraft)
        } catch (e) {
          console.error('Ошибка загрузки черновика', e)
        }
      }
      
      // Загружаем расписание
      const savedSchedule = localStorage.getItem(`schedule_${studentId.value}`)
      if (savedSchedule) {
        try {
          userSchedule.value = JSON.parse(savedSchedule)
          updateTodayLessons()
        } catch (e) {
          console.error('Ошибка загрузки расписания', e)
        }
      }
    }

    watch(userSchedule, () => {
      updateTodayLessons()
    }, { deep: true })

    onMounted(() => {
      if (!store.isAuthenticated || store.currentUserType !== 'student') {
        router.push('/')
      }
      loadSavedData()
    })

    return {
      currentSection,
      navItems,
      user,
      studentId,
      userAvatar,
      todayDate,
      todayLessons,
      deadlines,
      grades,
      userCourses,
      profile,
      iupDeadline,
      existingIUP,
      isIUPSubmitted,
      userSchedule,
      selectedCourses,
      isAccessOpen, // Важно! Проверка доступа
      handleNavigate,
      goToIUP,
      isCurrentLesson,
      logout,
      saveProfile,
      handleIUPSave,
      handleIUPSubmit,
      handleIUPUpdate,
      updateSchedule
    }
  }
}
</script>

<style scoped>
.section {
  width: 100%;
  user-select: none;
}

.card {
  background: white;
  border-radius: 15px;
  padding: 25px;
  margin-bottom: 25px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.08);
  user-select: none;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #eee;
  user-select: none;
}

.card-title {
  font-size: 1.3em;
  color: #2c3e50;
  display: flex;
  align-items: center;
  gap: 10px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

.stat-card {
  background: white;
  padding: 20px;
  border-radius: 10px;
  text-align: center;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.08);
  border-top: 4px solid;
}

.stat-value {
  font-size: 2em;
  font-weight: bold;
  margin: 10px 0;
}

.stat-icon {
  font-size: 2em;
  margin-bottom: 10px;
}

.today-schedule {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.today-lesson {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 10px;
  border-left: 4px solid;
  position: relative;
}

.today-lesson.lecture {
  border-left-color: #667eea;
}

.today-lesson.practice {
  border-left-color: #43e97b;
}

.today-lesson.lab {
  border-left-color: #f093fb;
}

.lesson-time-badge {
  background: white;
  padding: 8px 15px;
  border-radius: 20px;
  font-weight: 600;
  color: #667eea;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
  min-width: 120px;
  text-align: center;
}

.lesson-info {
  flex: 1;
}

.lesson-subject {
  font-size: 1.1em;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 5px;
}

.lesson-details {
  display: flex;
  gap: 20px;
  color: #666;
  font-size: 0.9em;
  flex-wrap: wrap;
}

.lesson-details span {
  display: flex;
  align-items: center;
  gap: 5px;
}

.lesson-details i {
  width: 16px;
  color: #667eea;
}

.current-badge {
  background: #667eea;
  color: white;
  padding: 5px 15px;
  border-radius: 20px;
  font-size: 0.9em;
  font-weight: 500;
  white-space: nowrap;
}

.no-lessons {
  text-align: center;
  padding: 40px;
  color: #999;
}

.no-lessons i {
  font-size: 48px;
  margin-bottom: 10px;
  opacity: 0.3;
}

/* Блокировка доступа */
.access-blocked {
  text-align: center;
  padding: 80px 40px;
  background: white;
  border-radius: 20px;
  box-shadow: 0 5px 20px rgba(0,0,0,0.1);
}

.access-blocked i {
  color: #f5576c;
  margin-bottom: 30px;
}

.access-blocked.success i {
  color: #43e97b;
}

.access-blocked h2 {
  font-size: 2em;
  color: #2c3e50;
  margin-bottom: 15px;
}

.access-blocked p {
  color: #666;
  font-size: 1.2em;
  margin-bottom: 10px;
}

.access-blocked .small {
  font-size: 0.9em;
  color: #999;
}

.table-responsive {
  overflow-x: auto;
}

.table {
  width: 100%;
  border-collapse: collapse;
}

.table th {
  background: #f8f9fa;
  padding: 12px 15px;
  text-align: left;
  font-weight: 600;
  color: #2c3e50;
  border-bottom: 2px solid #e1e5eb;
}

.table td {
  padding: 12px 15px;
  border-bottom: 1px solid #e1e5eb;
}

.table tr:hover {
  background: #f8f9fa;
}

.course-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

.course-card {
  border: 2px solid #e1e5eb;
  border-radius: 10px;
  padding: 20px;
  transition: all 0.3s;
}

.course-card:hover {
  border-color: #667eea;
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  color: #2c3e50;
  font-weight: 500;
}

.form-control {
  width: 100%;
  padding: 10px;
  border: 2px solid #e1e5eb;
  border-radius: 8px;
  font-size: 14px;
  transition: border 0.3s;
}

.form-control:focus {
  outline: none;
  border-color: #667eea;
}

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
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.3);
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 15px 30px;
  font-size: 1.1em;
  margin-top: 20px;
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

.badge-danger {
  background: rgba(220, 53, 69, 0.1);
  color: #721c24;
}

.badge-info {
  background: rgba(23, 162, 184, 0.1);
  color: #0c5460;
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

.warning-card {
  background: white;
  border-radius: 15px;
  padding: 60px 40px;
  text-align: center;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.08);
}

.warning-card i {
  font-size: 80px;
  color: #f5576c;
  margin-bottom: 20px;
  opacity: 0.8;
}

.warning-card h3 {
  font-size: 1.8em;
  color: #2c3e50;
  margin-bottom: 15px;
}

.warning-card p {
  color: #666;
  margin-bottom: 30px;
  font-size: 1.1em;
}

@media (max-width: 768px) {
  .today-lesson {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .lesson-details {
    flex-direction: column;
    gap: 5px;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .current-badge {
    align-self: flex-start;
    margin-top: 10px;
  }
  
  .warning-card {
    padding: 40px 20px;
  }
  
  .warning-card h3 {
    font-size: 1.4em;
  }
}
</style>