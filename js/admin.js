// ========================================
// 管理后台 - 主逻辑
// ========================================

class AdminApp {
  constructor() {
    this.foods = { breakfast: [], lunch: [], dinner: [] };
    this.activities = [];
    this.currentActivity = null;
    
    this.init();
  }

  async init() {
    await this.loadFoods();
    await this.loadActivities();
    showModule('food'); // 默认显示菜品管理
  }

  // 加载菜品数据
  async loadFoods() {
    try {
      const response = await fetch('data/foods.json');
      this.foods = await response.json();
      this.renderFoodList();
    } catch (error) {
      console.error('加载菜品数据失败:', error);
    }
  }

  // 保存菜品数据
  async saveFoods() {
    localStorage.setItem('customFoods', JSON.stringify(this.foods));
    this.renderFoodList();
  }

  // 渲染菜品列表
  renderFoodList() {
    const category = document.getElementById('food-category').value;
    const container = document.getElementById('food-list-admin');
    const foods = this.foods[category] || [];

    container.innerHTML = foods.map((food, index) => `
      <div class="card" style="padding: 1rem; margin-bottom: 0.5rem; display: flex; justify-content: space-between; align-items: center;">
        <span>🍽️ ${food}</span>
        <button class="btn btn-outline" style="padding: 0.25rem 0.75rem; font-size: 0.875rem;" onclick="adminApp.deleteFood('${category}', ${index})">删除</button>
      </div>
    `).join('');

    if (foods.length === 0) {
      container.innerHTML = '<p class="text-center" style="color: #999; grid-column: 1/-1;">暂无菜品</p>';
    }
  }

  // 添加菜品
  addFood() {
    const category = document.getElementById('food-category').value;
    const name = document.getElementById('food-name').value.trim();

    if (!name) {
      alert('请输入菜品名称！');
      return;
    }

    if (!this.foods[category]) {
      this.foods[category] = [];
    }

    this.foods[category].push(name);
    document.getElementById('food-name').value = '';
    this.saveFoods();
    
    // 同步到 localStorage 供前端使用
    const saved = localStorage.getItem('customFoodsData');
    const data = saved ? JSON.parse(saved) : {};
    data[category] = this.foods[category];
    localStorage.setItem('customFoodsData', JSON.stringify(data));
  }

  // 删除菜品
  deleteFood(category, index) {
    if (confirm(`确定要删除"${this.foods[category][index]}"吗？`)) {
      this.foods[category].splice(index, 1);
      this.saveFoods();
      
      const saved = localStorage.getItem('customFoodsData');
      const data = saved ? JSON.parse(saved) : {};
      data[category] = this.foods[category];
      localStorage.setItem('customFoodsData', JSON.stringify(data));
    }
  }

  // 加载活动列表
  async loadActivities() {
    const saved = localStorage.getItem('lotteryActivities');
    if (saved) {
      this.activities = JSON.parse(saved);
    }
    this.renderActivitySelects();
    this.renderActivityList();
  }

  // 渲染活动选择器
  renderActivitySelects() {
    const selects = [
      document.getElementById('activity-select-admin'),
      document.getElementById('activity-select-participant')
    ];

    selects.forEach(select => {
      if (!select) return;
      select.innerHTML = `
        <option value="">-- 选择活动 --</option>
        ${this.activities.map(a => `<option value="${a.id}">${a.name}</option>`).join('')}
      `;

      select.addEventListener('change', () => {
        if (select.value) {
          this.currentActivity = this.activities.find(a => a.id === select.value);
          if (select.id === 'activity-select-admin') {
            this.renderPrizeList();
          } else {
            this.renderParticipantList();
          }
        }
      });
    });
  }

