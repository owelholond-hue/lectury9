document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const $ = (sel) => document.querySelector(sel);
  const LECTURES_TOTAL = 8;
  const LABS_TOTAL = 8;
  const STORAGE_KEY = 'lecture09-progress';

  // безопасные хелперы: не падают, если элемента нет в HTML
  const setText = (sel, val) => { const el = $(sel); if (el) el.textContent = val; };
  const on = (sel, ev, fn) => { const el = $(sel); if (el) el.addEventListener(ev, fn); };

  // ============================================================
  // 1. МИНИ-СТОР: единый источник правды
  // ============================================================
  function createStore(initialState, reducer) {
    let state = initialState;
    const listeners = new Set();
    return {
      getState: () => state,
      dispatch(action) {
        const next = reducer(state, action);
        if (next !== state) {
          state = next;
          listeners.forEach(fn => fn(state, action));
        }
        return action;
      },
      subscribe(fn) { listeners.add(fn); }
    };
  }

  const initialState = {
    counter: { value: 0, step: 1, delay: 0, renders: 0 },
    log: [],
    lecturesRead: [],
    hourMarks: {},
    labsDone: [],
    quiz: { bestScore: 0, passed: false },
    diagramSeen: false
  };

  function timeNow() {
    return new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }

  // ============================================================
  // 2. REDUCER
  // ============================================================
  function rootReducer(state, action) {
    switch (action.type) {
      case 'ADD': {
        const c = state.counter;
        const value = c.value + action.payload;
        return {
          ...state,
          counter: { ...c, value, renders: c.renders + 1 },
          log: [{ time: timeNow(), text: `ADD ${action.payload} → ${value}` }, ...state.log].slice(0, 6)
        };
      }
      case 'RESET_COUNTER':
        return {
          ...state,
          counter: { ...state.counter, value: 0 },
          log: [{ time: timeNow(), text: 'RESET' }, ...state.log].slice(0, 6)
        };
      case 'SET_STEP':
        return { ...state, counter: { ...state.counter, step: action.payload } };
      case 'SET_DELAY':
        return { ...state, counter: { ...state.counter, delay: action.payload } };
      case 'MARK_LECTURE': {
        if (state.lecturesRead.includes(action.payload)) return state;
        return {
          ...state,
          lecturesRead: [...state.lecturesRead, action.payload],
          hourMarks: { ...state.hourMarks, [action.hour]: (state.hourMarks[action.hour] || 0) + 1 }
        };
      }
      case 'MARK_LAB':
        if (state.labsDone.includes(action.payload)) return state;
        return { ...state, labsDone: [...state.labsDone, action.payload] };
      case 'SEEN_DIAGRAM':
        return { ...state, diagramSeen: true };
      case 'SET_QUIZ_RESULT':
        return {
          ...state,
          quiz: { bestScore: Math.max(state.quiz.bestScore, action.score), passed: true }
        };
      case 'HYDRATE':
        return { ...state, ...action.payload };
      case 'RESET_PROGRESS':
        return { ...initialState, counter: { ...initialState.counter } };
      default:
        return state;
    }
  }

  const store = createStore(initialState, rootReducer);

  // ============================================================
  // 3. ДАННЫЕ МОДУЛЕЙ (видео Rutube + подробные конспекты и лабы)
  // ============================================================
  const modulesData = [
    {
      id: 'L1', title: 'Модуль 1. Как устроена веб-разработка', tag: 'Основы',
      video: '<iframe src="https://rutube.ru/play/embed/ad494ff8afabac76afe72ab8eb8ab1ce" width="1280" height="720" allow="autoplay; encrypted-media; fullscreen; picture-in-picture; screen-wake-lock;" frameborder="0" allowfullscreen></iframe>',
      lectures: [
        { id: 'L1-1', title: 'Как устроена веб-разработка', meta: '30.10.2026 · фронтенд, бэкенд, рендеринг',
          content: `<h4>Что такое веб-разработка</h4><p>Веб-разработка — процесс создания сайтов и веб-приложений: от идеи и дизайна до публикации и поддержки.</p>
<h4>Система состоит из трёх уровней</h4><ul><li><b>Фронтенд (Frontend)</b> — то, что видит пользователь: разметка, стили, поведение в браузере.</li><li><b>Бэкенд (Backend)</b> — логика и данные на сервере: регистрации, заказы, база данных.</li><li><b>Инфраструктура</b> — серверы, домены, сети, хостинг.</li></ul>
<h4>Чем сайт отличается от веб-приложения</h4><p><b>Сайт</b> — страницы для чтения, минимум логики. Пример: визитка, блог. <b>Веб-приложение</b> — интерактивная работа, много логики и данных. Пример: почта, банк, редактор.</p>
<h4>Как устроен интернет: от кабеля до пикселя</h4><ol><li>Вы вводите адрес и нажимаете Enter.</li><li>DNS: «какой IP у этого имени?» → 93.184.216.34.</li><li>Браузер отправляет HTTP-запрос: GET /.</li><li>Браузер соединяется с сервером.</li><li>Сервер находит файл и отвечает: 200 OK + код страницы.</li><li>Браузер читает код и строит страницу.</li><li>По ходу докачиваются картинки, стили, скрипты.</li><li>Пиксели на вашем экране.</li></ol>
<h4>Разделение ответственности</h4><p>Каждая технология отвечает только за своё. Это не просто традиция — это то, что позволяет большим командам работать над одним проектом и легко его менять.</p>
<ul><li>Поменять цвет кнопки → правим <code>style.css</code>, не трогаем HTML и JS.</li><li>Добавить новый раздел → правим <code>index.html</code> + <code>style.css</code>, не трогаем логику.</li><li>Сделать слайдер → правим <code>script.js</code> (+ немного CSS), не трогаем структуру.</li></ul>
<h4>Что происходит внутри браузера: рендеринг</h4><p>HTML-код → (парсер читает теги) → DOM-дерево (структура страницы). Параллельно CSS превращается в CSSOM-дерево (правила стилей). Затем Render-дерево (что реально видно) → Раскладка (вычисление позиции и размеров) → Отрисовка (пиксели на экране).</p>
<ul><li><b>DOM</b> — это то, с чем работает JavaScript (<code>querySelector</code>, <code>classList</code>). Поэтому скрипт с <code>defer</code> ждёт, пока дерево построится.</li><li>Изменение стилей заставляет браузер пересчитывать раскладку — это дорого. Поэтому анимируют свойства <code>transform</code> и <code>opacity</code>, а не <code>margin</code>/<code>width</code>.</li><li>Чем меньше файлов и легче картинки, тем быстрее отрисовка.</li></ul>` },
        { id: 'L1-2', title: 'Публикация сайта: из компьютера в интернет', meta: '09.10.2026 · URL, хостинг, DNS, HTTPS, Git',
          content: `<h4>Что происходит, когда мы вводим адрес сайта</h4><ol><li>Вводим: my-site.netlify.app.</li><li>Браузер спрашивает DNS-сервер: «Какой IP-адрес у этого домена?».</li><li>DNS отвечает: «104.198.14.52».</li><li>Браузер устанавливает соединение с сервером и отправляет HTTP-запрос: GET /.</li><li>Сервер находит файл и отвечает: 200 OK + index.html.</li><li>Браузер читает HTML, находит <code>&lt;link&gt;</code> и <code>&lt;script&gt;</code>, скачивает style.css и script.js.</li><li>Страница отрисована на экране.</li></ol>
<h4>Анатомия URL</h4><p>URL состоит из протокола (https), домена (my-site.netlify.app), пути (/about), параметров (?id=1) и якоря (#contacts).</p>
<h4>Хостинг: где живут сайты</h4><p>Хостинг — это сервер, на котором лежат файлы сайта. Популярные варианты для статики: GitHub Pages, Netlify, Vercel. Для динамики — обычный хостинг с PHP/Node.js.</p>
<h4>Домены и DNS</h4><p>Домен — это имя сайта (например, example.com). DNS переводит имя в IP-адрес. Собственный домен подключается через A-запись или CNAME.</p>
<h4>HTTPS и коды состояния</h4><p>HTTPS шифрует соединение между браузером и сервером. Коды состояния: <b>200</b> — успех, <b>301/302</b> — редирект, <b>404</b> — не найдено, <b>500</b> — ошибка сервера.</p>
<h4>Практика: три способа публикации</h4><ul><li><b>GitHub Pages</b> — бесплатно, из репозитория, ветка main.</li><li><b>Netlify</b> — drag-and-drop папки или подключение Git, автоматический деплой.</li><li><b>Обычный хостинг</b> — загрузка по FTP/SFTP.</li></ul>
<h4>Подключение собственного домена</h4><p>Купить домен у регистратора → прописать DNS-записи у хостинга → дождаться обновления (до 24 часов).</p>
<h4>Обновление сайта и основы Git</h4><p>Git помогает обновлять сайт без ручной загрузки файлов. Схема: <code>git add</code> → <code>git commit -m "..."</code> → <code>git push</code>. Хостинг автоматически подхватывает изменения.</p>
<h4>Типичные проблемы и их решения</h4><ul><li>Сайт не открывается — проверьте DNS и статус хостинга.</li><li>Стили не загружаются — проверьте пути к файлам (относительные/абсолютные).</li><li>HTTPS не работает — выпустите сертификат (Let's Encrypt).</li></ul>` }
      ],
      labs: [
        { id: 'L1-P1', title: 'Лаба 1. Разметка страницы',
          goal: 'Научиться писать семантическую HTML-разметку и связывать её с CSS.',
          task: 'Свёрстать страницу-визитку: шапка с логотипом и навигацией, секция «Обо мне», секция «Навыки», секция «Контакты», подвал.',
          steps: ['Создать index.html и style.css.', 'Использовать семантические теги: header, nav, main, section, footer.', 'Заголовки по уровням: h1 один раз, дальше h2/h3.', 'Навигация — список ul > li > a с якорями на секции.', 'Добавить style.css: отступы, цвета, шрифты, базовая адаптивность.', 'Проверить, что при отключённом CSS текст читается по порядку.'],
          deliver: ['Ссылка на репозиторий или архив с проектом.', 'Скриншот итоговой страницы.', 'Скриншот с отключённым CSS.'] },
        { id: 'L1-P2', title: 'Лаба 2. Публикация на хостинге',
          goal: 'Опубликовать статический сайт в интернете и подключить его к Git.',
          task: 'Выложить проект из лабы 1 на GitHub Pages или Netlify. Убедиться, что сайт открывается по публичной ссылке.',
          steps: ['Создать репозиторий на GitHub.', 'Загрузить файлы проекта (git init, commit, push).', 'В настройках репозитория включить GitHub Pages (ветка main, папка root).', 'Дождаться сборки и открыть публичную ссылку.', 'Проверить, что все стили и скрипты загружаются (вкладка Network).', 'Сделать мелкое изменение, запушить и убедиться, что сайт обновился.'],
          deliver: ['Публичная ссылка на сайт.', 'Ссылка на репозиторий.', 'Скриншот вкладки Network с кодом 200 для HTML и CSS.'] }
      ]
    },
    {
      id: 'L2', title: 'Модуль 2. Данные с сервера: fetch, API, JSON', tag: 'Данные',
      video: '<iframe src="https://rutube.ru/play/embed/a1bc42be95e17fdf75e1ee9f29797532" width="1280" height="720" allow="autoplay; encrypted-media; fullscreen; picture-in-picture; screen-wake-lock;" frameborder="0" allowfullscreen></iframe>',
      lectures: [
        { id: 'L2-1', title: 'Клиент и сервер. HTTP, JSON, API, fetch', meta: '16.10.2026 · запросы, ответы, промисы',
          content: `<h4>Обмен данными: клиент и сервер</h4><p>Клиент отправляет запрос (request) → Сервер обрабатывает → возвращает ответ (response).</p>
<h4>Из чего состоит запрос</h4><ul><li><b>Метод</b> — GET (что делаем: получить/создать/изменить/удалить).</li><li><b>URL</b> — https://api.github.com/users/file (куда обращаемся).</li><li><b>Заголовки</b> — Accept: application/json (служебная информация).</li><li><b>Тело</b> — {"name": "Артур"} (данные, не у всех методов).</li></ul>
<h4>Из чего состоит ответ</h4><ul><li><b>Код состояния</b> — 200, 404, 500 (чем закончилось).</li><li><b>Заголовки</b> — Content-Type: application/json (что в ответе).</li><li><b>Тело</b> — {"login": "file", ...} (сами данные).</li></ul>
<h4>Методы HTTP</h4><ul><li><b>GET</b> — получить данные (загрузка профиля).</li><li><b>POST</b> — создать (отправка формы, новый комментарий).</li><li><b>PUT/PATCH</b> — обновить (редактирование поста).</li><li><b>DELETE</b> — удалить (удаление комментария).</li></ul>
<h4>Формат JSON — язык данных</h4><p>Сервер и клиент могут быть написаны на разных языках. Им нужен общий формат обмена — это JSON (JavaScript Object Notation).</p><pre>{
  "login": "file",
  "id": 583231,
  "is_active": true,
  "public_repos": 8,
  "followers": 9000,
  "email": null,
  "skills": ["HTML", "CSS", "JavaScript"],
  "profile": {
    "name": "The Artur",
    "city": "Istok-Posel'e"
  }
}</pre>
<p><b>Правила JSON:</b> ключи и строки — только в двойных кавычках; числа и true/false/null — без кавычек; нельзя комментарии и запятую после последнего элемента; значения: строка, число, boolean, null, объект {}, массив [].</p>
<h4>Преобразование в JavaScript</h4><pre>const json = '{"name": "Ардан", "age": 17}';
const user = JSON.parse(json);
user.name; // Ардан
const text = JSON.stringify(user);</pre>
<h4>Что такое API</h4><p>API (Application Programming Interface) — «дверь», через которую программа обращается к чужому сервису за данными или услугами. Аналогия: ресторан. Вы (клиент) не идёте на кухню (сервер) сами. Официант (API) принимает заказ и приносит блюдо. Меню — это документация. Каждый «адрес блюда» — endpoint: https://api.github.com/users/file.</p>
<h4>Публичные API для практики</h4><ul><li>GitHub Users — профиль пользователя: https://api.github.com/users/ЛОГИН</li><li>Cat Facts — случайный факт о котах: https://catfact.ninja/fact</li><li>JSONPlaceholder — тестовые посты и комментарии: https://jsonplaceholder.typicode.com/posts</li><li>Open-Meteo — погода без ключа: https://api.open-meteo.com/v1/forecast?...</li></ul>
<h4>fetch: как браузер отправляет запросы</h4><p>Встроена в каждый браузер. Возвращает промис — «обещание» результата в будущем. Промис бывает в трёх состояниях: <b>pending</b> — запрос летит, <b>fulfilled</b> — данные пришли, <b>rejected</b> — что-то пошло не так.</p>
<p><b>Старый синтаксис: цепочки .then()</b></p><pre>fetch('https://api.github.com/users/file')
  .then(response => response.json())
  .then(data => console.log(data))
  .catch(error => console.error(error));</pre>
<p><b>Современный синтаксис: async/await</b></p><pre>async function loadUser(){
  const response = await fetch('https://api.github.com/users/file');
  const data = await response.json();
  console.log(data);
}
loadUser();</pre>
<p><b>Два обязательных правила:</b> await работает только внутри функции с пометкой async; response.json() тоже возвращает промис — поэтому и перед ним await.</p>` },
        { id: 'L2-2', title: 'Обработка ошибок и POST-запросы', meta: '23.10.2026 · try/catch, response.ok',
          content: `<h4>Ловушка 1: fetch не считает 404 ошибкой</h4><p>Fetch отклоняет промис только при сетевом сбое (отсутствие интернета). Если сервер вернул 404 или 500 — для fetch это «хорошо»: ответ получили.</p><pre>const response = await fetch('https://api.github.com/users/такого-нет');
response.status; // 404
response.ok;     // наш индикатор</pre>
<h4>Ловушка 2: два вида ошибок</h4><ul><li><b>Сетевая</b> — нет интернета, сервер не отвечает → ловим через try/catch.</li><li><b>HTTP-ошибка</b> — 404, 500 → ловим проверкой response.ok.</li></ul>
<h4>Полный шаблон запроса — выучить наизусть</h4><pre>async function loadUser(login){
  try{
    const response = await fetch('https://api.github.com/users/'+login);
    if(!response.ok){
      throw new Error('Ошибка сервера: '+response.status);
    }
    return await response.json();
  }
  catch(error){
    console.error('Не удалось загрузить профиль:', error);
    return null;
  }
}

const user = await loadUser('User');
if(user){
  console.log(user.name);
}</pre>
<h4>Методы HTTP: отправляем данные в POST</h4><pre>async function createPost(){
  const response = await fetch('https://jsonplaceholder.typicode.com/posts', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      title: 'Моя первая запись',
      body: 'Текст записи',
      userId: 1
    })
  });
  const result = await response.json();
  console.log(result);
}</pre>
<h4>Что важно в этом коде</h4><ul><li><b>async/await</b> — читаемый асинхронный код.</li><li><b>if(!response.ok) throw</b> — не пропустить 404/500.</li><li><b>try/catch/finally</b> — сетевые ошибки не роняют страницу.</li><li><b>disabled + «Загружаю…»</b> — пользователь видит, что процесс идёт.</li><li><b>createElement + textContent</b> — защита от вставки чужого кода.</li></ul>
<h4>Как проверить</h4><ol><li>Откройте сайт — виджеты появляются с данными без перезагрузки.</li><li>Нажмите «Новый факт» несколько раз.</li><li>Временно поменяйте логин на несуществующий — должно появиться сообщение об ошибке, а в консоли — 404.</li><li>Откройте вкладку Network (F12) → обновите страницу → видите запросы к api.github.com и catfact.ninja. Кликните по запросу — увидите ответ в JSON.</li></ol>` }
      ],
            labs: [
        { id: 'L2-P1', title: 'Лаба 3. fetch + JSON',
          goal: 'Научиться запрашивать данные с публичного API и отображать их на странице.',
          task: 'Сделать страницу, которая по кнопке загружает профиль GitHub-пользователя и выводит имя, логин и число репозиториев.',
          steps: [
            'Создать поле ввода логина и кнопку «Загрузить».',
            'Написать async-функцию с fetch к https://api.github.com/users/{login}.',
            'Прочитать ответ через response.json().',
            'Вывести данные через createElement и textContent (не innerHTML).',
            'Добавить состояния: загрузка (disabled кнопки), успех, ошибка.',
            'Проверить с существующим и несуществующим логином.'
          ],
          deliver: [
            'Код проекта.',
            'Скриншот успешной загрузки профиля.',
            'Скриншот ошибки при несуществующем логине.',
            'Скриншот Network с запросом и JSON-ответом.'
          ] },
        { id: 'L2-P2', title: 'Лаба 4. POST-запрос',
          goal: 'Научиться отправлять данные на сервер методом POST и обрабатывать ответ.',
          task: 'Форма с заголовком и текстом. По отправке — POST на JSONPlaceholder, вывод результата на страницу.',
          steps: [
            'Разметка: форма, поля, кнопка отправки.',
            'JS: fetch с method POST, headers Content-Type, body JSON.stringify.',
            'Обработка response.ok и вывод результата.',
            'disabled на время отправки, текст «Отправляю…».',
            'Проверка: ответ в консоли и на странице.'
          ],
          deliver: [
            'Код проекта.',
            'Скриншот ответа сервера.',
            'Описание того, что вернул сервер.'
          ] }
      ]

    },
    {
      id: 'L3', title: 'Модуль 3. Компоненты интерфейса', tag: 'Компоненты',
      lectures: [
        { id: 'l5', title: 'Меню-бургер, модальные окна, слайдер, вкладки', meta: '06.11.2026 · компоненты и ARIA',
          content: 'Бургер-меню переключается кнопкой с атрибутом aria-expanded. Доступная модалка управляется с клавиатуры, объявляется скринридеру и возвращает фокус после закрытия.' },
        { id: 'l6', title: 'Слайдер и вкладки: паттерны реализации', meta: '06.11.2026 · tablist, translate',
          content: 'Вкладки помечаются ролями role="tablist", role="tab", role="tabpanel". Слайдер смещает дорожку через CSS transform: translate — дешёвая для браузера анимация без перерасчёта layout.' }
      ],
            labs: [
        { id: 'lab5', title: 'Лаба 5. Модалка и бургер',
          goal: 'Сделать доступное модальное окно и мобильное меню.',
          task: 'Свёрстать шапку с бургером и модалку. Оба компонента должны работать с клавиатуры.',
          steps: [
            'Разметка: header с кнопкой (aria-expanded, aria-controls).',
            'Разметка: модалка с role="dialog", aria-modal="true".',
            'JS: открытие/закрытие меню и модалки, блокировка скролла.',
            'Закрытие по Escape и клику по фону.',
            'Возврат фокуса на кнопку.'
          ],
          deliver: [
            'Код проекта.',
            'Скриншоты открытого меню и модалки.',
            'Описание проверки с клавиатуры.'
          ] },
        { id: 'lab6', title: 'Лаба 6. Слайдер и вкладки',
          goal: 'Сделать слайдер с кнопками и вкладки с ролями.',
          task: 'Лента слайдов со сдвигом через translate. Три вкладки с переключением контента.',
          steps: [
            'Разметка: окно, лента, слайды, кнопки, точки.',
            'CSS: overflow hidden, transition на transform.',
            'JS: индекс слайда, сдвиг translateX(-index*100%).',
            'Разметка вкладок: role="tablist", aria-selected.',
            'JS: переключение табов и панелей.'
          ],
          deliver: [
            'Код проекта.',
            'Скриншоты слайдера и вкладок.',
            'Описание управления с клавиатуры.'
          ] }
      ]

    },
    {
      id: 'L4', title: 'Модуль 4. Архитектура и состояние', tag: 'Архитектура',
      lectures: [
        { id: 'l7', title: 'Единое состояние и однонаправленный поток', meta: 'Лекция 09 · state → view → action → reducer',
          content: 'Состояние — единственный источник правды. Данные текут в одну сторону: состояние рендерит интерфейс, действие пользователя попадает в reducer (чистую функцию), тот возвращает новое состояние. Менять DOM в обход состояния нельзя.' },
        { id: 'l8', title: 'Модули и слои', meta: 'Лекция 09 · store / view',
          content: 'Store хранит состояние и раздаёт его подписчикам. View — чистая функция от состояния: получила данные → нарисовала DOM. Разделение слоёв делает код предсказуемым и легко отлаживаемым.' }
      ],
            labs: [
        { id: 'lab7', title: 'Лаба 7. Мини-стор',
          goal: 'Понять идею однонаправленного потока данных и написать чистый reducer.',
          task: 'Реализовать счётчик с состоянием { value, step }: кнопки +, −, изменение шага, сброс. Всё изменение состояния — через reducer(state, action).',
          steps: [
            'Описать начальное состояние: { value: 0, step: 1 }.',
            'Написать функцию reducer(state, action) с типами INCREMENT, DECREMENT, SET_STEP, RESET.',
            'Reducer не должен менять state напрямую — только возвращать новый объект.',
            'По клику вызывать dispatch({ type: ... }).',
            'После каждого dispatch перерисовывать UI из нового state.'
          ],
          deliver: [
            'Код проекта.',
            'Скриншот работающего счётчика.',
            'Короткое описание reducer.'
          ] },
        { id: 'lab8', title: 'Лаба 8. Трекер задач',
          goal: 'Применить подход с состоянием для списка задач.',
          task: 'Сделать список задач с добавлением, удалением и отметкой «выполнено». Состояние хранить в объекте, менять только через функции.',
          steps: [
            'Разметка: форма добавления, список.',
            'Состояние: массив объектов { id, text, done }.',
            'Добавление: метод, который возвращает новый массив.',
            'Удаление и переключение done — аналогично.',
            'Сохранение в localStorage.'
          ],
          deliver: [
            'Код проекта.',
            'Скриншот работы.',
            'Описание структуры состояния.'
          ] }
      ]

    }
  ];

  // ============================================================
  // 4. VIEW · СЧЁТЧИК
  // ============================================================
  function renderCounter(state) {
    const c = state.counter;
    setText('#counter-value', c.value);
    setText('#counter-meta', `Шаг · ${c.step}   Задержка · ${c.delay} мс`);
    setText('#counter-renders', `renders: ${c.renders}`);
    const json = $('#store-json');
    if (json) json.textContent = JSON.stringify({ value: c.value, step: c.step }, null, 2);
    const log = $('#counter-log');
    if (log) log.innerHTML = state.log.map(e =>
      `<div class="log-row"><span class="log-time">${e.time}</span>${e.text}</div>`
    ).join('');
  }

  // ============================================================
  // 5. VIEW · МОДУЛИ
  // ============================================================
  let openModule = 0;

  function renderModules(state) {
    const wrap = $('#modules-list');
    if (!wrap) return;
    wrap.innerHTML = modulesData.map((m, i) => {
      const doneLectures = m.lectures.filter(l => state.lecturesRead.includes(l.id)).length;
      const doneLabs = m.labs.filter(l => state.labsDone.includes(l.id)).length;
      const pct = Math.round((doneLectures + doneLabs) / (m.lectures.length + m.labs.length) * 100);
      const isOpen = i === openModule;
      return `
        <div class="module" data-module="${i}">
          <button class="module-head" aria-expanded="${isOpen}">
            <span class="module-arrow">${isOpen ? '▼' : '▶'}</span>
            <span class="module-title">${m.title}</span>
            <span class="module-tag">${m.tag}</span>
            <span class="module-pct">${pct}%</span>
          </button>
          <div class="module-body" ${isOpen ? '' : 'hidden'}>
            <h4>Теория и видео</h4>
            ${m.video ? `<div class="lecture-video">${m.video}</div>` : ''}
            ${m.lectures.map(l => {
              const viewed = state.lecturesRead.includes(l.id);
              return `
                <button class="lecture ${viewed ? 'viewed' : ''}" data-lecture="${l.id}">
                  <span class="lecture-icon">▤</span>
                  <span>
                    <strong>${l.title}</strong><br>
                    <small>${l.meta}</small>
                    ${viewed ? '<br><em class="viewed-label">просмотрено</em>' : ''}
                  </span>
                </button>`;
            }).join('')}
            <h4>Практика (лабы)</h4>
            ${m.labs.map((l, j) => {
              const done = state.labsDone.includes(l.id);
              const hasDetails = l.goal || l.task || (l.steps && l.steps.length);
              return `
                <div class="lab ${done ? 'done' : ''}">
                  <label>
                    <input type="checkbox" data-lab="${l.id}" ${done ? 'checked' : ''}>
                    <span class="lab-num">${j + 1}</span>
                    ${l.title}
                  </label>
                  ${hasDetails ? `<button class="lab-more" data-lab-more="${l.id}">Открыть лабу</button>` : ''}
                  <span class="lab-status">${done ? 'выполнено' : 'не выполнено'}</span>
                </div>`;
            }).join('')}
          </div>
        </div>`;
    }).join('');
  }

  // ============================================================
  // 6. VIEW · ГРАФИК АКТИВНОСТИ
  // ============================================================
  function renderChart(state) {
    const chart = $('#activity-chart');
    if (!chart) return;
       const lectures = modulesData.flatMap(m => m.lectures); // 8 лекций по порядку
    const done = lectures.map(l => state.lecturesRead.includes(l.id) ? 1 : 0);

    chart.innerHTML = done.map((v, i) => `
      <div class="chart-col" title="Лекция ${i + 1}: ${v ? 'прочитана' : 'не прочитана'}">
        <div class="chart-bar ${v ? 'is-read' : 'is-empty'}"
             style="height:${v ? 100 : 4}%; animation-delay:${i * 0.07}s"></div>
      </div>`).join('');

    const legendText = `Отмечено: ${state.lecturesRead.length} из ${LECTURES_TOTAL} лекций · каждое деление по вертикали = одна лекция`;
    setText('#chart-progress-label', legendText);
    setText('#chart-legend', legendText);

  }

  // ============================================================
  // 7. VIEW · ПОЛОСА ПРОГРЕССА И СВОДКА
  // ============================================================
  function renderSummary(state) {
    const lecturesPct = Math.round(state.lecturesRead.length / LECTURES_TOTAL * 100);
    const labsPct = Math.round(state.labsDone.length / LABS_TOTAL * 100);
    const quizPct = state.quiz.passed ? state.quiz.bestScore : 0;
    const diagramPct = state.diagramSeen ? 100 : 0;
    const overall = Math.round((lecturesPct + labsPct + quizPct) / 3);


    setText('#strip-percent', lecturesPct + '%');
    setText('#strip-lectures', `${state.lecturesRead.length} / ${LECTURES_TOTAL}`);
    setText('#strip-total', overall + '%');
    setText('#strip-quiz', quizPct + '%');

    setText('#sum-overall', overall + '%');
    setText('#sum-lectures', `${state.lecturesRead.length} / ${LECTURES_TOTAL}`);
    setText('#sum-labs', `${state.labsDone.length} / ${LABS_TOTAL}`);
    setText('#sum-diagram', state.diagramSeen ? 'Просмотрена' : 'Не отмечено');
    setText('#sum-quiz', state.quiz.passed ? `${state.quiz.bestScore}%` : 'Не пройден');
    setText('#sum-grade', overall >= 80 ? 'Отлично' : overall >= 50 ? 'Хорошо' : overall > 0 ? 'В процессе' : 'Начало');

    const steps = state.lecturesRead.length + state.labsDone.length +
      (state.quiz.passed ? 1 : 0) + (state.diagramSeen ? 1 : 0);
    setText('#chart-steps-label', `Завершено шагов: ${steps}`);
    setText('#chart-steps', `Завершено шагов: ${steps}`);
  }

  // ============================================================
  // 8. МОДАЛЬНОЕ ОКНО (лекция ИЛИ лаба)
  // ============================================================
  const modal = $('#lecture-modal');

  function openLectureModal(lectureId) {
    if (!modal) return;
    const lecture = modulesData.flatMap(m => m.lectures).find(l => l.id === lectureId);
    if (!lecture) return;
    setText('#modal-title', lecture.title);
    setText('#modal-meta', lecture.meta);
    const body = $('#modal-body-text');
    if (body) body.innerHTML = lecture.content;
    const mark = $('#modal-mark');
    if (mark) {
      mark.textContent = 'Отметить как просмотренное';
      mark.onclick = () => {
        store.dispatch({ type: 'MARK_LECTURE', payload: lectureId, hour: new Date().getHours() % 9 });
        saveProgress();
        modal.close();
      };
    }
    modal.showModal();
  }

  function openLabModal(labId) {
    if (!modal) return;
    const lab = modulesData.flatMap(m => m.labs).find(l => l.id === labId);
    if (!lab) return;
    setText('#modal-title', lab.title);
    setText('#modal-meta', 'Практическое задание');
    const body = $('#modal-body-text');
    if (body) body.innerHTML = `
      ${lab.goal ? `<h4>Цель</h4><p>${lab.goal}</p>` : ''}
      ${lab.task ? `<h4>Задача</h4><p>${lab.task}</p>` : ''}
      ${lab.steps && lab.steps.length ? `<h4>Шаги</h4><ol>${lab.steps.map(s => `<li>${s}</li>`).join('')}</ol>` : ''}
      ${lab.deliver && lab.deliver.length ? `<h4>Что сдать</h4><ul>${lab.deliver.map(d => `<li>${d}</li>`).join('')}</ul>` : ''}
      ${(!lab.goal && !lab.task && !(lab.steps && lab.steps.length)) ? '<p>Описание лабы появится позже.</p>' : ''}`;
    const mark = $('#modal-mark');
    if (mark) {
      mark.textContent = 'Отметить выполненной';
      mark.onclick = () => {
        store.dispatch({ type: 'MARK_LAB', payload: labId });
        saveProgress();
        modal.close();
      };
    }
    modal.showModal();
  }

  on('#modal-close', 'click', () => modal && modal.close());
  if (modal) modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });

  // ============================================================
  // 9. СОБЫТИЯ МОДУЛЕЙ (делегирование)
  // ============================================================
  on('#modules-list', 'click', e => {
    const head = e.target.closest('.module-head');
    if (head) {
      const index = Number(head.closest('.module').dataset.module);
      openModule = (openModule === index) ? -1 : index;
      renderModules(store.getState());
      return;
    }
    const lecture = e.target.closest('[data-lecture]');
    if (lecture) { openLectureModal(lecture.dataset.lecture); return; }
    const labBtn = e.target.closest('[data-lab-more]');
    if (labBtn) openLabModal(labBtn.dataset.labMore);
  });

  on('#modules-list', 'change', e => {
    const lab = e.target.closest('[data-lab]');
    if (lab) {
      store.dispatch({ type: 'MARK_LAB', payload: lab.dataset.lab });
      saveProgress();
    }
  });

  // ============================================================
  // 10. СОБЫТИЯ СЧЁТЧИКА
  // ============================================================
  document.querySelectorAll('[data-counter]').forEach(btn => {
    btn.addEventListener('click', () => {
      const c = store.getState().counter;
      const delta = Number(btn.dataset.counter) * c.step;
      setTimeout(() => store.dispatch({ type: 'ADD', payload: delta }), c.delay);
    });
  });

  on('#counter-reset', 'click', () => store.dispatch({ type: 'RESET_COUNTER' }));
  on('#counter-step', 'change', e => store.dispatch({ type: 'SET_STEP', payload: Number(e.target.value) || 1 }));
  on('#counter-delay', 'change', e => store.dispatch({ type: 'SET_DELAY', payload: Number(e.target.value) || 0 }));

  // ============================================================
  // 11. ТЕСТ: 20 ВОПРОСОВ (пошаговый режим)
  // ============================================================
  const quizQuestions = [
    { q: 'Из каких трёх уровней состоит система веб-разработки?', opts: ['Фронтенд, бэкенд, инфраструктура', 'HTML, CSS, JS', 'Клиент, API, JSON', 'DOM, CSSOM, рендер'], a: 0, why: 'Система делится на клиентскую часть, серверную и инфраструктуру (хостинг, DNS).' },
    { q: 'Что такое состояние (state) приложения?', opts: ['Код разметки страницы', 'Объект с данными, от которых зависит интерфейс', 'Список HTTP-запросов', 'Файл стилей'], a: 1, why: 'Состояние — единый источник правды: интерфейс является функцией от него.' },
    { q: 'Как устроен однонаправленный поток данных?', opts: ['view → state → action', 'state → view → action → reducer → state', 'DOM → CSS → JS', 'API → reducer → DOM'], a: 1, why: 'Данные текут в одну сторону: состояние рендерит view, действие попадает в reducer, тот возвращает новое состояние.' },
    { q: 'Что делает reducer?', opts: ['Обращается к серверу', 'Чистая функция: принимает состояние и действие, возвращает новое состояние', 'Меняет DOM напрямую', 'Хранит CSS-переменные'], a: 1, why: 'Reducer — чистая функция без побочных эффектов.' },
    { q: 'Почему reducer обязан быть чистой функцией?', opts: ['Для скорости загрузки', 'Чтобы результат зависел только от входов и не имел побочных эффектов', 'Так требует браузер', 'Чтобы работать без JS'], a: 1, why: 'Чистота делает изменения состояния предсказуемыми и отлаживаемыми.' },
    { q: 'Что значит «нельзя менять DOM в обход состояния»?', opts: ['DOM запрещён в принципе', 'Любое изменение интерфейса — только через обновление состояния', 'DOM редактируют только вручную', 'Состояние хранится в DOM'], a: 1, why: 'Иначе интерфейс и данные разъезжаются: единый источник правды ломается.' },
    { q: 'Что такое store?', opts: ['Магазин компонентов', 'Объект, который хранит состояние и раздаёт его подписчикам', 'Таблица стилей', 'Кэш браузера'], a: 1, why: 'Store хранит состояние, принимает действия и уведомляет view об изменениях.' },
    { q: 'Что возвращает fetch()?', opts: ['Строку с ответом', 'Промис (Promise)', 'XML-документ', 'Код ответа сразу'], a: 1, why: 'fetch возвращает промис, который разрешается в объект Response.' },
    { q: 'Что такое JSON?', opts: ['Язык разметки', 'Текстовый формат обмена данными вида «ключ — значение»', 'Протокол шифрования', 'Система стилей'], a: 1, why: 'JSON — универсальный формат передачи структурированных данных по сети.' },
    { q: 'Зачем проверять response.ok после fetch?', opts: ['Чтобы ускорить запрос', 'fetch не бросает ошибку на 404/500 — статус проверяем сами', 'Это требование HTML', 'Для кэширования'], a: 1, why: 'Промис отклоняется только при сетевой ошибке; HTTP-ошибки проверяем вручную.' },
    { q: 'Для чего используется POST-запрос?', opts: ['Получить данные', 'Отправить данные на сервер (создать или изменить ресурс)', 'Проверить DNS', 'Сбросить кэш'], a: 1, why: 'POST передаёт тело запроса с данными на сервер.' },
    { q: 'Зачем нужен try/catch при работе с fetch?', opts: ['Для стилизации', 'Чтобы поймать сетевые ошибки и отклонённый промис', 'Чтобы ускорить код', 'Это необязательно — ошибки невозможны'], a: 1, why: 'Сетевые сбои (офлайн, отказ сервера) приводят к исключению.' },
    { q: 'Из чего состоит URL?', opts: ['Только домен', 'Протокол, домен, путь, параметры, якорь', 'Только путь к файлу', 'IP и порт всегда'], a: 1, why: 'Полный адрес включает схему, хост, путь, query-параметры и фрагмент.' },
    { q: 'Что делает DNS?', opts: ['Шифрует соединение', 'Переводит доменное имя в IP-адрес', 'Сжимает страницу', 'Раздаёт куки'], a: 1, why: 'DNS — «телефонная книга» интернета: имя → адрес сервера.' },
    { q: 'Чем HTTPS отличается от HTTP?', opts: ['Ничем, это синонимы', 'Данные шифруются (TLS)', 'Работает только на мобильных', 'Не использует порты'], a: 1, why: 'HTTPS шифрует трафик между клиентом и сервером.' },
    { q: 'Что обязательно для доступного модального окна?', opts: ['Только анимация', 'Управление с клавиатуры, ARIA-атрибуты, возврат фокуса', 'Только тёмный фон', 'Отключение прокрутки навсегда'], a: 1, why: 'Модалка должна быть доступна с клавиатуры и объявлена скринридеру.' },
    { q: 'Зачем нужен role="tablist"?', opts: ['Для SEO', 'Чтобы пометить группу вкладок для вспомогательных технологий', 'Для анимации', 'Это устаревший атрибут'], a: 1, why: 'ARIA-роли сообщают смысл элементов скринридерам.' },
    { q: 'Как обычно открывают бургер-меню на мобильных?', opts: ['По наведению курсора', 'По клику на кнопку-переключатель с aria-expanded', 'По двойному тапу по логотипу', 'Никак, оно всегда открыто'], a: 1, why: 'Кнопка-переключатель управляет видимостью и сообщает состояние через aria-expanded.' },
    { q: 'Для чего в слайдере используют transform: translate?', opts: ['Для смены цвета', 'Плавного смещения дорожки слайдов без перерасчёта layout', 'Для загрузки картинок', 'Для адаптивной сетки'], a: 1, why: 'translate — дешёвая для браузера анимация смещения.' },
    { q: 'Зачем нужен «единый источник правды»?', opts: ['Чтобы код был длиннее', 'Чтобы интерфейс и данные не противоречили друг другу', 'Так требует CSS', 'Для работы без интернета'], a: 1, why: 'Одно состояние исключает рассинхрон разных частей интерфейса.' }
  ];

  const quizState = { index: 0, correct: 0, answered: false, picked: undefined, finished: false };

  function feedbackHTML(q) {
    const isRight = quizState.picked === q.a;
    return `
      <p class="${isRight ? 'ok' : 'fail'}">${isRight ? '✔ Правильно!' : `✘ Правильный ответ: ${'ABCD'[q.a]}`}</p>
      <p>${q.why}</p>`;
  }

  function renderQuiz() {
    const box = $('#quiz-box');
    if (!box) return;

    if (quizState.finished) {
      const pct = Math.round(quizState.correct / quizQuestions.length * 100);
      box.innerHTML = `
        <h3>Результат: ${quizState.correct} / ${quizQuestions.length} (${pct}%)</h3>
        <div class="quiz-bar"><div class="quiz-bar-fill" style="width:${pct}%"></div></div>
        <p style="color:var(--text-muted)">
          ${pct >= 80 ? 'Отличный результат!' : pct >= 50 ? 'Неплохо, но есть что повторить.' : 'Стоит перечитать лекции курса.'}
        </p>
        <div class="quiz-nav">
          <button class="btn-primary" id="quiz-restart">Пройти заново</button>
        </div>`;
      store.dispatch({ type: 'SET_QUIZ_RESULT', score: pct });
      saveProgress();
      $('#quiz-restart').addEventListener('click', () => {
        Object.assign(quizState, { index: 0, correct: 0, answered: false, picked: undefined, finished: false });
        renderQuiz();
      });
      return;
    }

    const q = quizQuestions[quizState.index];
    const pctPos = (quizState.index / quizQuestions.length) * 100;

    box.innerHTML = `
      <div class="quiz-meta-row">
        <span class="quiz-counter">Вопрос ${quizState.index + 1} / ${quizQuestions.length}</span>
        <div class="quiz-progress"><div class="quiz-progress-fill" style="width:${pctPos}%"></div></div>
        <span class="quiz-score-badge">Правильно: ${quizState.correct}</span>
      </div>
      <h3>${q.q}</h3>
      <div class="quiz-options">
        ${q.opts.map((opt, i) => `
          <button class="quiz-option" data-idx="${i}" ${quizState.answered ? 'disabled' : ''}>
            <span class="opt-letter">${'ABCD'[i]}</span>
            ${opt}
          </button>`).join('')}
      </div>
      <div id="quiz-feedback" class="quiz-feedback">${quizState.answered ? feedbackHTML(q) : ''}</div>
      <div class="quiz-nav">
        <button class="btn-secondary" id="quiz-prev" ${quizState.index === 0 ? 'disabled' : ''}>← Назад</button>
        <button class="btn-primary" id="quiz-next" ${!quizState.answered ? 'disabled' : ''}>Далее →</button>
      </div>`;
  }

  on('#quiz-box', 'click', e => {
    const opt = e.target.closest('.quiz-option');
    if (opt && !quizState.answered) {
      const q = quizQuestions[quizState.index];
      quizState.picked = Number(opt.dataset.idx);
      quizState.answered = true;
      const isRight = quizState.picked === q.a;
      if (isRight) quizState.correct++;

      document.querySelectorAll('#quiz-box .quiz-option').forEach((o, i) => {
        o.disabled = true;
        if (i === q.a) o.classList.add('right');
        if (i === quizState.picked && !isRight) o.classList.add('wrong');
      });
      const fb = $('#quiz-feedback');
      if (fb) fb.innerHTML = feedbackHTML(q);
      const next = $('#quiz-next');
      if (next) next.disabled = false;
      return;
    }
    if (e.target.id === 'quiz-next' && quizState.answered) {
      quizState.index++;
      quizState.answered = false;
      quizState.picked = undefined;
      if (quizState.index >= quizQuestions.length) quizState.finished = true;
      renderQuiz();
    }
    if (e.target.id === 'quiz-prev' && quizState.index > 0) {
      quizState.index--;
      quizState.answered = false;
      quizState.picked = undefined;
      renderQuiz();
    }
  });

  // ============================================================
  // 12. ПЕРСИСТЕНТНОСТЬ (localStorage)
  // ============================================================
  function saveProgress() {
    const s = store.getState();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        lecturesRead: s.lecturesRead,
        hourMarks: s.hourMarks,
        labsDone: s.labsDone,
        quiz: s.quiz,
        diagramSeen: s.diagramSeen
      }));
    } catch (e) { /* хранилище недоступно — работаем без сохранения */ }
  }

  function loadProgress() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!data) return;
      store.dispatch({
        type: 'HYDRATE',
        payload: {
          lecturesRead: Array.isArray(data.lecturesRead) ? data.lecturesRead : [],
          hourMarks: data.hourMarks && typeof data.hourMarks === 'object' ? data.hourMarks : {},
          labsDone: Array.isArray(data.labsDone) ? data.labsDone : [],
          quiz: data.quiz && typeof data.quiz === 'object'
            ? { bestScore: data.quiz.bestScore || 0, passed: !!data.quiz.passed }
            : { bestScore: 0, passed: false },
          diagramSeen: !!data.diagramSeen
        }
      });
    } catch (e) { /* повреждённые данные — начинаем с нуля */ }
  }

  // ============================================================
  // 13. СБРОС, КНОПКА НАВЕРХ, ДИАГРАММА
  // ============================================================
  on('#reset-progress', 'click', () => {
    if (!confirm('Сбросить весь прогресс курса?')) return;
    Object.assign(quizState, { index: 0, correct: 0, answered: false, picked: undefined, finished: false });
    store.dispatch({ type: 'RESET_PROGRESS' });
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    renderQuiz();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  const scrollTopBtn = $('#scroll-top');
  if (scrollTopBtn) {
    window.addEventListener('scroll', () => {
      scrollTopBtn.classList.toggle('visible', window.scrollY > 400);
    });
    scrollTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  const diagramEl = $('#flow-diagram');
  if (diagramEl && 'IntersectionObserver' in window) {
    new IntersectionObserver((entries, obs) => {
      if (entries[0].isIntersecting) {
        store.dispatch({ type: 'SEEN_DIAGRAM' });
        saveProgress();
        obs.disconnect();
      }
    }, { threshold: 0.5 }).observe(diagramEl);
  }

  // ============================================================
  // 14. ОБЩАЯ ПОДПИСКА И СТАРТ
  // ============================================================
  store.subscribe(state => {
    renderCounter(state);
    renderModules(state);
    renderChart(state);
    renderSummary(state);
  });

  loadProgress();
  renderCounter(store.getState());
  renderModules(store.getState());
  renderChart(store.getState());
  renderSummary(store.getState());
  renderQuiz();
});
