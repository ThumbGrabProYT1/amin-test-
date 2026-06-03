
/* ============================================
   ZYVREN ROBLOX HUB - MAIN APPLICATION
   Premium Functionality & State Management
   ============================================ */

class ZyvrenApp {
    constructor() {
        // State
        this.state = {
            currentLang: 'en',
            currentTheme: 'dark',
            currentPage: 'home',
            favorites: [],
            history: [],
            generatedItems: [],
            isSearchOpen: false,
            isMobileMenuOpen: false,
            isLoading: true
        };

        // DOM Cache
        this.dom = {};

        // Initialize
        this.boot();
    }

    // ========== BOOT SEQUENCE ==========
    async boot() {
        this.loadState();
        this.cacheDOM();
        this.applyTheme();
        this.applyLanguage();
        this.bindEvents();
        this.initParticles();
        this.initCursor();
        this.showLoader();
        
        // Simulate loading
        await this.simulateLoading();
        
        this.navigateTo(window.location.hash.replace('#', '') || 'home');
        this.hideLoader();
        this.updateFavCount();
    }

    loadState() {
        try {
            this.state.currentLang = localStorage.getItem('zyvren_lang') || 'en';
            this.state.currentTheme = localStorage.getItem('zyvren_theme') || 'dark';
            this.state.favorites = JSON.parse(localStorage.getItem('zyvren_favs') || '[]');
            this.state.history = JSON.parse(localStorage.getItem('zyvren_history') || '[]');
        } catch (e) {
            console.warn('Failed to load state from localStorage');
        }
    }

    saveState() {
        try {
            localStorage.setItem('zyvren_lang', this.state.currentLang);
            localStorage.setItem('zyvren_theme', this.state.currentTheme);
            localStorage.setItem('zyvren_favs', JSON.stringify(this.state.favorites));
            localStorage.setItem('zyvren_history', JSON.stringify(this.state.history));
        } catch (e) {
            this.toast('Storage full. Some data may not be saved.', 'warning');
        }
    }

    cacheDOM() {
        this.dom = {
            appContent: document.getElementById('mainContent'),
            loadingScreen: document.getElementById('loadingScreen'),
            loaderBar: document.getElementById('loaderBar'),
            loaderStatus: document.getElementById('loaderStatus'),
            header: document.getElementById('header'),
            mainNav: document.getElementById('mainNav'),
            menuToggle: document.getElementById('menuToggle'),
            themeToggle: document.getElementById('themeToggle'),
            searchOverlay: document.getElementById('searchOverlay'),
            searchToggle: document.getElementById('searchToggle'),
            searchClose: document.getElementById('searchClose'),
            globalSearch: document.getElementById('globalSearch'),
            searchResults: document.getElementById('searchResults'),
            langDropdown: document.getElementById('langDropdown'),
            toastContainer: document.getElementById('toastContainer'),
            backToTop: document.getElementById('backToTop'),
            favCount: document.getElementById('favCount'),
            particleCanvas: document.getElementById('particleCanvas'),
            cursorTrail: document.getElementById('cursorTrail'),
        };
    }

    async simulateLoading() {
        const steps = [
            { progress: 20, text: 'Initializing engine...' },
            { progress: 40, text: 'Loading tools...' },
            { progress: 60, text: 'Preparing generators...' },
            { progress: 80, text: 'Optimizing performance...' },
            { progress: 100, text: 'Ready!' },
        ];

        for (const step of steps) {
            await this.sleep(300);
            if (this.dom.loaderBar) this.dom.loaderBar.style.width = step.progress + '%';
            if (this.dom.loaderStatus) this.dom.loaderStatus.textContent = step.text;
        }
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    showLoader() {
        if (this.dom.loadingScreen) {
            this.dom.loadingScreen.classList.remove('hidden');
        }
    }

    hideLoader() {
        if (this.dom.loadingScreen) {
            this.dom.loadingScreen.classList.add('hidden');
            setTimeout(() => {
                this.state.isLoading = false;
            }, 500);
        }
    }

    // ========== THEME SYSTEM ==========
    applyTheme() {
        document.body.classList.toggle('light-theme', this.state.currentTheme === 'light');
        this.saveState();
    }

    toggleTheme() {
        this.state.currentTheme = this.state.currentTheme === 'dark' ? 'light' : 'dark';
        this.applyTheme();
        this.toast(this.t('toast_theme_changed'), 'info');
    }

    // ========== LANGUAGE SYSTEM ==========
    t(key) {
        return translations[this.state.currentLang]?.[key] || translations.en[key] || key;
    }

    applyLanguage() {
        document.documentElement.lang = this.state.currentLang;
        document.documentElement.dir = this.state.currentLang === 'ar' ? 'rtl' : 'ltr';
        
        // Update language dropdown
        const currentFlag = document.getElementById('currentFlag');
        if (currentFlag) {
            const flags = { en: '🇺🇸', ar: '🇸🇦', fr: '🇫🇷' };
            currentFlag.textContent = flags[this.state.currentLang] || '🇺🇸';
        }

        // Update dropdown active state
        document.querySelectorAll('.dropdown-item').forEach(item => {
            item.classList.toggle('active', item.dataset.lang === this.state.currentLang);
        });

        this.translatePage();
        this.saveState();
    }

    translatePage() {
        document.querySelectorAll('[data-translate]').forEach(el => {
            const key = el.getAttribute('data-translate');
            const translation = this.t(key);
            if (translation && translation !== key) {
                el.textContent = translation;
            }
        });
    }

    setLanguage(lang) {
        this.state.currentLang = lang;
        this.applyLanguage();
        this.navigateTo(this.state.currentPage);
        document.querySelector('.dropdown-menu')?.classList.remove('active');
        this.toast(this.t('toast_language_changed'), 'info');
    }

    // ========== NAVIGATION ==========
    navigateTo(page) {
        this.state.currentPage = page;
        window.location.hash = page;
        this.renderPage(page);
        this.updateActiveNav(page);
        this.closeMobileMenu();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    updateActiveNav(page) {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.toggle('active', link.dataset.page === page);
        });
    }

