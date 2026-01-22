// script.js
// Game data
const gameData = {
    xp: 0,
    level: 1,
    rank: "Стажер",
    theory: {
        1: { completed: false, unlocked: true },
        2: { completed: false, unlocked: false },
        3: { completed: false, unlocked: false },
        4: { completed: false, unlocked: false },
        5: { completed: false, unlocked: false }
    },
    quests: {
        '1.1': { completed: false, xp: 15, unlocked: false }, // Файлы
        '1.2': { completed: false, xp: 15, unlocked: false }, // Подсчет папок
        '2.1': { completed: false, xp: 10, unlocked: false }, // IP
        '2.2': { completed: false, xp: 15, unlocked: false }, // Ping
        '3.1': { completed: false, xp: 15, unlocked: false }, // Шлюз
        '3.2': { completed: false, xp: 10, unlocked: false }, // DNS
        '4.1': { completed: false, xp: 20, unlocked: false }, // Скрипты
        '5.1': { completed: false, xp: 25, unlocked: false }  // Секретное задание
    }
};

// Levels and titles
const levels = [
    { level: 1, xpNeeded: 0, rank: "Стажер" },
    { level: 2, xpNeeded: 30, rank: "Ученик создания" },
    { level: 3, xpNeeded: 55, rank: "Исследователь сетей" },
    { level: 4, xpNeeded: 80, rank: "Мастер скриптов" },
    { level: 5, xpNeeded: 100, rank: "Мастер скриптов" }
];

// Achievement system
const achievements = {
    firstQuest: { name: "Первый шаг", desc: "Завершите свой первый квест", unlocked: false },
    fileMaster: { name: "Ученик создания", desc: "Завершите все квесты по файловой системе", unlocked: false },
    networkMaster: { name: "Исследователь сетей", desc: "Завершите все базовые сетевые квесты", unlocked: false },
    networkGuru: { name: "Гуру сетей", desc: "Завершите все продвинутые сетевые квесты", unlocked: false },
    scriptMaster: { name: "Мастер скриптов", desc: "Создан ваш первый bash-скрипт", unlocked: false },
    allQuests: { name: "Отличный сисадмин", desc: "Завершите все квесты", unlocked: false },
    theoryMaster: { name: "Теоретик", desc: "Изучите всю теорию", unlocked: false }
};

// Текущий открытый уровень
let currentLevel = 1;

// ========== ФУНКЦИЯ НАЧАЛА ИГРЫ ==========

function startGame() {
    const welcomeScreen = document.getElementById('welcome-screen');
    const gameContainer = document.getElementById('game-container');
    
    // Анимация исчезновения начального экрана
    welcomeScreen.style.opacity = '0';
    welcomeScreen.style.transition = 'opacity 0.5s ease';
    
    setTimeout(() => {
        welcomeScreen.style.display = 'none';
        gameContainer.style.display = 'block';
        
        // Инициализируем игру
        initGame();
    }, 500);
}

// ========== НАВИГАЦИЯ ПО ТЕОРИИ ==========

// Показать карту теории
function showTheoryMap() {
    document.querySelector('.theory-map').style.display = 'flex';
    document.querySelector('.theory-content').style.display = 'none';
    updateTheoryNodes();
}

// Показать конкретную теорию
function showTheory(theoryNumber) {
    // Проверяем, доступна ли теория
    if (!gameData.theory[theoryNumber].unlocked) {
        return;
    }
    
    // Скрываем карту и показываем контент
    document.querySelector('.theory-map').style.display = 'none';
    document.querySelector('.theory-content').style.display = 'block';
    
    // Скрываем все карточки теории
    document.querySelectorAll('.theory-card').forEach(card => {
        card.classList.remove('active');
    });
    
    // Показываем выбранную карточку
    const theoryCard = document.getElementById(`theory-${theoryNumber}`);
    if (theoryCard) {
        theoryCard.classList.add('active');
        // Инициализируем спойлеры для этой карточки
        initSpoilers(theoryCard);
    }
    
    // Обновляем статусы узлов на карте теории
    updateTheoryNodes();
}

// Инициализация спойлеров для конкретного элемента
function initSpoilers(container) {
    const spoilerHeaders = container.querySelectorAll('.spoiler-header');
    console.log('Initializing spoilers, found:', spoilerHeaders.length);
    spoilerHeaders.forEach(header => {
        // Проверяем, не добавлен ли уже обработчик
        if (header.dataset.spoilerInitialized === 'true') {
            return;
        }
        
        // Добавляем обработчик напрямую
        header.onclick = function(e) {
            e.preventDefault();
            e.stopPropagation();
            console.log('Spoiler clicked');
            toggleSpoiler(header);
            return false;
        };
        
        // Помечаем как инициализированный
        header.dataset.spoilerInitialized = 'true';
    });
}

// Обновление статусов узлов теории
function updateTheoryNodes() {
    document.querySelectorAll('.theory-node').forEach((node, index) => {
        const theoryNum = index + 1;
        const statusElement = node.querySelector('.node-status');
        const theory = gameData.theory[theoryNum];
        
        node.classList.remove('active', 'completed', 'locked');
        
        if (theory.completed) {
            node.classList.add('completed');
            statusElement.textContent = 'Изучено';
        } else if (theory.unlocked) {
            node.classList.add('active');
            statusElement.textContent = 'Доступно';
        } else {
            node.classList.add('locked');
            statusElement.textContent = 'Заблокировано';
        }
    });
}

// Завершение теории и разблокировка следующей
function completeTheory(theoryNumber) {
    if (gameData.theory[theoryNumber].unlocked) {
        gameData.theory[theoryNumber].completed = true;
        
        // Разблокируем следующую теорию
        if (theoryNumber < 5) {
            gameData.theory[theoryNumber + 1].unlocked = true;
        }
        
        // Проверяем, пройдена ли вся теория
        checkTheoryCompletion();
        
        // Обновляем интерфейс
        updateTheoryNodes();
        updateNavigation();
        saveProgress();
        
        // Показываем достижение если завершена вся теория
        if (isAllTheoryCompleted()) {
            showAchievement('📚 Поздравляем! Вы изучили всю теорию!');
            achievements.theoryMaster.unlocked = true;
        }
    }
}

