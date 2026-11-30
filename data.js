/* 约练 · 数据层：localStorage 持久化 */
(function () {
  const KEY = 'yuelian_db_v2';

  const seedCoaches = [
    { id:'c1', name:'王浩', sport:'篮球', level:'高级', price:80, rating:4.9, ratingCount:38,
      intro:'校队成员，擅长突破与投篮技巧，带你从零打好基础。', tags:['投篮指导','实战陪打'], avatar:'浩' },
    { id:'c2', name:'李娜', sport:'跑步', level:'中级', price:50, rating:4.8, ratingCount:52,
      intro:'马拉松爱好者，配速稳定，陪跑同时教你呼吸节奏。', tags:['配速陪跑','减脂'], avatar:'娜' },
    { id:'c3', name:'陈晨', sport:'羽毛球', level:'高级', price:70, rating:5.0, ratingCount:27,
      intro:'羽毛球专项训练，步伐、高远球、杀球都能教。', tags:['技术教学','对打陪练'], avatar:'晨' },
    { id:'c4', name:'张伟', sport:'足球', level:'中级', price:60, rating:4.7, ratingCount:31,
      intro:'热爱足球，擅长传球与跑位，周末一起踢球的好搭档。', tags:['传接球','野球场'], avatar:'伟' },
    { id:'c5', name:'刘洋', sport:'乒乓球', level:'初级', price:40, rating:4.6, ratingCount:19,
      intro:'从基础握拍教起，耐心陪练，适合零基础同学。', tags:['零基础','发球技巧'], avatar:'洋' },
    { id:'c6', name:'赵敏', sport:'基础体能', level:'中级', price:55, rating:4.9, ratingCount:44,
      intro:'健身达人，制定基础体能训练计划，纠正动作。', tags:['体能训练','动作纠正'], avatar:'敏' }
  ];

  const defaultDB = {
    users: [
      { id:'u_admin', name:'管理员', account:'admin', password:'123456', role:'admin', joined:new Date().toISOString() }
    ],
    coaches: seedCoaches,
    bookings: [],
    reviews: [],
    currentUser: null
  };

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return Object.assign({}, defaultDB, JSON.parse(raw));
    } catch (e) { /* 数据损坏时重置 */ }
    return JSON.parse(JSON.stringify(defaultDB));
  }

  let db = load();

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); }
    catch (e) { console.warn('保存失败', e); }
  }

  // 对外 API
  window.Store = {
    get: () => db,
    save,
    reset() { db = JSON.parse(JSON.stringify(defaultDB)); save(); },
    // 用户
    register(name, account, password, role) {
      if (db.users.some(u => u.account === account)) return { ok:false, msg:'该账号已存在' };
      const u = { id:'u'+Date.now(), name, account, password, role:role||'student', joined:new Date().toISOString() };
      db.users.push(u); db.currentUser = u; save();
      return { ok:true, user:u };
    },
    login(account, password) {
      const u = db.users.find(x => x.account === account && x.password === password);
      if (!u) return { ok:false, msg:'账号或密码错误' };
      db.currentUser = u; save();
      return { ok:true, user:u };
    },
    logout() { db.currentUser = null; save(); },
    current() { return db.currentUser; },
    // 预约
    isSlotTaken(coachId, date, slot) {
      return db.bookings.some(b => b.coachId===coachId && b.date===date && b.slot===slot && b.status!=='cancelled');
    },
    addBooking(data) {
      const b = Object.assign({ id:'b'+Date.now(), status:'pending', createdAt:new Date().toISOString() }, data);
      db.bookings.push(b); save(); return b;
    },
    cancelBooking(id) {
      const b = db.bookings.find(x => x.id===id);
      if (b) { b.status='cancelled'; save(); return true; }
      return false;
    },
    // 陪练管理（后台）
    addCoach(data) {
      const c = Object.assign({ id:'c'+Date.now(), rating:5.0, ratingCount:0 }, data);
      db.coaches.push(c); save(); return c;
    },
    updateCoach(id, data) {
      const c = db.coaches.find(x => x.id===id);
      if (c) { Object.assign(c, data); save(); return true; }
      return false;
    },
    deleteCoach(id) {
      db.coaches = db.coaches.filter(x => x.id!==id); save();
    }
  };
})();
