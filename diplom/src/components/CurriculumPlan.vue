<template>
  <div class="curriculum-plan">
    <div class="card">
      <div class="card-header">
        <h2 class="card-title">
          <i :class="icon"></i> {{ title }}
        </h2>
        <div v-if="showAccessControl" class="access-control">
          <div :class="['badge', accessSettings.isOpen ? 'badge-success' : 'badge-danger']">
            <i :class="accessSettings.isOpen ? 'fas fa-unlock' : 'fas fa-lock'"></i>
            {{ accessSettings.isOpen ? 'Доступ открыт' : 'Доступ закрыт' }}
          </div>
        </div>
      </div>

      <!-- Прогресс выполнения учебного плана -->
      <div v-if="showProgress" class="progress-section">
        <div class="progress-label">
          <span>Прогресс выполнения учебного плана</span>
          <span>{{ completedCredits }} / {{ totalCredits }} кредитов ({{ progressPercentage }}%)</span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: progressPercentage + '%' }"></div>
        </div>
      </div>

      <!-- Вкладки семестров -->
      <div v-if="showSemesters" class="curriculum-tabs">
        <button 
          v-for="semester in semesters" 
          :key="semester.id"
          class="curriculum-tab" 
          :class="{ active: currentSemester === semester.id }"
          @click="currentSemester = semester.id"
        >
          {{ semester.name }}
        </button>
      </div>

      <!-- Фильтры для студента -->
      <div v-if="userType === 'student' && showFilters" class="filters">
        <div class="form-row">
          <div class="form-group">
            <label>Тип курса:</label>
            <select v-model="courseTypeFilter" class="form-control">
              <option value="all">Все</option>
              <option value="required">Обязательные</option>
              <option value="elective">По выбору</option>
            </select>
          </div>
          <div class="form-group">
            <label>Кредиты:</label>
            <select v-model="creditFilter" class="form-control">
              <option value="all">Все</option>
              <option value="3">3 кредита</option>
              <option value="5">5 кредитов</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Дерево учебного плана -->
      <div class="curriculum-tree">
        <div 
          v-for="semester in filteredSemesters" 
          :key="semester.id"
          class="curriculum-semester"
        >
          <div class="semester-header">
            <span>{{ semester.name }}</span>
            <span class="semester-credits">
              <i class="fas fa-credit-card"></i> 
              {{ getSemesterCredits(semester.id) }} / {{ semester.maxCredits }} кредитов
            </span>
          </div>

          <!-- Обязательные курсы -->
          <div v-if="getRequiredCourses(semester.id).length > 0" class="semester-required">
            <h4 style="margin: 15px 0 10px; color: #2c3e50;">
              <i class="fas fa-star" style="color: #ffc107;"></i> Обязательные курсы
            </h4>
            <div 
              v-for="course in getRequiredCourses(semester.id)" 
              :key="course.id"
              class="discipline-item"
              :class="{ selected: isCourseSelected(course.id, semester.id) }"
            >
              <div class="discipline-info">
                <div class="discipline-name">
                  {{ course.name }}
                  <span v-for="comp in course.competencies" :key="comp" class="competency-tag">
                    {{ comp }}
                  </span>
                </div>
                <div class="discipline-meta">
                  <i class="fas fa-user-tie"></i> {{ getTeacherName(course.teacher) }}
                  <i class="fas fa-building"></i> {{ course.room }}
                  <i class="fas fa-clock"></i> {{ course.lectures }}л + {{ course.practices }}пр
                </div>
              </div>
              <div class="discipline-credits">
                {{ course.credits }} кр.
              </div>
              <div class="discipline-actions">
                <button 
                  v-if="userType === 'student' && accessSettings.isOpen"
                  class="btn btn-sm"
                  :class="isCourseSelected(course.id, semester.id) ? 'btn-danger' : 'btn-success'"
                  @click="toggleCourseSelection(course.id, semester.id)"
                >
                  <i :class="isCourseSelected(course.id, semester.id) ? 'fas fa-minus' : 'fas fa-plus'"></i>
                  {{ isCourseSelected(course.id, semester.id) ? 'Убрать' : 'Выбрать' }}
                </button>
                <button 
                  v-if="userType === 'teacher' || userType === 'dispatcher'"
                  class="btn btn-sm"
                  @click="editCourse(course)"
                >
                  <i class="fas fa-edit"></i>
                </button>
              </div>
            </div>
          </div>

          <!-- Курсы по выбору -->
          <div v-if="getElectiveCourses(semester.id).length > 0" class="semester-elective">
            <h4 style="margin: 20px 0 10px; color: #2c3e50;">
              <i class="fas fa-hand-pointer" style="color: #43e97b;"></i> Курсы по выбору
            </h4>
            <div 
              v-for="course in getElectiveCourses(semester.id)" 
              :key="course.id"
              class="discipline-item"
              :class="{ selected: isCourseSelected(course.id, semester.id) }"
            >
              <div class="discipline-info">
                <div class="discipline-name">
                  {{ course.name }}
                  <span v-for="comp in course.competencies" :key="comp" class="competency-tag">
                    {{ comp }}
                  </span>
                </div>
                <div class="discipline-meta">
                  <i class="fas fa-user-tie"></i> {{ getTeacherName(course.teacher) }}
                  <i class="fas fa-building"></i> {{ course.room }}
                  <i class="fas fa-clock"></i> {{ course.lectures }}л + {{ course.practices }}пр
                </div>
              </div>
              <div class="discipline-credits">
                {{ course.credits }} кр.
              </div>
              <div class="discipline-actions">
                <button 
                  v-if="userType === 'student' && accessSettings.isOpen"
                  class="btn btn-sm"
                  :class="isCourseSelected(course.id, semester.id) ? 'btn-danger' : 'btn-success'"
                  @click="toggleCourseSelection(course.id, semester.id)"
                >
                  <i :class="isCourseSelected(course.id, semester.id) ? 'fas fa-minus' : 'fas fa-plus'"></i>
                  {{ isCourseSelected(course.id, semester.id) ? 'Убрать' : 'Выбрать' }}
                </button>
                <button 
                  v-if="userType === 'teacher' || userType === 'dispatcher'"
                  class="btn btn-sm"
                  @click="editCourse(course)"
                >
                  <i class="fas fa-edit"></i>
                </button>
              </div>
            </div>
          </div>

          <!-- Информация о семестре -->
          <div v-if="userType === 'student'" class="semester-summary" style="margin-top: 15px; padding: 10px; background: #f8f9fa; border-radius: 8px;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span>
                <strong>Выбрано кредитов:</strong> {{ getSelectedCredits(semester.id) }} / {{ semester.maxCredits }}
              </span>
              <span :class="getCreditStatusClass(semester.id)">
                <i :class="getCreditStatusIcon(semester.id)"></i>
                {{ getCreditStatusText(semester.id) }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Кнопки действий для диспетчера -->
      <div v-if="userType === 'dispatcher'" class="dispatcher-actions" style="margin-top: 30px; text-align: center;">
        <button class="btn" style="margin-right: 10px;" @click="saveCurriculum">
          <i class="fas fa-save"></i> Сохранить изменения
        </button>
        <button class="btn" style="background: #43e97b;" @click="publishCurriculum">
          <i class="fas fa-globe"></i> Опубликовать план
        </button>
        <button class="btn" style="background: #f093fb;" @click="exportCurriculum">
          <i class="fas fa-file-export"></i> Экспортировать
        </button>
      </div>

      <!-- Кнопка подтверждения для студента -->
      <div v-if="userType === 'student' && accessSettings.isOpen" style="margin-top: 30px; text-align: center;">
        <button 
          class="btn" 
          style="font-size: 1.2em; padding: 15px 40px;"
          @click="submitIUP"
          :disabled="!canSubmitIUP"
        >
          <i class="fas fa-check-circle"></i> Подтвердить выбор курсов
        </button>
        <p v-if="validationErrors.length > 0" style="color: #f5576c; margin-top: 10px;">
          {{ validationErrors.join(', ') }}
        </p>
      </div>
    </div>
  </div>
</template>

<script>
import { computed, ref, watch } from 'vue'
import { useUniversityStore } from '../stores/universityStore'

export default {
  name: 'CurriculumPlan',
  
  props: {
    userType: {
      type: String,
      required: true,
      validator: (value) => ['student', 'teacher', 'dispatcher'].includes(value)
    },
    studentId: {
      type: String,
      default: null
    },
    group: {
      type: String,
      default: 'ИСк-24-1'
    },
    title: {
      type: String,
      default: 'Учебный план'
    },
    icon: {
      type: String,
      default: 'fas fa-book-open'
    },
    showAccessControl: {
      type: Boolean,
      default: false
    },
    showProgress: {
      type: Boolean,
      default: true
    },
    showSemesters: {
      type: Boolean,
      default: true
    },
    showFilters: {
      type: Boolean,
      default: true
    }
  },

  emits: ['course-selected', 'course-removed', 'plan-submitted', 'plan-updated'],

  setup(props, { emit }) {
    const store = useUniversityStore()
    const currentSemester = ref(1)
    const courseTypeFilter = ref('all')
    const creditFilter = ref('all')
    const validationErrors = ref([])

    // Семестры
    const semesters = [
      { id: 1, name: '1 семестр', maxCredits: 30 },
      { id: 2, name: '2 семестр', maxCredits: 30 },
      { id: 3, name: '3 семестр', maxCredits: 25 },
      { id: 4, name: '4 семестр', maxCredits: 25 },
      { id: 5, name: '5 семестр', maxCredits: 30 },
      { id: 6, name: '6 семестр', maxCredits: 30 },
      { id: 7, name: '7 семестр', maxCredits: 25 },
      { id: 8, name: '8 семестр', maxCredits: 25 }
    ]

    // Доступы
    const accessSettings = computed(() => store.accessSettings)

    // Прогресс
    const progressData = computed(() => {
      if (props.studentId) {
        return store.getStudentProgress(props.studentId)
      }
      return { total: 0, completed: 0, percentage: 0 }
    })

    const totalCredits = computed(() => progressData.value.total)
    const completedCredits = computed(() => progressData.value.completed)
    const progressPercentage = computed(() => Math.round(progressData.value.percentage))

    // Фильтрованные семестры
    const filteredSemesters = computed(() => {
      if (props.showSemesters) {
        return semesters.filter(s => s.id === currentSemester.value)
      }
      return semesters
    })

    // Получение курсов по семестру
    const getCoursesBySemester = (semester, type = 'all') => {
      return store.getSemesterCourses(semester, type)
    }

    const getRequiredCourses = (semester) => {
      let courses = getCoursesBySemester(semester, 'required')
      
      // Применяем фильтры
      if (courseTypeFilter.value !== 'all') {
        courses = courses.filter(c => c.type === (courseTypeFilter.value === 'required' ? 'Обязательный' : 'По выбору'))
      }
      if (creditFilter.value !== 'all') {
        courses = courses.filter(c => c.credits === parseInt(creditFilter.value))
      }
      
      return courses
    }

    const getElectiveCourses = (semester) => {
      let courses = getCoursesBySemester(semester, 'elective')
      
      // Применяем фильтры
      if (courseTypeFilter.value !== 'all') {
        courses = courses.filter(c => c.type === (courseTypeFilter.value === 'required' ? 'Обязательный' : 'По выбору'))
      }
      if (creditFilter.value !== 'all') {
        courses = courses.filter(c => c.credits === parseInt(creditFilter.value))
      }
      
      return courses
    }

    // Проверка выбран ли курс
    const isCourseSelected = (courseId, semester) => {
      if (!props.studentId) return false
      const semesterKey = `2024-${semester}`
      return store.iup[props.studentId]?.[semesterKey]?.includes(courseId) || false
    }

    // Переключение выбора курса
    const toggleCourseSelection = (courseId, semester) => {
      if (!props.studentId || !accessSettings.value.isOpen) return

      const semesterKey = `2024-${semester}`
      const isSelected = isCourseSelected(courseId, semester)

      if (isSelected) {
        store.removeFromIUP(props.studentId, semesterKey, courseId)
        emit('course-removed', { courseId, semester })
      } else {
        store.addToIUP(props.studentId, semesterKey, courseId)
        emit('course-selected', { courseId, semester })
      }

      // Валидируем после изменения
      validateIUP()
    }

    // Получение имени преподавателя
    const getTeacherName = (teacherId) => {
      return store.users.teachers[teacherId]?.name || teacherId
    }

    // Подсчет кредитов за семестр
    const getSemesterCredits = (semester) => {
      if (!props.studentId) return 0
      const semesterKey = `2024-${semester}`
      return store.calculateSemesterCredits(props.studentId, semesterKey)
    }

    const getSelectedCredits = (semester) => {
      return getSemesterCredits(semester)
    }

    // Статус кредитов
    const getCreditStatusClass = (semester) => {
      const credits = getSelectedCredits(semester)
      const maxCredits = semesters.find(s => s.id === semester)?.maxCredits || 30
      
      if (credits === 0) return 'badge badge-danger'
      if (credits < 15) return 'badge badge-warning'
      if (credits <= maxCredits) return 'badge badge-success'
      return 'badge badge-danger'
    }

    const getCreditStatusIcon = (semester) => {
      const credits = getSelectedCredits(semester)
      const maxCredits = semesters.find(s => s.id === semester)?.maxCredits || 30
      
      if (credits === 0) return 'fas fa-exclamation-circle'
      if (credits < 15) return 'fas fa-exclamation-triangle'
      if (credits <= maxCredits) return 'fas fa-check-circle'
      return 'fas fa-times-circle'
    }

    const getCreditStatusText = (semester) => {
      const credits = getSelectedCredits(semester)
      const maxCredits = semesters.find(s => s.id === semester)?.maxCredits || 30
      
      if (credits === 0) return 'Не выбрано'
      if (credits < 15) return 'Мало кредитов'
      if (credits <= maxCredits) return 'Норма'
      return 'Превышение'
    }

    // Валидация ИУП
    const validateIUP = () => {
      if (!props.studentId) return
      
      const errors = []
      
      // Проверяем каждый семестр
      semesters.forEach(semester => {
        const semesterKey = `2024-${semester.id}`
        const validation = store.validateIUP(props.studentId, semesterKey)
        if (!validation.valid) {
          errors.push(...validation.errors)
        }
      })
      
      validationErrors.value = errors
    }

    const canSubmitIUP = computed(() => {
      return validationErrors.value.length === 0
    })

    // Отправка ИУП
    const submitIUP = () => {
      validateIUP()
      if (canSubmitIUP.value) {
        emit('plan-submitted', { studentId: props.studentId })
      }
    }

    // Для преподавателя/диспетчера
    const editCourse = (course) => {
      emit('plan-updated', { action: 'edit', course })
    }

    const saveCurriculum = () => {
      emit('plan-updated', { action: 'save' })
    }

    const publishCurriculum = () => {
      emit('plan-updated', { action: 'publish' })
    }

    const exportCurriculum = () => {
      emit('plan-updated', { action: 'export' })
    }

    // Следим за изменениями
    watch([courseTypeFilter, creditFilter], () => {
      // Сброс текущего семестра если нужно
    })

    return {
      currentSemester,
      courseTypeFilter,
      creditFilter,
      semesters,
      accessSettings,
      totalCredits,
      completedCredits,
      progressPercentage,
      filteredSemesters,
      validationErrors,
      canSubmitIUP,
      getRequiredCourses,
      getElectiveCourses,
      isCourseSelected,
      toggleCourseSelection,
      getTeacherName,
      getSemesterCredits,
      getSelectedCredits,
      getCreditStatusClass,
      getCreditStatusIcon,
      getCreditStatusText,
      submitIUP,
      editCourse,
      saveCurriculum,
      publishCurriculum,
      exportCurriculum
    }
  }
}
</script>

<style scoped>
.curriculum-plan {
  width: 100%;
}

.curriculum-tabs {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.curriculum-tab {
  padding: 10px 20px;
  background: #f8f9fa;
  border: 2px solid #e1e5eb;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 14px;
}

.curriculum-tab:hover {
  border-color: #667eea;
}

.curriculum-tab.active {
  border-color: #667eea;
  background: #667eea;
  color: white;
}

.curriculum-semester {
  margin-bottom: 30px;
}

.semester-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 15px 20px;
  border-radius: 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.semester-credits {
  background: rgba(255, 255, 255, 0.2);
  padding: 5px 15px;
  border-radius: 20px;
}

.discipline-item {
  background: #f8f9fa;
  border: 2px solid #e1e5eb;
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all 0.3s;
}

.discipline-item:hover {
  border-color: #667eea;
  transform: translateX(5px);
}

.discipline-item.selected {
  border-color: #43e97b;
  background: rgba(67, 233, 123, 0.05);
}

.discipline-info {
  flex: 2;
}

.discipline-name {
  font-size: 1.1em;
  font-weight: 600;
  margin-bottom: 5px;
}

.discipline-meta {
  color: #666;
  font-size: 0.9em;
}

.discipline-meta i {
  margin-right: 5px;
  margin-left: 15px;
}

.discipline-meta i:first-child {
  margin-left: 0;
}

.discipline-credits {
  background: white;
  padding: 5px 15px;
  border-radius: 20px;
  font-weight: bold;
  color: #667eea;
  border: 2px solid #667eea;
  min-width: 80px;
  text-align: center;
}

.discipline-actions {
  display: flex;
  gap: 10px;
  margin-left: 20px;
}

.btn-sm {
  padding: 8px 16px;
  font-size: 14px;
  width: auto;
}

.btn-success {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.btn-danger {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.competency-tag {
  display: inline-block;
  padding: 3px 8px;
  background: rgba(102, 126, 234, 0.1);
  border-radius: 15px;
  font-size: 0.8em;
  margin-right: 5px;
  color: #667eea;
}

.progress-section {
  margin: 20px 0;
}

.progress-label {
  display: flex;
  justify-content: space-between;
  margin-bottom: 5px;
  color: #2c3e50;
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

.filters {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 10px;
  margin-bottom: 20px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.form-group {
  margin-bottom: 0;
}

.form-control {
  width: 100%;
  padding: 10px;
  border: 2px solid #e1e5eb;
  border-radius: 8px;
  font-size: 14px;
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

.badge-warning {
  background: rgba(255, 193, 7, 0.1);
  color: #856404;
}

@media (max-width: 768px) {
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .discipline-item {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .discipline-actions {
    margin-left: 0;
    margin-top: 15px;
    width: 100%;
  }
  
  .discipline-credits {
    margin-top: 10px;
  }
}
</style>