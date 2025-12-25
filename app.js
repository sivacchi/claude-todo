// TODOアプリ - メインロジック

class TodoApp {
    constructor() {
        this.todos = [];
        this.currentFilter = 'all';
        this.storageKey = 'todos';

        // DOM要素の取得
        this.form = document.getElementById('todo-form');
        this.input = document.getElementById('todo-input');
        this.list = document.getElementById('todo-list');
        this.countEl = document.getElementById('todo-count');
        this.clearBtn = document.getElementById('clear-completed');
        this.filterBtns = document.querySelectorAll('.filter-btn');

        // イベントリスナーの設定
        this.bindEvents();

        // 保存されたTODOを読み込み
        this.loadTodos();
        this.render();
    }

    bindEvents() {
        // フォーム送信
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTodo();
        });

        // フィルターボタン
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.setFilter(btn.dataset.filter);
            });
        });

        // 完了済み削除ボタン
        this.clearBtn.addEventListener('click', () => {
            this.clearCompleted();
        });
    }

    // TODOを追加
    addTodo() {
        const text = this.input.value.trim();
        if (!text) return;

        const todo = {
            id: Date.now(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.todos.unshift(todo);
        this.saveTodos();
        this.render();
        this.input.value = '';
        this.input.focus();
    }

    // TODOの完了状態を切り替え
    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.render();
        }
    }

    // TODOを削除
    deleteTodo(id) {
        this.todos = this.todos.filter(t => t.id !== id);
        this.saveTodos();
        this.render();
    }

    // 完了済みを一括削除
    clearCompleted() {
        this.todos = this.todos.filter(t => !t.completed);
        this.saveTodos();
        this.render();
    }

    // フィルターを設定
    setFilter(filter) {
        this.currentFilter = filter;
        this.filterBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        this.render();
    }

    // フィルター済みのTODOを取得
    getFilteredTodos() {
        switch (this.currentFilter) {
            case 'active':
                return this.todos.filter(t => !t.completed);
            case 'completed':
                return this.todos.filter(t => t.completed);
            default:
                return this.todos;
        }
    }

    // LocalStorageに保存
    saveTodos() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.todos));
    }

    // LocalStorageから読み込み
    loadTodos() {
        const saved = localStorage.getItem(this.storageKey);
        if (saved) {
            try {
                this.todos = JSON.parse(saved);
            } catch (e) {
                this.todos = [];
            }
        }
    }

    // 画面を描画
    render() {
        const filteredTodos = this.getFilteredTodos();

        // TODOリストを描画
        if (filteredTodos.length === 0) {
            this.list.innerHTML = `
                <li class="empty-state">
                    ${this.getEmptyMessage()}
                </li>
            `;
        } else {
            this.list.innerHTML = filteredTodos.map(todo => `
                <li class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
                    <div class="todo-checkbox" onclick="app.toggleTodo(${todo.id})"></div>
                    <span class="todo-text">${this.escapeHtml(todo.text)}</span>
                    <button class="delete-btn" onclick="app.deleteTodo(${todo.id})">×</button>
                </li>
            `).join('');
        }

        // カウントを更新
        const activeCount = this.todos.filter(t => !t.completed).length;
        const totalCount = this.todos.length;
        this.countEl.textContent = `${activeCount}件の未完了 / 全${totalCount}件`;

        // 完了済み削除ボタンの表示制御
        const hasCompleted = this.todos.some(t => t.completed);
        this.clearBtn.style.display = hasCompleted ? 'block' : 'none';
    }

    // 空の状態のメッセージ
    getEmptyMessage() {
        switch (this.currentFilter) {
            case 'active':
                return 'すべてのタスクが完了しています！';
            case 'completed':
                return '完了したタスクはありません';
            default:
                return 'タスクを追加してください';
        }
    }

    // HTMLエスケープ（XSS対策）
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// アプリを初期化
const app = new TodoApp();