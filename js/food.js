// ========================================
// 今天吃什么 - 主逻辑
// ========================================

class FoodLottery {
  constructor() {
    this.foods = { breakfast: [], lunch: [], dinner: [] };
    this.currentFoods = [];
    this.category = 'all';
    this.animationType = 'wheel';
    this.isSpinning = false;
    this.history = [];
    
    this.init();
  }

  async init() {
    await this.loadFoods();
    this.loadHistory();
    this.bindEvents();
    this.updateFoodList();
    this.renderWheel();
  }

  // 加载菜品数据
  async loadFoods() {
    try {
      const response = await fetch('data/foods.json');
      this.foods = await response.json();
      this.filterByCategory('all');
    } catch (error) {
      console.error('加载菜品数据失败:', error);
      // 使用默认数据
      this.foods = {
        breakfast: ['包子', '豆浆', '面条', '粥'],
        lunch: ['红烧肉', '宫保鸡丁', '鱼香肉丝', '麻婆豆腐'],
        dinner: ['清蒸鱼', '蔬菜沙拉', '番茄蛋汤', '炒青菜']
      };
      this.filterByCategory('all');
    }
  }

  // 按分类筛选
  filterByCategory(category) {
    this.category = category;
    if (category === 'all') {
      this.currentFoods = [
        ...this.foods.breakfast,
        ...this.foods.lunch,
        ...this.foods.dinner
      ];
    } else {
      this.currentFoods = this.foods[category] || [];
    }
    this.updateFoodList();
    this.renderAnimation();
  }

  // 更新菜品列表显示
  updateFoodList() {
    const foodList = document.getElementById('food-list');
    const foodCount = document.getElementById('food-count');
    
    foodCount.textContent = this.currentFoods.length;
    
    if (this.currentFoods.length === 0) {
      foodList.innerHTML = '<p class="text-center" style="color: #999; grid-column: 1/-1;">暂无菜品，请去管理后台添加</p>';
      return;
    }

    foodList.innerHTML = this.currentFoods.map(food => `
      <div class="card text-center" style="padding: 1rem; margin-bottom: 0;">
        <span style="font-size: 1.5rem;">🍽️</span>
        <p style="margin-top: 0.5rem; font-weight: bold;">${food}</p>
      </div>
    `).join('');
  }

