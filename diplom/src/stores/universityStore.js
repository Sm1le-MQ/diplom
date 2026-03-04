import { defineStore } from 'pinia'

export const useUniversityStore = defineStore('university', {
  state: () => ({
    accessSettings: {
      isOpen: false,
      startTime: null,
      endTime: null,
      message: '',
      groups: []
    },
    
    users: {
      students: {
        'ST20240001': {
          password: 'password',
          name: 'Жанұзақ Аян',
          group: 'ИС-24-1',
          course: 1,
          avatar: 'А',
          email: 'ayan.zhanuzak@edu.kz',
          phone: '+7 777 123 4567',
          birthDate: '2005-03-15'
        }
      },
      teachers: {
        'T001': {
          password: 'teacher123',
          name: 'Бекетова Гулжанат',
          department: 'Информационные системы',
          position: 'Доцент',
          avatar: 'Б'
        }
      },
      dispatcher: {
        login: 'dispatcher',
        password: 'admin123',
        name: 'Диспетчер учебного процесса',
        avatar: 'Д'
      }
    },

    // ИУП деректері
    iup: {},

    currentUser: null,
    currentUserType: null
  }),

  getters: {
    isAuthenticated: (state) => !!state.currentUser,
    
    // Курстар тізімі
    courses: () => [
      { id: 1, name: 'Высшая математика', teacher: 'Иванова М.И.', credits: 5, room: 'А210', type: 'Обязательный', competencies: ['Математический анализ', 'Линейная алгебра'], lectures: 30, practices: 15 },
      { id: 2, name: 'Программирование на Python', teacher: 'Бекетова Г.Ж.', credits: 5, room: 'Б301', type: 'Обязательный', competencies: ['Основы программирования', 'Алгоритмы'], lectures: 30, practices: 15 },
      { id: 3, name: 'История Казахстана', teacher: 'Козлов И.В.', credits: 3, room: 'Д201', type: 'Обязательный', competencies: ['История', 'Культурология'], lectures: 30, practices: 15 },
      { id: 4, name: 'Английский язык', teacher: 'Сидорова А.П.', credits: 3, room: 'Д105', type: 'Обязательный', competencies: ['Английский язык'], lectures: 30, practices: 15 },
      { id: 5, name: 'Физическая культура', teacher: 'Спорт П.А.', credits: 2, room: 'Спортзал', type: 'Обязательный', competencies: ['Физкультура'], lectures: 0, practices: 30 },
      { id: 6, name: 'Введение в специальность', teacher: 'Петров В.В.', credits: 2, room: 'А101', type: 'Обязательный', competencies: ['Введение'], lectures: 15, practices: 15 },
      { id: 7, name: 'Основы экономики', teacher: 'Экономов Э.Э.', credits: 3, room: 'Д101', type: 'По выбору', competencies: ['Экономика'], lectures: 30, practices: 15 },
      { id: 8, name: 'Логика', teacher: 'Мыслитель Л.Л.', credits: 3, room: 'А305', type: 'По выбору', competencies: ['Логика'], lectures: 30, practices: 15 },
      { id: 9, name: 'Экология', teacher: 'Природов П.П.', credits: 2, room: 'Б110', type: 'По выбору', competencies: ['Экология'], lectures: 20, practices: 10 }
    ],

    // Курстарды семестр бойынша алу
    getSemesterCourses: (state) => (semester, type = 'all') => {
      let courses = state.courses?.filter(c => c.semester === semester) || []
      
      if (type === 'required') {
        courses = courses.filter(c => c.type === 'Обязательный')
      } else if (type === 'elective') {
        courses = courses.filter(c => c.type === 'По выбору')
      }
      
      return courses
    },

    // Студент прогрессі
    getStudentProgress: (state) => (studentId) => {
      const studentIUP = state.iup[studentId] || {}
      let totalCredits = 0
      let completedCredits = 0
      
      Object.values(studentIUP).forEach(semesterCourses => {
        semesterCourses.forEach(courseId => {
          const course = state.courses?.find(c => c.id === courseId)
          if (course) {
            totalCredits += course.credits
            completedCredits += course.credits
          }
        })
      })
      
      return {
        total: totalCredits,
        completed: completedCredits,
        percentage: totalCredits > 0 ? (completedCredits / totalCredits) * 100 : 0
      }
    },

    // Семестр кредиттерін есептеу
    calculateSemesterCredits: (state) => (studentId, semesterKey) => {
      const courses = state.iup[studentId]?.[semesterKey] || []
      return courses.reduce((total, courseId) => {
        const course = state.courses?.find(c => c.id === courseId)
        return total + (course?.credits || 0)
      }, 0)
    },

    // ИУП валидациясы
    validateIUP: (state) => (studentId, semesterKey) => {
      const semesterNum = parseInt(semesterKey.split('-')[1])
      const maxCredits = semesterNum <= 2 ? 30 : 25
      const minCredits = 20
      
      const selectedCourses = state.iup[studentId]?.[semesterKey] || []
      const totalCredits = selectedCourses.reduce((sum, courseId) => {
        const course = state.courses?.find(c => c.id === courseId)
        return sum + (course?.credits || 0)
      }, 0)
      
      const errors = []
      
      if (totalCredits < minCredits) {
        errors.push(`Минимум ${minCredits} кредитов`)
      }
      if (totalCredits > maxCredits) {
        errors.push(`Максимум ${maxCredits} кредитов`)
      }
      
      return {
        valid: errors.length === 0,
        errors,
        totalCredits,
        minCredits,
        maxCredits
      }
    }
  },

  actions: {
    login(userType, id, password) {
      let user = null
      
      if (userType === 'student') {
        user = this.users.students[id]
        if (user && user.password === password) {
          this.currentUser = { ...user, id }
          this.currentUserType = 'student'
          
          // Сақталған ИУП-ті жүктеу
          const savedIUP = localStorage.getItem(`iup_${id}`)
          if (savedIUP) {
            this.iup[id] = JSON.parse(savedIUP)
          }
          
          return { success: true, user: this.currentUser }
        }
      } else if (userType === 'teacher') {
        user = this.users.teachers[id]
        if (user && user.password === password) {
          this.currentUser = { ...user, id }
          this.currentUserType = 'teacher'
          return { success: true, user: this.currentUser }
        }
      } else if (userType === 'dispatcher') {
        if (id === this.users.dispatcher.login && password === this.users.dispatcher.password) {
          this.currentUser = { ...this.users.dispatcher }
          this.currentUserType = 'dispatcher'
          return { success: true, user: this.currentUser }
        }
      }
      
      return { success: false }
    },

    logout() {
      this.currentUser = null
      this.currentUserType = null
    },

    // ИУП функциялары
    addToIUP(studentId, semesterKey, courseId) {
      if (!this.iup[studentId]) {
        this.iup[studentId] = {}
      }
      if (!this.iup[studentId][semesterKey]) {
        this.iup[studentId][semesterKey] = []
      }
      if (!this.iup[studentId][semesterKey].includes(courseId)) {
        this.iup[studentId][semesterKey].push(courseId)
      }
      
      // localStorage-қа сақтау
      localStorage.setItem(`iup_${studentId}`, JSON.stringify(this.iup[studentId]))
    },

    removeFromIUP(studentId, semesterKey, courseId) {
      if (this.iup[studentId]?.[semesterKey]) {
        this.iup[studentId][semesterKey] = this.iup[studentId][semesterKey].filter(id => id !== courseId)
        
        // localStorage-қа сақтау
        localStorage.setItem(`iup_${studentId}`, JSON.stringify(this.iup[studentId]))
      }
    },

    // Диспетчер функциялары
    toggleStudentAccess() {
      this.accessSettings.isOpen = !this.accessSettings.isOpen
      if (this.accessSettings.isOpen) {
        const endDate = new Date()
        endDate.setDate(endDate.getDate() + 7)
        this.accessSettings.endTime = endDate
      }
    },

    setAccessTime(startTime, endTime) {
      this.accessSettings.startTime = startTime
      this.accessSettings.endTime = endTime
    },

    addStudent(student) {
      this.users.students[student.id] = {
        password: student.password,
        name: student.name,
        group: student.group || 'ИС-24-1',
        course: student.course || 1,
        avatar: student.name.charAt(0)
      }
    },

    addTeacher(teacher) {
      this.users.teachers[teacher.id] = {
        password: teacher.password,
        name: teacher.name,
        department: teacher.department || 'Информационные системы',
        position: teacher.position || 'Преподаватель',
        avatar: teacher.name.charAt(0)
      }
    },

    removeStudent(studentId) {
      delete this.users.students[studentId]
    }
  }
})