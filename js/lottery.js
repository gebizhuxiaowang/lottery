// ========================================
// 年会抽奖 - 主逻辑
// ========================================

class LotteryApp {
  constructor() {
    this.activities = [];
    this.currentActivity = null;
    this.participants = [];
    this.prizes = [];
    this.winners = [];
    this.isDrawing = false;
    
    this.init();
  }

  async init() {
    await this.loadActivities();
    this.bindEvents();
  }

  // 加载活动列表
  async loadActivities() {
    const saved = localStorage.getItem('lotteryActivities');
    if (saved) {
      this.activities = JSON.parse(saved);
    }
    this.renderActivitySelect();
    
    // 如果有活动，加载第一个
    if (this.activities.length > 0) {
      this.loadActivity(this.activities[0].id);
    }
  }

  // 渲染活动选择器
  renderActivitySelect() {
    const select = document.getElementById('activity-select');
    select.innerHTML = `
      <option value="">-- 选择或创建新活动 --</option>
      ${this.activities.map(activity => `
        <option value="${activity.id}">${activity.name}</option>
      `).join('')}
    `;

    select.addEventListener('change', (e) => {
      if (e.target.value) {
        this.loadActivity(e.target.value);
      }
    });
  }

  // 创建新活动
  createNewActivity() {
    const name = prompt('请输入活动名称（如：2026 年年会）:');
    if (!name) return;

    const activity = {
      id: 'activity_' + Date.now(),
      name: name,
      createdAt: new Date().toISOString(),
      prizes: [
        { id: 'p1', name: '特等奖', prize: 'iPhone 18 Pro', count: 1, probability: 1 },
        { id: 'p2', name: '一等奖', prize: 'iPad Air', count: 3, probability: 5 },
        { id: 'p3', name: '二等奖', prize: 'AirPods Pro', count: 5, probability: 10 },
        { id: 'p4', name: '三等奖', prize: '小米手环', count: 10, probability: 20 },
        { id: 'p5', name: '优等奖', prize: '定制保温杯', count: 20, probability: 30 }
      ],
      participants: [],
      winners: []
    };

    this.activities.push(activity);
    this.saveActivities();
    this.renderActivitySelect();
    this.loadActivity(activity.id);
    
    alert(`活动"${name}"创建成功！请去管理后台配置奖项和参与人。`);
  }

  // 保存当前活动
  saveCurrentActivity() {
    if (!this.currentActivity) {
      alert('请先选择或创建一个活动！');
      return;
    }

    const index = this.activities.findIndex(a => a.id === this.currentActivity.id);
    if (index !== -1) {
      this.activities[index] = this.currentActivity;
      this.saveActivities();
      alert('活动配置已保存！');
    }
  }

  // 保存所有活动
  saveActivities() {
    localStorage.setItem('lotteryActivities', JSON.stringify(this.activities));
  }

  // 加载活动
  loadActivity(activityId) {
    const activity = this.activities.find(a => a.id === activityId);
    if (!activity) return;

    this.currentActivity = activity;
    this.prizes = activity.prizes || [];
    this.participants = activity.participants || [];
    this.winners = activity.winners || [];

    this.renderPrizes();
    this.renderPrizeSelect();
    this.updateParticipantCount();
    this.renderWinners();
  }

  // 渲染奖项展示
  renderPrizes() {
    const container = document.getElementById('prize-display');
    
    if (this.prizes.length === 0) {
      container.innerHTML = '<p class="text-center" style="grid-column: 1/-1; color: #999;">暂无奖项，请去管理后台添加</p>';
      return;
    }

    container.innerHTML = this.prizes.map((prize, index) => {
      const remaining = prize.count - this.winners.filter(w => w.prizeId === prize.id).length;
      const isSpecial = prize.name.includes('特等');
      const isFirst = prize.name.includes('一等') && !isSpecial;
      
      return `
        <div class="prize-card ${isSpecial ? 'special' : ''} ${isFirst ? 'first' : ''}">
          <div class="prize-remaining">剩余：${remaining}/${prize.count}</div>
          <div class="prize-name">${prize.name}</div>
          <div class="prize-count">🎁 ${prize.prize}</div>
          <div class="prize-count" style="margin-top: 0.5rem;">👥 ${prize.count}人</div>
        </div>
      `;
    }).join('');
  }

