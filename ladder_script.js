// DOM元素引用
const addLadderForm = document.getElementById('addLadderForm');
const ladderName = document.getElementById('ladderName');
const ladderType = document.getElementById('ladderType');
const ladderStatus = document.getElementById('ladderStatus');
const storageSpacesGrid = document.getElementById('storageSpacesGrid');
const spaceDetailsSection = document.getElementById('spaceDetailsSection');
const currentSpaceName = document.getElementById('currentSpaceName');
const closeSpaceDetailsBtn = document.getElementById('closeSpaceDetails');
const spaceLaddersList = document.getElementById('spaceLaddersList');
const emptySpaceState = document.getElementById('emptySpaceState');
const resetAllSpacesBtn = document.getElementById('resetAllSpacesBtn');
const notification = document.getElementById('notification');
const notificationText = document.getElementById('notificationText');
const helpModal = document.getElementById('helpModal');
const modalContent = document.getElementById('modalContent');
const closeHelpModal = document.getElementById('closeHelpModal');
const helpButton = document.getElementById('helpButton');
const mobileHelpButton = document.getElementById('mobileHelpButton');
const themeToggle = document.getElementById('themeToggle');
const mobileThemeToggle = document.getElementById('mobileThemeToggle');
const mobileMenuButton = document.getElementById('mobileMenuButton');
const mobileMenu = document.getElementById('mobileMenu');

// 全局变量
let storageSpaces = []; // 存储十个空间
let ladders = []; // 存储所有梯子
let currentSpaceId = null; // 当前选中的空间ID
let editingLadderId = null; // 当前编辑的梯子ID
const TOTAL_SPACES = 10; // 总空间数

// 初始化应用
function initApp() {
  loadData();
  renderStorageSpaces();
  initTheme();
  addEventListeners();
}

// 从localStorage加载数据
function loadData() {
  const savedSpaces = localStorage.getItem('storageSpaces');
  const savedLadders = localStorage.getItem('ladders');
  
  if (savedSpaces) {
    storageSpaces = JSON.parse(savedSpaces);
  } else {
    // 如果没有保存的空间数据，初始化十个空间
    initializeSpaces();
  }
  
  if (savedLadders) {
    ladders = JSON.parse(savedLadders);
  }
}

