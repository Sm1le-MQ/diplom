<!-- src/views/TeacherView.vue -->
<template>
  <MainLayout
    :user-name="user.name"
    :user-role="`${user.position} | ${user.department}`"
    :user-avatar="userAvatar"
    :user-avatar-bg="'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'"
    :nav-items="navItems"
    :current-section="currentSection"
    @navigate="currentSection = $event"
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
              <div class="stat-value">{{ teacherCourses.length }}</div>
              <div>Ведет курсов</div>
            </div>
            <div class="stat-card" style="border-top-color: #43e97b;">
              <div class="stat-icon" style="color: #43e97b;">
                <i class="fas fa-users"></i>
              </div>
              <div class="stat-value">{{ totalStudents }}</div>
              <div>Студентов</div>
            </div>
            <div class="stat-card" style="border-top-color: #f093fb;">
              <div class="stat-icon" style="color: #f093fb;">
                <i class="fas fa-tasks"></i>
              </div>
              <div class="stat-value">{{ tasks.length }}</div>
              <div>Заданий на проверку</div>
            </div>
            <div class="stat-card" style="border-top-color: #f5576c;">
              <div class="stat-icon" style="color: #f5576c;">
                <i class="fas fa-calendar-alt"></i>
              </div>
              <div class="stat-value">{{ todayLessons.length }}</div>
              <div>Пары сегодня</div>
            </div>
          </div>
        </div>

        <!-- Сегодняшние занятия -->
        <div class="card">
          <div class="card-header">
            <h2 class="card-title"><i class="fas fa-calendar-day"></i> Сегодняшние занятия</h2>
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
                  <span><i class="fas fa-users"></i> {{ lesson.group }}</span>
                  <span><i class="fas fa-door-open"></i> {{ lesson.room }}</span>
                  <span><i class="fas fa-tag"></i> {{ lesson.type }}</span>
                </div>
              </div>
              <div v-if="lesson.status" class="current-badge">{{ lesson.status }}</div>
            </div>
          </div>
        </div>

        <!-- Задания на проверку -->
        <div class="card">
          <div class="card-header">
            <h2 class="card-title"><i class="fas fa-tasks"></i> Задания на проверку</h2>
          </div>
          
          <div class="table-responsive">
            <table class="table">
              <thead>
                <tr>
                  <th>Курс</th>
                  <th>Задание</th>
                  <th>Группа</th>
                  <th>Студентов</th>
                  <th>Срок</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="task in tasks" :key="task.id">
                  <td>{{ task.course }}</td>
                  <td>{{ task.task }}</td>
                  <td>{{ task.group }}</td>
                  <td>{{ task.submitted }}/{{ task.total }}</td>
                  <td>{{ task.deadline }}</td>
                  <td>
                    <button class="btn btn-sm" @click="checkTask(task)">
                      <i class="fas fa-check"></i> Проверить
                    </button>
                  </td>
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
            <div class="badge badge-success">{{ teacherCourses.length }} курса</div>
          </div>
          
          <div class="course-grid">
            <div v-for="course in teacherCourses" :key="course.id" class="course-card">
              <div style="display: flex; justify-content: space-between; align-items: start;">
                <h4>{{ course.name }}</h4>
                <span class="badge" :class="course.type === 'Лекция' ? 'badge-lecture' : 'badge-practice'">
                  {{ course.type }}
                </span>
              </div>
              <p style="color: #666; margin: 10px 0;">{{ course.group }} | {{ course.students }} студентов</p>
              <div style="color: #666; margin-top: 15px;">
                <div><i class="fas fa-calendar"></i> {{ course.schedule }}</div>
                <div><i class="fas fa-door-open"></i> {{ course.room }}</div>
                <div><i class="fas fa-clock"></i> {{ course.credits }} кредитов</div>
              </div>
              <div style="margin-top: 15px; display: flex; gap: 10px;">
                <button class="btn btn-sm" style="flex: 1;" @click="viewStudents(course)">
                  <i class="fas fa-users"></i> Студенты
                </button>
                <button class="btn btn-sm" style="flex: 1; background: #43e97b;" @click="viewTasks(course)">
                  <i class="fas fa-tasks"></i> Задания
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Журнал оценок -->
      <div v-if="currentSection === 'grades'" class="section">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title"><i class="fas fa-chart-line"></i> Журнал оценок</h2>
            <div>
              <select class="form-control" style="width: 300px;" v-model="selectedCourse">
                <option v-for="course in teacherCourses" :key="course.id" :value="course.id">
                  {{ course.name }} - {{ course.group }}
                </option>
              </select>
            </div>
          </div>
          
          <div class="table-responsive">
            <table class="table">
              <thead>
                <tr>
                  <th>Студент</th>
                  <th>Лекции</th>
                  <th>Практики</th>
                  <th>ЛР #1</th>
                  <th>ЛР #2</th>
                  <th>Рубеж 1</th>
                  <th>Рубеж 2</th>
                  <th>Итог</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="student in gradebook" :key="student.id">
                  <td>{{ student.name }}</td>
                  <td><input type="number" class="form-control" v-model="student.lectures" style="width: 60px;"></td>
                  <td><input type="number" class="form-control" v-model="student.practices" style="width: 60px;"></td>
                  <td><input type="number" class="form-control" v-model="student.lab1" style="width: 60px;"></td>
                  <td><input type="number" class="form-control" v-model="student.lab2" style="width: 60px;"></td>
                  <td><input type="number" class="form-control" v-model="student.midterm1" style="width: 60px;"></td>
                  <td><input type="number" class="form-control" v-model="student.midterm2" style="width: 60px;"></td>
                  <td><strong>{{ calculateFinal(student) }}</strong></td>
                  <td>
                    <button class="btn btn-sm" @click="saveGrade(student)">
                      <i class="fas fa-save"></i>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Расписание -->
      <div v-if="currentSection === 'schedule'" class="section">
        <Schedule 
          :user-type="'teacher'"
          :user-id="user.id"
          title="Расписание преподавателя"
          icon="fas fa-chalkboard-teacher"
          @lesson-click="handleLessonClick"
          @schedule-updated="handleScheduleUpdate"
        />
      </div>

      <!-- Студенты -->
      <div v-if="currentSection === 'students'" class="section">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title"><i class="fas fa-users"></i> Студенты</h2>
            <div>
              <input type="text" class="form-control" placeholder="Поиск по имени..." style="width: 250px;" v-model="studentSearch">
            </div>
          </div>
          
          <div class="table-responsive">
            <table class="table">
              <thead>
                <tr>
                  <th>ФИО</th>
                  <th>Группа</th>
                  <th>Курс</th>
                  <th>Средний балл</th>
                  <th>Посещаемость</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="student in filteredStudents" :key="student.id">
                  <td>{{ student.name }}</td>
                  <td>{{ student.group }}</td>
                  <td>{{ student.course }}</td>
                  <td>
                    <span class="badge" :class="getGpaClass(student.gpa)">{{ student.gpa }}</span>
                  </td>
                  <td>
                    <div class="progress-bar" style="width: 100px;">
                      <div class="progress-fill" :style="{ width: student.attendance + '%' }"></div>
                    </div>
                    <span style="margin-left: 10px;">{{ student.attendance }}%</span>
                  </td>
                  <td>
                    <button class="btn btn-sm" @click="viewStudentDetails(student)">
                      <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-sm" style="margin-left: 5px;" @click="messageStudent(student)">
                      <i class="fas fa-envelope"></i>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Профиль -->
      <div v-if="currentSection === 'profile'" class="section">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title"><i class="fas fa-user"></i> Профиль преподавателя</h2>
          </div>
          
          <div class="form-row">
            <div style="text-align: center;">
              <div class="user-avatar" style="width: 100px; height: 100px; font-size: 36px; margin: 0 auto 20px; background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);">
                {{ userAvatar }}
              </div>
              <button class="btn btn-sm" @click="changePhoto">
                <i class="fas fa-camera"></i> Сменить фото
              </button>
            </div>
            
            <div>
              <div class="form-group">
                <label>ФИО:</label>
                <input type="text" class="form-control" v-model="profile.name">
              </div>
              <div class="form-group">
                <label>Должность:</label>
                <input type="text" class="form-control" v-model="profile.position">
              </div>
              <div class="form-group">
                <label>Кафедра:</label>
                <input type="text" class="form-control" v-model="profile.department">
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
import { ref, computed, onMounted, inject } from 'vue'
import { useRouter } from 'vue-router'
import { useUniversityStore } from '../stores/universityStore'
import MainLayout from '../components/layout/MainLayout.vue'
import Schedule from '../components/Schedule.vue'

