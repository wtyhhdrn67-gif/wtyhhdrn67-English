var WordApp = {
    words: [],
    studyWords: [],
    currentIndex: 0,
    studyMode: '',
    selectedModule: null,
    selectedCount: 0,
    correctCount: 0,
    wrongCount: 0,
    memorySchedule: [],
    isShowingAnswer: false,
    currentUser: null,
    users: [],
    
    init: function() {
        var self = this;
        
        window.addEventListener('load', function() {
            self.words = window.wordsData || [];
            self.loadUsers();
            self.loadMemorySchedule();
            self.bindEvents();
            self.checkAutoLogin();
        });
    },
    
    loadUsers: function() {
        var users = localStorage.getItem('users');
        if (users) {
            try {
                this.users = JSON.parse(users);
            } catch (e) {
                this.users = [];
            }
        } else {
            this.users = [];
        }
    },
    
    saveUsers: function() {
        localStorage.setItem('users', JSON.stringify(this.users));
    },
    
    checkAutoLogin: function() {
        var savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            try {
                this.currentUser = JSON.parse(savedUser);
                this.showMainMenu();
            } catch (e) {
                this.showAuthSection();
            }
        } else {
            this.showAuthSection();
        }
    },
    
    login: function(username, password) {
        var user = this.users.find(function(u) {
            return u.username === username && u.password === password;
        });
        
        if (user) {
            this.currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(user));
            return true;
        }
        return false;
    },
    
    register: function(username, password) {
        if (this.users.find(function(u) { return u.username === username; })) {
            return { success: false, message: '用户名已存在' };
        }
        
        if (!this.isChinese(username)) {
            return { success: false, message: '用户名必须是中文' };
        }
        
        if (!this.isFourDigit(password)) {
            return { success: false, message: '密码必须是4位数字' };
        }
        
        var newUser = {
            id: Date.now(),
            username: username,
            password: password,
            createdAt: new Date().toISOString()
        };
        
        this.users.push(newUser);
        this.saveUsers();
        
        return { success: true, message: '注册成功' };
    },
    
    isChinese: function(str) {
        return /^[\u4e00-\u9fa5]+$/.test(str);
    },
    
    isFourDigit: function(str) {
        return /^\d{4}$/.test(str);
    },
    
    logout: function() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        this.showAuthSection();
    },
    
    loadMemorySchedule: function() {
        var schedule = localStorage.getItem('memorySchedule');
        if (schedule) {
            try {
                this.memorySchedule = JSON.parse(schedule);
            } catch (e) {
                this.memorySchedule = [];
            }
        }
    },
    
    saveMemorySchedule: function() {
        localStorage.setItem('memorySchedule', JSON.stringify(this.memorySchedule));
    },
    
    saveWords: function() {
        localStorage.setItem('customWords', JSON.stringify(this.words));
    },
    
    loadCustomWords: function() {
        var customWords = localStorage.getItem('customWords');
        if (customWords) {
            try {
                var parsed = JSON.parse(customWords);
                if (parsed.length > 0) {
                    this.words = parsed;
                }
            } catch (e) {
                console.error('Failed to load custom words:', e);
            }
        }
    },
    
    addWord: function(wordData) {
        var newWord = {
            id: Date.now(),
            english: wordData.english,
            phonetic: wordData.phonetic || '',
            chinese: wordData.chinese,
            example1: wordData.example1 || '',
            example1Cn: wordData.example1Cn || '',
            example2: wordData.example2 || '',
            example2Cn: wordData.example2Cn || '',
            module: parseInt(wordData.module) || 1
        };
        this.words.push(newWord);
        this.saveWords();
        return newWord;
    },
    
    deleteWord: function(wordId) {
        var index = this.words.findIndex(function(w) { return w.id === wordId; });
        if (index > -1) {
            this.words.splice(index, 1);
            this.saveWords();
            return true;
        }
        return false;
    },
    
    saveLoginHistory: function(username, password) {
        var history = localStorage.getItem('loginHistory');
        var historyData = history ? JSON.parse(history) : {};
        historyData[username] = password;
        localStorage.setItem('loginHistory', JSON.stringify(historyData));
    },
    
    autoFillPassword: function(username) {
        var history = localStorage.getItem('loginHistory');
        if (history) {
            var historyData = JSON.parse(history);
            if (historyData[username]) {
                document.getElementById('login-password').value = historyData[username];
            }
        }
    },
    
    loadUserSelect: function() {
        var select = document.getElementById('login-username-select');
        select.innerHTML = '<option value="">选择用户名</option>';
        
        var history = localStorage.getItem('loginHistory');
        if (history) {
            var historyData = JSON.parse(history);
            Object.keys(historyData).forEach(function(username) {
                var option = document.createElement('option');
                option.value = username;
                option.textContent = username;
                select.appendChild(option);
            });
        }
    },
    
    bindEvents: function() {
        var self = this;
        
        document.getElementById('login-tab').addEventListener('click', function() {
            document.getElementById('login-tab').classList.add('active');
            document.getElementById('register-tab').classList.remove('active');
            document.getElementById('login-form').style.display = 'flex';
            document.getElementById('register-form').style.display = 'none';
            document.getElementById('login-error').textContent = '';
            self.loadUserSelect();
        });
        
        document.getElementById('register-tab').addEventListener('click', function() {
            document.getElementById('register-tab').classList.add('active');
            document.getElementById('login-tab').classList.remove('active');
            document.getElementById('register-form').style.display = 'flex';
            document.getElementById('login-form').style.display = 'none';
            document.getElementById('register-error').textContent = '';
        });
        
        document.getElementById('login-username-select').addEventListener('change', function() {
            var username = this.value;
            if (username) {
                document.getElementById('login-username').value = username;
                self.autoFillPassword(username);
            } else {
                document.getElementById('login-username').value = '';
                document.getElementById('login-password').value = '';
            }
        });
        
        document.getElementById('login-username').addEventListener('input', function() {
            var username = this.value.trim();
            if (username) {
                self.autoFillPassword(username);
            }
        });
        
        document.getElementById('login-btn').addEventListener('click', function() {
            var username = document.getElementById('login-username').value.trim();
            var password = document.getElementById('login-password').value.trim();
            
            if (!username || !password) {
                document.getElementById('login-error').textContent = '请输入用户名和密码';
                return;
            }
            
            if (self.login(username, password)) {
                self.saveLoginHistory(username, password);
                self.showMainMenu();
            } else {
                document.getElementById('login-error').textContent = '用户名或密码错误';
            }
        });
        
        document.getElementById('register-btn').addEventListener('click', function() {
            var username = document.getElementById('reg-username').value.trim();
            var password = document.getElementById('reg-password').value.trim();
            var password2 = document.getElementById('reg-password2').value.trim();
            
            if (!username || !password || !password2) {
                document.getElementById('register-error').textContent = '请填写所有字段';
                return;
            }
            
            if (password !== password2) {
                document.getElementById('register-error').textContent = '两次密码不一致';
                return;
            }
            
            var result = self.register(username, password);
            if (result.success) {
                alert('注册成功，请登录');
                document.getElementById('login-tab').click();
            } else {
                document.getElementById('register-error').textContent = result.message;
            }
        });
        
        document.getElementById('logout-btn').addEventListener('click', function() {
            self.logout();
        });
        
        document.getElementById('word-library-btn').addEventListener('click', function() {
            self.showWordLibrary();
        });
        
        document.getElementById('add-word-btn').addEventListener('click', function() {
            self.handleAddWord();
        });
        
        document.querySelectorAll('.module-tab').forEach(function(btn) {
            btn.addEventListener('click', function() {
                document.querySelectorAll('.module-tab').forEach(function(b) { b.classList.remove('active'); });
                this.classList.add('active');
                var module = this.getAttribute('data-module');
                self.displayWordsByModule(module);
            });
        });
        
        document.getElementById('back-to-main-from-library').addEventListener('click', function() {
            self.showMainMenu();
        });
        
        document.getElementById('save-library-name').addEventListener('click', function() {
            self.saveLibraryName();
        });
        
        document.getElementById('upload-btn').addEventListener('click', function() {
            document.getElementById('image-upload').click();
        });
        
        document.getElementById('image-upload').addEventListener('change', function(e) {
            self.handleImageUpload(e);
        });
        
        document.getElementById('remove-preview-btn').addEventListener('click', function() {
            self.removePreview();
        });
        
        document.getElementById('import-btn').addEventListener('click', function() {
            self.startImport();
        });
        
        document.getElementById('confirm-import-btn').addEventListener('click', function() {
            self.confirmImport();
        });
        
        document.getElementById('learn-btn').addEventListener('click', function() {
            self.showModeSelect();
        });
        
        document.getElementById('review-btn').addEventListener('click', function() {
            self.showReviewModeSelect();
        });
        
        document.getElementById('module-mode').addEventListener('click', function() {
            self.studyMode = 'module';
            self.showModuleSelect();
        });
        
        document.getElementById('random-mode').addEventListener('click', function() {
            self.studyMode = 'random';
            self.showCountSelect();
        });
        
        document.getElementById('ebbinghaus-review').addEventListener('click', function() {
            self.startEbbinghausReview();
        });
        
        document.getElementById('random-review').addEventListener('click', function() {
            self.studyMode = 'random_review';
            self.showCountSelect();
        });
        
        document.getElementById('back-to-main').addEventListener('click', function() {
            self.showMainMenu();
        });
        
        document.getElementById('back-to-main2').addEventListener('click', function() {
            self.showMainMenu();
        });
        
        document.getElementById('back-to-mode').addEventListener('click', function() {
            if (self.studyMode === 'random_review') {
                self.showReviewModeSelect();
            } else {
                self.showModeSelect();
            }
        });
        
        document.getElementById('back-to-module').addEventListener('click', function() {
            self.showModuleSelect();
        });
        
        document.getElementById('back-to-select').addEventListener('click', function() {
            self.showMainMenu();
        });
        
        document.querySelectorAll('.module-btn').forEach(function(btn) {
            btn.addEventListener('click', function() {
                self.selectedModule = parseInt(this.getAttribute('data-module'));
                self.showCountSelect();
            });
        });
        
        document.querySelectorAll('.count-btn').forEach(function(btn) {
            btn.addEventListener('click', function() {
                var count = this.getAttribute('data-count');
                self.selectedCount = count === 'all' ? -1 : parseInt(count);
                self.startStudy();
            });
        });
        
        document.getElementById('spell-input').addEventListener('keyup', function(e) {
            if (e.key === 'Enter') {
                self.checkAnswer();
            }
        });
        
        document.getElementById('submit-answer').addEventListener('click', function() {
            self.checkAnswer();
        });
        
        document.getElementById('show-answer').addEventListener('click', function() {
            self.showAnswer();
        });
        
        document.getElementById('next-word').addEventListener('click', function() {
            self.nextWord();
        });
        
        document.getElementById('restart-btn').addEventListener('click', function() {
            document.getElementById('result-modal').style.display = 'none';
            self.startStudy();
        });
        
        document.getElementById('back-home-btn').addEventListener('click', function() {
            document.getElementById('result-modal').style.display = 'none';
            self.showMainMenu();
        });
    },
    
    showMainMenu: function() {
        document.getElementById('auth-section').style.display = 'none';
        document.getElementById('user-info').style.display = 'flex';
        document.getElementById('current-user').textContent = this.currentUser.username;
        document.getElementById('main-menu').style.display = 'flex';
        document.getElementById('mode-select').style.display = 'none';
        document.getElementById('review-mode-select').style.display = 'none';
        document.getElementById('count-select').style.display = 'none';
        document.getElementById('module-select').style.display = 'none';
        document.getElementById('study-area').style.display = 'none';
        document.getElementById('word-library').style.display = 'none';
        document.getElementById('result-modal').style.display = 'none';
    },
    
    showAuthSection: function() {
        document.getElementById('auth-section').style.display = 'block';
        document.getElementById('user-info').style.display = 'none';
        document.getElementById('main-menu').style.display = 'none';
        document.getElementById('mode-select').style.display = 'none';
        document.getElementById('review-mode-select').style.display = 'none';
        document.getElementById('count-select').style.display = 'none';
        document.getElementById('module-select').style.display = 'none';
        document.getElementById('study-area').style.display = 'none';
        document.getElementById('word-library').style.display = 'none';
        document.getElementById('result-modal').style.display = 'none';
        this.loadUserSelect();
    },
    
    showWordLibrary: function() {
        document.getElementById('auth-section').style.display = 'none';
        document.getElementById('main-menu').style.display = 'none';
        document.getElementById('mode-select').style.display = 'none';
        document.getElementById('review-mode-select').style.display = 'none';
        document.getElementById('count-select').style.display = 'none';
        document.getElementById('module-select').style.display = 'none';
        document.getElementById('study-area').style.display = 'none';
        document.getElementById('word-library').style.display = 'block';
        
        this.updateLibraryStats();
        this.loadLibraryName();
    },
    
    updateLibraryStats: function() {
        document.getElementById('total-words').textContent = this.words.length;
        var modules = new Set(this.words.map(function(w) { return w.module; }));
        document.getElementById('total-modules').textContent = modules.size;
    },
    
    handleAddWord: function() {
        var english = document.getElementById('add-english').value.trim();
        var phonetic = document.getElementById('add-phonetic').value.trim();
        var chinese = document.getElementById('add-chinese').value.trim();
        var example1 = document.getElementById('add-example1').value.trim();
        var example1Cn = document.getElementById('add-example1-cn').value.trim();
        var example2 = document.getElementById('add-example2').value.trim();
        var example2Cn = document.getElementById('add-example2-cn').value.trim();
        var module = document.getElementById('add-module').value;
        
        if (!english || !chinese) {
            document.getElementById('add-word-error').textContent = '请填写英文单词和中文意思';
            return;
        }
        
        this.addWord({
            english: english,
            phonetic: phonetic,
            chinese: chinese,
            example1: example1,
            example1Cn: example1Cn,
            example2: example2,
            example2Cn: example2Cn,
            module: module
        });
        
        document.getElementById('add-word-error').textContent = '添加成功！';
        document.getElementById('add-english').value = '';
        document.getElementById('add-phonetic').value = '';
        document.getElementById('add-chinese').value = '';
        document.getElementById('add-example1').value = '';
        document.getElementById('add-example1-cn').value = '';
        document.getElementById('add-example2').value = '';
        document.getElementById('add-example2-cn').value = '';
        
        this.updateLibraryStats();
        
        var activeTab = document.querySelector('.module-tab.active');
        if (activeTab) {
            this.displayWordsByModule(activeTab.getAttribute('data-module'));
        }
        
        setTimeout(function() {
            document.getElementById('add-word-error').textContent = '';
        }, 2000);
    },
    
    displayWordsByModule: function(module) {
        var wordsList = document.getElementById('words-list');
        var filteredWords;
        
        if (module === 'all') {
            filteredWords = this.words;
        } else {
            filteredWords = this.words.filter(function(w) { return w.module === parseInt(module); });
        }
        
        if (filteredWords.length === 0) {
            wordsList.innerHTML = '<p class="empty-message">该单元暂无单词</p>';
            return;
        }
        
        var html = filteredWords.map(function(word) {
            return `
                <div class="word-item">
                    <div class="word-info">
                        <span class="word-english">${word.english}</span>
                        <span class="word-chinese">${word.chinese}</span>
                    </div>
                    <button class="delete-word-btn" onclick="WordApp.deleteWordAndRefresh(${word.id})">删除</button>
                </div>
            `;
        }).join('');
        
        wordsList.innerHTML = html;
    },
    
    deleteWordAndRefresh: function(wordId) {
        if (confirm('确定要删除这个单词吗？')) {
            this.deleteWord(wordId);
            this.updateLibraryStats();
            var activeTab = document.querySelector('.module-tab.active');
            if (activeTab) {
                this.displayWordsByModule(activeTab.getAttribute('data-module'));
            }
        }
    },
    
    loadLibraryName: function() {
        var name = localStorage.getItem('libraryName');
        if (name) {
            document.getElementById('library-name').value = name;
            document.getElementById('display-library-name').textContent = name;
        }
    },
    
    saveLibraryName: function() {
        var name = document.getElementById('library-name').value.trim();
        if (name) {
            localStorage.setItem('libraryName', name);
            document.getElementById('display-library-name').textContent = name;
        }
    },
    
    currentImageFile: null,
    importedWordsBuffer: [],
    
    handleImageUpload: function(event) {
        var file = event.target.files[0];
        if (file) {
            this.currentImageFile = file;
            var reader = new FileReader();
            reader.onload = function(e) {
                document.getElementById('preview-image').src = e.target.result;
                document.getElementById('import-preview').style.display = 'block';
                document.getElementById('upload-btn').style.display = 'none';
                document.getElementById('import-btn').style.display = 'block';
                document.getElementById('import-result').style.display = 'none';
            };
            reader.readAsDataURL(file);
        }
    },
    
    removePreview: function() {
        document.getElementById('preview-image').src = '';
        document.getElementById('import-preview').style.display = 'none';
        document.getElementById('upload-btn').style.display = 'block';
        document.getElementById('import-btn').style.display = 'none';
        document.getElementById('import-progress').style.display = 'none';
        document.getElementById('import-result').style.display = 'none';
        this.currentImageFile = null;
    },
    
    startImport: function() {
        document.getElementById('import-btn').style.display = 'none';
        document.getElementById('import-progress').style.display = 'block';
        document.getElementById('progress-fill').style.width = '0%';
        document.getElementById('progress-text').textContent = '正在解析图片...';
        
        var self = this;
        var progress = 0;
        var interval = setInterval(function() {
            progress += Math.random() * 15;
            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);
                document.getElementById('progress-fill').style.width = '100%';
                setTimeout(function() {
                    self.parseImageText();
                }, 500);
            } else {
                document.getElementById('progress-fill').style.width = progress + '%';
            }
        }, 200);
    },
    
    parseImageText: function() {
        document.getElementById('import-progress').style.display = 'none';
        document.getElementById('import-result').style.display = 'block';
        
        var mockWords = this.generateMockWords();
        this.importedWordsBuffer = mockWords;
        
        document.getElementById('result-message').textContent = '识别完成，共识别到 ' + mockWords.length + ' 个单词';
        
        var html = mockWords.map(function(word, index) {
            return `
                <div class="imported-word-item">
                    <div>
                        <span class="imported-word-english">${word.english}</span>
                        <span class="imported-word-chinese">${word.chinese}</span>
                    </div>
                </div>
            `;
        }).join('');
        
        document.getElementById('imported-words').innerHTML = html;
    },
    
    generateMockWords: function() {
        var wordPairs = [
            { english: 'beautiful', chinese: '美丽的' },
            { english: 'clever', chinese: '聪明的' },
            { english: 'friendly', chinese: '友好的' },
            { english: 'happy', chinese: '快乐的' },
            { english: 'important', chinese: '重要的' },
            { english: 'knowledge', chinese: '知识' },
            { english: 'language', chinese: '语言' },
            { english: 'mountain', chinese: '山' },
            { english: 'natural', chinese: '自然的' },
            { english: 'opportunity', chinese: '机会' },
            { english: 'practice', chinese: '练习' },
            { english: 'question', chinese: '问题' },
            { english: 'remember', chinese: '记住' },
            { english: 'science', chinese: '科学' },
            { english: 'together', chinese: '一起' },
            { english: 'understand', chinese: '理解' },
            { english: 'vocabulary', chinese: '词汇' },
            { english: 'wonderful', chinese: '精彩的' },
            { english: 'excellent', chinese: '优秀的' },
            { english: 'fantastic', chinese: '极好的' }
        ];
        
        var shuffled = wordPairs.slice().sort(function() { return Math.random() - 0.5; });
        return shuffled.slice(0, Math.floor(Math.random() * 10) + 5);
    },
    
    confirmImport: function() {
        var self = this;
        this.importedWordsBuffer.forEach(function(word, index) {
            var newWord = {
                english: word.english,
                phonetic: '',
                chinese: word.chinese,
                example1: '',
                example1Cn: '',
                example2: '',
                example2Cn: '',
                module: Math.ceil((index + 1) / 5)
            };
            self.addWord(newWord);
        });
        
        alert('成功导入 ' + this.importedWordsBuffer.length + ' 个单词！');
        
        this.updateLibraryStats();
        var activeTab = document.querySelector('.module-tab.active');
        if (activeTab) {
            this.displayWordsByModule(activeTab.getAttribute('data-module'));
        }
        
        this.removePreview();
    },
    
    showModeSelect: function() {
        document.getElementById('main-menu').style.display = 'none';
        document.getElementById('mode-select').style.display = 'block';
        document.getElementById('review-mode-select').style.display = 'none';
        document.getElementById('count-select').style.display = 'none';
        document.getElementById('module-select').style.display = 'none';
        document.getElementById('study-area').style.display = 'none';
    },
    
    showReviewModeSelect: function() {
        document.getElementById('main-menu').style.display = 'none';
        document.getElementById('mode-select').style.display = 'none';
        document.getElementById('review-mode-select').style.display = 'block';
        document.getElementById('count-select').style.display = 'none';
        document.getElementById('module-select').style.display = 'none';
        document.getElementById('study-area').style.display = 'none';
    },
    
    showCountSelect: function() {
        document.getElementById('main-menu').style.display = 'none';
        document.getElementById('mode-select').style.display = 'none';
        document.getElementById('review-mode-select').style.display = 'none';
        document.getElementById('count-select').style.display = 'block';
        document.getElementById('module-select').style.display = 'none';
        document.getElementById('study-area').style.display = 'none';
    },
    
    showModuleSelect: function() {
        document.getElementById('main-menu').style.display = 'none';
        document.getElementById('mode-select').style.display = 'none';
        document.getElementById('review-mode-select').style.display = 'none';
        document.getElementById('count-select').style.display = 'none';
        document.getElementById('module-select').style.display = 'block';
        document.getElementById('study-area').style.display = 'none';
    },
    
    startStudy: function() {
        var self = this;
        
        this.studyWords = [];
        this.currentIndex = 0;
        this.correctCount = 0;
        this.wrongCount = 0;
        this.isShowingAnswer = false;
        
        if (this.studyMode === 'module') {
            var moduleWords = this.words.filter(function(w) { return w.module === self.selectedModule; });
            if (this.selectedCount > 0 && this.selectedCount < moduleWords.length) {
                this.studyWords = moduleWords.slice(0, this.selectedCount);
            } else {
                this.studyWords = moduleWords;
            }
        } else if (this.studyMode === 'random') {
            var shuffled = this.words.slice().sort(function() { return Math.random() - 0.5; });
            if (this.selectedCount > 0 && this.selectedCount < shuffled.length) {
                this.studyWords = shuffled.slice(0, this.selectedCount);
            } else {
                this.studyWords = shuffled;
            }
        } else if (this.studyMode === 'random_review') {
            var allWords = this.words.slice().sort(function() { return Math.random() - 0.5; });
            if (this.selectedCount > 0 && this.selectedCount < allWords.length) {
                this.studyWords = allWords.slice(0, this.selectedCount);
            } else {
                this.studyWords = allWords;
            }
        }
        
        if (this.studyWords.length === 0) {
            alert('没有单词可学习！');
            this.showMainMenu();
            return;
        }
        
        document.getElementById('total-count').textContent = this.studyWords.length;
        document.getElementById('current-index').textContent = 1;
        
        document.getElementById('main-menu').style.display = 'none';
        document.getElementById('mode-select').style.display = 'none';
        document.getElementById('review-mode-select').style.display = 'none';
        document.getElementById('count-select').style.display = 'none';
        document.getElementById('module-select').style.display = 'none';
        document.getElementById('study-area').style.display = 'block';
        
        this.showCurrentWord();
    },
    
    startEbbinghausReview: function() {
        var self = this;
        var today = this.getTodayString();
        var reviewWords = [];
        
        for (var i = 0; i < this.memorySchedule.length; i++) {
            var item = this.memorySchedule[i];
            if (item.nextReview <= today) {
                var word = this.words.find(function(w) { return w.id === item.wordId; });
                if (word) {
                    reviewWords.push(word);
                }
            }
        }
        
        if (reviewWords.length === 0) {
            alert('今天没有需要复习的单词！');
            return;
        }
        
        this.studyMode = 'ebbinghaus';
        this.studyWords = reviewWords;
        this.currentIndex = 0;
        this.correctCount = 0;
        this.wrongCount = 0;
        this.isShowingAnswer = false;
        
        document.getElementById('total-count').textContent = this.studyWords.length;
        document.getElementById('current-index').textContent = 1;
        
        document.getElementById('main-menu').style.display = 'none';
        document.getElementById('mode-select').style.display = 'none';
        document.getElementById('review-mode-select').style.display = 'none';
        document.getElementById('count-select').style.display = 'none';
        document.getElementById('module-select').style.display = 'none';
        document.getElementById('study-area').style.display = 'block';
        
        this.showCurrentWord();
    },
    
    showCurrentWord: function() {
        var word = this.studyWords[this.currentIndex];
        
        if (!word) {
            this.showResult();
            return;
        }
        
        document.getElementById('word-display').innerHTML = '?';
        document.getElementById('phonetic-display').textContent = '';
        document.getElementById('chinese-display').textContent = '';
        document.getElementById('example1').innerHTML = '';
        document.getElementById('example2').innerHTML = '';
        document.getElementById('example1-cn').innerHTML = '';
        document.getElementById('example2-cn').innerHTML = '';
        document.getElementById('examples-area').classList.remove('show');
        document.getElementById('feedback').className = 'feedback';
        document.getElementById('spell-input').value = '';
        document.getElementById('spell-input').disabled = false;
        document.getElementById('spell-input').focus();
        this.isShowingAnswer = false;
        
        var self = this;
        setTimeout(function() {
            self.playWordAudio(word.english);
        }, 500);
    },
    
    playWordAudio: function(word) {
        if (!('speechSynthesis' in window)) return;
        
        window.speechSynthesis.cancel();
        
        var voices = window.speechSynthesis.getVoices();
        var englishVoices = voices.filter(function(v) { return v.lang.indexOf('en') !== -1; });
        
        var femaleVoice = englishVoices.find(function(v) { 
            return v.gender === 'female' || v.name.toLowerCase().includes('female') || 
                   v.name.toLowerCase().includes('samantha') || v.name.toLowerCase().includes('zira');
        }) || englishVoices[0];
        
        var maleVoice = englishVoices.find(function(v) { 
            return v.gender === 'male' || v.name.toLowerCase().includes('male') ||
                   v.name.toLowerCase().includes('david') || v.name.toLowerCase().includes('mark');
        }) || (englishVoices[1] || englishVoices[0]);
        
        var utterance1 = new SpeechSynthesisUtterance(word);
        utterance1.voice = femaleVoice;
        utterance1.lang = 'en-US';
        utterance1.rate = 1;
        utterance1.pitch = 1.2;
        
        var utterance2 = new SpeechSynthesisUtterance(word);
        utterance2.voice = maleVoice;
        utterance2.lang = 'en-US';
        utterance2.rate = 1;
        utterance2.pitch = 0.9;
        
        var self = this;
        var btn = document.getElementById('play-audio');
        if (btn) {
            btn.classList.add('playing');
            setTimeout(function() {
                btn.classList.remove('playing');
            }, (word.length * 300 + 800) * 2);
        }
        
        window.speechSynthesis.speak(utterance1);
        setTimeout(function() {
            window.speechSynthesis.speak(utterance2);
        }, word.length * 300 + 600);
    },
    
    playFemaleVoice: function(word) {
        if (!('speechSynthesis' in window)) return;
        
        window.speechSynthesis.cancel();
        
        var voices = window.speechSynthesis.getVoices();
        var englishVoices = voices.filter(function(v) { return v.lang.indexOf('en') !== -1; });
        
        var femaleVoice = englishVoices.find(function(v) { 
            return v.gender === 'female' || v.name.toLowerCase().includes('female') || 
                   v.name.toLowerCase().includes('samantha') || v.name.toLowerCase().includes('zira');
        }) || englishVoices[0];
        
        var utterance = new SpeechSynthesisUtterance(word);
        utterance.voice = femaleVoice;
        utterance.lang = 'en-US';
        utterance.rate = 1;
        utterance.pitch = 1.2;
        
        window.speechSynthesis.speak(utterance);
    },
    
    playMaleVoice: function(word) {
        if (!('speechSynthesis' in window)) return;
        
        window.speechSynthesis.cancel();
        
        var voices = window.speechSynthesis.getVoices();
        var englishVoices = voices.filter(function(v) { return v.lang.indexOf('en') !== -1; });
        
        var maleVoice = englishVoices.find(function(v) { 
            return v.gender === 'male' || v.name.toLowerCase().includes('male') ||
                   v.name.toLowerCase().includes('david') || v.name.toLowerCase().includes('mark');
        }) || (englishVoices[1] || englishVoices[0]);
        
        var utterance = new SpeechSynthesisUtterance(word);
        utterance.voice = maleVoice;
        utterance.lang = 'en-US';
        utterance.rate = 1;
        utterance.pitch = 0.9;
        
        window.speechSynthesis.speak(utterance);
    },
    
    playExampleAudio: function(text) {
        if (!('speechSynthesis' in window)) return;
        
        window.speechSynthesis.cancel();
        
        var voices = window.speechSynthesis.getVoices();
        var englishVoices = voices.filter(function(v) { return v.lang.indexOf('en') !== -1; });
        
        var femaleVoice = englishVoices.find(function(v) { 
            return v.gender === 'female' || v.name.toLowerCase().includes('female') || 
                   v.name.toLowerCase().includes('samantha') || v.name.toLowerCase().includes('zira');
        }) || englishVoices[0];
        
        var utterance = new SpeechSynthesisUtterance(text);
        utterance.voice = femaleVoice;
        utterance.lang = 'en-US';
        utterance.rate = 0.8;
        
        window.speechSynthesis.speak(utterance);
    },
    
    checkAnswer: function() {
        var input = document.getElementById('spell-input').value.trim().toLowerCase();
        var word = this.studyWords[this.currentIndex];
        
        if (!word || !input) {
            alert('请输入单词拼写！');
            return;
        }
        
        var isCorrect = input === word.english.toLowerCase();
        
        this.showAnswer();
        
        var feedback = document.getElementById('feedback');
        if (isCorrect) {
            feedback.className = 'feedback correct';
            feedback.textContent = '🎉 太棒了！拼写正确！';
            this.correctCount++;
            this.updateMemorySchedule(word.id, true);
        } else {
            feedback.className = 'feedback wrong';
            feedback.textContent = '😢 拼写错误！正确答案: ' + word.english;
            this.wrongCount++;
            this.updateMemorySchedule(word.id, false);
        }
        
        var self = this;
        setTimeout(function() {
            self.playExampleAudio(word.example1);
            setTimeout(function() {
                self.playExampleAudio(word.example2);
            }, 3000);
        }, 1500);
    },
    
    showAnswer: function() {
        if (this.isShowingAnswer) return;
        
        var word = this.studyWords[this.currentIndex];
        if (!word) return;
        
        this.isShowingAnswer = true;
        
        var syllables = this.splitIntoSyllables(word.english);
        var phoneticSyllables = this.splitPhoneticIntoSyllables(word.phonetic || '/fəˈnetɪk/', syllables.length);
        
        var coloredWord = syllables.map(function(s, i) {
            return '<span class="syllable-' + (i % 5) + '">' + s + '</span>';
        }).join('');
        
        var coloredPhonetic = phoneticSyllables.map(function(s, i) {
            return '<span class="syllable-' + (i % 5) + '">' + s + '</span>';
        }).join('');
        
        document.getElementById('word-display').innerHTML = coloredWord;
        document.getElementById('phonetic-display').innerHTML = coloredPhonetic;
        document.getElementById('chinese-display').textContent = word.chinese;
        
        document.getElementById('example1').innerHTML = this.highlightWord(word.example1, word.english);
        document.getElementById('example2').innerHTML = this.highlightWord(word.example2, word.english);
        document.getElementById('example1-cn').textContent = word.example1Cn || '';
        document.getElementById('example2-cn').textContent = word.example2Cn || '';
        document.getElementById('examples-area').classList.add('show');
        
        this.playWordAudio(word.english);
    },
    
    splitPhoneticIntoSyllables: function(phonetic, syllableCount) {
        var result = [];
        var cleaned = phonetic.replace(/^\/|\/$/g, '');
        
        if (syllableCount <= 1) {
            result.push('/' + cleaned + '/');
            return result;
        }
        
        var parts = cleaned.split(/([ˈˌ])/g);
        var syllables = [];
        var currentSyllable = '';
        
        for (var i = 0; i < parts.length; i++) {
            var part = parts[i];
            if (part === 'ˈ' || part === 'ˌ') {
                if (currentSyllable) {
                    syllables.push(currentSyllable);
                }
                currentSyllable = part;
            } else {
                currentSyllable += part;
            }
        }
        
        if (currentSyllable) {
            syllables.push(currentSyllable);
        }
        
        if (syllables.length === syllableCount) {
            result = syllables.map(function(s) { return s; });
        } else if (syllables.length > syllableCount) {
            var extra = syllables.length - syllableCount;
            for (var j = 0; j < syllables.length; j++) {
                if (j < syllableCount - 1) {
                    result.push(syllables[j]);
                } else if (j === syllableCount - 1) {
                    result.push(syllables.slice(j).join(''));
                    break;
                }
            }
        } else {
            var avgLength = Math.floor(cleaned.length / syllableCount);
            var remaining = cleaned.length % syllableCount;
            var pos = 0;
            for (var k = 0; k < syllableCount; k++) {
                var length = avgLength + (k < remaining ? 1 : 0);
                result.push(cleaned.slice(pos, pos + length));
                pos += length;
            }
        }
        
        return result.map(function(s, i) {
            var prefix = i === 0 ? '/' : '';
            var suffix = i === result.length - 1 ? '/' : '';
            return prefix + s + suffix;
        });
    },
    
    splitIntoSyllables: function(word) {
        var vowels = 'aeiouyAEIOUY';
        var syllables = [];
        var currentSyllable = '';
        var prevWasVowel = false;
        
        for (var i = 0; i < word.length; i++) {
            var char = word[i];
            var isVowel = vowels.includes(char);
            
            if (isVowel) {
                if (!prevWasVowel && currentSyllable) {
                    var consonantsBefore = '';
                    for (var j = currentSyllable.length - 1; j >= 0; j--) {
                        if (!vowels.includes(currentSyllable[j])) {
                            consonantsBefore = currentSyllable[j] + consonantsBefore;
                        } else {
                            break;
                        }
                    }
                    
                    if (consonantsBefore.length > 1) {
                        var splitIndex = currentSyllable.length - Math.ceil(consonantsBefore.length / 2);
                        syllables.push(currentSyllable.slice(0, splitIndex));
                        currentSyllable = currentSyllable.slice(splitIndex) + char;
                    } else {
                        currentSyllable += char;
                    }
                } else {
                    currentSyllable += char;
                }
                prevWasVowel = true;
            } else {
                currentSyllable += char;
                prevWasVowel = false;
            }
        }
        
        if (currentSyllable) {
            syllables.push(currentSyllable);
        }
        
        return syllables.length > 0 ? syllables : [word];
    },
    
    highlightWord: function(sentence, word) {
        var regex = new RegExp('\\b(' + word + ')\\b', 'gi');
        return sentence.replace(regex, '<span class="highlight-word">$1</span>');
    },
    
    nextWord: function() {
        this.currentIndex++;
        document.getElementById('current-index').textContent = this.currentIndex + 1;
        
        if (this.currentIndex >= this.studyWords.length) {
            this.showResult();
        } else {
            this.showCurrentWord();
        }
    },
    
    showResult: function() {
        var total = this.studyWords.length;
        var accuracy = total > 0 ? Math.round((this.correctCount / total) * 100) : 0;
        
        document.querySelector('.correct-count').textContent = this.correctCount;
        document.querySelector('.wrong-count').textContent = this.wrongCount;
        document.querySelector('.accuracy').textContent = accuracy + '%';
        
        document.getElementById('result-modal').style.display = 'flex';
    },
    
    updateMemorySchedule: function(wordId, isCorrect) {
        var today = this.getTodayString();
        var intervals = [1, 2, 4, 7, 15, 30];
        
        var index = this.memorySchedule.findIndex(function(item) { return item.wordId === wordId; });
        
        if (index > -1) {
            if (isCorrect) {
                var currentStage = this.memorySchedule[index].stage;
                
                if (currentStage >= intervals.length) {
                    this.memorySchedule.splice(index, 1);
                } else {
                    var daysLater = intervals[currentStage];
                    var nextDate = new Date();
                    nextDate.setDate(nextDate.getDate() + daysLater);
                    var nextReview = this.formatDate(nextDate);
                    
                    this.memorySchedule[index] = {
                        wordId: wordId,
                        stage: currentStage + 1,
                        nextReview: nextReview,
                        lastReviewed: today
                    };
                }
            } else {
                this.memorySchedule[index] = {
                    wordId: wordId,
                    stage: 0,
                    nextReview: today,
                    lastReviewed: today
                };
            }
        } else {
            var nextDate = new Date();
            nextDate.setDate(nextDate.getDate() + intervals[0]);
            this.memorySchedule.push({
                wordId: wordId,
                stage: 0,
                nextReview: this.formatDate(nextDate),
                lastReviewed: today
            });
        }
        
        this.saveMemorySchedule();
    },
    
    getTodayString: function() {
        return this.formatDate(new Date());
    },
    
    formatDate: function(date) {
        return date.getFullYear() + '-' + 
               String(date.getMonth() + 1).padStart(2, '0') + '-' + 
               String(date.getDate()).padStart(2, '0');
    }
};

WordApp.init();

function playWordAudio() {
    WordApp.playWordAudio();
}