  // 绑定事件
  bindEvents() {
    // 分类切换
    document.querySelectorAll('.category-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        this.filterByCategory(e.target.dataset.category);
      });
    });

    // 动画选择
    document.querySelectorAll('[data-animation]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.animationType = e.target.dataset.animation;
        this.renderAnimation();
      });
    });

    // 开始/停止按钮
    document.getElementById('start-btn').addEventListener('click', () => this.start());
    document.getElementById('stop-btn').addEventListener('click', () => this.stop());

    // 清空历史
    document.getElementById('clear-history').addEventListener('click', () => {
      if (confirm('确定要清空历史记录吗？')) {
        this.history = [];
        this.saveHistory();
        this.renderHistory();
      }
    });

    // 空格键控制
    document.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && !this.isSpinning) {
        e.preventDefault();
        this.start();
      }
    });
  }

  // 渲染动画容器
  renderAnimation() {
    // 隐藏所有容器
    document.getElementById('wheel-container').classList.add('hidden');
    document.getElementById('grid-container').classList.add('hidden');
    document.getElementById('slot-container').classList.add('hidden');
    document.getElementById('card-container').classList.add('hidden');

    // 显示选中的容器
    switch (this.animationType) {
      case 'wheel':
        document.getElementById('wheel-container').classList.remove('hidden');
        this.renderWheel();
        break;
      case 'grid':
        document.getElementById('grid-container').classList.remove('hidden');
        this.renderGrid();
        break;
      case 'slot':
        document.getElementById('slot-container').classList.remove('hidden');
        break;
      case 'card':
        document.getElementById('card-container').classList.remove('hidden');
        this.renderCards();
        break;
    }
  }

  // 渲染大转盘
  renderWheel() {
    const wheel = document.getElementById('wheel');
    const count = Math.min(this.currentFoods.length, 16);
    const foods = this.currentFoods.slice(0, count);
    const segmentAngle = 360 / count;
    
    const colors = [
      '#ff6b6b', '#4ecdc4', '#ffe66d', '#95e1d3', 
      '#f38181', '#aa96da', '#fcbad3', '#a8edea',
      '#fed6e3', '#d4fc79', '#96e6a1', '#fddb92',
      '#d1fdff', '#fcd34d', '#f87171', '#60a5fa'
    ];

    let segments = '';
    foods.forEach((food, index) => {
      const rotation = index * segmentAngle;
      const color = colors[index % colors.length];
      segments += `
        <div class="wheel-segment" style="transform: rotate(${rotation}deg); background: ${color};">
          <span class="wheel-text">${food}</span>
        </div>
      `;
    });

    wheel.innerHTML = segments;
    wheel.style.transform = 'rotate(0deg)';
  }

  // 渲染九宫格
  renderGrid() {
    const container = document.getElementById('grid-container');
    const count = Math.min(this.currentFoods.length, 8);
    const foods = this.currentFoods.slice(0, count);
    
    // 填充到 8 个
    while (foods.length < 8) {
      foods.push('再来一次');
    }

    container.innerHTML = `
      ${foods.map((food, i) => `<div class="grid-item" data-index="${i}">${food}</div>`).join('')}
      <div class="grid-item center" id="grid-start">开始</div>
    `;

    document.getElementById('grid-start').addEventListener('click', () => this.start());
  }

  // 渲染翻卡片
  renderCards() {
    const container = document.getElementById('card-container');
    const count = Math.min(this.currentFoods.length, 12);
    const foods = this.currentFoods.slice(0, count);
    
    // 随机打乱
    const shuffled = [...foods].sort(() => Math.random() - 0.5);

    container.innerHTML = shuffled.map((food, i) => `
      <div class="flip-card" data-index="${i}" onclick="foodLottery.flipCard(this, '${food}')">
        <div class="flip-card-front">?</div>
        <div class="flip-card-back">${food}</div>
      </div>
    `).join('');
  }

  flipCard(card, food) {
    if (this.isSpinning || card.classList.contains('flipped')) return;
    
    card.classList.add('flipped');
    setTimeout(() => {
      this.showResult(food);
    }, 1000);
  }

  // 开始抽奖
  start() {
    if (this.currentFoods.length === 0) {
      alert('菜品池为空，请先添加菜品！');
      return;
    }

    this.isSpinning = true;
    document.getElementById('start-btn').classList.add('hidden');
    document.getElementById('stop-btn').classList.remove('hidden');

    switch (this.animationType) {
      case 'wheel':
        this.spinWheel();
        break;
      case 'grid':
        this.spinGrid();
        break;
      case 'slot':
        this.spinSlots();
        break;
      case 'card':
        // 翻卡片模式不需要开始按钮
        break;
    }
  }

  // 停止抽奖
  stop() {
    if (!this.isSpinning) return;
    
    this.isSpinning = false;
    document.getElementById('start-btn').classList.remove('hidden');
    document.getElementById('stop-btn').classList.add('hidden');
  }

  // 大转盘旋转
  spinWheel() {
    const wheel = document.getElementById('wheel');
    const count = Math.min(this.currentFoods.length, 16);
    const segmentAngle = 360 / count;
    
    // 随机旋转圈数 + 随机角度
    const rotations = 5 + Math.random() * 5;
    const randomAngle = Math.floor(Math.random() * 360);
    const totalAngle = rotations * 360 + randomAngle;
    
    wheel.style.transition = 'transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)';
    wheel.style.transform = `rotate(${totalAngle}deg)`;

    setTimeout(() => {
      const actualAngle = totalAngle % 360;
      const index = Math.floor((360 - actualAngle) / segmentAngle) % count;
      const result = this.currentFoods[index] || this.currentFoods[0];
      this.showResult(result);
      this.isSpinning = false;
      document.getElementById('start-btn').classList.remove('hidden');
      document.getElementById('stop-btn').classList.add('hidden');
    }, 4000);
  }

  // 九宫格旋转
  spinGrid() {
    const items = document.querySelectorAll('.grid-item:not(.center)');
    let currentIndex = 0;
    let speed = 50;
    let rounds = 0;
    const maxRounds = 3;

    const move = () => {
      items.forEach(item => item.classList.remove('active'));
      items[currentIndex].classList.add('active');
      
      currentIndex = (currentIndex + 1) % items.length;
      
      if (currentIndex === 0) rounds++;
      
      if (rounds >= maxRounds && currentIndex === 0) {
        // 减速停止
        speed += 50;
        if (speed > 300) {
          const result = items[(currentIndex - 1 + items.length) % items.length].textContent;
          this.showResult(result);
          this.isSpinning = false;
          document.getElementById('start-btn').classList.remove('hidden');
          document.getElementById('stop-btn').classList.add('hidden');
          return;
        }
      }

      if (this.isSpinning) {
        setTimeout(move, speed);
      }
    };

    move();
  }

  // 老虎机旋转
  spinSlots() {
    const reels = document.querySelectorAll('.slot-reel');
    const results = [];

    reels.forEach((reel, index) => {
      reel.classList.add('spinning');
      const interval = setInterval(() => {
        const randomFood = this.currentFoods[Math.floor(Math.random() * this.currentFoods.length)];
        reel.querySelector('span').textContent = randomFood;
      }, 100);

      // 依次停止
      setTimeout(() => {
        clearInterval(interval);
        reel.classList.remove('spinning');
        const result = this.currentFoods[Math.floor(Math.random() * this.currentFoods.length)];
        reel.querySelector('span').textContent = result;
        results.push(result);

        if (results.length === reels.length) {
          // 三个都停止了，取中间那个作为结果
          this.showResult(results[1]);
          this.isSpinning = false;
          document.getElementById('start-btn').classList.remove('hidden');
          document.getElementById('stop-btn').classList.add('hidden');
        }
      }, 1000 + index * 500);
    });
  }

  // 显示结果
  showResult(food) {
    document.getElementById('result-text').textContent = food;
    document.getElementById('result-modal').classList.add('active');
    
    // 添加到历史记录
    this.addToHistory(food);
    
    // 播放彩带动画（简化版）
    this.createConfetti();
  }

  // 创建彩带效果
  createConfetti() {
    const colors = ['#ff6b6b', '#4ecdc4', '#ffe66d', '#95e1d3', '#f38181'];
    for (let i = 0; i < 50; i++) {
      const confetti = document.createElement('div');
      confetti.style.cssText = `
        position: fixed;
        top: -10px;
        left: ${Math.random() * 100}vw;
        width: 10px;
        height: 10px;
        background: ${colors[Math.floor(Math.random() * colors.length)]};
        animation: fall ${2 + Math.random() * 2}s linear forwards;
        pointer-events: none;
        z-index: 9999;
      `;
      document.body.appendChild(confetti);
      
      setTimeout(() => confetti.remove(), 4000);
    }

    // 添加 CSS 动画
    if (!document.getElementById('confetti-style')) {
      const style = document.createElement('style');
      style.id = 'confetti-style';
      style.textContent = `
        @keyframes fall {
          to {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }
      `;
      document.head.appendChild(style);
    }
  }

  // 添加到历史记录
  addToHistory(food) {
    const record = {
      food,
      category: this.category,
      time: new Date().toLocaleString('zh-CN')
    };
    this.history.unshift(record);
    if (this.history.length > 20) this.history.pop();
    this.saveHistory();
    this.renderHistory();
  }

  // 保存历史记录
  saveHistory() {
    localStorage.setItem('foodLotteryHistory', JSON.stringify(this.history));
  }

  // 加载历史记录
  loadHistory() {
    const saved = localStorage.getItem('foodLotteryHistory');
    if (saved) {
      this.history = JSON.parse(saved);
      this.renderHistory();
    }
  }

  // 渲染历史记录
  renderHistory() {
    const list = document.getElementById('history-list');
    if (this.history.length === 0) {
      list.innerHTML = '<li class="text-center" style="color: #999; padding: 2rem;">暂无记录</li>';
      return;
    }

    list.innerHTML = this.history.map(record => `
      <li class="history-item">
        <span>🍽️ ${record.food}</span>
        <span class="history-time">${record.time}</span>
      </li>
    `).join('');
  }
}

// 全局函数
function closeResultModal() {
  document.getElementById('result-modal').classList.remove('active');
}

function restartLottery() {
  closeResultModal();
  foodLottery.start();
}

// 初始化
const foodLottery = new FoodLottery();