export default {
  name: 'TeacherView',

  components: {
    MainLayout,
    Schedule
  },

  setup() {
    const router = useRouter()
    const store = useUniversityStore()
    const notify = inject('notify')

    const currentSection = ref('main')
    const selectedCourse = ref('')
    const studentSearch = ref('')

    const user = computed(() => store.currentUser)
    const userAvatar = computed(() => {
      return user.value?.avatar || user.value?.name?.charAt(0) || 'Б'
    })

    // Навигация
    const navItems = [
      { id: 'main', name: 'Главная', icon: 'fas fa-home' },
      { id: 'courses', name: 'Мои курсы', icon: 'fas fa-book-open', badge: 4, badgeClass: 'badge-success' },
      { id: 'grades', name: 'Журнал оценок', icon: 'fas fa-chart-line' },
      { id: 'schedule', name: 'Расписание', icon: 'fas fa-calendar-alt' },
      { id: 'students', name: 'Студенты', icon: 'fas fa-users' },
      { id: 'profile', name: 'Профиль', icon: 'fas fa-user' }
    ]

    // Данные
    const todayDate = computed(() => {
      const options = { year: 'numeric', month: 'long', day: 'numeric' }
      return new Date().toLocaleDateString('ru-RU', options)
    })

    const todayLessons = ref([
      {
        id: 1,
        time: '08:00 - 08:50',
        subject: 'Программирование',
        group: 'ИС-24',
        room: 'А301',
        type: 'Лекция',
        status: 'Через 10 мин'
      },
      {
        id: 2,
        time: '09:00 - 09:50',
        subject: 'Программирование',
        group: 'ИС-24',
        room: 'А301',
        type: 'Лекция'
      },
      {
        id: 3,
        time: '10:00 - 10:50',
        subject: 'Алгоритмы',
        group: 'ИС-23',
        room: 'Б204',
        type: 'Практика'
      }
    ])

    const tasks = ref([
      {
        id: 1,
        course: 'Программирование',
        task: 'Лабораторная работа #3',
        group: 'ИС-24',
        submitted: 15,
        total: 30,
        deadline: '12.09.2024'
      },
      {
        id: 2,
        course: 'Алгоритмы',
        task: 'Контрольная работа',
        group: 'ИС-23',
        submitted: 28,
        total: 28,
        deadline: '10.09.2024'
      }
    ])

    const teacherCourses = ref([
      {
        id: 1,
        name: 'Программирование',
        group: 'ИС-24',
        students: 30,
        schedule: 'Пн 08:00-09:50, Чт 10:00-11:50',
        room: 'А301/Б204',
        type: 'Лекция',
        credits: 5
      },
      {
        id: 2,
        name: 'Алгоритмы',
        group: 'ИС-23',
        students: 28,
        schedule: 'Вт 10:00-11:50, Пт 08:00-09:50',
        room: 'Б204',
        type: 'Практика',
        credits: 4
      },
      {
        id: 3,
        name: 'Web-технологии',
        group: 'ПИ-24',
        students: 25,
        schedule: 'Ср 08:00-09:50, Пт 10:00-11:50',
        room: 'А405/Б308',
        type: 'Лабораторная',
        credits: 5
      },
      {
        id: 4,
        name: 'Базы данных',
        group: 'ИС-22',
        students: 32,
        schedule: 'Чт 08:00-09:50, Сб 10:00-11:50',
        room: 'Б301/Б308',
        type: 'Лекция',
        credits: 5
      }
    ])

    const gradebook = ref([
      {
        id: 1,
        name: 'Жанұзақ Аян',
        lectures: 95,
        practices: 90,
        lab1: 85,
        lab2: 92,
        midterm1: 88,
        midterm2: 90
      },
      {
        id: 2,
        name: 'Иванов Иван',
        lectures: 88,
        practices: 85,
        lab1: 82,
        lab2: 86,
        midterm1: 84,
        midterm2: 87
      },
      {
        id: 3,
        name: 'Петрова Анна',
        lectures: 92,
        practices: 94,
        lab1: 90,
        lab2: 95,
        midterm1: 92,
        midterm2: 94
      }
    ])

    const students = ref([
      { id: 1, name: 'Жанұзақ Аян', group: 'ИС-24', course: 1, gpa: 4.2, attendance: 95 },
      { id: 2, name: 'Иванов Иван', group: 'ИС-24', course: 1, gpa: 3.8, attendance: 85 },
      { id: 3, name: 'Петрова Анна', group: 'ИС-24', course: 1, gpa: 4.5, attendance: 98 },
      { id: 4, name: 'Сидоров Петр', group: 'ИС-23', course: 2, gpa: 3.5, attendance: 75 },
      { id: 5, name: 'Козлова Елена', group: 'ИС-23', course: 2, gpa: 4.0, attendance: 90 }
    ])

    const profile = ref({
      name: user.value?.name || 'Бекетова Гулжанат',
      position: user.value?.position || 'Доцент',
      department: user.value?.department || 'Информационные системы',
      email: 'g.beketova@edu.kz',
      phone: '+7 777 234 5678'
    })

    // Computed
    const totalStudents = computed(() => {
      return students.value.length
    })

    const filteredStudents = computed(() => {
      if (!studentSearch.value) return students.value
      return students.value.filter(s => 
        s.name.toLowerCase().includes(studentSearch.value.toLowerCase())
      )
    })

    // Методы
    const calculateFinal = (student) => {
      const avg = (student.lectures + student.practices + student.lab1 + student.lab2 + student.midterm1 + student.midterm2) / 6
      return avg.toFixed(1)
    }

    const getGpaClass = (gpa) => {
      if (gpa >= 4.0) return 'badge-success'
      if (gpa >= 3.0) return 'badge-info'
      return 'badge-warning'
    }

    const checkTask = (task) => {
      notify(`Проверка задания: ${task.task}`, 'info')
    }

    const viewStudents = (course) => {
      notify(`Список студентов курса ${course.name}`, 'info')
    }

    const viewTasks = (course) => {
      notify(`Задания курса ${course.name}`, 'info')
    }

    const saveGrade = (student) => {
      notify(`Оценки для ${student.name} сохранены`, 'success')
    }

    const handleLessonClick = (lesson) => {
      notify(`Занятие: ${lesson.subject} (${lesson.group})`, 'info')
    }

    const handleScheduleUpdate = ({ week }) => {
      console.log('Неделя изменена:', week)
    }

    const viewStudentDetails = (student) => {
      notify(`Детальная информация о студенте ${student.name}`, 'info')
    }

    const messageStudent = (student) => {
      notify(`Отправка сообщения ${student.name}`, 'info')
    }

    const changePhoto = () => {
      notify('Функция смены фото', 'info')
    }

    const saveProfile = () => {
      notify('Профиль обновлен', 'success')
    }

    const logout = () => {
      store.logout()
      router.push('/')
      notify('Вы вышли из системы', 'info')
    }

    onMounted(() => {
      if (!store.isAuthenticated || store.currentUserType !== 'teacher') {
        router.push('/')
      }
      if (teacherCourses.value.length > 0) {
        selectedCourse.value = teacherCourses.value[0].id
      }
    })

    return {
      currentSection,
      navItems,
      user,
      userAvatar,
      selectedCourse,
      studentSearch,
      todayDate,
      todayLessons,
      tasks,
      teacherCourses,
      gradebook,
      filteredStudents,
      profile,
      totalStudents,
      calculateFinal,
      getGpaClass,
      checkTask,
      viewStudents,
      viewTasks,
      saveGrade,
      handleLessonClick,
      handleScheduleUpdate,
      viewStudentDetails,
      messageStudent,
      changePhoto,
      saveProfile,
      logout
    }
  }
}
</script>

