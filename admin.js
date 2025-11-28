// Password
const ADMIN_PASSWORD = "admincv1234";

// Global data storage
let cvData = {};
let currentAdminLang = 'ru';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  // Check if already logged in
  if (localStorage.getItem('admin_logged_in') === 'true') {
    showAdminPanel();
  }
  
  // Load data from JSON or localStorage
  loadData();
});

// Login
function login() {
  const input = document.getElementById("password-input").value;

  if (input === ADMIN_PASSWORD) {
    localStorage.setItem('admin_logged_in', 'true');
    showAdminPanel();
  } else {
    alert("Неверный пароль");
    document.getElementById("password-input").value = "";
  }
}

// Logout
function logout() {
  localStorage.removeItem('admin_logged_in');
  document.getElementById("login-screen").style.display = "flex";
  document.getElementById("admin-panel").style.display = "none";
}

// Clear localStorage cache
function clearLocalStorage() {
  if (confirm('Очистить кэш localStorage? Это заставит сайт загружать данные напрямую из JSON файла.')) {
    localStorage.removeItem('cv_data');
    showStatus('Кэш очищен. Обновите страницу для применения изменений из JSON.', 'success');
    // Reload page after 1 second
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  }
}

// Reload from JSON file (ignoring localStorage)
async function reloadFromJSON() {
  if (confirm('Загрузить данные из JSON файла? Все несохраненные изменения в админ-панели будут потеряны.')) {
    try {
      const response = await fetch('cv-data.json?' + new Date().getTime()); // Cache bust
      cvData = await response.json();
      
      // Update localStorage with fresh data from JSON
      localStorage.setItem('cv_data', JSON.stringify(cvData));
      
      // Repopulate form
      populateForm();
      
      showStatus('Данные загружены из JSON файла', 'success');
    } catch (error) {
      console.error('Ошибка загрузки из JSON:', error);
      showStatus('Ошибка загрузки из JSON файла', 'error');
    }
  }
}

// Show admin panel
function showAdminPanel() {
  document.getElementById("login-screen").style.display = "none";
    document.getElementById("admin-panel").style.display = "block";
  loadData();
}

// Switch language tab
function switchLanguageTab(lang) {
  currentAdminLang = lang;
  
  // Update button styles
  document.getElementById('tab-ru').className = lang === 'ru' ? 'btn btn-primary' : 'btn btn-secondary';
  document.getElementById('tab-en').className = lang === 'en' ? 'btn btn-primary' : 'btn btn-secondary';
  
  // Update label
  document.getElementById('current-lang-label').textContent = lang === 'ru' ? 'Русский' : 'English';
  
  // Reload data for selected language
  loadData();
}

// Load data from JSON or localStorage
async function loadData() {
  try {
    // Load from appropriate JSON file based on selected language
    const jsonFile = currentAdminLang === 'en' ? 'cv-data-en.json' : 'cv-data.json';
    
    // Always try to load from JSON file first (to sync with manual JSON edits)
    try {
      const response = await fetch(jsonFile + '?' + new Date().getTime()); // Cache bust
      const jsonData = await response.json();
      
      // Merge with localStorage data (localStorage takes priority for unsaved changes)
      const savedData = localStorage.getItem('cv_data');
      if (savedData) {
        const localData = JSON.parse(savedData);
        // Merge: use JSON for sectionTitles if they exist, otherwise use localStorage
        if (jsonData.sectionTitles) {
          localData.sectionTitles = jsonData.sectionTitles;
        }
        cvData = localData;
      } else {
        cvData = jsonData;
      }
    } catch (fetchError) {
      // If JSON fetch fails, try localStorage
      const savedData = localStorage.getItem('cv_data');
      if (savedData) {
        cvData = JSON.parse(savedData);
      } else {
        throw new Error('Не удалось загрузить данные');
      }
    }

    // Populate form fields
    populateForm();
  } catch (error) {
    console.error('Ошибка загрузки данных:', error);
    showStatus('Ошибка загрузки данных', 'error');
  }
}

