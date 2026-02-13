const app = {
    currentView: 'dashboard',

    init() {
        this.showView('dashboard');
        // Set default date for modal to today (Local Time)
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const today = `${year}-${month}-${day}`;

        document.getElementById('task-date').value = today;
        document.getElementById('current-date').textContent = now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

        document.getElementById('task-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.saveTask();
        });

        document.getElementById('note-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.saveNote();
        });

        document.getElementById('life-area-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.saveLifeArea();
        });

        document.getElementById('goal-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.saveGoal();
        });

        document.getElementById('habit-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.saveHabit();
        });

        document.getElementById('reflection-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.saveReflection();
        });
    },

    async showView(view) {
        this.currentView = view;
        const container = document.getElementById('view-container');
        const title = document.getElementById('page-title');

        // Update Sidebar Active State
        document.querySelectorAll('.nav-item').forEach(el => {
            if (el.dataset.view === view) {
                el.classList.add('bg-secondary', 'text-primary');
                el.classList.remove('text-gray-500');
            } else {
                el.classList.remove('bg-secondary', 'text-primary');
                el.classList.add('text-gray-500');
            }
        });

        container.innerHTML = '<div class="text-center py-20"><div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div></div>';

        try {
            if (view === 'dashboard') {
                title.textContent = 'Dashboard';
                await this.renderDashboard();
            } else if (view === 'notes') {
                title.textContent = 'Notes & Projects';
                await this.renderNotes();
            } else if (view === 'analytics') {
                title.textContent = 'Performance Analytics';
                await this.renderAnalytics();
            } else if (view === 'bin') {
                title.textContent = 'Recycle Bin';
                await this.renderBin();
            } else if (view === 'goals') {
                title.textContent = 'Goals & Habits';
                await this.renderGoals();
            } else if (view === 'reflections') {
                title.textContent = 'My Journal';
                await this.renderReflections();
            } else if (view === 'focus') {
                title.textContent = 'Focus Mode';
                await this.renderFocus();
            }
        } catch (error) {
            console.error('View Error:', error);
            container.innerHTML = `
                <div class="text-center py-20 text-red-500">
                    <h3 class="font-bold text-lg mb-2">Something went wrong 😕</h3>
                    <p class="mb-4 text-sm">${error.message}</p>
                    <button onclick="location.reload()" class="px-4 py-2 bg-red-100 rounded-lg hover:bg-red-200 transition-colors font-medium">Reload Page</button>
                    <p class="mt-4 text-xs text-gray-400">Make sure the backend is running on port 8000.</p>
                </div>`;
        }
    },

    async renderDashboard() {
        // Use Local Time for "Today" comparison
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const today = `${year}-${month}-${day}`;

        // Fetch ALL tasks
        const allTasks = await api.get('/tasks/');
        const summary = await api.get('/analytics/summary');
        const lifeAreas = await api.get('/life-areas/');

        // Check if filtering by Life Area
        let filteredTasks = allTasks;

        // Apply Filters
        if (this.currentLifeAreaFilter) {
            filteredTasks = filteredTasks.filter(t => t.life_area_id === parseInt(this.currentLifeAreaFilter));
        }
        if (this.currentStatusFilter && this.currentStatusFilter !== 'All') {
            filteredTasks = filteredTasks.filter(t => t.status === this.currentStatusFilter);
        }

        // Update Title with active filters
        if (this.currentLifeAreaFilter || (this.currentStatusFilter && this.currentStatusFilter !== 'All')) {
            document.getElementById('page-title').innerHTML = `
                Dashboard <span class="text-sm font-normal text-gray-500 ml-2">Filtered <button onclick="app.clearFilters()" class="text-red-500 hover:underline ml-1">(Clear)</button></span>
            `;
        } else {
            document.getElementById('page-title').textContent = 'Dashboard';
        }

        const tasksOverdue = filteredTasks.filter(t => t.due_date < today && t.status !== 'Completed');
        const tasksToday = filteredTasks.filter(t => t.due_date === today);
        const tasksUpcoming = filteredTasks.filter(t => t.due_date > today && t.status !== 'Completed');

        const weeklyAvg = Math.round(summary.weekly_avg || 0); // Use real data
        const tasksLeft = tasksToday.filter(t => t.status !== 'Completed').length;

        let html = `
            <!-- Life Areas Grid -->
            <div class="mb-8">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="text-lg font-bold text-slate-900">Life Areas</h3>
                    <button onclick="app.openLifeAreaModal()" class="text-primary hover:text-teal-800 text-sm font-bold bg-secondary px-3 py-1.5 rounded-lg transition-colors border border-primary/10">+ Add Area</button>
                </div>
                <div id="life-areas-container" class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    <!-- Dynamic Areas -->
                </div>
            </div>

            <!-- Stats Grid -->
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <!-- Daily Completion -->
                <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                    <div class="flex justify-between items-start mb-4">
                        <div class="p-2 bg-emerald-50 rounded-lg text-primary">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        </div>
                    </div>
                    <h3 class="text-gray-500 text-sm font-medium mb-1">Daily Completion</h3>
                    <p class="text-3xl font-bold text-slate-900">${Math.round(summary.daily_percentage)}%</p>
                </div>
                
                <!-- Streak -->
                 <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                    <div class="flex justify-between items-start mb-4">
                        <div class="p-2 bg-orange-50 rounded-lg text-orange-500">
                           <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z"></path></svg>
                        </div>
                    </div>
                    <h3 class="text-gray-500 text-sm font-medium mb-1">Current Streak</h3>
                    <p class="text-3xl font-bold text-slate-900">${summary.streak} Days</p>
                </div>
                
                <!-- Weekly Avg -->
                 <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                    <div class="flex justify-between items-start mb-4">
                        <div class="p-2 bg-blue-50 rounded-lg text-blue-600">
                           <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg>
                        </div>
                    </div>
                    <h3 class="text-gray-500 text-sm font-medium mb-1">Weekly Avg</h3>
                    <p class="text-3xl font-bold text-slate-900">${weeklyAvg}%</p>
                </div>
                
                <!-- Tasks Left -->
                 <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                    <div class="flex justify-between items-start mb-4">
                        <div class="p-2 bg-slate-50 rounded-lg text-slate-600">
                           <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path></svg>
                        </div>
                    </div>
                    <h3 class="text-gray-500 text-sm font-medium mb-1">Tasks Left (Today)</h3>
                    <p class="text-3xl font-bold text-slate-900">${tasksLeft}</p>
                </div>
            </div>
            
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <!-- Task Lists -->
                <div class="lg:col-span-2 space-y-8">

                    <!-- Overdue Tasks -->
                    ${tasksOverdue.length > 0 ? `
                        <div>
                            <div class="flex justify-between items-center mb-6">
                                <h3 class="text-lg font-bold text-red-500">Overdue Tasks ⚠️</h3>
                            </div>
                            <div class="bg-red-50 rounded-2xl shadow-sm border border-red-100 overflow-hidden">
                                ${this.renderTaskTable(tasksOverdue, '', true)}
                            </div>
                        </div>
                    ` : ''}
                    
                    <!-- Today's Tasks -->
                    <div>
                        <div class="flex justify-between items-center mb-6">
                            <h3 class="text-lg font-bold text-slate-900">Today's Tasks</h3>
                            <div class="flex gap-2">
                               <button onclick="app.toggleFilterMenu()" class="p-2 ${this.isFilterMenuOpen ? 'text-primary bg-secondary' : 'text-gray-400 hover:text-primary'} rounded-lg transition-colors"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"></path></svg></button>
                            </div>
                        </div>

                        <!-- Filter Bar -->
                        <div id="filter-menu" class="${this.isFilterMenuOpen ? 'block' : 'hidden'} mb-6 p-4 bg-white rounded-2xl shadow-sm border border-gray-100 animate-fade-in-down">
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Life Area</label>
                                    <select onchange="app.setLifeAreaFilter(this.value)" class="w-full rounded-xl border-gray-200 bg-gray-50 border p-2 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none font-medium text-sm">
                                        <option value="">All Areas</option>
                                        ${lifeAreas.map(a => `<option value="${a.id}" ${this.currentLifeAreaFilter == a.id ? 'selected' : ''}>${a.name}</option>`).join('')}
                                    </select>
                                </div>
                                <div>
                                    <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Status</label>
                                    <select onchange="app.setStatusFilter(this.value)" class="w-full rounded-xl border-gray-200 bg-gray-50 border p-2 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none font-medium text-sm">
                                        <option value="All" ${this.currentStatusFilter === 'All' ? 'selected' : ''}>All Status</option>
                                        <option value="Pending" ${this.currentStatusFilter === 'Pending' ? 'selected' : ''}>Pending</option>
                                        <option value="Completed" ${this.currentStatusFilter === 'Completed' ? 'selected' : ''}>Completed</option>
                                        <option value="High" ${this.currentStatusFilter === 'High' ? 'selected' : ''}>High Priority</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                        
                        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                            ${this.renderTaskTable(tasksToday, 'No tasks pending for today. ✨')}
                        </div>
                    </div>

                    <!-- Upcoming Tasks -->
                    ${tasksUpcoming.length > 0 ? `
                        <div>
                             <div class="flex justify-between items-center mb-6">
                                <h3 class="text-lg font-bold text-slate-900">Upcoming Tasks</h3>
                            </div>
                            <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                                ${this.renderTaskTable(tasksUpcoming, 'No upcoming tasks.', true)}
                            </div>
                        </div>
                     ` : ''}

                </div>
        
            <!-- Sidebar Widgets -->
            <div class="space-y-6">
                <!-- AI Insights -->
                <div class="bg-primary rounded-2xl p-6 text-white shadow-lg shadow-teal-700/20 relative overflow-hidden">
                    <div class="relative z-10">
                        <div class="flex items-center gap-2 mb-3">
                             <svg class="w-5 h-5 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                             <h4 class="font-bold text-sm uppercase tracking-wide opacity-90">AI Insights</h4>
                        </div>
                        <p class="text-sm leading-relaxed opacity-90 font-medium">
                           ${summary.ai_insight || "Analyze your productivity trends here."}
                        </p>
                        <button class="mt-4 w-full py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-semibold transition-colors backdrop-blur-sm">Optimize Schedule</button>
                    </div>
                     <!-- Decorative circle -->
                    <div class="absolute -bottom-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                </div>
                
                <!-- Tip -->
                 <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                     <div class="flex gap-3 mb-2">
                        <div class="text-yellow-500">💡</div>
                        <h4 class="font-bold text-slate-900">Productivity Tip</h4>
                     </div>
                      <p class="text-sm text-slate-500 leading-relaxed">${summary.daily_tip || "Stay focused on one task at a time."}</p>
                </div>
            </div>
        </div>`;

        document.getElementById('view-container').innerHTML = html;
        this.renderLifeAreas();
    },

    renderTaskTable(tasks, emptyMsg, showDate = false) {
        if (tasks.length === 0) {
            return `
                <div class="text-center py-16">
                    <div class="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">✨</div>
                    <h3 class="text-slate-900 font-bold mb-1">Relax!</h3>
                    <p class="text-slate-500 text-sm">${emptyMsg}</p>
                </div>`;
        }

        let html = `<table class="w-full text-left border-collapse">
                    <thead class="bg-gray-50 border-b border-gray-100 text-xs font-bold text-gray-500 uppercase tracking-wider">
                        <tr>
                            <th class="px-6 py-4">Task Name</th>
                            <th class="px-6 py-4">${showDate ? 'Due Date' : 'Due Time'}</th>
                            <th class="px-6 py-4">Status</th>
                            <th class="px-6 py-4">Action</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-100">`;

        tasks.forEach(task => {
            const isDone = task.status === 'Completed';
            const timeOrDate = showDate ? task.due_date : (task.due_time ? task.due_time.substring(0, 5) : '--:--');

            html += `
                <tr class="hover:bg-gray-50 transition-colors group">
                    <td class="px-6 py-4">
                        <div class="flex items-center gap-3">
                            <button onclick="app.toggleTask(${task.id}, '${task.status}')" class="w-5 h-5 rounded-md border-2 ${isDone ? 'bg-primary border-primary' : 'border-gray-300'} flex items-center justify-center transition-all">
                                ${isDone ? '<svg class="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path></svg>' : ''}
                            </button>
                            <span class="font-medium text-slate-700 ${isDone ? 'line-through opacity-50' : ''}">${task.title}</span>
                        </div>
                    </td>
                    <td class="px-6 py-4 text-sm text-gray-500 font-medium">${timeOrDate}</td>
                    <td class="px-6 py-4">
                        <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${this.getStatusColor(task.status)}">
                            ${task.status}
                        </span>
                    </td>
                    <td class="px-6 py-4">
                        <button onclick="app.deleteTask(${task.id})" class="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                        </button>
                    </td>
                </tr>
            `;
        });
        html += `</tbody></table>`;
        return html;
    },

    async renderNotes() {
        const notes = await api.get('/notes/');
        let html = `
             <div class="flex justify-between items-center mb-6">
                <p class="text-slate-500 text-sm">Capture your thoughts and ideas.</p>
                <button onclick="app.openNoteModal()" class="text-primary hover:text-teal-800 font-bold text-sm bg-secondary px-4 py-2 rounded-lg transition-colors border border-primary/10">+ New Note</button>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        `;

        if (notes.length === 0) {
            html += `<div class="col-span-full py-12 text-center text-slate-400 bg-white rounded-2xl border border-dashed border-gray-200">Start writing to see your notes here ✍️</div>`;
        }

        notes.forEach(note => {
            html += `
                <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative group h-64 flex flex-col hover:-translate-y-1 transition-transform duration-300">
                    <div class="flex justify-between items-start mb-4">
                        <h3 class="font-bold text-slate-800 line-clamp-1 text-lg">${note.title}</h3>
                        <span class="text-xs text-slate-400 font-medium bg-gray-50 px-2 py-1 rounded-md">${note.date}</span>
                    </div>
                    <div class="flex-1 overflow-y-auto custom-scrollbar pr-2">
                         <p class="text-slate-600 text-sm whitespace-pre-wrap leading-relaxed">${note.content}</p>
                    </div>
                    
                    <div class="absolute bottom-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                         <button onclick="app.deleteNote(${note.id})" class="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                         </button>
                    </div>
                </div>
            `;
        });

        html += `</div>`;
        document.getElementById('view-container').innerHTML = html;
    },

    async renderBin() {
        const items = await api.get('/bin/');
        const tasks = items.filter(i => i.type === 'task');
        const notes = items.filter(i => i.type === 'note');

        let html = `
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div class="p-6 border-b border-gray-100 bg-gray-50/50">
                <div class="flex gap-4">
                    <span class="font-bold text-slate-900 border-b-2 border-primary pb-1">All Items (${items.length})</span>
                </div>
            </div>
        `;

        if (items.length === 0) {
            html += `<div class="p-12 text-center text-slate-400">Bin is empty! 🗑️</div>`;
        } else {
            html += `<table class="w-full text-left border-collapse">
                    <tbody class="divide-y divide-gray-100">`;

            items.forEach(item => {
                const isTask = item.type === 'task';
                html += `
                    <tr class="hover:bg-gray-50 transition-colors">
                        <td class="px-6 py-4">
                             <div class="flex items-center gap-3">
                                <div class="w-8 h-8 rounded-lg ${isTask ? 'bg-blue-50 text-blue-500' : 'bg-yellow-50 text-yellow-500'} flex items-center justify-center">
                                    ${isTask ? 'Comp' : 'Doc'}
                                </div>
                                <div>
                                    <p class="font-medium text-slate-900">${item.title}</p>
                                    <p class="text-xs text-slate-500 uppercase tracking-wider font-bold mt-0.5">${item.type}</p>
                                </div>
                             </div>
                        </td>
                        <td class="px-6 py-4 text-right">
                             <div class="flex gap-2 justify-end">
                                <button onclick="app.restoreItem('${item.type}', ${item.id})" class="px-3 py-1.5 bg-secondary text-primary rounded-lg text-xs font-bold hover:bg-teal-100 transaction-colors">Restore</button>
                                <button onclick="app.permanentDelete('${item.type}', ${item.id})" class="px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-xs font-bold hover:bg-red-100 transaction-colors">Delete Forever</button>
                            </div>
                        </td>
                    </tr>
                `;
            });
            html += `</tbody></table>`;
        }

        html += `</div>`;
        document.getElementById('view-container').innerHTML = html;
    },

    async renderAnalytics() {
        const summary = await api.get('/analytics/summary');
        const activity = await api.get('/analytics/activity');

        // Generate Heatmap HTML
        const today = new Date();
        let heatmapHtml = '<div class="flex flex-wrap gap-1 justify-center">';
        // Last 364 days (52 weeks * 7)
        for (let i = 363; i >= 0; i--) {
            const d = new Date();
            d.setDate(today.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];
            const count = activity[dateStr] || 0;

            let colorClass = 'bg-gray-100';
            if (count > 0) colorClass = 'bg-emerald-200';
            if (count > 2) colorClass = 'bg-emerald-400';
            if (count > 4) colorClass = 'bg-emerald-600';
            if (count > 6) colorClass = 'bg-emerald-800';

            heatmapHtml += `<div class="w-3 h-3 rounded-sm ${colorClass}" title="${dateStr}: ${count} tasks"></div>`;
        }
        heatmapHtml += '</div>';

        document.getElementById('view-container').innerHTML = `
            <div class="space-y-6">
                <!-- Heatmap Section -->
                <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-bold text-slate-900">Productivity Heatmap (Last Year)</h3>
                        <div class="flex items-center gap-2 text-xs text-gray-400">
                            <span>Less</span>
                            <div class="w-3 h-3 bg-gray-100 rounded-sm"></div>
                            <div class="w-3 h-3 bg-emerald-200 rounded-sm"></div>
                            <div class="w-3 h-3 bg-emerald-400 rounded-sm"></div>
                            <div class="w-3 h-3 bg-emerald-600 rounded-sm"></div>
                            <div class="w-3 h-3 bg-emerald-800 rounded-sm"></div>
                            <span>More</span>
                        </div>
                    </div>
                    <div class="overflow-x-auto pb-2">
                        <div class="min-w-[800px]">
                            ${heatmapHtml}
                        </div>
                    </div>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <!-- Main Chart -->
                    <div class="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <div class="flex justify-between items-center mb-6">
                            <h3 class="text-lg font-bold text-slate-900">Weekly Performance</h3>
                            <select class="bg-gray-50 border-none text-xs font-bold text-gray-500 rounded-lg py-1 px-3">
                                <option>Last 7 Days</option>
                            </select>
                        </div>
                        <div class="h-64">
                             <canvas id="weeklyChart"></canvas>
                        </div>
                    </div>
                    
                     <!-- Donut Chart -->
                    <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center">
                        <h3 class="text-lg font-bold text-slate-900 mb-6 self-start">Task Status</h3>
                         <div class="h-48 w-48 relative">
                             <canvas id="statusChart"></canvas>
                             <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                <span class="text-2xl font-bold text-slate-900">${Math.round(summary.daily_percentage)}%</span>
                                <span class="text-xs font-bold text-gray-400 uppercase">Today</span>
                             </div>
                        </div>
                    </div>
                </div>
                
                 <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h3 class="font-bold text-slate-800 mb-4">Export Reports</h3>
                        <div class="flex gap-3">
                            <button onclick="window.location.href='http://localhost:8000/api/export/pdf'" class="flex-1 py-3 bg-slate-900 text-white hover:bg-slate-800 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2">
                               <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                               Download PDF
                            </button>
                            <button onclick="window.location.href='http://localhost:8000/api/export/csv'" class="flex-1 py-3 border border-gray-200 text-slate-700 hover:bg-gray-50 rounded-xl text-sm font-semibold transition-colors">Export CSV</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Bar Chart
        const ctx = document.getElementById('weeklyChart').getContext('2d');
        const gradient = ctx.createLinearGradient(0, 0, 0, 400);
        gradient.addColorStop(0, 'rgba(15, 118, 110, 0.2)'); // Primary color loose
        gradient.addColorStop(1, 'rgba(15, 118, 110, 0)');

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: summary.weekly_progress.reverse().map(d => new Date(d.date).toLocaleDateString('en-US', { weekday: 'short' })),
                datasets: [{
                    label: 'Completed',
                    data: summary.weekly_progress.map(d => d.completed),
                    borderColor: '#0F766E', // Primary
                    backgroundColor: gradient,
                    borderWidth: 3,
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: '#fff',
                    pointBorderColor: '#0F766E',
                    pointBorderWidth: 2,
                    pointRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { borderDash: [2, 4], color: '#f3f4f6', drawBorder: false },
                        ticks: { font: { family: 'Plus Jakarta Sans', weight: '500' } }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { font: { family: 'Plus Jakarta Sans', weight: '500' } }
                    }
                }
            }
        });

        // Donut Chart
        const ctx2 = document.getElementById('statusChart').getContext('2d');
        new Chart(ctx2, {
            type: 'doughnut',
            data: {
                labels: ['Done', 'Pending', 'Overdue'],
                datasets: [{
                    data: [
                        summary.status_counts?.completed || 0,
                        summary.status_counts?.pending || 0,
                        (summary.status_counts?.high_priority_pending || 0)
                    ],
                    backgroundColor: ['#0F766E', '#F59E0B', '#EF4444'],
                    borderWidth: 0,
                    hoverOffset: 4
                }]
            },
            options: {
                cutout: '80%',
                plugins: { legend: { display: false } }
            }
        });
    },

    async openModal() {
        // Populate Life Areas
        const areas = await api.get('/life-areas/');
        const select = document.getElementById('task-life-area');
        select.innerHTML = '<option value="">None</option>' + areas.map(a => `<option value="${a.id}">${a.name}</option>`).join('');

        const modal = document.getElementById('task-modal');
        modal.classList.remove('hidden');
        setTimeout(() => modal.classList.remove('opacity-0'), 10);
    },
    closeModal() {
        const modal = document.getElementById('task-modal');
        modal.classList.add('opacity-0');
        setTimeout(() => modal.classList.add('hidden'), 300);
        document.getElementById('task-form').reset();
    },

    openNoteModal() { document.getElementById('note-modal').classList.remove('hidden'); },
    closeNoteModal() { document.getElementById('note-modal').classList.add('hidden'); document.getElementById('note-form').reset(); },

    async saveTask() {
        const title = document.getElementById('task-title').value;
        const desc = document.getElementById('task-desc').value;
        const date = document.getElementById('task-date').value;
        const priority = document.getElementById('task-priority').value;
        const life_area_id = document.getElementById('task-life-area').value;

        await api.post('/tasks/', { title, description: desc, due_date: date, priority, life_area_id: life_area_id || null });
        this.closeModal();
        this.renderDashboard();
    },

    async saveNote() {
        const title = document.getElementById('note-title').value;
        const content = document.getElementById('note-content').value;

        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const date = `${year}-${month}-${day}`;

        await api.post('/notes/', { title, content, date });
        this.closeNoteModal();
        this.renderNotes();
    },

    async toggleTask(id, currentStatus) {
        const newStatus = currentStatus === 'Completed' ? 'Pending' : 'Completed';
        await api.put(`/tasks/${id}`, { status: newStatus });
        this.renderDashboard();
    },

    async deleteTask(id) {
        if (confirm('Delete this task?')) {
            await api.delete(`/tasks/${id}`);
            this.renderDashboard();
        }
    },

    async deleteNote(id) {
        if (confirm('Delete this note?')) {
            await api.delete(`/notes/${id}`);
            this.renderNotes();
        }
    },

    async renderLifeAreas() {
        try {
            const areas = await api.get('/life-areas/');
            const container = document.getElementById('life-areas-container');

            if (areas.length === 0) {
                container.innerHTML = `
                    <div onclick="app.openLifeAreaModal()" class="col-span-full border-2 border-dashed border-gray-200 rounded-xl p-4 text-center cursor-pointer hover:border-primary hover:bg-secondary/10 transition-colors group">
                        <span class="text-sm font-bold text-gray-400 group-hover:text-primary transition-colors">+ Set up your Life Areas</span>
                    </div>`;
                return;
            }

            let html = '';
            areas.forEach(area => {
                html += `
                    <div onclick="app.filterByLifeArea(${area.id})" class="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow relative group cursor-pointer ring-2 ring-transparent hover:ring-primary/20">
                         <div class="flex items-center gap-3 mb-2">
                            <div class="w-2 h-8 rounded-full" style="background-color: ${area.color}"></div>
                            <h4 class="font-bold text-slate-800 text-sm truncate">${area.name}</h4>
                        </div>
                        <p class="text-xs text-gray-400 font-semibold pl-5">${area.task_count} Tasks</p>
                        <button onclick="app.deleteLifeArea(${area.id})" class="absolute top-2 right-2 p-1 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                        </button>
                        </button>
                    </div>
                `;
            });
            container.innerHTML = html;
        } catch (e) {
            console.error("Failed to load life areas", e);
        }
    },

    currentLifeAreaFilter: null,
    currentStatusFilter: 'All',
    isFilterMenuOpen: false,

    filterByLifeArea(id) {
        this.currentLifeAreaFilter = parseInt(id); // Ensure number
        this.renderDashboard();
    },

    setLifeAreaFilter(val) {
        this.currentLifeAreaFilter = val ? parseInt(val) : null;
        this.renderDashboard();
    },

    setStatusFilter(val) {
        this.currentStatusFilter = val;
        this.renderDashboard();
    },

    toggleFilterMenu() {
        this.isFilterMenuOpen = !this.isFilterMenuOpen;
        this.renderDashboard();
    },

    clearFilters() {
        this.currentLifeAreaFilter = null;
        this.currentStatusFilter = 'All';
        this.renderDashboard();
    },

    // Legacy support
    clearLifeAreaFilter() { this.clearFilters(); },

    openLifeAreaModal() {
        const modal = document.getElementById('life-area-modal');
        modal.classList.remove('hidden');
        setTimeout(() => modal.classList.remove('opacity-0'), 10);
    },

    closeLifeAreaModal() {
        const modal = document.getElementById('life-area-modal');
        modal.classList.add('opacity-0');
        setTimeout(() => modal.classList.add('hidden'), 300);
        document.getElementById('life-area-form').reset();
    },

    // selectColor removed as we use native picker

    async saveLifeArea() {
        const name = document.getElementById('life-area-name').value;
        const color = document.getElementById('life-area-color').value;

        await api.post('/life-areas/', { name, color });
        this.closeLifeAreaModal();
        this.renderLifeAreas();
    },

    async deleteLifeArea(id) {
        if (confirm('Delete this Life Area?')) {
            await api.delete(`/life-areas/${id}`);
            this.renderLifeAreas();
        }
    },

    async restoreItem(type, id) {
        await api.put(`/bin/restore/${type}/${id}`, {});
        this.renderBin();
    },

    async permanentDelete(type, id) {
        if (confirm('Permanently delete this item? This cannot be undone.')) {
            await api.delete(`/bin/delete/${type}/${id}`);
            this.renderBin();
        }
    },

    async renderGoals() {
        console.log('Rendering Goals & Habits... (Debug)');
        const goals = await api.get('/goals/');
        const habits = await api.get('/habits/');
        const areas = await api.get('/life-areas/');
        try {
            const goals = await api.get('/goals/');
            const habitsWithLogs = await api.get('/habits/grid');
            const areas = await api.get('/life-areas/');

            // Generate Dates for Grid (Last 14 days)
            const dates = [];
            for (let i = 13; i >= 0; i--) {
                const d = new Date();
                d.setDate(d.getDate() - i);
                dates.push(d);
            }

            // Build Habits Grid HTML
            let habitsHtml = '';
            if (habitsWithLogs.length === 0) {
                habitsHtml = `
                    <div class="p-12 text-center bg-white rounded-3xl border border-dashed border-gray-200 text-gray-400">
                         <div class="text-4xl mb-4">🌱</div>
                         <p>Start your first habit to see the tracker!</p>
                    </div>`;
            } else {
                const dateHeaders = dates.map(date => `
                    <th class="p-2 min-w-[50px] text-center border-b border-gray-100">
                        <div class="text-xs font-bold text-gray-400 mb-1">${date.toLocaleDateString('en-US', { weekday: 'narrow' })}</div>
                        <div class="text-xs font-bold text-slate-900 ${date.toDateString() === new Date().toDateString() ? 'bg-primary text-white w-6 h-6 rounded-full flex items-center justify-center mx-auto' : ''}">${date.getDate()}</div>
                    </th>
                `).join('');

                const habitRows = habitsWithLogs.map(habit => {
                    const checkboxes = dates.map(date => {
                        const dateStr = date.toISOString().split('T')[0];
                        const isCompleted = habit.logs && habit.logs[dateStr] === 'Completed';
                        return `
                            <td class="p-2 text-center">
                                <button
                                    onclick="app.toggleHabitLog(${habit.id}, '${dateStr}')"
                                    class="w-8 h-8 rounded-lg flex items-center justify-center transition-all ${isCompleted ? 'bg-primary text-white shadow-md shadow-teal-200' : 'bg-gray-100 text-gray-300 hover:bg-gray-200'}"
                                >
                                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path></svg>
                                </button>
                            </td>`;
                    }).join('');

                    return `
                        <tr class="hover:bg-gray-50/50 transition-colors group">
                            <td class="p-6 sticky left-0 z-10 bg-white group-hover:bg-gray-50/50 border-r border-gray-100/50">
                                <div class="font-bold text-slate-900">${habit.title}</div>
                                <div class="text-xs text-gray-400 font-medium">${habit.frequency}</div>
                            </td>
                            <td class="p-4 text-center">
                                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">🔥 ${habit.streak}</span>
                            </td>
                            <td class="p-4 text-center text-sm font-bold text-slate-600">${habit.completion_rate}%</td>
                            ${checkboxes}
                            <td class="p-4 text-center">
                                 <button onclick="app.deleteHabit(${habit.id})" class="text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                                 </button>
                            </td>
                        </tr>`;
                }).join('');

                habitsHtml = `
                    <div class="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                        <div class="overflow-x-auto custom-scrollbar">
                            <table class="w-full text-left border-collapse">
                                <thead>
                                    <tr>
                                        <th class="p-6 min-w-[200px] font-bold text-slate-900 bg-gray-50/50 sticky left-0 z-10 border-b border-gray-100">Habit</th>
                                        <th class="p-4 min-w-[100px] font-bold text-gray-400 text-xs uppercase tracking-wider border-b border-gray-100 text-center">Streak</th>
                                        <th class="p-4 min-w-[100px] font-bold text-gray-400 text-xs uppercase tracking-wider border-b border-gray-100 text-center">Rate</th>
                                        ${dateHeaders}
                                        <th class="p-4 w-[50px] border-b border-gray-100"></th>
                                    </tr>
                                </thead>
                                <tbody>${habitRows}</tbody>
                            </table>
                        </div>
                    </div>`;
            }

            // Build Goals HTML
            let goalsHtml = '';
            if (goals.length === 0) {
                goalsHtml = `<div class="p-8 text-center bg-white rounded-2xl border border-dashed border-gray-200 text-gray-400">No active goals. Set a target! 🎯</div>`;
            } else {
                goalsHtml = `<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">` +
                    goals.map(goal => {
                        const area = areas.find(a => a.id === goal.life_area_id);
                        const areaColor = area ? area.color : '#cbd5e1';
                        const areaName = area ? area.name : 'General';
                        return `
                        <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative group opacity-90 hover:opacity-100 transition-opacity">
                            <div class="flex items-center gap-2 mb-3">
                                 <div class="w-2 h-2 rounded-full" style="background-color: ${areaColor}"></div>
                                 <span class="text-xs font-bold text-gray-500 uppercase tracking-wide">${areaName}</span>
                            </div>
                            <h4 class="font-bold text-slate-900 text-lg mb-2">${goal.title}</h4>
                            <p class="text-sm text-slate-500 mb-4 line-clamp-2 h-10">${goal.description || 'No description'}</p>

                            <div class="flex justify-between items-center text-xs font-medium text-gray-400">
                                <span>Target: ${goal.target_date || 'Ongoing'}</span>
                                 <button onclick="app.deleteGoal(${goal.id})" class="text-red-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">Delete</button>
                            </div>
                        </div>`;
                    }).join('') + `</div>`;
            }

            // Assemble Full View
            document.getElementById('view-container').innerHTML = `
                <div class="space-y-12">
                    <div>
                        <div class="flex justify-between items-center mb-6">
                            <div>
                                 <h3 class="text-xl font-bold text-slate-900">Habit Tracker</h3>
                                 <p class="text-sm text-slate-500">Consistency is key. Track your daily wins.</p>
                            </div>
                            <button onclick="app.openHabitModal()" class="bg-primary hover:bg-teal-800 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-teal-200 transition-all flex items-center gap-2">
                                <span>+</span> New Habit
                            </button>
                        </div>
                        ${habitsHtml}
                    </div>

                    <div class="pt-8 border-t border-gray-100">
                        <div class="flex justify-between items-center mb-6">
                            <h3 class="text-lg font-bold text-slate-900 text-opacity-70">Long-term Goals</h3>
                             <button onclick="app.openGoalModal()" class="text-primary hover:text-teal-800 text-sm font-bold bg-secondary px-3 py-1.5 rounded-lg transition-colors border border-primary/10">+ New Goal</button>
                        </div>
                        ${goalsHtml}
                    </div>
                </div>`;

        } catch (e) {
            console.error(e);
            document.getElementById('view-container').innerHTML = '<div class="text-red-500 text-center p-10">Failed to load habits. Check console.</div>';
        }
    },

    async toggleHabitLog(id, dateStr) {
        try {
            await api.post(`/habits/${id}/log`, { date: dateStr });
            // Ideally partial update, but re-render is safer for syncing streaks/server calc
            this.renderGoals();
        } catch (e) {
            console.error('Failed to toggle log', e);
        }
    },

    openHabitModal() {
        console.log('Opening Habit Modal');
        const modal = document.getElementById('habit-modal');
        if (modal) {
            modal.classList.remove('hidden');
        } else {
            console.error('Habit modal not found!');
        }
    },

    async saveHabit() {
        console.log('Saving Habit... (Debug)');
        const title = document.getElementById('habit-title').value;
        const frequency = document.getElementById('habit-frequency').value;

        if (!title) return alert('Title is required');

        try {
            await api.post('/habits/', { title, frequency });
            document.getElementById('habit-modal').classList.add('hidden');
            document.getElementById('habit-form').reset();
            this.renderGoals();
        } catch (e) {
            console.error(e);
            alert('Failed to save habit');
        }
    },

    async deleteHabit(id) {
        if (!confirm('Are you sure you want to delete this habit?')) return;
        try {
            await api.delete(`/habits/${id}`);
            this.renderGoals();
        } catch (e) {
            console.error(e);
            alert('Failed to delete habit');
        }
    },

    async openGoalModal() {
        const areas = await api.get('/life-areas/');
        const select = document.getElementById('goal-area');
        select.innerHTML = '<option value="">None</option>' + areas.map(a => `<option value="${a.id}">${a.name}</option>`).join('');
        const modal = document.getElementById('goal-modal');
        modal.classList.remove('hidden');
    },

    // Focus Timer State
    timerInterval: null,
    focusTime: 25 * 60,
    currentFocusMode: 'Focus',
    isTimerRunning: false,
    initialTime: 25 * 60,

    async renderFocus() {
        const stats = await api.get('/focus/stats');

        let html = `
            <div class="max-w-3xl mx-auto space-y-8">
                <!-- Timer Card -->
                <div class="bg-white rounded-3xl shadow-lg border border-gray-100 p-12 text-center relative overflow-hidden">
                     <div class="absolute top-0 left-0 w-full h-2 bg-gray-100">
                         <div id="progress-bar" class="h-full bg-primary transition-all duration-1000" style="width: 100%"></div>
                    </div>

                    <div class="flex justify-center flex-wrap gap-4 mb-10">
                        <button onclick="app.setFocusMode('Focus')" class="px-5 py-2 rounded-full font-bold text-sm transition-all focus-mode-btn ${this.currentFocusMode === 'Focus' ? 'bg-primary text-white shadow-lg shadow-teal-200' : 'text-gray-400 hover:bg-gray-50'}">Focus (25m)</button>
                        <button onclick="app.setFocusMode('Short Break')" class="px-5 py-2 rounded-full font-bold text-sm transition-all focus-mode-btn ${this.currentFocusMode === 'Short Break' ? 'bg-primary text-white shadow-lg shadow-teal-200' : 'text-gray-400 hover:bg-gray-50'}">Short (5m)</button>
                         <button onclick="app.setFocusMode('Long Break')" class="px-5 py-2 rounded-full font-bold text-sm transition-all focus-mode-btn ${this.currentFocusMode === 'Long Break' ? 'bg-primary text-white shadow-lg shadow-teal-200' : 'text-gray-400 hover:bg-gray-50'}">Long (15m)</button>
                         
                         <div class="relative flex items-center">
                            <input type="number" id="custom-minutes" placeholder="Min" class="w-16 px-3 py-2 rounded-l-full border border-r-0 border-gray-200 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/20 text-center" min="1" max="120">
                            <button onclick="app.setCustomTimer()" class="px-3 py-2 rounded-r-full border border-l-0 border-gray-200 bg-gray-50 text-gray-500 hover:text-primary font-bold text-sm transition-all">Go</button>
                         </div>
                    </div>

                    <div class="text-8xl md:text-9xl font-bold text-slate-900 tracking-tighter mb-12 tabular-nums" id="timer-display">
                        ${this.formatTime(this.focusTime)}
                    </div>

                    <div class="flex items-center justify-center gap-6">
                        <button onclick="app.toggleTimer()" id="start-btn" class="w-20 h-20 rounded-2xl bg-primary hover:bg-teal-800 text-white flex items-center justify-center shadow-xl shadow-teal-200 transition-all active:scale-95">
                            <svg class="w-8 h-8 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                        </button>
                        <button onclick="app.resetTimer()" class="w-14 h-14 rounded-2xl bg-gray-100 hover:bg-gray-200 text-slate-600 flex items-center justify-center transition-all">
                             <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                        </button>
                    </div>
                </div>

                <!-- Daily Focus Stats -->
                <div class="grid grid-cols-2 gap-6">
                     <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                        <div class="w-12 h-12 bg-indigo-50 text-indigo-500 rounded-xl flex items-center justify-center">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        </div>
                        <div>
                            <p class="text-xs font-bold text-gray-400 uppercase tracking-wider">Focus Time</p>
                            <p class="text-2xl font-bold text-slate-900">${stats.today_minutes}m</p>
                        </div>
                     </div>
                     <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                        <div class="w-12 h-12 bg-pink-50 text-pink-500 rounded-xl flex items-center justify-center">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        </div>
                        <div>
                            <p class="text-xs font-bold text-gray-400 uppercase tracking-wider">Sessions</p>
                            <p class="text-2xl font-bold text-slate-900">${stats.today_sessions}</p>
                        </div>
                     </div>
                </div>
            </div>
        `;
        document.getElementById('view-container').innerHTML = html;
        this.updateTimerDisplay(); // Ensure correct initial state
    },

    setFocusMode(mode) {
        this.currentFocusMode = mode;
        this.isTimerRunning = false;
        clearInterval(this.timerInterval);

        if (mode === 'Focus') this.focusTime = 25 * 60;
        else if (mode === 'Short Break') this.focusTime = 5 * 60;
        else if (mode === 'Long Break') this.focusTime = 15 * 60;

        this.initialTime = this.focusTime;
        this.renderFocus();
    },

    setCustomTimer() {
        const mins = parseInt(document.getElementById('custom-minutes').value);
        if (mins && mins > 0) {
            this.currentFocusMode = 'Custom';
            this.focusTime = mins * 60;
            this.initialTime = this.focusTime;
            this.displayCustomMode(mins);
            this.isTimerRunning = false;
            clearInterval(this.timerInterval);
        }
    },

    displayCustomMode(mins) {
        // Force update of display without full re-render which would clear input
        document.getElementById('timer-display').textContent = this.formatTime(this.focusTime);
        document.querySelectorAll('.focus-mode-btn').forEach(b => {
            b.classList.remove('bg-primary', 'text-white', 'shadow-lg');
            b.classList.add('text-gray-400');
        });
    },

    toggleTimer() {
        const btn = document.getElementById('start-btn');
        if (this.isTimerRunning) {
            clearInterval(this.timerInterval);
            this.isTimerRunning = false;
            btn.innerHTML = '<svg class="w-8 h-8 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
            btn.classList.add('bg-primary');
            btn.classList.remove('bg-orange-500');
        } else {
            this.isTimerRunning = true;
            btn.innerHTML = '<svg class="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>';
            btn.classList.remove('bg-primary');
            btn.classList.add('bg-orange-500'); // Orange for pause

            this.timerInterval = setInterval(() => {
                if (this.focusTime > 0) {
                    this.focusTime--;
                    this.updateTimerDisplay();
                } else {
                    this.completeSession();
                }
            }, 1000);
        }
    },

    resetTimer() {
        clearInterval(this.timerInterval);
        this.isTimerRunning = false;
        if (this.currentFocusMode === 'Focus') this.focusTime = 25 * 60;
        else if (this.currentFocusMode === 'Short Break') this.focusTime = 5 * 60;
        else this.focusTime = 15 * 60;
        this.updateTimerDisplay();
        this.renderFocus(); // Re-render to reset button state
    },

    updateTimerDisplay() {
        const display = document.getElementById('timer-display');
        if (display) display.textContent = this.formatTime(this.focusTime);

        // Progress Bar
        const bar = document.getElementById('progress-bar');
        if (bar) {
            const pct = (this.focusTime / this.initialTime) * 100;
            bar.style.width = `${pct}%`;
        }
    },

    formatTime(seconds) {
        const m = Math.floor(seconds / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    },

    async completeSession() {
        clearInterval(this.timerInterval);
        this.isTimerRunning = false;
        const audio = new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg');
        audio.play();

        if (this.currentFocusMode === 'Focus') {
            // Save to backend
            await api.post('/focus/', {
                duration_minutes: this.initialTime / 60,
                type: 'Focus'
            });
            alert('Focus Session Completed! Great job! 🎉');
        } else {
            alert('Break is over! Time to focus. ⚡');
        }

        this.resetTimer();
        this.renderFocus(); // Update stats
    },

    closeGoalModal() { document.getElementById('goal-modal').classList.add('hidden'); document.getElementById('goal-form').reset(); },

    async saveGoal() {
        console.log('Attempting to save goal...');
        try {
            const titleEl = document.getElementById('goal-title');
            const lifeAreaEl = document.getElementById('goal-area');
            const descEl = document.getElementById('goal-desc');
            const targetDateEl = document.getElementById('goal-target-date') || document.getElementById('goal-date');

            if (!titleEl) throw new Error('Missing element: goal-title');
            if (!lifeAreaEl) throw new Error('Missing element: goal-area');
            if (!descEl) throw new Error('Missing element: goal-desc');
            if (!targetDateEl) throw new Error('Missing element: goal-target-date');

            const title = titleEl.value;
            const life_area_id = lifeAreaEl.value;
            const description = descEl.value;
            const target_date = targetDateEl.value;

            console.log('Goal Data:', { title, life_area_id, description, target_date });

            await api.post('/goals/', {
                title,
                life_area_id: life_area_id || null,
                description,
                target_date
            });
            this.closeGoalModal();
            this.renderGoals();
        } catch (error) {
            console.error('Failed to save goal:', error);
            alert(`Failed to save goal: ${error.message}`);
        }
    },

    async deleteGoal(id) {
        if (confirm('Delete goal?')) { await api.delete(`/goals/${id}`); this.renderGoals(); }
    },



    async renderReflections() {
        const reflections = await api.get('/reflections/');

        let html = `
            <div class="flex justify-between items-center mb-8">
                <div>
                     <h3 class="text-xl font-bold text-slate-900">Your Journey</h3>
                     <p class="text-slate-500 text-sm">Track your mood and thoughts over time.</p>
                </div>
                <button onclick="app.openReflectionModal()" class="bg-primary hover:bg-teal-800 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-teal-200 transition-all flex items-center gap-2">
                    <span>+</span> New Entry
                </button>
            </div>
            
            <div class="space-y-6">
        `;

        if (reflections.length === 0) {
            html += `<div class="p-12 text-center bg-white rounded-2xl border border-dashed border-gray-200 text-gray-400">Start your journaling habit today! 📔</div>`;
        } else {
            reflections.forEach(entry => {
                let moodColor = 'bg-gray-100 text-gray-600';
                if (entry.mood_score >= 8) moodColor = 'bg-emerald-100 text-emerald-700';
                else if (entry.mood_score >= 5) moodColor = 'bg-blue-100 text-blue-700';
                else if (entry.mood_score >= 1) moodColor = 'bg-amber-100 text-amber-700';

                html += `
                    <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow relative group">
                        <div class="flex justify-between items-start mb-4">
                            <div class="flex items-center gap-3">
                                <div class="w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg bg-slate-50 border border-slate-100">
                                    ${new Date(entry.date).getDate()}
                                </div>
                                <div>
                                    <p class="text-sm font-bold text-slate-900">${new Date(entry.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long' })}</p>
                                    <span class="text-xs font-bold ${moodColor} px-2 py-0.5 rounded-md">Mood: ${entry.mood_score}/10</span>
                                </div>
                            </div>
                            <div class="text-xs font-bold px-2 py-1 bg-gray-50 rounded-lg text-gray-500 uppercase tracking-wider">${entry.sentiment}</div>
                        </div>
                        
                        <p class="text-slate-600 leading-relaxed whitespace-pre-wrap pl-14">${entry.content}</p>
                        
                        <button onclick="app.deleteReflection(${entry.id})" class="absolute top-6 right-6 p-2 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                        </button>
                    </div>
                 `;
            });
        }

        html += `</div>`;
        document.getElementById('view-container').innerHTML = html;
    },

    openReflectionModal() { document.getElementById('reflection-modal').classList.remove('hidden'); },
    closeReflectionModal() { document.getElementById('reflection-modal').classList.add('hidden'); document.getElementById('reflection-form').reset(); },

    async saveReflection() {
        const content = document.getElementById('reflection-content').value;
        const mood_score = document.getElementById('reflection-mood').value;
        await api.post('/reflections/', { content, mood_score });
        this.closeReflectionModal();
        this.renderReflections();
    },

    async deleteReflection(id) {
        if (confirm('Delete this entry?')) { await api.delete(`/reflections/${id}`); this.renderReflections(); }
    },

    getStatusColor(status) {
        if (status === 'Completed') return 'bg-emerald-100 text-emerald-700';
        if (status === 'Skipped') return 'bg-gray-100 text-gray-700';
        return 'bg-amber-100 text-amber-700'; // Pending
    }
};

document.addEventListener('DOMContentLoaded', () => app.init());
