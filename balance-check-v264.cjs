const fs=require('fs'),vm=require('vm'),assert=require('assert');
function engine(file){const el=()=>({innerHTML:'',close(){},addEventListener(){},click(){}}),nodes=new Map(),document={getElementById(n){if(!nodes.has(n))nodes.set(n,el());return nodes.get(n)},querySelector:el,createElement:el,body:{appendChild(){}}};const c=vm.createContext({document,localStorage:{getItem:()=>null,setItem(){}},console,crypto:{getRandomValues(a){return a.fill(123)}},innerWidth:1200,Blob,URL,setTimeout,confirm:()=>true});c.window=c;vm.runInContext(fs.readFileSync(__dirname+'/index.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1],c);vm.runInContext(fs.readFileSync(__dirname+'/'+file,'utf8'),c);return c.V26.engine;}
const old=engine('v26.js'),now=engine('v26.js');
const scenarios=[
['刘备三先锋','刘备','关羽 张飞 赵云 诸葛亮 法正 刘禅 阴丽华'],
['江东四督','孙权','周瑜 鲁肃 吕蒙 陆逊 陆抗 张良 孙策'],
['武后文臣','武则天','房玄龄 魏征 杜如晦 张良 郭嘉 李靖 孝庄'],

['曹魏近卫','曹操','典韦 许褚 荀彧 郭嘉 张辽 满宠 曹丕'],
['曹魏良将','曹操','于禁 乐进 徐晃 张郃 张辽 荀彧 曹丕'],
['宋初协作','赵匡胤','赵普 石守信 刘娥 韩琦 王坚 余玠 韩世忠'],
['澶渊协作','宋真宗','寇准 刘娥 石守信 韩琦 王坚 余玠 韩世忠'],
['肃宗中兴','唐肃宗','郭子仪 李光弼 魏征 房玄龄 长孙皇后 李弘 薛仁贵'],
['文帝持重','汉文帝','窦太后 周亚夫 萧何 张良 刘启 蒙恬 于禁'],
['宣帝霍光','汉宣帝','霍光 窦太后 周亚夫 张良 刘启 蒙恬 于禁'],
['秦国君臣','秦始皇','李斯 王翦 蒙恬 商鞅 宣太后 扶苏 司马错'],
['蜀汉协作','刘备','诸葛亮 庞统 法正 关羽 张飞 赵云 刘禅'],
['东汉开国','刘秀','邓禹 马援 耿弇 阴丽华 张良 霍光 刘启'],
['洪武开国','朱元璋','徐达 常遇春 刘伯温 马皇后 朱标 韩琦 余玠'],
['永乐远航','朱棣','姚广孝 郑和 朱高炽 徐达 于谦 戚继光 马皇后'],
['跨代陈庆之','李世民','长孙皇后 朱标 管仲 张良 陈庆之 乐进 王坚'],
['强势贞观','李世民','长孙皇后 房玄龄 魏征 李靖 李勣 苏定方 李弘']
];
const base=['李世民','长孙皇后','朱标','管仲','张良','李靖','霍去病','郭子仪'];
const fallback=['曹操','阴丽华','扶苏','商鞅','郭嘉','白起','张辽','曹仁','孝庄','刘启','诸葛亮','孙武','岳飞','韩信','王翦','于谦'];
const sigmoid=d=>1/(1+Math.exp(-d/10));
function winRate(E,a,b,theme,regular){if(E.tigerVictory?.(a))return 1;if(E.tigerVictory?.(b))return 0;let rounds=[...regular,3];if(E.extraMilitary(a)||E.extraMilitary(b))rounds.splice(2,0,2);const probCache=new Map();function prob(k,loss){const key=k+':'+loss;if(probCache.has(key))return probCache.get(key);const scores=[a,b].map((t,i)=>[0,1,2].map(s=>E.calculate(t,k,s,theme,loss[i]).total));let p=0;for(let s=0;s<3;s++)for(let t=0;t<3;t++){let x=scores[0][s],y=scores[1][t];if((s+1)%3===t)x+=6+(a.names[0]==='汉宣帝'?3:0);else if((t+1)%3===s)y+=6+(b.names[0]==='汉宣帝'?3:0);for(let ev=0;ev<7;ev++){let xx=x,yy=y;if(ev<6){let target=Math.floor(ev/2),value=ev%2?-4:4;if(s===target)xx+=value;if(t===target)yy+=value;}p+=sigmoid(xx-yy)/63;}}probCache.set(key,p);return p;}
function visit(at,power,loss){if(at===rounds.length){const values=[a,b].map((t,i)=>power[i]+E.calculate(t,3,0,theme,loss[i]).base+E.kinship(t,t.roles));return Math.abs(values[0]-values[1])<1e-9?.5:values[0]>values[1]?1:0;}const k=rounds[at],p=prob(k,loss),pay=E.reward(k,at===2&&rounds.length===4,theme);let result=0;for(let win=0;win<2;win++){const lose=1-win,np=power.slice(),nl=loss.slice(),teams=[a,b];np[win]+=pay.win;np[lose]-=pay.loss;if(k===0&&teams[win].names[0]==='汉文帝'||k===2&&teams[win].names[0]==='朱棣')np[win]+=8;if(k===2&&teams[lose].names[0]==='宋真宗')np[lose]+=Math.min(10,pay.loss);if(at<2)nl[lose]++;result+=(win===0?p:1-p)*visit(at+1,np,nl);}return result;}return visit(0,[100,100],[0,0]);}
const rows=[];for(const [name,lord,list] of scenarios){const ns=[lord,...list.split(' ')],used=new Set(ns),reference=base.filter(n=>!used.has(n));for(const n of fallback)if(reference.length<8&&!used.has(n)&&!reference.includes(n))reference.push(n);assert.equal(reference.length,8);const referenceLord=reference.includes('李世民')?'李世民':reference.find(n=>now.LORD[n])||reference[0];let totals=[0,0],maxGain=-Infinity,minGain=Infinity;
for(let theme=-1;theme<6;theme++){const before=[old.plan(ns,theme,lord,false),old.plan(reference,theme,referenceLord,false)],after=[now.plan(ns,theme,lord,true),now.plan(reference,theme,referenceLord,true)];assert.equal(new Set([...before[0].names,...before[1].names]).size,16);for(const regular of [[0,1],[0,2],[1,2]]){const x=winRate(old,...before,theme,regular),y=winRate(now,...after,theme,regular);totals[0]+=x/21;totals[1]+=y/21;maxGain=Math.max(maxGain,(y-x)*100);minGain=Math.min(minGain,(y-x)*100);}}
const team=now.plan(ns,-1,lord);rows.push({name,roster:ns,reference,referenceLord,before:+(totals[0]*100).toFixed(2),after:+(totals[1]*100).toFixed(2),change:+((totals[1]-totals[0])*100).toFixed(2),service:now.serviceBond(team).value,minScenarioChange:+minGain.toFixed(2),maxScenarioChange:+maxGain.toFixed(2)});}
const changes=Object.keys(now.BALANCE).filter(n=>JSON.stringify(old.C[n].a)!==JSON.stringify(now.C[n].a)||old.C[n].k!==now.C[n].k||JSON.stringify(old.C[n].s)!==JSON.stringify(now.C[n].s)).map(n=>({name:n,before:Array.from(old.C[n].a),after:Array.from(now.C[n].a),oldRoleScore:+old.roleScore(n,old.C[n].r).toFixed(2),newRoleScore:+now.roleScore(n,now.C[n].r).toFixed(2),skill:old.C[n].k+'→'+now.C[n].k,secondary:Array.from(now.C[n].s)}));
const result={method:'17 fixed rosters, unique shared-pool opponents, forced lords, same V2.6.4 code: normal ruler base vs omitted ruler base; each switch auto-forms independently; average all 7 theme environments × 3 regular contest pairs. Uniform independent tactics and 7 uniform public events, enumerate round win/loss paths and comeback bonuses. This is not actual AI/player win rate or global balance.',rows,changes};fs.writeFileSync(__dirname+'/balance-v2.6.4.json',JSON.stringify(result,null,2));console.table(rows.map(({name,before,after,change,service})=>({name,before,after,change,service})));
let md='# V2.6.4 君主基础分试验对照\n\n'+result.method+'\n\n没有线上选取率统计。下表为固定名单的机制回归，不代表实战胜率、先后手BP或全局平衡。对照敌方与本方不重复人物，名单在JSON记录；同版两种开关分别自动布阵。\n\n| 阵容 | 正常计分胜率% | 试验开启胜率% | 变化百分点 | 共事上限前收益 |\n|---|---:|---:|---:|---:|\n'+rows.map(r=>`| ${r.name} | ${r.before} | ${r.after} | ${r.change} | ${r.service} |`).join('\n')+'\n\n## 人物改动\n\n| 人物 | 四维改前→改后 | 主位分改前→改后 | 普通技能 | 副位 |\n|---|---|---|---|---|\n'+changes.map(c=>`| ${c.name} | ${c.before.join('/')} → ${c.after.join('/')} | ${c.oldRoleScore} → ${c.newRoleScore} | ${c.skill} | ${c.secondary.join('、')} |`).join('\n')+'\n\n共事为每对1—3、按主公主位分上限3/5/6，仍受正面总上限18/24约束。五虎和刘备特殊胜利保留，未将其必胜阵容混入普通阵容的平衡均值。执行：Node.js 18+运行 `node balance-check-v262.cjs`。\n';md+='\n本轮包含君主基础分试验、特殊槽位混合保底、选人参谋及简明引导；没有再修改人物原始四维和技能。自动布阵可以选择保留原职位，并非强迫使用替换。混合分与原有新职位分取高值，不因混合倒扣；本表比较的是君主基础分试验开/关，试验不保证所有阵容都更强，实际差异以上表为准。\n\n| 主公 | 内政新位占比 | 谋略 | 军事 | 决战 |\n|---|---:|---:|---:|---:|\n'+Object.entries(now.MIX).map(([n,rs])=>'| '+n+' | '+rs.map(v=>Math.round(v*100)+'%').join(' | ')+' |').join('\n')+'\n';fs.writeFileSync(__dirname+'/BALANCE_V2.6.4.md',md);