  // 渲染奖项选择器
  renderPrizeSelect() {
    const select = document.getElementById('current-prize');
    select.innerHTML = this.prizes.map(prize => {
      const remaining = prize.count - this.winners.filter(w => w.prizeId === prize.id).length;
      return `<option value="${prize.id}" ${remaining <= 0 ? 'disabled' : ''}>${prize.name} (剩余：${remaining})</option>`;
    }).join('');
  }

  // 更新参与人数
  updateParticipantCount() {
    document.getElementById('participant-count').textContent = this.participants.length;
  }

  // 显示参与人头像墙
  showParticipants() {
    const wall = document.getElementById('avatar-wall');
    
    if (this.participants.length === 0) {
      wall.innerHTML = '<p class="text-center" style="grid-column: 1/-1; color: #999; padding: 2rem;">暂无参与人</p>';
      wall.classList.remove('hidden');
      return;
    }

    // 只显示前 50 个，避免卡顿
    const displayCount = Math.min(this.participants.length, 50);
    const participants = this.participants.slice(0, displayCount);

    wall.innerHTML = participants.map(p => `
      <div class="avatar-item">
        <div class="avatar-icon">${this.getAvatarEmoji(p.name)}</div>
        <div>${p.name}</div>
      </div>
    `).join('');

    wall.classList.toggle('hidden', false);
    
    if (this.participants.length > 50) {
      wall.innerHTML += `<p class="text-center" style="grid-column: 1/-1; color: #999; margin-top: 1rem;">仅显示前 50 人，共${this.participants.length}人</p>`;
    }
  }

  // 生成模拟数据
  generateMockData() {
    const count = parseInt(prompt('请输入要生成的模拟人数（1-1000）:', '100'));
    if (!count || count < 1 || count > 1000) {
      alert('请输入有效的人数（1-1000）');
      return;
    }

    const departments = ['技术部', '产品部', '设计部', '运营部', '市场部', '销售部', '人力部', '财务部'];
    const surnames = ['赵', '钱', '孙', '李', '周', '吴', '郑', '王', '冯', '陈', '褚', '卫', '蒋', '沈', '韩', '杨'];
    const names = ['伟', '芳', '娜', '敏', '静', '丽', '强', '磊', '军', '洋', '勇', '艳', '杰', '涛', '明', '超'];

    for (let i = 0; i < count; i++) {
      const surname = surnames[Math.floor(Math.random() * surnames.length)];
      const name = names[Math.floor(Math.random() * names.length)];
      const department = departments[Math.floor(Math.random() * departments.length)];
      const id = 'EMP' + String(this.participants.length + 1).padStart(4, '0');

      this.participants.push({
        id: id,
        name: surname + name,
        department: department,
        employeeId: id
      });
    }

    this.currentActivity.participants = this.participants;
    this.saveActivities();
    this.updateParticipantCount();
    
    alert(`已生成${count}名模拟参与人！`);
  }

  // 绑定事件
  bindEvents() {
    document.getElementById('start-draw-btn').addEventListener('click', () => this.startDraw());
    document.getElementById('stop-draw-btn').addEventListener('click', () => this.stopDraw());
  }