// Проверка завершенности всей теории
function isAllTheoryCompleted() {
    return Object.values(gameData.theory).every(theory => theory.completed);
}

// Проверка завершения теории и разблокировка квестов
function checkTheoryCompletion() {
    if (isAllTheoryCompleted()) {
        // Разблокируем квесты первого уровня (файлы)
        unlockQuests(['1.1', '1.2']);
        updateNavigation();
        showAchievement('🎮 Теперь доступны квесты! Переходите на карту.');
    }
}

// Обновление навигации
function updateNavigation() {
    const mapButton = document.querySelector('.nav-btn[onclick="showSection(\'map\')"]');
    if (isAllTheoryCompleted()) {
        mapButton.classList.remove('disabled');
        mapButton.onclick = function() { showSection('map'); };
    } else {
        mapButton.classList.add('disabled');
        mapButton.onclick = null;
    }
}

// ========== ФУНКЦИИ ДЛЯ ПОДСКАЗОК ==========

// Переключение спойлера
function toggleSpoiler(headerElement) {
    const spoiler = headerElement.closest('.spoiler');
    if (!spoiler) {
        console.log('Spoiler not found');
        return;
    }
    
    const content = spoiler.querySelector('.spoiler-content');
    if (!content) {
        console.log('Content not found');
        return;
    }
    
    // Переключаем состояние через класс
    const isActive = spoiler.classList.contains('active');
    
    if (isActive) {
        content.style.display = 'none';
        spoiler.classList.remove('active');
    } else {
        content.style.display = 'block';
        spoiler.classList.add('active');
    }
}

// Переключение видимости подсказки
function toggleHint(hintId) {
    const hintElement = document.getElementById(hintId);
    const button = hintElement.previousElementSibling;
    
    if (hintElement.style.display === 'none') {
        hintElement.style.display = 'block';
        button.textContent = '💡 Скрыть подсказку';
        button.classList.add('active');
    } else {
        hintElement.style.display = 'none';
        button.textContent = '💡 Показать подсказку';
        button.classList.remove('active');
    }
}

// ========== ФУНКЦИИ ПРОВЕРКИ ЗАДАНИЙ ==========

// Проверка IP для ALT Linux
function checkIP(questId) {
    const ipInput = document.getElementById(`ip-input-${questId}`);
    const validationResult = document.getElementById(`validation-${questId}`);
    const ip = ipInput.value.trim();

    // Проверяем, что IP в сети 10.0.2.0/24
    const ipRegex = /^10\.0\.2\.(\d{1,3})$/;
    const match = ip.match(ipRegex);

    if (match) {
        const lastOctet = parseInt(match[1]);
        if (lastOctet >= 1 && lastOctet <= 254) {
            // Правильный IP
            validationResult.innerHTML = '<span style="color: #48bb78;">✅ Правильно! Это IP из сети 10.0.2.0/24</span>';
            ipInput.style.borderColor = '#48bb78';
            updateQuest(questId, true);
            return;
        }
    }

    // Неправильный IP
    validationResult.innerHTML = '<span style="color: #e53e3e;">❌ Неправильный IP. Должен быть в сети 10.0.2.0/24</span>';
    ipInput.style.borderColor = '#e53e3e';
}

// Проверка количества папок
function checkFoldersCount(questId) {
    const input = document.getElementById(`ip-input-${questId}`);
    const validationResult = document.getElementById(`validation-${questId}`);
    const count = parseInt(input.value.trim());

    if (count === 3) {
        // Правильный ответ
        validationResult.innerHTML = '<span style="color: #48bb78;">✅ Правильно! Вы создали 3 папки</span>';
        input.style.borderColor = '#48bb78';
        updateQuest(questId, true);
    } else {
        // Неправильный ответ
        validationResult.innerHTML = '<span style="color: #e53e3e;">❌ Неправильно. Попробуйте еще раз</span>';
        input.style.borderColor = '#e53e3e';
    }
}

// Проверка шлюза для ALT Linux
function checkGateway(questId) {
    const ipInput = document.getElementById(`ip-input-${questId}`);
    const validationResult = document.getElementById(`validation-${questId}`);
    const ip = ipInput.value.trim();
    
    if (ip === '10.0.2.2') {
        // Правильный шлюз
        validationResult.innerHTML = '<span style="color: #48bb78;">✅ Правильно! Шлюз определен верно</span>';
        ipInput.style.borderColor = '#48bb78';
        updateQuest(questId, true);
        showAchievement('🌐 Отлично! Вы нашли шлюз в ALT Linux!');
    } else {
        // Неправильный шлюз
        validationResult.innerHTML = '<span style="color: #e53e3e;">❌ Неправильный шлюз. Используйте команду "ip route show" чтобы найти правильный IP</span>';
        ipInput.style.borderColor = '#e53e3e';
    }
}

// Проверка DNS
function checkDNS(questId) {
    const ipInput = document.getElementById(`ip-input-${questId}`);
    const validationResult = document.getElementById(`validation-${questId}`);
    const ip = ipInput.value.trim();
    
    if (ip === '37.140.192.64') {
        // Правильный DNS
        validationResult.innerHTML = '<span style="color: #48bb78;">✅ Правильно! Вы нашли IP-адрес сайта nogkolledzh.ru</span>';
        ipInput.style.borderColor = '#48bb78';
        updateQuest(questId, true);
        showAchievement('🌐 Отлично! Вы освоили работу с DNS!');
    } else {
        // Неправильный DNS
        validationResult.innerHTML = '<span style="color: #e53e3e;">❌ Неправильный IP. Используйте команду "nslookup nogkolledzh.ru" чтобы найти правильный IP</span>';
        ipInput.style.borderColor = '#e53e3e';
    }
}