// 初始化十个空间
function initializeSpaces() {
  storageSpaces = [];
  for (let i = 1; i <= TOTAL_SPACES; i++) {
    storageSpaces.push({
      id: `space-${i}`,
      name: `空间 ${i}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  }
  saveData();
}

// 保存数据到localStorage
function saveData() {
  localStorage.setItem('storageSpaces', JSON.stringify(storageSpaces));
  localStorage.setItem('ladders', JSON.stringify(ladders));
}

// 初始化主题
function initTheme() {
  const isDarkMode = localStorage.getItem('darkMode') === 'true';
  if (isDarkMode) {
    enableDarkMode();
  }
}

// 启用深色模式
function enableDarkMode() {
  document.documentElement.classList.add('dark');
  themeToggle.innerHTML = '<i class="fa fa-sun-o text-xl"></i>';
  mobileThemeToggle.innerHTML = '<i class="fa fa-sun-o text-xl"></i>';
}

// 禁用深色模式
function disableDarkMode() {
  document.documentElement.classList.remove('dark');
  themeToggle.innerHTML = '<i class="fa fa-moon-o text-xl"></i>';
  mobileThemeToggle.innerHTML = '<i class="fa fa-moon-o text-xl"></i>';
}

// 渲染存储空间网格
function renderStorageSpaces() {
  // 清空网格
  storageSpacesGrid.innerHTML = '';
  
  // 渲染每个空间卡片
  storageSpaces.forEach(space => {
    const spaceElement = createSpaceElement(space);
    storageSpacesGrid.appendChild(spaceElement);
  });
}

// 创建空间卡片元素
function createSpaceElement(space) {
  // 计算该空间中的梯子数量
  const spaceLadders = ladders.filter(ladder => ladder.spaceId === space.id);
  const ladderCount = spaceLadders.length;
  
  const div = document.createElement('div');
  div.className = 'bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer ladder-item-animation';
  div.dataset.id = space.id;
  
  // 创建空间卡片基本结构
    div.innerHTML = `
      <div class="flex justify-between items-center mb-2">
        <h3 class="font-bold text-lg text-dark space-name">${space.name}</h3>
        <span class="bg-primary/10 text-primary text-xs font-medium px-2 py-1 rounded-full">
          ${ladderCount} 个梯子
        </span>
      </div>
      <div class="text-center mt-2 mb-2">
        <i class="fa fa-warehouse text-4xl text-primary/60"></i>
      </div>
      <div class="梯子实体容器 mt-2 mb-1 flex flex-wrap justify-start gap-1" id="ladder-entities-${space.id}"></div>
    `;
  
  // 添加点击事件
  div.addEventListener('click', (e) => {
    // 只有当点击目标不是空间名称元素时才滚动到底部
    if (!e.target.classList.contains('space-name') && !e.target.closest('.space-name')) {
      openSpaceDetails(space.id);
    }
  });
  
  // 添加双击事件用于编辑空间名称
  const spaceNameElement = div.querySelector('.space-name');
  spaceNameElement.addEventListener('dblclick', (e) => {
    e.stopPropagation(); // 阻止冒泡到父元素
    editSpaceName(space.id, spaceNameElement);
  });
  
  // 添加实体梯子显示
  const ladderEntitiesContainer = div.querySelector(`#ladder-entities-${space.id}`);
  
  // 根据用户需求，每个空间最多5把梯子，直接显示所有梯子
  const displayLadders = spaceLadders.slice(0, 5);
  
  displayLadders.forEach(ladder => {
    const ladderEntity = document.createElement('div');
    ladderEntity.className = '梯子实体 flex flex-col items-center justify-center cursor-move hover:bg-gray-50 p-0.5 rounded-lg transition-colors w-12';
    
    // 创建梯子图标
    const iconContainer = document.createElement('div');
    iconContainer.className = 'w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mb-0.5';
    iconContainer.innerHTML = `<i class="fa fa-circle text-xs text-primary"></i>`;
    
    // 创建梯子名称（使用更小的字体）
    const nameContainer = document.createElement('div');
    nameContainer.className = 'text-[10px] text-center truncate w-full';
    nameContainer.textContent = ladder.name;
    
    // 将图标和名称添加到梯子实体
    ladderEntity.appendChild(iconContainer);
    ladderEntity.appendChild(nameContainer);
    
    // 添加点击事件，点击实体梯子直接打开移动模态框
    ladderEntity.addEventListener('click', (e) => {
      e.stopPropagation(); // 阻止冒泡到父元素
      showMoveLadderModal(ladder.id);
    });
    
    ladderEntitiesContainer.appendChild(ladderEntity);
  });
  
  // 如果梯子数量超过5个，显示省略号
  if (ladderCount > 5) {
    const moreIndicator = document.createElement('div');
    moreIndicator.className = 'w-12 flex flex-col items-center justify-center bg-gray-50 p-0.5 rounded-lg';
    const iconContainer = document.createElement('div');
    iconContainer.className = 'w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center mb-0.5';
    iconContainer.innerHTML = `<i class="fa fa-plus text-xs text-gray-500"></i>`;
    const textContainer = document.createElement('div');
    textContainer.className = 'text-[10px] text-center text-gray-500';
    textContainer.textContent = `+${ladderCount - 5}`;
    moreIndicator.appendChild(iconContainer);
    moreIndicator.appendChild(textContainer);
    ladderEntitiesContainer.appendChild(moreIndicator);
  }
  
  return div;
}

// 编辑空间名称
function editSpaceName(spaceId, element) {
  const space = storageSpaces.find(s => s.id === spaceId);
  if (!space) return;
  
  const currentName = space.name;
  const input = document.createElement('input');
  input.type = 'text';
  input.value = currentName;
  input.className = 'w-full px-2 py-1 rounded border border-primary focus:outline-none focus:ring-2 focus:ring-primary/50';
  input.maxLength = 20;
  
  // 保存原始内容
  const originalContent = element.innerHTML;
  
  // 替换为输入框
  element.innerHTML = '';
  element.appendChild(input);
  
  // 自动聚焦并全选
  input.focus();
  input.select();
  
  // 处理失去焦点事件
  input.addEventListener('blur', () => {
    saveSpaceName(spaceId, element, input.value.trim(), originalContent);
  });
  
  // 处理回车键
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      saveSpaceName(spaceId, element, input.value.trim(), originalContent);
    } else if (e.key === 'Escape') {
      element.innerHTML = originalContent;
    }
  });
}