  // 渲染活动列表
  renderActivityList() {
    const container = document.getElementById('activity-list-admin');
    if (!container) return;

    if (this.activities.length === 0) {
      container.innerHTML = '<p class="text-center" style="color: #999; grid-column: 1/-1;">暂无活动</p>';
      return;
    }

    container.innerHTML = this.activities.map(activity => {
      const participantCount = activity.participants?.length || 0;
      const winnerCount = activity.winners?.length || 0;
      
      return `
        <div class="card" style="padding: 1.5rem;">
          <h3 style="margin-bottom: 0.5rem;">${activity.name}</h3>
          <p style="color: #666; font-size: 0.875rem;">创建时间：${new Date(activity.createdAt).toLocaleString('zh-CN')}</p>
          <p style="margin-top: 0.5rem;">👥 ${participantCount}人参与 | 🏆 ${winnerCount}人已中奖</p>
          <div class="flex mt-2">
            <button class="btn btn-outline" style="font-size: 0.875rem; padding: 0.25rem 0.75rem;" onclick="adminApp.editActivity('${activity.id}')">编辑</button>
            <button class="btn btn-outline" style="font-size: 0.875rem; padding: 0.25rem 0.75rem; border-color: #ff4444; color: #ff4444;" onclick="adminApp.deleteActivity('${activity.id}')">删除</button>
          </div>
        </div>
      `;
    }).join('');
  }

  // 创建活动
  createActivity() {
    const name = document.getElementById('activity-name').value.trim();
    if (!name) {
      alert('请输入活动名称！');
      return;
    }

    const activity = {
      id: 'activity_' + Date.now(),
      name: name,
      createdAt: new Date().toISOString(),
      prizes: [],
      participants: [],
      winners: []
    };

    this.activities.push(activity);
    localStorage.setItem('lotteryActivities', JSON.stringify(this.activities));
    document.getElementById('activity-name').value = '';
    
    this.renderActivitySelects();
    this.renderActivityList();
    
    alert(`活动"${name}"创建成功！`);
  }

  // 编辑活动
  editActivity(activityId) {
    const activity = this.activities.find(a => a.id === activityId);
    if (!activity) return;

    const newName = prompt('修改活动名称:', activity.name);
    if (newName && newName !== activity.name) {
      activity.name = newName;
      localStorage.setItem('lotteryActivities', JSON.stringify(this.activities));
      this.renderActivityList();
      this.renderActivitySelects();
    }
  }

  // 删除活动
  deleteActivity(activityId) {
    if (confirm('确定要删除此活动吗？所有相关数据将被删除！')) {
      this.activities = this.activities.filter(a => a.id !== activityId);
      localStorage.setItem('lotteryActivities', JSON.stringify(this.activities));
      this.renderActivityList();
      this.renderActivitySelects();
    }
  }

  // 渲染奖项列表
  renderPrizeList() {
    const container = document.getElementById('prize-list-admin');
    if (!container || !this.currentActivity) return;

    const prizes = this.currentActivity.prizes || [];

    if (prizes.length === 0) {
      container.innerHTML = '<p class="text-center" style="color: #999; grid-column: 1/-1;">暂无奖项</p>';
      return;
    }

    container.innerHTML = prizes.map((prize, index) => `
      <div class="card" style="padding: 1.5rem;">
        <h3 style="margin-bottom: 0.5rem;">${prize.name}</h3>
        <p style="color: #666;">🎁 ${prize.prize}</p>
        <p style="margin-top: 0.5rem;">👥 ${prize.count}人</p>
        <div class="flex mt-2">
          <button class="btn btn-outline" style="font-size: 0.875rem; padding: 0.25rem 0.75rem;" onclick="adminApp.editPrize(${index})">编辑</button>
          <button class="btn btn-outline" style="font-size: 0.875rem; padding: 0.25rem 0.75rem; border-color: #ff4444; color: #ff4444;" onclick="adminApp.deletePrize(${index})">删除</button>
        </div>
      </div>
    `).join('');
  }

  // 添加奖项
  addPrize() {
    if (!this.currentActivity) {
      alert('请先选择活动！');
      return;
    }

    const name = document.getElementById('prize-name').value.trim();
    const item = document.getElementById('prize-item').value.trim();
    const count = parseInt(document.getElementById('prize-count').value);

    if (!name || !item || !count) {
      alert('请填写完整信息！');
      return;
    }

    const prize = {
      id: 'prize_' + Date.now(),
      name: name,
      prize: item,
      count: count,
      probability: 10
    };

    if (!this.currentActivity.prizes) {
      this.currentActivity.prizes = [];
    }
    this.currentActivity.prizes.push(prize);
    
    this.saveCurrentActivity();
    
    document.getElementById('prize-name').value = '';
    document.getElementById('prize-item').value = '';
    document.getElementById('prize-count').value = '';
    
    this.renderPrizeList();
    alert('奖项添加成功！');
  }

