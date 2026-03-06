/**
 * 🐰 可爱日记本 - Main Application Script
 */

// ===== Constants =====
const STICKERS = {
    animals: ['🐰', '🐱', '🐶', '🐼', '🦊', '🐻', '🐸', '🐧', '🦋', '🐝', '🐣', '🐷'],
    expressions: ['😊', '😍', '🥰', '😄', '🤗', '😎', '🥺', '😴', '😂', '🥳', '😇', '🤩'],
    nature: ['🌸', '🌺', '🌻', '🌈', '⭐', '🌙', '☁️', '🍀', '🌿', '🌷', '🌹', '💐'],
    food: ['🍰', '🧁', '🍩', '🍭', '🍪', '🍓', '🍑', '🧃', '🍦', '🍡', '🎂', '🍫'],
    decorations: ['❤️', '💕', '✨', '🎀', '🎈', '🎉', '💌', '🏷️', '🎁', '💝', '🔮', '🪄'],
    marks: ['📌', '📎', '🔖', '📍', '💡', '🎯', '🏅', '🏆', '📝', '🗂️', '📋', '🗓️']
};

const BACKGROUNDS = [
    { name: '纯白', color: '#FFFFFF' },
    { name: '淡粉', color: '#FFF0F5' },
    { name: '淡蓝', color: '#F0F8FF' },
    { name: '淡绿', color: '#F0FFF0' },
    { name: '淡黄', color: '#FFFFF0' },
    { name: '淡紫', color: '#F8F0FF' },
    { name: '奶茶色', color: '#FFF5E6' },
    { name: '灰蓝', color: '#F0F4F8' },
    { name: '樱花粉', color: '#FFE4E9' },
];

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

// ===== Theme definitions =====
const THEMES = {
    pink: { primary: '#FF6B8A', primaryLight: '#FFB5C2', primaryPale: '#FFE0E8', secondary: '#7C5CFC', secondaryLight: '#B8A9FF', bgMain: '#FFF5F5', border: '#F0E0E8' },
    purple: { primary: '#7C5CFC', primaryLight: '#B8A9FF', primaryPale: '#EDE5FF', secondary: '#FF6B8A', secondaryLight: '#FFB5C2', bgMain: '#F8F5FF', border: '#E8E0F0' },
    blue: { primary: '#3B82F6', primaryLight: '#93C5FD', primaryPale: '#DBEAFE', secondary: '#8B5CF6', secondaryLight: '#C4B5FD', bgMain: '#F0F7FF', border: '#D8E8F5' },
    green: { primary: '#10B981', primaryLight: '#6EE7B7', primaryPale: '#D1FAE5', secondary: '#3B82F6', secondaryLight: '#93C5FD', bgMain: '#F0FFF8', border: '#D0EDE0' },
    orange: { primary: '#F59E0B', primaryLight: '#FCD34D', primaryPale: '#FEF3C7', secondary: '#EF4444', secondaryLight: '#FCA5A5', bgMain: '#FFFBF0', border: '#F0E8D0' },
};

// ===== Paper style definitions =====
const PAPER_STYLES = [
    { id: 'plain', name: '纯白', icon: '📄', bg: '#FFFFFF', css: '' },
    { id: 'cream', name: '奶油白', icon: '🍦', bg: '#FFFEF5', css: '' },
    { id: 'parchment', name: '羊皮纸', icon: '📜', bg: '#FDF6E3', css: '' },
    { id: 'rose', name: '玫瑰粉', icon: '🌹', bg: '#FFF0F3', css: '' },
    { id: 'sky', name: '天空蓝', icon: '☁️', bg: '#F0F8FF', css: '' },
    { id: 'mint', name: '薄荷绿', icon: '🍀', bg: '#F0FFF4', css: '' },
    { id: 'lavender', name: '薰衣草', icon: '💜', bg: '#F5F0FF', css: '' },
    { id: 'kraft', name: '牛皮纸', icon: '📦', bg: '#E8D5B7', css: '' },
    {
        id: 'grid', name: '方格纸', icon: '📐', bg: '#FFFFFF',
        css: 'background-image: linear-gradient(rgba(200,200,220,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(200,200,220,0.3) 1px, transparent 1px); background-size: 24px 24px;'
    },
    {
        id: 'lined', name: '横线纸', icon: '📝', bg: '#FFFEF8',
        css: 'background-image: repeating-linear-gradient(transparent, transparent 31px, rgba(180,200,220,0.4) 31px, rgba(180,200,220,0.4) 32px); background-size: 100% 32px;'
    },
    {
        id: 'dotgrid', name: '点阵纸', icon: '⚬', bg: '#FFFFFF',
        css: 'background-image: radial-gradient(circle, rgba(180,180,200,0.35) 1px, transparent 1px); background-size: 20px 20px;'
    },
    { id: 'warm', name: '暖阳黄', icon: '☀️', bg: '#FFFFF0', css: '' },
];

// ===== State =====
const state = {
    currentView: 'diary',
    currentDate: new Date(),
    calendarMonth: new Date(),
    currentMood: null,
    currentWeather: null,
    diaryDates: [],
    quill: null,
    canvas: null,
    scrapbookInitialized: false,
    currentPageId: null,
    pages: [],
    saveTimer: null,
    currentPaperStyle: 'plain',
    // Settings
    settings: {
        theme: 'pink',
        fontSize: 15,
        bgPattern: true,
        floatingDecorations: true,
        autoSave: true,
        autoSaveDelay: 1500,
        paperStyle: 'plain',
    }
};

