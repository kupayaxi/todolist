// DOM 元素引用
const taskInput = document.getElementById('taskInput');
const addTaskForm = document.getElementById('addTaskForm');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const addFirstTaskBtn = document.getElementById('addFirstTaskBtn');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const filterAll = document.getElementById('filterAll');
const filterActive = document.getElementById('filterActive');
const filterCompleted = document.getElementById('filterCompleted');
const taskPriorityButton = document.getElementById('taskPriorityButton');
const priorityDropdown = document.getElementById('priorityDropdown');
const priorityOptions = document.querySelectorAll('.priority-option');
const themeToggle = document.getElementById('themeToggle');
const helpButton = document.getElementById('helpButton');
const helpModal = document.getElementById('helpModal');
const closeHelpModal = document.getElementById('closeHelpModal');

// 统计相关元素 - 由于HTML中不存在，暂时注释
// const mobileThemeToggle = document.getElementById('mobileThemeToggle');
// const mobileMenuButton = document.getElementById('mobileMenuButton');
// const mobileMenu = document.getElementById('mobileMenu');
// const mobileHelpButton = document.getElementById('mobileHelpButton');
// const modalContent = document.getElementById('modalContent');
// const closeHelpModal = document.getElementById('closeHelpModal');
// const statsButton = document.getElementById('statsButton');
// const mobileStatsButton = document.getElementById('mobileStatsButton');
// const statsModal = document.getElementById('statsModal');
// const statsModalContent = document.getElementById('statsModalContent');
// const closeStatsModal = document.getElementById('closeStatsModal');
// const notification = document.getElementById('notification');
// const notificationText = document.getElementById('notificationText');
// const pendingTasksCount = document.getElementById('pendingTasksCount');
// const pendingTasksNumber = document.getElementById('pendingTasksNumber');
// const completedTasksCount = document.getElementById('completedTasksCount');
// const completedTasksNumber = document.getElementById('completedTasksNumber');
// const completionRate = document.getElementById('completionRate');
// const completionPercentage = document.getElementById('completionPercentage');
// const chartTotalTasks = document.getElementById('chartTotalTasks');
// const chartPendingTasks = document.getElementById('chartPendingTasks');
// const chartCompletedTasks = document.getElementById('chartCompletedTasks');
// const highPriorityCount = document.getElementById('highPriorityCount');
// const mediumPriorityCount = document.getElementById('mediumPriorityCount');
// const lowPriorityCount = document.getElementById('lowPriorityCount');
// const highPriorityBar = document.getElementById('highPriorityBar');
// const mediumPriorityBar = document.getElementById('mediumPriorityBar');
// const lowPriorityBar = document.getElementById('lowPriorityBar');

// 全局变量
let tasks = [];
let currentFilter = 'all';
let currentPriority = null;
let isDarkMode = false;

// 初始化应用
function initApp() {
  // 从本地存储加载任务
  loadTasks();
  
  // 初始化主题
  initTheme();
  
  // 渲染任务列表
  renderTasks();
  
  // 更新统计信息
  updateStats();
  
  // 添加事件监听器
  addEventListeners();
}

// 从本地存储加载任务
function loadTasks() {
  const savedTasks = localStorage.getItem('tasks');
  if (savedTasks) {
    tasks = JSON.parse(savedTasks);
  }
}

// 保存任务到本地存储
function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

// 初始化主题
function initTheme() {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark') {
    enableDarkMode();
  } else {
    disableDarkMode();
  }
}

// 启用深色模式
function enableDarkMode() {
  isDarkMode = true;
  document.documentElement.classList.add('dark');
  document.body.classList.add('bg-gray-900');
  document.body.classList.remove('bg-gray-50');
  
  // 更新图标
  if (themeToggle) {
    themeToggle.innerHTML = '<i class="fa fa-sun-o text-xl"></i>';
  }
  // 只在元素存在时更新
  if (typeof mobileThemeToggle !== 'undefined' && mobileThemeToggle) {
    mobileThemeToggle.innerHTML = '<i class="fa fa-sun-o text-xl"></i>';
  }
  
  // 保存主题设置
  localStorage.setItem('theme', 'dark');
}

