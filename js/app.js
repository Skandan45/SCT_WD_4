/**
 * SkillCraft Technology Task 04 - To-Do Web Application Engine (SCT_WD_4)
 * CRUD State Machine, Date/Time Scheduler & LocalStorage Sync
 */

document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------------------
    // LOCAL STORAGE & INITIAL SEED DATA
    // ----------------------------------------------------
    const STORAGE_KEY = 'SCT_WD_4_TASKS_DATA';

    const sampleTasks = [
        {
            id: 'task_1',
            title: 'Complete SkillCraft Task 04 To-Do Web App',
            desc: 'Build feature-complete task manager with due dates, priority badges, and search.',
            category: 'Work',
            priority: 'High',
            dueDate: new Date(Date.now() + 86400000).toISOString().slice(0, 16), // Tomorrow
            completed: false,
            createdAt: Date.now()
        },
        {
            id: 'task_2',
            title: 'Record Task 04 Screen Video for LinkedIn',
            desc: 'Demonstrate task creation, inline editing, and date picker scheduling.',
            category: 'Urgent',
            priority: 'High',
            dueDate: new Date(Date.now() + 172800000).toISOString().slice(0, 16),
            completed: false,
            createdAt: Date.now() - 3600000
        },
        {
            id: 'task_3',
            title: 'Review HTML5 & CSS3 Flexbox/Grid Docs',
            desc: 'Brush up on CSS custom properties and responsive grid systems.',
            category: 'Study',
            priority: 'Medium',
            dueDate: new Date(Date.now() - 36000000).toISOString().slice(0, 16), // Overdue
            completed: true,
            createdAt: Date.now() - 86400000
        }
    ];

    let tasks = loadTasks();
    let currentFilter = 'all';
    let searchQuery = '';

    function loadTasks() {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            try { return JSON.parse(saved); } catch (e) { return sampleTasks; }
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleTasks));
        return sampleTasks;
    }

    function saveTasks() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
        render();
    }

    // ----------------------------------------------------
    // DOM ELEMENTS
    // ----------------------------------------------------
    const taskForm = document.getElementById('taskForm');
    const taskTitle = document.getElementById('taskTitle');
    const taskDesc = document.getElementById('taskDesc');
    const taskCategory = document.getElementById('taskCategory');
    const taskPriority = document.getElementById('taskPriority');
    const taskDueDate = document.getElementById('taskDueDate');

    const tasksList = document.getElementById('tasksList');
    const emptyState = document.getElementById('emptyState');
    const searchInput = document.getElementById('searchInput');
    const filterTabs = document.querySelectorAll('.tab-btn');

    // Stats Elements
    const totalTasksCount = document.getElementById('totalTasksCount');
    const completedTasksCount = document.getElementById('completedTasksCount');
    const overdueTasksCount = document.getElementById('overdueTasksCount');
    const exportDataBtn = document.getElementById('exportDataBtn');

    // Edit Modal Elements
    const editModal = document.getElementById('editModal');
    const editTaskForm = document.getElementById('editTaskForm');
    const editTaskId = document.getElementById('editTaskId');
    const editTitle = document.getElementById('editTitle');
    const editDesc = document.getElementById('editDesc');
    const editCategory = document.getElementById('editCategory');
    const editPriority = document.getElementById('editPriority');
    const editDueDate = document.getElementById('editDueDate');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const cancelEditBtn = document.getElementById('cancelEditBtn');

    // Set Default Datetime in Form to Now + 1 day
    const defaultDate = new Date(Date.now() + 86400000);
    taskDueDate.value = defaultDate.toISOString().slice(0, 16);

    // ----------------------------------------------------
    // TASK CRUD OPERATIONS
    // ----------------------------------------------------
    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = taskTitle.value.trim();
        if (!title) return;

        const newTask = {
            id: 'task_' + Date.now(),
            title: title,
            desc: taskDesc.value.trim(),
            category: taskCategory.value,
            priority: taskPriority.value,
            dueDate: taskDueDate.value,
            completed: false,
            createdAt: Date.now()
        };

        tasks.unshift(newTask);
        saveTasks();

        // Reset Form
        taskTitle.value = '';
        taskDesc.value = '';
        taskDueDate.value = new Date(Date.now() + 86400000).toISOString().slice(0, 16);
    });

    const toggleTaskComplete = (id) => {
        tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
        saveTasks();
    };

    const deleteTask = (id) => {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
    };

    const openEditModal = (id) => {
        const task = tasks.find(t => t.id === id);
        if (!task) return;

        editTaskId.value = task.id;
        editTitle.value = task.title;
        editDesc.value = task.desc || '';
        editCategory.value = task.category;
        editPriority.value = task.priority;
        editDueDate.value = task.dueDate;

        editModal.classList.remove('hidden');
    };

    const closeEditModal = () => {
        editModal.classList.add('hidden');
    };

    editTaskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = editTaskId.value;
        tasks = tasks.map(t => {
            if (t.id === id) {
                return {
                    ...t,
                    title: editTitle.value.trim(),
                    desc: editDesc.value.trim(),
                    category: editCategory.value,
                    priority: editPriority.value,
                    dueDate: editDueDate.value
                };
            }
            return t;
        });

        saveTasks();
        closeEditModal();
    });

    closeModalBtn.addEventListener('click', closeEditModal);
    cancelEditBtn.addEventListener('click', closeEditModal);

    // ----------------------------------------------------
    // SEARCH & FILTER HANDLERS
    // ----------------------------------------------------
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase();
        render();
    });

    filterTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            filterTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentFilter = tab.getAttribute('data-filter');
            render();
        });
    });

    // ----------------------------------------------------
    // OVERDUE & DATE FORMATTING UTILITIES
    // ----------------------------------------------------
    const getTaskDueStatus = (task) => {
        if (task.completed) return { text: '✅ Completed', isOverdue: false };
        if (!task.dueDate) return { text: 'No due date', isOverdue: false };

        const dueMs = new Date(task.dueDate).getTime();
        const nowMs = Date.now();
        const diffMs = dueMs - nowMs;

        if (diffMs < 0) {
            const hoursOver = Math.abs(Math.floor(diffMs / (1000 * 60 * 60)));
            return { text: `🚨 Overdue (${hoursOver}h ago)`, isOverdue: true };
        } else {
            const hoursLeft = Math.floor(diffMs / (1000 * 60 * 60));
            if (hoursLeft < 24) {
                return { text: `⏳ Due in ${hoursLeft}h`, isOverdue: false };
            } else {
                const daysLeft = Math.floor(hoursLeft / 24);
                return { text: `📅 Due in ${daysLeft} days`, isOverdue: false };
            }
        }
    };

    // ----------------------------------------------------
    // EXPORT DATA (JSON)
    // ----------------------------------------------------
    exportDataBtn.addEventListener('click', () => {
        const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(tasks, null, 2));
        const link = document.createElement('a');
        link.setAttribute('href', dataStr);
        link.setAttribute('download', `SCT_WD_4_Tasks_Backup_${Date.now()}.json`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });

    // ----------------------------------------------------
    // RENDER ENGINE
    // ----------------------------------------------------
    function render() {
        // Compute Summary Stats
        const total = tasks.length;
        const completed = tasks.filter(t => t.completed).length;
        const overdue = tasks.filter(t => !t.completed && getTaskDueStatus(t).isOverdue).length;

        totalTasksCount.textContent = total;
        completedTasksCount.textContent = completed;
        overdueTasksCount.textContent = overdue;

        // Apply Search & Category Filters
        let filtered = tasks.filter(t => {
            const matchesSearch = t.title.toLowerCase().includes(searchQuery) || (t.desc && t.desc.toLowerCase().includes(searchQuery));
            if (!matchesSearch) return false;

            if (currentFilter === 'active') return !t.completed;
            if (currentFilter === 'completed') return t.completed;
            if (currentFilter === 'overdue') return !t.completed && getTaskDueStatus(t).isOverdue;
            if (currentFilter === 'high') return t.priority === 'High';
            return true; // 'all'
        });

        // Render List
        tasksList.innerHTML = '';

        if (filtered.length === 0) {
            emptyState.classList.remove('hidden');
            tasksList.appendChild(emptyState);
            return;
        } else {
            emptyState.classList.add('hidden');
        }

        filtered.forEach(task => {
            const status = getTaskDueStatus(task);
            const item = document.createElement('div');
            item.className = `task-item ${task.completed ? 'is-completed' : ''} ${status.isOverdue ? 'is-overdue' : ''}`;

            const categoryClass = `badge-${task.category.toLowerCase()}`;
            const priorityClass = `prio-${task.priority.toLowerCase()}`;

            item.innerHTML = `
                <div class="task-checkbox-wrapper">
                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} data-id="${task.id}">
                </div>
                <div class="task-content">
                    <div class="task-header-row">
                        <h4 class="task-title">${escapeHtml(task.title)}</h4>
                        <div class="task-tags">
                            <span class="tag-badge ${categoryClass}">${task.category}</span>
                            <span class="tag-badge ${priorityClass}">${task.priority} Prio</span>
                        </div>
                    </div>
                    ${task.desc ? `<p class="task-desc">${escapeHtml(task.desc)}</p>` : ''}
                    <div class="task-footer-row">
                        <span class="due-pill ${status.isOverdue ? 'overdue' : ''}">${status.text}</span>
                        <div class="task-actions">
                            <button class="action-icon-btn action-edit" data-id="${task.id}" title="Edit Task">✏️</button>
                            <button class="action-icon-btn action-delete" data-id="${task.id}" title="Delete Task">🗑️</button>
                        </div>
                    </div>
                </div>
            `;

            // Attach Checkbox Listener
            item.querySelector('.task-checkbox').addEventListener('change', () => toggleTaskComplete(task.id));

            // Attach Edit Listener
            item.querySelector('.action-edit').addEventListener('click', () => openEditModal(task.id));

            // Attach Delete Listener
            item.querySelector('.action-delete').addEventListener('click', () => deleteTask(task.id));

            tasksList.appendChild(item);
        });
    }

    function escapeHtml(str) {
        return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
    }

    // Initial Render Execution
    render();
});