    // ========== PAGE RENDERING ==========
    renderPage(page) {
        if (!this.dom.appContent) return;
        
        switch(page) {
            case 'home': this.renderHome(); break;
            case 'tools': this.renderTools(); break;
            case 'ideas': this.renderIdeas(); break;
            case 'resources': this.renderResources(); break;
            case 'favorites': this.renderFavorites(); break;
            case 'privacy': this.renderPrivacy(); break;
            case 'terms': this.renderTerms(); break;
            default: this.renderHome();
        }
        
        this.translatePage();
        this.dom.appContent.style.animation = 'none';
        this.dom.appContent.offsetHeight; // Trigger reflow
        this.dom.appContent.style.animation = 'contentFadeIn 0.5s ease';
    }

    renderHome() {
        this.dom.appContent.innerHTML = `
            <section class="hero">
                <div class="hero-badge">${this.t('hero_badge')}</div>
                <h1 class="hero-title">
                    <span class="hero-gradient">${this.t('hero_title').split(' ').slice(0, 2).join(' ')}</span>
                    ${this.t('hero_title').split(' ').slice(2).join(' ')}
                </h1>
                <p class="hero-desc">${this.t('hero_desc')}</p>
                <div class="hero-actions">
                    <button class="btn btn-primary" onclick="app.navigateTo('tools')">
                        ${this.t('hero_cta_tools')}
                    </button>
                    <button class="btn btn-secondary" onclick="app.navigateTo('ideas')">
                        ${this.t('hero_cta_ideas')}
                    </button>
                </div>
            </section>

            <section class="stats-grid">
                ${this.renderStatCard('🛠️', '20+', 'tools_count')}
                ${this.renderStatCard('💡', '100+', 'ideas_count')}
                ${this.renderStatCard('👥', '50K+', 'users_count')}
                ${this.renderStatCard('⭐', '4.9', 'rating')}
            </section>

            <div class="section-header">
                <h2 class="section-title">
                    <span class="section-title-icon">🔥</span>
                    ${this.t('popular_tools')}
                </h2>
            </div>
            <div class="card-grid" id="popularToolsGrid"></div>

            <h2 class="section-title" style="margin-top: 3rem;">
                <span class="section-title-icon">❓</span>
                ${this.t('faq_title')}
            </h2>
            <div class="faq-list" id="faqList"></div>
        `;

        this.renderPopularTools();
        this.renderFAQ();
        this.animateStats();
    }

    renderStatCard(icon, number, labelKey) {
        return `
            <div class="stat-card">
                <div class="stat-icon">${icon}</div>
                <div class="stat-number" data-target="${parseInt(number)}">0</div>
                <div class="stat-label" data-translate="${labelKey}">${this.t(labelKey)}</div>
            </div>
        `;
    }