// 禁用深色模式
function disableDarkMode() {
  isDarkMode = false;
  document.documentElement.classList.remove('dark');
  document.body.classList.remove('bg-gray-900');
  document.body.classList.add('bg-gray-50');
  
  // 更新图标
  if (themeToggle) {
    themeToggle.innerHTML = '<i class="fa fa-moon-o text-xl"></i>';
  }
  // 只在元素存在时更新
  if (typeof mobileThemeToggle !== 'undefined' && mobileThemeToggle) {
    mobileThemeToggle.innerHTML = '<i class="fa fa-moon-o text-xl"></i>';
  }
  
  // 保存主题设置
  localStorage.setItem('theme', 'light');
}

// 切换主题
function toggleTheme() {
  if (isDarkMode) {
    disableDarkMode();
  } else {
    enableDarkMode();
  }
}

// 渲染任务列表
function renderTasks() {
  // 清空任务列表
  taskList.innerHTML = '';
  
  // 显示/隐藏空状态
  if (tasks.length === 0) {
    taskList.appendChild(emptyState);
    clearCompletedBtn.classList.add('hidden');
    return;
  } else {
    // 确保空状态被移除
    if (emptyState.parentNode === taskList) {
      taskList.removeChild(emptyState);
    }
  }
  
  // 根据当前筛选条件过滤任务
  let filteredTasks = tasks;
  if (currentFilter === 'active') {
    filteredTasks = tasks.filter(task => !task.completed);
  } else if (currentFilter === 'completed') {
    filteredTasks = tasks.filter(task => task.completed);
  }
  
  // 按优先级和创建时间排序
  filteredTasks.sort((a, b) => {
    // 首先按完成状态排序（未完成在前）
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }
    
    // 然后按优先级排序
    const priorityOrder = { high: 1, medium: 2, low: 3, null: 4 };
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    
    // 最后按创建时间排序
    return new Date(b.createdAt) - new Date(a.createdAt);
  });
  
  // 添加任务项到列表
  filteredTasks.forEach((task, index) => {
    const taskItem = createTaskElement(task, index);
    taskList.appendChild(taskItem);
  });
  
  // 显示/隐藏清空已完成按钮
  const hasCompletedTasks = tasks.some(task => task.completed);
  clearCompletedBtn.classList.toggle('hidden', !hasCompletedTasks);
  
  // 更新统计信息
  updateStats();
}

// 创建任务元素
function createTaskElement(task, index) {
  const taskItem = document.createElement('div');
  taskItem.className = `todo-item flex items-center justify-between p-3 border-b border-gray-100 hover:bg-gray-50 todo-item-animation ${task.completed ? 'opacity-70' : ''}`;
  
  // 优先级指示器
  let priorityIndicator = '';
  if (task.priority === 'high') {
    priorityIndicator = '<span class="absolute left-0 top-1/2 transform -translate-y-1/2 w-1 h-1/2 bg-red-500 rounded-full"></span>';
  } else if (task.priority === 'medium') {
    priorityIndicator = '<span class="absolute left-0 top-1/2 transform -translate-y-1/2 w-1 h-1/2 bg-yellow-500 rounded-full"></span>';
  } else if (task.priority === 'low') {
    priorityIndicator = '<span class="absolute left-0 top-1/2 transform -translate-y-1/2 w-1 h-1/2 bg-green-500 rounded-full"></span>';
  }
  
  taskItem.innerHTML = `
    <div class="flex items-center flex-1">
      <div class="relative flex items-center pl-2">
        ${priorityIndicator}
        <input 
          type="checkbox" 
          class="task-checkbox form-checkbox h-5 w-5 text-primary rounded transition duration-150 ease-in-out"
          ${task.completed ? 'checked' : ''}
        >
      </div>
      <span class="ml-3 text-gray-700 ${task.completed ? 'line-through text-gray-400' : ''}">
        ${task.text}
      </span>
    </div>
    <div class="flex items-center space-x-2">
      <button class="edit-task p-1 text-gray-500 hover:text-primary rounded-full focus:outline-none transition-colors">
        <i class="fa fa-pencil"></i>
      </button>
      <button class="delete-task p-1 text-gray-500 hover:text-danger rounded-full focus:outline-none transition-colors">
        <i class="fa fa-trash"></i>
      </button>
    </div>
  `;
  
  // 添加事件监听器
  const checkbox = taskItem.querySelector('.task-checkbox');
  checkbox.addEventListener('change', () => toggleTaskCompletion(index));
  
  const deleteButton = taskItem.querySelector('.delete-task');
  deleteButton.addEventListener('click', () => deleteTask(index));
  
  const editButton = taskItem.querySelector('.edit-task');
  editButton.addEventListener('click', () => editTask(index));
  
  return taskItem;
}

