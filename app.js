/* 约练 · 应用逻辑 */
(function () {
  const app = document.getElementById('app');
  const toastEl = document.getElementById('toast');
  const SPORTS = ['篮球','跑步','羽毛球','足球','乒乓球','基础体能'];
  const SLOTS = ['08:00','09:00','10:00','14:00','15:00','16:00','19:00','20:00'];
  let state = { sport:'全部', level:'全部', sort:'default', keyword:'', date:null, slot:null, bookingCoach:null };

  function toast(msg) {
    clearTimeout(toast._t);
    toastEl.textContent = msg; toastEl.classList.add('show');
    toast._t = setTimeout(() => toastEl.classList.remove('show'), 2400);
  }
  const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const user = () => Store.current();
  const needLogin = () => { if (!user()) { toast('请先登录'); location.hash='#/profile'; return false; } return true; };
  const fmtDate = iso => new Date(iso).toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'});

  function nextDays(n) {
    const out=[], w=['周日','周一','周二','周三','周四','周五','周六'];
    for(let i=0;i<n;i++){ const d=new Date(); d.setDate(d.getDate()+i);
      out.push({ key:d.toISOString().slice(0,10), day:i===0?'今天':i===1?'明天':w[d.getDay()], date:(d.getMonth()+1)+'/'+d.getDate() }); }
    return out;
  }

  /* ---------- 渲染各页面 ---------- */
  function home() {
    const db=Store.get();
    const hot=db.coaches.slice().sort((a,b)=>b.rating-a.rating).slice(0,3);
    app.innerHTML = `
    <div class="page">
      <section class="hero"><div class="wrap">
        <div class="hero-copy">
          <span class="hero-tag">CAMPUS SPORTS</span>
          <h1><span>找到你的约练</span><span>一起练，更带劲</span></h1>
          <p class="hero-desc">找球搭子、跑步陪跑、羽毛球陪打，也能教你基础动作。按时间计费，明码标价，让每一次运动都有人陪。</p>
          <div class="hero-btns">
            <a href="#/coaches" class="btn btn-lg">找陪练</a>
            <a href="#/profile" class="btn btn-ghost btn-lg">成为陪练</a>
          </div>
          <div class="hero-stats">
            <div><strong>${db.coaches.length}</strong><span>在册陪练</span></div>
            <div><strong>${db.bookings.length}</strong><span>累计预约</span></div>
            <div><strong>${SPORTS.length}</strong><span>运动项目</span></div>
          </div>
        </div>
        <div class="hero-art"><div class="ring-2"></div><div class="ring"><div class="big">约练</div></div><div class="cap">SPORT TOGETHER</div></div>
      </div></section>

      <section class="section"><div class="wrap">
        <div class="section-head"><div><h2>想练什么？</h2><p>选一个项目，马上找到合适的陪练</p></div></div>
        <div class="cats">${SPORTS.map((s,i)=>`
          <div class="cat" data-sport="${s}"><span class="ico">${['🏀','🏃','🏸','⚽','🏓','💪'][i]}</span><b>${s}</b><small>${db.coaches.filter(c=>c.sport===s).length} 位陪练</small></div>`).join('')}</div>
      </div></section>

      <section class="section" style="padding-top:0"><div class="wrap">
        <div class="section-head"><div><h2>热门陪练</h2><p>评分最高的几位搭档</p></div><a href="#/coaches" class="more">查看全部 →</a></div>
        <div class="coach-grid">${hot.map(coachCard).join('')}</div>
      </div></section>

      <section class="section" style="padding-top:0"><div class="wrap">
        <div class="section-head"><div><h2>怎么约？</h2><p>三步搞定，简单直接</p></div></div>
        <div class="steps">
          <div class="step"><div class="num">1</div><h4>挑陪练</h4><p>按项目、等级、价格筛选，看看简介和评价，找到合拍的搭档。</p></div>
          <div class="step"><div class="num">2</div><h4>选时间</h4><p>挑一个空闲时段下单，系统会自动检查时间冲突，不会重复约。</p></div>
          <div class="step"><div class="num">3</div><h4>一起练</h4><p>按时计费，平台抽成透明，练完还能给对方打个分。</p></div>
        </div>
      </div></section>

      <section class="section" style="padding-top:0"><div class="wrap">
        <div class="cta"><h2>准备好动起来了吗？</h2><p>现在就去看看谁在等你一起练</p><a href="#/coaches" class="btn btn-lg btn-ghost" style="background:#fff;color:#1a1a1a;border-color:#fff">开始找陪练</a></div>
      </div></section>
    </div>`;
    app.querySelectorAll('.cat').forEach(el=>el.onclick=()=>{ state.sport=el.dataset.sport; location.hash='#/coaches'; });
  }

  function coachCard(c){
    return `<div class="coach-card">
      <div class="coach-top"><div class="avatar">${esc(c.avatar||c.name[0])}</div>
        <div><div class="coach-name">${esc(c.name)}</div><div class="coach-meta">${esc(c.sport)} · ${esc(c.level)} · ★ ${c.rating}（${c.ratingCount}条）</div></div></div>
      <div class="coach-body"><div class="tags"><span class="tag solid">${esc(c.sport)}</span>${c.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</div>
        <p class="coach-intro">${esc(c.intro)}</p></div>
      <div class="coach-foot"><div class="price">¥${c.price}<small> /小时</small></div>
        <button class="btn btn-sm" data-book="${c.id}">立即预约</button></div>
    </div>`;
  }

  function coaches() {
    let list = Store.get().coaches.slice();
    if(state.sport!=='全部') list=list.filter(c=>c.sport===state.sport);
    if(state.level!=='全部') list=list.filter(c=>c.level===state.level);
    if(state.keyword) list=list.filter(c=>(c.name+c.sport+c.intro+c.tags.join('')).toLowerCase().includes(state.keyword.toLowerCase()));
    if(state.sort==='priceAsc') list.sort((a,b)=>a.price-b.price);
    if(state.sort==='priceDesc') list.sort((a,b)=>b.price-a.price);
    if(state.sort==='rating') list.sort((a,b)=>b.rating-a.rating);

    app.innerHTML=`<div class="page">
      <div class="page-head"><div class="wrap"><h1>找陪练</h1><p>挑一个合拍的搭档，让运动不再一个人</p></div></div>
      <div class="wrap">
        <div class="filters">
          <select id="fSport"><option>全部</option>${SPORTS.map(s=>`<option ${state.sport===s?'selected':''}>${s}</option>`).join('')}</select>
          <select id="fLevel"><option>全部</option>${['初级','中级','高级'].map(s=>`<option ${state.level===s?'selected':''}>${s}</option>`).join('')}</select>
          <select id="fSort">
            <option value="default" ${state.sort==='default'?'selected':''}>默认排序</option>
            <option value="priceAsc" ${state.sort==='priceAsc'?'selected':''}>价格从低到高</option>
            <option value="priceDesc" ${state.sort==='priceDesc'?'selected':''}>价格从高到低</option>
            <option value="rating" ${state.sort==='rating'?'selected':''}>评分最高</option>
          </select>
          <input class="search" id="fKey" placeholder="搜索姓名、项目或关键词" value="${esc(state.keyword)}">
        </div>
        ${list.length?`<div class="coach-grid">${list.map(coachCard).join('')}</div>`:`<div class="empty"><div class="big">⌕</div><p>没有找到符合条件的陪练，换个条件试试</p></div>`}
      </div>
    </div>`;
    document.getElementById('fSport').onchange=e=>{state.sport=e.target.value;coaches();};
    document.getElementById('fLevel').onchange=e=>{state.level=e.target.value;coaches();};
    document.getElementById('fSort').onchange=e=>{state.sort=e.target.value;coaches();};
    document.getElementById('fKey').oninput=e=>{state.keyword=e.target.value;clearTimeout(window._kt);window._kt=setTimeout(coaches,220);};
    app.querySelectorAll('[data-book]').forEach(b=>b.onclick=()=>openBooking(b.dataset.book));
  }

  function openBooking(id){
    if(!needLogin()) return;
    state.bookingCoach=id; state.date=null; state.slot=null;
    location.hash='#/booking';
  }

  function booking(){
    const c=Store.get().coaches.find(x=>x.id===state.bookingCoach);
    if(!c){ location.hash='#/coaches'; return; }
    const days=nextDays(7);
    if(!state.date) state.date=days[0].key;
    const taken=SLOTS.filter(s=>Store.isSlotTaken(c.id,state.date,s));
    const total=state.slot?c.price:0;

    app.innerHTML=`<div class="page"><div class="page-head"><div class="wrap"><h1>预约陪练</h1><p>选好时间，确认后即可下单</p></div></div>
      <div class="wrap"><div class="booking-layout">
        <div class="panel">
          <h3>陪练信息</h3>
          <div class="coach-brief"><div class="avatar">${esc(c.avatar||c.name[0])}</div><div><b>${esc(c.name)}</b><div class="coach-meta">${esc(c.sport)} · ${esc(c.level)}</div></div></div>
          <div class="kv"><span>服务价格</span><b>¥${c.price} / 小时</b></div>
          <div class="kv"><span>综合评分</span><b>★ ${c.rating}</b></div>
          <div class="kv"><span>已服务</span><b>${c.ratingCount} 次</b></div>
          <p class="coach-intro" style="margin-top:16px">${esc(c.intro)}</p>
        </div>
        <div class="panel">
          <h3>选择日期</h3>
          <div class="date-row">${days.map(d=>`<div class="date-chip ${state.date===d.key?'on':''}" data-date="${d.key}"><b>${d.date}</b><span>${d.day}</span></div>`).join('')}</div>
          <h3>选择时段 <span style="font-size:12px;color:var(--ink-4);font-weight:400">（划线为已被约走）</span></h3>
          <div class="slots">${SLOTS.map(s=>`<div class="slot ${taken.includes(s)?'disabled':''} ${state.slot===s?'on':''}" data-slot="${s}">${s}</div>`).join('')}</div>
          <div class="summary">
            <div class="summary-row"><span>服务时长</span><span>${state.slot?'1 小时':'未选择'}</span></div>
            <div class="summary-row"><span>陪练费用</span><span>¥${total}</span></div>
            <div class="summary-row"><span>平台服务费</span><span>¥0</span></div>
            <div class="summary-row total"><span>合计</span><b>¥${total}</b></div>
            <button class="btn btn-block" id="submitBooking" style="margin-top:18px" ${!state.slot?'disabled':''}>确认预约</button>
          </div>
        </div>
      </div></div>
    </div>`;
    app.querySelectorAll('.date-chip').forEach(el=>el.onclick=()=>{state.date=el.dataset.date;state.slot=null;booking();});
    app.querySelectorAll('.slot:not(.disabled)').forEach(el=>el.onclick=()=>{
      // 二次校验冲突
      if(Store.isSlotTaken(c.id,state.date,el.dataset.slot)){ toast('该时段刚被预约，请换一个'); state.slot=null; booking(); return; }
      state.slot=el.dataset.slot; booking();
    });
    document.getElementById('submitBooking').onclick=()=>{
      if(!state.slot) return;
      if(Store.isSlotTaken(c.id,state.date,state.slot)){ toast('该时段已被约走，请重新选择'); state.slot=null; booking(); return; }
      Store.addBooking({ userId:user().id, userName:user().name, coachId:c.id, coachName:c.name,
        sport:c.sport, date:state.date, slot:state.slot, hours:1, amount:c.price, commission:Math.round(c.price*0.1) });
      toast('预约成功！'); state.slot=null; location.hash='#/orders';
    };
  }

  function orders(){
    const u=user();
    if(!u){ app.innerHTML=`<div class="auth-wrap"><div class="empty"><div class="big">◷</div><p>登录后查看我的预约</p><a href="#/profile" class="btn" style="margin-top:16px">去登录</a></div></div>`; return; }
    const list=Store.get().bookings.filter(b=>b.userId===u.id).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
    const statusText={pending:'待确认',confirmed:'已确认',done:'已完成',cancelled:'已取消'};
    app.innerHTML=`<div class="page"><div class="page-head"><div class="wrap"><h1>我的预约</h1><p>查看和管理你的全部预约</p></div></div>
      <div class="wrap"><div class="panel" style="padding:0;overflow:hidden">
        ${list.length?`<table class="table"><thead><tr><th>陪练</th><th>项目</th><th>时间</th><th>金额</th><th>状态</th><th>操作</th></tr></thead><tbody>
          ${list.map(b=>`<tr><td><b>${esc(b.coachName)}</b></td><td>${esc(b.sport)}</td><td>${b.date} ${b.slot}</td><td>¥${b.amount}</td>
          <td><span class="badge ${b.status}">${statusText[b.status]}</span></td>
          <td>${b.status==='pending'||b.status==='confirmed'?`<button class="btn btn-ghost btn-sm" data-cancel="${b.id}">取消</button>`:'—'}</td></tr>`).join('')}
        </tbody></table>`:`<div class="empty"><div class="big">◷</div><p>还没有预约，去找个陪练吧</p><a href="#/coaches" class="btn" style="margin-top:16px">找陪练</a></div>`}
      </div></div>
    </div>`;
    app.querySelectorAll('[data-cancel]').forEach(b=>b.onclick=()=>{
      if(confirm('确定取消这条预约吗？')){ Store.cancelBooking(b.dataset.cancel); toast('已取消'); orders(); }
    });
  }

  function profile(){
    const u=user();
    if(!u){ authPage(); return; }
    const db=Store.get();
    const myBookings=db.bookings.filter(b=>b.userId===u.id);
    app.innerHTML=`<div class="page"><div class="page-head"><div class="wrap"><h1>个人中心</h1><p>管理你的账号信息</p></div></div>
      <div class="wrap"><div class="profile-grid">
        <div class="panel profile-card"><div class="avatar">${esc(u.name[0])}</div><h3>${esc(u.name)}</h3>
          <p>${u.role==='admin'?'管理员':u.role==='coach'?'陪练':'学生用户'}</p>
          <button class="btn btn-ghost btn-sm" id="logoutBtn" style="margin-top:20px">退出登录</button>
          ${u.role==='admin'?'<a href="#/admin" class="btn btn-sm btn-block" style="margin-top:10px">进入后台管理</a>':''}
        </div>
        <div class="panel"><h3>基本信息</h3>
          <div class="kv"><span>姓名</span><b>${esc(u.name)}</b></div>
          <div class="kv"><span>账号</span><b>${esc(u.account)}</b></div>
          <div class="kv"><span>身份</span><b>${u.role==='admin'?'管理员':u.role==='coach'?'陪练':'学生用户'}</b></div>
          <div class="kv"><span>注册时间</span><b>${fmtDate(u.joined)}</b></div>
          <div class="kv"><span>累计预约</span><b>${myBookings.length} 次</b></div>
          <div style="margin-top:22px"><a href="#/coaches" class="btn">去找陪练</a> <a href="#/orders" class="btn btn-ghost">查看预约</a></div>
        </div>
      </div></div>
    </div>`;
    document.getElementById('logoutBtn').onclick=()=>{Store.logout();toast('已退出');location.hash='#/home';};
  }

  function authPage(){
    app.innerHTML=`<div class="page"><div class="auth-wrap"><div class="auth-card">
      <div class="tabs"><button class="on" data-tab="login">登录</button><button data-tab="register">注册</button></div>
      <div id="authForm"></div>
    </div></div></div>`;
    let mode='login';
    function renderForm(){
      document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===mode));
      const f=document.getElementById('authForm');
      if(mode==='login'){
        f.innerHTML=`<div class="field"><label>账号</label><input id="aAccount" placeholder="请输入账号"></div>
          <div class="field"><label>密码</label><input id="aPass" type="password" placeholder="请输入密码"></div>
          <button class="btn btn-block" id="aSubmit">登录</button>
          <p style="text-align:center;color:var(--ink-4);font-size:12px;margin-top:14px">没有账号？点上方「注册」</p>
          <div style="margin-top:16px;padding:12px;background:var(--wash);border:1px dashed var(--line);border-radius:8px;font-size:12px;color:var(--ink-3);line-height:1.8">
            <b>体验账号</b><br>普通用户：注册一个即可<br>管理员：admin / 123456
          </div>`;
        document.getElementById('aSubmit').onclick=()=>{
          const r=Store.login(document.getElementById('aAccount').value.trim(),document.getElementById('aPass').value);
          if(!r.ok){toast(r.msg);return;} toast('登录成功');refreshHeader();location.hash='#/profile';
        };
      }else{
        f.innerHTML=`<div class="field"><label>姓名</label><input id="aName" placeholder="你的名字"></div>
          <div class="field"><label>账号</label><input id="aAccount" placeholder="设置一个账号"></div>
          <div class="field"><label>密码</label><input id="aPass" type="password" placeholder="设置密码"></div>
          <div class="field"><label>身份</label><select id="aRole"><option value="student">学生用户</option><option value="coach">陪练</option></select></div>
          <button class="btn btn-block" id="aSubmit">注册并登录</button>`;
        document.getElementById('aSubmit').onclick=()=>{
          const name=document.getElementById('aName').value.trim(), account=document.getElementById('aAccount').value.trim(), pass=document.getElementById('aPass').value, role=document.getElementById('aRole').value;
          if(!name||!account||!pass){toast('请填完所有信息');return;}
          const r=Store.register(name,account,pass,role);
          if(!r.ok){toast(r.msg);return;} toast('注册成功');refreshHeader();location.hash='#/profile';
        };
      }
    }
    document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{mode=b.dataset.tab;renderForm();});
    renderForm();
  }

  function admin(){
    const u=user();
    if(!u||u.role!=='admin'){ app.innerHTML=`<div class="auth-wrap"><div class="empty"><div class="big">⊘</div><p>仅管理员可访问后台</p></div></div>`; return; }
    const db=Store.get();
    app.innerHTML=`<div class="page"><div class="page-head"><div class="wrap"><h1>后台管理</h1><p>管理陪练信息与预约订单</p></div></div>
      <div class="wrap">
        <div class="panel" style="margin-bottom:24px"><h3>数据概览</h3>
          <div class="hero-stats" style="margin-top:0;padding-top:0;border:none">
            <div><strong>${db.users.length}</strong><span>注册用户</span></div>
            <div><strong>${db.coaches.length}</strong><span>在册陪练</span></div>
            <div><strong>${db.bookings.length}</strong><span>预约订单</span></div>
            <div><strong>¥${db.bookings.filter(b=>b.status!=='cancelled').reduce((s,b)=>s+b.commission,0)}</strong><span>平台抽成</span></div>
          </div>
        </div>
        <div class="panel" style="margin-bottom:24px">
          <div class="section-head" style="margin-bottom:16px"><h3 style="font-size:18px">陪练管理</h3><button class="btn btn-sm" id="addCoachBtn">新增陪练</button></div>
          <table class="table"><thead><tr><th>姓名</th><th>项目</th><th>等级</th><th>价格</th><th>评分</th><th>操作</th></tr></thead><tbody>
            ${db.coaches.map(c=>`<tr><td><b>${esc(c.name)}</b></td><td>${esc(c.sport)}</td><td>${esc(c.level)}</td><td>¥${c.price}</td><td>★ ${c.rating}</td>
              <td><button class="btn btn-ghost btn-sm" data-del="${c.id}">删除</button></td></tr>`).join('')}
          </tbody></table>
        </div>
        <div class="panel">
          <h3 style="font-size:18px">预约订单</h3>
          <table class="table"><thead><tr><th>用户</th><th>陪练</th><th>时间</th><th>金额</th><th>抽成</th><th>状态</th></tr></thead><tbody>
            ${db.bookings.length?db.bookings.map(b=>`<tr><td>${esc(b.userName)}</td><td>${esc(b.coachName)}</td><td>${b.date} ${b.slot}</td><td>¥${b.amount}</td><td>¥${b.commission}</td><td>${b.status}</td></tr>`).join(''):'<tr><td colspan="6" style="text-align:center;color:var(--ink-4)">暂无订单</td></tr>'}
          </tbody></table>
        </div>
      </div>
    </div>`;
    document.getElementById('addCoachBtn').onclick=()=>{
      const name=prompt('陪练姓名'); if(!name) return;
      const sport=prompt('运动项目（篮球/跑步/羽毛球/足球/乒乓球/基础体能）','篮球')||'篮球';
      const price=parseInt(prompt('每小时价格（元）','60'))||60;
      Store.addCoach({name, sport, level:'中级', price, intro:'新加入的陪练', tags:[sport], avatar:name[0]});
      toast('已新增陪练'); admin();
    };
    app.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{
      if(confirm('确定删除这位陪练吗？')){Store.deleteCoach(b.dataset.del);toast('已删除');admin();}
    });
  }

  /* ---------- 路由 ---------- */
  function refreshHeader(){
    const u=user();
    const actions=document.getElementById('headerActions');
    actions.innerHTML=u?`<a href="#/profile" class="btn btn-ghost btn-sm">${esc(u.name)}</a>`:`<a href="#/profile" class="btn btn-ghost btn-sm">登录 / 注册</a>`;
    document.getElementById('adminNav').hidden=!(u&&u.role==='admin');
  }
  function route(){
    const r=(location.hash.replace('#/','')||'home').split('?')[0];
    refreshHeader();
    document.querySelectorAll('.nav a').forEach(a=>a.classList.toggle('active',a.dataset.route===r));
    document.getElementById('menuToggle').onclick=()=>document.getElementById('mainNav').classList.toggle('open');
    window.scrollTo(0,0);
    ({home,coaches,booking,orders,profile,admin})[r] ? ({home,coaches,booking,orders,profile,admin})[r]() : home();
  }
  window.addEventListener('hashchange',route);
  route();
})();