// Populate form with data
function populateForm() {
  // Basic info
  document.getElementById('name').value = cvData.name || '';
  document.getElementById('position').value = cvData.position || '';
  document.getElementById('avatar').value = cvData.avatar || '';

  // About
  document.getElementById('about-text').value = cvData.about?.text || '';
  document.getElementById('about-telegram').value = cvData.about?.['Телеграм'] || '';
  document.getElementById('about-portfolio').value = cvData.about?.['Портфолио'] || '';
  updateToggle('about', cvData.about !== undefined && cvData.about !== null);

  // Section titles
  document.getElementById('section-title-experience').value = cvData.sectionTitles?.experience || 'Work Experience';
  document.getElementById('section-title-sideProjects').value = cvData.sectionTitles?.sideProjects || 'Side Projects';
  document.getElementById('section-title-education').value = cvData.sectionTitles?.education || 'Education';
  document.getElementById('section-title-courses').value = cvData.sectionTitles?.courses || 'Courses';
  document.getElementById('section-title-languages').value = cvData.sectionTitles?.languages || 'Языки';
  document.getElementById('section-title-contact').value = cvData.sectionTitles?.contact || 'Contact';
  document.getElementById('section-title-skills').value = cvData.sectionTitles?.skills || 'Навыки';
  
  // Total experience
  document.getElementById('total-experience').value = cvData.totalExperience || '';

  // Contact
  document.getElementById('telephone').value = cvData.telephone || '';
  document.getElementById('gmail').value = cvData.gmail || '';
  document.getElementById('telegram').value = cvData.telegram || '';

  // Sections visibility
  updateToggle('experience', cvData.Experience && cvData.Experience.length > 0);
  updateToggle('sideProjects', cvData.sideProjects && cvData.sideProjects.length > 0);
  updateToggle('education', cvData.higheducation && cvData.higheducation.length > 0);
  updateToggle('courses', cvData.courses && cvData.courses.length > 0);
  updateToggle('languages', cvData.languages && cvData.languages.length > 0);
  updateToggle('skills', cvData.skills && cvData.skills.length > 0);

  // Populate items
  populateItems('experience', cvData.Experience || []);
  populateItems('sideProjects', cvData.sideProjects || []);
  populateItems('education', cvData.higheducation || []);
  populateItems('courses', cvData.courses || []);
  populateItems('languages', cvData.languages || []);
  populateSkills(cvData.skills || []);
}

// Populate items list
function populateItems(type, items) {
  const container = document.getElementById(`${type}-items`);
  container.innerHTML = '';

  items.forEach((item, index) => {
    const itemEditor = createItemEditor(type, item, index);
    container.appendChild(itemEditor);
  });
}