  // 开始抽奖
  startDraw() {
    const prizeId = document.getElementById('current-prize').value;
    const drawCount = parseInt(document.getElementById('draw-count').value);
    const animationType = document.getElementById('animation-type').value;

    if (!prizeId) {
      alert('请选择要抽取的奖项！');
      return;
    }

    const prize = this.prizes.find(p => p.id === prizeId);
    const remaining = prize.count - this.winners.filter(w => w.prizeId === prizeId).length;

    if (remaining <= 0) {
      alert('该奖项已抽完！');
      return;
    }

    if (drawCount > remaining) {
      alert(`该奖项只剩${remaining}个名额！`);
      return;
    }

    if (this.participants.length === 0) {
      alert('参与人池为空！');
      return;
    }

    this.isDrawing = true;
    document.getElementById('start-draw-btn').classList.add('hidden');
    document.getElementById('stop-draw-btn').classList.remove('hidden');

    // 显示动画模态框
    document.getElementById('draw-modal').classList.add('active');
    
    this.runAnimation(animationType, drawCount, prize);
  }

  // 停止抽奖
  stopDraw() {
    this.isDrawing = false;
    document.getElementById('start-draw-btn').classList.remove('hidden');
    document.getElementById('stop-draw-btn').classList.add('hidden');
  }

  // 运行动画
  runAnimation(type, drawCount, prize) {
    const container = document.getElementById('draw-animation-container');
    
    switch (type) {
      case 'wheel':
        this.runWheelAnimation(container, drawCount, prize);
        break;
      case 'slot':
        this.runSlotAnimation(container, drawCount, prize);
        break;
      case 'card':
        this.runCardAnimation(container, drawCount, prize);
        break;
      case 'egg':
        this.runEggAnimation(container, drawCount, prize);
        break;
      case 'box':
        this.runBoxAnimation(container, drawCount, prize);
        break;
    }
  }

  // 大转盘动画
  runWheelAnimation(container, drawCount, prize) {
    container.innerHTML = `
      <div class="text-center">
        <h3 class="mb-3">🎡 正在抽取 ${prize.name}...</h3>
        <div class="wheel-container" style="width: 300px; height: 300px; margin: 2rem auto;">
          <div class="wheel-pointer"></div>
          <div class="wheel" id="draw-wheel" style="background: conic-gradient(#ff6b6b 0deg 45deg, #4ecdc4 45deg 90deg, #ffe66d 90deg 135deg, #95e1d3 135deg 180deg, #f38181 180deg 225deg, #aa96da 225deg 270deg, #fcbad3 270deg 315deg, #a8edea 315deg 360deg);"></div>
          <div class="wheel-center">🎁</div>
        </div>
        <div class="mt-3">
          <button class="btn btn-secondary" onclick="lotteryApp.stopDraw()">⏹️ 停止</button>
        </div>
      </div>
    `;

    const wheel = document.getElementById('draw-wheel');
    let speed = 50;
    let rounds = 0;
    const maxRounds = 5;

    const spin = () => {
      if (!this.isDrawing) {
        // 停止时确定中奖者
        this.determineWinners(drawCount, prize);
        return;
      }

      const currentRotation = parseFloat(wheel.dataset.rotation || '0');
      const newRotation = currentRotation + 10;
      wheel.style.transform = `rotate(${newRotation}deg)`;
      wheel.dataset.rotation = newRotation;

      if (newRotation >= 360) {
        wheel.dataset.rotation = 0;
        rounds++;
        if (rounds >= maxRounds) {
          speed += 20;
          if (speed > 200) {
            this.determineWinners(drawCount, prize);
            return;
          }
        }
      }

      setTimeout(spin, speed);
    };

    spin();
  }

  // 老虎机动画
  runSlotAnimation(container, drawCount, prize) {
    const avatars = this.participants.slice(0, 9).map(p => ({
      name: p.name,
      emoji: this.getAvatarEmoji(p.name)
    }));

    container.innerHTML = `
      <div class="text-center">
        <h3 class="mb-3">🎰 正在抽取 ${prize.name}...</h3>
        <div class="grand-slot">
          <div class="slot-machine">
            <div class="slot-reel" data-reel="0"><span>🎲</span></div>
            <div class="slot-reel" data-reel="1"><span>🎲</span></div>
            <div class="slot-reel" data-reel="2"><span>🎲</span></div>
          </div>
        </div>
        <div class="mt-3">
          <button class="btn btn-secondary" onclick="lotteryApp.stopDraw()">⏹️ 停止</button>
        </div>
      </div>
    `;

    const reels = document.querySelectorAll('.slot-reel');
    const intervals = [];

    reels.forEach((reel, index) => {
      const interval = setInterval(() => {
        const random = avatars[Math.floor(Math.random() * avatars.length)];
        reel.querySelector('span').textContent = random.emoji;
      }, 100);
      intervals.push(interval);
    });

    // 存储停止函数供外部调用
    this.stopSlotAnimation = () => {
      intervals.forEach((interval, index) => {
        setTimeout(() => {
          clearInterval(interval);
          if (index === intervals.length - 1) {
            this.determineWinners(drawCount, prize);
          }
        }, index * 500);
      });
    };
  }

