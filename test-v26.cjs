const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
function boot(seed=123,storage={}){
 const nodes=new Map(),node=()=>({innerHTML:'',textContent:'',value:'',close(){},remove(){},showModal(){},addEventListener(){},scrollIntoView(){},click(){}});
 const document={getElementById(id){if(!nodes.has(id))nodes.set(id,node());return nodes.get(id)},createElement:node,querySelector(){return node()},body:{appendChild(){}}};
 const context=vm.createContext({document,localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},crypto:{getRandomValues(a){for(let i=0;i<a.length;i++)a[i]=seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a}},console,confirm:()=>true,alert:s=>{throw Error(s)},innerWidth:1200,Blob,URL,setTimeout,clearTimeout});
 context.window=context;vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],context);const originals=vm.runInContext('({score,calc,base,optimal,move,fight})',context);
 vm.runInContext(fs.readFileSync(__dirname+'/v26.js','utf8'),context);return {api:context.V26,ctx:context,storage,nodes,originals};
}
const b=boot(),E=b.api.engine;
const T=(lord,others=['长孙皇后','朱标','管仲','张良','李靖','霍去病','郭子仪'])=>({names:[lord,...others],roles:[...E.R]});
assert.equal(E.ALL.length,139);assert.equal(Object.keys(E.LORD).length,26);assert(E.ALL.every(n=>E.C[n].era));
for(let th=-1;th<6;th++)for(let k=0;k<4;k++)assert.equal(E.weights(k,th).reduce((a,b)=>a+b,0),100);
assert.deepEqual(Array.from(E.weights(0,3)),[20,25,30,25,0,0,0,0]);assert.deepEqual(Array.from(E.weights(2,4)),[10,0,0,0,10,25,20,35]);
assert(Math.abs(E.roleScore('白起','先锋','李世民')/E.roleScore('白起','先锋')-1/.97)<1e-10);
assert.equal(E.roleScore('白起','后宫','李世民'),E.roleScore('白起','后宫'));
assert.equal(E.permitted('刘备',1).includes('先锋'),true);assert.equal(E.permitted('刘备',3).includes('先锋'),false);assert.equal(E.permitted('武则天',2).length,3);
for(const lord of Object.keys(E.LORD)){let t=T(lord);for(let k=0;k<4;k++)for(let s=0;s<3;s++)for(let th=-1;th<6;th++){let c=E.calculate(t,k,s,th,2);assert(Number.isFinite(c.total),lord);assert(c.positive<=c.positiveCap);assert(c.proficiency>=0&&c.proficiency<=6);assert(c.lord<=16);}}
assert.equal(E.lordBonus(T('唐肃宗'),3,0,2),16);assert.equal(E.lordBonus(T('刘秀'),3,0,2),10);assert.equal(E.lordBonus(T('孙坚'),2,0),10);assert.equal(E.lordBonus(T('孙坚'),2,1),0);
const l=T('刘邦',['长孙皇后','朱标','诸葛亮','张良','李世民','管仲','郭子仪']);let liu=E.calculate(l,0,0),normal=E.calculate(l,0,0,-1,0,false);assert.equal(liu.used.length,2);assert.equal(liu.skill,18);assert.equal(normal.skill,9);
const c=T('曹操',['司马懿','郭嘉','荀彧','张良','李靖','霍去病','郭子仪']);assert.equal(E.calculate(c,3,0).negative,0);assert.equal(E.calculate(c,3,0,-1,0,false).negative,-4);assert.equal(E.calculate(c,0,0,5).histCap,21);assert.equal(E.calculate(c,0,0,5).positiveCap,24);
const xi=T('项羽',['长孙皇后','朱标','管仲','韩信','李靖','霍去病','白起']);assert(E.extraMilitary(xi));const weak=T('项羽');assert(!E.extraMilitary(weak));
assert.equal(E.reward(2,true,0).win,16.875);assert.equal(E.reward(2,true,0).loss,11.25);assert.equal(E.reward(3,false,0).win,25);
assert(E.HB.find(b=>b.name==='曹魏谋主').kind===1);assert(E.MOVE_SKILL.has('张良'));
const start=Date.now();
function match(options){const z=boot(456),a=z.api; a.begin(options);a.enter();let turns=0;while(a.state().phase==='draft'){let g=a.state(),used=[...g.bans,...g.sides.flat()];a.take(a.engine.ALL.find(n=>!used.includes(n)));if(++turns>20)throw Error('Draft stuck');}let g=a.state();assert(a.engine.validTeam(g.forms[0]));assert(a.engine.validTeam(g.forms[1]));a.lock();assert.equal(g.phase,'choose');let sealed=g.aiChoice;a.projects(0);assert.equal(g.projects[1],sealed);const p=JSON.stringify(g.pending);vm.runInContext('render()',z.ctx);assert.equal(JSON.stringify(g.pending),p);const resumedBattle=boot(987,{zhulu26:JSON.stringify(g),'zhulu-active-mode':'new'});assert.equal(JSON.stringify(resumedBattle.api.state().pending),p);assert(a.engine.validateSave(g));while(g.phase==='battle')a.resolve(g.at%3);assert.equal(g.history.length,g.rounds.length);assert(a.engine.validateSave(g));const resumed=boot(5,{zhulu26:JSON.stringify(g)});assert.equal(resumed.api.state().phase,'end');return {theme:g.theme,first:g.first,aiLord:g.forms[1].names[0],rounds:g.rounds.length,power:g.power};}
const reports=[];for(const [theme,order] of [[-1,'first'],[0,'second'],[1,'first'],[2,'second'],[3,'first'],[4,'second'],[5,'first']])reports.push(match({mode:'new',theme,order}));
// 项羽追加轮、双项羽不可能共享池，任意一方满足仅追加一次。
const z=boot(789);z.api.begin({mode:'new',theme:0,order:'first'});z.api.enter();let g=z.api.state();g.phase='formation';g.step=20;g.sides=[Array.from(xi.names),['秦始皇','阴丽华','扶苏','商鞅','张仪','王翦','司马错','蒙恬']];g.forms=[xi,T('秦始皇',g.sides[1].slice(1))];g.bans=E.ALL.filter(n=>!g.sides.flat().includes(n)).slice(0,4);g.log=[];z.api.lock();g.aiChoice=2;g.fill=0;z.api.projects(2);assert.equal(g.rounds.length,4);assert(g.rounds[2].extra);assert.equal(g.rounds[3].kind,3);assert(E.validateSave(g));while(g.phase==='battle')z.api.resolve(0);assert.equal(g.losses[0]+g.losses[1],2);assert.equal(g.history.filter(h=>h.extra).length,1);assert(E.validateSave(g));
for(const [n,f]of Object.entries(b.originals))assert.equal(vm.runInContext(n,b.ctx).toString(),f.toString());
// 保留原槽位权重；实际五先锋，不凭空复制人物。
const five=T('刘备',['关羽','张飞','诸葛亮','黄忠','赵云','马超','韩信']);five.roles=['君主','先锋','先锋','丞相','谋士','先锋','先锋','先锋'];assert(E.validTeam(five));assert.equal(five.roles.filter(r=>r==='先锋').length,5);const politics=E.calculate(five,0,0);const intended=E.roleScore('刘备','君主')*.3+E.roleScore('关羽','先锋')*.15+E.roleScore('张飞','先锋')*.2+E.roleScore('诸葛亮','丞相')*.35;assert(Math.abs(politics.base-intended)<1e-9);
const w=T('武则天');w.roles[1]='谋士';w.roles[2]='丞相';w.names[3]='王皇后（汉景帝）';assert(E.validTeam(w));assert.equal(E.positionBonus(w,0,0,w.roles),0);
const huang=T('皇太极');assert.equal(E.lordBonus(huang,2,0),9);huang.names[6]='白起';assert.equal(E.lordBonus(huang,2,0),0);
// 主题倍率之后单列主公国力，军事失败减损不倒贴国力。
function forceFixture(lord,enemyLord,theme,kind){const z=boot(1234);z.api.begin({mode:'new',theme,order:'first'});z.api.enter();const t=T(lord),enemy=[enemyLord,...E.ALL.filter(n=>!t.names.includes(n)&&n!==enemyLord).slice(0,7)],g=z.api.state();g.phase='formation';g.step=20;g.sides=[Array.from(t.names),enemy];g.forms=[t,{names:enemy,roles:[...E.R]}];g.bans=E.ALL.filter(n=>!g.sides.flat().includes(n)).slice(0,4);z.api.lock();g.aiChoice=kind;g.fill=0;z.api.projects(kind);g.pending.ai=1;g.pending.event=6;g.pending.draw=0;z.api.resolve(0);return {z,g,h:g.history[0]};}
let power=forceFixture('朱棣','宋真宗',0,2).h;assert.equal(power.delta[0],30.5);assert.equal(power.delta[1],-5);assert.equal(power.themePower[0],7.5);assert.equal(power.lordPower[0],8);assert.equal(power.lordPower[1],10);
assert.equal(forceFixture('汉文帝','刘秀',1,0).h.delta[0],30.5);assert.equal(forceFixture('汉宣帝','刘秀',-1,1).h.counter[0],9);
const classic=boot();classic.api.begin({mode:'new',theme:0,order:'first'});classic.api.enter();classic.api.begin({mode:'classic',theme:5,order:'first'});assert.equal(classic.storage['zhulu-active-mode'],'classic');const reloadClassic=boot(2,classic.storage);assert.equal(reloadClassic.api.state(),null);assert.equal(vm.runInContext('S.phase',reloadClassic.ctx),'draft');
const saved=JSON.parse(JSON.stringify(g));saved.history[0].details=null;assert(!E.validateSave(saved));const duplicated=JSON.parse(JSON.stringify(g));duplicated.forms[0].names[1]=duplicated.forms[0].names[0];assert(!E.validateSave(duplicated));
// UI完整规则与公开文档来自同一规则生成器，避免两套描述漂移。
const diagram='```mermaid\nflowchart TD\n A["设置主题与先后手"] --> B["禁选与八职布阵"]\n B --> C["双方锁定战场"]\n C --> D["两轮常规比拼"]\n D --> E{"项羽达到条件？"}\n E -->|是| F["追加军事，基础收益75%"]\n E -->|否| G["决战"]\n F --> G\n G --> H["国力＋决战职位基础＋亲缘"]\n```\n';
fs.writeFileSync(__dirname+'/RULES_V2.6.0.md','# 天下逐鹿 V2.6.0「群雄异志」完整规则\n\n'+diagram+'\n'+b.api.rulesHTML()+'\n\n## 史料参考与设计说明\n\n[《史记·项羽本纪》原文索引](https://www.shidianguji.com/book/SK0699/chapter/1l9xmhgd4e9ly)。项羽四维与技能属于游戏设计取舍，不是史料的客观量化。此轮先保证明确规则与可玩闭环，启发式AI不保证最优，大规模阵容平衡仍需实战迭代。\n');
console.log(JSON.stringify({checks:'26 lords × 4 kinds × 3 strategies × 7 themes; caps/weights/skills/eras/extra/legacy',games:reports,extraGame:g.history.length,elapsedMs:Date.now()-start},null,2));
fs.writeFileSync(__dirname+'/test-report.json',JSON.stringify({passed:true,games:reports,extraGame:g.history.length,elapsedMs:Date.now()-start},null,2));