// Проверка задания со скриптом
function checkScriptTask(questId) {
    const input = document.getElementById(`ip-input-${questId}`);
    const validationResult = document.getElementById(`validation-${questId}`);
    const username = input.value.trim();
    
    // Не строгая проверка - просто проверяем, что введено какое-то значение
    if (username && username.length > 0) {
        // Правильный ответ
        validationResult.innerHTML = '<span style="color: #48bb78;">✅ Отлично! Вы создали свой первый скрипт!</span>';
        input.style.borderColor = '#48bb78';
        updateQuest(questId, true);
        showAchievement('⚡ Поздравляем! Вы стали Скриптовым магом!');
        achievements.scriptMaster.unlocked = true;
    } else {
        // Неправильный ответ
        validationResult.innerHTML = '<span style="color: #e53e3e;">❌ Введите имя пользователя из вывода скрипта</span>';
        input.style.borderColor = '#e53e3e';
    }
}

// ========== ОСНОВНЫЕ ФУНКЦИИ ИГРЫ ==========

// Инициализация игры
function initGame() {
    loadProgress();
    updateUI();
    showSection('theory');
    updateAllQuestStatuses();
    updateMap();
    updateTheoryNodes();
    updateNavigation();
    
    // Инициализируем карту теории
    showTheoryMap();
    
    // Инициализируем спойлеры для активной карточки теории
    setTimeout(() => {
        const activeCard = document.querySelector('.theory-card.active');
        if (activeCard) {
            initSpoilers(activeCard);
        }
    }, 100);
    
    // Инициализируем проверку завершения уровней
    checkLevelCompletion(1);
    checkLevelCompletion(2);
    checkLevelCompletion(3);
    checkLevelCompletion(4);
    checkLevelCompletion(5);
    
    // Если все квесты завершены, показываем финальный экран
    if (isAllQuestsCompleted()) {
        showFinalScreen();
    }
}

// Навигация по разделам
function showSection(sectionName) {
    // Скрываем все разделы
    document.querySelectorAll('.game-section').forEach(section => {
        section.classList.remove('active');
    });

    // Убираем активность со всех кнопок навигации
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // Показываем нужный раздел
    if (sectionName === 'theory') {
        document.getElementById('theory-section').classList.add('active');
        document.querySelector('.nav-btn[onclick="showSection(\'theory\')"]').classList.add('active');
        showTheoryMap();
    } else if (sectionName === 'map') {
        // Проверяем, пройдена ли теория
        if (!isAllTheoryCompleted()) {
            showAchievement('📚 Сначала изучите всю теорию!');
            showSection('theory');
            return;
        }
        document.getElementById('map-section').classList.add('active');
        document.querySelector('.nav-btn[onclick="showSection(\'map\')"]').classList.add('active');
        updateMap();
    } else if (sectionName === 'achievements') {
        document.getElementById('achievements-section').classList.add('active');
        document.querySelector('.nav-btn[onclick="showSection(\'achievements\')"]').classList.add('active');
        updateAchievementsSection();
    } else if (sectionName === 'quests') {
        document.getElementById('quests-section').classList.add('active');
    } else if (sectionName === 'final') {
        document.getElementById('final-section').classList.add('active');
    }
}

// Показать конкретный уровень
function showLevel(levelNumber) {
    // Проверяем, доступен ли уровень
    const levelNode = document.querySelector(`.level-node[data-level="${levelNumber}"]`);
    if (levelNode.classList.contains('locked') || levelNode.classList.contains('hidden')) {
        return;
    }
    
    currentLevel = levelNumber;
    
    // Скрываем все уровни
    document.querySelectorAll('.quest-level').forEach(level => {
        level.classList.remove('active');
    });
    
    // Показываем выбранный уровень
    document.getElementById(`level-${levelNumber}`).classList.add('active');
    
    // Обновляем заголовок уровня
    const levelTitles = {
        1: "Уровень 1: Файловый мастер",
        2: "Уровень 2: Сетевой детектив", 
        3: "Уровень 3: Сетевой гуру",
        4: "Уровень 4: Секретное задание"
    };
    document.getElementById('current-level-title').textContent = levelTitles[levelNumber];
    
    // Переходим к разделу квестов
    showSection('quests');
    updateLevelProgress();
    
    // Проверяем и показываем кнопку завершения уровня
    checkLevelCompletion(levelNumber);
}

// Обновление карты уровней
function updateMap() {
    // Обновляем статусы узлов на карте
    document.querySelectorAll('.level-node').forEach(node => {
        const level = parseInt(node.getAttribute('data-level'));

        // Обновляем видимость линии между уровнем 4 и 5
        updateLevel4To5Connection();

        // Для уровня 4 обрабатываем отдельно
        if (level === 4) {
            // Проверяем, завершены ли уровни 1-3
            const levelsCompleted = isLevelCompleted(1) && isLevelCompleted(2) && isLevelCompleted(3);

            if (isLevelCompleted(4)) {
                // Уровень 4 завершен
                node.classList.remove('hidden', 'locked', 'secret-level');
                node.classList.add('completed');
                node.querySelector('.node-status').textContent = 'Завершено';
            } else if (levelsCompleted) {
                // Уровни 1-3 завершены, уровень 4 доступен
                node.classList.remove('hidden', 'locked', 'secret-level');
                node.classList.add('active');
                node.querySelector('.node-status').textContent = 'Доступно';
            } else {
                // Уровни 1-3 не завершены, уровень 4 виден но заблокирован
                node.classList.remove('hidden', 'secret-level');
                node.classList.add('locked');
                node.querySelector('.node-status').textContent = 'Заблокировано';
            }

            // Обновляем прогресс на карте для уровня 4 тоже
            updateLevelProgressOnMap(level);
            return;
        }

        // Для уровня 5 (секретный уровень) обрабатываем отдельно
        if (level === 5) {
            // Уровень 5 виден только если уровень 4 завершен
            if (isLevelCompleted(4)) {
                node.classList.remove('hidden', 'locked');
                node.classList.add('active', 'secret-level');
                node.querySelector('.node-status').textContent = 'Секретный уровень';
            } else {
                // Уровень 4 не завершен, скрываем уровень 5
                node.classList.add('hidden');
                node.classList.remove('active', 'completed', 'secret-level');
            }

            // Обновляем прогресс на карте для уровня 5 тоже
            updateLevelProgressOnMap(level);
            return;
        }

        // Обычная логика для уровней 1-3
        node.classList.remove('active', 'completed', 'locked', 'hidden');

        // Уровень 1 доступен после прохождения теории
        if (level === 1 && isAllTheoryCompleted()) {
            node.classList.add('active');
            node.querySelector('.node-status').textContent = 'Доступно';
        }
        // Уровни 2-3 доступны только если предыдущий уровень завершен
        else if (level > 1) {
            const prevLevelCompleted = isLevelCompleted(level - 1);

            if (prevLevelCompleted) {
                node.classList.add('active');
                node.querySelector('.node-status').textContent = 'Доступно';
            } else {
                node.classList.add('locked');
                node.querySelector('.node-status').textContent = 'Заблокировано';
            }
        } else {
            node.classList.add('locked');
            node.querySelector('.node-status').textContent = 'Заблокировано';
        }

        // Проверяем, завершен ли уровень
        if (isLevelCompleted(level)) {
            node.classList.remove('active', 'locked');
            node.classList.add('completed');
            node.querySelector('.node-status').textContent = 'Завершено';
        }

        // Обновляем прогресс на карте
        updateLevelProgressOnMap(level);
    });

    // Обновляем видимость легенды для секретного уровня
    updateSecretLevelLegend();
}