// 添加新任务
function addTask(text, priority = null) {
  if (!text.trim()) return;
  
  const newTask = {
    id: Date.now(),
    text: text.trim(),
    completed: false,
    priority: priority,
    createdAt: new Date().toISOString()
  };
  
  tasks.unshift(newTask);
  saveTasks();
  renderTasks();
  
  // 清空输入框
  taskInput.value = '';
  
  // 重置优先级
  currentPriority = null;
  taskPriorityButton.innerHTML = '<i class="fa fa-flag-o mr-1"></i> 优先级';
  
  // 显示通知
  showNotification('任务添加成功！');
}

// 切换任务完成状态
function toggleTaskCompletion(index) {
  if (index >= 0 && index < tasks.length) {
    tasks[index].completed = !tasks[index].completed;
    saveTasks();
    renderTasks();
  }
}

// 删除任务
function deleteTask(index) {
  if (index >= 0 && index < tasks.length) {
    tasks.splice(index, 1);
    saveTasks();
    renderTasks();
    // 简单的console.log提示，因为notification元素不存在
    console.log('任务已删除！');
  }
}

// 编辑任务
function editTask(index) {
  if (index >= 0 && index < tasks.length) {
    const newText = prompt('编辑任务:', tasks[index].text);
    if (newText !== null && newText.trim()) {
      tasks[index].text = newText.trim();
      saveTasks();
      renderTasks();
      // 简单的console.log提示，因为notification元素不存在
      console.log('任务已更新！');
    }
  }
}

// 清空已完成任务
function clearCompletedTasks() {
  const completedCount = tasks.filter(task => task.completed).length;
  if (completedCount === 0) return;
  
  if (confirm(`确定要删除所有 ${completedCount} 个已完成的任务吗？`)) {
    tasks = tasks.filter(task => !task.completed);
    saveTasks();
    renderTasks();
    showNotification('已完成任务已清空！');
  }
}

// 设置过滤器
function setFilter(filter) {
  currentFilter = filter;
  
  // 更新过滤器按钮样式
  filterAll.className = filter === 'all' ? 
    'px-4 py-2 rounded-md text-sm font-medium bg-primary text-white' : 
    'px-4 py-2 rounded-md text-sm font-medium bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors';
    
  filterActive.className = filter === 'active' ? 
    'px-4 py-2 rounded-md text-sm font-medium bg-primary text-white' : 
    'px-4 py-2 rounded-md text-sm font-medium bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors';
    
  filterCompleted.className = filter === 'completed' ? 
    'px-4 py-2 rounded-md text-sm font-medium bg-primary text-white' : 
    'px-4 py-2 rounded-md text-sm font-medium bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors';
    
  // 重新渲染任务列表
  renderTasks();
}

// 设置任务优先级
function setTaskPriority(priority) {
  currentPriority = priority;
  
  // 更新优先级按钮显示
  if (priority === 'high') {
    taskPriorityButton.innerHTML = '<i class="fa fa-flag text-red-500 mr-1"></i> 高优先级';
  } else if (priority === 'medium') {
    taskPriorityButton.innerHTML = '<i class="fa fa-flag text-yellow-500 mr-1"></i> 中优先级';
  } else if (priority === 'low') {
    taskPriorityButton.innerHTML = '<i class="fa fa-flag text-green-500 mr-1"></i> 低优先级';
  }
  
  // 关闭下拉菜单
  priorityDropdown.classList.add('hidden');
}