// Create item editor
function createItemEditor(type, item, index) {
  const div = document.createElement('div');
  div.className = 'item-editor';
  div.dataset.index = index;

  const header = document.createElement('div');
  header.className = 'item-editor-header';
  header.innerHTML = `<h3>Элемент ${index + 1}</h3><button class="btn btn-danger btn-small" onclick="removeItem('${type}', ${index})">Удалить</button>`;
  div.appendChild(header);

  if (type === 'experience') {
    div.innerHTML += `
      <div class="form-group">
        <label>Период</label>
        <input type="text" data-field="period" value="${escapeHtml(item.period || '')}" onchange="updateItemField('${type}', ${index}, 'period', this.value)" />
      </div>
      <div class="form-group">
        <label>Роль</label>
        <input type="text" data-field="role" value="${escapeHtml(item.role || '')}" onchange="updateItemField('${type}', ${index}, 'role', this.value)" />
      </div>
      <div class="form-group">
        <label>Описание роли</label>
        <input type="text" data-field="roledescription" value="${escapeHtml(item.roledescription || '')}" onchange="updateItemField('${type}', ${index}, 'roledescription', this.value)" />
      </div>
      <div class="form-group">
        <label>Ссылка</label>
        <input type="text" data-field="link" value="${escapeHtml(item.link || '')}" onchange="updateItemField('${type}', ${index}, 'link', this.value)" />
      </div>
      <div class="form-group">
        <label>Описание</label>
        <textarea data-field="description" onchange="updateItemField('${type}', ${index}, 'description', this.value)">${escapeHtml(item.description || '')}</textarea>
      </div>
    `;
  } else if (type === 'sideProjects') {
    div.innerHTML += `
      <div class="form-group">
        <label>Год</label>
        <input type="text" data-field="year" value="${escapeHtml(item.year || '')}" onchange="updateItemField('${type}', ${index}, 'year', this.value)" />
      </div>
      <div class="form-group">
        <label>Название</label>
        <input type="text" data-field="title" value="${escapeHtml(item.title || '')}" onchange="updateItemField('${type}', ${index}, 'title', this.value)" />
      </div>
      <div class="form-group">
        <label>Ссылка</label>
        <input type="text" data-field="link" value="${escapeHtml(item.link || '')}" onchange="updateItemField('${type}', ${index}, 'link', this.value)" />
      </div>
      <div class="form-group">
        <label>Описание</label>
        <input type="text" data-field="description" value="${escapeHtml(item.description || '')}" onchange="updateItemField('${type}', ${index}, 'description', this.value)" />
      </div>
      <div class="form-group">
        <label>Изображение (путь)</label>
        <input type="text" data-field="image" value="${escapeHtml(item.image || '')}" onchange="updateItemField('${type}', ${index}, 'image', this.value)" />
      </div>
    `;
  } else if (type === 'education') {
    div.innerHTML += `
      <div class="form-group">
        <label>Год</label>
        <input type="text" data-field="year" value="${escapeHtml(item.year || '')}" onchange="updateItemField('${type}', ${index}, 'year', this.value)" />
      </div>
      <div class="form-group">
        <label>Название</label>
        <input type="text" data-field="title" value="${escapeHtml(item.title || '')}" onchange="updateItemField('${type}', ${index}, 'title', this.value)" />
      </div>
      <div class="form-group">
        <label>Уровень образования (например: Среднее специальное)</label>
        <input type="text" data-field="location" value="${escapeHtml(item.location || '')}" onchange="updateItemField('${type}', ${index}, 'location', this.value)" />
      </div>
      <div class="form-group">
        <label>Ссылка</label>
        <input type="text" data-field="link" value="${escapeHtml(item.link || '')}" onchange="updateItemField('${type}', ${index}, 'link', this.value)" />
      </div>
    `;
  } else if (type === 'courses') {
    div.innerHTML += `
      <div class="form-group">
        <label>Год</label>
        <input type="text" data-field="year" value="${escapeHtml(item.year || '')}" onchange="updateItemField('${type}', ${index}, 'year', this.value)" />
      </div>
      <div class="form-group">
        <label>Название</label>
        <input type="text" data-field="title" value="${escapeHtml(item.title || '')}" onchange="updateItemField('${type}', ${index}, 'title', this.value)" />
      </div>
      <div class="form-group">
        <label>Ссылка</label>
        <input type="text" data-field="link" value="${escapeHtml(item.link || '')}" onchange="updateItemField('${type}', ${index}, 'link', this.value)" />
      </div>
    `;
  } else if (type === 'languages') {
    div.innerHTML += `
      <div class="form-group">
        <label>Язык</label>
        <input type="text" data-field="name" value="${escapeHtml(item.name || '')}" onchange="updateItemField('${type}', ${index}, 'name', this.value)" />
      </div>
      <div class="form-group">
        <label>Уровень</label>
        <input type="text" data-field="level" value="${escapeHtml(item.level || '')}" onchange="updateItemField('${type}', ${index}, 'level', this.value)" />
      </div>
    `;
  }

  return div;
}

// Update item field
function updateItemField(type, index, field, value) {
  const arrayName = type === 'experience' ? 'Experience' : 
                    type === 'sideProjects' ? 'sideProjects' :
                    type === 'education' ? 'higheducation' :
                    type === 'courses' ? 'courses' :
                    type === 'languages' ? 'languages' : 'courses';
  
  if (!cvData[arrayName]) {
    cvData[arrayName] = [];
  }
  
  if (!cvData[arrayName][index]) {
    cvData[arrayName][index] = {};
  }
  
  cvData[arrayName][index][field] = value;
  saveToLocalStorage();
}

// Remove item
function removeItem(type, index) {
  const arrayName = type === 'experience' ? 'Experience' : 
                    type === 'sideProjects' ? 'sideProjects' :
                    type === 'education' ? 'higheducation' :
                    type === 'courses' ? 'courses' :
                    type === 'languages' ? 'languages' : 'courses';
  
  if (cvData[arrayName]) {
    cvData[arrayName].splice(index, 1);
    if (type === 'languages') {
      populateItems('languages', cvData[arrayName]);
    } else {
      populateItems(type, cvData[arrayName]);
    }
    saveToLocalStorage();
  }
}

