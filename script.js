// Get current language from localStorage or default to 'ru'
let currentLang = localStorage.getItem('cv_language') || 'ru';

// Toggle language
function toggleLanguage() {
  currentLang = currentLang === 'ru' ? 'en' : 'ru';
  localStorage.setItem('cv_language', currentLang);
  loadCV();
  
  // Update button text
  const langBtn = document.getElementById('lang-btn');
  langBtn.innerHTML = `<span style="font-size: 14px; font-weight: 500;">${currentLang === 'ru' ? 'EN' : 'RU'}</span>`;
  
  // Update download button text
  document.getElementById('download-text').textContent = currentLang === 'ru' ? 'Скачать' : 'Download';
}

// Загрузка данных из JSON и заполнение страницы
async function loadCV() {
  try {
    // Load from appropriate JSON file based on language
    const jsonFile = currentLang === 'en' ? 'cv-data-en.json' : 'cv-data.json';
    const response = await fetch(jsonFile + '?' + new Date().getTime()); // Cache bust
    let data = await response.json();
    
    // Update language button
    const langBtn = document.getElementById('lang-btn');
    if (langBtn) {
      langBtn.innerHTML = `<span style="font-size: 14px; font-weight: 500;">${currentLang === 'ru' ? 'EN' : 'RU'}</span>`;
    }
    
    // Update download button text
    const downloadText = document.getElementById('download-text');
    if (downloadText) {
      downloadText.textContent = currentLang === 'ru' ? 'Скачать' : 'Download';
    }
    
    // If there's data in localStorage, merge it but keep sectionTitles from JSON
    const savedData = localStorage.getItem('cv_data');
    if (savedData) {
      const localData = JSON.parse(savedData);
      // Merge local data but keep sectionTitles from JSON (JSON has priority for titles)
      data = { ...localData, sectionTitles: data.sectionTitles };
    }
    
    // Заполнение header
    document.getElementById('name-field').textContent = data.name;
    document.getElementById('position-field').textContent = data.position;
    document.getElementById('avatar').src = data.avatar;
    document.getElementById('avatar').alt = data.name;
    
    // Website badge (if available)
    if (data.about && data.about.Портфолио) {
      const websiteUrl = data.about.Портфолио;
      const websiteDomain = websiteUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
      const websiteBadge = document.getElementById('website-badge');
      websiteBadge.href = websiteUrl;
      document.getElementById('website-text').textContent = websiteDomain;
      websiteBadge.style.display = 'inline-flex';
    }
    
    // About text (now displayed in profile header)
    const aboutTextWrapper = document.getElementById('about-text-wrapper');
    if (data.about && data.about.text) {
      document.getElementById('about-text').textContent = data.about.text;
      aboutTextWrapper.style.display = 'block';
    } else {
      aboutTextWrapper.style.display = 'none';
    }
    
    // Update section titles
    document.getElementById('sideProjects-section-title').textContent = data.sectionTitles?.sideProjects || 'Side Projects';
    document.getElementById('education-section-title').textContent = data.sectionTitles?.education || 'Education';
    document.getElementById('courses-section-title').textContent = data.sectionTitles?.courses || 'Courses';
    document.getElementById('languages-section-title').textContent = data.sectionTitles?.languages || 'Языки';
    document.getElementById('contact-section-title').textContent = data.sectionTitles?.contact || 'Contact';
    document.getElementById('skills-section-title').textContent = data.sectionTitles?.skills || 'Навыки';
    
    // Заполнение опыта работы
    const experienceContainer = document.getElementById('experience-section');
    const experienceSection = document.querySelector('.section:has(#experience-section)');
    experienceContainer.innerHTML = '';
    
    // Update experience title with manual total experience
    const experienceTitle = data.sectionTitles?.experience || 'Work Experience';
    const totalExperience = data.totalExperience || '';
    document.getElementById('experience-section-title').textContent = totalExperience 
      ? `${experienceTitle} — ${totalExperience}` 
      : experienceTitle;
    
    if (data.Experience && data.Experience.length > 0) {
      if (experienceSection) experienceSection.style.display = 'block';
      data.Experience.forEach((exp, index) => {
        const item = document.createElement('div');
        item.className = 'item';
        
        const dateDiv = document.createElement('div');
        dateDiv.className = 'item-date';
        dateDiv.textContent = exp.period;
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'item-content';
        
        let html = '<p>';
        if (exp.link) {
          html += `<a href="${exp.link}" target="_blank" rel="noopener noreferrer" class="item-link">${exp.role}</a>`;
        } else {
          html += exp.role;
        }
        html += '</p>';
        
        if (exp.roledescription) {
          html += `<p class="meta" style="padding-bottom: 8px;">${exp.roledescription}</p>`;
        }
        
        if (exp.description) {
          html += `<p class="description">${exp.description.replace(/\n/g, '<br>')}</p>`;
        }
        
        contentDiv.innerHTML = html;
        
        item.appendChild(dateDiv);
        item.appendChild(contentDiv);
        experienceContainer.appendChild(item);
      });
    } else {
      if (experienceSection) experienceSection.style.display = 'none';
    }
    
    // Заполнение side projects
    const projectsContainer = document.getElementById('projects-section');
    const projectsWrapper = document.getElementById('projects-section-wrapper');
    if (data.sideProjects && data.sideProjects.length > 0) {
      if (projectsWrapper) projectsWrapper.style.display = 'block';
      projectsContainer.innerHTML = '';
      
      data.sideProjects.forEach((project, index) => {
        const item = document.createElement('div');
        item.className = 'item';
        
        const dateDiv = document.createElement('div');
        dateDiv.className = 'item-date';
        dateDiv.textContent = project.year;
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'item-content';
        
        let html = '<p>';
        if (project.link) {
          html += `<a href="${project.link}" target="_blank" rel="noopener noreferrer" class="item-link">${project.title}</a>`;
        } else {
          html += project.title;
        }
        html += '</p>';
        
        if (project.description) {
          html += `<p class="description">${project.description}</p>`;
        }
        
        // Attachments/images
        if (project.image) {
          const attachmentsDiv = document.createElement('div');
          attachmentsDiv.className = 'attachments';
          const attachmentDiv = document.createElement('div');
          attachmentDiv.className = 'attachment';
          const img = document.createElement('img');
          img.src = project.image;
          img.alt = project.title;
          attachmentDiv.appendChild(img);
          attachmentsDiv.appendChild(attachmentDiv);
          contentDiv.innerHTML = html;
          contentDiv.appendChild(attachmentsDiv);
        } else {
          contentDiv.innerHTML = html;
        }
        
        item.appendChild(dateDiv);
        item.appendChild(contentDiv);
        projectsContainer.appendChild(item);
      });
    } else {
      if (projectsWrapper) projectsWrapper.style.display = 'none';
    }
    
    // Заполнение образования
    const educationContainer = document.getElementById('education-section');
    const educationWrapper = document.getElementById('education-section-wrapper');
    if (data.higheducation && data.higheducation.length > 0) {
      if (educationWrapper) educationWrapper.style.display = 'block';
      educationContainer.innerHTML = '';
      
      data.higheducation.forEach((edu, index) => {
        const item = document.createElement('div');
        item.className = 'item';
        
        const dateDiv = document.createElement('div');
        dateDiv.className = 'item-date';
        dateDiv.textContent = edu.year;
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'item-content';
        
        let html = '<p>';
        if (edu.link) {
          html += `<a href="${edu.link}" target="_blank" rel="noopener noreferrer" class="item-link">${edu.title}</a>`;
        } else {
          html += edu.title;
        }
        html += '</p>';
        
        if (edu.location) {
          html += `<p class="meta" style="padding-bottom: 8px;">${edu.location}</p>`;
        }
        
        contentDiv.innerHTML = html;
        
        item.appendChild(dateDiv);
        item.appendChild(contentDiv);
        educationContainer.appendChild(item);
      });
    } else {
      if (educationWrapper) educationWrapper.style.display = 'none';
    }
    
    // Заполнение курсов
    const coursesContainer = document.getElementById('courses-section');
    const coursesWrapper = document.getElementById('courses-section-wrapper');
    if (data.courses && data.courses.length > 0) {
      if (coursesWrapper) coursesWrapper.style.display = 'block';
      coursesContainer.innerHTML = '';
      
      data.courses.forEach((course, index) => {
        const item = document.createElement('div');
        item.className = 'item';
        
        const dateDiv = document.createElement('div');
        dateDiv.className = 'item-date';
        dateDiv.textContent = course.year;
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'item-content';
        
        let html = '<p>';
        if (course.link) {
          html += `<a href="${course.link}" target="_blank" rel="noopener noreferrer" class="item-link">${course.title}</a>`;
        } else {
          html += course.title;
        }
        html += '</p>';
        
        contentDiv.innerHTML = html;
        
        item.appendChild(dateDiv);
        item.appendChild(contentDiv);
        coursesContainer.appendChild(item);
      });
    } else {
      if (coursesWrapper) coursesWrapper.style.display = 'none';
    }
    
    // Languages section (two-column format)
    const languagesContainer = document.getElementById('languages-section');
    const languagesWrapper = document.getElementById('languages-section-wrapper');
    if (data.languages && data.languages.length > 0) {
      if (languagesWrapper) languagesWrapper.style.display = 'block';
      languagesContainer.innerHTML = '';
      
      data.languages.forEach((lang, index) => {
        const item = document.createElement('div');
        item.className = 'contact-item';
        
        const labelDiv = document.createElement('div');
        labelDiv.className = 'contact-platform';
        labelDiv.textContent = lang.name;
        
        const valueDiv = document.createElement('div');
        valueDiv.style.flex = '1 0 0';
        valueDiv.style.fontSize = '14px';
        valueDiv.style.lineHeight = '1.6';
        valueDiv.style.letterSpacing = '0.021px';
        valueDiv.style.color = 'var(--grey1)';
        valueDiv.textContent = lang.level;
        
        item.appendChild(labelDiv);
        item.appendChild(valueDiv);
        languagesContainer.appendChild(item);
      });
    } else {
      if (languagesWrapper) languagesWrapper.style.display = 'none';
    }
    
    // Skills section (two-column grouped format)
    const skillsContainer = document.getElementById('skills-section');
    const skillsWrapper = document.getElementById('skills-section-wrapper');
    if (data.skills && data.skills.length > 0) {
      if (skillsWrapper) skillsWrapper.style.display = 'block';
      skillsContainer.innerHTML = '';
      
      data.skills.forEach((skillGroup, index) => {
        if (skillGroup.group && skillGroup.items) {
          // Grouped format
          const item = document.createElement('div');
          item.className = 'contact-item';
          
          const labelDiv = document.createElement('div');
          labelDiv.className = 'contact-platform';
          labelDiv.textContent = skillGroup.group;
          
          const valueDiv = document.createElement('div');
          valueDiv.style.flex = '1 0 0';
          valueDiv.style.fontSize = '14px';
          valueDiv.style.lineHeight = '1.6';
          valueDiv.style.letterSpacing = '0.021px';
          valueDiv.style.color = 'var(--grey1)';
          valueDiv.textContent = skillGroup.items.join(', ');
          
          item.appendChild(labelDiv);
          item.appendChild(valueDiv);
          skillsContainer.appendChild(item);
        }
      });
    } else {
      if (skillsWrapper) skillsWrapper.style.display = 'none';
    }
    
    // Contact section
    const contactContainer = document.getElementById('contact-section');
    const contactWrapper = document.getElementById('contact-section-wrapper');
    const contactData = [];
    
    if (data.telegram) {
      contactData.push({ platform: 'Телеграм', url: data.telegram });
    }
    if (data.about && data.about.Портфолио) {
      contactData.push({ platform: 'Портфолио', url: data.about.Портфолио });
    }
    if (data.gmail) {
      contactData.push({ platform: 'Почта', url: `mailto:${data.gmail}`, text: data.gmail });
    }
    if (data.telephone) {
      contactData.push({ platform: 'Телефон', url: `tel:${data.telephone}`, text: data.telephone });
    }
    
    if (contactData.length > 0) {
      contactWrapper.style.display = 'block';
      contactContainer.innerHTML = '';
      
      contactData.forEach((contact, index) => {
        const item = document.createElement('div');
        item.className = 'contact-item';
        
        const platformDiv = document.createElement('div');
        platformDiv.className = 'contact-platform';
        platformDiv.textContent = contact.platform;
        
        const link = document.createElement('a');
        link.className = 'contact-link';
        link.href = contact.url;
        link.target = contact.url.startsWith('http') ? '_blank' : '_self';
        link.rel = contact.url.startsWith('http') ? 'noopener noreferrer' : '';
        link.textContent = contact.text || contact.url.replace(/^https?:\/\//, '').replace(/\/$/, '').replace(/^www\./, '');
        
        item.appendChild(platformDiv);
        item.appendChild(link);
        contactContainer.appendChild(item);
      });
    }
    
  } catch (error) {
    console.error('Ошибка загрузки данных:', error);
  }
}

// Загрузка данных при загрузке страницы
document.addEventListener('DOMContentLoaded', loadCV);