// Проверка завершенности уровня
function isLevelCompleted(level) {
    const levelQuests = Object.keys(gameData.quests)
        .filter(questId => questId.startsWith(level + '.'));

    // Защита: если в уровне нет квестов, не считаем его завершенным
    if (levelQuests.length === 0) return false;

    return levelQuests.every(questId => gameData.quests[questId].completed);
}

// Обновление видимости линии между уровнем 4 и 5 и текста секретного уровня
function updateLevel4To5Connection() {
    const connectionLine = document.querySelector('.level-4-to-5-connection');
    const secretText = document.querySelector('.level-5-secret-text');

    if (connectionLine) {
        if (isLevelCompleted(4)) {
            // Уровень 4 завершен - показываем линию
            connectionLine.classList.remove('hidden');
        } else {
            // Уровень 4 не завершен - скрываем линию
            connectionLine.classList.add('hidden');
        }
    }

    if (secretText) {
        if (isLevelCompleted(4)) {
            // Уровень 4 завершен - показываем текст "Секретный уровень" с анимацией
            secretText.classList.add('visible');
        } else {
            // Уровень 4 не завершен - скрываем текст "Секретный уровень"
            secretText.classList.remove('visible');
        }
    }
}

// Обновление видимости легенды для секретного уровня
function updateSecretLevelLegend() {
    const secretLegendItem = document.querySelector('.map-legend .legend-item:last-child');

    if (secretLegendItem) {
        if (isLevelCompleted(4)) {
            // Уровень 4 завершен - показываем легенду для секретного уровня
            secretLegendItem.classList.remove('hidden');
        } else {
            // Уровень 4 не завершен - скрываем легенду для секретного уровня
            secretLegendItem.classList.add('hidden');
        }
    }
}

// Обновление прогресса уровня на карте
function updateLevelProgressOnMap(level) {
    const levelQuests = Object.keys(gameData.quests)
        .filter(questId => questId.startsWith(level + '.'));
    
    const completedQuests = levelQuests.filter(questId => gameData.quests[questId].completed);
    const totalXP = levelQuests.reduce((sum, questId) => sum + gameData.quests[questId].xp, 0);
    const earnedXP = completedQuests.reduce((sum, questId) => sum + gameData.quests[questId].xp, 0);
    
    const progress = totalXP > 0 ? (earnedXP / totalXP) * 100 : 0;
    
    // Обновляем прогресс-бар
    const progressBar = document.getElementById(`map-progress-${level}`);
    if (progressBar) {
        progressBar.style.width = `${progress}%`;
    }
    
    // Обновляем текст XP
    const xpText = document.getElementById(`map-xp-${level}`);
    if (xpText) {
        xpText.textContent = `${earnedXP}/${totalXP} XP`;
    }
}

// Обновление прогресса текущего уровня
function updateLevelProgress() {
    const levelQuests = Object.keys(gameData.quests)
        .filter(questId => questId.startsWith(currentLevel + '.'));
    
    const completedQuests = levelQuests.filter(questId => gameData.quests[questId].completed);
    const totalXP = levelQuests.reduce((sum, questId) => sum + gameData.quests[questId].xp, 0);
    const earnedXP = completedQuests.reduce((sum, questId) => sum + gameData.quests[questId].xp, 0);
    
    const progress = totalXP > 0 ? (earnedXP / totalXP) * 100 : 0;
    
    // Обновляем прогресс-бар
    const progressBar = document.getElementById('level-progress-fill');
    if (progressBar) {
        progressBar.style.width = `${progress}%`;
    }
    
    // Обновляем текст прогресса
    const progressText = document.getElementById('level-progress-text');
    if (progressText) {
        progressText.textContent = `${Math.round(progress)}%`;
    }
}

// Обновление квеста
function updateQuest(questId, completed) {
    if (gameData.quests[questId] && gameData.quests[questId].unlocked) {
        gameData.quests[questId].completed = completed;
        
        // Пересчитываем XP
        calculateXP();
        
        // Обновляем интерфейс
        updateQuestStatus(questId);
        updateUI();
        checkLevelUnlocks();
        checkAchievements();
        saveProgress();
        
        // Обновляем прогресс уровня
        updateLevelProgress();
        updateMap();
        
        // Проверяем завершение текущего уровня
        const level = parseInt(questId.split('.')[0]);
        checkLevelCompletion(level);
        
        // Показываем ачивку, если квест завершен
        if (completed) {
            showAchievement(`Квест завершен! +${gameData.quests[questId].xp} XP`);
        }
        
        // Проверяем, завершена ли вся игра
        if (isAllQuestsCompleted()) {
            setTimeout(() => {
                showFinalScreen();
            }, 1000);
        }
    }
}