  // 翻卡片动画
  runCardAnimation(container, drawCount, prize) {
    const cardCount = Math.min(this.participants.length, 12);
    const shuffled = [...this.participants].sort(() => Math.random() - 0.5).slice(0, cardCount);

    container.innerHTML = `
      <div class="text-center">
        <h3 class="mb-3">🃏 点击卡片揭晓 ${prize.name} 得主...</h3>
        <div class="grand-cards">
          ${shuffled.map((p, i) => `
            <div class="flip-card" data-index="${i}" onclick="lotteryApp.flipDrawCard(this, '${p.id}')">
              <div class="flip-card-front">?</div>
              <div class="flip-card-back">${this.getAvatarEmoji(p.name)}<br>${p.name}</div>
            </div>
          `).join('')}
        </div>
        <p class="mt-3" style="color: #999;">请点击${drawCount}张卡片选出中奖者</p>
      </div>
    `;

    this.cardDrawCount = 0;
    this.cardDrawTarget = drawCount;
    this.cardDrawPrize = prize;
    this.cardDrawWinners = [];
  }

  flipDrawCard(card, participantId) {
    if (card.classList.contains('flipped') || this.cardDrawCount >= this.cardDrawTarget) return;

    card.classList.add('flipped');
    const participant = this.participants.find(p => p.id === participantId);
    this.cardDrawWinners.push(participant);
    this.cardDrawCount++;

    if (this.cardDrawCount >= this.cardDrawTarget) {
      setTimeout(() => {
        this.showResults(this.cardDrawWinners, this.cardDrawPrize);
      }, 1000);
    }
  }

  // 砸金蛋动画
  runEggAnimation(container, drawCount, prize) {
    const eggCount = Math.min(this.participants.length, 9);
    const shuffled = [...this.participants].sort(() => Math.random() - 0.5).slice(0, eggCount);

    container.innerHTML = `
      <div class="text-center">
        <h3 class="mb-3">🥚 点击金蛋揭晓 ${prize.name} 得主...</h3>
        <div class="eggs-container">
          ${shuffled.map((p, i) => `
            <div class="golden-egg" data-index="${i}" onclick="lotteryApp.crackEgg(this, '${p.id}')">🥚</div>
          `).join('')}
        </div>
        <p class="mt-3" style="color: #999;">请点击${drawCount}个金蛋选出中奖者</p>
      </div>
    `;

    this.eggDrawCount = 0;
    this.eggDrawTarget = drawCount;
    this.eggDrawPrize = prize;
    this.eggDrawWinners = [];
  }

  crackEgg(egg, participantId) {
    if (egg.classList.contains('cracked') || this.eggDrawCount >= this.eggDrawTarget) return;

    egg.classList.add('cracked');
    const participant = this.participants.find(p => p.id === participantId);
    this.eggDrawWinners.push(participant);
    this.eggDrawCount++;

    setTimeout(() => egg.remove(), 500);

    if (this.eggDrawCount >= this.eggDrawTarget) {
      setTimeout(() => {
        this.showResults(this.eggDrawWinners, this.eggDrawPrize);
      }, 1000);
    }
  }