  // 编辑奖项
  editPrize(index) {
    const prize = this.currentActivity.prizes[index];
    const name = prompt('修改奖项名称:', prize.name);
    const item = prompt('修改奖品内容:', prize.prize);
    const count = prompt('修改中奖人数:', prize.count);

    if (name) prize.name = name;
    if (item) prize.prize = item;
    if (count) prize.count = parseInt(count);

    this.saveCurrentActivity();
    this.renderPrizeList();
  }

  // 删除奖项
  deletePrize(index) {
    if (confirm('确定要删除此奖项吗？')) {
      this.currentActivity.prizes.splice(index, 1);
      this.saveCurrentActivity();
      this.renderPrizeList();
    }
  }

  // 保存当前活动
  saveCurrentActivity() {
    const index = this.activities.findIndex(a => a.id === this.currentActivity.id);
    if (index !== -1) {
      this.activities[index] = this.currentActivity;
      localStorage.setItem('lotteryActivities', JSON.stringify(this.activities));
    }
  }

  // 渲染参与人列表
  renderParticipantList() {
    const tbody = document.getElementById('participant-list-admin');
    const countEl = document.getElementById('participant-count-admin');
    
    if (!tbody || !this.currentActivity) return;

    const participants = this.currentActivity.participants || [];
    countEl.textContent = participants.length;

    if (participants.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" class="text-center" style="padding: 2rem; color: #999;">暂无参与人</td></tr>';
      return;
    }

    // 只显示前 100 条
    const displayList = participants.slice(0, 100);
    tbody.innerHTML = displayList.map((p, index) => `
      <tr style="border-bottom: 1px solid #e0e0e0;">
        <td style="padding: 0.75rem;">${p.employeeId || p.id}</td>
        <td style="padding: 0.75rem;">${p.name}</td>
        <td style="padding: 0.75rem;">${p.department}</td>
        <td style="padding: 0.75rem;">
          <button class="btn btn-outline" style="font-size: 0.875rem; padding: 0.25rem 0.75rem;" onclick="adminApp.deleteParticipant(${index})">删除</button>
        </td>
      </tr>
    `).join('');

    if (participants.length > 100) {
      tbody.innerHTML += `<tr><td colspan="4" class="text-center" style="padding: 1rem; color: #999;">仅显示前 100 条，共${participants.length}条</td></tr>`;
    }
  }

  // 显示导入模态框
  showImportParticipantModal() {
    if (!this.currentActivity) {
      alert('请先选择活动！');
      return;
    }
    document.getElementById('import-modal').classList.add('active');
  }

  // 导入参与人
  importParticipants() {
    const text = document.getElementById('import-text').value;
    if (!text.trim()) {
      alert('请输入参与人数据！');
      return;
    }

    const lines = text.split('\n');
    let count = 0;

    if (!this.currentActivity.participants) {
      this.currentActivity.participants = [];
    }

    lines.forEach(line => {
      const parts = line.split(/[,\t]/).map(p => p.trim());
      if (parts.length >= 2) {
        this.currentActivity.participants.push({
          id: parts[0] || 'EMP' + Date.now(),
          name: parts[1],
          department: parts[2] || '未知部门',
          employeeId: parts[0] || 'EMP' + Date.now()
        });
        count++;
      }
    });

    this.saveCurrentActivity();
    this.renderParticipantList();
    closeImportModal();
    
    alert(`成功导入${count}名参与人！`);
  }