// 更新统计信息
function updateStats() {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(task => task.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  
  // 更新页面上实际存在的统计信息
  // 检查元素是否存在，如果存在则更新
  
  // 待办任务统计
  const pendingTasksCount = document.getElementById('pendingTasksCount');
  const pendingTasksNumber = document.getElementById('pendingTasksNumber');
  if (pendingTasksCount) {
    pendingTasksCount.textContent = pendingTasks;
  }
  if (pendingTasksNumber) {
    pendingTasksNumber.textContent = pendingTasks;
  }
  
  // 已完成任务统计
  const completedTasksCount = document.getElementById('completedTasksCount');
  const completedTasksNumber = document.getElementById('completedTasksNumber');
  if (completedTasksCount) {
    completedTasksCount.textContent = completedTasks;
  }
  if (completedTasksNumber) {
    completedTasksNumber.textContent = completedTasks;
  }
  
  // 完成率统计
  const completionRate = document.getElementById('completionRate');
  const completionPercentageEl = document.getElementById('completionPercentage');
  if (completionRate) {
    completionRate.textContent = `${completionPercentage}%`;
  }
  if (completionPercentageEl) {
    completionPercentageEl.textContent = `${completionPercentage}%`;
  }
  
  // 计算优先级分布（仅用于内部计算，不显示在页面上）
  const highPriorityTasks = tasks.filter(task => task.priority === 'high').length;
  const mediumPriorityTasks = tasks.filter(task => task.priority === 'medium').length;
  const lowPriorityTasks = tasks.filter(task => task.priority === 'low').length;
}

// 显示通知 - 简化版本，因为notification元素不存在
function showNotification(message) {
  console.log(message);
}

// 显示帮助模态框
function showHelpModal() {
  helpModal.classList.remove('hidden');
}

// 隐藏帮助模态框
function hideHelpModal() {
  helpModal.classList.add('hidden');
}

// 统计模态框功能 - 由于HTML中不存在，暂时简化
function showStatsModal() {
  console.log('统计模态框功能暂未实现');
}

function hideStatsModal() {
  console.log('统计模态框功能暂未实现');
}

// 切换移动菜单
function toggleMobileMenu() {
  // 只在元素存在时操作
  if (typeof mobileMenu !== 'undefined' && mobileMenu) {
    mobileMenu.classList.toggle('hidden');
  }
}

// 添加事件监听器
function addEventListeners() {
  // 添加任务表单提交
  addTaskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    addTask(taskInput.value, currentPriority);
  });
  
  // 添加第一个任务按钮
  addFirstTaskBtn.addEventListener('click', () => {
    taskInput.focus();
  });
  
  // 清空已完成任务按钮
  clearCompletedBtn.addEventListener('click', clearCompletedTasks);
  
  // 过滤器按钮
  filterAll.addEventListener('click', () => setFilter('all'));
  filterActive.addEventListener('click', () => setFilter('active'));
  filterCompleted.addEventListener('click', () => setFilter('completed'));
  
  // 优先级按钮和下拉菜单
  taskPriorityButton.addEventListener('click', (e) => {
    e.stopPropagation();
    priorityDropdown.classList.toggle('hidden');
  });
  
  // 优先级选项
  priorityOptions.forEach(option => {
    option.addEventListener('click', () => {
      const priority = option.dataset.priority;
      setTaskPriority(priority);
    });
  });
  
  // 点击页面其他地方关闭优先级下拉菜单
  document.addEventListener('click', () => {
    priorityDropdown.classList.add('hidden');
  });
  
  // 阻止下拉菜单内部点击事件冒泡
  priorityDropdown.addEventListener('click', (e) => {
    e.stopPropagation();
  });
  
  // 主题切换
  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
  }
  // 只在元素存在时添加事件监听器
  if (typeof mobileThemeToggle !== 'undefined' && mobileThemeToggle) {
    mobileThemeToggle.addEventListener('click', toggleTheme);
  }
  
  // 移动菜单切换 - 只在元素存在时添加事件监听器
  if (typeof mobileMenuButton !== 'undefined' && mobileMenuButton) {
    mobileMenuButton.addEventListener('click', toggleMobileMenu);
  }
  
  // 帮助模态框
  if (helpButton) {
    helpButton.addEventListener('click', showHelpModal);
  }
  if (closeHelpModal) {
    closeHelpModal.addEventListener('click', hideHelpModal);
  }
  if (helpModal) {
    helpModal.addEventListener('click', (e) => {
      if (e.target === helpModal) {
        hideHelpModal();
      }
    });
  }
  
  // ESC 键关闭模态框
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      hideHelpModal();
    }
  });
}

// 添加一些示例任务用于演示
function addSampleTasks() {
  if (tasks.length === 0) {
    const sampleTasks = [
      {
        id: Date.now() - 3, 
        text: '完成项目提案文档', 
        completed: false, 
        priority: 'high', 
        createdAt: new Date(Date.now() - 3600000).toISOString()
      },
      {
        id: Date.now() - 2, 
        text: '回复重要邮件', 
        completed: true, 
        priority: 'medium', 
        createdAt: new Date(Date.now() - 7200000).toISOString()
      },
      {
        id: Date.now() - 1, 
        text: '购买办公用品', 
        completed: false, 
        priority: 'low', 
        createdAt: new Date(Date.now() - 10800000).toISOString()
      }
    ];
    
    tasks = sampleTasks;
    saveTasks();
  }
}

// 初始化应用并添加示例任务
initApp();
addSampleTasks();
renderTasks();