  // 盲盒动画
  runBoxAnimation(container, drawCount, prize) {
    const boxCount = Math.min(this.participants.length, 12);
    const shuffled = [...this.participants].sort(() => Math.random() - 0.5).slice(0, boxCount);

    container.innerHTML = `
      <div class="text-center">
        <h3 class="mb-3">📦 点击盲盒揭晓 ${prize.name} 得主...</h3>
        <div class="boxes-container">
          ${shuffled.map((p, i) => `
            <div class="mystery-box" data-index="${i}" onclick="lotteryApp.openBox(this, '${p.id}')">🎁</div>
          `).join('')}
        </div>
        <p class="mt-3" style="color: #999;">请点击${drawCount}个盲盒选出中奖者</p>
      </div>
    `;

    this.boxDrawCount = 0;
    this.boxDrawTarget = drawCount;
    this.boxDrawPrize = prize;
    this.boxDrawWinners = [];
  }

  openBox(box, participantId) {
    if (box.classList.contains('opened') || this.boxDrawCount >= this.boxDrawTarget) return;

    box.classList.add('opened');
    const participant = this.participants.find(p => p.id === participantId);
    this.boxDrawWinners.push(participant);
    this.boxDrawCount++;

    setTimeout(() => box.remove(), 600);

    if (this.boxDrawCount >= this.boxDrawTarget) {
      setTimeout(() => {
        this.showResults(this.boxDrawWinners, this.boxDrawPrize);
      }, 1000);
    }
  }

  // 确定中奖者（自动模式）
  determineWinners(drawCount, prize) {
    // 关闭动画模态框
    document.getElementById('draw-modal').classList.remove('active');

    // 从未中奖的人中随机抽取
    const winnerIds = this.winners.map(w => w.participantId);
    const eligible = this.participants.filter(p => !winnerIds.includes(p.id));
    
    const selected = [];
    const pool = [...eligible];
    
    for (let i = 0; i < drawCount && pool.length > 0; i++) {
      const index = Math.floor(Math.random() * pool.length);
      selected.push(pool.splice(index, 1)[0]);
    }

    this.showResults(selected, prize);
  }

  // 显示结果
  showResults(winners, prize) {
    // 关闭动画模态框
    document.getElementById('draw-modal').classList.remove('active');

    // 保存到中奖记录
    winners.forEach(winner => {
      this.winners.push({
        participantId: winner.id,
        prizeId: prize.id,
        drawnAt: new Date().toISOString()
      });
    });

    // 更新活动数据
    this.currentActivity.winners = this.winners;
    this.saveActivities();

    // 显示结果模态框
    document.getElementById('result-prize').textContent = `${prize.name}: ${prize.prize}`;
    
    const showcase = document.getElementById('result-winners');
    showcase.innerHTML = winners.map(w => `
      <div class="winner-card">
        <div class="winner-avatar">${this.getAvatarEmoji(w.name)}</div>
        <div class="winner-name">${w.name}</div>
        <div class="winner-info">${w.department}</div>
        <div class="winner-info">${w.employeeId}</div>
      </div>
    `).join('');

    document.getElementById('result-modal').classList.add('active');
    document.getElementById('winners-section').classList.remove('hidden');

    // 重置按钮状态
    this.isDrawing = false;
    document.getElementById('start-draw-btn').classList.remove('hidden');
    document.getElementById('stop-draw-btn').classList.add('hidden');

    // 刷新奖项显示
    this.renderPrizes();
    this.renderPrizeSelect();
  }

  // 渲染中奖者展示
  renderWinners() {
    // 简化版，实际可以更详细
  }

  // 获取头像表情
  getAvatarEmoji(name) {
    const emojis = ['😀', '😁', '😂', '🤣', '😃', '😄', '😅', '😆', '😉', '😊', '😋', '😎', '😍', '😘', '🤗', '🤩'];
    const index = name.charCodeAt(0) % emojis.length;
    return emojis[index];
  }
}

// 全局函数
function closeLotteryResultModal() {
  document.getElementById('result-modal').classList.remove('active');
  location.reload(); // 刷新页面更新状态
}

// 初始化
const lotteryApp = new LotteryApp();
