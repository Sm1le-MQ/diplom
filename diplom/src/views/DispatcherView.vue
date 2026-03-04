<!-- src/views/DispatcherView.vue -->
<template>
  <MainLayout
    :user-name="'Диспетчер учебного процесса'"
    :user-role="'Администратор системы'"
    :user-avatar="'Д'"
    :user-avatar-bg="'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'"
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
            <h2 class="card-title"><i class="fas fa-home"></i> Обзор системы</h2>
          </div>
          
          <div class="stats-grid">
            <div class="stat-card" style="border-top-color: #667eea;">
              <div class="stat-icon" style="color: #667eea;">
                <i class="fas fa-user-graduate"></i>
              </div>
              <div class="stat-value">850</div>
              <div>Студентов</div>
            </div>
            <div class="stat-card" style="border-top-color: #43e97b;">
              <div class="stat-icon" style="color: #43e97b;">
                <i class="fas fa-chalkboard-teacher"></i>
              </div>
              <div class="stat-value">45</div>
              <div>Преподавателей</div>
            </div>
            <div class="stat-card" style="border-top-color: #f093fb;">
              <div class="stat-icon" style="color: #f093fb;">
                <i class="fas fa-book"></i>
              </div>
              <div class="stat-value">120</div>
              <div>Курсов</div>
            </div>
            <div class="stat-card" style="border-top-color: #f5576c;">
              <div class="stat-icon" style="color: #f5576c;">
                <i class="fas fa-door-open"></i>
              </div>
              <div class="stat-value">45</div>
              <div>Аудиторий</div>
            </div>
          </div>
        </div>

        <!-- Управление доступом -->
        <div class="card">
          <div class="card-header">
            <h2 class="card-title"><i class="fas fa-lock-open"></i> Управление доступом студентов</h2>
            <div :class="['badge', store.accessSettings.isOpen ? 'badge-success' : 'badge-danger']">
              <i :class="store.accessSettings.isOpen ? 'fas fa-unlock' : 'fas fa-lock'"></i>
              {{ store.accessSettings.isOpen ? 'Доступ открыт' : 'Доступ закрыт' }}
            </div>
          </div>
          
          <div style="text-align: center; padding: 20px;">
            <div style="margin-bottom: 20px; font-size: 1.1em; color: #666;">
              {{ accessMessage }}
            </div>
            
            <button class="btn" style="font-size: 1.1em; padding: 15px 30px;" @click="toggleAccess">
              <i :class="store.accessSettings.isOpen ? 'fas fa-lock' : 'fas fa-unlock'"></i>
              {{ store.accessSettings.isOpen ? 'ЗАКРЫТЬ ДОСТУП' : 'ОТКРЫТЬ ДОСТУП' }}
            </button>
          </div>
        </div>

        <!-- Статистика по корпусам -->
        <div class="card">
          <div class="card-header">
            <h2 class="card-title"><i class="fas fa-building"></i> Занятость аудиторий</h2>
          </div>
          
          <div class="buildings-stats">
            <div class="building-card">
              <h3>Корпус А</h3>
              <div class="building-progress">
                <div class="progress-bar" style="width: 100%;">
                  <div class="progress-fill" style="width: 75%; background: #667eea;"></div>
                </div>
                <span>15/20 аудиторий занято</span>
              </div>
            </div>
            <div class="building-card">
              <h3>Корпус Б</h3>
              <div class="building-progress">
                <div class="progress-bar" style="width: 100%;">
                  <div class="progress-fill" style="width: 60%; background: #43e97b;"></div>
                </div>
                <span>12/20 аудиторий занято</span>
              </div>
            </div>
            <div class="building-card">
              <h3>Корпус Д</h3>
              <div class="building-progress">
                <div class="progress-bar" style="width: 100%;">
                  <div class="progress-fill" style="width: 40%; background: #f093fb;"></div>
                </div>
                <span>8/20 аудиторий занято</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Управление доступом -->
      <div v-if="currentSection === 'access'" class="section">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title"><i class="fas fa-lock-open"></i> Настройки доступа</h2>
          </div>
          
          <div class="form-row">
            <div class="form-group">
              <label>Дата начала доступа:</label>
              <input type="datetime-local" class="form-control" v-model="accessStart">
            </div>
            <div class="form-group">
              <label>Дата окончания доступа:</label>
              <input type="datetime-local" class="form-control" v-model="accessEnd">
            </div>
          </div>

          <div class="form-group">
            <label>Сообщение для студентов:</label>
            <textarea class="form-control" rows="3" v-model="accessMessageText" placeholder="Введите сообщение..."></textarea>
          </div>

          <div class="form-group">
            <label>Группы с доступом:</label>
            <div class="checkbox-group">
              <label v-for="group in groups" :key="group" class="checkbox-label">
                <input type="checkbox" :value="group" v-model="accessGroups">
                {{ group }}
              </label>
            </div>
          </div>

          <div style="display: flex; gap: 10px; justify-content: flex-end;">
            <button class="btn" style="background: #43e97b;" @click="saveAccessSettings">
              <i class="fas fa-save"></i> Сохранить настройки
            </button>
            <button class="btn" style="background: #f5576c;" @click="forceCloseAccess">
              <i class="fas fa-lock"></i> Закрыть доступ
            </button>
          </div>
        </div>
      </div>

      <!-- Пользователи -->
      <div v-if="currentSection === 'users'" class="section">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title"><i class="fas fa-users"></i> Управление пользователями</h2>
            <div>
              <button class="btn btn-sm" @click="showAddStudent = !showAddStudent">
                <i class="fas fa-user-plus"></i> Добавить студента
              </button>
              <button class="btn btn-sm" style="margin-left: 10px;" @click="showAddTeacher = !showAddTeacher">
                <i class="fas fa-chalkboard-teacher"></i> Добавить преподавателя
              </button>
            </div>
          </div>

          <!-- Форма добавления студента -->
          <div v-if="showAddStudent" class="form-container">
            <h4>Добавить нового студента</h4>
            <div class="form-row">
              <div class="form-group">
                <label>ФИО студента:</label>
                <input type="text" class="form-control" v-model="newStudent.name">
              </div>
              <div class="form-group">
                <label>Номер студбилета:</label>
                <input type="text" class="form-control" v-model="newStudent.id">
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Группа:</label>
                <select class="form-control" v-model="newStudent.group">
                  <option v-for="group in groups" :key="group" :value="group">{{ group }}</option>
                </select>
              </div>
              <div class="form-group">
                <label>Курс:</label>
                <input type="number" class="form-control" v-model="newStudent.course" min="1" max="4">
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Пароль:</label>
                <input type="password" class="form-control" v-model="newStudent.password">
              </div>
            </div>
            <div style="display: flex; gap: 10px; justify-content: flex-end;">
              <button class="btn btn-sm" @click="addStudent">
                <i class="fas fa-check"></i> Добавить
              </button>
              <button class="btn btn-sm" style="background: #f5576c;" @click="showAddStudent = false">
                <i class="fas fa-times"></i> Отмена
              </button>
            </div>
          </div>

          <!-- Форма добавления преподавателя -->
          <div v-if="showAddTeacher" class="form-container">
            <h4>Добавить нового преподавателя</h4>
            <div class="form-row">
              <div class="form-group">
                <label>ФИО преподавателя:</label>
                <input type="text" class="form-control" v-model="newTeacher.name">
              </div>
              <div class="form-group">
                <label>Табельный номер:</label>
                <input type="text" class="form-control" v-model="newTeacher.id">
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Кафедра:</label>
                <input type="text" class="form-control" v-model="newTeacher.department">
              </div>
              <div class="form-group">
                <label>Должность:</label>
                <input type="text" class="form-control" v-model="newTeacher.position">
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Пароль:</label>
                <input type="password" class="form-control" v-model="newTeacher.password">
              </div>
            </div>
            <div style="display: flex; gap: 10px; justify-content: flex-end;">
              <button class="btn btn-sm" @click="addTeacher">
                <i class="fas fa-check"></i> Добавить
              </button>
              <button class="btn btn-sm" style="background: #f5576c;" @click="showAddTeacher = false">
                <i class="fas fa-times"></i> Отмена
              </button>
            </div>
          </div>

          <!-- Таблица студентов -->
          <div class="users-table">
            <h4>Список студентов</h4>
            <div class="table-responsive">
              <table class="table">
                <thead>
                  <tr>
                    <th>Студент</th>
                    <th>Номер</th>
                    <th>Группа</th>
                    <th>Курс</th>
                    <th>Действия</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(student, id) in store.users.students" :key="id">
                    <td>{{ student.name }}</td>
                    <td>{{ id }}</td>
                    <td>{{ student.group }}</td>
                    <td>{{ student.course }}</td>
                    <td>
                      <button class="btn-icon small" @click="editStudent(id)">
                        <i class="fas fa-edit"></i>
                      </button>
                      <button class="btn-icon small" style="background: #f5576c;" @click="removeStudent(id)">
                        <i class="fas fa-trash"></i>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- Курсы -->
      <div v-if="currentSection === 'courses'" class="section">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title"><i class="fas fa-book"></i> Управление курсами</h2>
            <button class="btn btn-sm" @click="showAddCourse = !showAddCourse">
              <i class="fas fa-plus"></i> Добавить курс
            </button>
          </div>

          <!-- Форма добавления курса -->
          <div v-if="showAddCourse" class="form-container">
            <h4>Добавить новый курс</h4>
            <div class="form-row">
              <div class="form-group">
                <label>Название курса:</label>
                <input type="text" class="form-control" v-model="newCourse.name">
              </div>
              <div class="form-group">
                <label>Код курса:</label>
                <input type="text" class="form-control" v-model="newCourse.code">
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Кредиты:</label>
                <input type="number" class="form-control" v-model="newCourse.credits" min="1" max="6">
              </div>
              <div class="form-group">
                <label>Семестр:</label>
                <input type="number" class="form-control" v-model="newCourse.semester" min="1" max="8">
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Тип:</label>
                <select class="form-control" v-model="newCourse.type">
                  <option value="Лекция">Лекция</option>
                  <option value="Практика">Практика</option>
                  <option value="Лабораторная">Лабораторная</option>
                </select>
              </div>
              <div class="form-group">
                <label>Преподаватель:</label>
                <select class="form-control" v-model="newCourse.teacher">
                  <option v-for="(teacher, id) in store.users.teachers" :key="id" :value="id">
                    {{ teacher.name }}
                  </option>
                </select>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Аудитория:</label>
                <input type="text" class="form-control" v-model="newCourse.room" placeholder="Например: А301">
              </div>
              <div class="form-group">
                <label>Макс. студентов:</label>
                <input type="number" class="form-control" v-model="newCourse.maxStudents" min="10" max="100">
              </div>
            </div>
            <div style="display: flex; gap: 10px; justify-content: flex-end;">
              <button class="btn btn-sm" @click="addCourse">
                <i class="fas fa-check"></i> Добавить
              </button>
              <button class="btn btn-sm" style="background: #f5576c;" @click="showAddCourse = false">
                <i class="fas fa-times"></i> Отмена
              </button>
            </div>
          </div>

          <!-- Таблица курсов -->
          <div class="table-responsive">
            <table class="table">
              <thead>
                <tr>
                  <th>Код</th>
                  <th>Название</th>
                  <th>Кредиты</th>
                  <th>Семестр</th>
                  <th>Тип</th>
                  <th>Преподаватель</th>
                  <th>Аудитория</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(course, code) in store.courses" :key="code">
                  <td>{{ code }}</td>
                  <td>{{ course.name }}</td>
                  <td>{{ course.credits }}</td>
                  <td>{{ course.semester }}</td>
                  <td>
                    <span :class="['badge', getCourseTypeClass(course.type)]">
                      {{ course.type }}
                    </span>
                  </td>
                  <td>{{ getTeacherName(course.teacher) }}</td>
                  <td>{{ course.room || 'Не указано' }}</td>
                  <td>
                    <button class="btn-icon small" @click="editCourse(code)">
                      <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon small" style="background: #f5576c;" @click="removeCourse(code)">
                      <i class="fas fa-trash"></i>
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
          :user-type="'dispatcher'"
          title="Управление расписанием"
          icon="fas fa-calendar-alt"
          @lesson-click="handleLessonClick"
          @lesson-edit="handleLessonEdit"
          @lesson-delete="handleLessonDelete"
          @export="exportSchedule"
          @print="printSchedule"
        />
        
        <!-- Дополнительные элементы управления -->
        <div class="schedule-controls-panel">
          <div class="control-group">
            <h4><i class="fas fa-copy"></i> Копировать расписание</h4>
            <div class="form-row">
              <select class="form-control" v-model="copyFromGroup">
                <option value="">Выберите группу</option>
                <option v-for="group in groups" :key="group" :value="group">{{ group }}</option>
              </select>
              <select class="form-control" v-model="copyToGroup">
                <option value="">Выберите группу</option>
                <option v-for="group in groups" :key="group" :value="group">{{ group }}</option>
              </select>
              <button class="btn btn-sm" @click="copySchedule">Копировать</button>
            </div>
          </div>
          
          <div class="control-group">
            <h4><i class="fas fa-file-import"></i> Импорт/Экспорт</h4>
            <div class="button-group">
              <button class="btn btn-sm" @click="importSchedule">
                <i class="fas fa-upload"></i> Импорт из Excel
              </button>
              <button class="btn btn-sm" @click="exportSchedule">
                <i class="fas fa-download"></i> Экспорт в Excel
              </button>
              <button class="btn btn-sm" @click="printSchedule">
                <i class="fas fa-print"></i> Печать
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Отчеты -->
      <div v-if="currentSection === 'reports'" class="section">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title"><i class="fas fa-chart-bar"></i> Отчеты</h2>
          </div>

          <div class="reports-grid">
            <div class="report-card" @click="generateReport('students')">
              <div class="report-icon" style="background: #667eea;">
                <i class="fas fa-user-graduate"></i>
              </div>
              <div class="report-info">
                <h4>Отчет по студентам</h4>
                <p>Список студентов, успеваемость, посещаемость</p>
                <span class="badge badge-info">PDF</span>
              </div>
            </div>
            
            <div class="report-card" @click="generateReport('teachers')">
              <div class="report-icon" style="background: #43e97b;">
                <i class="fas fa-chalkboard-teacher"></i>
              </div>
              <div class="report-info">
                <h4>Отчет по преподавателям</h4>
                <p>Нагрузка, расписание, ставки</p>
                <span class="badge badge-success">Excel</span>
              </div>
            </div>
            
            <div class="report-card" @click="generateReport('schedule')">
              <div class="report-icon" style="background: #f093fb;">
                <i class="fas fa-calendar-alt"></i>
              </div>
              <div class="report-info">
                <h4>Расписание</h4>
                <p>Полное расписание по группам</p>
                <span class="badge badge-warning">Excel</span>
              </div>
            </div>
            
            <div class="report-card" @click="generateReport('rooms')">
              <div class="report-icon" style="background: #f5576c;">
                <i class="fas fa-door-open"></i>
              </div>
              <div class="report-info">
                <h4>Занятость аудиторий</h4>
                <p>Статистика использования аудиторий</p>
                <span class="badge badge-danger">PDF</span>
              </div>
            </div>
          </div>

          <div style="margin-top: 30px;">
            <h4>Последние сгенерированные отчеты</h4>
            <div class="table-responsive">
              <table class="table">
                <thead>
                  <tr>
                    <th>Название</th>
                    <th>Дата</th>
                    <th>Формат</th>
                    <th>Размер</th>
                    <th>Действия</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="report in recentReports" :key="report.id">
                    <td>{{ report.name }}</td>
                    <td>{{ report.date }}</td>
                    <td>{{ report.format }}</td>
                    <td>{{ report.size }}</td>
                    <td>
                      <button class="btn-icon small" @click="downloadReport(report)">
                        <i class="fas fa-download"></i>
                      </button>
                      <button class="btn-icon small" @click="viewReport(report)">
                        <i class="fas fa-eye"></i>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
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
  name: 'DispatcherView',

  components: {
    MainLayout,
    Schedule
  },

  setup() {
    const router = useRouter()
    const store = useUniversityStore()
    const notify = inject('notify')

    const currentSection = ref('main')
    const showAddStudent = ref(false)
    const showAddTeacher = ref(false)
    const showAddCourse = ref(false)
    const accessStart = ref('')
    const accessEnd = ref('')
    const accessMessageText = ref('')
    const accessGroups = ref([])
    const copyFromGroup = ref('')
    const copyToGroup = ref('')

    // Навигация
    const navItems = [
      { id: 'main', name: 'Главная', icon: 'fas fa-home' },
      { id: 'access', name: 'Управление доступом', icon: 'fas fa-lock-open' },
      { id: 'users', name: 'Пользователи', icon: 'fas fa-users' },
      { id: 'courses', name: 'Курсы', icon: 'fas fa-book' },
      { id: 'schedule', name: 'Расписание', icon: 'fas fa-calendar-alt' },
      { id: 'reports', name: 'Отчеты', icon: 'fas fa-chart-bar' }
    ]

    // Группы
    const groups = [
      'ИС-21', 'ИС-22', 'ИС-23', 'ИС-24',
      'ПИ-21', 'ПИ-22', 'ПИ-23', 'ПИ-24',
      'ВТ-21', 'ВТ-22', 'ВТ-23', 'ВТ-24'
    ]

    // Данные для форм
    const newStudent = ref({
      name: '',
      id: '',
      group: 'ИС-24',
      course: 1,
      password: ''
    })

    const newTeacher = ref({
      name: '',
      id: '',
      department: 'Информационные системы',
      position: 'Преподаватель',
      password: ''
    })

    const newCourse = ref({
      name: '',
      code: '',
      credits: 5,
      semester: 1,
      type: 'Лекция',
      teacher: '',
      room: '',
      maxStudents: 30
    })

    const recentReports = ref([
      { id: 1, name: 'Список студентов ИС-24', date: '10.09.2024', format: 'PDF', size: '2.4 MB' },
      { id: 2, name: 'Успеваемость за семестр', date: '09.09.2024', format: 'Excel', size: '1.8 MB' },
      { id: 3, name: 'Расписание занятий', date: '08.09.2024', format: 'Excel', size: '3.2 MB' },
      { id: 4, name: 'Занятость аудиторий', date: '07.09.2024', format: 'PDF', size: '1.5 MB' }
    ])

    // Computed
    const accessMessage = computed(() => {
      if (store.accessSettings.isOpen) {
        const endTime = store.accessSettings.endTime 
          ? new Date(store.accessSettings.endTime).toLocaleString('ru-RU')
          : 'не указано'
        return `✅ Доступ открыт для студентов до ${endTime}`
      }
      return '❌ Доступ к составлению ИУП закрыт для студентов'
    })

    // Методы
    const getCourseTypeClass = (type) => {
      const classes = {
        'Лекция': 'badge-lecture',
        'Практика': 'badge-practice',
        'Лабораторная': 'badge-lab'
      }
      return classes[type] || 'badge-info'
    }

    const getTeacherName = (teacherId) => {
      return store.users.teachers[teacherId]?.name || teacherId
    }

    const toggleAccess = () => {
      store.toggleStudentAccess()
      notify(
        store.accessSettings.isOpen ? '✅ Доступ открыт для студентов' : '❌ Доступ закрыт',
        store.accessSettings.isOpen ? 'success' : 'error'
      )
    }

    const saveAccessSettings = () => {
      if (accessStart.value && accessEnd.value) {
        store.setAccessTime(new Date(accessStart.value), new Date(accessEnd.value))
        notify('Настройки доступа сохранены', 'success')
      } else {
        notify('Заполните даты начала и окончания', 'error')
      }
    }

    const forceCloseAccess = () => {
      store.accessSettings.isOpen = false
      notify('Доступ принудительно закрыт', 'warning')
    }

    const addStudent = () => {
      if (!newStudent.value.name || !newStudent.value.id || !newStudent.value.password) {
        notify('Заполните все поля', 'error')
        return
      }

      store.addStudent({
        name: newStudent.value.name,
        id: newStudent.value.id,
        group: newStudent.value.group,
        course: newStudent.value.course,
        password: newStudent.value.password
      })

      notify(`Студент ${newStudent.value.name} добавлен`, 'success')
      
      newStudent.value = { name: '', id: '', group: 'ИС-24', course: 1, password: '' }
      showAddStudent.value = false
    }

    const addTeacher = () => {
      if (!newTeacher.value.name || !newTeacher.value.id || !newTeacher.value.password) {
        notify('Заполните все поля', 'error')
        return
      }

      store.addTeacher({
        name: newTeacher.value.name,
        id: newTeacher.value.id,
        department: newTeacher.value.department,
        position: newTeacher.value.position,
        password: newTeacher.value.password
      })

      notify(`Преподаватель ${newTeacher.value.name} добавлен`, 'success')
      
      newTeacher.value = { name: '', id: '', department: 'Информационные системы', position: 'Преподаватель', password: '' }
      showAddTeacher.value = false
    }

    const addCourse = () => {
      if (!newCourse.value.name || !newCourse.value.code) {
        notify('Заполните все поля', 'error')
        return
      }

      store.courses[newCourse.value.code] = {
        name: newCourse.value.name,
        credits: newCourse.value.credits,
        semester: newCourse.value.semester,
        type: newCourse.value.type,
        teacher: newCourse.value.teacher,
        room: newCourse.value.room,
        maxStudents: newCourse.value.maxStudents,
        lectures: 30,
        practices: 15
      }

      notify(`Курс ${newCourse.value.name} добавлен`, 'success')
      
      newCourse.value = { name: '', code: '', credits: 5, semester: 1, type: 'Лекция', teacher: '', room: '', maxStudents: 30 }
      showAddCourse.value = false
    }

    const editStudent = (id) => {
      notify(`Редактирование студента ${id}`, 'info')
    }

    const removeStudent = (id) => {
      if (confirm(`Удалить студента ${id}?`)) {
        store.removeStudent(id)
        notify('Студент удален', 'info')
      }
    }

    const editCourse = (code) => {
      notify(`Редактирование курса ${code}`, 'info')
    }

    const removeCourse = (code) => {
      if (confirm(`Удалить курс ${code}?`)) {
        delete store.courses[code]
        notify('Курс удален', 'info')
      }
    }

    const handleLessonClick = (lesson) => {
      notify(`Просмотр занятия: ${lesson.subject}`, 'info')
    }

    const handleLessonEdit = (lesson) => {
      notify(`Редактирование занятия: ${lesson.subject}`, 'info')
    }

    const handleLessonDelete = (lesson) => {
      notify(`Занятие удалено: ${lesson.subject}`, 'warning')
    }

    const copySchedule = () => {
      if (!copyFromGroup.value || !copyToGroup.value) {
        notify('Выберите группы для копирования', 'error')
        return
      }
      notify(`Расписание скопировано с ${copyFromGroup.value} на ${copyToGroup.value}`, 'success')
    }

    const importSchedule = () => {
      notify('Выберите файл Excel для импорта', 'info')
    }

    const exportSchedule = () => {
      notify('Расписание экспортировано в Excel', 'success')
    }

    const printSchedule = () => {
      notify('Подготовка к печати...', 'info')
    }

    const generateReport = (type) => {
      const reportNames = {
        students: 'Отчет по студентам',
        teachers: 'Отчет по преподавателям',
        schedule: 'Расписание',
        rooms: 'Занятость аудиторий'
      }
      notify(`Генерация отчета: ${reportNames[type]}`, 'success')
    }

    const downloadReport = (report) => {
      notify(`Скачивание отчета: ${report.name}`, 'info')
    }

    const viewReport = (report) => {
      notify(`Просмотр отчета: ${report.name}`, 'info')
    }

    const logout = () => {
      store.logout()
      router.push('/')
      notify('Вы вышли из системы', 'info')
    }

    onMounted(() => {
      if (!store.isAuthenticated || store.currentUserType !== 'dispatcher') {
        router.push('/')
      }

      const now = new Date()
      const nextWeek = new Date()
      nextWeek.setDate(nextWeek.getDate() + 7)

      accessStart.value = now.toISOString().slice(0, 16)
      accessEnd.value = nextWeek.toISOString().slice(0, 16)
      accessGroups.value = [...groups]
    })

    return {
      currentSection,
      navItems,
      store,
      showAddStudent,
      showAddTeacher,
      showAddCourse,
      accessStart,
      accessEnd,
      accessMessageText,
      accessGroups,
      copyFromGroup,
      copyToGroup,
      groups,
      newStudent,
      newTeacher,
      newCourse,
      recentReports,
      accessMessage,
      getCourseTypeClass,
      getTeacherName,
      toggleAccess,
      saveAccessSettings,
      forceCloseAccess,
      addStudent,
      addTeacher,
      addCourse,
      editStudent,
      removeStudent,
      editCourse,
      removeCourse,
      handleLessonClick,
      handleLessonEdit,
      handleLessonDelete,
      copySchedule,
      importSchedule,
      exportSchedule,
      printSchedule,
      generateReport,
      downloadReport,
      viewReport,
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

.buildings-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

.building-card {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 10px;
}

.building-card h3 {
  margin-bottom: 15px;
  color: #2c3e50;
}

.building-progress {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.building-progress span {
  font-size: 0.9em;
  color: #666;
}

.form-container {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 10px;
  margin-bottom: 30px;
}

.form-container h4 {
  margin-bottom: 15px;
  color: #2c3e50;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 15px;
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

.checkbox-group {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  gap: 10px;
  padding: 10px;
  background: white;
  border-radius: 8px;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 0.9em;
  color: #666;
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
  padding: 8px 15px;
  font-size: 0.9em;
}

.btn-icon {
  width: 32px;
  height: 32px;
  border: none;
  background: #f8f9fa;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.3s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin: 0 2px;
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

.badge-danger {
  background: rgba(220, 53, 69, 0.1);
  color: #721c24;
}

.badge-info {
  background: rgba(23, 162, 184, 0.1);
  color: #0c5460;
}

.badge-warning {
  background: rgba(255, 193, 7, 0.1);
  color: #856404;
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

.progress-bar {
  height: 8px;
  background: #e1e5eb;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  transition: width 0.3s;
}

.schedule-controls-panel {
  margin-top: 20px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 20px;
}

.control-group {
  background: white;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.control-group h4 {
  margin-bottom: 15px;
  color: #2c3e50;
  display: flex;
  align-items: center;
  gap: 8px;
}

.button-group {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.reports-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

.report-card {
  display: flex;
  gap: 15px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s;
}

.report-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.report-icon {
  width: 50px;
  height: 50px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 24px;
}

.report-info {
  flex: 1;
}

.report-info h4 {
  margin-bottom: 5px;
  color: #2c3e50;
}

.report-info p {
  color: #666;
  font-size: 0.9em;
  margin-bottom: 10px;
}

.users-table h4 {
  margin: 20px 0 15px;
  color: #2c3e50;
}

@media (max-width: 768px) {
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .buildings-stats {
    grid-template-columns: 1fr;
  }
  
  .reports-grid {
    grid-template-columns: 1fr;
  }
  
  .schedule-controls-panel {
    grid-template-columns: 1fr;
  }
  
  .checkbox-group {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>