// ===== Storage (with localStorage fallback) =====
const Storage = {
    _electron: typeof window.api !== 'undefined',

    async saveDiary(date, data) {
        if (this._electron) return window.api.diary.save(date, data);
        localStorage.setItem(`diary-${date}`, JSON.stringify(data));
    },
    async loadDiary(date) {
        if (this._electron) return window.api.diary.load(date);
        const d = localStorage.getItem(`diary-${date}`);
        return d ? JSON.parse(d) : null;
    },
    async listDiaryDates() {
        if (this._electron) return window.api.diary.list();
        return Object.keys(localStorage).filter(k => k.startsWith('diary-')).map(k => k.replace('diary-', ''));
    },
    async saveScrapbook(id, data) {
        if (this._electron) return window.api.scrapbook.save(id, data);
        localStorage.setItem(`scrapbook-${id}`, JSON.stringify(data));
    },
    async loadScrapbook(id) {
        if (this._electron) return window.api.scrapbook.load(id);
        const d = localStorage.getItem(`scrapbook-${id}`);
        return d ? JSON.parse(d) : null;
    },
    async listScrapbookPages() {
        if (this._electron) return window.api.scrapbook.list();
        return Object.keys(localStorage).filter(k => k.startsWith('scrapbook-')).map(k => {
            const data = JSON.parse(localStorage.getItem(k));
            return { id: k.replace('scrapbook-', ''), title: data.title || '未命名' };
        });
    },
    async deleteScrapbook(id) {
        if (this._electron) return window.api.scrapbook.delete(id);
        localStorage.removeItem(`scrapbook-${id}`);
    }
};