// 保存空间名称
function saveSpaceName(spaceId, element, newName, originalContent) {
  if (newName && newName !== originalContent) {
    const spaceIndex = storageSpaces.findIndex(s => s.id === spaceId);
    if (spaceIndex !== -1) {
      storageSpaces[spaceIndex] = {
        ...storageSpaces[spaceIndex],
        name: newName,
        updatedAt: new Date().toISOString()
      };
      saveData();
      
      // 如果当前正在查看此空间，更新标题
      if (currentSpaceId === spaceId) {
        currentSpaceName.textContent = newName;
      }
      
      showNotification('空间名称已更新！');
    }
  }
  
  // 恢复显示
  const space = storageSpaces.find(s => s.id === spaceId);
  element.textContent = space ? space.name : originalContent;
}

// 打开空间详情
function openSpaceDetails(spaceId) {
  const space = storageSpaces.find(s => s.id === spaceId);
  if (!space) return;
  
  currentSpaceId = spaceId;
  currentSpaceName.textContent = space.name;
  
  // 重置表单状态
  editingLadderId = null;
  addLadderForm.reset();
  document.querySelector('#addLadderForm button[type="submit"]').innerHTML = '<i class="fa fa-plus mr-2"></i> 添加梯子';
  
  // 显示空间详情区域
  spaceDetailsSection.classList.remove('hidden');
  
  // 滚动到详情区域
  spaceDetailsSection.scrollIntoView({ behavior: 'smooth' });
  
  // 渲染该空间内的梯子
  renderSpaceLadders();
}

// 关闭空间详情
function closeSpaceDetails() {
  spaceDetailsSection.classList.add('hidden');
  currentSpaceId = null;
  editingLadderId = null;
}

// 渲染空间内的梯子
function renderSpaceLadders() {
  if (!currentSpaceId) return;
  
  // 清空列表
  spaceLaddersList.innerHTML = '';
  
  // 获取该空间内的梯子
  const spaceLadders = ladders.filter(ladder => ladder.spaceId === currentSpaceId);
  
  // 显示或隐藏空状态
  if (spaceLadders.length === 0) {
    // 添加空状态提示
    spaceLaddersList.appendChild(emptySpaceState);
    emptySpaceState.classList.remove('hidden');
  } else {
    emptySpaceState.classList.add('hidden');
    
    // 渲染梯子项
    spaceLadders.forEach(ladder => {
      const ladderElement = createLadderElement(ladder);
      spaceLaddersList.appendChild(ladderElement);
    });
  }
  
  // 更新空间卡片上的梯子数量
  renderStorageSpaces();
}

// 创建梯子项元素
function createLadderElement(ladder) {
  const div = document.createElement('div');
  div.className = 'bg-white border border-gray-200 rounded-lg p-4 mb-3 ladder-item-animation hover:shadow-md';
  div.innerHTML = `
    <div class="flex justify-between items-start mb-2">
      <h3 class="font-bold text-lg text-dark">${ladder.name}</h3>
      <span class="px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(ladder.status)}">
        ${getStatusText(ladder.status)}
      </span>
    </div>
    <div class="space-y-2 mb-4">
      <div class="flex items-center text-gray-600">
        <i class="fa fa-cubes w-5 text-gray-400"></i>
        <span>${getTypeText(ladder.type)}</span>
      </div>
    </div>
    <div class="flex justify-end space-x-2">
      <button class="move-btn px-3 py-1 text-sm rounded-md border border-blue-300 text-blue-600 hover:bg-blue-50 transition-colors" data-id="${ladder.id}">
        <i class="fa fa-arrows mr-1"></i> 移动
      </button>
      <button class="edit-btn px-3 py-1 text-sm rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors" data-id="${ladder.id}">
        <i class="fa fa-pencil mr-1"></i> 编辑
      </button>
      <button class="delete-btn px-3 py-1 text-sm rounded-md border border-red-300 text-red-600 hover:bg-red-50 transition-colors" data-id="${ladder.id}">
        <i class="fa fa-trash-o mr-1"></i> 删除
      </button>
    </div>
  `;
  
  // 添加编辑和删除事件监听
  div.querySelector('.edit-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    editLadder(ladder.id);
  });
  
  div.querySelector('.delete-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    deleteLadder(ladder.id);
  });
  
  // 添加移动事件监听
  div.querySelector('.move-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    showMoveLadderModal(ladder.id);
  });
  
  return div;
}

