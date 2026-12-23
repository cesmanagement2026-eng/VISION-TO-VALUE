/* CES Regional Command — deterministic shared simulation engine (browser + Node). */
var CES = (function () {
    'use strict';
    const CFG = typeof cesGameConfig === 'function' ? cesGameConfig() : typeof CES_GAME_CONFIG !== 'undefined' ? CES_GAME_CONFIG : {"siteIds": ["G18", "G2", "G3", "G5", "B1", "UN", "B2", "PK", "UNE", "US", "EA", "LNE", "LS", "LN", "CE", "WE", "NEB", "EB", "WS", "WA", "SS", "SB", "NT", "NS"], "pt": {"fee": 2400, "capacity": 20, "maxPerDay": 4}, "cesAI": {"cost": 150000, "daily": 3000, "boost": 0.3}, "labManagement": {"cost": 180000, "daily": 3500, "boost": 0.3, "pairedRevenue": 1.5}, "missionMaxDays": 2};
    const SK = ['MED', 'LAB', 'EHS', 'TES'], COLORS = { MED: '#004aad', LAB: '#19a7ce', EHS: '#0fc1a1', TES: '#ffde59' }, TIERS = { Sustain: '#175887', Accelerate: '#07988c', Build: '#78a92c' }, REG = { N: 'เหนือ', NE: 'อีสาน', C: 'กลาง', E: 'ตะวันออก', W: 'ตะวันตก', S: 'ใต้' };
    // Business-group labels from supplied slide; province anchors are illustrative, not actual BDMS branch assignments.
    const sites = [['G18', 'G1 & G8 (BDMS)', 'กรุงเทพฯ', 'C', 'Sustain', 1165, 13.756, 100.502], ['G2', 'G2 (BDMS)', 'ชลบุรี', 'E', 'Sustain', 838, 13.36, 100.98], ['G3', 'G3 (BDMS)', 'ขอนแก่น', 'NE', 'Sustain', 613, 16.44, 102.84], ['G5', 'G5 (BDMS)', 'เชียงใหม่', 'N', 'Sustain', 1080, 18.79, 98.99], ['B1', 'BKK1 (Non-BDMS)', 'นนทบุรี', 'C', 'Accelerate', 517, 13.86, 100.51], ['UN', 'Upper North', 'เชียงราย', 'N', 'Accelerate', 535, 19.91, 99.83], ['B2', 'BKK2 (Non-BDMS)', 'สมุทรปราการ', 'C', 'Accelerate', 460, 13.60, 100.60], ['PK', 'Phuket', 'ภูเก็ต', 'S', 'Accelerate', 450, 7.88, 98.39], ['UNE', 'Upper Northeast', 'อุดรธานี', 'NE', 'Accelerate', 400, 17.41, 102.79], ['US', 'Upper South', 'สุราษฎร์ธานี', 'S', 'Accelerate', 390, 9.14, 99.33], ['EA', 'East (Non-BDMS)', 'ระยอง', 'E', 'Accelerate', 380, 12.68, 101.28], ['LNE', 'Lower Northeast', 'นครราชสีมา', 'NE', 'Accelerate', 375, 14.98, 102.10], ['LS', 'Lower South', 'สงขลา / หาดใหญ่', 'S', 'Accelerate', 360, 7.01, 100.47], ['LN', 'Lower North', 'พิษณุโลก', 'N', 'Build', 165, 16.82, 100.26], ['CE', 'Central (Non-BDMS)', 'อยุธยา', 'C', 'Build', 125, 14.35, 100.57], ['WE', 'West (Non-BDMS)', 'กาญจนบุรี', 'W', 'Build', 130, 14.02, 99.53], ['NT','North Growth','ลำปาง','N','Accelerate',320,18.29,99.49], ['NS','North Core','นครสวรรค์','N','Sustain',650,15.70,100.14], ['NB','North Emerging','แพร่','N','Build',180,18.14,100.14], ['NEB','Northeast Emerging','อุบลราชธานี','NE','Build',220,15.24,104.85], ['NES','Northeast Core','บุรีรัมย์','NE','Sustain',650,14.99,103.10], ['EB','East Emerging','ฉะเชิงเทรา','E','Build',220,13.69,101.08], ['ES','East Core','ปราจีนบุรี','E','Sustain',650,14.05,101.37], ['WS','West Core','ราชบุรี','W','Sustain',650,13.54,99.82], ['WA','West Growth','เพชรบุรี','W','Accelerate',350,13.11,99.95], ['WB','West Emerging','ประจวบคีรีขันธ์','W','Build',200,11.81,99.80], ['SS','South Core','นครศรีธรรมราช','S','Sustain',650,8.43,99.96], ['SB','South Emerging','ตรัง','S','Build',200,7.56,99.61], ['NEB2','Northeast Emerging 2','สกลนคร','NE','Build',210,17.16,104.15], ['CS','Central Core','ปทุมธานี','C','Sustain',650,14.02,100.53], ['CB','Central Emerging','ลพบุรี','C','Build',210,14.80,100.65], ['EA2','East Growth','จันทบุรี','E','Accelerate',340,12.61,102.10], ['EB2','East Emerging 2','สระแก้ว','E','Build',180,13.82,102.06], ['WS2','West Core 2','นครปฐม','W','Sustain',650,13.82,100.06], ['WA2','West Growth 2','สมุทรสงคราม','W','Accelerate',310,13.41,100.00], ['SS2','South Core 2','กระบี่','S','Sustain',650,8.09,98.91], ['SB2','South Emerging 2','ชุมพร','S','Build',210,10.49,99.18]].map(([id, name, province, region, tier, target, lat, lon], i) => ({ id, name, province, region, tier, target, lat, lon, branches: i < 8 ? 3 : 2 })).filter(z=>CFG.siteIds.includes(z.id));
    const HQ = { id: 'HQ', name: 'HQ Bangkok', province: 'กรุงเทพฯ', region: 'C', lat: 13.756, lon: 100.502, tier: 'HQ', branches: 0 };
    const REPAIR = Object.assign(Object.assign({}, HQ), { id: 'RC', name: 'HQ Repair Center' });
    const byId = id => id === 'HQ' ? HQ : id === 'RC' ? REPAIR : typeof id === 'string' && id.startsWith('RC-') ? regionalRepair(id) : sites.find(s => s.id === id);
    function regionalRepair(id) { const z=sites.find(x=>x.id===id.slice(3)); return z ? Object.assign({},z,{id:id,name:"NSP Repair Center · "+z.name,branches:1}) : undefined; }
    const plugins = (t,id) => (t.plugins && t.plugins[id]) || (t.models[id] && t.models[id]!=='standard' ? [t.models[id]] : []);
    const repairSites = t => t.active.filter(id=>plugins(t,id).includes('repair')).map(id=>'RC-'+id);
    const OT=3, OT_MULT=1.5; const otHours=(t,id)=>Math.max(0,Math.min(3,Number(t.otHours?.[id]??3)));
    function readyTES(t,id){const ev=t.events[t.day]||{};return t.staff.some(s=>s.skills.includes('TES')&&t.assign[s.id]===id&&!sick(t,s)&&!training(t,s)&&!(ev.id==='blackout'&&(ev.target===id||'RC-'+ev.target===id))&&dist(s,byId(id))/(ev.id==='traffic'?56:80)<H);}
    function pluginEligible(t,id,k){
        const ev=t.events[t.day]||{},z=byId(id); if(!z||!t.active.includes(id)||ev.id==='blackout'&&ev.target===id)return false;
        const present=dest=>t.staff.filter(s=>t.assign[s.id]===dest&&!sick(t,s)&&!training(t,s)&&dist(s,byId(dest))/(ev.id==='traffic'?56:80)<H);
        if(k==='repair')return repairJobs(t,id).length>0;
        if(k==='ot')return present(id).length>0;
        if(k==='grid')return present(id).length>0&&(new Set(present(id).flatMap(s=>s.skills)).size>=2&&new Set(openAt(t,id).map(j=>j.skill)).size>=2||t.active.some(x=>x!==id&&dist(z,byId(x))<=100&&present(x).length));
        if(k==='hub')return present(id).some(s=>s.region===z.region&&dist(s,z)>0&&dist(s,z)<=200);
        return false;
    }
    const pluginReady=pluginEligible;
    function repairJobs(t,id){return openJobs(t).filter(j=>j.skill==='TES'&&(j.site===id||j.site==='RC-'+id||(j.site==='RC'&&j.origin===id&&j.shipDay===t.day)));}
    function pluginPossible(t,id,k){if(!t.active.includes(id))return false;if(k==='repair')return repairJobs(t,id).length>0;if(k==='hub')return pluginEligible(t,id,k)||t.active.some(other=>other!==id&&byId(other).region===byId(id).region&&dist(byId(other),byId(id))<=200);return pluginEligible(t,id,k);}
    const label = id => id === 'TRANSIT' ? 'ระหว่างทาง' : byId(id) ? byId(id).province + ' · ' + byId(id).name : String(id);
    const DAY = [null, ['SETUP', 'Build your network', 'ตั้งชื่อทีม เลือก 12 Sub-regions ครบ 6 ภูมิภาค; เริ่มจัด HQ 16 คนได้ทันที'], ['PEOPLE + PROCESS', 'Deploy & connect', 'ลากคนลง Site, เลือก Process Add-on / OT, ลงทุน Training หรือเปิดพื้นที่'], ['TECHNOLOGY', 'Digital advantage', 'ใช้เงินต้นวันลงทุนเครื่องมือ; วางแผนและปรับคนต่อได้'], ['SCALE UP', 'Manage growing demand', 'งานเพิ่มและหลาย Skill · เติม HQ ที่ว่าง'], ['OPERATIONS', 'Maintain the network', 'ติดตามงานค้าง จัดคนและลงทุนตามความจำเป็น'], ['CHALLENGE', 'Surprise wheel', 'หมุนวงล้อก่อนจัดแผนวันนี้'], ['FINALE', 'Deliver the outcome', 'ปิดงานให้มากที่สุดและรักษาเงินสด']];
    const H = 9, ADMIN = 3, BASE = 1200, MULTI = 1600, TRAIN = 20000, OPEN = 30000, START = 50000, KM = 5, PRICE = { MED: 1000, LAB: 1000, EHS: 1000, TES: 1000 }, DAILY = [0, 160, 192, 252, 288, 340, 380, 420];
    const MODELS = { standard: { name: 'Separate Visits', fee: 0, desc: 'ค่าเดินทางปกติ 5 บาท/กม. ไม่มี boost' }, grid: { name: 'One Time Grid', fee: 180, desc: '+25% อัตราทำงาน เมื่อมี ≥2 Skill ใน Site หรือมีแผนบริการ Site ใกล้ ≤100 กม.' }, hub: { name: 'Regional Hub', fee: 120, desc: 'ลดค่าเดินทาง 35% เมื่ออยู่ภูมิภาคเดียวกันและ ≤200 กม.' }, repair: { name: 'NSP + Repair Center', fee: 300, desc: 'บริการศูนย์ซ่อมแบบ Outsource ปิดงาน TES ได้ทันที ไม่ต้องส่ง HQ Staff · คิดค่าบริการต่อเครื่อง' } };
    const TOOLS = [{ id: 'smartplus', name: 'Nsmartplus', cost: 120000, daily: 3000, desc: 'เพิ่มอัตราทำงาน +35% ทุก Skill' }, { id: 'schedule', name: 'Smart Booking', cost: 100000, daily: 1800, desc: 'ลด Admin 1.5 ชม./คน/วัน · ใบเสนอราคาอัตโนมัติ +10% รายได้ · เปิด Auto Plan' }, { id: 'billing', name: 'AI Billing', cost: 160000, daily: 2800, desc: 'ลด Admin 2 ชม./คน/วัน' }, { id: 'ev', name: 'Car Booking / EV Cost', cost: 130000, daily: 1500, desc: 'ลดค่าเดินทาง 35%' }, { id: 'cert', name: 'Ncertificate Digital Report', cost: 220000, daily: 3500, desc: 'ลด Admin 3 ชม./คน/วัน' }, { id: 'mobile', name: 'N Mobile', cost: 110000, daily: 1200, desc: 'ลดค่าเดินทางในภูมิภาคเดียวกัน 20%' }];
    TOOLS.push({id:'cesai',name:'CES AI',cost:CFG.cesAI.cost,daily:CFG.cesAI.daily,desc:'เพิ่ม Capacity +'+Math.round(CFG.cesAI.boost*100)+'% ทุก Skill'},{id:'labmanagement',name:'Lab Management',cost:CFG.labManagement.cost,daily:CFG.labManagement.daily,desc:'LAB + EHS Capacity +'+Math.round(CFG.labManagement.boost*100)+'% · งานคู่ LAB/EHS Site เดียวกัน รายได้ ×'+CFG.labManagement.pairedRevenue});
    const EVENTS = [{ id: 'sick', name: 'Staff sick', desc: 'HQ 2 คน (MED-HQ 1 และ LAB-HQ 1) ลาป่วย 1 วัน ยังจ่ายค่าแรง' }, { id: 'repair', name: 'Equipment breakdown', desc: 'เพิ่มงานซ่อม TES 10 เครื่อง ส่งกลับ HQ หรือศูนย์ NSP + Repair Center' }, { id: 'blackout', name: 'Power outage', desc: 'Site ที่มีงานค้างมากที่สุดปิดทำงานวันนี้; ไม่เสียงาน แต่เสียเวลา' }, { id: 'urgent', name: 'Urgent customer', desc: 'เพิ่ม MED 10 + LAB 10 เครื่อง ต้องส่งวันนี้' }, { id: 'traffic', name: 'Travel disruption', desc: 'ความเร็วเดินทางลด 30% วันนี้' }, { id: 'extension', name: 'Deadline shortened', desc: 'งานค้างใน Site เป้าหมายต้องส่งภายในวันนี้' }, { id: 'surge', name: 'Extra workload', desc: 'เพิ่ม EHS 10 + TES 10 เครื่อง ครบกำหนดวันถัดไป' }];
    const clone = x => JSON.parse(JSON.stringify(x)), sum = (a, f) => a.reduce((n, v) => n + f(v), 0), clamp = (n, a, b) => Math.max(a, Math.min(b, n)), wage = s => s.type==='PT'?CFG.pt.fee:s.skills.length >= 3 ? 2000 : s.skills.length > 1 ? MULTI : BASE, capacity = s => s.type==='PT'?CFG.pt.capacity:s.skills.length >= 3 ? 36 : s.skills.length > 1 ? 30 : 20;
    function hash(s) { let h = 2166136261; for (const c of String(s)) {
        h ^= c.charCodeAt(0);
        h = Math.imul(h, 16777619);
    } return h >>> 0; }
    function random(seed) { let x = hash(seed) || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) / 4294967296; }; }
    function dist(a, b) { if (!a || !b)
        return 0; let rad = x => x * Math.PI / 180, la = rad(b.lat - a.lat), lo = rad(b.lon - a.lon), z = Math.sin(la / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(lo / 2) ** 2; return Math.round(6371 * 2 * Math.asin(Math.sqrt(clamp(z, 0, 1))) * 1.22 * 10) / 10; }
    function fresh(id, seed = 'CES2027') { return { id, seed, name: 'Team ' + String(id).padStart(2, '0'), members: '', day: 1, started: false, cash: START, active: [], staff: [], jobs: [], assign: {}, models: {}, plugins: {}, tools: [], training: [], expenses: [], events: {}, history: [], priority: 'deadline', baseline: null, rev: 0 }; }
    function assert(ok, msg) { if (!ok)
        throw Error(msg); }
    function person(id, name, type, skill, home) { let p = byId(home); return { id, name, type, skills: [skill], home, loc: home, lat: p.lat, lon: p.lon, region: p.region, lastDest: null }; }
    function validateSites(ids) { return Array.isArray(ids) && ids.length === 12 && new Set(ids).size === 12 && ids.every(id => sites.some(s => s.id === id)) && Object.keys(REG).every(r => ids.some(id => byId(id).region === r)); }
    function setup(t, a) { assert(!t.started, 'ทีมเริ่มแล้ว'); assert(validateSites(a.sites), 'เลือก 12 Sub-regions และครบ 6 ภูมิภาค'); assert(typeof a.name === 'string' && a.name.trim() && a.name.length <= 60, 'กรอกชื่อทีม'); assert(Array.isArray(a.members) && a.members.length>=1 && a.members.length<=20 && a.members.every(n=>typeof n==='string'&&n.trim()&&n.length<=60), 'เพิ่มรายชื่อ Management Team ทีละคน'); t.name = a.name.trim(); t.memberList = a.members.map(n=>n.trim()); t.members = t.memberList.join(', '); t.active = [...a.sites].sort((a, b) => sites.findIndex(x => x.id === a) - sites.findIndex(x => x.id === b)); let counts = {}; t.staff = SK.flatMap(k=>Array(4).fill(k)).map((k, i) => person('H' + (i + 1), `${k}-HQ ${counts[k] = (counts[k] || 0) + 1}`, 'HQ', k, 'HQ')); t.started = true; release(t); defaultPlan(t); t.baseline = summary(simulate(t)); }
    function distribute(total, ids, rng) { let weights = ids.map(id => .6 + rng() * 1.4), w = sum(weights, x => x), out = weights.map(x => Math.floor(x / w * total)), left = total - sum(out, x => x); for (let i = 0; i < left; i++)
        out[i % out.length]++; return out; }
    function addJob(t, site, skill, qty, due, extra = {}) { var _a; if (qty <= 0)
        return; let id = 'D' + t.day + '-' + String(t.jobs.length + 1).padStart(3, '0'); t.jobs.push(Object.assign({ id, site, origin: site, skill, qty, done: 0, day: t.day, due, price: PRICE[skill], branch: 1 + hash(id) % Math.max(1, ((_a = byId(site)) === null || _a === void 0 ? void 0 : _a.branches) || 1) }, extra)); }
    function release(t) {
        // Common workload slots: independent of results, team ID, and province names.
        // Distance is a strategic choice, not an extra random workload penalty.
        const count=Math.min(t.active.length,[0,9,9,10,10,11,12,12][t.day]);
        const ordered=t.active.slice().sort((a,b)=>dist(HQ,byId(a))-dist(HQ,byId(b))||a.localeCompare(b));
        const offset=t.day<=2?0:((t.day-2)*2)%ordered.length;
        const order=ordered.slice(offset).concat(ordered.slice(0,offset)).slice(0,count);
        order.forEach((id,i)=>{
            const qty=Math.floor(DAILY[t.day]/count)+(i<DAILY[t.day]%count?1:0);
            const parts=t.day<=2?2:t.day<=4?2:3;
            for(let j=0;j<parts;j++){
                const units=Math.floor(qty/parts)+(j<qty%parts?1:0);
                const skill=SK[(i+j+t.day-1)%SK.length];
                const due=Math.min(7,t.day+(i<2&&j===0?0:t.day<=2?2:1+(i+j)%2));
                addJob(t,id,skill,units,due);
            }
        });
    }
    // Tomorrow: existing backlog only, without any new demand or additional staff.
    function nextCoverage(t,r){
        if(t.day>=7)return {};
        let next=clone(t);next.day++;next.jobs=clone(r.jobs);next.staff=clone(r.staff).filter(x=>x.type!=='PT');
        for(const tr of next.training){const st=next.staff.find(x=>x.id===tr.id);if(st&&!st.skills.includes(tr.skill))st.skills.push(tr.skill);}
        next.training=[];next.expenses=[];next.cash=r.cash;if(next.day===6&&!next.events[6])next.events[6]={id:'none',target:null};defaultPlan(next);
        const tomorrow=simulate(next),out={};
        for(const id of t.active){out[id]={};for(const k of SK){const jobs=r.jobs.filter(j=>j.site===id&&j.skill===k&&j.done<j.qty);const left=sum(jobs,j=>j.qty-j.done);if(!left)continue;const ids=new Set(jobs.map(j=>j.id));const remain=sum(tomorrow.jobs.filter(j=>ids.has(j.id)),j=>j.qty-j.done);const staff=tomorrow.rows.filter(x=>x.planned===id&&x.skills.includes(k)&&x.type==='HQ');out[id][k]={left,covered:left-remain,remaining:remain,staff:staff.map(x=>x.name),arriving:r.rows.filter(x=>x.planned===id&&x.skills.includes(k)&&(x.to==='TRANSIT'||x.travelOnly)).map(x=>({name:x.name,eta:x.etaDay||t.day+1}))};}}
        return out;
    }
    // Rank actual overdue/due-today outstanding sites; highlight only two priorities.
    function urgentSites(t,r){return Object.values(r.buckets).filter(b=>b.late>0).sort((a,b)=>b.late-a.late||a.id.localeCompare(b.id)).slice(0,2).map(b=>b.id);}
    const has = (t, id) => t.tools.includes(id);
    const sick = (t, s) => { var _a; return ((_a = t.events[t.day]) === null || _a === void 0 ? void 0 : _a.id) === 'sick' && ['H1', 'H5'].includes(s.id); };
    const training = (t, s) => t.training.some(x => x.id === s.id);
    const openJobs = t => t.jobs.filter(j => j.done < j.qty);
    const openAt = (t, id) => openJobs(t).filter(j => j.site === id);
    const isOpen = (t, id) => t.active.includes(id) || id === 'RC' || repairSites(t).includes(id);
    const match = (t,s,id)=>openAt(t,id).some(j=>s.skills.includes(j.skill)) || (s.skills.includes('TES')&&id.startsWith('RC-')&&repairSites(t).includes(id));
    function missionSite(t,s){if(!s)return null; if(s.loc==='TRANSIT'&&s.lastDest)return s.lastDest; return s.mission&&t.jobs.some(j=>s.mission.jobs.includes(j.id)&&s.skills.includes(j.skill)&&j.done<j.qty)&&!(s.mission.workDays>=CFG.missionMaxDays)?s.mission.site:null;}
    function locked(t,s){return !!missionSite(t,s);}
    function eventFor(t) { return EVENTS[Math.floor(random(t.seed + '-wheel-' + t.day)() * EVENTS.length)]; }
    function spin(t) { assert(t.day===6 && !t.events[t.day], 'วันนี้ไม่มีวงล้อหรือหมุนแล้ว'); let e = eventFor(t), target = [...t.active].sort((a, b) => sum(openAt(t, b), j => j.qty - j.done) - sum(openAt(t, a), j => j.qty - j.done) || a.localeCompare(b))[0]; t.events[t.day] = { id: e.id, target }; if (e.id === 'repair') {
        addJob(t, 'RC', 'TES', 10, Math.min(7, t.day + 1), { origin: target, repair: true, shipDay: t.day, shipCost: Math.round(dist(byId(target), REPAIR) * KM) });
    } if (e.id === 'urgent' || e.id === 'surge') {
        let ks = e.id === 'urgent' ? ['MED', 'LAB'] : ['EHS', 'TES'];
        ks.forEach(k => addJob(t, target, k, 10, Math.min(7, t.day + (e.id === 'urgent' ? 0 : 1))));
    } if (e.id === 'extension')
        t.jobs.forEach(j => { if (j.site===target && j.done < j.qty && j.due > t.day)
            j.due = t.day; }); for (let s of t.staff) {
        if (sick(t, s) || e.id === 'blackout' && t.assign[s.id] === target)
            delete t.assign[s.id];
    } t.baseline = summary(simulate(t)); }
    function defaultPlan(t) { var _a; t.assign = {}; for (let s of t.staff) {
        let dest = s.type==='PT'?s.home:missionSite(t,s)||s.loc;
        if (!sick(t, s) && isOpen(t, dest) && (missionSite(t,s)===dest||match(t, s, dest)) && !(((_a = t.events[t.day]) === null || _a === void 0 ? void 0 : _a.id) === 'blackout' && t.events[t.day].target === dest))
            t.assign[s.id] = dest;
    } }
    function canAssign(t, s, id) { var _a; if(s&&s.type==='PT'&&id!==s.home)return 'PT ประจำ Site วันนี้'; if (!s || !isOpen(t, id))
        return 'Site ยังไม่เปิด'; if(missionSite(t,s)&&missionSite(t,s)!==id)return 'ติดภารกิจเดิม / ต้องปิดงานก่อนโยก'; if (t.day===6 && !t.events[t.day]) return 'หมุนวงล้อก่อนจัดแผน'; if (sick(t, s))
        return 'พนักงานลาป่วย'; if (training(t, s))
        return 'Training เต็มวัน'; if (((_a = t.events[t.day]) === null || _a === void 0 ? void 0 : _a.id) === 'blackout' && (t.events[t.day].target === id || 'RC-'+t.events[t.day].target === id))
        return 'Site ไฟดับวันนี้'; if (!match(t, s, id)&&missionSite(t,s)!==id)
        return 'Skill ไม่ตรงกับงานค้าง'; return ''; }
    function investTotal(t) { return sum(t.expenses, x => x.cost) + sum(t.training, () => TRAIN); }
    function afford(t, c) { assert(t.cash - investTotal(t) - CFG.pt.fee*t.staff.filter(s=>s.type==='PT').length >= c, 'เงินสดต้นวันไม่พอ (ไม่ใช้รายได้ที่ยังไม่ยืนยัน)'); }
    function summary(r) { return { revenue: r.revenue, cost: r.cost, net: r.net, units: r.units, remaining: r.remaining, util: r.util, closed: r.closed, late: r.late, unassigned: r.unassigned, km: r.km }; }
    function simulate(t,withoutRepair=null) {
        var _a, _b, _c;
        t=Object.assign({},t,{assign:Object.assign({},t.assign)});
        let staff = clone(t.staff), jobs = clone(t.jobs), jobBefore={}, rows = [], buckets = {}, event = t.events[t.day] || {}, out = { revenue: 0, wage: 0, travelCost: 0, modelCost: 0, investment: 0, shipping: 0, work: 0, km: 0, units: 0, closed: 0, closedUnits: 0, onTime: 0, lead: 0, standby: 0, unassigned: 0, paid: staff.length * H };
        function bucket(id) { var _a; return (_a = buckets[id]) !== null && _a !== void 0 ? _a : (buckets[id] = { id, before: 0, after: 0, full: 0, completed: 0, people: 0, planned: 0, work: 0, paid: 0, revenue: 0, wage: 0, travel: 0, model: 0, invest: 0, shipping: 0, units: 0, closed: 0, late: 0, staff: [] }); }
        ['HQ', ...t.active, 'RC', ...repairSites(t)].forEach(bucket);
        for (let j of jobs) {
            jobBefore[j.id]=j.done;let b = bucket(j.site);
            b.full += j.qty;
            b.before += j.qty - j.done;
            if (j.repair && j.shipDay === t.day) {
                b.shipping += j.shipCost || 0;
                out.shipping += j.shipCost || 0;
            }
        }
        for (let x of t.expenses) {
            bucket(x.site || 'HQ').invest += x.cost;
            out.investment += x.cost;
        }
        for (let x of t.training) {
            bucket(((_a = t.staff.find(s => s.id === x.id)) === null || _a === void 0 ? void 0 : _a.loc) === 'TRANSIT' ? 'HQ' : ((_b = t.staff.find(s => s.id === x.id)) === null || _b === void 0 ? void 0 : _b.loc) || 'HQ').invest += TRAIN;
            out.investment += TRAIN;
        }
        for (let id of t.active) {
            for(const k of plugins(t,id)){if(k==='ot'||k==='repair'||!pluginReady(t,id,k))continue;let z=byId(id),dest=k==='repair'?'RC-'+id:id;let count=t.staff.filter(st=>t.assign[st.id]===dest&&!canAssign(t,st,dest)&&dist(st,byId(dest))/(event.id==='traffic'?56:80)<H&&(k!=='hub'||st.region===z.region&&dist(st,z)>0&&dist(st,z)<=200)&&(k!=='repair'||st.skills.includes('TES'))).length;let fee=MODELS[k].fee*count;bucket(id).model+=fee;out.modelCost+=fee;}
        }
        // NSP is an outsourced repair service: close TES orders immediately, charge per unit, no HQ man-hours.
        for(const id of t.active){if(withoutRepair===id||!plugins(t,id).includes('repair')||!pluginReady(t,id,'repair'))continue;
            for(const j of jobs.filter(x=>x.done<x.qty&&x.skill==='TES'&&(x.site===id||x.site==='RC-'+id||(x.site==='RC'&&x.origin===id&&x.shipDay===t.day)))){
                const b=bucket(j.site),u=j.qty-j.done,fee=u*(CFG.repairFeePerUnit||300);
                // Keep original job identity/site so progress and SLA remain consistent.
                if(j.site==='RC'&&j.shipDay===t.day){const saved=j.shipCost||0;b.shipping-=saved;out.shipping-=saved;j.shipCost=0;}
                b.model+=fee;out.modelCost+=fee;b.units+=u;out.units+=u;j.done=j.qty;j.closedDay=t.day;
                j.revenue=Math.round(j.qty*j.price*(has(t,'schedule')?(CFG.smartBooking?.revenueMultiplier||1.1):1)*(t.day<=j.due?1:.85));
                b.revenue+=j.revenue;b.closed++;out.revenue+=j.revenue;out.closed++;out.closedUnits+=j.qty;out.onTime+=t.day<=j.due?j.qty:0;out.lead+=j.qty*(t.day-j.day+1);
            }
        }
        let planGroups = {};
        for (let s of staff) {
            let id = t.assign[s.id];
            if (id && !canAssign(t, s, id))
                ((_c = planGroups[id]) !== null && _c !== void 0 ? _c : (planGroups[id] = [])).push(s);
        }
        for (let s of staff) {
            let from = s.loc, origin = from === 'TRANSIT' ? 'HQ' : from, id = t.assign[s.id], valid = id && !canAssign(t, s, id), target = valid ? id : origin, b = bucket(target), rec = { id: s.id, name: s.name, skills: [...s.skills], type: s.type, from, to: from, planned: valid ? id : null, fromLat: s.lat, fromLon: s.lon, wage: wage(s), km: 0, travel: 0, travelCost: 0, admin: 0, work: 0, units: 0, status: 'Standby' };
            out.wage += rec.wage;
            b.wage += rec.wage;
            b.paid += H;
            if (valid)
                b.planned++;
            if (sick(t, s) || training(t, s) || !valid) {
                rec.status = sick(t, s) ? 'Sick leave' : training(t, s) ? 'Training 9h' : 'Standby';
                if (!training(t, s)) {
                    out.standby += rec.wage;
                    if (!sick(t, s))
                        out.unassigned++;
                }
                b.staff.push(s.id);
                if (from !== 'TRANSIT')
                    b.people++;
                rows.push(rec);
                continue;
            }
            if(!missionSite(t,s))s.mission={site:id,jobs:openAt(t,id).filter(j=>s.skills.includes(j.skill)).map(j=>j.id),workDays:0};
            let z = byId(id), model = id.startsWith('RC-') ? 'repair' : 'standard', activePlugins=plugins(t,id).filter(k=>pluginReady(t,id,k)), overtime=activePlugins.includes('ot') || (id.startsWith('RC-') && plugins(t,id.slice(3)).includes('ot')), distance = dist(s, z), speed = event.id === 'traffic' ? 56 : 80, travel = Math.min(H, distance / speed), covered = Math.min(distance, travel * speed), factor = 1;
            if (activePlugins.includes('hub') && s.region === z.region && distance <= 200)
                factor *= .65;
            if (has(t, 'ev'))
                factor *= .65;
            if (has(t, 'mobile') && s.region === z.region)
                factor *= .8;
            rec.km = covered;
            rec.travel = travel;
            rec.travelCost = Math.round(covered * KM * factor);
            out.km += covered;
            out.travelCost += rec.travelCost;
            b.travel += rec.travelCost;
            let f = distance ? covered / distance : 1;
            s.lat += (z.lat - s.lat) * f;
            s.lon += (z.lon - s.lon) * f;
            s.lastDest = id;
            if (travel >= H && covered < distance - 0.01) {
                s.loc = 'TRANSIT';
                rec.to = 'TRANSIT';
                rec.etaDay=t.day+Math.floor(Math.max(0,distance-covered+ADMIN*speed)/(speed*H))+1;rec.status = 'In transit';
                rows.push(rec);
                continue;
            }
            s.loc = id;
            s.region = z.region;
            s.lat = z.lat;
            s.lon = z.lon;
            rec.to = id;
            b.people++;
            b.staff.push(s.id);
            let admin = Math.max(0, ADMIN - (has(t, 'schedule') ? 1.5 : 0) - (has(t, 'billing') ? 2 : 0) - (has(t, 'cert') ? 3 : 0));
            rec.admin = Math.min(admin, Math.max(0, H - travel));
            let regular = Math.max(0, H - travel - rec.admin), available = regular + (overtime&&travel<H ? otHours(t,id.startsWith('RC-')?id.slice(3):id):0), base = capacity(s), maxUnits = base * 2;
            let mixed = new Set((planGroups[id] || []).flatMap(x => x.skills)).size >= 2 && new Set(openAt(t, id).map(j => j.skill)).size >= 2;
            let nearby = t.active.some(x => x !== id && (planGroups[x] || []).length && dist(z, byId(x)) <= 100);
            let bonus = 1 + (has(t, 'smartplus') ? .35 : 0) + (has(t,'cesai')?CFG.cesAI.boost:0) + (activePlugins.includes('grid') && (mixed || nearby) ? .25 : 0);
            const paired=has(t,'labmanagement')&&['LAB','EHS'].every(k=>openAt(t,id).some(j=>j.skill===k));
            const skillTime=available/s.skills.length, skillHours={}, skillUnits={}; rec.skillUnits=skillUnits;
            let q = jobs.filter(j => j.site === id && j.done < j.qty && s.skills.includes(j.skill)).sort((a, b) => t.priority === 'revenue' ? b.price - a.price || a.due - b.due || a.id.localeCompare(b.id) : a.due - b.due || (a.qty - a.done) - (b.qty - b.done) || a.id.localeCompare(b.id));
            for (let j of q) {
                let rate = base / 6 * Math.min(2,bonus+(has(t,'labmanagement')&&['LAB','EHS'].includes(j.skill)?CFG.labManagement.boost:0)) * (j.repair && model === 'repair' && id!=='RC-'+withoutRepair ? 1.4 : 1), u = Math.min(j.qty - j.done, Math.floor(Math.min(available,Math.max(0,skillTime-(skillHours[j.skill]||0))) * rate + 1e-8), Math.floor(maxUnits/s.skills.length)-(skillUnits[j.skill]||0));
                if (u <= 0)
                    continue;
                let hours = u / rate;
                available -= hours; skillHours[j.skill]=(skillHours[j.skill]||0)+hours; skillUnits[j.skill]=(skillUnits[j.skill]||0)+u;
                rec.work += hours;
                rec.units += u;
                j.done += u;
                b.units += u;
                out.units += u;
                if (j.done === j.qty && !j.closedDay) {
                    j.closedDay = t.day;
                    j.revenue = Math.round(j.qty * j.price * (has(t,'schedule')?(CFG.smartBooking?.revenueMultiplier||1.1):1) * (paired&&['LAB','EHS'].includes(j.skill)?CFG.labManagement.pairedRevenue:1) * (t.day <= j.due ? 1 : .85));
                    out.revenue += j.revenue;
                    out.closed++;
                    out.closedUnits += j.qty;
                    out.onTime += t.day <= j.due ? j.qty : 0;
                    out.lead += j.qty * (t.day - j.day + 1);
                    b.revenue += j.revenue;
                    b.closed++;
                }
            }
            rec.ot=Math.max(0,rec.work-regular);rec.otCost=Math.round(rec.ot*wage(s)/H*OT_MULT);rec.wage+=rec.otCost;out.wage+=rec.otCost;b.wage+=rec.otCost;out.paid+=rec.ot;b.paid+=rec.ot;
            rec.status = rec.units ? 'ทำ ' + rec.units + ' เครื่อง' : (travel>0&&regular===0&&!overtime)?'เดินทางเต็มวัน / เริ่มงานวันถัดไป':s.skills.includes('TES')&&(activePlugins.includes('grid')||activePlugins.includes('hub')||id.startsWith('RC-'))?'TES support / พร้อมบริการ':'ถึง Site / ไม่มีงานที่เหลือ';if(!rec.units&&travel>0&&regular===0&&!overtime){rec.etaDay=t.day+1;rec.travelOnly=true;}
            if (!rec.units && !rec.travel)
                out.standby += rec.wage;
            out.work += rec.work;
            b.work += rec.work;
            rows.push(rec);
        }
        for (let j of jobs) {
            let b = bucket(j.site);
            b.after += j.qty - j.done;
            b.completed += j.done;
            if (j.due <= t.day && j.done < j.qty)
                b.late += j.qty - j.done;
        }
        for (let b of Object.values(buckets)) {
            const here=rows.filter(x=>x.to===b.id&&x.to!=='TRANSIT');const planned=rows.filter(x=>x.planned===b.id);b.hq=here.filter(x=>x.type==='HQ').length;b.plannedHQ=planned.filter(x=>x.type==='HQ').length;b.transit=planned.filter(x=>x.to==='TRANSIT'||x.travelOnly).length;b.zero=planned.filter(x=>!x.units&&x.to!=='TRANSIT'&&!x.travelOnly&&!x.status.startsWith('TES support')).length;b.productivity=planned.length?b.units/planned.length:0;
            b.skills=SK.map(k=>{const js=jobs.filter(j=>j.site===b.id&&j.skill===k);return {skill:k,full:sum(js,j=>j.qty),done:sum(js,j=>j.done),today:sum(js,j=>j.done-jobBefore[j.id])};}).filter(g=>g.full);
            b.cost = b.wage + b.travel + b.model + b.invest + b.shipping;
            b.net = b.revenue - b.cost;
            b.util = b.paid ? 100 * b.work / b.paid : 0;
        }
        for(const st of staff){const row=rows.find(x=>x.id===st.id);if(st.mission&&row?.units>0)st.mission.workDays=(st.mission.workDays||0)+1;if(st.loc!=='TRANSIT'&&st.mission&&(!jobs.some(j=>st.mission.jobs.includes(j.id)&&st.skills.includes(j.skill)&&j.done<j.qty)||st.mission.workDays>=CFG.missionMaxDays))delete st.mission;}
        const techOperating=sum(TOOLS.filter(x=>has(t,x.id)),x=>x.daily||0);bucket('HQ').model+=techOperating;bucket('HQ').cost+=techOperating;bucket('HQ').net-=techOperating;out.modelCost+=techOperating;out.techOperating=techOperating;out.operating=out.wage+out.travelCost+out.modelCost+out.shipping;
        out.cost = out.wage + out.travelCost + out.modelCost + out.investment + out.shipping;
        out.net = out.revenue - out.cost;
        out.cash = t.cash + out.net;
        out.util = out.paid ? 100 * out.work / out.paid : 0;
        out.remaining = sum(jobs, j => j.qty - j.done);
        out.late = sum(jobs.filter(j => j.due <= t.day), j => j.qty - j.done);
        out.lateOrders = jobs.filter(j => j.due <= t.day && j.done < j.qty).length;
        out.full = sum(jobs, j => j.qty);
        out.completed = sum(jobs, j => j.done);
        out.assigned = rows.filter(x => x.planned).length;
        out.zeroWork = rows.filter(x => x.planned && !x.units).length;
        out.staffCount = staff.length;
        return Object.assign(Object.assign({}, out), { jobs, staff, rows, buckets });
    }
    function compareInvestment(t,kind,id,key){
        let on=clone(t),off=clone(t), active=kind==='tool'?has(t,key):plugins(t,id).includes(key);
        if(kind==='tool'){const tool=TOOLS.find(x=>x.id===key);assert(tool,'Unknown tool');on.tools=[...new Set([...on.tools,key])];off.tools=off.tools.filter(x=>x!==key);on.expenses=on.expenses.filter(x=>x.toolId!==key);off.expenses=off.expenses.filter(x=>x.toolId!==key);}
        else {for(const [state,enable] of [[on,true],[off,false]]){state.plugins=state.plugins||{};state.plugins[id]=plugins(state,id).filter(x=>x!==key);if(enable)state.plugins[id].push(key);state.models[id]='standard';}}
        // Repair routing is held constant; removing the center with jobs/assigned staff is not a valid counterfactual.
        const repair=kind==='process'&&key==='repair';
        if(repair&&!active&&!repairJobs(t,id).length)return {active,units:0,remaining:0,travelSaving:0,adminSaving:0,costSaving:0,revenue:0,net:0,fee:0,closed:0};
        const a=repair?simulate(on,id):simulate(off),b=simulate(on), diff=(x,y)=>Math.round((x-y)*10)/10;
        const totalAdmin=r=>sum(r.rows,x=>x.admin||0);
        return {active,before:{units:a.units,revenue:a.revenue,cost:a.operating,net:a.revenue-a.operating},after:{units:b.units,revenue:b.revenue,cost:b.operating,net:b.revenue-b.operating},units:diff(b.units,a.units),remaining:diff(a.remaining,b.remaining),travelSaving:diff(a.travelCost,b.travelCost),adminSaving:diff(totalAdmin(a),totalAdmin(b)),costSaving:diff(a.cost,b.cost),revenue:diff(b.revenue,a.revenue),net:diff(b.net,a.net),fee:kind==='tool'?TOOLS.find(x=>x.id===key).cost:diff(b.modelCost,a.modelCost),closed:diff(b.closed,a.closed)};
    }
    function investmentSummary(t,r){const off=clone(t);off.tools=[];off.expenses=off.expenses.filter(x=>!x.toolId);for(const id of off.active){off.plugins=off.plugins||{};off.plugins[id]=[];off.models[id]='standard';}const base=simulate(off);return {closed:r.closed-base.closed,costSaving:(base.cost-base.investment)-(r.cost-r.investment),units:r.units-base.units,travelSaving:base.travelCost-r.travelCost,adminSaving:sum(base.rows,x=>x.admin||0)-sum(r.rows,x=>x.admin||0),revenue:r.revenue-base.revenue,operatingNet:(r.net+r.investment)-(base.net+base.investment),site:Object.fromEntries(t.active.map(id=>[id,{units:(r.buckets[id]?.units||0)-(base.buckets[id]?.units||0),travelSaving:(base.buckets[id]?.travel||0)-(r.buckets[id]?.travel||0),costSaving:((base.buckets[id]?.cost||0)-(base.buckets[id]?.invest||0))-((r.buckets[id]?.cost||0)-(r.buckets[id]?.invest||0)),net:((r.buckets[id]?.net||0)+(r.buckets[id]?.invest||0))-((base.buckets[id]?.net||0)+(base.buckets[id]?.invest||0))}]))};}
    function futureValue(t,r){if(t.day>=7)return 0;let used={};return sum(r.rows.filter(x=>x.type==='HQ'&&(x.to==='TRANSIT'||x.travelOnly)&&x.planned),x=>{let key=x.planned+':'+x.skills.join('/'),qty=sum(r.jobs.filter(j=>j.site===x.planned&&x.skills.includes(j.skill)),j=>j.qty-j.done);let n=Math.min(20,Math.max(0,qty-(used[key]||0)));used[key]=(used[key]||0)+n;return n*650;});}
    function autoPlan(t) { assert(t.day!==6||t.events[t.day], 'หมุนวงล้อก่อน'); defaultPlan(t); for (let s of t.staff) {
        if (s.type==='PT'||sick(t, s) || training(t, s)||locked(t,s))
            continue;
        let current = simulate(t), best = t.assign[s.id], val = current.net + current.units * 400 - current.late * 200 + futureValue(t,current);
        for (let id of [...t.active, 'RC', ...repairSites(t)]) {
            if (canAssign(t, s, id))
                continue;
            let temp = Object.assign(Object.assign({}, t), { assign: Object.assign(Object.assign({}, t.assign), { [s.id]: id }) }), r = simulate(temp), v = r.net + r.units * 400 - r.late * 200 + futureValue(temp,r);
            if (v > val) {
                val = v;
                best = id;
            }
        }
        if (best)
            t.assign[s.id] = best;
        else
            delete t.assign[s.id];
    } }
    function apply(state, a) { let t = clone(state); assert(a && typeof a.type === 'string', 'Invalid action'); if (a.type === 'memberAdd') {
        assert(typeof a.name==='string'&&a.name.trim()&&a.name.trim().length<=60,'กรอกชื่อสมาชิก');
        let members=t.memberList||String(t.members||'').split(', ').filter(Boolean);let name=a.name.trim();if(!members.includes(name)){assert(members.length<20,'สูงสุด 20 คน');members.push(name);}t.memberList=members;t.members=members.join(', ');return t;
    } if (a.type === 'setup') {
        a=Object.assign({},a,{members:[...new Set([...(t.memberList||[]),...(Array.isArray(a.members)?a.members:[])])]});setup(t, a);
        return t;
    } assert(t.started && t.day <= 7, 'เกมยังไม่เริ่มหรือจบแล้ว');assert(t.active.every(id=>sites.some(z=>z.id===id)),'เครือข่ายเดิมมี Site ที่ยกเลิกแล้ว กรุณา Reset Game ก่อนเล่น'); let wheel = t.day===6 && !t.events[t.day]; if (a.type === 'spin') {
        spin(t);
        return t;
    } assert(!wheel, 'หมุนวงล้อก่อนวางแผน'); let s = t.staff.find(x => x.id === a.id); switch (a.type) {
        case 'hirePT': {
            assert(t.day>=2&&t.active.includes(a.site)&&SK.includes(a.skill),'เลือก Site และ Skill ตั้งแต่ Day 2');
            assert(t.staff.filter(x=>x.type==='PT').length<CFG.pt.maxPerDay,'PT เต็มโควตาวันนี้');
            assert(openAt(t,a.site).some(j=>j.skill===a.skill),'ไม่มีงาน Skill นี้');
            assert(t.cash-investTotal(t)>=CFG.pt.fee*(t.staff.filter(x=>x.type==='PT').length+1),'เงินสดต้นวันไม่พอสำหรับ PT');
            let n=1;while(t.staff.some(x=>x.id==='PT'+n))n++;const pt=person('PT'+n,a.skill+'-PT '+n,'PT',a.skill,a.site);t.staff.push(pt);t.assign[pt.id]=a.site;break;
        }
        case 'cancelPT': assert(s&&s.type==='PT','ไม่พบ PT');t.staff=t.staff.filter(x=>x.id!==a.id);delete t.assign[a.id];break;
        case 'assign': {
            assert(s&&s.type==='HQ','เลือกพนักงาน HQ');let e = canAssign(t, s, a.site);
            assert(!e, e);
            t.assign[s.id] = a.site;
            break;
        }
        case 'unassign':
            assert(s&&s.type==='HQ'&&!locked(t,s), 'HQ ติดภารกิจเดิม ยังยกเลิกไม่ได้');
            delete t.assign[s.id];
            break;
        case 'rename':
            assert(s && typeof a.name === 'string' && a.name.trim() && a.name.length <= 50, 'ชื่อไม่ถูกต้อง');
            s.name = a.name.trim();
            break;
        case 'autoDemo':
            autoPlan(t);
            break;
        case 'auto':
            assert(has(t,'schedule'),'ต้องลงทุน Smart Booking ก่อนใช้ Auto Plan');
            autoPlan(t);
            break;
        case 'resetAssignments':
            defaultPlan(t);
            break;
        case 'default':
            assert(t.day >= 1, 'ยังเปลี่ยนไม่ได้');
            defaultPlan(t);
            break;
        case 'priority':
            assert(['deadline', 'revenue'].includes(a.value), 'Invalid priority');
            t.priority = a.value;
            break;
        case 'train':
            assert(t.day >= 2 && s && s.type === 'HQ' && !locked(t,s) && !sick(t, s) && !training(t, s) && s.skills.length < 3 && SK.includes(a.skill) && !s.skills.includes(a.skill), 'ไม่ผ่านเงื่อนไข Training');
            afford(t, TRAIN);
            t.training.push({ id: s.id, skill: a.skill, priorSite:t.assign[s.id]||null });
            delete t.assign[s.id];
            break;
        case 'cancelTrain':
            assert(training(t, s || {}), 'ไม่มี Training');
            {const prior=t.training.find(x=>x.id===a.id);t.training=t.training.filter(x=>x.id!==a.id);if(prior.priorSite&&!canAssign(t,s,prior.priorSite))t.assign[s.id]=prior.priorSite;}
            break;
        case 'plugin': {
            assert(t.day>=2&&t.active.includes(a.site)&&['grid','hub','repair','ot'].includes(a.value)&&typeof a.enabled==='boolean','Process ยังไม่เปิด');
            if(a.value==='repair'&&!a.enabled)assert(!openJobs(t).some(j=>j.site==='RC-'+a.site)&&!t.staff.some(st=>st.loc==='RC-'+a.site),'ปิดศูนย์ไม่ได้: ยังมีงานหรือคนอยู่');
            if(a.enabled)assert(pluginPossible(t,a.site,a.value),'Site ยังไม่เข้าเงื่อนไข');if(a.value==='ot'&&a.enabled){const hours=Number(a.hours??t.otHours?.[a.site]??3);assert([1,2,3].includes(hours),'OT 1–3 ชั่วโมง');t.otHours=t.otHours||{};t.otHours[a.site]=hours;}let list=plugins(t,a.site).filter(k=>k!==a.value);if(a.enabled)list.push(a.value);t.plugins=t.plugins||{};t.plugins[a.site]=list;t.models[a.site]='standard';if(a.value==='repair'&&!a.enabled)for(const st of t.staff)if(t.assign[st.id]==='RC-'+a.site)delete t.assign[st.id];break;
        }
        case 'model':
            assert(t.day >= 2 && t.active.includes(a.site) && MODELS[a.value], 'Service model ยังไม่เปิด');
            assert(a.value === 'repair' || (!openJobs(t).some(j => j.repair && j.site === 'RC-'+a.site) && !t.staff.some(st=>st.loc==='RC-'+a.site)), 'ยังมีงานซ่อมหรือ Staff อยู่ที่ศูนย์ ต้องย้ายออกและปิดงานก่อนยกเลิก');
            t.plugins=t.plugins||{};delete t.plugins[a.site];t.models[a.site] = a.value; if(a.value!=='repair') for(const st of t.staff) if(t.assign[st.id]==='RC-'+a.site) delete t.assign[st.id];
            break;
        case 'open': {
            assert(t.day>=2&&t.day<7&&sites.some(x=>x.id===a.site)&&!t.active.includes(a.site)&&!t.expenses.some(x=>x.openSite===a.site),'เปิด Site ไม่ได้');
            afford(t,OPEN);t.expenses.push({site:'HQ',cost:OPEN,name:'Open site '+a.site,openSite:a.site});break;
        }
        case 'cancelOpen': {
            assert(t.expenses.some(x=>x.openSite===a.site),'ไม่มีแผนเปิด Site');t.expenses=t.expenses.filter(x=>x.openSite!==a.site);break;
        }
        case 'tool': {
            let tool = TOOLS.find(x => x.id === a.id);
            assert(t.day >= 3 && tool && !has(t, tool.id), 'เครื่องมือยังไม่เปิดหรือซื้อแล้ว');
            afford(t, tool.cost);
            t.tools.push(tool.id);
            t.expenses.push({ site: 'HQ', cost: tool.cost, name: tool.name, toolId:tool.id });
            break;
        }
        case 'removeTool': {
            const tool=TOOLS.find(x=>x.id===a.id); assert(tool&&has(t,a.id),'ไม่มีเครื่องมือนี้'); t.tools=t.tools.filter(x=>x!==a.id); const idx=t.expenses.findIndex(x=>x.toolId===a.id); if(idx>=0)t.expenses.splice(idx,1); break;
        }
        case 'routeRepair': {
            assert(t.day >= 2, 'ยังไม่เปิด');
            let j = t.jobs.find(x => x.id === a.id && x.repair && !x.done && x.day === t.day);
            assert(j && (a.site === 'RC' || repairSites(t).includes(a.site)), 'เลือกงานซ่อมใหม่และศูนย์ที่เปิดเท่านั้น');
            j.site = a.site;
            j.shipDay = t.day;
            j.shipCost = Math.round(dist(byId(j.origin), byId(a.site)) * KM);
            for (let s of t.staff)
                if (t.assign[s.id] && !locked(t,s) && !match(t, s, t.assign[s.id]))
                    delete t.assign[s.id];
            break;
        }
        case 'commit': {
            let r = simulate(t);
            let base = t.baseline || summary(r);const benefits=investmentSummary(t,r);
            t.history.push(Object.assign(Object.assign({ day: t.day }, summary(r)), { benefits:benefits,activeTools:t.tools.slice(),activePlugins:Object.fromEntries(t.active.map(id=>[id,plugins(t,id).slice()])),cash: r.cash, closedUnits: r.closedUnits, onTime: r.onTime, lead: r.lead, paid: r.paid, work: r.work, wage: r.wage, shipping: r.shipping, travelCost: r.travelCost, modelCost: r.modelCost, investment: r.investment, operating:r.operating,techOperating:r.techOperating, lateOrders: r.lateOrders, zeroWork: r.zeroWork, assigned: r.assigned, staffCount: r.staffCount, baseline: base, sites: Object.values(r.buckets).map(b => ({ id: b.id, before: b.before, after: b.after, units: b.units, people: b.people, hq:b.hq,plannedHQ:b.plannedHQ,transit:b.transit,zero:b.zero,productivity:b.productivity,skills:b.skills,revenue: b.revenue, cost: b.cost, net: b.net, late: b.late })), staffReview:r.rows.map(x=>({id:x.id,name:x.name,planned:x.planned,to:x.to,units:x.units,status:x.status,etaDay:x.etaDay||null,travelOnly:!!x.travelOnly})), routes: r.rows.filter(x => x.km).map(x => ({ id: x.id, from: x.from, to: x.to, planned: x.planned, km: x.km, cost: x.travelCost })) }));
            t.cash = r.cash;
            t.jobs = r.jobs;
            t.staff = r.staff.filter(x=>x.type!=='PT');
            for (let x of t.training) {
                let p = t.staff.find(s => s.id === x.id);
                p.skills.push(x.skill);
            }
            t.training = [];
            const opening=t.expenses.filter(x=>x.openSite).map(x=>x.openSite);
            for(const id of opening)t.active.push(id);
            t.expenses = [];
            t.day++;
            if (t.day <= 7) {
                
                release(t);
                defaultPlan(t);
                t.baseline = summary(simulate(t));
            }
            else
                t.assign = {};
            break;
        }
        default: throw Error('Unknown action');
    } return t; }
    function botRun(seed) {
        let t=fresh(5,seed); const chosen=['G18','G2','G3','G5','UN','UNE','US','EA','LS','WE','B1','B2'];
        t=apply(t,{type:'setup',name:'Team 05 · AI Benchmark',members:['Regional AI'],sites:chosen});
        const utility=(r,t)=>r.net+1400*r.units-950*r.late+300*r.closedUnits+(t?2*futureValue(t,r):0);
        function optimize(t,passes=2){autoPlan(t);for(let pass=0;pass<passes;pass++){let order=t.staff.slice().sort((a,b)=>capacity(b)-capacity(a)||a.id.localeCompare(b.id));for(const st of order){if(sick(t,st)||training(t,st)||locked(t,st))continue;let base=t.assign[st.id],best=base,bestVal=utility(simulate(t),t);for(const dest of [null,...t.active,'RC',...repairSites(t)]){if(dest&&canAssign(t,st,dest))continue;if(dest)t.assign[st.id]=dest;else delete t.assign[st.id];const v=utility(simulate(t),t);if(v>bestVal+0.01){best=dest;bestVal=v;}}if(best)t.assign[st.id]=best;else delete t.assign[st.id];}}}
        while(t.day<=7){if(t.day===6)t=apply(t,{type:'spin'});
          // Prioritize administrative savings where cash and remaining days justify cost.
          if(t.day===3||t.day===4){for(const id of ['cert','smartplus','schedule','billing']){if(has(t,'cert')&&['schedule','billing'].includes(id))continue;let tool=TOOLS.find(x=>x.id===id);if(!has(t,id)&&t.cash-investTotal(t)>=tool.cost+BASE*t.staff.length){let trial=apply(t,{type:'tool',id});autoPlan(trial);let gain=utility(simulate(trial))-utility(simulate(t));if(gain+(tool.cost)*(1-1/(8-t.day))>0)t=trial;}}}
          if(t.day===2){let needs=SK.map(k=>[k,sum(openJobs(t).filter(j=>j.skill===k),j=>j.qty-j.done)-sum(t.staff.filter(s=>s.skills.includes(k)),capacity)]).sort((a,b)=>b[1]-a[1]);for(const st of t.staff.filter(s=>s.type==='HQ').slice(0,2)){let k=needs.find(x=>!st.skills.includes(x[0]));if(k&&!locked(t,st)&&t.cash-investTotal(t)>=TRAIN+BASE*t.staff.length)t=apply(t,{type:'train',id:st.id,skill:k[0]});}}
          optimize(t,1);
          if(t.day>=2){for(const id of t.active){let best=t.models[id]||'standard',v=utility(simulate(t));for(const m of ['standard','grid','hub']){if(best==='repair')break;t.models[id]=m;let w=utility(simulate(t));if(w>v){v=w;best=m;}}t.models[id]=best;}optimize(t,1);for(const id of t.active){if(!plugins(t,id).includes('repair')&&pluginPossible(t,id,'repair')){let candidate=apply(t,{type:'plugin',site:id,value:'repair',enabled:true});if(utility(simulate(candidate),candidate)>utility(simulate(t),t))t=candidate;}}optimize(t,1);}
          t=apply(t,{type:'commit'}); t.botSnapshots=(t.botSnapshots||[]).concat([totals(t)]);
        }return t;
    }
    function botAt(t,day){if(day>0&&t.botSnapshots&&t.botSnapshots[day-1])return t.botSnapshots[day-1];const h=t.history.filter(x=>x.day<=day);const jobs=t.jobs.filter(j=>j.day<=day).map(j=>{const x=clone(j);if(x.closedDay>day){delete x.closedDay;delete x.revenue;}return x;});return totals(Object.assign({},t,{day:day+1,history:h,jobs:jobs,cash:h.length?h[h.length-1].cash:START}));}
    function skillGap(t,r,id){return SK.map(k=>{const before=sum(openAt(t,id).filter(j=>j.skill===k),j=>j.qty-j.done), left=sum(r.jobs.filter(j=>j.site===id&&j.skill===k),j=>j.qty-j.done);return {skill:k,before,left,needed:Math.ceil(left/20)};}).filter(x=>x.before>0);}
    function totals(t) { let h = t.history, rev = sum(h, x => x.revenue), cost = sum(h, x => x.cost), day = t.day - 1, j = t.jobs.filter(x => x.day <= day), full = sum(j, x => x.qty), closed = sum(j.filter(x => x.closedDay && x.closedDay <= day), x => x.qty), due = sum(j.filter(x => x.due <= day), x => x.qty), ontime = sum(j.filter(x => x.due <= day && x.closedDay && x.closedDay <= x.due), x => x.qty), work = sum(h, x => x.work), paid = sum(h, x => x.paid), util = paid ? 100 * work / paid : 0, sla = due ? 100 * ontime / due : 0, service = full ? 100 * closed / full : 0, margin = rev ? 100 * (rev - cost) / rev : 0, lead = closed ? sum(h, x => x.lead) / closed : 0, score = h.length ? .4 * service + .25 * sla + .25 * clamp(margin, 0, 100) + .1 * util : 0; return { network:t.active.map(id=>({id,plugins:plugins(t,id)})),tools:t.tools.slice(), id: t.id, name: t.name, day, started: t.started, rev, cost, cash: t.cash, net: rev - cost, service, sla, util, margin, lead, score, closed, full, units: sum(h, x => x.units), productivity: paid ? sum(h, x => x.units) / (paid / H) : 0, km: sum(h, x => x.km) }; }
    return { CFG,nextCoverage,pluginPossible,otHours,compareInvestment,investmentSummary,missionSite,locked,pluginEligible,urgentSites,plugins,pluginReady,OT,OT_MULT, SK, COLORS, TIERS, REG, sites, HQ, REPAIR, byId, label, DAY, H, ADMIN, BASE, MULTI, TRAIN, OPEN, START, KM, PRICE, DAILY, MODELS, TOOLS, EVENTS, clone, sum, clamp, wage, capacity, dist, fresh, validateSites, has, sick, training, openJobs, openAt, isOpen, match, canAssign, investTotal, simulate, summary, apply, totals, eventFor, repairSites, skillGap, botRun, botAt };
})();