  // 生成模拟参与人
  generateMockParticipants() {
    if (!this.currentActivity) {
      alert('请先选择活动！');
      return;
    }

    const count = parseInt(prompt('请输入要生成的模拟人数（1-1000）:', '100'));
    if (!count || count < 1 || count > 1000) {
      alert('请输入有效的人数（1-1000）');
      return;
    }

    const departments = ['技术部', '产品部', '设计部', '运营部', '市场部', '销售部', '人力部', '财务部'];
    const surnames = ['赵', '钱', '孙', '李', '周', '吴', '郑', '王', '冯', '陈', '褚', '卫', '蒋', '沈', '韩', '杨'];
    const names = ['伟', '芳', '娜', '敏', '静', '丽', '强', '磊', '军', '洋', '勇', '艳', '杰', '涛', '明', '超'];

    if (!this.currentActivity.participants) {
      this.currentActivity.participants = [];
    }

    for (let i = 0; i < count; i++) {
      const surname = surnames[Math.floor(Math.random() * surnames.length)];
      const name = names[Math.floor(Math.random() * names.length)];
      const department = departments[Math.floor(Math.random() * departments.length)];
      const id = 'EMP' + String(this.currentActivity.participants.length + 1).padStart(4, '0');

      this.currentActivity.participants.push({
        id: id,
        name: surname + name,
        department: department,
        employeeId: id
      });
    }

    this.saveCurrentActivity();
    this.renderParticipantList();
    
    alert(`已生成${count}名模拟参与人！`);
  }

  // 删除参与人
  deleteParticipant(index) {
    if (confirm('确定要删除此参与人吗？')) {
      this.currentActivity.participants.splice(index, 1);
      this.saveCurrentActivity();
      this.renderParticipantList();
    }
  }

  // 清空参与人
  clearParticipants() {
    if (!this.currentActivity) {
      alert('请先选择活动！');
      return;
    }

    if (confirm('确定要清空所有参与人吗？此操作不可恢复！')) {
      this.currentActivity.participants = [];
      this.saveCurrentActivity();
      this.renderParticipantList();
      alert('参与人名单已清空！');
    }
  }

  // 导出参与人
  exportParticipants() {
    if (!this.currentActivity || !this.currentActivity.participants) {
      alert('没有可导出的数据！');
      return;
    }

    const content = this.currentActivity.participants.map(p => 
      `${p.id}\t${p.name}\t${p.department}`
    ).join('\n');

    this.downloadFile(`${this.currentActivity.name}_参与人名单.txt`, content);
  }

  // 导出全部数据
  exportAllData() {
    const data = {
      activities: this.activities,
      exportedAt: new Date().toISOString()
    };
    
    this.downloadFile('抽奖系统备份_' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify(data, null, 2));
  }

  // 导入全部数据
  importAllData() {
    const fileInput = document.getElementById('import-file');
    const file = fileInput.files[0];
    
    if (!file) {
      alert('请选择要导入的文件！');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (data.activities) {
          this.activities = data.activities;
          localStorage.setItem('lotteryActivities', JSON.stringify(this.activities));
          this.renderActivitySelects();
          this.renderActivityList();
          alert('数据导入成功！');
        } else {
          alert('文件格式不正确！');
        }
      } catch (error) {
        alert('文件解析失败：' + error.message);
      }
    };
    reader.readAsText(file);
  }

  // 清空所有数据
  clearAllData() {
    if (confirm('⚠️ 警告：此操作将删除所有数据且不可恢复！确定继续吗？')) {
      const confirm2 = prompt('输入"CONFIRM"确认删除：');
      if (confirm2 === 'CONFIRM') {
        localStorage.removeItem('lotteryActivities');
        localStorage.removeItem('customFoodsData');
        localStorage.removeItem('foodLotteryHistory');
        this.activities = [];
        this.renderActivitySelects();
        this.renderActivityList();
        alert('所有数据已清空！请刷新页面。');
      }
    }
  }

  // 下载文件辅助函数
  downloadFile(filename, content) {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
}

// 全局函数
function showModule(moduleName) {
  document.querySelectorAll('.module').forEach(el => el.classList.add('hidden'));
  document.getElementById(moduleName + '-module').classList.remove('hidden');
}

function closeImportModal() {
  document.getElementById('import-modal').classList.remove('active');
  document.getElementById('import-text').value = '';
}

// 初始化
const adminApp = new AdminApp();