// 移动梯子模态框元素
let moveLadderModal;
let moveLadderSelect;
let moveLadderConfirmBtn;
let moveLadderCancelBtn;
let currentMovingLadderId = null;

// 创建移动梯子模态框
function createMoveLadderModal() {
  // 检查是否已经创建了模态框
  if (moveLadderModal) {
    return;
  }
  
  // 创建模态框容器
  moveLadderModal = document.createElement('div');
  moveLadderModal.id = 'moveLadderModal';
  moveLadderModal.className = 'fixed inset-0 bg-black/50 flex items-center justify-center z-50 hidden';
  
  // 创建模态框内容
  const modalContent = document.createElement('div');
  modalContent.className = 'bg-white rounded-lg shadow-xl w-full max-w-md p-6 transform transition-all scale-95 opacity-0';
  
  modalContent.innerHTML = `
    <div class="flex justify-between items-center mb-4">
      <h3 class="text-xl font-bold text-gray-800">移动梯子</h3>
      <button id="moveLadderCloseBtn" class="text-gray-400 hover:text-gray-500 transition-colors">
        <i class="fa fa-times text-xl"></i>
      </button>
    </div>
    <div class="mb-4">
      <label for="moveLadderSelect" class="block text-sm font-medium text-gray-700 mb-1">选择目标空间</label>
      <select id="moveLadderSelect" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"></select>
    </div>
    <div class="flex justify-end space-x-2">
      <button id="moveLadderCancelBtn" class="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors">
        取消
      </button>
      <button id="moveLadderConfirmBtn" class="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90 transition-colors">
        确认移动
      </button>
    </div>
  `;
  
  moveLadderModal.appendChild(modalContent);
  document.body.appendChild(moveLadderModal);
  
  // 获取模态框元素引用
  moveLadderSelect = document.getElementById('moveLadderSelect');
  moveLadderConfirmBtn = document.getElementById('moveLadderConfirmBtn');
  moveLadderCancelBtn = document.getElementById('moveLadderCancelBtn');
  const moveLadderCloseBtn = document.getElementById('moveLadderCloseBtn');
  
  // 添加事件监听
  moveLadderConfirmBtn.addEventListener('click', confirmMoveLadder);
  moveLadderCancelBtn.addEventListener('click', hideMoveLadderModal);
  moveLadderCloseBtn.addEventListener('click', hideMoveLadderModal);
  
  // 点击模态框外部关闭
  moveLadderModal.addEventListener('click', (e) => {
    if (e.target === moveLadderModal) {
      hideMoveLadderModal();
    }
  });
}

// 显示移动梯子模态框
function showMoveLadderModal(ladderId) {
  // 创建模态框（如果不存在）
  createMoveLadderModal();
  
  // 存储当前要移动的梯子ID
  currentMovingLadderId = ladderId;
  
  // 获取当前梯子信息
  const ladder = ladders.find(l => l.id === ladderId);
  if (!ladder) return;
  
  // 清空并填充空间选择下拉框
  moveLadderSelect.innerHTML = '';
  storageSpaces.forEach(space => {
    // 排除当前梯子所在的空间
    if (space.id !== ladder.spaceId) {
      const option = document.createElement('option');
      option.value = space.id;
      option.textContent = space.name;
      moveLadderSelect.appendChild(option);
    }
  });
  
  // 显示模态框
  moveLadderModal.classList.remove('hidden');
  setTimeout(() => {
    const modalContent = moveLadderModal.querySelector('div');
    modalContent.classList.remove('scale-95', 'opacity-0');
    modalContent.classList.add('scale-100', 'opacity-100');
  }, 10);
}

