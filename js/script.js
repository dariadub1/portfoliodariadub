'use strict';

/* ============ ДАННЫЕ ПРОЕКТОВ ДЛЯ МОДАЛОК ============ */
const PROJECTS = {
  weather: {
    title: 'Погода в Санкт-Петербурге',
    text: 'Веб-приложение показывает текущую температуру, скорость ветра и описание погоды в Санкт-Петербурге. Данные берутся из бесплатного API Open-Meteo без ключа.',
    link: 'https://dariadub1.github.io/weather-spb/'
  },
  timer: {
    title: 'Таймер',
    text: 'Простой таймер: вводишь минуты, нажимаешь «Старт». Есть пауза, сброс и звуковой сигнал по завершении. Написан на чистом JavaScript.',
    link: 'https://dariadub1.github.io/timer-app/'
  },
  studio: {
    title: 'Лендинг IT-студии «Пиксель»',
    text: 'Лендинг для IT-студии с фоновой Canvas-анимацией: сеть частиц, которая соединяется линиями и реагирует на движение мыши.',
    link: 'https://dariadub1.github.io/it-studio-landing/'
  }
};

/* ============ 1. БУРГЕР-МЕНЮ ============ */
const burger = document.querySelector('#burger');
const navMenu = document.querySelector('#nav-menu');

function toggleMenu() {
  const isOpen = navMenu.classList.toggle('open');
  burger.setAttribute('aria-expanded', String(isOpen));
  burger.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
}

burger.addEventListener('click', toggleMenu);

// Закрыть меню при клике по ссылке
navMenu.querySelectorAll('.nav__link').forEach((link) => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
  });
});

/* ============ 2. ФИЛЬТРАЦИЯ ПРОЕКТОВ ============ */
const filterButtons = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');
const projectsNote = document.querySelector('#projects-note');

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const filter = btn.dataset.filter;

    filterButtons.forEach((b) => b.classList.remove('filter-btn--active'));
    btn.classList.add('filter-btn--active');

    let visibleCount = 0;
    projectCards.forEach((card) => {
      const matches = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('hidden', !matches);
      if (matches) visibleCount++;
    });

    projectsNote.textContent = `Показано проектов: ${visibleCount}`;
  });
});

/* ============ 3. МОДАЛЬНОЕ ОКНО ============ */
const modal = document.querySelector('#modal');
const modalTitle = document.querySelector('#modal-title');
const modalText = document.querySelector('#modal-text');
const modalLink = document.querySelector('#modal-link');

function openModal(projectKey) {
  const project = PROJECTS[projectKey];
  if (!project) return;

  modalTitle.textContent = project.title;
  modalText.textContent = project.text;
  modalLink.href = project.link;

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  modal.querySelector('.modal__close').focus();
}

function closeModal() {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}

document.querySelectorAll('[data-open-modal]').forEach((btn) => {
  btn.addEventListener('click', () => openModal(btn.dataset.openModal));
});

document.querySelectorAll('[data-close-modal]').forEach((el) => {
  el.addEventListener('click', closeModal);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
});

/* ============ 4. ВАЛИДАЦИЯ ФОРМЫ ============ */
const form = document.querySelector('#contact-form');
const formStatus = document.querySelector('#form-status');

const validators = {
  name: (value) => value.trim().length >= 2 ? '' : 'Введите имя (минимум 2 символа)',
  email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? '' : 'Введите корректный email',
  message: (value) => value.trim().length >= 10 ? '' : 'Сообщение должно быть не короче 10 символов'
};

function validateField(fieldName, value) {
  const error = validators[fieldName](value);
  document.querySelector(`#${fieldName}-error`).textContent = error;
  return error === '';
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  let isValid = true;

  for (const fieldName of Object.keys(validators)) {
    const field = form.elements[fieldName];
    if (!validateField(fieldName, field.value)) isValid = false;
  }

  if (!isValid) {
    formStatus.textContent = 'Пожалуйста, исправьте ошибки выше.';
    formStatus.style.color = '#d6336c';
    return;
  }

  formStatus.textContent = 'Спасибо! Сообщение отправлено (демо).';
  formStatus.style.color = 'var(--color-pink-dark)';
  form.reset();
});

// Живая валидация при вводе
for (const fieldName of Object.keys(validators)) {
  const field = form.elements[fieldName];
  field.addEventListener('input', () => validateField(fieldName, field.value));
}

/* ============ 5. АНИМАЦИИ GSAP ============ */
window.addEventListener('load', () => {
  if (typeof gsap === 'undefined') return;

  // Появление hero
  gsap.from('.hero__content > *', {
    opacity: 0,
    y: 30,
    duration: 0.8,
    stagger: 0.15,
    ease: 'power2.out'
  });

  gsap.from('.hero__avatar', {
    opacity: 0,
    scale: 0.8,
    duration: 0.8,
    ease: 'back.out(1.7)'
  });

  // Появление карточек проектов
  gsap.from('[data-gsap="card"]', {
    opacity: 0,
    y: 40,
    duration: 0.7,
    stagger: 0.15,
    scrollTrigger: undefined,
    delay: 0.4,
    ease: 'power2.out'
  });
});

/* ============ 6. АСИНХРОННОСТЬ: GITHUB API + localStorage ============ */
// Сохраняем факт посещения в localStorage (пример работы с localStorage)
const visitsKey = 'portfolio_visits';
const visits = Number(localStorage.getItem(visitsKey) || 0) + 1;
localStorage.setItem(visitsKey, String(visits));
console.log(`Вы посетили это портфолио ${visits} раз(а)`);

// Загружаем проекты с GitHub API и выводим количество репозиториев в консоль
async function loadGitHubStats() {
  const username = 'dariadub1';
  try {
    const response = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=10`);
    if (!response.ok) throw new Error(`GitHub API error: ${response.status}`);
    const repos = await response.json();
    console.log(`Репозиториев на GitHub (последние 10): ${repos.length}`);
  } catch (error) {
    console.error('Не удалось загрузить данные с GitHub:', error.message);
  }
}

loadGitHubStats();