// ===== Utility =====
function formatDateKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function formatDateDisplay(date) {
    const weekday = WEEKDAYS[date.getDay()];
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 星期${weekday}`;
}

function debounce(fn, ms) {
    let t; return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}

// ===== Calendar =====
const Calendar = {
    render() {
        const el = document.getElementById('miniCalendar');
        const year = state.calendarMonth.getFullYear();
        const month = state.calendarMonth.getMonth();
        const today = new Date();
        const selectedKey = formatDateKey(state.currentDate);

        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const daysInPrevMonth = new Date(year, month, 0).getDate();

        let html = `
      <div class="cal-header">
        <h4>${year}年${month + 1}月</h4>
        <div class="cal-nav">
          <button id="calPrev">◀</button>
          <button id="calNext">▶</button>
        </div>
      </div>
      <div class="cal-weekdays">
        ${WEEKDAYS.map(d => `<span>${d}</span>`).join('')}
      </div>
      <div class="cal-grid">`;

        // Previous month days
        for (let i = firstDay - 1; i >= 0; i--) {
            const day = daysInPrevMonth - i;
            html += `<button class="cal-day other-month" data-date="${formatDateKey(new Date(year, month - 1, day))}">${day}</button>`;
        }

        // Current month days
        for (let d = 1; d <= daysInMonth; d++) {
            const date = new Date(year, month, d);
            const key = formatDateKey(date);
            const isToday = formatDateKey(today) === key;
            const isSelected = selectedKey === key;
            const hasEntry = state.diaryDates.includes(key);
            const classes = ['cal-day'];
            if (isToday) classes.push('today');
            if (isSelected) classes.push('selected');
            if (hasEntry) classes.push('has-entry');
            html += `<button class="${classes.join(' ')}" data-date="${key}">${d}</button>`;
        }

        // Next month days
        const totalCells = firstDay + daysInMonth;
        const remaining = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
        for (let d = 1; d <= remaining; d++) {
            html += `<button class="cal-day other-month" data-date="${formatDateKey(new Date(year, month + 1, d))}">${d}</button>`;
        }

        html += '</div>';
        el.innerHTML = html;

        // Events
        document.getElementById('calPrev').addEventListener('click', () => {
            state.calendarMonth.setMonth(state.calendarMonth.getMonth() - 1);
            Calendar.render();
        });
        document.getElementById('calNext').addEventListener('click', () => {
            state.calendarMonth.setMonth(state.calendarMonth.getMonth() + 1);
            Calendar.render();
        });
        el.querySelectorAll('.cal-day:not(.other-month)').forEach(btn => {
            btn.addEventListener('click', () => {
                const parts = btn.dataset.date.split('-');
                state.currentDate = new Date(parts[0], parts[1] - 1, parts[2]);
                Diary.loadEntry();
                Calendar.render();
            });
        });
    }
};

// ===== Diary Module =====
const Diary = {
    init() {
        state.quill = new Quill('#diaryEditor', {
            theme: 'snow',
            placeholder: '今天发生了什么有趣的事呢？✨ 在这里写下来吧...',
            modules: {
                toolbar: [
                    [{ header: [1, 2, 3, false] }],
                    ['bold', 'italic', 'underline', 'strike'],
                    [{ color: [] }, { background: [] }],
                    [{ list: 'ordered' }, { list: 'bullet' }],
                    ['blockquote'],
                    ['link', 'image'],
                    ['clean']
                ]
            }
        });

        // Auto-save on text change
        state.quill.on('text-change', debounce(() => this.saveEntry(), 1500));

        // Image resize in editor
        this.initImageResize();

        // Mood buttons
        document.querySelectorAll('.mood-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state.currentMood = btn.dataset.mood;
                this.saveEntry();
            });
        });

        // Weather buttons
        document.querySelectorAll('.weather-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.weather-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state.currentWeather = btn.dataset.weather;
                this.saveEntry();
            });
        });

        // Date navigation
        document.getElementById('prevDay').addEventListener('click', () => this.navigateDay(-1));
        document.getElementById('nextDay').addEventListener('click', () => this.navigateDay(1));
        document.getElementById('todayBtn').addEventListener('click', () => {
            state.currentDate = new Date();
            state.calendarMonth = new Date();
            this.loadEntry();
            Calendar.render();
        });

        // Paper picker popover
        this.initPaperPicker();

        this.loadEntry();
    },

    initPaperPicker() {
        const popover = document.getElementById('paperPopover');
        const grid = document.getElementById('paperGridInline');

        // Render paper options
        grid.innerHTML = PAPER_STYLES.map(p => {
            let previewStyle = `background:${p.bg};`;
            if (p.id === 'grid') previewStyle += 'background-image:linear-gradient(rgba(200,200,220,0.3) 1px,transparent 1px),linear-gradient(90deg,rgba(200,200,220,0.3) 1px,transparent 1px);background-size:6px 6px;';
            else if (p.id === 'lined') previewStyle += 'background-image:repeating-linear-gradient(transparent,transparent 7px,rgba(180,200,220,0.4) 7px,rgba(180,200,220,0.4) 8px);';
            else if (p.id === 'dotgrid') previewStyle += 'background-image:radial-gradient(circle,rgba(180,180,200,0.4) 1px,transparent 1px);background-size:5px 5px;';
            return `<button class="paper-option" data-paper="${p.id}"><span class="paper-preview" style="${previewStyle}"></span><span>${p.icon} ${p.name}</span></button>`;
        }).join('');

        // Toggle popover
        document.getElementById('paperPickerBtn').addEventListener('click', () => {
            popover.classList.toggle('hidden');
        });
        document.getElementById('closePaperPopover').addEventListener('click', () => {
            popover.classList.add('hidden');
        });

        // Paper option click
        grid.querySelectorAll('.paper-option').forEach(opt => {
            opt.addEventListener('click', () => {
                state.currentPaperStyle = opt.dataset.paper;
                this.applyPaperStyle(state.currentPaperStyle);
                this.saveEntry();
                // Update active state
                grid.querySelectorAll('.paper-option').forEach(o => o.classList.remove('active'));
                opt.classList.add('active');
                // Sync default toggle
                document.getElementById('defaultPaperToggle').checked =
                    (state.currentPaperStyle === state.settings.paperStyle);
            });
        });

        // Default paper toggle
        document.getElementById('defaultPaperToggle').addEventListener('change', (e) => {
            if (e.target.checked) {
                state.settings.paperStyle = state.currentPaperStyle;
                Settings.saveSettings();
            } else {
                // Toggling off resets default to plain
                state.settings.paperStyle = 'plain';
                Settings.saveSettings();
            }
        });
    },

    applyPaperStyle(styleId) {
        const paper = PAPER_STYLES.find(p => p.id === styleId) || PAPER_STYLES[0];
        // Only apply paper style to editor content area, NOT the toolbar
        const qlContainer = document.querySelector('.ql-container.ql-snow');
        if (qlContainer) {
            qlContainer.style.backgroundColor = paper.bg;
            if (paper.css) {
                qlContainer.style.backgroundImage = paper.css.match(/background-image:\s*([^;]+)/)?.[1] || '';
                qlContainer.style.backgroundSize = paper.css.match(/background-size:\s*([^;]+)/)?.[1] || '';
            } else {
                qlContainer.style.backgroundImage = '';
                qlContainer.style.backgroundSize = '';
            }
        }
        const qlEditor = document.querySelector('.ql-editor');
        if (qlEditor) {
            qlEditor.style.backgroundColor = 'transparent';
        }
        // Update button text
        document.getElementById('paperPickerBtn').textContent = `${paper.icon} ${paper.name}`;
    },

    // Image resize support for Quill — floating overlay approach
    initImageResize() {
        const editorEl = document.querySelector('.ql-editor');
        let overlay = null;
        let activeImg = null;

        const removeOverlay = () => {
            if (overlay) { overlay.remove(); overlay = null; }
            if (activeImg) { activeImg.style.outline = ''; activeImg = null; }
        };

        const createOverlay = (img) => {
            removeOverlay();
            activeImg = img;
            img.style.outline = '2px solid var(--primary)';

            overlay = document.createElement('div');
            overlay.className = 'img-resize-overlay';
            overlay.style.cssText = `
                position: fixed; pointer-events: none; z-index: 1000;
                border: 2px solid var(--primary);
            `;
            document.body.appendChild(overlay);

            // Create 4 corner handles
            const corners = ['nw', 'ne', 'sw', 'se'];
            corners.forEach(corner => {
                const h = document.createElement('div');
                h.className = 'img-resize-corner';
                h.dataset.corner = corner;
                const cursors = { nw: 'nwse-resize', ne: 'nesw-resize', sw: 'nesw-resize', se: 'nwse-resize' };
                h.style.cssText = `
                    position: absolute; width: 10px; height: 10px;
                    background: white; border: 2px solid var(--primary);
                    border-radius: 2px; pointer-events: all;
                    cursor: ${cursors[corner]};
                    ${corner.includes('n') ? 'top: -6px' : 'bottom: -6px'};
                    ${corner.includes('w') ? 'left: -6px' : 'right: -6px'};
                `;
                h.addEventListener('mousedown', (e) => startResize(e, corner));
                overlay.appendChild(h);
            });

            updateOverlayPosition();
        };

        const updateOverlayPosition = () => {
            if (!overlay || !activeImg) return;
            const rect = activeImg.getBoundingClientRect();
            overlay.style.left = rect.left + 'px';
            overlay.style.top = rect.top + 'px';
            overlay.style.width = rect.width + 'px';
            overlay.style.height = rect.height + 'px';
        };

        const startResize = (e, corner) => {
            e.preventDefault();
            e.stopPropagation();
            const startX = e.clientX;
            const startY = e.clientY;
            const startWidth = activeImg.offsetWidth;
            const ratio = activeImg.naturalHeight / activeImg.naturalWidth;

            const doResize = (moveEvent) => {
                moveEvent.preventDefault();
                let delta = 0;
                if (corner === 'se') delta = moveEvent.clientX - startX;
                else if (corner === 'sw') delta = -(moveEvent.clientX - startX);
                else if (corner === 'ne') delta = moveEvent.clientX - startX;
                else if (corner === 'nw') delta = -(moveEvent.clientX - startX);

                const newWidth = Math.max(30, startWidth + delta);
                activeImg.style.width = newWidth + 'px';
                activeImg.style.height = Math.round(newWidth * ratio) + 'px';
                activeImg.setAttribute('width', newWidth);
                updateOverlayPosition();
            };

            const stopResize = () => {
                document.removeEventListener('mousemove', doResize);
                document.removeEventListener('mouseup', stopResize);
            };

            document.addEventListener('mousemove', doResize);
            document.addEventListener('mouseup', stopResize);
        };

        // Click in editor
        editorEl.addEventListener('click', (e) => {
            if (e.target.tagName === 'IMG') {
                createOverlay(e.target);
            } else {
                removeOverlay();
            }
        });

        // Remove overlay on scroll or click outside
        document.addEventListener('click', (e) => {
            if (overlay && !overlay.contains(e.target) && !editorEl.contains(e.target)) {
                removeOverlay();
            }
        });

        // Update overlay position on scroll
        document.querySelector('.diary-editor-container').addEventListener('scroll', updateOverlayPosition);
    },

    navigateDay(delta) {
        state.currentDate.setDate(state.currentDate.getDate() + delta);
        this.loadEntry();
        if (state.currentDate.getMonth() !== state.calendarMonth.getMonth() ||
            state.currentDate.getFullYear() !== state.calendarMonth.getFullYear()) {
            state.calendarMonth = new Date(state.currentDate);
        }
        Calendar.render();
    },

    async loadEntry() {
        const dateKey = formatDateKey(state.currentDate);
        document.getElementById('diaryDate').textContent = formatDateDisplay(state.currentDate);

        const data = await Storage.loadDiary(dateKey);
        if (data) {
            state.quill.setContents(data.content || []);
            state.currentMood = data.mood || null;
            state.currentWeather = data.weather || null;
            state.currentPaperStyle = data.paperStyle || state.settings.paperStyle;
        } else {
            state.quill.setContents([]);
            state.currentMood = null;
            state.currentWeather = null;
            state.currentPaperStyle = state.settings.paperStyle;
        }

        // Apply paper
        this.applyPaperStyle(state.currentPaperStyle);
        // Sync paper picker active state
        const grid = document.getElementById('paperGridInline');
        if (grid) {
            grid.querySelectorAll('.paper-option').forEach(o => {
                o.classList.toggle('active', o.dataset.paper === state.currentPaperStyle);
            });
            // Sync default toggle
            const defToggle = document.getElementById('defaultPaperToggle');
            if (defToggle) defToggle.checked = (state.currentPaperStyle === state.settings.paperStyle);
        }

        // Update mood/weather UI
        document.querySelectorAll('.mood-btn').forEach(b => {
            b.classList.toggle('active', b.dataset.mood === state.currentMood);
        });
        document.querySelectorAll('.weather-btn').forEach(b => {
            b.classList.toggle('active', b.dataset.weather === state.currentWeather);
        });

        this.updateSaveStatus('✨ 已加载');
    },

    async saveEntry() {
        const dateKey = formatDateKey(state.currentDate);
        const content = state.quill.getContents();
        const text = state.quill.getText().trim();

        if (!text && !state.currentMood && !state.currentWeather) return;

        this.updateSaveStatus('💫 保存中...', true);

        await Storage.saveDiary(dateKey, {
            date: dateKey,
            content: content,
            mood: state.currentMood,
            weather: state.currentWeather,
            paperStyle: state.currentPaperStyle,
            updatedAt: new Date().toISOString()
        });

        state.diaryDates = await Storage.listDiaryDates();
        Calendar.render();

        setTimeout(() => this.updateSaveStatus('✨ 已保存'), 500);
    },

    updateSaveStatus(text, saving = false) {
        const el = document.getElementById('saveStatus');
        el.textContent = text;
        el.classList.toggle('saving', saving);
    }
};

// ===== Scrapbook Module =====
const Scrapbook = {
    init() {
        if (state.scrapbookInitialized) return;
        state.scrapbookInitialized = true;

        this.initCanvas();
        this.loadStickerGrid('animals');
        this.bindEvents();
        this.loadPages();
    },

    initCanvas() {
        const container = document.getElementById('canvasContainer');
        const rect = container.getBoundingClientRect();
        const canvasEl = document.getElementById('scrapbookCanvas');
        canvasEl.width = rect.width;
        canvasEl.height = rect.height;

        state.canvas = new fabric.Canvas('scrapbookCanvas', {
            backgroundColor: '#FFFFFF',
            selection: true,
            preserveObjectStacking: true,
        });

        // Handle resize
        const resizeCanvas = debounce(() => {
            const r = container.getBoundingClientRect();
            state.canvas.setWidth(r.width);
            state.canvas.setHeight(r.height);
            state.canvas.renderAll();
        }, 200);

        window.addEventListener('resize', resizeCanvas);

        // Delete with keyboard
        document.addEventListener('keydown', (e) => {
            if (state.currentView !== 'scrapbook') return;
            if (e.key === 'Delete' || e.key === 'Backspace') {
                const target = e.target;
                if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) return;
                this.deleteSelected();
            }
        });
    },

    loadStickerGrid(category) {
        const grid = document.getElementById('stickerGrid');
        if (category === 'custom') {
            this.loadCustomStickers();
            return;
        }
        const stickers = STICKERS[category] || [];
        grid.innerHTML = stickers.map(s =>
            `<button class="sticker-item" data-sticker="${s}">${s}</button>`
        ).join('');

        grid.querySelectorAll('.sticker-item').forEach(btn => {
            btn.addEventListener('click', () => this.addSticker(btn.dataset.sticker));
        });
    },

    async loadCustomStickers() {
        const grid = document.getElementById('stickerGrid');
        if (typeof window.api === 'undefined' || !window.api.stickers) {
            grid.innerHTML = '<div class="empty-state"><div class="empty-icon">📷</div><p>在 Electron 中运行<br>才能导入贴纸</p></div>';
            return;
        }
        const stickers = await window.api.stickers.list();
        if (stickers.length === 0) {
            grid.innerHTML = '<div class="empty-state"><div class="empty-icon">📷</div><p>还没有自定义贴纸<br>点击下方按钮导入</p></div>';
            return;
        }
        grid.innerHTML = stickers.map(s =>
            `<div class="sticker-item-wrapper">
                <button class="sticker-item" data-sticker-path="${s.path}" title="${s.name}"><img src="file://${s.path}" alt="sticker"></button>
                <button class="sticker-delete-btn" data-sticker-name="${s.name}" title="删除贴纸">✕</button>
            </div>`
        ).join('');
        grid.querySelectorAll('.sticker-item').forEach(btn => {
            btn.addEventListener('click', () => this.addImageSticker(btn.dataset.stickerPath));
        });
        grid.querySelectorAll('.sticker-delete-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                if (confirm(`确定要删除这个贴纸吗？🥺`)) {
                    await window.api.stickers.delete(btn.dataset.stickerName);
                    this.loadCustomStickers();
                }
            });
        });
    },

    addImageSticker(filePath) {
        const canvas = state.canvas;
        fabric.Image.fromURL('file://' + filePath, (img) => {
            // Scale down if too large
            const maxSize = 150;
            if (img.width > maxSize || img.height > maxSize) {
                const scale = maxSize / Math.max(img.width, img.height);
                img.scale(scale);
            }
            img.set({
                left: 100 + Math.random() * (canvas.width - 200),
                top: 100 + Math.random() * (canvas.height - 200),
                originX: 'center',
                originY: 'center',
            });
            canvas.add(img);
            canvas.setActiveObject(img);
            canvas.renderAll();
        }, { crossOrigin: 'anonymous' });
    },

    async importStickers() {
        if (typeof window.api === 'undefined' || !window.api.stickers) return;
        const imported = await window.api.stickers.import();
        if (imported.length > 0) {
            // Switch to custom tab
            document.querySelectorAll('.sticker-tab').forEach(t => t.classList.remove('active'));
            document.querySelector('.sticker-tab[data-category="custom"]').classList.add('active');
            this.loadCustomStickers();
            this.showToast(`🎉 已导入 ${imported.length} 个贴纸`);
        }
    },

    addSticker(emoji) {
        const canvas = state.canvas;
        const text = new fabric.Text(emoji, {
            left: 100 + Math.random() * (canvas.width - 200),
            top: 100 + Math.random() * (canvas.height - 200),
            fontSize: 48,
            originX: 'center',
            originY: 'center',
        });
        canvas.add(text);
        canvas.setActiveObject(text);
        canvas.renderAll();
    },

    addText(text, color, size) {
        const canvas = state.canvas;
        const textObj = new fabric.IText(text, {
            left: canvas.width / 2,
            top: canvas.height / 2,
            fontSize: parseInt(size),
            fill: color,
            fontFamily: 'Nunito, sans-serif',
            originX: 'center',
            originY: 'center',
        });
        canvas.add(textObj);
        canvas.setActiveObject(textObj);
        canvas.renderAll();
    },

    setBackground(color) {
        state.canvas.backgroundColor = color;
        state.canvas.renderAll();
    },

    deleteSelected() {
        const active = state.canvas.getActiveObjects();
        if (active.length) {
            active.forEach(obj => state.canvas.remove(obj));
            state.canvas.discardActiveObject();
            state.canvas.renderAll();
        }
    },

    clearCanvas() {
        if (confirm('确定要清空画布吗？这将删除所有贴纸和文字 🥺')) {
            state.canvas.clear();
            state.canvas.backgroundColor = '#FFFFFF';
            state.canvas.renderAll();
        }
    },

    async saveCurrentPage() {
        if (!state.currentPageId) {
            state.currentPageId = 'page-' + Date.now();
        }
        const data = {
            title: '手账 ' + new Date().toLocaleDateString('zh-CN'),
            canvasData: state.canvas.toJSON(),
            updatedAt: new Date().toISOString()
        };
        await Storage.saveScrapbook(state.currentPageId, data);
        await this.loadPages();
        this.showToast('💾 保存成功！');
    },

    async loadPage(pageId) {
        const data = await Storage.loadScrapbook(pageId);
        if (data && data.canvasData) {
            state.currentPageId = pageId;
            state.canvas.loadFromJSON(data.canvasData, () => {
                state.canvas.renderAll();
            });
        }
        this.renderPageList();
    },

    async createNewPage() {
        state.currentPageId = 'page-' + Date.now();
        state.canvas.clear();
        state.canvas.backgroundColor = '#FFFFFF';
        state.canvas.renderAll();
        await this.saveCurrentPage();
    },

    async deletePage(pageId) {
        if (!confirm('确定要删除这个手账页吗？🥺')) return;
        await Storage.deleteScrapbook(pageId);
        if (state.currentPageId === pageId) {
            state.currentPageId = null;
            state.canvas.clear();
            state.canvas.backgroundColor = '#FFFFFF';
            state.canvas.renderAll();
        }
        await this.loadPages();
    },

    async loadPages() {
        state.pages = await Storage.listScrapbookPages();
        this.renderPageList();

        // If no current page and pages exist, load first
        if (!state.currentPageId && state.pages.length > 0) {
            this.loadPage(state.pages[0].id);
        }
    },

    renderPageList() {
        const list = document.getElementById('pageList');
        if (state.pages.length === 0) {
            list.innerHTML = '<div class="empty-state"><div class="empty-icon">📑</div><p>还没有手账页<br>点击 ➕ 创建一个吧</p></div>';
            return;
        }
        list.innerHTML = state.pages.map(p => `
      <div class="page-item ${p.id === state.currentPageId ? 'active' : ''}" data-id="${p.id}">
        <span>📄 ${p.title}</span>
        <button class="page-delete" data-id="${p.id}" title="删除">🗑️</button>
      </div>
    `).join('');

        list.querySelectorAll('.page-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (e.target.classList.contains('page-delete')) return;
                this.loadPage(item.dataset.id);
            });
        });
        list.querySelectorAll('.page-delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.deletePage(btn.dataset.id);
            });
        });
    },

    showToast(msg) {
        const toast = document.createElement('div');
        toast.textContent = msg;
        toast.style.cssText = `
      position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%);
      padding: 10px 24px; border-radius: 20px;
      background: linear-gradient(135deg, var(--primary), var(--primary-light));
      color: white; font-weight: 700; font-size: 14px; font-family: Nunito, sans-serif;
      box-shadow: 0 4px 20px rgba(0,0,0,0.15);
      z-index: 2000; animation: slideUp 0.3s ease;
    `;
        document.body.appendChild(toast);
        setTimeout(() => { toast.style.opacity = '0'; toast.style.transition = 'opacity 0.3s'; }, 1500);
        setTimeout(() => toast.remove(), 1800);
    },

    bindEvents() {
        // Sticker tabs
        document.querySelectorAll('.sticker-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.sticker-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.loadStickerGrid(tab.dataset.category);
            });
        });

        // Toolbar buttons
        document.getElementById('addTextBtn').addEventListener('click', () => {
            document.getElementById('textModal').classList.remove('hidden');
        });
        document.getElementById('changeBgBtn').addEventListener('click', () => {
            this.renderBgOptions();
            document.getElementById('bgModal').classList.remove('hidden');
        });
        document.getElementById('deleteSelectedBtn').addEventListener('click', () => this.deleteSelected());
        document.getElementById('clearCanvasBtn').addEventListener('click', () => this.clearCanvas());
        document.getElementById('saveCanvasBtn').addEventListener('click', () => this.saveCurrentPage());
        document.getElementById('addPageBtn').addEventListener('click', () => this.createNewPage());

        // Import stickers button
        document.getElementById('importStickerBtn').addEventListener('click', () => this.importStickers());

        // Text modal
        document.getElementById('addTextConfirm').addEventListener('click', () => {
            const text = document.getElementById('textInput').value.trim();
            if (!text) return;
            const color = document.getElementById('textColor').value;
            const size = document.getElementById('textSize').value;
            this.addText(text, color, size);
            document.getElementById('textInput').value = '';
            document.getElementById('textModal').classList.add('hidden');
        });
        document.getElementById('closeTextModal').addEventListener('click', () => {
            document.getElementById('textModal').classList.add('hidden');
        });

        // Background modal
        document.getElementById('closeBgModal').addEventListener('click', () => {
            document.getElementById('bgModal').classList.add('hidden');
        });

        // Close modals on overlay click
        document.querySelectorAll('.modal-overlay').forEach(overlay => {
            overlay.addEventListener('click', () => {
                overlay.parentElement.classList.add('hidden');
            });
        });
    },

    renderBgOptions() {
        const container = document.getElementById('bgOptions');
        container.innerHTML = BACKGROUNDS.map(bg => `
      <button class="bg-option" data-color="${bg.color}" style="background-color: ${bg.color}">
        <span>${bg.name}</span>
      </button>
    `).join('');
        container.querySelectorAll('.bg-option').forEach(btn => {
            btn.addEventListener('click', () => {
                this.setBackground(btn.dataset.color);
                document.getElementById('bgModal').classList.add('hidden');
            });
        });
    }
};

// ===== Settings Module =====
const Settings = {
    init() {
        this.loadSettings();
        this.applySettings();
        this.bindEvents();
        this.updateDataStats();
    },

    loadSettings() {
        try {
            const saved = localStorage.getItem('cute-diary-settings');
            if (saved) {
                Object.assign(state.settings, JSON.parse(saved));
            }
        } catch (e) { /* ignore */ }
    },

    saveSettings() {
        localStorage.setItem('cute-diary-settings', JSON.stringify(state.settings));
    },

    applySettings() {
        const s = state.settings;

        // Apply theme
        const theme = THEMES[s.theme] || THEMES.pink;
        const root = document.documentElement;
        root.style.setProperty('--primary', theme.primary);
        root.style.setProperty('--primary-light', theme.primaryLight);
        root.style.setProperty('--primary-pale', theme.primaryPale);
        root.style.setProperty('--secondary', theme.secondary);
        root.style.setProperty('--secondary-light', theme.secondaryLight);
        root.style.setProperty('--bg-main', theme.bgMain);
        root.style.setProperty('--border', theme.border);

        // Parse primary color to create matching shadow
        const hexToRgb = (hex) => {
            const r = parseInt(hex.slice(1, 3), 16);
            const g = parseInt(hex.slice(3, 5), 16);
            const b = parseInt(hex.slice(5, 7), 16);
            return `${r},${g},${b}`;
        };
        root.style.setProperty('--shadow-pink', `rgba(${hexToRgb(theme.primary)},0.15)`);
        root.style.setProperty('--shadow-purple', `rgba(${hexToRgb(theme.secondary)},0.15)`);

        // Apply background color from theme
        document.body.style.backgroundColor = theme.bgMain;

        // Apply font size
        const qlContainer = document.querySelector('.ql-container.ql-snow');
        if (qlContainer) qlContainer.style.fontSize = s.fontSize + 'px';
        document.getElementById('fontSizeValue').textContent = s.fontSize + 'px';

        // Apply background pattern
        document.body.style.backgroundImage = s.bgPattern
            ? 'radial-gradient(circle, var(--primary-pale) 1px, transparent 1px)'
            : 'none';

        // Apply floating decorations
        const floats = document.querySelector('.floating-decorations');
        if (floats) floats.style.display = s.floatingDecorations ? '' : 'none';

        // Sync UI controls
        document.querySelectorAll('.theme-dot').forEach(d => {
            d.classList.toggle('active', d.dataset.theme === s.theme);
        });
        document.getElementById('bgPatternToggle').checked = s.bgPattern;
        document.getElementById('floatingToggle').checked = s.floatingDecorations;
        document.getElementById('autoSaveToggle').checked = s.autoSave;
        document.getElementById('autoSaveDelay').value = String(s.autoSaveDelay);

        // Update data path display
        if (typeof window.api !== 'undefined' && window.api.settings) {
            window.api.settings.getDataPath().then(p => {
                document.getElementById('dataPathDisplay').textContent = p;
            });
        } else {
            document.getElementById('dataPathDisplay').textContent = 'localStorage (浏览器本地存储)';
        }
    },

    async updateDataStats() {
        const diaryDates = await Storage.listDiaryDates();
        const pages = await Storage.listScrapbookPages();
        document.getElementById('diaryCountDisplay').textContent = `${diaryDates.length} 篇日记`;
        document.getElementById('scrapbookCountDisplay').textContent = `${pages.length} 个手账页`;
    },

    bindEvents() {
        // Theme dots
        document.querySelectorAll('.theme-dot').forEach(dot => {
            dot.addEventListener('click', () => {
                state.settings.theme = dot.dataset.theme;
                this.saveSettings();
                this.applySettings();
            });
        });

        // Font size
        document.getElementById('fontSizeUp').addEventListener('click', () => {
            if (state.settings.fontSize < 24) {
                state.settings.fontSize += 1;
                this.saveSettings();
                this.applySettings();
            }
        });
        document.getElementById('fontSizeDown').addEventListener('click', () => {
            if (state.settings.fontSize > 12) {
                state.settings.fontSize -= 1;
                this.saveSettings();
                this.applySettings();
            }
        });

        // Background pattern toggle
        document.getElementById('bgPatternToggle').addEventListener('change', (e) => {
            state.settings.bgPattern = e.target.checked;
            this.saveSettings();
            this.applySettings();
        });

        // Floating decorations toggle
        document.getElementById('floatingToggle').addEventListener('change', (e) => {
            state.settings.floatingDecorations = e.target.checked;
            this.saveSettings();
            this.applySettings();
        });

        // Auto-save toggle
        document.getElementById('autoSaveToggle').addEventListener('change', (e) => {
            state.settings.autoSave = e.target.checked;
            this.saveSettings();
        });

        // Auto-save delay
        document.getElementById('autoSaveDelay').addEventListener('change', (e) => {
            state.settings.autoSaveDelay = parseInt(e.target.value);
            this.saveSettings();
            // Re-bind auto-save with new delay
            if (state.quill) {
                state.quill.off('text-change');
                state.quill.on('text-change', debounce(() => {
                    if (state.settings.autoSave) Diary.saveEntry();
                }, state.settings.autoSaveDelay));
            }
        });

        // Open data directory
        document.getElementById('openDataDirBtn').addEventListener('click', () => {
            if (typeof window.api !== 'undefined' && window.api.settings) {
                window.api.settings.openDataDir();
            }
        });

        // Change data directory
        document.getElementById('changeDataDirBtn').addEventListener('click', async () => {
            if (typeof window.api !== 'undefined' && window.api.settings && window.api.settings.changeDataDir) {
                const btn = document.getElementById('changeDataDirBtn');
                const originalText = btn.textContent;
                btn.textContent = '⏳ 移动中...';
                btn.disabled = true;

                try {
                    const newPath = await window.api.settings.changeDataDir();
                    if (newPath) {
                        alert(`数据已成功迁移至：\n${newPath}\n\n应用即将重新加载配置。`);
                    }
                } catch (e) {
                    console.error(e);
                    alert('修改路径失败');
                } finally {
                    btn.textContent = originalText;
                    btn.disabled = false;
                }
            } else {
                alert('该环境不支持修改存储位置');
            }
        });
    }
};

// ===== App Controller =====
const App = {
    async init() {
        // Load diary dates
        state.diaryDates = await Storage.listDiaryDates();

        // Render calendar
        Calendar.render();

        // Initialize diary
        Diary.init();

        // Initialize settings (apply saved theme etc)
        Settings.init();

        // Re-bind auto-save with correct setting
        state.quill.off('text-change');
        state.quill.on('text-change', debounce(() => {
            if (state.settings.autoSave) Diary.saveEntry();
        }, state.settings.autoSaveDelay));

        // Navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', () => this.switchView(btn.dataset.view));
        });

        // Auto-update notifications
        if (typeof window.api !== 'undefined' && window.api.updater) {
            window.api.updater.onUpdateStatus((data) => {
                if (data.status === 'available') {
                    this.showUpdateToast(`🌟 发现新版本 v${data.version}，正在后台下载...`);
                } else if (data.status === 'downloading') {
                    this.updateDownloadProgress(data.percent);
                } else if (data.status === 'downloaded') {
                    this.showUpdateBanner(data.version);
                }
            });
        }
    },

    showUpdateToast(msg) {
        // Remove existing update toast if any
        const existing = document.getElementById('updateToast');
        if (existing) existing.remove();

        const toast = document.createElement('div');
        toast.id = 'updateToast';
        toast.textContent = msg;
        toast.style.cssText = `
            position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%);
            padding: 10px 24px; border-radius: 20px;
            background: linear-gradient(135deg, var(--primary), var(--primary-light));
            color: white; font-weight: 700; font-size: 13px; font-family: Nunito, sans-serif;
            box-shadow: 0 4px 20px rgba(0,0,0,0.15);
            z-index: 2000; animation: slideUp 0.3s ease;
        `;
        document.body.appendChild(toast);
    },

    updateDownloadProgress(percent) {
        const toast = document.getElementById('updateToast');
        if (toast) {
            toast.textContent = `⬇️ 正在下载更新... ${percent}%`;
        }
    },

    showUpdateBanner(version) {
        // Remove download toast
        const toast = document.getElementById('updateToast');
        if (toast) toast.remove();

        const banner = document.createElement('div');
        banner.id = 'updateBanner';
        banner.style.cssText = `
            position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%);
            padding: 12px 20px; border-radius: var(--radius-lg);
            background: white; border: 2px solid var(--primary);
            box-shadow: 0 8px 30px rgba(0,0,0,0.12);
            z-index: 2000; display: flex; align-items: center; gap: 12px;
            font-family: Nunito, sans-serif; animation: slideUp 0.3s ease;
        `;
        banner.innerHTML = `
            <span style="font-size:14px;font-weight:700;color:var(--text-primary)">
                🎉 v${version} 已下载完毕！
            </span>
            <button id="restartUpdateBtn" style="
                padding: 6px 16px; border: none; border-radius: 20px;
                background: linear-gradient(135deg, var(--primary), var(--primary-light));
                color: white; font-weight: 700; font-size: 13px; font-family: inherit;
                cursor: pointer; box-shadow: 0 2px 10px var(--shadow-pink);
            ">🔄 立即重启更新</button>
            <button id="dismissUpdateBtn" style="
                padding: 6px 12px; border: none; border-radius: 20px;
                background: var(--primary-pale); color: var(--text-secondary);
                font-weight: 600; font-size: 12px; font-family: inherit; cursor: pointer;
            ">稍后</button>
        `;
        document.body.appendChild(banner);

        document.getElementById('restartUpdateBtn').addEventListener('click', () => {
            window.api.updater.installUpdate();
        });
        document.getElementById('dismissUpdateBtn').addEventListener('click', () => {
            banner.remove();
        });
    },

    switchView(view) {
        state.currentView = view;

        // Update nav
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        document.querySelector(`.nav-btn[data-view="${view}"]`).classList.add('active');

        // Map view names to view element IDs
        const viewMap = { diary: 'diaryView', scrapbook: 'scrapbookView', settings: 'settingsView' };

        // Update views
        document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
        document.getElementById(viewMap[view]).classList.add('active');

        // Update sidebar panels
        document.getElementById('diaryPanel').classList.toggle('hidden', view !== 'diary');
        document.getElementById('scrapbookPanel').classList.toggle('hidden', view !== 'scrapbook');
        document.getElementById('settingsPanel').classList.toggle('hidden', view !== 'settings');

        // Lazy init scrapbook
        if (view === 'scrapbook') {
            Scrapbook.init();
        }

        // Refresh data stats when entering settings
        if (view === 'settings') {
            Settings.updateDataStats();
        }
    }
};

// ===== Initialize =====
document.addEventListener('DOMContentLoaded', () => App.init());