// Add experience item
function addExperienceItem() {
  if (!cvData.Experience) {
    cvData.Experience = [];
  }
  cvData.Experience.push({
    period: '',
    role: '',
    roledescription: '',
    link: '',
    description: ''
  });
  populateItems('experience', cvData.Experience);
  saveToLocalStorage();
}

// Add side project item
function addSideProjectItem() {
  if (!cvData.sideProjects) {
    cvData.sideProjects = [];
  }
  cvData.sideProjects.push({
    year: '',
    title: '',
    link: '',
    description: '',
    image: ''
  });
  populateItems('sideProjects', cvData.sideProjects);
  saveToLocalStorage();
}

// Add education item
function addEducationItem() {
  if (!cvData.higheducation) {
    cvData.higheducation = [];
  }
  cvData.higheducation.push({
    year: '',
    title: '',
    location: '',
    link: ''
  });
  populateItems('education', cvData.higheducation);
  saveToLocalStorage();
}

// Add course item
function addCourseItem() {
  if (!cvData.courses) {
    cvData.courses = [];
  }
  cvData.courses.push({
    year: '',
    title: '',
    link: ''
  });
  populateItems('courses', cvData.courses);
  saveToLocalStorage();
}

// Add language item
function addLanguageItem() {
  if (!cvData.languages) {
    cvData.languages = [];
  }
  cvData.languages.push({
    name: '',
    level: ''
  });
  populateItems('languages', cvData.languages);
  saveToLocalStorage();
}

// Populate skills
function populateSkills(skills) {
  const container = document.getElementById('skills-items');
  container.innerHTML = '';

  skills.forEach((skillGroup, index) => {
    const div = document.createElement('div');
    div.className = 'item-editor';
    div.dataset.index = index;

    const header = document.createElement('div');
    header.className = 'item-editor-header';
    header.innerHTML = `<h3>Группа ${index + 1}</h3><button class="btn btn-danger btn-small" onclick="removeSkill(${index})">Удалить</button>`;
    div.appendChild(header);

    // Group name
    const groupFormGroup = document.createElement('div');
    groupFormGroup.className = 'form-group';
    const groupLabel = document.createElement('label');
    groupLabel.textContent = 'Название группы';
    const groupInput = document.createElement('input');
    groupInput.type = 'text';
    groupInput.value = skillGroup.group || '';
    groupInput.onchange = function() {
      updateSkillGroupField(index, 'group', this.value);
    };
    groupFormGroup.appendChild(groupLabel);
    groupFormGroup.appendChild(groupInput);
    div.appendChild(groupFormGroup);

    // Items
    const itemsFormGroup = document.createElement('div');
    itemsFormGroup.className = 'form-group';
    const itemsLabel = document.createElement('label');
    itemsLabel.textContent = 'Навыки (через запятую)';
    const itemsInput = document.createElement('input');
    itemsInput.type = 'text';
    itemsInput.value = skillGroup.items ? skillGroup.items.join(', ') : '';
    itemsInput.onchange = function() {
      const items = this.value.split(',').map(item => item.trim()).filter(item => item);
      updateSkillGroupField(index, 'items', items);
    };
    itemsFormGroup.appendChild(itemsLabel);
    itemsFormGroup.appendChild(itemsInput);
    div.appendChild(itemsFormGroup);

    container.appendChild(div);
  });
}

// Update skill group field
function updateSkillGroupField(index, field, value) {
  if (!cvData.skills) {
    cvData.skills = [];
  }
  if (!cvData.skills[index]) {
    cvData.skills[index] = { group: '', items: [] };
  }
  cvData.skills[index][field] = value;
  saveToLocalStorage();
}

// Remove skill
function removeSkill(index) {
  if (cvData.skills) {
    cvData.skills.splice(index, 1);
    populateSkills(cvData.skills);
    saveToLocalStorage();
  }
}

// Add skill item
function addSkillItem() {
  if (!cvData.skills) {
    cvData.skills = [];
  }
  cvData.skills.push({ group: '', items: [] });
  populateSkills(cvData.skills);
  saveToLocalStorage();
}