// Расчет XP
function calculateXP() {
    let totalXP = 0;
    
    // Считаем XP за квесты
    Object.values(gameData.quests).forEach(quest => {
        if (quest.completed && quest.unlocked) {
            totalXP += quest.xp;
        }
    });
    
    gameData.xp = totalXP;
    updateLevel();
}

// Обновление уровня
function updateLevel() {
    let newLevel = 1;
    let newRank = "Стажер";

    // Находим текущий уровень на основе завершенных уровней, а не XP
    // Уровень 1: всегда доступен
    newLevel = 1;
    newRank = "Стажер";

    // Уровень 2: если завершен уровень 1
    if (isLevelCompleted(1)) {
        newLevel = 2;
        newRank = "Ученик создания";
    }

    // Уровень 3: если завершен уровень 2
    if (isLevelCompleted(2)) {
        newLevel = 3;
        newRank = "Исследователь сетей";
    }

    // Уровень 4: если завершен уровень 3
    if (isLevelCompleted(3)) {
        newLevel = 4;
        newRank = "Мастер скриптов";
    }

    // Уровень 5: если завершен уровень 5 (а не уровень 4)
    if (isLevelCompleted(5)) {
        newLevel = 5;
        newRank = "Мастер скриптов";
    }

    // Проверяем, изменился ли уровень
    if (newLevel !== gameData.level) {
        gameData.level = newLevel;
        gameData.rank = newRank;
        showAchievement(`Новый уровень! ${newLevel} - ${newRank}`);
    }
}

// Проверка разблокировки уровней
function checkLevelUnlocks() {
    // Уровень 2 (сети) разблокируется при 30 XP
    if (gameData.xp >= 30) {
        unlockQuests(['2.1', '2.2']);
    }

    // Уровень 3 (продвинутые сети) разблокируется при 55 XP
    if (gameData.xp >= 55) {
        unlockQuests(['3.1', '3.2']);
    }

    // Уровень 4 (скрипты) разблокируется при завершении уровней 1-3
    if (isLevelCompleted(1) && isLevelCompleted(2) && isLevelCompleted(3)) {
        unlockQuests(['4.1']);
        showAchievement('⚡ Секретное задание разблокировано!');
    }

    // Уровень 5 (секретный уровень) разблокируется при завершении уровня 4
    if (isLevelCompleted(4)) {
        unlockQuests(['5.1']);
        showSecretLevelUnlockedModal();
    }
}

// Разблокировка квестов
function unlockQuests(questIds) {
    questIds.forEach(questId => {
        if (gameData.quests[questId]) {
            gameData.quests[questId].unlocked = true;
            updateQuestStatus(questId);

            // Включаем input и button для IP-квестов (1.2, 2.1, 3.1, 3.2, 4.1, 5.1)
            if (questId === '1.2' || questId === '2.1' || questId === '3.1' || questId === '3.2' || questId === '4.1' || questId === '5.1') {
                const ipInput = document.getElementById(`ip-input-${questId}`);
                const checkButton = document.getElementById(`check-btn-${questId}`);
                if (ipInput) {
                    ipInput.disabled = false;
                    if (questId === '1.2') {
                        ipInput.placeholder = "Введите число";
                    } else if (questId === '2.1') {
                        ipInput.placeholder = "10.0.2.x";
                    } else if (questId === '3.1') {
                        ipInput.placeholder = "Введите IP шлюза";
                    } else if (questId === '3.2') {
                        ipInput.placeholder = "";
                    } else if (questId === '4.1') {
                        ipInput.placeholder = "Введите имя пользователя";
                    }
                }
                if (checkButton) checkButton.disabled = false;
            }

            // Включаем чекбокс для обычных квестов
            const questCard = document.querySelector(`[data-quest="${questId}"]`);
            const checkbox = questCard?.querySelector('input[type="checkbox"]');
            if (checkbox) {
                checkbox.disabled = false;
            }
        }
    });

    // Инициализируем обработчики событий для новых полей ввода
    initInputEventListeners();
}

// Обновление статуса квеста
function updateQuestStatus(questId) {
    const statusElement = document.getElementById(`status-${questId}`);
    const quest = gameData.quests[questId];
    
    if (statusElement && quest) {
        if (!quest.unlocked) {
            statusElement.textContent = '🔒 Заблокировано';
            statusElement.className = 'quest-status status-locked';
        } else if (quest.completed) {
            statusElement.textContent = '🟢 Завершено';
            statusElement.className = 'quest-status status-completed';
        } else {
            statusElement.textContent = '🟡 Не завершено';
            statusElement.className = 'quest-status status-in-progress';
        }
    }
}

// Обновление всех статусов квестов
function updateAllQuestStatuses() {
    Object.keys(gameData.quests).forEach(questId => {
        updateQuestStatus(questId);
        
        // Обновляем состояние чекбоксов и полей ввода
        const questCard = document.querySelector(`[data-quest="${questId}"]`);
        const checkbox = questCard?.querySelector('input[type="checkbox"]');
        const quest = gameData.quests[questId];
        
        if (checkbox) {
            checkbox.checked = quest.completed;
            checkbox.disabled = !quest.unlocked;
        }
        
        // Обновляем состояние полей ввода для IP-квестов
        if ((questId === '1.2' || questId === '2.1' || questId === '3.1' || questId === '3.2' || questId === '4.1' || questId === '5.1') && quest.unlocked) {
            const ipInput = document.getElementById(`ip-input-${questId}`);
            const checkButton = document.getElementById(`check-btn-${questId}`);
            if (ipInput) ipInput.disabled = false;
            if (checkButton) checkButton.disabled = false;
        }
    });
}