// 隐藏移动梯子模态框
function hideMoveLadderModal() {
  if (!moveLadderModal) return;
  
  const modalContent = moveLadderModal.querySelector('div');
  modalContent.classList.remove('scale-100', 'opacity-100');
  modalContent.classList.add('scale-95', 'opacity-0');
  
  setTimeout(() => {
    moveLadderModal.classList.add('hidden');
    currentMovingLadderId = null;
  }, 300);
}

// 确认移动梯子
function confirmMoveLadder() {
  if (!currentMovingLadderId || !moveLadderSelect.value) return;
  
  const targetSpaceId = moveLadderSelect.value;
  const ladderIndex = ladders.findIndex(l => l.id === currentMovingLadderId);
  
  if (ladderIndex !== -1) {
    // 获取目标空间名称
    const targetSpace = storageSpaces.find(s => s.id === targetSpaceId);
    const targetSpaceName = targetSpace ? targetSpace.name : '未知空间';
    
    // 更新梯子的空间ID
    ladders[ladderIndex] = {
      ...ladders[ladderIndex],
      spaceId: targetSpaceId,
      updatedAt: new Date().toISOString()
    };
    
    // 保存并渲染
    saveData();
    renderSpaceLadders();
    renderStorageSpaces();
    
    // 显示通知
    showNotification(`梯子已移动到 ${targetSpaceName}！`);
  }
  
  // 隐藏模态框
  hideMoveLadderModal();
}