    animateStats() {
        const counters = document.querySelectorAll('.stat-number[data-target]');
        counters.forEach(counter => {
            const target = parseInt(counter.dataset.target);
            if (isNaN(target)) return;
            
            let current = 0;
            const increment = target / 30;
            const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                    counter.textContent = target + (target > 20 ? '+' : '');
                    clearInterval(timer);
                } else {
                    counter.textContent = Math.floor(current);
                }
            }, 40);
        });
    }

    renderPopularTools() {
        const grid = document.getElementById('popularToolsGrid');
        if (!grid) return;

        const tools = [
            { id: 'robux-calc', icon: '🪙', title: 'Robux Calculator', desc: 'Convert Robux to USD' },
            { id: 'devex-calc', icon: '💵', title: 'DevEx Calculator', desc: 'Developer earnings' },
            { id: 'username-gen', icon: '👤', title: 'Username Generator', desc: 'Unique usernames' },
            { id: 'idea-gen', icon: '💡', title: 'Idea Generator', desc: 'Game concepts' },
            { id: 'tax-calc', icon: '🧮', title: 'Tax Calculator', desc: 'Marketplace tax' },
            { id: 'server-calc', icon: '🖥️', title: 'Server Costs', desc: 'Hosting estimates' },
        ];

        grid.innerHTML = tools.map((tool, i) => `
            <div class="card" onclick="app.navigateTo('tools'); setTimeout(() => app.openTool('${tool.id}'), 200)" style="animation-delay: ${i * 0.05}s">
                <span class="card-icon">${tool.icon}</span>
                <h3 class="card-title">${tool.title}</h3>
                <p class="card-desc">${tool.desc}</p>
                <button class="btn btn-secondary btn-sm">${this.t('label_open_tool')} →</button>
            </div>
        `).join('');
    }

    renderFAQ() {
        const faqList = document.getElementById('faqList');
        if (!faqList) return;

        const faqs = [
            { q: 'Is Zyvren Hub really free?', a: 'Yes! All tools are 100% free forever. No hidden fees, no premium plans, no ads.' },
            { q: 'Do I need to create an account?', a: 'No registration required. Start using tools immediately. Your data stays on your device.' },
            { q: 'How accurate are the calculators?', a: 'Calculators use official Roblox DevEx rates and are updated regularly for accuracy.' },
            { q: 'Can I use generated names commercially?', a: 'Absolutely! All generated content is free to use for your Roblox games and projects.' },
            { q: 'Is my data safe?', a: 'Yes! Everything is stored locally in your browser. We never collect, store, or share any data.' },
        ];

        faqList.innerHTML = faqs.map((faq, i) => `
            <div class="faq-item ${i === 0 ? 'active' : ''}">
                <div class="faq-question" onclick="app.toggleFAQ(this)">
                    <span>${faq.q}</span>
                    <span class="faq-arrow">▼</span>
                </div>
                <div class="faq-answer">${faq.a}</div>
            </div>
        `).join('');
    }

    toggleFAQ(element) {
        const item = element.closest('.faq-item');
        item.classList.toggle('active');
    }

    renderTools() {
        this.dom.appContent.innerHTML = `
            <div class="section-header">
                <h2 class="section-title">
                    <span class="section-title-icon">⚙️</span>
                    ${this.t('all_tools')}
                </h2>
            </div>
            
            <div class="search-bar">
                <span class="search-bar-icon">🔍</span>
                <input type="text" class="search-bar-input" id="toolSearch" 
                       placeholder="${this.t('search_placeholder')}" oninput="app.filterTools()">
            </div>
            
            <div class="filter-tags" id="toolFilterTags">
                <button class="filter-tag active" data-filter="all" onclick="app.filterToolsByCategory('all', this)">${this.t('filter_all')}</button>
                <button class="filter-tag" data-filter="calculators" onclick="app.filterToolsByCategory('calculators', this)">🧮 ${this.t('filter_calculators')}</button>
                <button class="filter-tag" data-filter="generators" onclick="app.filterToolsByCategory('generators', this)">🎲 ${this.t('filter_generators')}</button>
                <button class="filter-tag" data-filter="idea-tools" onclick="app.filterToolsByCategory('idea-tools', this)">💡 ${this.t('filter_idea_tools')}</button>
            </div>
            
            <div class="card-grid" id="allToolsGrid"></div>
            <div id="activeToolPanel"></div>
        `;

        this.renderAllTools();
    }

    renderAllTools(filter = 'all', search = '') {
        const grid = document.getElementById('allToolsGrid');
        if (!grid) return;

        let tools = toolsEngine.getToolsByCategory(filter);
        
        if (search) {
            const term = search.toLowerCase();
            tools = tools.filter(t => 
                t.name.toLowerCase().includes(term) || 
                t.category.toLowerCase().includes(term)
            );
        }

        grid.innerHTML = tools.map((tool, i) => `
            <div class="card" onclick="app.openTool('${tool.id}')" style="animation-delay: ${i * 0.03}s">
                <span class="card-icon">${tool.icon}</span>
                <h3 class="card-title">${tool.name}</h3>
                <p class="card-desc">${this.t('tool_desc_' + tool.id.replace(/-/g, '_')) || tool.name}</p>
                <span class="card-badge card-badge-new">${tool.category}</span>
            </div>
        `).join('');
    }

    filterTools() {
        const search = document.getElementById('toolSearch')?.value || '';
        const active = document.querySelector('#toolFilterTags .filter-tag.active')?.dataset.filter || 'all';
        this.renderAllTools(active, search);
    }

    filterToolsByCategory(category, el) {
        document.querySelectorAll('#toolFilterTags .filter-tag').forEach(t => t.classList.remove('active'));
        el.classList.add('active');
        const search = document.getElementById('toolSearch')?.value || '';
        this.renderAllTools(category, search);
    }

    openTool(toolId) {
        const panel = document.getElementById('activeToolPanel');
        if (!panel) {
            this.navigateTo('tools');
            setTimeout(() => this.openTool(toolId), 300);
            return;
        }

        panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
        this.renderToolPanel(toolId, panel);
        this.addToHistory({ type: 'tool', id: toolId, timestamp: Date.now() });
    }

    renderToolPanel(toolId, panel) {
        const tool = toolsEngine.getToolById(toolId);
        if (!tool) return;

        panel.innerHTML = `
            <div class="tool-panel">
                <div class="tool-panel-header">
                    <h3 class="tool-panel-title">
                        <span>${tool.icon}</span>
                        ${tool.name}
                    </h3>
                    <button class="btn btn-sm btn-secondary" onclick="app.toggleFavorite('${toolId}', 'tool', '${tool.name}')">
                        ${this.isFavorite(toolId, 'tool') ? '⭐' : '☆'} ${this.t('label_save')}
                    </button>
                </div>
                <div id="toolContent"></div>
            </div>
        `;

        const content = document.getElementById('toolContent');
        if (!content) return;

        switch(toolId) {
            case 'robux-calc': this.renderRobuxCalc(content); break;
            case 'devex-calc': this.renderDevExCalc(content); break;
            case 'tax-calc': this.renderTaxCalc(content); break;
            case 'username-gen': this.renderUsernameGen(content); break;
            case 'idea-gen': this.renderIdeaGen(content); break;
            case 'server-calc': this.renderServerCalc(content); break;
            case 'gamepass-calc': this.renderGamepassCalc(content); break;
            case 'clothing-calc': this.renderClothingCalc(content); break;
            case 'ugc-calc': this.renderUGCCalc(content); break;
            case 'group-gen': this.renderGenerator(content, 'group', toolsEngine.groupNameGenerator.bind(toolsEngine)); break;
            case 'display-gen': this.renderGenerator(content, 'display', toolsEngine.displayNameGenerator.bind(toolsEngine)); break;
            case 'game-name-gen': this.renderGenerator(content, 'game name', toolsEngine.gameNameGenerator.bind(toolsEngine)); break;
            case 'clan-gen': this.renderGenerator(content, 'clan', toolsEngine.clanNameGenerator.bind(toolsEngine)); break;
            case 'bio-gen': this.renderGenerator(content, 'bio', toolsEngine.bioGenerator.bind(toolsEngine)); break;
            case 'desc-gen': this.renderGenerator(content, 'description', toolsEngine.descriptionGenerator.bind(toolsEngine)); break;
            case 'currency-gen': this.renderGenerator(content, 'currency', toolsEngine.currencyGenerator.bind(toolsEngine)); break;
            case 'badge-gen': this.renderGenerator(content, 'badge', toolsEngine.badgeNameGenerator.bind(toolsEngine)); break;
            case 'challenge-gen': this.renderGenerator(content, 'challenge', toolsEngine.challengeGenerator.bind(toolsEngine)); break;
            case 'update-gen': this.renderGenerator(content, 'update', toolsEngine.updateIdeaGenerator.bind(toolsEngine)); break;
            case 'event-gen': this.renderGenerator(content, 'event', toolsEngine.eventGenerator.bind(toolsEngine), true); break;
            default: content.innerHTML = `<p>${this.t('label_under_development')}</p>`;
        }
    }

    renderRobuxCalc(container) {
        container.innerHTML = `
            <div class="form-group">
                <label class="form-label">${this.t('label_enter_robux')}</label>
                <input type="number" class="form-input" id="robuxInput" value="1000" min="0" oninput="app.calcAndDisplay('robux')">
            </div>
            <div class="result-box">
                <div class="result-label">${this.t('label_estimated_usd')}</div>
                <div class="result-value">$<span id="robuxResult">3.50</span></div>
                <div style="color: var(--color-text-secondary); margin-top: 0.5rem;">
                    ${this.t('label_after_tax')} $<span id="robuxTaxResult">2.45</span>
                </div>
            </div>
            <div class="btn-group">
                <button class="btn btn-primary" onclick="app.copyText('robuxResult')">📋 ${this.t('label_copy_result')}</button>
            </div>
        `;
        this.calcAndDisplay('robux');
    }

    calcAndDisplay(type) {
        if (type === 'robux') {
            const input = document.getElementById('robuxInput');
            const result = toolsEngine.robuxCalculator(parseFloat(input?.value) || 0);
            const usdEl = document.getElementById('robuxResult');
            const taxEl = document.getElementById('robuxTaxResult');
            if (usdEl) usdEl.textContent = result.usd;
            if (taxEl) taxEl.textContent = result.afterTax;
        }
    }

    renderDevExCalc(container) {
        container.innerHTML = `
            <div class="form-group">
                <label class="form-label">Robux Amount (min 30,000):</label>
                <input type="number" class="form-input" id="devexInput" value="100000" min="30000">
            </div>
            <div class="result-box">
                <div class="result-label">Estimated Payout</div>
                <div class="result-value">$<span id="devexResult">350.00</span></div>
            </div>
            <button class="btn btn-primary" onclick="app.calculateDevEx()">Calculate</button>
        `;
        this.calculateDevEx();
    }

    calculateDevEx() {
        const input = document.getElementById('devexInput');
        const result = toolsEngine.devexCalculator(parseFloat(input?.value) || 0);
        const el = document.getElementById('devexResult');
        if (el) el.textContent = result.usd;
    }

    renderTaxCalc(container) {
        container.innerHTML = `
            <div class="form-group">
                <label class="form-label">Item Price (Robux):</label>
                <input type="number" class="form-input" id="taxInput" value="100" min="0">
            </div>
            <div class="result-box">
                <div class="result-label">You Receive (After 30% Tax)</div>
                <div class="result-value"><span id="taxResult">70</span> Robux</div>
            </div>
            <button class="btn btn-primary" onclick="app.calculateTax()">Calculate</button>
        `;
        this.calculateTax();
    }

    calculateTax() {
        const input = document.getElementById('taxInput');
        const result = toolsEngine.taxCalculator(parseFloat(input?.value) || 0);
        const el = document.getElementById('taxResult');
        if (el) el.textContent = result.received;
    }

    renderUsernameGen(container) {
        container.innerHTML = `
            <div class="form-group">
                <label class="form-label">${this.t('label_select_style')}</label>
                <select class="form-select" id="usernameStyle">
                    <option value="cool">😎 ${this.t('cat_cool')}</option>
                    <option value="rare">💎 ${this.t('cat_rare')}</option>
                    <option value="gaming">🎮 ${this.t('cat_gaming')}</option>
                    <option value="funny">😂 ${this.t('cat_funny')}</option>
                    <option value="pro">🏆 ${this.t('cat_pro')}</option>
                    <option value="short">📏 ${this.t('cat_short')}</option>
                    <option value="aesthetic">🌸 ${this.t('cat_aesthetic')}</option>
                </select>
            </div>
            <div class="result-box">
                <div class="result-label">${this.t('label_generated')}</div>
                <div class="result-value" id="genResult">CoolPlayer123</div>
            </div>
            <div class="btn-group">
                <button class="btn btn-primary" onclick="app.generateContent('username')">🎲 ${this.t('label_generate_new')}</button>
                <button class="btn btn-secondary" onclick="app.copyText('genResult')">📋 ${this.t('label_copy')}</button>
                <button class="btn btn-secondary" onclick="app.saveFavorite(document.getElementById('genResult').textContent, 'username')">⭐ ${this.t('label_save')}</button>
            </div>
        `;
        this.generateContent('username');
    }

    generateContent(type) {
        let result = '';
        if (type === 'username') {
            const style = document.getElementById('usernameStyle')?.value || 'cool';
            result = toolsEngine.usernameGenerator(style);
        }
        const el = document.getElementById('genResult');
        if (el) el.textContent = result;
    }

    renderIdeaGen(container) {
        container.innerHTML = `
            <div class="form-group">
                <label class="form-label">${this.t('label_select_category')}</label>
                <select class="form-select" id="ideaCategory">
                    <option value="random">🎲 Random</option>
                    <option value="simulator">🎯 Simulator</option>
                    <option value="tycoon">🏗️ Tycoon</option>
                    <option value="horror">👻 Horror</option>
                    <option value="adventure">🗺️ Adventure</option>
                    <option value="rpg">⚔️ RPG</option>
                </select>
            </div>
            <div class="result-box">
                <div class="result-label">${this.t('label_generated')}</div>
                <p style="font-size: 1.2rem;" id="genResult">Create an amazing simulator game!</p>
                <div id="genMeta" style="margin-top: 0.5rem; color: var(--color-text-secondary);"></div>
            </div>
            <div class="btn-group">
                <button class="btn btn-primary" onclick="app.generateIdea()">🎲 ${this.t('label_generate_new')}</button>
                <button class="btn btn-secondary" onclick="app.copyText('genResult')">📋 ${this.t('label_copy')}</button>
            </div>
        `;
        this.generateIdea();
    }

    generateIdea() {
        const category = document.getElementById('ideaCategory')?.value || 'random';
        const result = toolsEngine.ideaGenerator(category);
        const el = document.getElementById('genResult');
        const meta = document.getElementById('genMeta');
        if (el) el.textContent = result.idea;
        if (meta) meta.textContent = `Category: ${result.category} | Difficulty: ${result.difficulty}`;
    }

    renderGenerator(container, type, generatorFn, isObject = false) {
        container.innerHTML = `
            <div class="result-box">
                <div class="result-label">${this.t('label_generated')} ${type}</div>
                <div class="result-value" id="genResult">${isObject ? JSON.stringify(generatorFn()) : generatorFn()}</div>
                ${isObject ? '<div id="genMeta" style="margin-top: 0.5rem;"></div>' : ''}
            </div>
            <div class="btn-group">
                <button class="btn btn-primary" onclick="app.regenerate('${type}', ${isObject})">🎲 ${this.t('label_generate_new')}</button>
                <button class="btn btn-secondary" onclick="app.copyText('genResult')">📋 ${this.t('label_copy')}</button>
            </div>
        `;
    }

    regenerate(type, isObject) {
        let result;
        switch(type) {
            case 'group': result = toolsEngine.groupNameGenerator(); break;
            case 'display': result = toolsEngine.displayNameGenerator(); break;
            case 'game name': result = toolsEngine.gameNameGenerator(); break;
            case 'clan': result = toolsEngine.clanNameGenerator(); break;
            case 'bio': result = toolsEngine.bioGenerator(); break;
            case 'description': result = toolsEngine.descriptionGenerator(); break;
            case 'currency': result = toolsEngine.currencyGenerator(); break;
            case 'badge': result = toolsEngine.badgeNameGenerator(); break;
            case 'challenge': result = toolsEngine.challengeGenerator(); break;
            case 'update': result = toolsEngine.updateIdeaGenerator(); break;
            case 'event': result = toolsEngine.eventGenerator(); isObject = true; break;
        }
        const el = document.getElementById('genResult');
        if (el) {
            if (isObject) {
                el.textContent = result.name || result;
                const meta = document.getElementById('genMeta');
                if (meta && result.type) meta.textContent = `Type: ${result.type}`;
            } else {
                el.textContent = result;
            }
        }
    }

    renderServerCalc(container) {
        container.innerHTML = `
            <div class="form-group">
                <label class="form-label">Server Size:</label>
                <select class="form-select" id="serverSize">
                    <option value="small">Small (10 players) - 100 Robux/mo</option>
                    <option value="medium">Medium (25 players) - 500 Robux/mo</option>
                    <option value="large">Large (50 players) - 1000 Robux/mo</option>
                    <option value="xl">XL (100 players) - 2000 Robux/mo</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">Duration (months):</label>
                <input type="number" class="form-input" id="serverDuration" value="1" min="1" max="12">
            </div>
            <div class="result-box">
                <div class="result-label">Total Cost</div>
                <div class="result-value"><span id="serverResult">100</span> Robux</div>
                <div style="color: var(--color-text-secondary);">≈ $<span id="serverUSD">0.35</span> USD</div>
            </div>
            <button class="btn btn-primary" onclick="app.calculateServer()">Calculate</button>
        `;
        this.calculateServer();
    }

    calculateServer() {
        const size = document.getElementById('serverSize')?.value || 'small';
        const duration = parseInt(document.getElementById('serverDuration')?.value) || 1;
        const result = toolsEngine.serverCalculator(size, duration);
        document.getElementById('serverResult').textContent = result.totalCost;
        document.getElementById('serverUSD').textContent = result.usdEquivalent;
    }

    renderGamepassCalc(container) {
        container.innerHTML = `
            <div class="form-group">
                <label class="form-label">Game Pass Price (Robux):</label>
                <input type="number" class="form-input" id="gpPrice" value="100" min="1">
            </div>
            <div class="form-group">
                <label class="form-label">Estimated Sales:</label>
                <input type="number" class="form-input" id="gpSales" value="100" min="1">
            </div>
            <div class="result-box">
                <div class="result-label">Net Revenue</div>
                <div class="result-value"><span id="gpResult">7000</span> Robux</div>
            </div>
            <button class="btn btn-primary" onclick="app.calculateGamepass()">Calculate</button>
        `;
        this.calculateGamepass();
    }

    calculateGamepass() {
        const price = parseInt(document.getElementById('gpPrice')?.value) || 0;
        const sales = parseInt(document.getElementById('gpSales')?.value) || 0;
        const result = toolsEngine.gamepassCalculator(price, sales);
        document.getElementById('gpResult').textContent = result.net;
    }

    renderClothingCalc(container) {
        container.innerHTML = `
            <div class="form-group">
                <label class="form-label">Clothing Price (Robux):</label>
                <input type="number" class="form-input" id="clothPrice" value="50" min="5">
            </div>
            <div class="form-group">
                <label class="form-label">Estimated Sales:</label>
                <input type="number" class="form-input" id="clothSales" value="50" min="1">
            </div>
            <div class="result-box">
                <div class="result-label">Net Profit (after upload cost & tax)</div>
                <div class="result-value"><span id="clothResult">1740</span> Robux</div>
            </div>
            <button class="btn btn-primary" onclick="app.calculateClothing()">Calculate</button>
        `;
        this.calculateClothing();
    }

    calculateClothing() {
        const price = parseInt(document.getElementById('clothPrice')?.value) || 0;
        const sales = parseInt(document.getElementById('clothSales')?.value) || 0;
        const result = toolsEngine.clothingCalculator(price, sales);
        document.getElementById('clothResult').textContent = result.net;
    }

    renderUGCCalc(container) {
        container.innerHTML = `
            <div class="form-group">
                <label class="form-label">UGC Item Price (Robux):</label>
                <input type="number" class="form-input" id="ugcPrice" value="100" min="1">
            </div>
            <div class="form-group">
                <label class="form-label">Estimated Sales:</label>
                <input type="number" class="form-input" id="ugcSales" value="100" min="1">
            </div>
            <div class="result-box">
                <div class="result-label">Net Revenue (after 40% platform + 30% tax)</div>
                <div class="result-value"><span id="ugcResult">4200</span> Robux</div>
            </div>
            <button class="btn btn-primary" onclick="app.calculateUGC()">Calculate</button>
        `;
        this.calculateUGC();
    }

    calculateUGC() {
        const price = parseInt(document.getElementById('ugcPrice')?.value) || 0;
        const sales = parseInt(document.getElementById('ugcSales')?.value) || 0;
        const result = toolsEngine.ugcCalculator(price, sales);
        document.getElementById('ugcResult').textContent = result.net;
    }

    renderIdeas() {
        this.dom.appContent.innerHTML = `
            <h2 class="section-title">
                <span class="section-title-icon">💡</span>
                ${this.t('ideas_page_title')}
            </h2>
            <div class="search-bar">
                <span class="search-bar-icon">🔍</span>
                <input type="text" class="search-bar-input" id="ideaSearch" placeholder="${this.t('ideas_search')}" oninput="app.filterIdeas()">
            </div>
            <div class="filter-tags" id="ideaFilterTags">
                <button class="filter-tag active" data-filter="all" onclick="app.filterIdeasByCategory('all', this)">${this.t('filter_all')}</button>
            </div>
            <div id="ideasList"></div>
        `;

        this.populateIdeaFilters();
        this.renderIdeasList();
    }

    populateIdeaFilters() {
        const container = document.getElementById('ideaFilterTags');
        if (!container) return;
        
        const categories = ['Simulator', 'Tycoon', 'Horror', 'Adventure', 'RPG', 'Fighting', 'Survival', 'Anime', 'Fantasy', 'Military'];
        categories.forEach(cat => {
            const btn = document.createElement('button');
            btn.className = 'filter-tag';
            btn.dataset.filter = cat;
            btn.textContent = cat;
            btn.onclick = () => this.filterIdeasByCategory(cat, btn);
            container.appendChild(btn);
        });
    }

    filterIdeasByCategory(category, el) {
        document.querySelectorAll('#ideaFilterTags .filter-tag').forEach(t => t.classList.remove('active'));
        el.classList.add('active');
        this.renderIdeasList(category, document.getElementById('ideaSearch')?.value || '');
    }

    filterIdeas() {
        const search = document.getElementById('ideaSearch')?.value || '';
        const active = document.querySelector('#ideaFilterTags .filter-tag.active')?.dataset.filter || 'all';
        this.renderIdeasList(active, search);
    }

    renderIdeasList(filter = 'all', search = '') {
        const list = document.getElementById('ideasList');
        if (!list) return;

        let ideas = toolsEngine.generateGameIdeas();
        
        if (filter !== 'all') {
            ideas = ideas.filter(i => i.category === filter);
        }
        
        if (search) {
            const term = search.toLowerCase();
            ideas = ideas.filter(i => 
                i.title.toLowerCase().includes(term) || 
                i.description.toLowerCase().includes(term)
            );
        }

        list.innerHTML = ideas.slice(0, 20).map(idea => `
            <div class="idea-card">
                <div class="idea-content">
                    <h4 class="idea-title">${idea.title}</h4>
                    <p style="color: var(--color-text-secondary); font-size: 0.9rem;">${idea.description}</p>
                    <div class="idea-meta">
                        <span class="idea-category-tag">${idea.category}</span>
                        <span class="idea-difficulty">${idea.difficulty}</span>
                    </div>
                </div>
                <div class="idea-actions">
                    <button class="btn btn-sm btn-secondary" onclick="app.toggleFavorite(${idea.id}, 'idea', '${idea.title.replace(/'/g, "\\'")}')">
                        ${this.isFavorite(idea.id, 'idea') ? '⭐' : '☆'}
                    </button>
                    <button class="btn btn-sm btn-secondary" onclick="app.copyTextDirect('${idea.title}: ${idea.description.replace(/'/g, "\\'")}')">📋</button>
                </div>
            </div>
        `).join('');
    }

    renderResources() {
        this.dom.appContent.innerHTML = `
            <h2 class="section-title">
                <span class="section-title-icon">📚</span>
                ${this.t('resources_title')}
            </h2>
            ${this.renderResourceCard('resource_getting_started', 'resource_getting_started_desc', `
                <div class="code-block">
                    -- Your first Roblox script<br>
                    print("Hello, Roblox!")<br>
                    local part = Instance.new("Part")<br>
                    part.Parent = workspace<br>
                    part.Anchored = true
                </div>
            `)}
            ${this.renderResourceCard('resource_shortcuts', 'resource_shortcuts_desc', `
                <div class="code-block">
                    Ctrl+D = Duplicate | F = Focus | Ctrl+Z = Undo<br>
                    Ctrl+C/V = Copy/Paste | W/A/S/D = Move<br>
                    Right Click = Rotate | Shift = Slow Move
                </div>
            `)}
            ${this.renderResourceCard('resource_lua_basics', 'resource_lua_basics_desc', '')}
            ${this.renderResourceCard('resource_building_tips', 'resource_building_tips_desc', '')}
            ${this.renderResourceCard('resource_monetization', 'resource_monetization_desc', '')}
            ${this.renderResourceCard('resource_performance', 'resource_performance_desc', '')}
            ${this.renderResourceCard('resource_publishing', 'resource_publishing_desc', '')}
        `;
    }

    renderResourceCard(titleKey, descKey, extra = '') {
        return `
            <div class="resource-card">
                <h3>${this.t(titleKey)}</h3>
                <p>${this.t(descKey)}</p>
                ${extra}
            </div>
        `;
    }

    renderFavorites() {
        this.dom.appContent.innerHTML = `
            <h2 class="section-title">
                <span class="section-title-icon">⭐</span>
                ${this.t('favorites')}
            </h2>
            <div id="favoritesList"></div>
        `;

        const list = document.getElementById('favoritesList');
        if (!list) return;

        if (this.state.favorites.length === 0) {
            list.innerHTML = `<p style="text-align: center; padding: 3rem; color: var(--color-text-tertiary);">${this.t('favorites_empty')}</p>`;
            return;
        }

        list.innerHTML = this.state.favorites.map(fav => `
            <div class="idea-card">
                <div class="idea-content">
                    <h4>${fav.name || fav.title}</h4>
                    <span class="idea-category-tag">${fav.type}</span>
                </div>
                <button class="btn btn-sm btn-secondary" onclick="app.removeFavorite('${fav.id}', '${fav.type}')">🗑️ ${this.t('label_remove')}</button>
            </div>
        `).join('') + `
            <button class="btn btn-secondary" style="margin-top: 1rem;" onclick="app.clearFavorites()">${this.t('favorites_clear')}</button>
        `;
    }

    renderPrivacy() {
        this.dom.appContent.innerHTML = `
            <div class="tool-panel">
                <h2>🔒 ${this.t('privacy')}</h2>
                <p>Last updated: January 2025</p>
                <p>Zyvren Roblox Hub does not collect, store, or share any personal information. All tools run entirely in your browser. Generated content and settings are stored locally on your device using localStorage.</p>
                <p>We use no cookies, no analytics, no tracking, and no third-party services.</p>
            </div>
        `;
    }

    renderTerms() {
        this.dom.appContent.innerHTML = `
            <div class="tool-panel">
                <h2>📜 ${this.t('terms')}</h2>
                <p>Zyvren Roblox Hub is provided free of charge for personal and commercial use. All tools are for estimation and creative purposes only.</p>
                <p>We are not affiliated with, endorsed by, or connected to Roblox Corporation. Roblox® is a registered trademark of Roblox Corporation.</p>
            </div>
        `;
    }

    // ========== FAVORITES SYSTEM ==========
    isFavorite(id, type) {
        return this.state.favorites.some(f => f.id == id && f.type === type);
    }

    toggleFavorite(id, type, name = '') {
        const index = this.state.favorites.findIndex(f => f.id == id && f.type === type);
        
        if (index > -1) {
            this.state.favorites.splice(index, 1);
            this.toast(this.t('toast_removed'), 'info');
        } else {
            this.state.favorites.push({ id, type, name, date: Date.now() });
            this.toast(this.t('toast_saved'), 'success');
        }
        
        this.saveState();
        this.updateFavCount();
        
        // Refresh tool panel if open
        if (this.state.currentPage === 'tools') {
            const panel = document.getElementById('activeToolPanel');
            if (panel && panel.children.length > 0) {
                // Refresh star button
                const starBtn = panel.querySelector('.tool-panel-header .btn-secondary');
                if (starBtn) {
                    starBtn.innerHTML = `${this.isFavorite(id, type) ? '⭐' : '☆'} ${this.t('label_save')}`;
                }
            }
        }
    }

    removeFavorite(id, type) {
        this.state.favorites = this.state.favorites.filter(f => !(f.id == id && f.type === type));
        this.saveState();
        this.updateFavCount();
        this.renderFavorites();
        this.toast(this.t('toast_removed'), 'info');
    }

    clearFavorites() {
        if (confirm(this.t('favorites_confirm_clear'))) {
            this.state.favorites = [];
            this.saveState();
            this.updateFavCount();
            this.renderFavorites();
            this.toast(this.t('toast_cleared'), 'info');
        }
    }

    updateFavCount() {
        if (this.dom.favCount) {
            const count = this.state.favorites.length;
            this.dom.favCount.textContent = count;
            this.dom.favCount.style.display = count > 0 ? 'inline' : 'none';
        }
    }

    // ========== HISTORY SYSTEM ==========
    addToHistory(entry) {
        this.state.history.unshift(entry);
        if (this.state.history.length > 100) this.state.history.pop();
        this.saveState();
    }

    // ========== COPY SYSTEM ==========
    copyText(elementId) {
        const el = document.getElementById(elementId);
        if (el) {
            this.copyTextDirect(el.textContent || el.innerText);
        }
    }

    copyTextDirect(text) {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text).then(() => {
                this.toast(this.t('toast_copied'), 'success');
            }).catch(() => {
                this.fallbackCopy(text);
            });
        } else {
            this.fallbackCopy(text);
        }
    }

    fallbackCopy(text) {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        try {
            document.execCommand('copy');
            this.toast(this.t('toast_copied'), 'success');
        } catch (e) {
            this.toast(this.t('toast_error'), 'error');
        }
        document.body.removeChild(textarea);
    }

    // ========== TOAST SYSTEM ==========
    toast(message, type = 'info') {
        if (!this.dom.toastContainer) return;
        
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        this.dom.toastContainer.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.add('toast-removing');
            setTimeout(() => toast.remove(), 300);
        }, 2500);
    }

    // ========== SEARCH SYSTEM ==========
    toggleSearch() {
        this.state.isSearchOpen = !this.state.isSearchOpen;
        this.dom.searchOverlay.classList.toggle('active', this.state.isSearchOpen);
        if (this.state.isSearchOpen) {
            setTimeout(() => this.dom.globalSearch?.focus(), 100);
        }
    }

    closeSearch() {
        this.state.isSearchOpen = false;
        this.dom.searchOverlay.classList.remove('active');
    }

    // ========== MOBILE MENU ==========
    toggleMobileMenu() {
        this.state.isMobileMenuOpen = !this.state.isMobileMenuOpen;
        this.dom.mainNav.classList.toggle('active', this.state.isMobileMenuOpen);
        this.dom.menuToggle.setAttribute('aria-expanded', this.state.isMobileMenuOpen);
    }

    closeMobileMenu() {
        this.state.isMobileMenuOpen = false;
        this.dom.mainNav.classList.remove('active');
        this.dom.menuToggle.setAttribute('aria-expanded', 'false');
    }

    // ========== PARTICLES ==========
    initParticles() {
        const canvas = this.dom.particleCanvas;
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        let particles = [];
        let animationId;

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };

        const createParticles = () => {
            particles = [];
            const count = Math.floor((canvas.width * canvas.height) / 12000);
            
            for (let i = 0; i < count; i++) {
                particles.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    size: Math.random() * 2 + 0.5,
                    speedX: (Math.random() - 0.5) * 0.5,
                    speedY: (Math.random() - 0.5) * 0.5,
                    opacity: Math.random() * 0.4 + 0.1,
                });
            }
        };

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            particles.forEach((p, i) => {
                p.x += p.speedX;
                p.y += p.speedY;
                
                if (p.x < 0) p.x = canvas.width;
                if (p.x > canvas.width) p.x = 0;
                if (p.y < 0) p.y = canvas.height;
                if (p.y > canvas.height) p.y = 0;
                
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                const isLight = this.state.currentTheme === 'light';
                ctx.fillStyle = isLight 
                    ? `rgba(255, 45, 120, ${p.opacity * 0.5})`
                    : `rgba(255, 45, 120, ${p.opacity})`;
                ctx.fill();
                
                // Draw connections
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = p.x - particles[j].x;
                    const dy = p.y - particles[j].y;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    
                    if (distance < 120) {
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.strokeStyle = isLight
                            ? `rgba(255, 45, 120, ${0.08 * (1 - distance / 120)})`
                            : `rgba(255, 45, 120, ${0.15 * (1 - distance / 120)})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                    }
                }
            });
            
            animationId = requestAnimationFrame(animate);
        };

        resize();
        createParticles();
        animate();

        window.addEventListener('resize', () => {
            resize();
            createParticles();
        });
    }

    // ========== CURSOR ==========
    initCursor() {
        if (window.matchMedia('(max-width: 768px)').matches) {
            if (this.dom.cursorTrail) this.dom.cursorTrail.style.display = 'none';
            return;
        }

        document.addEventListener('mousemove', (e) => {
            if (this.dom.cursorTrail) {
                this.dom.cursorTrail.style.left = e.clientX - 4 + 'px';
                this.dom.cursorTrail.style.top = e.clientY - 4 + 'px';
            }
        });
    }

    // ========== EVENT BINDING ==========
    bindEvents() {
        // Theme
        this.dom.themeToggle?.addEventListener('click', () => this.toggleTheme());

        // Language
        this.dom.langDropdown?.querySelector('.dropdown-toggle')?.addEventListener('click', () => {
            this.dom.langDropdown.querySelector('.dropdown-menu')?.classList.toggle('active');
        });

        document.querySelectorAll('.dropdown-item').forEach(item => {
            item.addEventListener('click', () => this.setLanguage(item.dataset.lang));
        });

        // Search
        this.dom.searchToggle?.addEventListener('click', () => this.toggleSearch());
        this.dom.searchClose?.addEventListener('click', () => this.closeSearch());
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'k') {
                e.preventDefault();
                this.toggleSearch();
            }
            if (e.key === 'Escape') {
                this.closeSearch();
            }
        });

        // Mobile menu
        this.dom.menuToggle?.addEventListener('click', () => this.toggleMobileMenu());

        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.navigateTo(link.dataset.page);
            });
        });

        // Hash change
        window.addEventListener('hashchange', () => {
            const page = window.location.hash.replace('#', '') || 'home';
            if (page !== this.state.currentPage) {
                this.navigateTo(page);
            }
        });

        // Scroll events
        window.addEventListener('scroll', () => {
            // Header shadow
            this.dom.header?.classList.toggle('scrolled', window.scrollY > 50);
            
            // Back to top
            this.dom.backToTop?.classList.toggle('visible', window.scrollY > 500);
        });

        // Back to top click
        this.dom.backToTop?.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });

        // Close dropdowns on outside click
        document.addEventListener('click', (e) => {
            if (!e.target.closest('#langDropdown')) {
                document.querySelector('.dropdown-menu')?.classList.remove('active');
            }
        });

        // Keyboard shortcut for home
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'h') {
                e.preventDefault();
                this.navigateTo('home');
            }
        });
    }
}

// ========== INITIALIZE APPLICATION ==========
document.addEventListener('DOMContentLoaded', () => {
    window.app = new ZyvrenApp();
    console.log('🚀 Zyvren Roblox Hub v2.0 initialized!');
    console.log('💡 Press Ctrl+K to open search');
    console.log('🌐 Supported languages: English, العربية, Français');
    console.log('📱 PWA ready - Install for offline use');
});