// Копирование команды
function copyCommand(element) {
    const command = element.textContent;
    navigator.clipboard.writeText(command).then(() => {
        // Сохраняем оригинальные стили
        const originalBg = element.style.backgroundColor;
        const originalText = element.textContent;
        
        // Визуальный фидбек
        element.style.backgroundColor = '#48bb78';
        element.style.color = 'white';
        element.textContent = '✓ Скопировано!';
        
        setTimeout(() => {
            element.style.backgroundColor = originalBg;
            element.style.color = '';
            element.textContent = originalText;
        }, 1500);
    }).catch(err => {
        console.log('Ошибка копирования:', err);
        element.style.backgroundColor = '#e53e3e';
        element.textContent = '❌ Ошибка';
        setTimeout(() => {
            element.style.backgroundColor = '#edf2f7';
            element.textContent = command;
        }, 1500);
    });
}

// Проверка и разблокировка достижений
function checkAchievements() {
    // Проверяем достижения по мере выполнения условий

    // 1. Первый шаг - завершен хотя бы один квест
    const anyQuestCompleted = Object.values(gameData.quests).some(quest => quest.completed);
    if (anyQuestCompleted && !achievements.firstQuest.unlocked) {
        achievements.firstQuest.unlocked = true;
        showAchievement(`🏆 ${achievements.firstQuest.name}: ${achievements.firstQuest.desc}`);
    }

    // 2. Ученик создания - завершены все квесты уровня 1 (файлы)
    const level1Quests = ['1.1', '1.2'];
    const level1Completed = level1Quests.every(questId => gameData.quests[questId]?.completed);
    if (level1Completed && !achievements.fileMaster.unlocked) {
        achievements.fileMaster.unlocked = true;
        showAchievement(`🏆 ${achievements.fileMaster.name}: ${achievements.fileMaster.desc}`);
    }

    // 3. Исследователь сетей - завершены все квесты уровня 2 (сети)
    const level2Quests = ['2.1', '2.2'];
    const level2Completed = level2Quests.every(questId => gameData.quests[questId]?.completed);
    if (level2Completed && !achievements.networkMaster.unlocked) {
        achievements.networkMaster.unlocked = true;
        showAchievement(`🏆 ${achievements.networkMaster.name}: ${achievements.networkMaster.desc}`);
    }

    // 4. Гуру сетей - завершены все квесты уровня 3 (продвинутые сети)
    const level3Quests = ['3.1', '3.2'];
    const level3Completed = level3Quests.every(questId => gameData.quests[questId]?.completed);
    if (level3Completed && !achievements.networkGuru.unlocked) {
        achievements.networkGuru.unlocked = true;
        showAchievement(`🏆 ${achievements.networkGuru.name}: ${achievements.networkGuru.desc}`);
    }

    // 5. Мастер скриптов - завершен квест уровня 4 (скрипты)
    if (gameData.quests['4.1']?.completed && !achievements.scriptMaster.unlocked) {
        achievements.scriptMaster.unlocked = true;
        showAchievement(`🏆 ${achievements.scriptMaster.name}: ${achievements.scriptMaster.desc}`);
    }

    // 6. Теоретик - изучена вся теория
    if (isAllTheoryCompleted() && !achievements.theoryMaster.unlocked) {
        achievements.theoryMaster.unlocked = true;
        showAchievement(`🏆 ${achievements.theoryMaster.name}: ${achievements.theoryMaster.desc}`);
    }

    // 7. Отличный сисадмин - завершены все квесты
    const allQuestIds = Object.keys(gameData.quests);
    const allQuestsCompleted = allQuestIds.every(questId => gameData.quests[questId].completed);
    if (allQuestsCompleted && !achievements.allQuests.unlocked) {
        achievements.allQuests.unlocked = true;
        showAchievement(`🏆 ${achievements.allQuests.name}: ${achievements.allQuests.desc}`);
    }
}

// Показ достижения
function showAchievement(text) {
    const modal = document.getElementById('achievement-modal');
    const title = document.getElementById('achievement-title');
    const achievementText = document.getElementById('achievement-text');
    
    achievementText.textContent = text;
    modal.style.display = 'block';
    
    // Автоматически скрываем через 4 секунды
    setTimeout(() => {
        if (modal.style.display === 'block') {
            closeModal();
        }
    }, 4000);
}

// Закрытие модального окна
function closeModal() {
    const modal = document.getElementById('achievement-modal');
    modal.style.display = 'none';
}

// Показ модального окна с достижениями
function showAchievementsSummary() {
    const modal = document.getElementById('achievements-modal');
    const achievementsList = document.getElementById('achievements-modal-list');

    // Очищаем список достижений
    achievementsList.innerHTML = '';

    // Создаем элементы для каждого достижения
    for (const [key, achievement] of Object.entries(achievements)) {
        const achievementItem = document.createElement('div');
        achievementItem.className = `achievement-modal-item ${achievement.unlocked ? 'completed' : 'locked'}`;

        // Иконка достижения
        const iconSpan = document.createElement('span');
        iconSpan.className = 'achievement-modal-icon';

        // Определяем иконку в зависимости от ключа
        switch(key) {
            case 'firstQuest': iconSpan.textContent = '🎯'; break;
            case 'fileMaster': iconSpan.textContent = '📁'; break;
            case 'networkMaster': iconSpan.textContent = '🌐'; break;
            case 'networkGuru': iconSpan.textContent = '🚀'; break;
            case 'scriptMaster': iconSpan.textContent = '⚡'; break;
            case 'allQuests': iconSpan.textContent = '🎮'; break;
            case 'theoryMaster': iconSpan.textContent = '📚'; break;
            default: iconSpan.textContent = '🏆';
        }

        // Информация о достижении
        const infoDiv = document.createElement('div');
        infoDiv.className = 'achievement-modal-info';

        const titleStrong = document.createElement('strong');
        titleStrong.textContent = achievement.name;

        const descP = document.createElement('p');
        descP.textContent = achievement.desc;

        infoDiv.appendChild(titleStrong);
        infoDiv.appendChild(descP);

        // Статус достижения
        const statusSpan = document.createElement('span');
        statusSpan.className = 'achievement-status';
        statusSpan.textContent = achievement.unlocked ? '🟢 Получено' : '🔒 Заблокировано';
        statusSpan.style.marginLeft = '10px';
        statusSpan.style.fontSize = '0.9em';

        achievementItem.appendChild(iconSpan);
        achievementItem.appendChild(infoDiv);
        achievementItem.appendChild(statusSpan);

        achievementsList.appendChild(achievementItem);
    }

    // Показываем модальное окно
    modal.style.display = 'block';
}