<style scoped>
.section {
  width: 100%;
}

.card {
  background: white;
  border-radius: 15px;
  padding: 25px;
  margin-bottom: 25px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.08);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #eee;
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
}

.lesson-details span {
  display: flex;
  align-items: center;
  gap: 5px;
}

.current-badge {
  background: #ff9f43;
  color: white;
  padding: 5px 15px;
  border-radius: 20px;
  font-size: 0.9em;
  font-weight: 500;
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

.course-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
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
}

.badge-lecture {
  background: rgba(102, 126, 234, 0.1);
  color: #667eea;
}

.badge-practice {
  background: rgba(67, 233, 123, 0.1);
  color: #43e97b;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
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

.btn-sm {
  padding: 5px 10px;
  font-size: 0.9em;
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

.badge-info {
  background: rgba(23, 162, 184, 0.1);
  color: #0c5460;
}

.badge-warning {
  background: rgba(255, 193, 7, 0.1);
  color: #856404;
}

.progress-bar {
  height: 8px;
  background: #e1e5eb;
  border-radius: 4px;
  overflow: hidden;
  display: inline-block;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
  transition: width 0.3s;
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

@media (max-width: 768px) {
  .today-lesson {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .lesson-details {
    flex-wrap: wrap;
    gap: 10px;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .course-grid {
    grid-template-columns: 1fr;
  }
}
</style>