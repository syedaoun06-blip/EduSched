// EduSched Study Planner - FINAL FIXED VERSION
document.addEventListener('DOMContentLoaded', function() {
  console.log('EduSched - Final Fixed Version Loaded');

  // ========== THEME TOGGLE ==========
  function initializeThemeToggle(themeToggle) {
    if (!themeToggle) return;
    
    const savedTheme = localStorage.getItem('theme') || 'dark';
    if (savedTheme === 'light') {
      document.body.classList.add('light-theme');
      themeToggle.textContent = '🌙 Dark';
    } else {
      document.body.classList.remove('light-theme');
      themeToggle.textContent = '☀️ Light';
    }

    themeToggle.addEventListener('click', function() {
      if (document.body.classList.contains('light-theme')) {
        document.body.classList.remove('light-theme');
        localStorage.setItem('theme', 'dark');
        themeToggle.textContent = '☀️ Light';
      } else {
        document.body.classList.add('light-theme');
        localStorage.setItem('theme', 'light');
        themeToggle.textContent = '🌙 Dark';
      }
    });
  }

  // Initialize theme toggles on both pages
  const themeToggles = document.querySelectorAll('.theme-toggle');
  themeToggles.forEach(toggle => initializeThemeToggle(toggle));

  // ========== PAGE MANAGEMENT ==========
  const landing = document.getElementById('landingView');
  const dashboard = document.getElementById('dashboardView');

  function showLanding() {
    console.log('Showing landing page');
    if (landing) {
      landing.classList.remove('page--hidden');
      landing.classList.add('page--visible');
      landing.setAttribute('aria-hidden', 'false');
      landing.style.display = 'flex';
    }
    if (dashboard) {
      dashboard.classList.remove('page--visible');
      dashboard.classList.add('page--hidden');
      dashboard.setAttribute('aria-hidden', 'true');
      dashboard.style.display = 'none';
    }
    document.body.style.overflow = 'hidden';
    
    // Focus on email input when showing landing
    setTimeout(() => {
      const emailInput = document.getElementById('email');
      if (emailInput) {
        emailInput.focus();
      }
    }, 100);
  }

  function showDashboard() {
    console.log('Showing dashboard');
    
    // First, remove focus from login button to avoid accessibility warning
    if (document.activeElement) {
      document.activeElement.blur();
    }
    
    if (landing) {
      landing.classList.remove('page--visible');
      landing.classList.add('page--hidden');
      landing.setAttribute('aria-hidden', 'true');
      landing.style.display = 'none';
    }
    if (dashboard) {
      dashboard.classList.remove('page--hidden');
      dashboard.classList.add('page--visible');
      dashboard.setAttribute('aria-hidden', 'false');
      dashboard.style.display = 'block';
    }
    document.body.style.overflow = 'auto';
    
    // Load user data
    if (currentUser) {
      loadAll();
    }
    
    // Focus on first dashboard element
    setTimeout(() => {
      const firstInput = dashboard.querySelector('input, button');
      if (firstInput) {
        firstInput.focus();
      }
    }, 100);
  }

  // ========== AUTHENTICATION ==========
  let currentUser = null;

  function getUserData() {
    if (!currentUser) return null;
    return JSON.parse(localStorage.getItem('user_' + currentUser) || 'null');
  }

  function saveUserData(data) {
    if (!currentUser) return;
    localStorage.setItem('user_' + currentUser, JSON.stringify(data));
  }

  // Register
  document.getElementById('registerBtn').addEventListener('click', function() {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();
    
    if (!email || !password) {
      alert('Please enter both email and password');
      return;
    }

    if (localStorage.getItem('user_' + email)) {
      alert('User already exists. Please login instead.');
      return;
    }

    const userData = {
      email: email,
      password: password,
      courses: [],
      assignments: [],
      quizzes: [],
      projects: []
    };
    
    localStorage.setItem('user_' + email, JSON.stringify(userData));
    document.getElementById('password').value = '';
    alert('Registration successful! You can now login.');
    
    // Focus back on email field
    document.getElementById('email').focus();
  });

  // Login
  document.getElementById('loginBtn').addEventListener('click', function() {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();
    
    console.log('Login attempt with:', email);
    
    if (!email || !password) {
      alert('Please enter both email and password');
      return;
    }

    const userKey = 'user_' + email;
    const userData = JSON.parse(localStorage.getItem(userKey) || 'null');
    
    if (!userData) {
      alert('User not found. Please register first.');
      return;
    }
    
    if (userData.password !== password) {
      alert('Incorrect password. Please try again.');
      return;
    }

    currentUser = email;
    localStorage.setItem('currentUser', email);
    console.log('Login successful! Current user:', currentUser);
    
    // Show dashboard after a small delay
    setTimeout(() => {
      showDashboard();
    }, 50);
  });

  // Reset Password
  document.getElementById('resetPasswordLink').addEventListener('click', function() {
    const email = prompt('Enter your email:');
    if (!email) return;

    const userData = JSON.parse(localStorage.getItem('user_' + email) || 'null');
    if (!userData) {
      alert('Email not found.');
      return;
    }

    const newPassword = prompt('Enter new password:');
    if (!newPassword) {
      alert('Password is required.');
      return;
    }
    
    userData.password = newPassword;
    localStorage.setItem('user_' + email, JSON.stringify(userData));
    alert('Password reset successful!');
  });

  // Logout
  document.getElementById('logoutBtn').addEventListener('click', function() {
    if (confirm('Are you sure you want to logout?')) {
      currentUser = null;
      localStorage.removeItem('currentUser');
      showLanding();
    }
  });

  // Auto-login
  const savedUser = localStorage.getItem('currentUser');
  if (savedUser && localStorage.getItem('user_' + savedUser)) {
    console.log('Auto-login found:', savedUser);
    currentUser = savedUser;
    // Show dashboard on page load if user is already logged in
    setTimeout(() => {
      showDashboard();
    }, 100);
  } else {
    // Show landing page if no user is logged in
    showLanding();
  }

  // ========== UTILITY ==========
  function $(id) { return document.getElementById(id); }
  function escape(text) { 
    if (text == null) return ''; 
    const div = document.createElement('div'); 
    div.textContent = text; 
    return div.innerHTML; 
  }

  // ========== COURSES ==========
  document.getElementById('add-course').addEventListener('click', function() {
    if (!currentUser) {
      alert('Please login first');
      return;
    }
    
    const name = $('course-name').value.trim();
    const credit = parseInt($('course-credit').value);
    const desc = $('course-desc').value.trim();
    
    if (!name || !credit || credit < 1) {
      alert('Please enter course name and credit (minimum 1)');
      return;
    }

    const userData = getUserData();
    userData.courses.push({ 
      id: Date.now(), 
      name, 
      credit, 
      desc 
    });
    
    saveUserData(userData);

    // Clear inputs
    $('course-name').value = '';
    $('course-credit').value = '';
    $('course-desc').value = '';
    
    loadCourses();
    
    // Focus back on course name
    $('course-name').focus();
  });

  document.getElementById('clear-courses').addEventListener('click', function() {
    if (!currentUser) return;
    
    if (!confirm('Delete ALL courses and related items (assignments, quizzes, projects)?')) {
      return;
    }

    const userData = getUserData();
    userData.courses = [];
    userData.assignments = [];
    userData.quizzes = [];
    userData.projects = [];
    
    saveUserData(userData);
    loadAll();
  });

  function loadCourses() {
    if (!currentUser) return;
    
    const userData = getUserData() || { 
      courses: [], 
      assignments: [], 
      quizzes: [], 
      projects: [] 
    };
    
    // Update courses table
    const tbody = document.querySelector('#courses-table tbody');
    if (tbody) {
      tbody.innerHTML = '';
      
      userData.courses.forEach(course => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${escape(course.name)}</td>
          <td>${escape(course.credit)}</td>
          <td>${escape(course.desc)}</td>
          <td>
            <button class="btn outline small" onclick="window.deleteCourse(${course.id})">
              Delete
            </button>
          </td>
        `;
        tbody.appendChild(tr);
      });
    }
    
    // Update course dropdowns
    ['assignment-course', 'quiz-course', 'project-course'].forEach(id => {
      const dropdown = $(id);
      if (dropdown) {
        // Keep the first "Select course" option
        while (dropdown.options.length > 1) {
          dropdown.remove(1);
        }
        
        // Add course options
        userData.courses.forEach(course => {
          const option = document.createElement('option');
          option.value = course.id;
          option.textContent = course.name;
          dropdown.appendChild(option);
        });
      }
    });
  }

  window.deleteCourse = function(courseId) {
    if (!currentUser) return;
    
    if (!confirm('Delete this course and all related assignments, quizzes, and projects?')) {
      return;
    }
    
    const userData = getUserData();
    userData.courses = userData.courses.filter(c => c.id !== courseId);
    userData.assignments = userData.assignments.filter(a => a.courseId !== courseId);
    userData.quizzes = userData.quizzes.filter(q => q.courseId !== courseId);
    userData.projects = userData.projects.filter(p => p.courseId !== courseId);
    
    saveUserData(userData);
    loadAll();
  };

  // ========== ASSIGNMENTS ==========
  // Initialize priority stars
  let selectedPriority = 3; // Default priority
  
  const priorityStars = document.querySelectorAll('#assignment-priority span');
  if (priorityStars.length > 0) {
    // Set up star click handlers
    priorityStars.forEach((star, index) => {
      star.addEventListener('click', function() {
        selectedPriority = index + 1;
        
        // Update star colors
        priorityStars.forEach((s, i) => {
          if (i < selectedPriority) {
            s.style.color = '#f59e0b';
            s.style.textShadow = '0 0 3px #f59e0b';
          } else {
            s.style.color = '#666';
            s.style.textShadow = 'none';
          }
        });
      });
      
      // Set default selection visually
      if (index < selectedPriority) {
        star.style.color = '#f59e0b';
        star.style.textShadow = '0 0 3px #f59e0b';
      }
    });
  }

  document.getElementById('add-assignment').addEventListener('click', function() {
    if (!currentUser) {
      alert('Please login first');
      return;
    }
    
    const title = $('assignment-title').value.trim();
    const courseId = parseInt($('assignment-course').value);
    const deadline = $('assignment-deadline').value;
    const time = $('assignment-time').value;
    
    if (!title || !courseId || !deadline) {
      alert('Please fill in all required fields: course, title, and deadline');
      return;
    }

    const userData = getUserData();
    userData.assignments.push({
      id: Date.now(),
      title: title,
      courseId: courseId,
      deadline: deadline,
      time: time || '23:59',
      priority: selectedPriority,
      completed: false
    });
    
    saveUserData(userData);

    // Clear inputs
    $('assignment-title').value = '';
    
    loadAssignments();
    
    // Focus back on assignment title
    $('assignment-title').focus();
  });

  function loadAssignments() {
    if (!currentUser) return;
    
    const userData = getUserData() || { 
      courses: [], 
      assignments: [], 
      quizzes: [], 
      projects: [] 
    };
    
    const tbody = document.querySelector('#assignments-table tbody');
    if (tbody) {
      tbody.innerHTML = '';
      
      userData.assignments.forEach(assignment => {
        const course = userData.courses.find(c => c.id === assignment.courseId);
        const courseName = course ? course.name : 'Unknown Course';
        
        // Create star display for priority
        const stars = '★'.repeat(assignment.priority) + '☆'.repeat(5 - assignment.priority);
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${escape(courseName)}</td>
          <td>${escape(assignment.title)}</td>
          <td>${escape(assignment.deadline)}</td>
          <td>
            <span class="priority-stars" style="color: #f59e0b;">
              ${stars}
            </span>
          </td>
          <td>${escape(assignment.time)}</td>
          <td>
            <button class="btn outline small" onclick="window.deleteAssignment(${assignment.id})">
              Delete
            </button>
          </td>
        `;
        tbody.appendChild(tr);
      });
    }
  }

  window.deleteAssignment = function(assignmentId) {
    if (!currentUser) return;
    
    if (!confirm('Delete this assignment?')) {
      return;
    }
    
    const userData = getUserData();
    userData.assignments = userData.assignments.filter(a => a.id !== assignmentId);
    
    saveUserData(userData);
    loadAssignments();
  };

  // ========== QUIZZES ==========
  document.getElementById('add-quiz').addEventListener('click', function() {
    if (!currentUser) {
      alert('Please login first');
      return;
    }
    
    const title = $('quiz-title').value.trim();
    const courseId = parseInt($('quiz-course').value);
    const deadline = $('quiz-deadline').value;
    const time = $('quiz-time').value;
    const weight = parseInt($('quiz-weight').value) || 0;
    
    if (!title || !courseId || !deadline) {
      alert('Please fill in all required fields: course, title, and date');
      return;
    }

    const userData = getUserData();
    userData.quizzes.push({
      id: Date.now(),
      title: title,
      courseId: courseId,
      deadline: deadline,
      time: time || '23:59',
      weight: weight,
      completed: false
    });
    
    saveUserData(userData);

    // Clear inputs
    $('quiz-title').value = '';
    $('quiz-weight').value = '';
    
    loadQuizzes();
    
    // Focus back on quiz title
    $('quiz-title').focus();
  });

  function loadQuizzes() {
    if (!currentUser) return;
    
    const userData = getUserData() || { 
      courses: [], 
      assignments: [], 
      quizzes: [], 
      projects: [] 
    };
    
    const tbody = document.querySelector('#quizzes-table tbody');
    if (tbody) {
      tbody.innerHTML = '';
      
      userData.quizzes.forEach(quiz => {
        const course = userData.courses.find(c => c.id === quiz.courseId);
        const courseName = course ? course.name : 'Unknown Course';
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${escape(courseName)}</td>
          <td>${escape(quiz.title)}</td>
          <td>${escape(quiz.deadline)} ${quiz.time ? escape(quiz.time) : ''}</td>
          <td>${escape(quiz.weight)}%</td>
          <td>
            <button class="btn outline small" onclick="window.deleteQuiz(${quiz.id})">
              Delete
            </button>
          </td>
        `;
        tbody.appendChild(tr);
      });
    }
  }

  window.deleteQuiz = function(quizId) {
    if (!currentUser) return;
    
    if (!confirm('Delete this quiz?')) {
      return;
    }
    
    const userData = getUserData();
    userData.quizzes = userData.quizzes.filter(q => q.id !== quizId);
    
    saveUserData(userData);
    loadQuizzes();
  };

  // ========== PROJECTS ==========
  document.getElementById('add-project').addEventListener('click', function() {
    if (!currentUser) {
      alert('Please login first');
      return;
    }
    
    const title = $('project-title').value.trim();
    const courseId = parseInt($('project-course').value);
    const deadline = $('project-deadline').value;
    const progress = parseInt($('project-progress').value) || 0;
    
    if (!title || !courseId || !deadline) {
      alert('Please fill in all required fields: course, title, and deadline');
      return;
    }

    const userData = getUserData();
    userData.projects.push({
      id: Date.now(),
      title: title,
      courseId: courseId,
      deadline: deadline,
      progress: Math.min(100, Math.max(0, progress)),
      completed: progress === 100
    });
    
    saveUserData(userData);

    // Clear inputs
    $('project-title').value = '';
    $('project-progress').value = '';
    
    loadProjects();
    
    // Focus back on project title
    $('project-title').focus();
  });

  function loadProjects() {
    if (!currentUser) return;
    
    const userData = getUserData() || { 
      courses: [], 
      assignments: [], 
      quizzes: [], 
      projects: [] 
    };
    
    const tbody = document.querySelector('#projects-table tbody');
    if (tbody) {
      tbody.innerHTML = '';
      
      userData.projects.forEach(project => {
        const course = userData.courses.find(c => c.id === project.courseId);
        const courseName = course ? course.name : 'Unknown Course';
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${escape(courseName)}</td>
          <td>${escape(project.title)}</td>
          <td>${escape(project.deadline)}</td>
          <td>
            <div class="progress-bar" style="display: inline-block; width: 60px; height: 8px; background: rgba(255,255,255,0.1); border-radius: 4px; overflow: hidden; vertical-align: middle;">
              <div class="progress-fill" style="width: ${project.progress}%; height: 100%; background: linear-gradient(90deg, #7b2cbf, #5a189a);"></div>
            </div>
            <span style="margin-left: 8px; font-size: 0.85em;">${project.progress}%</span>
          </td>
          <td>
            <button class="btn outline small" onclick="window.deleteProject(${project.id})">
              Delete
            </button>
          </td>
        `;
        tbody.appendChild(tr);
      });
    }
  }

  window.deleteProject = function(projectId) {
    if (!currentUser) return;
    
    if (!confirm('Delete this project?')) {
      return;
    }
    
    const userData = getUserData();
    userData.projects = userData.projects.filter(p => p.id !== projectId);
    
    saveUserData(userData);
    loadProjects();
  };

  // ========== SCHEDULE GENERATION ==========
  document.getElementById('generate-schedule').addEventListener('click', function() {
    if (!currentUser) {
      alert('Please login first');
      return;
    }
    
    const userData = getUserData();
    
    if (userData.assignments.length === 0 && 
        userData.quizzes.length === 0 && 
        userData.projects.length === 0) {
      alert('Add some assignments, quizzes, or projects first!');
      return;
    }

    const calendar = $('calendar');
    if (!calendar) return;

    // Combine all items
    const allItems = [
      ...userData.assignments.map(a => ({ ...a, type: 'assignment' })),
      ...userData.quizzes.map(q => ({ ...q, type: 'quiz' })),
      ...userData.projects.map(p => ({ ...p, type: 'project' }))
    ];

    console.log('All items for schedule:', allItems);

    // Get current date
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0]; // YYYY-MM-DD
    
    // Calculate next week
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);
    const nextWeekStr = nextWeek.toISOString().split('T')[0];
    
    console.log('Date range for schedule:', todayStr, 'to', nextWeekStr);

    // Filter items for next 7 days - SIMPLIFIED FIX
    const upcomingItems = allItems.filter(item => {
      if (!item.deadline) return false;
      
      // Convert deadline to YYYY-MM-DD format for easy comparison
      const itemDeadline = item.deadline.split('T')[0]; // Get only date part
      console.log(`Checking item: "${item.title}" with deadline: ${itemDeadline}`);
      
      // Compare date strings directly (YYYY-MM-DD format)
      return itemDeadline >= todayStr && itemDeadline <= nextWeekStr;
    });

    console.log('Upcoming items found:', upcomingItems);

    // Generate schedule HTML
    let scheduleHTML = '<div class="schedule-grid">';
    
    if (upcomingItems.length > 0) {
      // Sort by date
      upcomingItems.sort((a, b) => {
        return a.deadline.localeCompare(b.deadline);
      });
      
      upcomingItems.forEach(item => {
        const course = userData.courses.find(c => c.id === item.courseId);
        const courseName = course ? course.name : 'Unknown Course';
        
        // Format date nicely
        const deadlineDate = new Date(item.deadline);
        const formattedDate = deadlineDate.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric'
        });
        
        // Determine priority color class
        let priorityClass = 'medium';
        if (item.type === 'assignment') {
          if (item.priority <= 2) priorityClass = 'low';
          else if (item.priority >= 4) priorityClass = 'high';
        } else if (item.type === 'quiz') {
          priorityClass = 'medium';
        } else if (item.type === 'project') {
          priorityClass = item.progress < 50 ? 'high' : (item.progress < 80 ? 'medium' : 'low');
        }
        
        // Get time if available (not default)
        let displayTime = '';
        if (item.time && item.time !== '23:59') {
          displayTime = item.time;
        }
        
        scheduleHTML += `
          <div class="block ${priorityClass}">
            <div style="font-size: 0.8em; opacity: 0.9; margin-bottom: 4px;">
              <strong>${item.type.toUpperCase()}</strong> • ${formattedDate}
            </div>
            <div style="font-weight: 700; margin-bottom: 6px;">${escape(item.title)}</div>
            <div style="font-size: 0.85em; opacity: 0.8;">
              <div>Course: ${escape(courseName)}</div>
              ${item.type === 'assignment' ? `<div>Priority: ${item.priority}/5</div>` : ''}
              ${item.type === 'quiz' ? `<div>Weight: ${item.weight}%</div>` : ''}
              ${item.type === 'project' ? `<div>Progress: ${item.progress}%</div>` : ''}
              ${displayTime ? `<div>Time: ${displayTime}</div>` : ''}
            </div>
          </div>
        `;
      });
    } else {
      scheduleHTML += `
        <div class="empty-calendar">
          <p>No upcoming items in the next 7 days.</p>
          <p style="margin-top: 8px; font-size: 0.9em;">
            Add items with deadlines between ${todayStr} and ${nextWeekStr}
          </p>
          <p style="font-size: 0.8em; color: var(--muted); margin-top: 10px;">
            Today's date: ${todayStr}<br>
            Check that your items have deadlines set.
          </p>
        </div>
      `;
    }
    
    scheduleHTML += '</div>';
    calendar.innerHTML = scheduleHTML;
  });

  // Clear schedule button
  document.getElementById('clear-schedule').addEventListener('click', function() {
    const calendar = $('calendar');
    if (calendar) {
      calendar.innerHTML = `
        <div class="empty-calendar">
          <p>No schedule generated yet. Click "Generate Schedule" to create study blocks.</p>
        </div>
      `;
    }
  });

  // ========== CLEAR ALL BUTTONS ==========
  document.getElementById('clear-assignments')?.addEventListener('click', function() {
    if (!currentUser) return;
    
    if (!confirm('Clear all assignments?')) {
      return;
    }
    
    const userData = getUserData();
    userData.assignments = [];
    saveUserData(userData);
    loadAssignments();
  });

  document.getElementById('clear-quizzes')?.addEventListener('click', function() {
    if (!currentUser) return;
    
    if (!confirm('Clear all quizzes?')) {
      return;
    }
    
    const userData = getUserData();
    userData.quizzes = [];
    saveUserData(userData);
    loadQuizzes();
  });

  document.getElementById('clear-projects')?.addEventListener('click', function() {
    if (!currentUser) return;
    
    if (!confirm('Clear all projects?')) {
      return;
    }
    
    const userData = getUserData();
    userData.projects = [];
    saveUserData(userData);
    loadProjects();
  });

  // ========== LOAD ALL FUNCTION ==========
  function loadAll() {
    if (!currentUser) return;
    
    console.log('Loading all data for user:', currentUser);
    
    loadCourses();
    loadAssignments();
    loadQuizzes();
    loadProjects();
    
    // Reset calendar to empty state
    const calendar = $('calendar');
    if (calendar && !calendar.innerHTML.includes('schedule-grid')) {
      calendar.innerHTML = `
        <div class="empty-calendar">
          <p>No schedule generated yet. Click "Generate Schedule" to create study blocks.</p>
        </div>
      `;
    }
  }

  // ========== INITIALIZE INPUTS ==========
  function initializeInputs() {
    const today = new Date().toISOString().split('T')[0];
    
    // Set all date inputs to today and set min to today
    document.querySelectorAll('input[type="date"]').forEach(input => {
      input.value = today;
      input.min = today;
    });
    
    // Set time inputs to current time
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const timeStr = `${hours}:${minutes}`;
    
    document.querySelectorAll('input[type="time"]').forEach(input => {
      input.value = timeStr;
    });
  }

  // Initialize inputs on page load
  initializeInputs();

  // ========== TEST USER CREATION ==========
  if (!localStorage.getItem('user_test@test.com')) {
    const testUserData = {
      email: 'test@test.com',
      password: '123456',
      courses: [
        { id: 1, name: 'Mathematics', credit: 3, desc: 'Algebra and Calculus' },
        { id: 2, name: 'Science', credit: 4, desc: 'Physics and Chemistry' }
      ],
      assignments: [],
      quizzes: [],
      projects: []
    };
    
    localStorage.setItem('user_test@test.com', JSON.stringify(testUserData));
    console.log('Test user created: test@test.com / 123456');
  }

  console.log('EduSched is ready! Login with: test@test.com / 123456');
});