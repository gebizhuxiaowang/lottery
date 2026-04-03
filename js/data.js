// ========================================
// 公共数据工具
// ========================================

/**
 * 本地存储管理工具
 */
const Storage = {
  // 保存数据
  save(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error('Storage save error:', error);
      return false;
    }
  },

  // 读取数据
  load(key, defaultValue = null) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : defaultValue;
    } catch (error) {
      console.error('Storage load error:', error);
      return defaultValue;
    }
  },

  // 删除数据
  remove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error('Storage remove error:', error);
      return false;
    }
  },

  // 清空所有
  clear() {
    try {
      localStorage.clear();
      return true;
    } catch (error) {
      console.error('Storage clear error:', error);
      return false;
    }
  }
};

/**
 * 模拟数据生成器
 */
const MockDataGenerator = {
  // 中文姓名
  generateName() {
    const surnames = ['赵', '钱', '孙', '李', '周', '吴', '郑', '王', '冯', '陈', '褚', '卫', '蒋', '沈', '韩', '杨', '朱', '秦', '尤', '许'];
    const names = ['伟', '芳', '娜', '敏', '静', '丽', '强', '磊', '军', '洋', '勇', '艳', '杰', '涛', '明', '超', '秀英', '俊', '刚', '平'];
    
    const surname = surnames[Math.floor(Math.random() * surnames.length)];
    const name = names[Math.floor(Math.random() * names.length)];
    return surname + name;
  },

  // 部门
  generateDepartment() {
    const departments = ['技术部', '产品部', '设计部', '运营部', '市场部', '销售部', '人力部', '财务部', '行政部', '客服部'];
    return departments[Math.floor(Math.random() * departments.length)];
  },

  // 工号
  generateEmployeeId(index) {
    return 'EMP' + String(index).padStart(4, '0');
  },

  // 生成参与人列表
  generateParticipants(count) {
    const participants = [];
    for (let i = 1; i <= count; i++) {
      participants.push({
        id: this.generateEmployeeId(i),
        name: this.generateName(),
        department: this.generateDepartment(),
        employeeId: this.generateEmployeeId(i)
      });
    }
    return participants;
  },

  // 头像表情
  getAvatarEmoji(name) {
    const emojis = ['😀', '😁', '😂', '🤣', '😃', '😄', '😅', '😆', '😉', '😊', '😋', '😎', '😍', '😘', '🤗', '🤩'];
    const index = name ? name.charCodeAt(0) % emojis.length : 0;
    return emojis[index];
  }
};

/**
 * 工具函数
 */
const Utils = {
  // 随机打乱数组
  shuffle(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  },

  // 随机选择
  randomSelect(array, count) {
    const shuffled = this.shuffle(array);
    return shuffled.slice(0, count);
  },

  // 格式化时间
  formatTime(date) {
    return new Date(date).toLocaleString('zh-CN');
  },

  // 下载文件
  downloadFile(filename, content, mimeType = 'text/plain;charset=utf-8') {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  // 读取文件
  readFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = (e) => reject(e);
      reader.readAsText(file);
    });
  }
};

// 导出到全局
window.Storage = Storage;
window.MockDataGenerator = MockDataGenerator;
window.Utils = Utils;