// Toggle section
function toggleSection(section) {
  const toggle = document.querySelector(`[data-section="${section}"]`);
  const isActive = toggle.classList.contains('active');
  
  if (isActive) {
    toggle.classList.remove('active');
    // Hide section by removing data
    if (section === 'about') {
      cvData.about = null;
    } else if (section === 'experience') {
      cvData.Experience = [];
    } else if (section === 'sideProjects') {
      cvData.sideProjects = [];
    } else if (section === 'education') {
      cvData.higheducation = [];
    } else if (section === 'courses') {
      cvData.courses = [];
    } else if (section === 'languages') {
      cvData.languages = [];
    } else if (section === 'skills') {
      cvData.skills = [];
    }
  } else {
    toggle.classList.add('active');
    // Show section by initializing data
    if (section === 'about') {
      cvData.about = { text: '', 'Телеграм': '', 'Портфолио': '' };
    } else if (section === 'experience') {
      cvData.Experience = [];
    } else if (section === 'sideProjects') {
      cvData.sideProjects = [];
    } else if (section === 'education') {
      cvData.higheducation = [];
    } else if (section === 'courses') {
      cvData.courses = [];
    } else if (section === 'languages') {
      cvData.languages = [];
    } else if (section === 'skills') {
      cvData.skills = [];
    }
  }
  saveToLocalStorage();
}

// Update toggle state
function updateToggle(section, isActive) {
  const toggle = document.querySelector(`[data-section="${section}"]`);
  if (toggle) {
    if (isActive) {
      toggle.classList.add('active');
    } else {
      toggle.classList.remove('active');
    }
  }
}

// Update section title
function updateSectionTitle(section, title) {
  if (!cvData.sectionTitles) {
    cvData.sectionTitles = {};
  }
  cvData.sectionTitles[section] = title;
  saveToLocalStorage();
}

// Save all changes
function saveAll() {
  // Update basic info
  cvData.name = document.getElementById('name').value;
  cvData.position = document.getElementById('position').value;
  cvData.avatar = document.getElementById('avatar').value;

  // Update about
  if (cvData.about) {
    cvData.about.text = document.getElementById('about-text').value;
    cvData.about['Телеграм'] = document.getElementById('about-telegram').value;
    cvData.about['Портфолио'] = document.getElementById('about-portfolio').value;
  }

  // Update section titles
  if (!cvData.sectionTitles) {
    cvData.sectionTitles = {};
  }
  cvData.sectionTitles.experience = document.getElementById('section-title-experience').value;
  cvData.sectionTitles.sideProjects = document.getElementById('section-title-sideProjects').value;
  cvData.sectionTitles.education = document.getElementById('section-title-education').value;
  cvData.sectionTitles.courses = document.getElementById('section-title-courses').value;
  cvData.sectionTitles.languages = document.getElementById('section-title-languages').value;
  cvData.sectionTitles.contact = document.getElementById('section-title-contact').value;
  cvData.sectionTitles.skills = document.getElementById('section-title-skills').value;
  
  // Update total experience
  cvData.totalExperience = document.getElementById('total-experience').value;

  // Update contact
  cvData.telephone = document.getElementById('telephone').value;
  cvData.gmail = document.getElementById('gmail').value;
  cvData.telegram = document.getElementById('telegram').value;

  // Save to localStorage
  saveToLocalStorage();

  // Download JSON file
  downloadJSON();

  showStatus('Изменения сохранены!', 'success');
}

// Save to localStorage
function saveToLocalStorage() {
  localStorage.setItem('cv_data', JSON.stringify(cvData));
}

// Download JSON file
function downloadJSON() {
  const dataStr = JSON.stringify(cvData, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = currentAdminLang === 'en' ? 'cv-data-en.json' : 'cv-data.json';
  link.click();
  URL.revokeObjectURL(url);
}

// Show status message
function showStatus(message, type = 'success') {
  const statusEl = document.getElementById('status-message');
  statusEl.textContent = message;
  statusEl.className = `status-message show ${type}`;
  setTimeout(() => {
    statusEl.classList.remove('show');
  }, 3000);
}

// Escape HTML
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