// Закрытие модального окна с достижениями
function closeAchievementsModal() {
    const modal = document.getElementById('achievements-modal');
    modal.style.display = 'none';
}

// Показ модального окна для секретного уровня
function showSecretLevelUnlockedModal() {
    // Создаем модальное окно
    const modal = document.createElement('div');
    modal.id = 'secret-level-modal';
    modal.className = 'modal';
    modal.style.display = 'block';

    // Создаем контент модального окна
    const modalContent = document.createElement('div');
    modalContent.className = 'modal-content';
    modalContent.style.textAlign = 'center';

    // Заголовок
    const title = document.createElement('h2');
    title.textContent = '🎉 Секретный уровень разблокирован!';
    title.style.color = '#48bb78';

    // Текст
    const text = document.createElement('p');
    text.textContent = 'Поздравляем! Вы завершили уровень 4 и разблокировали секретный уровень!';
    text.style.margin = '15px 0';
    text.style.fontSize = '1.1em';

    // Кнопка
    const button = document.createElement('button');
    button.textContent = '🗺️ Перейти на карту';
    button.style.backgroundColor = '#48bb78';
    button.style.color = 'white';
    button.style.border = 'none';
    button.style.padding = '10px 20px';
    button.style.borderRadius = '5px';
    button.style.cursor = 'pointer';
    button.style.fontSize = '1em';
    button.style.marginTop = '15px';

    // Обработчик кнопки
    button.onclick = function() {
        // Закрываем модальное окно
        modal.style.display = 'none';
        document.body.removeChild(modal);

        // Переходим на карту
        showSection('map');

        // Прокручиваем к секретному уровню
        setTimeout(() => {
            const secretLevel = document.querySelector('.level-node[data-level="5"]');
            if (secretLevel) {
                secretLevel.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }, 500);
    };

    // Добавляем элементы в модальное окно
    modalContent.appendChild(title);
    modalContent.appendChild(text);
    modalContent.appendChild(button);
    modal.appendChild(modalContent);

    // Добавляем модальное окно на страницу
    document.body.appendChild(modal);
}

// Обновление раздела достижений
function updateAchievementsSection() {
    const achievementsContent = document.getElementById('achievements-content');

    // Очищаем содержимое
    achievementsContent.innerHTML = '';

    // Создаем контейнер для списка достижений
    const achievementsList = document.createElement('div');
    achievementsList.className = 'achievements-list';

    // Определяем хронологический порядок достижений
    const chronologicalOrder = [
        'theoryMaster',    // Изучите всю теорию
        'firstQuest',      // Первый шаг
        'fileMaster',      // Файловый мастер
        'networkMaster',   // Сетевой детектив
        'networkGuru',     // Сетевой гуру
        'scriptMaster',    // Скриптовый маг
        'allQuests'        // Великий сисадмин
    ];

    // Создаем элементы для каждого достижения в хронологическом порядке
    chronologicalOrder.forEach(key => {
        const achievement = achievements[key];
        if (achievement) {
            const achievementItem = document.createElement('div');
            achievementItem.className = `achievement-item ${achievement.unlocked ? 'completed' : 'locked'}`;

            // Иконка достижения
            const iconSpan = document.createElement('span');
            iconSpan.className = 'achievement-icon';

            // Определяем иконку в зависимости от ключа
            switch(key) {
                case 'firstQuest': iconSpan.textContent = '🎯'; break;
                case 'fileMaster': iconSpan.textContent = '📁'; break;
                case 'networkMaster': iconSpan.textContent = '🌐'; break;
                case 'networkGuru': iconSpan.textContent = '🚀'; break;
                case 'scriptMaster': iconSpan.textContent = '⚡'; break;
                case 'allQuests': iconSpan.textContent = '🎮'; break;
                case 'theoryMaster': iconSpan.textContent = '📚'; break;
                default: iconSpan.textContent = '🏆';
            }

            // Информация о достижении
            const infoDiv = document.createElement('div');
            infoDiv.className = 'achievement-info';

            const titleStrong = document.createElement('strong');
            titleStrong.textContent = achievement.name;

            const descP = document.createElement('p');
            descP.textContent = achievement.desc;

            infoDiv.appendChild(titleStrong);
            infoDiv.appendChild(descP);

            // Статус достижения
            const statusSpan = document.createElement('span');
            statusSpan.className = 'achievement-status';
            statusSpan.textContent = achievement.unlocked ? '🟢 Получено' : '🔒 Заблокировано';

            achievementItem.appendChild(iconSpan);
            achievementItem.appendChild(infoDiv);
            achievementItem.appendChild(statusSpan);

            achievementsList.appendChild(achievementItem);
        }
    });

    achievementsContent.appendChild(achievementsList);
}

// Обновление интерфейс
function updateUI() {
    // Обновляем XP и уровень
    document.getElementById('xp').textContent = gameData.xp;
    document.getElementById('level').textContent = gameData.level;
    document.getElementById('rank').textContent = gameData.rank;

    // Находим XP для следующего уровня
    const nextLevel = levels.find(level => level.level === gameData.level + 1);
    let xpNeeded = nextLevel ? nextLevel.xpNeeded : levels[levels.length - 1].xpNeeded;

    // Если все квесты завершены, показываем 125/125 (учитывая секретное задание)
    if (isAllQuestsCompleted()) {
        xpNeeded = 125;
    }

    document.getElementById('xp-needed').textContent = xpNeeded;

    // Обновляем прогресс-бар
    const currentLevelData = levels.find(level => level.level === gameData.level);
    const nextLevelData = levels.find(level => level.level === gameData.level + 1);

    if (currentLevelData && nextLevelData) {
        const xpInLevel = gameData.xp - currentLevelData.xpNeeded;
        const xpForLevel = nextLevelData.xpNeeded - currentLevelData.xpNeeded;
        const progress = (xpInLevel / xpForLevel) * 100;
        document.getElementById('progress-fill').style.width = `${Math.min(progress, 100)}%`;
    } else {
        document.getElementById('progress-fill').style.width = '100%';
    }

    // Применяем золотой эффект к XP, если достигнут максимум (125/125)
    const xpElement = document.getElementById('xp');
    const xpNeededElement = document.getElementById('xp-needed');

    if (gameData.xp >= 125 && isAllQuestsCompleted()) {
        xpElement.classList.add('golden-xp');
        xpNeededElement.classList.add('golden-xp');
    } else {
        xpElement.classList.remove('golden-xp');
        xpNeededElement.classList.remove('golden-xp');
    }

    // Обновляем статусы квестов
    updateAllQuestStatuses();
}

// Сохранение прогресса
function saveProgress() {
    const saveData = {
        xp: gameData.xp,
        level: gameData.level,
        rank: gameData.rank,
        theory: gameData.theory,
        quests: gameData.quests,
        achievements: achievements
    };
    localStorage.setItem('sysadminGameProgress', JSON.stringify(saveData));
}

// Загрузка прогресса
function loadProgress() {
    const saved = localStorage.getItem('sysadminGameProgress');
    if (saved) {
        const saveData = JSON.parse(saved);
        gameData.xp = saveData.xp || 0;
        gameData.level = saveData.level || 1;
        gameData.rank = saveData.rank || "Стажер";
        gameData.theory = saveData.theory || gameData.theory;
        gameData.quests = saveData.quests || gameData.quests;
        
        if (saveData.achievements) {
            Object.keys(saveData.achievements).forEach(key => {
                if (achievements[key]) {
                    achievements[key].unlocked = saveData.achievements[key].unlocked;
                }
            });
        }
        
        checkTheoryCompletion();
        checkLevelUnlocks();
    }
}

// ========== ФУНКЦИИ ЗАВЕРШЕНИЯ УРОВНЕЙ ==========

// Проверка завершения уровня и показа кнопки перехода
function checkLevelCompletion(level) {
    const levelCompleteSection = document.getElementById(`level-${level}-complete`);
    if (isLevelCompleted(level)) {
        levelCompleteSection.style.display = 'block';
        
        // Автоматически разблокируем следующий уровень на карте
        if (level < 5) {
            // Уровень разблокируется через checkLevelUnlocks по XP
            updateMap();
        }
    } else {
        levelCompleteSection.style.display = 'none';
    }
}

// Функция проверки завершения всех квестов
function isAllQuestsCompleted() {
    return Object.values(gameData.quests).every(quest => quest.completed);
}

// Функция показа финального экрана
function showFinalScreen() {
    // Обновляем статистику на финальном экране
    document.getElementById('final-level').textContent = gameData.level;
    document.getElementById('final-xp').textContent = gameData.xp;
    document.getElementById('final-rank').textContent = gameData.rank;
    
    // Показываем финальный экран
    showSection('final');
}

// Сброс прогресса
function resetProgress() {
    if (confirm('Вы уверены, что хотите сбросить весь прогресс и начать заново?')) {
        localStorage.removeItem('sysadminGameProgress');
        location.reload();
    }
}

// Инициализация обработчиков событий для полей ввода
function initInputEventListeners() {
    // Находим все поля ввода для квестов
    const questInputs = document.querySelectorAll('.ip-input');

    questInputs.forEach(input => {
        // Проверяем, не добавлен ли уже обработчик
        if (input.dataset.enterHandlerInitialized === 'true') {
            return;
        }

        // Добавляем обработчик нажатия клавиши Enter
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                // Находим ID квеста из ID input
                const inputId = input.id;
                const questId = inputId.replace('ip-input-', '');

                // Находим соответствующую кнопку проверки
                const checkButton = document.getElementById(`check-btn-${questId}`);

                // Если кнопка существует и не заблокирована, вызываем ее обработчик
                if (checkButton && !checkButton.disabled) {
                    // Определяем, какую функцию проверки нужно вызвать
                    if (questId === '1.2') {
                        checkFoldersCount(questId);
                    } else if (questId === '2.1') {
                        checkIP(questId);
                    } else if (questId === '3.1') {
                        checkGateway(questId);
                    } else if (questId === '3.2') {
                        checkDNS(questId);
                    } else if (questId === '4.1') {
                        checkScriptTask(questId);
                    } else if (questId === '5.1') {
                        checkScriptTask(questId);
                    }
                }
            }
        });

        // Помечаем как инициализированный
        input.dataset.enterHandlerInitialized = 'true';
    });
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    // Кнопка сброса прогресса
    const resetBtn = document.createElement('button');
    resetBtn.textContent = '🔄 Сброс';
    resetBtn.style.position = 'fixed';
    resetBtn.style.top = '10px';
    resetBtn.style.right = '10px';
    resetBtn.style.zIndex = '1000';
    resetBtn.style.background = '#e53e3e';
    resetBtn.style.color = 'white';
    resetBtn.style.border = 'none';
    resetBtn.style.padding = '5px 10px';
    resetBtn.style.borderRadius = '5px';
    resetBtn.style.cursor = 'pointer';
    resetBtn.onclick = resetProgress;
    document.body.appendChild(resetBtn);

    // Инициализируем спойлеры для всех существующих элементов
    initSpoilers(document);

    // Инициализируем обработчики событий для полей ввода
    initInputEventListeners();

    // Также инициализируем для активной карточки теории, если она есть
    const activeCard = document.querySelector('.theory-card.active');
    if (activeCard) {
        initSpoilers(activeCard);
    }
});