// 添加或编辑梯子
function addOrEditLadder(event) {
  event.preventDefault();
  
  if (!currentSpaceId) {
    showNotification('请先选择一个空间！');
    return;
  }
  
  const name = ladderName.value.trim();
  const type = ladderType.value;
  const status = ladderStatus.value;
  
  if (editingLadderId) {
    // 编辑现有梯子
    const index = ladders.findIndex(ladder => ladder.id === editingLadderId);
    if (index !== -1) {
      ladders[index] = {
        ...ladders[index],
        name,
        type,
        status,
        updatedAt: new Date().toISOString()
      };
      
      showNotification('梯子信息已更新！');
      editingLadderId = null;
      document.querySelector('#addLadderForm button[type="submit"]').innerHTML = '<i class="fa fa-plus mr-2"></i> 添加梯子';
    }
  } else {
    // 添加新梯子
    const newLadder = {
      id: Date.now().toString(),
      spaceId: currentSpaceId,
      name,
      type,
      status,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    ladders.push(newLadder);
    showNotification('梯子已添加到空间！');
  }
  
  // 重置表单
  addLadderForm.reset();
  
  // 保存并渲染
  saveData();
  renderSpaceLadders();
}

// 编辑梯子
function editLadder(id) {
  const ladder = ladders.find(ladder => ladder.id === id);
  if (ladder) {
    ladderName.value = ladder.name;
    ladderType.value = ladder.type;
    ladderStatus.value = ladder.status;
    
    editingLadderId = id;
    document.querySelector('#addLadderForm button[type="submit"]').innerHTML = '<i class="fa fa-save mr-2"></i> 保存修改';
    
    // 滚动到表单
    addLadderForm.scrollIntoView({ behavior: 'smooth' });
  }
}

// 删除梯子
function deleteLadder(id) {
  if (confirm('确定要删除这个梯子吗？')) {
    ladders = ladders.filter(ladder => ladder.id !== id);
    
    showNotification('梯子已删除！');
    
    // 保存并渲染
    saveData();
    renderSpaceLadders();
  }
}

// 重置所有空间
function resetAllSpaces() {
  if (confirm('确定要重置所有空间吗？这将清除所有空间名称和梯子数据，此操作不可恢复。')) {
    // 清空数据
    initializeSpaces();
    ladders = [];
    
    // 保存数据
    saveData();
    
    // 重新渲染
    renderStorageSpaces();
    closeSpaceDetails();
    
    showNotification('所有空间已重置！');
  }
}

// 获取状态对应的颜色类
function getStatusColor(status) {
  switch (status) {
    case 'available':
      return 'bg-green-100 text-green-800';
    case 'in-use':
      return 'bg-blue-100 text-blue-800';
    case 'maintenance':
      return 'bg-yellow-100 text-yellow-800';
    case 'damaged':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

// 获取状态对应的文本
function getStatusText(status) {
  switch (status) {
    case 'available':
      return '可用';
    case 'in-use':
      return '使用中';
    case 'maintenance':
      return '维护中';
    case 'damaged':
      return '已损坏';
    default:
      return '未知';
  }
}

// 获取类型对应的文本
function getTypeText(type) {
  switch (type) {
    case 'step':
      return '人字梯';
    case 'extension':
      return '伸缩梯';
    case 'platform':
      return '平台梯';
    case 'straight':
      return '直梯';
    case 'other':
      return '其他';
    default:
      return '未知';
  }
}

// 显示通知
function showNotification(message) {
  notificationText.textContent = message;
  notification.classList.remove('translate-y-20', 'opacity-0');
  notification.classList.add('translate-y-0', 'opacity-100');
  
  setTimeout(() => {
    notification.classList.remove('translate-y-0', 'opacity-100');
    notification.classList.add('translate-y-20', 'opacity-0');
  }, 3000);
}

// 显示帮助模态框
function showHelpModal() {
  helpModal.classList.remove('hidden');
  setTimeout(() => {
    modalContent.classList.remove('scale-95', 'opacity-0');
    modalContent.classList.add('scale-100', 'opacity-100');
  }, 10);
}

// 隐藏帮助模态框
function hideHelpModal() {
  modalContent.classList.remove('scale-100', 'opacity-100');
  modalContent.classList.add('scale-95', 'opacity-0');
  
  setTimeout(() => {
    helpModal.classList.add('hidden');
  }, 300);
}

// 切换移动菜单
function toggleMobileMenu() {
  mobileMenu.classList.toggle('hidden');
}

// 添加事件监听器
function addEventListeners() {
  // 表单提交事件
  addLadderForm.addEventListener('submit', addOrEditLadder);
  
  // 关闭空间详情
    closeSpaceDetailsBtn.addEventListener('click', closeSpaceDetails);
  
  // 重置所有空间
  resetAllSpacesBtn.addEventListener('click', resetAllSpaces);
  
  // 主题切换事件
  themeToggle.addEventListener('click', () => {
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    if (isDarkMode) {
      disableDarkMode();
      localStorage.setItem('darkMode', 'false');
    } else {
      enableDarkMode();
      localStorage.setItem('darkMode', 'true');
    }
  });
  
  mobileThemeToggle.addEventListener('click', () => {
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    if (isDarkMode) {
      disableDarkMode();
      localStorage.setItem('darkMode', 'false');
    } else {
      enableDarkMode();
      localStorage.setItem('darkMode', 'true');
    }
  });
  
  // 移动菜单事件
  mobileMenuButton.addEventListener('click', toggleMobileMenu);
  
  // 帮助模态框事件
  helpButton.addEventListener('click', showHelpModal);
  mobileHelpButton.addEventListener('click', showHelpModal);
  closeHelpModal.addEventListener('click', hideHelpModal);
  
  // 点击模态框外部关闭
  helpModal.addEventListener('click', (e) => {
    if (e.target === helpModal) {
      hideHelpModal();
    }
  });
}

// 添加一些示例数据（首次加载时）
function addSampleData() {
  if (ladders.length === 0) {
    const sampleLadders = [
      {
        id: Date.now().toString() + '1',
        spaceId: 'space-1',
        name: '安全梯',
        type: 'step',
        status: 'available',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: Date.now().toString() + '2',
        spaceId: 'space-1',
        name: '伸缩梯',
        type: 'extension',
        status: 'in-use',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: Date.now().toString() + '3',
        spaceId: 'space-2',
        name: '平台梯',
        type: 'platform',
        status: 'maintenance',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];
    
    ladders = sampleLadders;
    saveData();
    renderStorageSpaces();
  }
}

// 初始化应用
initApp();

// 添加示例数据（如果没有梯子数据）
addSampleData();