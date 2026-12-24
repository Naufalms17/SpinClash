(()=>{
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const TOPS=[
{id:'inferno',name:'AERO STRIKER',type:'BALANCE',color:0x55cfff,atk:64,def:64,sta:68,weight:68,speed:70,price:0,tier:'STARTER',passive:'Balanced control',special:'Aero Dash'},
{id:'thunder',name:'THUNDER WOLF',type:'SPEED',color:0xffd34e,atk:78,def:65,sta:76,weight:64,speed:98,price:650,tier:'RARE',passive:'Fast recovery',special:'Thunder Strike'},
{id:'shadow',name:'SHADOW PHANTOM',type:'BALANCE',color:0xa77bff,atk:78,def:78,sta:82,weight:72,speed:84,price:850,tier:'RARE',passive:'Adaptive drift',special:'Shadow Dash'},
{id:'iron',name:'IRON TITAN',type:'DEFENSE',color:0x65c8dc,atk:62,def:96,sta:82,weight:98,speed:58,price:1100,tier:'EPIC',passive:'Reduced knockback',special:'Iron Fortress'},
{id:'aqua',name:'AQUA SERPENT',type:'BALANCE',color:0x46e6cb,atk:74,def:80,sta:88,weight:75,speed:78,price:850,tier:'RARE',passive:'Stable spin',special:'Aqua Vortex'},
{id:'solar',name:'SOLAR PHOENIX',type:'STAMINA',color:0xffa64d,atk:72,def:76,sta:98,weight:68,speed:76,price:1300,tier:'EPIC',passive:'Spin reserve',special:'Phoenix Rebirth'},
{id:'cyclone',name:'CYCLONE TIGER',type:'ATTACK',color:0x91e86c,atk:88,def:68,sta:72,weight:74,speed:91,price:1200,tier:'EPIC',passive:'Ramming speed',special:'Cyclone Storm'},
{id:'frost',name:'FROST REAPER',type:'DEFENSE',color:0x9bcaff,atk:68,def:92,sta:84,weight:90,speed:66,price:1500,tier:'LEGENDARY',passive:'Guard efficiency',special:'Frost Impact'}
];
const ARENAS={classic:{bg:0x101a30,floor:0x26334a,rail:0x9aabc9,accent:0x55f4e7},neon:{bg:0x100e2b,floor:0x26234c,rail:0x55f4e7,accent:0xff4fbd},volcano:{bg:0x26121c,floor:0x48202a,rail:0xff8050,accent:0xffc34f},ice:{bg:0x0c2034,floor:0x1e3d56,rail:0x9beaff,accent:0x5be4ff}};
const DEFAULT={version:2,name:'PLAYER ONE',xp:0,level:1,wins:0,losses:0,coins:0,rankPoints:0,selected:'inferno',ownedTops:['inferno'],mastery:{},masteryXp:{},upgrades:{},inventory:{skins:[],parts:[]},equippedSkin:{},equippedParts:{},dailyClaim:'' ,history:[],settings:{shake:true,particles:true,music:35,sfx:70,master:80,muted:false,hud:{}},build:null,achievements:[],tournament:{tier:0,stage:0,completed:[],bosses:[]},missions:{dailyKey:'',weeklyKey:'',daily:[],weekly:[],streak:0}};
let save=loadSave(),selected=save.selected,mode='ai',game=null,scene=null,match=null,chosenArena='classic',lastResult=null,settingsReturnToPause=false;
const touchInput={x:0,y:0,guard:false,attack:false,special:false};let selectedHud=null,hudEdit=false,pendingHudEdit=false;const HUD_IDS=['virtual-joystick','pause','guard','attack','special'];
function backupUnsupportedSave(raw){try{localStorage.setItem('pixelBeybladeSave.unsupported',raw)}catch(e){}}
function normalizeSave(v){
 if(!v||typeof v!=='object'||Array.isArray(v))return null;
 const s={...structuredClone(DEFAULT),...v,version:2};
 const obj=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{};
 const str=(x,n)=>String(x??'').slice(0,n);
 const int=(x,fb,min,max)=>{const n=Math.floor(Number(x));return Number.isFinite(n)?Math.max(min,Math.min(max,n)):fb};
 const flt=(x,fb,min,max)=>{if(x==null||x==='')return fb;const n=Number(x);return Number.isFinite(n)?Math.max(min,Math.min(max,n)):fb};
 s.name=typeof v.name==='string'&&v.name.trim()?v.name.slice(0,18):'PLAYER ONE';
 s.xp=int(v.xp,0,0,1e9);s.level=int(v.level,1,1,9999);s.wins=int(v.wins,0,0,1e9);s.losses=int(v.losses,0,0,1e9);s.coins=int(v.coins,0,0,1e9);s.rankPoints=int(v.rankPoints,0,0,2200);
 s.ownedTops=Array.isArray(v.ownedTops)?[...new Set(v.ownedTops.filter(id=>typeof id==='string'&&TOPS.some(t=>t.id===id)))]:[];
 if(!s.ownedTops.includes('inferno'))s.ownedTops.unshift('inferno');
 s.selected=s.ownedTops.includes(v.selected)?v.selected:'inferno';
 s.mastery=obj(v.mastery);s.masteryXp=obj(v.masteryXp);
 s.upgrades=Object.fromEntries(Object.entries(obj(v.upgrades)).map(([k,o])=>[k,obj(o)]));
 const inv=obj(v.inventory);
 s.inventory={skins:Array.isArray(inv.skins)?inv.skins.filter(x=>typeof x==='string'):[],parts:Array.isArray(inv.parts)?inv.parts.filter(x=>typeof x==='string'):[]};
 s.equippedSkin=Object.fromEntries(Object.entries(obj(v.equippedSkin)).map(([k,x])=>[k,String(x)]));
 s.equippedParts=Object.fromEntries(Object.entries(obj(v.equippedParts)).map(([k,a])=>[k,Array.isArray(a)?a.filter(x=>typeof x==='string'):[]]));
 s.dailyClaim=typeof v.dailyClaim==='string'?v.dailyClaim:'';
 s.history=Array.isArray(v.history)?v.history.filter(h=>h&&typeof h==='object').slice(0,50).map(h=>({result:str(h.result,16),top:str(h.top,48),opponent:str(h.opponent,48),duration:str(h.duration,8),date:str(h.date,32)})):[];
 s.build=v.build&&typeof v.build==='object'&&!Array.isArray(v.build)?v.build:null;
 s.achievements=Array.isArray(v.achievements)?v.achievements.filter(a=>typeof a==='string'):[];
 s.tournament=(t=>t&&typeof t==='object'&&!Array.isArray(t)?{tier:int(t.tier,0,0,64),stage:int(t.stage,0,0,64),completed:Array.isArray(t.completed)?t.completed.filter(k=>typeof k==='string'):[],bosses:Array.isArray(t.bosses)?t.bosses.filter(n=>typeof n==='number'&&Number.isInteger(n)):[]}:structuredClone(DEFAULT.tournament))(v.tournament);
 s.missions=(m=>{const clean=a=>Array.isArray(a)?a.filter(x=>x&&typeof x==='object'&&Number(x.target)>0).map(x=>({id:str(x.id,24),title:str(x.title,48),desc:str(x.desc,120),kind:str(x.kind,24),...(x.type?{type:str(x.type,16)}:{}),target:int(x.target,1,1,1e6),reward:int(x.reward,0,0,1e6),progress:int(x.progress,0,0,1e6),claimed:!!x.claimed})):[];return m&&typeof m==='object'&&!Array.isArray(m)?{dailyKey:str(m.dailyKey,24),weeklyKey:str(m.weeklyKey,24),daily:clean(m.daily),weekly:clean(m.weekly),streak:int(m.streak,0,0,1e6)}:structuredClone(DEFAULT.missions)})(v.missions);
 s.settings=(u=>{const d=structuredClone(DEFAULT.settings);u=u&&typeof u==='object'&&!Array.isArray(u)?u:{};return {shake:u.shake===undefined?d.shake:!!u.shake,particles:u.particles===undefined?d.particles:!!u.particles,music:flt(u.music,d.music,0,100),sfx:flt(u.sfx,d.sfx,0,100),master:flt(u.master,d.master,0,100),muted:!!u.muted,hud:u.hud&&typeof u.hud==='object'&&!Array.isArray(u.hud)?u.hud:{}}})(v.settings);
 return s;
}
function loadSave(){let raw=null;try{raw=localStorage.getItem('pixelBeybladeSave');if(!raw)return structuredClone(DEFAULT);const v=JSON.parse(raw);if(v&&typeof v==='object'&&!Array.isArray(v)&&v.version===2)return normalizeSave(v)||structuredClone(DEFAULT);backupUnsupportedSave(raw);setTimeout(()=>alert('Your save was created by an unsupported version of the game. A backup was kept in this browser, so no data was lost — starting fresh progress.'),0);return structuredClone(DEFAULT)}catch(e){if(raw){backupUnsupportedSave(raw);setTimeout(()=>alert('Your saved progress could not be read. A backup was kept in this browser — starting fresh progress.'),0)}return structuredClone(DEFAULT)}}
function persist(){try{localStorage.setItem('pixelBeybladeSave',JSON.stringify(save))}catch(e){}$('#level').textContent='LV '+save.level;$('#rank').textContent=rankName();$('#coins').textContent='◆ '+save.coins;if($('#homePlayer'))$('#homePlayer').textContent=save.name}
function rankName(){return save.rankPoints>=1800?'MASTER':save.rankPoints>=1300?'DIAMOND':save.rankPoints>=900?'PLATINUM':save.rankPoints>=550?'GOLD':save.rankPoints>=250?'SILVER':'BRONZE'}
function show(id){if(id!=='settings')settingsReturnToPause=false;if(id!=='battle'&&id!=='result'&&!(id==='settings'&&settingsReturnToPause)){if(hudEdit)closeHudEditor();try{if(document.fullscreenElement)document.exitFullscreen?.();screen.orientation?.unlock?.()}catch(e){}}document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('active',s.id===id));if(id==='collection')renderCollection();if(id==='tournament')renderTournament();if(id==='missions')renderMissions();if(id==='shop')renderShop();if(id==='profile')renderProfile();if(id==='history')renderHistory();if(id==='battleSetup')renderTopSelect();if(id==='builder')renderBuilder()}
const TOURNAMENT_DURATION_SECONDS=[90,105,120,150,180,210];
const TOURNAMENT_TIERS=[
{name:'ROOKIE',stages:['First Spin','Control Trial','Momentum Test','Clash Practice','Arena Runner','Rookie Elite','Final Qualifier'],boss:'ROOKIE BOSS',bossTop:'thunder',arena:'classic',style:'Aggressive'},
{name:'BRONZE',stages:['Bronze Entry','Heavy Impact','Spin Control','Defense Check','Rush Trial','Bronze Elite','Last Stand','Bronze Gate'],boss:'BRONZE BOSS',bossTop:'iron',arena:'classic',style:'Defensive'},
{name:'SILVER',stages:['Silver Entry','Counter Strike','Endurance Test','Twin Clash','Precision Run','Elite Circuit','Pressure Trial','Silver Gate','Final Test'],boss:'SILVER BOSS',bossTop:'aqua',arena:'neon',style:'Strategic'},
{name:'GOLD',stages:['Gold Entry','Blazing Circuit','Guard Breaker','Stamina Run','Rival Pursuit','Elite Gauntlet','Core Challenge','Gold Gate','Overdrive','Final Test'],boss:'GOLD BOSS',bossTop:'cyclone',arena:'volcano',style:'Aggressive'},
{name:'DIAMOND',stages:['Diamond Entry','Frost Trial','Vortex Run','Power Check','Elite Pursuit','Survival Circuit','Precision Clash','Diamond Gate','Overdrive II','Master Trial','Final Test'],boss:'DIAMOND BOSS',bossTop:'frost',arena:'ice',style:'Strategic'},
{name:'LEGEND',stages:['Legend Entry','Apex Trial','Inferno Circuit','Titan Challenge','Phantom Run','Phoenix Test','Ultimate Gauntlet','Legend Gate','Champion Trial','Final Approach','Apex Clash','Last Qualifier'],boss:'LEGEND CHAMPION',bossTop:'solar',arena:'neon',style:'Aggressive'}
];
const DAILY_POOL=[
{id:'d_win2',title:'Double Victory',desc:'Win 2 battles',kind:'wins',target:2,reward:55},
{id:'d_play3',title:'Warm Up',desc:'Complete 3 battles',kind:'plays',target:3,reward:45},
{id:'d_ult2',title:'Burst Practice',desc:'Use Ultimate Burst 2 times',kind:'ultimates',target:2,reward:50},
{id:'d_noburst',title:'Stay in Control',desc:'Win 1 battle without using Ultimate',kind:'noBurstWins',target:1,reward:65},
{id:'d_attack',title:'Attack Specialist',desc:'Win 2 battles with an Attack-type Beyblade',kind:'typeWins',type:'ATTACK',target:2,reward:60},
{id:'d_defense',title:'Unbreakable',desc:'Win 2 battles with a Defense-type Beyblade',kind:'typeWins',type:'DEFENSE',target:2,reward:60},
{id:'d_stamina',title:'Long Spin',desc:'Win 2 battles with a Stamina-type Beyblade',kind:'typeWins',type:'STAMINA',target:2,reward:60},
{id:'d_clashes',title:'Clash Hunter',desc:'Land 8 clashes across battles',kind:'clashes',target:8,reward:50},
{id:'d_hard',title:'Rival Crusher',desc:'Defeat 1 Hard AI opponent',kind:'hardWins',target:1,reward:70},
{id:'d_arena',title:'Arena Explorer',desc:'Win 2 battles in different arenas',kind:'arenaWins',target:2,reward:65},
{id:'d_win3',title:'Triple Threat',desc:'Win 3 battles',kind:'wins',target:3,reward:75},
{id:'d_play5',title:'Battle Ready',desc:'Complete 5 battles',kind:'plays',target:5,reward:65},
{id:'d_boss',title:'Boss Practice',desc:'Defeat 1 Tournament Boss',kind:'bossWins',target:1,reward:90},
{id:'d_streak',title:'Hot Streak',desc:'Win 2 battles in a row',kind:'streak',target:2,reward:75}
];
const WEEKLY_POOL=[
{id:'w_win15',title:'Weekly Contender',desc:'Win 15 battles',kind:'wins',target:15,reward:260},
{id:'w_play25',title:'Arena Regular',desc:'Complete 25 battles',kind:'plays',target:25,reward:220},
{id:'w_ult20',title:'Burst Master',desc:'Use Ultimate Burst 20 times',kind:'ultimates',target:20,reward:240},
{id:'w_noburst10',title:'Pure Technique',desc:'Win 10 battles without Ultimate',kind:'noBurstWins',target:10,reward:300},
{id:'w_attack8',title:'Attack Champion',desc:'Win 8 battles with Attack type',kind:'typeWins',type:'ATTACK',target:8,reward:250},
{id:'w_defense8',title:'Iron Wall',desc:'Win 8 battles with Defense type',kind:'typeWins',type:'DEFENSE',target:8,reward:250},
{id:'w_stamina8',title:'Endless Spin',desc:'Win 8 battles with Stamina type',kind:'typeWins',type:'STAMINA',target:8,reward:250},
{id:'w_hard10',title:'Elite Hunter',desc:'Defeat 10 Hard AI opponents',kind:'hardWins',target:10,reward:300},
{id:'w_clash100',title:'Clash Legend',desc:'Land 100 clashes',kind:'clashes',target:100,reward:280},
{id:'w_boss5',title:'Boss Breaker',desc:'Defeat 5 Tournament Bosses',kind:'bossWins',target:5,reward:400},
{id:'w_streak5',title:'Unstoppable',desc:'Win 5 battles in a row',kind:'streak',target:5,reward:350},
{id:'w_arena12',title:'Arena Master',desc:'Win 12 battles in Tournament arenas',kind:'arenaWins',target:12,reward:320},
{id:'w_win25',title:'Top Competitor',desc:'Win 25 battles',kind:'wins',target:25,reward:380},
{id:'w_play40',title:'Full Schedule',desc:'Complete 40 battles',kind:'plays',target:40,reward:350}
];
function localDateKey(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function dayKey(){return localDateKey()}
function weekKey(){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return localDateKey(d)}
function pickMissions(pool){const a=[...pool],out=[];while(out.length<3&&a.length){out.push({...a.splice(Math.floor(Math.random()*a.length),1)[0],progress:0,claimed:false})}return out}
function ensureMissions(){save.missions=save.missions||{dailyKey:'',weeklyKey:'',daily:[],weekly:[],streak:0};let d=dayKey(),w=weekKey(),changed=false;if(save.missions.dailyKey!==d){save.missions.dailyKey=d;save.missions.daily=pickMissions(DAILY_POOL);changed=true}if(save.missions.weeklyKey!==w){save.missions.weeklyKey=w;save.missions.weekly=pickMissions(WEEKLY_POOL);changed=true}if(changed)persist()}
function renderMissions(){ensureMissions();const card=(m,weekly)=>'<article class="mission-card"><div class="mission-top"><b>'+m.title+'</b><span>◆ '+m.reward+'</span></div><p>'+m.desc+'</p><div class="mission-progress"><i style="width:'+Math.min(100,m.progress/m.target*100)+'%"></i></div><small>'+Math.min(m.progress,m.target)+' / '+m.target+'</small><button class="mission-claim" data-claim-mission="'+(weekly?'weekly':'daily')+':'+m.id+'" '+(m.claimed||m.progress<m.target?'disabled':'')+'>'+(m.claimed?'CLAIMED':m.progress>=m.target?'CLAIM REWARD':'IN PROGRESS')+'</button></article>';
$('#missionPanels').innerHTML='<section class="mission-section"><div class="mission-heading"><div><small>RESETS DAILY</small><h3>Daily Missions</h3></div><b>3 ACTIVE</b></div><div class="mission-list">'+save.missions.daily.map(m=>card(m,false)).join('')+'</div></section><section class="mission-section"><div class="mission-heading"><div><small>RESETS WEEKLY</small><h3>Weekly Missions</h3></div><b>3 ACTIVE</b></div><div class="mission-list">'+save.missions.weekly.map(m=>card(m,true)).join('')+'</div></section>'}
$('#missionPanels').addEventListener('click',e=>{const b=e.target.closest('[data-claim-mission]');if(!b)return;const [period,id]=b.dataset.claimMission.split(':');const list=save.missions[period];const m=list.find(x=>x.id===id);if(!m||m.claimed||m.progress<m.target)return;m.claimed=true;save.coins+=m.reward;save.xp+=Math.floor(m.reward*.35);save.level=Math.floor(save.xp/250)+1;persist();renderMissions()});
function tournamentState(){save.tournament=save.tournament||{tier:0,stage:0,completed:[],bosses:[]};return save.tournament}
function renderTournament(){const p=tournamentState(),allDone=p.tier>=TOURNAMENT_TIERS.length,keyTier=Math.max(0,Math.min(p.tier,TOURNAMENT_TIERS.length-1)),tier=TOURNAMENT_TIERS[keyTier],done=p.completed||[],bossDone=(p.bosses||[]).includes(keyTier);$('#tournamentSummary').innerHTML=allDone?'<h3>LEGEND CHAMPION</h3><p>You conquered every Tournament tier!</p>':'<div class="tournament-rank">'+tier.name+' TIER</div><h3>'+tier.name+' CIRCUIT</h3><p>Stage '+Math.min(p.stage+1,tier.stages.length)+' of '+tier.stages.length+' · Boss '+(bossDone?'DEFEATED':'WAITING')+'</p><div class="mission-progress"><i style="width:'+((p.tier/TOURNAMENT_TIERS.length)*100)+'%"></i></div>';
let cards=tier.stages.map((name,i)=>{let key=keyTier+':'+i,complete=done.includes(key),active=i===p.stage&&!bossDone,locked=i>p.stage||bossDone;return '<button class="stage-card '+(complete?'complete':active?'active':'locked')+'" data-stage="'+i+'" '+(!active?'disabled':'')+'><small>STAGE '+String(i+1).padStart(2,'0')+'</small><b>'+name+'</b><span>'+(complete?'✓ CLEARED':active?'▶ PLAY STAGE':'🔒 LOCKED')+'</span></button>'}).join('');
cards+='<button class="stage-card boss-card '+(bossDone?'complete':p.stage>=tier.stages.length?'active':'locked')+'" data-boss '+(p.stage<tier.stages.length||bossDone?'disabled':'')+'><small>FINAL BOSS</small><b>'+tier.boss+'</b><span>'+(bossDone?'✓ DEFEATED':p.stage>=tier.stages.length?'⚔ CHALLENGE BOSS':'🔒 CLEAR ALL STAGES')+'</span></button>';
$('#tournamentGrid').innerHTML='<div class="tier-track">'+cards+'</div>'+(allDone?'':'<p class="muted">Clear every stage to challenge the tier boss. Defeat the boss to unlock the next tier.</p>');}
$('#tournamentGrid').addEventListener('click',e=>{const stage=e.target.closest('[data-stage]'),boss=e.target.closest('[data-boss]');if(!stage&&!boss)return;const p=tournamentState(),tier=TOURNAMENT_TIERS[p.tier];if(!tier)return;if(boss){if(p.stage<tier.stages.length)return;launchTournament(true);return}const i=Number(stage.dataset.stage);if(i!==p.stage)return;launchTournament(false)});
function launchTournament(isBoss){const p=tournamentState(),tier=TOURNAMENT_TIERS[p.tier];if(!tier)return;tournamentMatch={tier:p.tier,stage:p.stage,boss:isBoss};selected=ownsTop(selected)?selected:'inferno';mode='ai';chosenArena=tier.arena;const pool=TOPS.filter(t=>t.id!==selected),enemy=isBoss?tier.bossTop:pool[(p.tier*2+p.stage)%pool.length].id;startBattle(enemy,{difficulty:isBoss?'Hard':p.tier>=3?'Hard':'Normal',style:isBoss?tier.style:['Balanced','Aggressive','Defensive','Strategic'][p.stage%4],boss:isBoss})}
let tournamentMatch=null;
function startBattle(enemy,opts={}){requestFullscreen();const tierIndex=tournamentMatch?Math.min(tournamentMatch.tier,TOURNAMENT_DURATION_SECONDS.length-1):-1;const targetDuration=tierIndex<0?90:TOURNAMENT_DURATION_SECONDS[tierIndex];match={time:0,timeLimit:targetDuration*(opts.boss?4:2),targetDuration,energy:0,enemyEnergy:0,collisions:0,ended:false,paused:false,enemy,records:[],events:[],aiStyle:opts.style||'Balanced',difficulty:opts.difficulty||'Normal',tournament:!!tournamentMatch,boss:!!opts.boss,bossTier:opts.boss?tournamentMatch.tier:-1,bossPhase:1,ultimates:0,countdown:true,countdownElapsed:0,lastClashDamage:-1};match.A=fighter(selected,350,265,true);match.B=fighter(enemy,610,265,false);const hpScale=targetDuration/90;const battleHpScale=hpScale*(opts.boss?2:1);match.A.maxHp=Math.round(2000*battleHpScale);match.A.hp=match.A.maxHp;match.B.maxHp=Math.round(2000*battleHpScale);match.B.hp=match.B.maxHp;if(opts.boss){const scale=1+(tournamentMatch.tier*.10);match.B.atk=Math.round(match.B.atk*scale);match.B.def=Math.round(match.B.def*scale);match.B.sta=Math.min(125,Math.round(match.B.sta*scale));match.B.name=TOURNAMENT_TIERS[tournamentMatch.tier].boss}$('#leftName').textContent=match.A.name;$('#rightName').textContent=opts.boss?'BOSS · '+match.B.name:'CPU · '+match.difficulty.toUpperCase();show('battle');prepareBattleDisplay();if(game){game.destroy(true);game=null}game=new Phaser.Game({type:Phaser.CANVAS,parent:'game',width:960,height:540,pixelArt:true,backgroundColor:'#101a30',scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},render:{antialias:false,roundPixels:true},scene:{create:function(){scene=this;this.controls=this.input.keyboard.addKeys('W,A,S,D,E,SPACE,SHIFT,N,UP,DOWN,LEFT,RIGHT,ENTER,CTRL');this.physicsWorld=null;this.last=0;this.acc=0;this.particles=[];const bgTex='arena-bg-'+chosenArena;if(!this.textures.exists(bgTex))this.textures.addCanvas(bgTex,getArenaCanvas(chosenArena));this.add.image(0,0,bgTex).setOrigin(0).setDepth(0);this.fxG=this.add.graphics().setDepth(1);this.partG=this.add.graphics().setDepth(3);this.texA=this.textures.createCanvas('bey-live-a',128,128);this.texB=this.textures.createCanvas('bey-live-b',128,128);this.imgA=this.add.image(0,0,'bey-live-a').setDepth(2.5);this.imgB=this.add.image(0,0,'bey-live-b').setDepth(2.5);this.ambient=makeAmbient(chosenArena);this.input.keyboard.on('keydown-ESC',()=>togglePause());this.countdownText=this.add.text(480,235,'BATTLE START',{fontFamily:'monospace',fontSize:'22px',color:'#8fefff',fontStyle:'bold'}).setOrigin(.5).setDepth(10);this.countdownNumber=this.add.text(480,295,'3',{fontFamily:'monospace',fontSize:'76px',color:'#ffdc83',fontStyle:'bold'}).setOrigin(.5).setDepth(10);if(pendingHudEdit){pendingHudEdit=false;this.time.delayedCall(250,()=>openHudEditor())}},update:function(time,delta){if(!match||match.ended||match.paused)return;if(match.countdown){match.countdownElapsed+=Math.min(delta,50);const n=3-Math.floor(match.countdownElapsed/750);if(n>0){this.countdownNumber.setText(String(n));}else if(n===0){this.countdownNumber.setText('FIGHT!');this.countdownNumber.setColor('#8dffb8');if(!match.fightSound){match.fightSound=true;tone(720,.18);setTimeout(()=>tone(980,.22),130);}}else{match.countdown=false;this.countdownText.destroy();this.countdownNumber.destroy();startBattleMusic();}renderArena(this);return;}this.acc+=Math.min(delta,50)/1000;const step=1/60;while(this.acc>=step){fixedUpdate(step);this.acc-=step}renderArena(this);}}})}
function progressMissions(won){ensureMissions();const m=match,p=save.missions;const add=(x,k,n)=>{if(x.kind===k)x.progress=Math.min(x.target,x.progress+n)};for(const x of [...p.daily,...p.weekly]){add(x,'plays',1);if(won){add(x,'wins',1);if(!(m.ultimates||0))add(x,'noBurstWins',1);if(m.difficulty==='Hard')add(x,'hardWins',1);if(m.boss&&m.tournament)add(x,'bossWins',1);if(x.kind==='typeWins'&&x.type===top(selected).type)x.progress=Math.min(x.target,x.progress+1);if(x.kind==='arenaWins'){if(x.id==='d_arena'){x.arenas=Array.isArray(x.arenas)?x.arenas:[];if(!x.arenas.includes(chosenArena))x.arenas.push(chosenArena);x.progress=Math.min(x.target,x.arenas.length)}else if(x.id==='w_arena12'&&m.tournament)x.progress=Math.min(x.target,x.progress+1)}if(x.kind==='streak')x.progress=Math.min(x.target,p.streak)}add(x,'ultimates',m.ultimates||0);add(x,'clashes',m.collisions||0)}}
function top(id){return TOPS.find(t=>t.id===id)||TOPS[0]}
const MASTERY_THRESHOLDS=[0,100,250,450,700,1000,1350,1750,2200,2700];
function masteryLevel(id){const xp=Math.max(0,Number(save.masteryXp?.[id])||0);let level=1;for(let i=1;i<MASTERY_THRESHOLDS.length;i++)if(xp>=MASTERY_THRESHOLDS[i])level=i+1;return level}
function masteryProgress(id){const xp=Math.max(0,Number(save.masteryXp?.[id])||0),level=masteryLevel(id),floor=MASTERY_THRESHOLDS[level-1]||0,next=MASTERY_THRESHOLDS[level]||floor;return {xp,level,floor,next,progress:level>=10?100:Math.max(0,Math.min(100,(xp-floor)/(next-floor)*100))}}
function masteryEvolution(level){return level>=10?'ASCENDED':level>=6?'AWAKENED':level>=3?'EVOLVED':'ROOKIE'}
function ownsTop(id){return (save.ownedTops||['inferno']).includes(id)}
function buyTop(id){const t=top(id);if(id==='inferno'||ownsTop(id))return;if(save.coins<t.price){shopMessage('Not enough coins. You need '+t.price+' coins.','error');return}save.coins-=t.price;save.ownedTops=save.ownedTops||['inferno'];save.ownedTops.push(id);persist();checkAchievements();renderShop();shopMessage(t.name+' unlocked!','success')}
function renderTopSelect(){if(!ownsTop(selected)){selected='inferno';save.selected=selected;persist()}$('#topSelect').innerHTML=TOPS.filter(t=>ownsTop(t.id)).map(t=>'<button class="top-option '+(t.id===selected?'selected':'')+'" data-top="'+t.id+'"><span class="sprite sprite-'+t.id+' " style="--c:#'+t.color.toString(16).padStart(6,'0')+'"></span><span><strong>'+t.name+'</strong><small>'+t.type+' · ATK '+t.atk+' · DEF '+t.def+' · STA '+t.sta+'</small></span></button>').join('');$$('[data-top]').forEach(b=>b.onclick=()=>{selected=b.dataset.top;save.selected=selected;persist();renderTopSelect()})}
function renderCollection(){$('#collectionGrid').innerHTML=TOPS.map(t=>{const owned=ownsTop(t.id),m=masteryProgress(t.id);return '<article class="collection-card"><span class="sprite sprite-'+t.id+' " style="--c:#'+t.color.toString(16).padStart(6,'0')+'"></span><div><strong>'+t.name+'</strong><small>'+t.type+' · '+t.special+'<br>ATK '+t.atk+' / DEF '+t.def+' / STA '+t.sta+'<br>'+(owned?'OWNED · MASTERY LV '+m.level+' · '+masteryEvolution(m.level):t.tier+' · LOCKED · ◆ '+t.price)+'</small>'+(owned?'<div class="mastery-meter"><i style="width:'+m.progress+'%"></i></div><small class="mastery-caption">'+m.xp+' / '+(m.level>=10?'MAX':m.next)+' MASTERY XP</small>':'')+'</div></article>'}).join('')}

const SHOP_ITEMS=[
{id:'attack',name:'ATTACK CORE',icon:'✦',desc:'Increase attack power',stat:'ATK',bonuses:[8,12,16],costs:[120,220,360]},
{id:'defense',name:'GUARD CORE',icon:'◈',desc:'Increase defense power',stat:'DEF',bonuses:[8,12,16],costs:[90,160,260]},
{id:'stamina',name:'SPIN CORE',icon:'✧',desc:'Increase stamina capacity',stat:'STA',bonuses:[8,12,16],costs:[90,160,260]}
];
const SHOP_SKINS=[
{id:'crimson',name:'CRIMSON NOVA',desc:'Hot red energy finish',cost:120,colors:{inferno:0xff536c,thunder:0xff7a55,shadow:0xd65b83,iron:0xd85b65,aqua:0xf05d7b,solar:0xff6948,cyclone:0xe95b49,frost:0xd95a7d}},
{id:'glacier',name:'GLACIER',desc:'Cool icy blue finish',cost:120,colors:{inferno:0x72dfff,thunder:0x82eaff,shadow:0x8cbcff,iron:0x75e8ff,aqua:0x54dfff,solar:0x83dfff,cyclone:0x75d6ed,frost:0xc1f4ff}},
{id:'toxic',name:'TOXIC CIRCUIT',desc:'Electric lime finish',cost:150,colors:{inferno:0xb4f45b,thunder:0xe4f45b,shadow:0xb2e86c,iron:0x9ee58b,aqua:0x65efb0,solar:0xd4ed61,cyclone:0x91f05b,frost:0xa7e88b}}
];
const SHOP_PARTS=[
{id:'aero',name:'AERO DRIVE BIT',slot:'BIT',desc:'+8 speed, agile movement',cost:180,stats:{speed:8}},
{id:'fortress',name:'FORTRESS RATCHET',slot:'RATCHET',desc:'+8 defense, -4 speed',cost:220,stats:{def:8,speed:-4}},
{id:'impact',name:'IMPACT BLADE',slot:'BLADE',desc:'+8 attack, -4 stamina',cost:220,stats:{atk:8,sta:-4}},
{id:'endurance',name:'ENDURANCE BIT',slot:'BIT',desc:'+10 stamina, -5 attack',cost:240,stats:{sta:10,atk:-5}}
];
let activeShopTab='beyblades';
function upgradeLevel(target,id){const value=save.upgrades?.[target]?.[id];return value===true?1:Math.max(0,Math.min(3,Number(value)||0))}
let shopMessageTimer=null;
function shopMessage(message,tone='info'){const el=$('#shopMessage');if(!el)return;el.textContent=message;el.dataset.tone=tone;el.classList.add('show');clearTimeout(shopMessageTimer);shopMessageTimer=setTimeout(()=>el.classList.remove('show'),2600)}
function hasItem(group,id){return (save.inventory?.[group]||[]).includes(id)}
function renderShop(){
 const sel=$('#shopTop');
 const owned=TOPS.filter(t=>ownsTop(t.id));
 if(sel.options.length!==owned.length){const previous=sel.value;sel.innerHTML=owned.map(t=>'<option value="'+t.id+'">'+t.name+'</option>').join('');sel.value=owned.some(t=>t.id===previous)?previous:(ownsTop(selected)?selected:'inferno')}
 const target=sel.value||selected;
 $('#shopCoins').textContent=save.coins;
 const claimed=save.dailyClaim===new Date().toISOString().slice(0,10);
 $('#claimDaily').disabled=claimed;$('#claimDaily').textContent=claimed?'CLAIMED TODAY':'CLAIM +50';
 $$('[data-shop-tab]').forEach(b=>b.classList.toggle('active',b.dataset.shopTab===activeShopTab));
 let cards=[];
 if(activeShopTab==='beyblades')cards=TOPS.filter(t=>t.id!=='inferno').map(t=>{const owned=ownsTop(t.id);return '<article class="shop-card"><div class="shop-icon">✦</div><div class="shop-copy"><strong>'+t.name+'</strong><p>'+t.tier+' · '+t.type+' · '+t.special+'</p><small>ATK '+t.atk+' / DEF '+t.def+' / STA '+t.sta+' / SPD '+t.speed+'</small></div><button class="shop-buy" '+(owned?'disabled':'data-buy-top="'+t.id+'"')+'>'+(owned?'OWNED':'◆ '+t.price)+'</button></article>'});
 if(activeShopTab==='upgrades')cards=SHOP_ITEMS.map(it=>{const level=upgradeLevel(target,it.id),maxed=level>=3,nextCost=it.costs[level],nextBonus=it.bonuses[level],total=it.bonuses.slice(0,level).reduce((a,n)=>a+n,0);return '<article class="shop-card"><div class="shop-icon">'+it.icon+'</div><div class="shop-copy"><strong>'+it.name+'</strong><p>'+it.desc+' for '+top(target).name+'</p><div class="upgrade-levels">'+[1,2,3].map(n=>'<i class="'+(n<=level?'filled':'')+'"></i>').join('')+'</div><small>LEVEL '+level+'/3 · '+(maxed?'MAX · +'+total+' '+it.stat:'NEXT +'+nextBonus+' '+it.stat+' · '+nextCost+' COINS')+'</small></div><button class="shop-buy" data-buy-upgrade="'+it.id+'" '+(maxed?'disabled':'')+'>'+(maxed?'MAXED':'UPGRADE · ◆ '+nextCost)+'</button></article>'});
 if(activeShopTab==='skins')cards=SHOP_SKINS.map(it=>{const owned=hasItem('skins',it.id),equipped=save.equippedSkin?.[target]===it.id;return '<article class="shop-card"><div class="shop-icon">✺</div><div class="shop-copy"><strong>'+it.name+'</strong><p>'+it.desc+' · '+top(target).name+'</p><small>UNLOCKS FOR ALL 8 BEYBLADES</small></div><button class="shop-buy" '+(owned?'data-equip-skin="'+it.id+'"':'data-buy-skin="'+it.id+'"')+' '+(equipped?'disabled':'')+'>'+(equipped?'EQUIPPED':owned?'EQUIP':'◆ '+it.cost)+'</button></article>'});
 if(activeShopTab==='parts')cards=SHOP_PARTS.map(it=>{const owned=hasItem('parts',it.id),equipped=(save.equippedParts?.[target]||[]).includes(it.id);return '<article class="shop-card"><div class="shop-icon">⚙</div><div class="shop-copy"><strong>'+it.name+'</strong><p>'+it.slot+' · '+it.desc+'</p><small>'+(equipped?'EQUIPPED ON '+top(target).name:'EQUIP PER BEYBLADE')+'</small></div><button class="shop-buy" '+(owned?'data-equip-part="'+it.id+'"':'data-buy-part="'+it.id+'"')+' '+(equipped?'disabled':'')+'>'+(equipped?'EQUIPPED':owned?'EQUIP':'◆ '+it.cost)+'</button></article>'});
 if(activeShopTab==='featured'){const day=Math.floor(Date.now()/86400000),skin=SHOP_SKINS[day%SHOP_SKINS.length],part=SHOP_PARTS[(day+1)%SHOP_PARTS.length];cards=[skin,part].map((it,i)=>{const group=i?'parts':'skins',owned=hasItem(group,it.id),cost=Math.floor(it.cost*.8);return '<article class="shop-card"><div class="shop-icon">★</div><div class="shop-copy"><strong>'+it.name+'</strong><p>DAILY FEATURE · '+it.desc+'</p><small>20% OFF · ROTATES DAILY</small></div><button class="shop-buy" data-buy-feature="'+group+':'+it.id+'" '+(owned?'disabled':'')+'>'+(owned?'OWNED':'◆ '+cost)+'</button></article>'})}
 if(activeShopTab==='inventory'){const owned=[...SHOP_SKINS.filter(x=>hasItem('skins',x.id)).map(x=>({name:x.name,desc:'Cosmetic skin'})),...SHOP_PARTS.filter(x=>hasItem('parts',x.id)).map(x=>({name:x.name,desc:x.slot+' performance part'}))];cards=owned.map(x=>'<article class="shop-card"><div class="shop-icon">✓</div><div class="shop-copy"><strong>'+x.name+'</strong><p>'+x.desc+'</p><small>OWNED</small></div></article>');if(!cards.length)cards=['<article class="shop-card"><div class="shop-copy"><strong>INVENTORY EMPTY</strong><p>Purchased skins and parts will appear here.</p></div></article>']}
 $('#shopGrid').innerHTML=cards.join('');
}
function buyShopItem(group,id,discount=1){const item=(group==='skins'?SHOP_SKINS:SHOP_PARTS).find(x=>x.id===id);if(!item||hasItem(group,id))return;const cost=Math.floor(item.cost*discount);if(save.coins<cost){shopMessage('Not enough coins. You need '+cost+' coins.','error');return}save.coins-=cost;save.inventory=save.inventory||{skins:[],parts:[]};save.inventory[group]=save.inventory[group]||[];save.inventory[group].push(id);persist();renderShop();shopMessage(item.name+' unlocked!','success')}
function buyUpgrade(id){const item=SHOP_ITEMS.find(x=>x.id===id),target=$('#shopTop').value;if(!item)return;const level=upgradeLevel(target,id);if(level>=3)return;const cost=item.costs[level],nextLevel=level+1;if(save.coins<cost){shopMessage('Not enough coins. You need '+cost+' coins for Level '+nextLevel+'.','error');return}save.coins-=cost;save.upgrades=save.upgrades||{};save.upgrades[target]=save.upgrades[target]||{};save.upgrades[target][id]=nextLevel;persist();renderShop();shopMessage(item.name+' upgraded to Level '+nextLevel+' for '+top(target).name+'!','success')}
$('#shopGrid').addEventListener('click',e=>{const b=e.target.closest('[data-buy-top],[data-buy-upgrade],[data-buy-skin],[data-buy-part],[data-buy-feature],[data-equip-skin],[data-equip-part]');if(!b||b.disabled)return;if(b.dataset.buyTop)buyTop(b.dataset.buyTop);if(b.dataset.buyUpgrade)buyUpgrade(b.dataset.buyUpgrade);if(b.dataset.buySkin)buyShopItem('skins',b.dataset.buySkin);if(b.dataset.buyPart)buyShopItem('parts',b.dataset.buyPart);if(b.dataset.buyFeature){const [group,id]=b.dataset.buyFeature.split(':');buyShopItem(group,id,.8)}if(b.dataset.equipSkin){save.equippedSkin=save.equippedSkin||{};save.equippedSkin[$('#shopTop').value]=b.dataset.equipSkin;persist();renderShop();shopMessage('Skin equipped on '+top($('#shopTop').value).name+'.','success')}if(b.dataset.equipPart){const target=$('#shopTop').value,part=SHOP_PARTS.find(x=>x.id===b.dataset.equipPart);save.equippedParts=save.equippedParts||{};save.equippedParts[target]=(save.equippedParts[target]||[]).filter(id=>SHOP_PARTS.find(x=>x.id===id)?.slot!==part.slot);save.equippedParts[target].push(part.id);persist();renderShop();shopMessage(part.name+' equipped on '+top(target).name+'.','success')}});
$$('[data-shop-tab]').forEach(b=>b.addEventListener('click',()=>{activeShopTab=b.dataset.shopTab;renderShop()}));
$('#shopTop').addEventListener('change',renderShop);
$('#claimDaily').onclick=()=>{const today=new Date().toISOString().slice(0,10);if(save.dailyClaim===today){shopMessage('Daily supply already claimed today.','info');return}save.dailyClaim=today;save.coins+=50;persist();renderShop();shopMessage('+50 coins added to your wallet!','success')};

const ACHIEVEMENTS=[
{id:'first_win',name:'FIRST VICTORY',desc:'Win your first battle',test:()=>save.wins>=1,reward:75,icon:'🏆'},
{id:'wins_10',name:'RISING STAR',desc:'Win 10 battles',test:()=>save.wins>=10,reward:150,icon:'⭐'},
{id:'wins_25',name:'ARENA ACE',desc:'Win 25 battles',test:()=>save.wins>=25,reward:250,icon:'🥇'},
{id:'wins_50',name:'CLASH LEGEND',desc:'Win 50 battles',test:()=>save.wins>=50,reward:400,icon:'👑'},
{id:'collection_4',name:'COLLECTOR',desc:'Own 4 Beyblades',test:()=>(save.ownedTops||[]).length>=4,reward:120,icon:'💠'},
{id:'collection_all',name:'FULL GARAGE',desc:'Own all 8 Beyblades',test:()=>(save.ownedTops||[]).length>=8,reward:350,icon:'🚀'},
{id:'boss_1',name:'BOSS BREAKER',desc:'Defeat your first Tournament Boss',test:()=>(save.tournament?.bosses||[]).length>=1,reward:180,icon:'⚔️'},
{id:'boss_3',name:'TIER CONQUEROR',desc:'Defeat 3 Tournament Bosses',test:()=>(save.tournament?.bosses||[]).length>=3,reward:350,icon:'🛡️'},
{id:'mastery_3',name:'EVOLUTION BEGINS',desc:'Reach Mastery Level 3 with any Beyblade',test:()=>Object.keys(save.masteryXp||{}).some(id=>masteryLevel(id)>=3),reward:120,icon:'✨'}
];
function checkAchievements(){save.achievements=Array.isArray(save.achievements)?save.achievements:[];let changed=false;for(const a of ACHIEVEMENTS){if(!save.achievements.includes(a.id)&&a.test()){save.achievements.push(a.id);save.coins+=a.reward;changed=true}}if(changed)persist()}
function renderAchievements(){save.achievements=Array.isArray(save.achievements)?save.achievements:[];$('#achievementGrid').innerHTML=ACHIEVEMENTS.map(a=>{const unlocked=save.achievements.includes(a.id);return '<article class="achievement-card '+(unlocked?'unlocked':'locked')+'"><span>'+a.icon+'</span><div><b>'+a.name+'</b><small>'+a.desc+'</small><em>'+(unlocked?'UNLOCKED':'LOCKED')+' · '+a.reward+' COINS</em></div></article>'}).join('')}
function renderProfile(){checkAchievements();renderAchievements();$('#playerName').value=save.name;let total=save.wins+save.losses,wr=total?Math.round(save.wins/total*100):0,owned=(save.ownedTops||['inferno']).filter((id,i,a)=>TOPS.some(t=>t.id===id)&&a.indexOf(id)===i).length;$('#profileStats').innerHTML=[['LEVEL',save.level],['WINS',save.wins],['LOSSES',save.losses],['WIN RATE',wr+'%'],['RANK',rankName()],['RANK PTS',save.rankPoints],['COINS',save.coins],['XP',save.xp],['COLLECTION',owned+' / '+TOPS.length]].map(x=>'<div class="stat"><b>'+x[1]+'</b><small>'+x[0]+'</small></div>').join('')}
function renderHistory(){const el=$('#historyList');el.textContent='';if(!Array.isArray(save.history)||!save.history.length){el.textContent='No battles recorded yet. Your future matches will appear here.';return}save.history.forEach(h=>{const p=document.createElement('p'),b=document.createElement('b');b.textContent=String(h?.result??'');p.append(b,' · '+String(h?.top??'')+' vs '+String(h?.opponent??'')+' · '+String(h?.duration??0)+'s · '+String(h?.date??''));el.appendChild(p)})}
function ownedPartsBySlot(slot){return SHOP_PARTS.filter(p=>p.slot===slot&&hasItem('parts',p.id))}
function equippedForDraft(slot){const id=$('#equip'+slot[0]+slot.slice(1))?.value||'';return SHOP_PARTS.find(p=>p.id===id&&p.slot===slot)||null}
function renderBuilder(){
 const ownedTops=TOPS.filter(t=>ownsTop(t.id));
 $('#buildBase').innerHTML=ownedTops.map(t=>'<option value="'+t.id+'">'+t.name+'</option>').join('');
 const target=ownsTop(selected)?selected:'inferno';
 $('#buildBase').value=target;
 const fill=(id,slot,current)=>{const items=ownedPartsBySlot(slot);$('#'+id).innerHTML='<option value="">— NONE —</option>'+items.map(p=>'<option value="'+p.id+'">'+p.name+'</option>').join('');$('#'+id).value=items.some(p=>p.id===current)?current:''};
 const equipped=save.equippedParts?.[target]||[];
 for(const slot of ['BLADE','RATCHET','BIT']){const current=equipped.find(id=>SHOP_PARTS.find(p=>p.id===id)?.slot===slot)||'';fill('equip'+slot[0]+slot.slice(1).toLowerCase(),slot,current)}
 const skins=SHOP_SKINS.filter(s=>hasItem('skins',s.id));
 $('#equipSkin').innerHTML='<option value="">— DEFAULT COLOR —</option>'+skins.map(s=>'<option value="'+s.id+'">'+s.name+'</option>').join('');
 $('#equipSkin').value=skins.some(s=>s.id===save.equippedSkin?.[target])?save.equippedSkin[target]:'';
 $('#builderTopName').textContent=top(target).name;
 renderBuilderInventory();
 updateBuildStats();
}
function renderBuilderInventory(){
 const skins=SHOP_SKINS.filter(s=>hasItem('skins',s.id));
 const parts=SHOP_PARTS.filter(p=>hasItem('parts',p.id));
 $('#builderInventory').innerHTML='<div class="inventory-group"><b>SKINS · '+skins.length+'</b><p>'+(skins.length?skins.map(s=>s.name).join(' · '):'No skins owned yet')+'</p></div><div class="inventory-group"><b>PARTS · '+parts.length+'</b><p>'+(parts.length?parts.map(p=>p.name+' ('+p.slot+')').join(' · '):'No parts owned yet')+'</p></div>';
}
function updateBuildStats(){
 const id=$('#buildBase').value||'inferno',t=top(id),current=save.equippedParts?.[id]||[];
 const base={atk:t.atk,def:t.def,sta:t.sta,speed:t.speed};
 const draft=['Blade','Ratchet','Bit'].map(s=>$('#equip'+s)?.value).filter(Boolean);
 for(const item of SHOP_ITEMS){const lv=upgradeLevel(id,item.id),bonus=item.bonuses.slice(0,lv).reduce((a,n)=>a+n,0);if(item.stat==='ATK')base.atk+=bonus;if(item.stat==='DEF')base.def+=bonus;if(item.stat==='STA')base.sta+=bonus}
 const equippedStats={...base};current.forEach(pid=>{const p=SHOP_PARTS.find(x=>x.id===pid);if(p)Object.keys(p.stats).forEach(k=>equippedStats[k]+=p.stats[k])});
 const preview={...base};draft.forEach(pid=>{const p=SHOP_PARTS.find(x=>x.id===pid);if(p)Object.keys(p.stats).forEach(k=>preview[k]+=p.stats[k])});
 $('#builderStats').innerHTML='<div class="builder-stat-head"><b>STAT PREVIEW</b><small>EQUIPPED → NEW LOADOUT</small></div>'+[['ATK','atk'],['DEF','def'],['STA','sta'],['SPD','speed']].map(([label,key])=>'<div class="builder-stat-row"><span>'+label+'</span><b>'+equippedStats[key]+'</b><i>→</i><strong>'+preview[key]+'</strong><small>'+(preview[key]-equippedStats[key]>=0?'+':'')+(preview[key]-equippedStats[key])+'</small></div>').join('');
}
function saveBuilderLoadout(){
 const id=$('#buildBase').value,parts=['Blade','Ratchet','Bit'].map(s=>$('#equip'+s).value).filter(Boolean);
 save.equippedParts=save.equippedParts||{};
 save.equippedParts[id]=parts;
 save.equippedSkin=save.equippedSkin||{};
 if($('#equipSkin').value)save.equippedSkin[id]=$('#equipSkin').value;else delete save.equippedSkin[id];
 save.selected=id;selected=id;persist();
 $('#builderMessage').textContent='LOADOUT SAVED · '+top(id).name+' is ready for Battle Setup.';
 $('#builderMessage').classList.add('show');$('#builderMessage').dataset.tone='success';
 renderBuilderInventory();renderTopSelect();
}
function fighter(id,x,y,player){let t=top(id),build=player?save.build:null,atk=t.atk,def=t.def,sta=t.sta,speed=t.speed,mods=save.upgrades?.[id]||{};for(const item of SHOP_ITEMS){const level=upgradeLevel(id,item.id),bonus=item.bonuses.slice(0,level).reduce((sum,n)=>sum+n,0);if(item.stat==='ATK')atk+=bonus;if(item.stat==='DEF')def+=bonus;if(item.stat==='STA')sta+=bonus;}const equipped=save.equippedParts?.[id]||[];for(const partId of equipped){const part=SHOP_PARTS.find(p=>p.id===partId);if(part){atk+=part.stats.atk||0;def+=part.stats.def||0;sta+=part.stats.sta||0;speed+=part.stats.speed||0;}}if(build&&build.base===id){if(build.ring==='aggressive'){atk+=12;def-=5}if(build.ring==='guard'){def+=12;atk-=6}if(build.weight==='heavy'){def+=10;sta-=5}if(build.weight==='light'){sta+=7;def-=5}if(build.tip==='rush'){atk+=5;sta-=5}if(build.tip==='hold'){def+=5;sta+=5}}const skinId=save.equippedSkin?.[id],skin=SHOP_SKINS.find(s=>s.id===skinId);return {id,name:t.name,color:skin?.colors?.[id]||t.color,masteryLevel:masteryLevel(id),x,y,vx:0,vy:0,angle:0,hp:1000,maxHp:1000,spin:100,stamina:100,atk,def,sta,speed,weight:t.weight,player,guard:false,cool:0,burst:0,orbit:Math.random()*6.28}}
function randOther(id){let arr=TOPS.filter(t=>t.id!==id);return arr[Math.floor(Math.random()*arr.length)].id}
function bootBattle(){mode=$('#mode').value;chosenArena=$('#arena').value;tournamentMatch=null;startBattle(randOther(selected),{difficulty:$('#difficulty').value,style:$('#personality').value})}
function fixedUpdate(dt){let m=match,A=m.A,B=m.B;m.time+=dt;let input=readInput();steer(A,input.x,input.y,dt);A.guard=input.guard;if(input.attack&&A.cool<=0){attack(A,B);A.cool=.55}if(input.special&&m.energy>=100){burst(A,B);m.energy=0}if(mode==='local'){steer(B,input.p2x,input.p2y,dt);B.guard=input.p2guard;if(input.p2attack&&B.cool<=0){attack(B,A);B.cool=.55}if(input.p2special&&B.burst>=100){burst(B,A)}}else aiThink(A,B,dt);A.cool=Math.max(0,A.cool-dt);B.cool=Math.max(0,B.cool-dt);collide(A,B,dt);boundary(A,B,dt);drain(A,dt);drain(B,dt);m.energy=Math.min(100,m.energy);m.A.burst=m.energy;$('#energy').style.width=m.energy+'%';$('#energyText').textContent=Math.round(m.energy)+'%';if(Math.floor(m.time*4)!==Math.floor((m.time-dt)*4)){m.records.push(snapshot())}if(A.hp<=0||B.hp<=0)finish(A.hp>=B.hp?'PLAYER':'RIVAL','KNOCKOUT');else if(A.stamina<=0||A.spin<=0||B.stamina<=0||B.spin<=0)finish(A.stamina+A.spin>=B.stamina+B.spin?'PLAYER':'RIVAL','SPIN FINISH');else if(m.time>=m.timeLimit)finish((A.hp/A.maxHp+A.stamina/100+A.spin/100)>=(B.hp/B.maxHp+B.stamina/100+B.spin/100)?'PLAYER':'RIVAL','TIME LIMIT');$('#clock').textContent=String(Math.floor(m.time/60)).padStart(2,'0')+':'+String(Math.floor(m.time%60)).padStart(2,'0');$('#leftStamina').style.width=Math.max(0,A.stamina)+'%';$('#rightStamina').style.width=Math.max(0,B.stamina)+'%';$('#leftHp').style.width=Math.max(0,A.hp/A.maxHp*100)+'%';$('#rightHp').style.width=Math.max(0,B.hp/B.maxHp*100)+'%';$('#leftHpText').textContent='HP '+Math.ceil(A.hp)+'/'+A.maxHp;$('#rightHpText').textContent='HP '+Math.ceil(B.hp)+'/'+B.maxHp;$('#leftSpin').textContent='SPIN '+Math.round(A.spin)+'%';$('#rightSpin').textContent='SPIN '+Math.round(B.spin)+'%'}
function readInput(){let k=scene?.controls||{},down=n=>!!k[n]?.isDown;return {x:Math.abs(touchInput.x)>.04?touchInput.x:(down('D')?1:0)-(down('A')?1:0),y:Math.abs(touchInput.y)>.04?touchInput.y:(down('S')?1:0)-(down('W')?1:0),guard:touchInput.guard||down('E'),attack:touchInput.attack||down('SPACE'),special:touchInput.special||down('SHIFT'),p2x:(down('RIGHT')?1:0)-(down('LEFT')?1:0),p2y:(down('DOWN')?1:0)-(down('UP')?1:0),p2guard:down('CTRL'),p2attack:down('ENTER'),p2special:down('N')}}
function steer(b,x,y,dt){let dx=b.x-480,dy=b.y-270,d=Math.hypot(dx,dy)||1;b.orbit+=dt*(b.speed/80)*(b.player?1:-1);let orbit=.25+(b.speed/360);b.vx+=(-dy/d)*orbit*65*dt+x*310*dt;b.vy+=(dx/d)*orbit*65*dt+y*310*dt;let friction=b.guard?.965:.989;b.vx*=Math.pow(friction,dt*60);b.vy*=Math.pow(friction,dt*60);let cap=150+b.speed*.9,vel=Math.hypot(b.vx,b.vy);if(vel>cap){b.vx=b.vx/vel*cap;b.vy=b.vy/vel*cap}b.x+=b.vx*dt;b.y+=b.vy*dt;b.angle+=dt*(8+b.speed*.13)*(b.spin/100);if(b.guard){b.stamina=Math.max(0,b.stamina-.012);b.vx*=.995;b.vy*=.995}}
function aiThink(A,B,dt){
const dx=A.x-B.x,dy=A.y-B.y,d=Math.hypot(dx,dy)||1;
const hard=match.difficulty==='Hard'?1.12:match.difficulty==='Easy'?.76:1;
const boss=!!match.boss;
let style=match.aiStyle;
if(boss){
 const phase=B.spin<30?3:B.spin<65||B.stamina<55?2:1;
 if(phase!==match.bossPhase){match.bossPhase=phase;match.events.push({time:match.time,type:'BOSS PHASE '+phase});}
 if(phase===2&&match.bossTier%2===0)style='Strategic';
 if(phase===2&&match.bossTier%2===1)style='Defensive';
 if(phase===3)style='Aggressive';
}
const nx=dx/d,ny=dy/d;
const playerSpeed=Math.hypot(A.vx,A.vy);
const orbit=style==='Aggressive'?.18:style==='Defensive'?1.05:style==='Strategic'?.72:.48;
let x=nx-ny*orbit,y=ny+nx*orbit;
if(style==='Defensive'&&d<150){x=-nx*.9-ny*.25;y=-ny*.9+nx*.25;}
if(style==='Strategic'){
 const lead=Math.min(.32,d/500);
 x=nx-(A.vx/180)*lead-ny*orbit;
 y=ny-(A.vy/180)*lead+nx*orbit;
}
if(style==='Aggressive'&&d>100){x*=1.16;y*=1.16;}
steer(B,x*hard,y*hard,dt);
const close=d<112;
const threatened=playerSpeed>105&&d<145;
B.guard=(style==='Defensive'&&d<118)||(style==='Strategic'&&threatened)||(boss&&match.bossPhase===2&&d<105);
const attackChance=style==='Aggressive'?.095:style==='Strategic'?.07:style==='Defensive'?.045:.06;
if(close&&B.cool<=0&&Math.random()<(match.difficulty==='Hard'?attackChance:attackChance*.62)){
 attack(B,A);B.cool=style==='Aggressive'?.48:.62;
}
const canBurst=match.enemyEnergy>=100&&(match.difficulty==='Hard'||boss);
const burstChance=boss&&match.bossPhase===3?.045:.018;
if(canBurst&&d<155&&Math.random()<burstChance)burst(B,A);
}
function attack(a,b){let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;b.hp=Math.max(0,b.hp-Math.round((a.atk*(.08*2000/2400))*(b.guard?.48:1)));a.vx+=dx/d*105;a.vy+=dy/d*105;a.spin=Math.max(0,a.spin-.4);if(d<150){a.vx+=dx/d*55;a.vy+=dy/d*55}if(a.player)match.energy=Math.min(100,match.energy+4);else if(mode==='local'&&a===match.B)a.burst=Math.min(100,(a.burst||0)+4);else match.enemyEnergy=Math.min(100,match.enemyEnergy+4);tone(190,.07)}
function burst(a,b){let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;a.vx+=dx/d*310;a.vy+=dy/d*310;a.spin=Math.min(100,a.spin+8);a.stamina=Math.min(100,a.stamina+7);a.burst=0;for(let i=0;i<30;i++)spawnParticle(a.x,a.y,a.color);if(a.player){match.energy=0;match.ultimates=(match.ultimates||0)+1}else if(mode==='local'&&a===match.B)a.burst=0;else match.enemyEnergy=0;match.events.push({time:match.time,type:'ULTIMATE BURST'});tone(520,.3)}
function collide(a,b,dt){let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;if(d<48){let nx=dx/d,ny=dy/d,rel=Math.hypot(a.vx-b.vx,a.vy-b.vy),impact=Math.min(2.6,.55+rel/135),nxv=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;if(Math.abs(nxv)>10&&match.time-(match.lastClashDamage??-1)>.22){match.lastClashDamage=match.time;let impulse=(a.weight+b.weight)*.11*impact,defA=a.guard?.42:1,defB=b.guard?.42:1;a.vx-=nx*impulse/(a.weight/70)*defA;a.vy-=ny*impulse/(a.weight/70)*defA;b.vx+=nx*impulse/(b.weight/70)*defB;b.vy+=ny*impulse/(b.weight/70)*defB;a.stamina-=impact*(b.atk/100)*.24*defA;b.stamina-=impact*(a.atk/100)*.24*defB;a.hp=Math.max(0,a.hp-Math.round(impact*a.atk*(.012*2000/2400)*defA));b.hp=Math.max(0,b.hp-Math.round(impact*b.atk*(.012*2000/2400)*defB));a.spin-=impact*.08;b.spin-=impact*.08;match.energy=Math.min(100,match.energy+5);if(mode==='local')b.burst=Math.min(100,(b.burst||0)+5);else match.enemyEnergy=Math.min(100,match.enemyEnergy+5);match.collisions++;if(match.collisions%3===0)match.events.push({time:match.time,type:'CLASH'});for(let i=0;i<Math.min(18,Math.ceil(impact*8));i++)spawnParticle((a.x+b.x)/2,(a.y+b.y)/2,i%2?a.color:b.color);if(save.settings.shake)scene.cameras.main.shake(90,Math.min(.008,impact*.002));tone(95+impact*45,.1)}let overlap=(48-d)/2;a.x-=nx*overlap;a.y-=ny*overlap;b.x+=nx*overlap;b.y+=ny*overlap}}
function boundary(a,b,dt){for(let f of [a,b]){let dx=f.x-480,dy=f.y-270,d=Math.hypot(dx,dy)||1,limit=212;if(d>limit){let nx=dx/d,ny=dy/d,impact=Math.abs(f.vx*nx+f.vy*ny);if(d>238&&impact>42){finish(f.player?'RIVAL':'PLAYER','RING OUT');return}f.x=480+nx*limit;f.y=270+ny*limit;let dot=f.vx*nx+f.vy*ny;f.vx-=2*dot*nx;f.vy-=2*dot*ny;f.stamina-=.1}}}
function drain(b,dt){let base=(.025+(100-b.sta)*.0007)*(b.guard?1.25:1);b.spin=Math.max(0,b.spin-base*dt*5);b.stamina=Math.max(0,b.stamina-(.018+(100-b.def)*.00035)*dt*3);if(b.spin<30){b.vx*=.996;b.vy*=.996}}
function spawnParticle(x,y,color){if(!save.settings.particles)return;let a=Math.random()*Math.PI*2,s=30+Math.random()*190;scene.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.25+Math.random()*.35,color})}
// ARENA TEXTURES — static themed backdrop painted once per battle onto an
// offscreen canvas (wall motifs, textured floor, rivet rail, vignette), then
// shown as a single image behind the dynamic graphics layer.
// ARENA TEXTURES — static themed backdrop painted once per battle onto an
// offscreen canvas (wall motifs, textured floor, rivet rail, vignette), then
// shown as a single image behind the dynamic graphics layer.
function hexColor(n){return '#'+(n>>>0&0xffffff).toString(16).padStart(6,'0')}
function rgbaColor(n,a){return 'rgba('+(n>>16&255)+','+(n>>8&255)+','+(n&255)+','+a+')'}
function shadeColor(n,f){let r=n>>16&255,g=n>>8&255,b=n&255;if(f<0){r*=1+f;g*=1+f;b*=1+f}else{r+=(255-r)*f;g+=(255-g)*f;b+=(255-b)*f}return 'rgb('+Math.round(r)+','+Math.round(g)+','+Math.round(b)+')'}
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const ARENA_CANVAS_CACHE={};
function getArenaCanvas(arena){return ARENA_CANVAS_CACHE[arena]||(ARENA_CANVAS_CACHE[arena]=buildArenaCanvas(arena))}
function buildArenaCanvas(arena){
 const ar=ARENAS[arena]||ARENAS.classic,rnd=mulberry32({classic:7,neon:19,volcano:31,ice:47}[arena]||3);
 const c=document.createElement('canvas');c.width=960;c.height=540;const x=c.getContext('2d');
 // ---- backdrop wall
 const wall=x.createLinearGradient(0,0,0,540);
 wall.addColorStop(0,shadeColor(ar.bg,-.5));wall.addColorStop(.35,shadeColor(ar.bg,-.05));wall.addColorStop(1,shadeColor(ar.bg,-.62));
 x.fillStyle=wall;x.fillRect(0,0,960,540);
 if(arena==='classic'){
  x.fillStyle='rgba(0,0,0,.4)';x.fillRect(0,0,960,66);
  for(let row=0;row<5;row++){const y=5+row*12;for(let i=0;i<64;i++){const px=4+i*15+(row%2)*7;if(rnd()<.8){x.fillStyle=rnd()<.14?rgbaColor(ar.accent,.85):'rgba(215,232,255,'+(0.14+rnd()*.30).toFixed(3)+')';x.fillRect(px,y,4,5)}}}
  for(let i=0;i<6;i++){const bx=60+i*150+rnd()*30-15;x.fillStyle=rgbaColor(ar.accent,.4);x.fillRect(bx,70,66,9);x.fillStyle='rgba(255,255,255,.22)';x.fillRect(bx,70,66,3)}
  for(const sx of [170,480,790]){const beam=x.createRadialGradient(sx,-30,8,sx,-30,340);beam.addColorStop(0,'rgba(255,255,255,.30)');beam.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=beam;x.beginPath();x.moveTo(sx-30,0);x.lineTo(sx+30,0);x.lineTo(sx+155,300);x.lineTo(sx-155,300);x.closePath();x.fill()}
 }
 if(arena==='neon'){
  const hz=x.createLinearGradient(0,0,0,160);hz.addColorStop(0,rgbaColor(0xff4fbd,.5));hz.addColorStop(1,rgbaColor(0xff4fbd,0));x.fillStyle=hz;x.fillRect(0,0,960,160);
  const hz2=x.createLinearGradient(0,0,0,120);hz2.addColorStop(0,rgbaColor(0x55f4e7,.30));hz2.addColorStop(1,rgbaColor(0x55f4e7,0));x.fillStyle=hz2;x.fillRect(0,0,960,120);
  for(let yy=6;yy<132;yy+=13)for(let xx=8;xx<956;xx+=13){if(rnd()<.55){x.fillStyle='rgba(120,255,244,'+(0.10+rnd()*.26).toFixed(3)+')';x.fillRect(xx,yy,3,3)}}
  for(let i=0;i<12;i++){const px=rnd()<.5?12+rnd()*46:900+rnd()*46;x.fillStyle=rgbaColor(0x55f4e7,.6);x.fillRect(px,50+rnd()*280,3,40+rnd()*90)}
 }
 if(arena==='volcano'){
  for(let i=0;i<560;i++){x.fillStyle='rgba(0,0,0,'+(0.06+rnd()*.3).toFixed(3)+')';x.fillRect(rnd()*960,rnd()*155,2+rnd()*6,2+rnd()*5)}
  for(let i=0;i<9;i++){let px=rnd()*960,py=0;x.beginPath();x.moveTo(px,py);for(let k=0;k<6;k++){px+=(rnd()-.5)*90;py+=15+rnd()*22;x.lineTo(px,py)}x.strokeStyle=rgbaColor(0xff8050,.65);x.lineWidth=3;x.stroke();x.strokeStyle=rgbaColor(0xffc34f,.95);x.lineWidth=1.5;x.stroke()}
  const ht=x.createLinearGradient(0,360,0,540);ht.addColorStop(0,rgbaColor(0xff8050,0));ht.addColorStop(1,rgbaColor(0xff8050,.30));x.fillStyle=ht;x.fillRect(0,360,960,180)
 }
 if(arena==='ice'){
  for(let i=0;i<80;i++){const px=rnd()*960,py=rnd()*170,s=12+rnd()*30;x.beginPath();x.moveTo(px,py);x.lineTo(px+s,py+s*.5);x.lineTo(px+s*.3,py+s);x.closePath();x.fillStyle='rgba(155,234,255,'+(0.06+rnd()*.16).toFixed(3)+')';x.fill()}
  for(let i=0;i<50;i++){const px=rnd()*960,py=rnd()*150;x.fillStyle='rgba(255,255,255,'+(0.3+rnd()*.6).toFixed(3)+')';x.fillRect(px,py,3,3);if(rnd()<.45){x.fillRect(px-3,py+1,9,1);x.fillRect(px+1,py-3,1,9)}}
 }
 const ts=x.createLinearGradient(0,0,0,30);ts.addColorStop(0,rgbaColor(ar.accent,.55));ts.addColorStop(1,rgbaColor(ar.accent,0));x.fillStyle=ts;x.fillRect(0,0,960,30);
 // ---- stadium bowl
 x.fillStyle='rgba(2,6,14,.7)';x.beginPath();x.ellipse(480,293,445,217,0,0,6.2832);x.fill();
 x.fillStyle=hexColor(0x536481);x.beginPath();x.ellipse(480,270,430,207,0,0,6.2832);x.fill();
 x.strokeStyle=hexColor(ar.rail);x.lineWidth=15;x.beginPath();x.ellipse(480,264,425,202,0,0,6.2832);x.stroke();
 x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=3;x.beginPath();x.ellipse(480,258,425,202,0,Math.PI*1.12,Math.PI*1.88);x.stroke();
 for(let a=0;a<6.283;a+=.13){x.fillStyle='rgba(10,16,30,.85)';x.fillRect(480+Math.cos(a)*425-2,264+Math.sin(a)*202-2,4,4);x.fillStyle='rgba(255,255,255,.35)';x.fillRect(480+Math.cos(a)*425-2,264+Math.sin(a)*202-2,4,1)}
 // ---- floor (clipped to the playfield ellipse)
 x.save();x.beginPath();x.ellipse(480,270,410,195,0,0,6.2832);x.clip();
 const fl=x.createRadialGradient(480,250,40,480,270,430);
 fl.addColorStop(0,shadeColor(ar.floor,.26));fl.addColorStop(.55,hexColor(ar.floor));fl.addColorStop(1,shadeColor(ar.floor,-.5));
 x.fillStyle=fl;x.fillRect(60,70,840,400);
 const wash=x.createRadialGradient(480,270,60,480,270,420);
 wash.addColorStop(0,rgbaColor(ar.accent,.10));wash.addColorStop(1,rgbaColor(ar.accent,0));
 x.fillStyle=wash;x.fillRect(60,70,840,400);
 for(let i=0;i<2200;i++){x.fillStyle=rnd()<.5?'rgba(255,255,255,'+(0.02+rnd()*.07).toFixed(3)+')':'rgba(0,0,0,'+(0.03+rnd()*.10).toFixed(3)+')';x.fillRect(60+rnd()*840,70+rnd()*400,1+rnd()*2,1+rnd()*2)}
 for(let i=0;i<8;i++){x.strokeStyle='rgba(255,255,255,'+(0.06+rnd()*.09).toFixed(3)+')';x.lineWidth=8+rnd()*18;x.beginPath();x.ellipse(480+(rnd()-.5)*80,270+(rnd()-.5)*40,120+rnd()*250,58+rnd()*110,0,rnd()*6.28,rnd()*3+1);x.stroke()}
 if(arena==='classic'){
  x.strokeStyle='rgba(255,255,255,.3)';x.lineWidth=4;x.beginPath();x.ellipse(480,270,120,58,0,0,6.2832);x.stroke();
  x.strokeStyle=rgbaColor(ar.accent,.7);x.lineWidth=3;x.beginPath();x.ellipse(480,270,84,40,0,0,6.2832);x.stroke();
  x.fillStyle='rgba(255,255,255,.24)';x.beginPath();for(let i=0;i<10;i++){const r=i%2?15:36,a=-Math.PI/2+i*Math.PI/5,px=480+Math.cos(a)*r,py=270+Math.sin(a)*r*.6;i?x.lineTo(px,py):x.moveTo(px,py)}x.closePath();x.fill()
 }
 if(arena==='neon'){
  for(let i=0;i<16;i++){let px=90+rnd()*780,py=90+rnd()*360;x.strokeStyle=rgbaColor(ar.accent,.34);x.lineWidth=2;x.beginPath();x.moveTo(px,py);for(let k=0;k<4;k++){if(rnd()<.5)px+=(rnd()-.5)*180;else py+=(rnd()-.5)*120;x.lineTo(px,py)}x.stroke();x.fillStyle=rgbaColor(ar.accent,.8);x.fillRect(px-3,py-3,6,6)}
 }
 if(arena==='volcano'){
  for(let i=0;i<12;i++){let px=90+rnd()*780,py=90+rnd()*360;const pts=[[px,py]];for(let k=0;k<5;k++){px+=(rnd()-.5)*160;py+=(rnd()-.5)*110;pts.push([px,py])}
   x.strokeStyle='rgba(0,0,0,.65)';x.lineWidth=5;x.beginPath();pts.forEach((p,k)=>k?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke();
   x.strokeStyle=rgbaColor(0xff8050,.75);x.lineWidth=2;x.stroke();
   x.fillStyle=rgbaColor(0xffc34f,.95);x.fillRect(pts[3][0]-2,pts[3][1]-2,4,4)}
 }
 if(arena==='ice'){
  for(let i=0;i<20;i++){let px=90+rnd()*780,py=90+rnd()*360;x.strokeStyle='rgba(235,252,255,'+(0.2+rnd()*.3).toFixed(3)+')';x.lineWidth=2;x.beginPath();x.moveTo(px,py);for(let k=0;k<4;k++){px+=(rnd()-.5)*130;py+=(rnd()-.5)*90;x.lineTo(px,py)}x.stroke()}
  for(let i=0;i<90;i++){x.fillStyle='rgba(255,255,255,'+(0.2+rnd()*.55).toFixed(3)+')';x.fillRect(90+rnd()*780,90+rnd()*360,2+rnd()*2,2+rnd()*2)}
 }
 x.strokeStyle='rgba(255,255,255,.13)';x.lineWidth=1.5;
 for(let gy=95;gy<470;gy+=35){x.beginPath();x.moveTo(85,gy);x.lineTo(875,gy);x.stroke()}
 for(let gx=100;gx<900;gx+=38){x.beginPath();x.moveTo(gx,85);x.lineTo(gx,455);x.stroke()}
 x.strokeStyle='rgba(0,0,0,.16)';x.lineWidth=64;x.beginPath();x.ellipse(480,270,410,195,0,0,6.2832);x.stroke();
 x.strokeStyle='rgba(0,0,0,.22)';x.lineWidth=40;x.beginPath();x.ellipse(480,270,410,195,0,0,6.2832);x.stroke();
 x.strokeStyle='rgba(0,0,0,.32)';x.lineWidth=22;x.beginPath();x.ellipse(480,270,410,195,0,0,6.2832);x.stroke();
 x.strokeStyle=rgbaColor(ar.accent,.4);x.lineWidth=7;x.beginPath();x.ellipse(480,270,403,189,0,0,6.2832);x.stroke();
 x.restore();
 x.strokeStyle=rgbaColor(ar.accent,.8);x.lineWidth=5;x.beginPath();x.ellipse(480,270,340,162,0,0,6.2832);x.stroke();
 x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=3;x.beginPath();x.ellipse(480,270,85,40,0,0,6.2832);x.stroke();
 // ---- vignette
 const vg=x.createRadialGradient(480,270,240,480,270,560);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.55)');x.fillStyle=vg;x.fillRect(0,0,960,540);
 return c;
}
function makeAmbient(arena){
 const rnd=mulberry32({classic:101,neon:202,volcano:303,ice:404}[arena]||9);
 const cfg={classic:{n:30,cols:[0xbcd6ff,0xd8e8ff],sz:[1,3],al:.34,mode:'bob',amp:[4,12],sp:[.3,.9],vy:10},
 neon:{n:34,cols:[0xff4fbd,0x55f4e7,0xfff18a],sz:[1,3],al:.55,mode:'bob',amp:[3,10],sp:[.5,1.4],vy:14},
 volcano:{n:36,cols:[0xffa64d,0xff8050,0xffd36a],sz:[2,4],al:.75,mode:'rise',amp:[2,7],sp:[.6,1.6],vy:16},
 ice:{n:40,cols:[0xd8f4ff,0x9beaff,0xffffff],sz:[1,3],al:.65,mode:'snow',amp:[5,16],sp:[.25,.7],vy:9}}[arena]||{n:24,cols:[0xbcd6ff],sz:[1,2],al:.3,mode:'bob',amp:[4,10],sp:[.3,.8],vy:10};
 const out=[];
 for(let i=0;i<cfg.n;i++)out.push({x:90+rnd()*780,y:90+rnd()*360,sp:cfg.sp[0]+rnd()*(cfg.sp[1]-cfg.sp[0]),ph:rnd()*6.28,amp:cfg.amp[0]+rnd()*(cfg.amp[1]-cfg.amp[0]),sz:cfg.sz[0]+Math.floor(rnd()*(cfg.sz[1]-cfg.sz[0]+1)),c:cfg.cols[Math.floor(rnd()*cfg.cols.length)],al:cfg.al*(.6+rnd()*.6),mode:cfg.mode,vy:cfg.vy+rnd()*14});
 return out;
}
function renderArena(sc){
 const g=sc.fxG,pg=sc.partG;g.clear();pg.clear();
 const ar=ARENAS[chosenArena],t=(sc.time?sc.time.now:0)/1000,showAmbient=save.settings.particles!==false;
 if(showAmbient&&sc.ambient){for(const p of sc.ambient){let ax=p.x+Math.sin(t*p.sp+p.ph)*p.amp*.7,ay;
  if(p.mode==='rise'){ay=p.y-((t*p.vy+p.ph*60)%400);if(ay<72)ay+=400}
  else if(p.mode==='snow'){ay=p.y+((t*p.vy+p.ph*60)%400);if(ay>468)ay-=400}
  else ay=p.y+Math.cos(t*p.sp*.8+p.ph)*p.amp;
  g.fillStyle(p.c,Math.max(0,Math.min(.9,p.al*(.55+.45*Math.sin(t*2.5+p.ph)))));g.fillRect(ax,ay,p.sz,p.sz)}}
 g.lineStyle(3,ar.accent,.5);g.beginPath();
 for(let i=0;i<10;i++){const a0=t*.3+i*.6283,a1=a0+.30;for(let k=0;k<=5;k++){const a=a0+(a1-a0)*k/5,px=480+Math.cos(a)*340,py=270+Math.sin(a)*162;k?g.lineTo(px,py):g.moveTo(px,py)}}
 g.strokePath();
 g.fillStyle(ar.accent,.15+.09*Math.sin(t*2.2));g.fillEllipse(480,270,170,80);
 const posA=paintBey(sc.texA,match.A),posB=paintBey(sc.texB,match.B);
 sc.imgA.setPosition(posA.x,posA.y).setDepth(2.4+posA.y*.0002);
 sc.imgB.setPosition(posB.x,posB.y).setDepth(2.4+posB.y*.0002);
 for(let p of sc.particles){p.x+=p.vx/60;p.y+=p.vy/60;p.life-=1/60;pg.fillStyle(p.color,Math.max(0,p.life*2));pg.fillRect(480+(p.x-480)*1.35,270+(p.y-270)*.88,5,5)}
 sc.particles=sc.particles.filter(p=>p.life>0);
}
// BEY RENDER — visible physical layers (bit → ratchet disk → blade ring → hub),
// painted once per top+skin into cached art canvases, composited per frame with
// rotation (art authored round; squash applied at composite, same as before).
const BEY_CFG={
 inferno:{lobes:6,inner:.55,outer:1.02,shape:'blade',accent:0xffd078},
 thunder:{lobes:8,inner:.62,outer:1.08,shape:'claw',accent:0xfff18a},
 shadow:{lobes:5,inner:.48,outer:1.0,shape:'star',accent:0xd8baff},
 iron:{lobes:8,inner:.76,outer:.98,shape:'shield',accent:0xc7f5ff},
 aqua:{lobes:3,inner:.48,outer:1.05,shape:'wave',accent:0x9affed},
 solar:{lobes:7,inner:.6,outer:1.12,shape:'sun',accent:0xffe0a0},
 cyclone:{lobes:4,inner:.42,outer:1.12,shape:'hook',accent:0xd8ff9c},
 frost:{lobes:6,inner:.66,outer:1.04,shape:'crystal',accent:0xe2f4ff}
};
const BEY_ART={};
function beyArt(id,color){
 const key=id+'|'+Number(color).toString(16);
 if(BEY_ART[key])return BEY_ART[key];
 const up=document.createElement('canvas');up.width=up.height=112;paintBeyUpper(up.getContext('2d'),id,color);
 const lo=document.createElement('canvas');lo.width=lo.height=112;paintBeyLower(lo.getContext('2d'),id);
 return BEY_ART[key]={up,lo};
}
function beyBlades(cfg){
 const n=cfg.lobes<=6?2:3;
 const PHASE={blade:.4,claw:1.0,star:.1,shield:.75,wave:1.9,sun:.05,hook:1.4,crystal:2.6};
 const ph=PHASE[cfg.shape]||0,out=[];
 for(let i=0;i<n;i++){
  const ca=ph+i*2*Math.PI/n+(i%2?.22:-.18);
  let TIP=38.5;
  if(cfg.shape==='hook')TIP=41;
  if(cfg.shape==='shield')TIP=35;
  if(i===0)TIP+=1.5;else if(i===1)TIP-=1.5;
  out.push({ca,TIP,mini:false});
 }
 if(out.length===2)out.push({ca:(out[0].ca+out[1].ca)/2,TIP:30,mini:true});
 return out;
}
function bp(C,ang,rad){return [C+Math.cos(ang)*rad,C+Math.sin(ang)*rad]}
function hexPath(x,C,r,rot){x.beginPath();for(let i=0;i<6;i++){const a=rot+i*Math.PI/3,px=C+Math.cos(a)*r,py=C+Math.sin(a)*r;i?x.lineTo(px,py):x.moveTo(px,py)}x.closePath()}
function paintBeyUpper(x,id,color){
 const cfg=BEY_CFG[id]||BEY_CFG.inferno,C=56,blades=beyBlades(cfg);
 // white faceted body disk
 const bg=x.createLinearGradient(C-24,C-26,C+22,C+26);
 bg.addColorStop(0,'#f6f9fd');bg.addColorStop(.55,'#dfe7f1');bg.addColorStop(1,'#b9c4d3');
 x.beginPath();x.arc(C,C,27,0,6.2832);x.fillStyle=bg;x.fill();
 x.beginPath();x.arc(C,C,27,0,6.2832);x.strokeStyle='rgba(8,14,26,.9)';x.lineWidth=3;x.stroke();
 // layered plastic rim
 x.beginPath();x.arc(C,C,25.2,0,6.2832);x.strokeStyle='rgba(74,88,110,.5)';x.lineWidth=2.5;x.stroke();
 // plate seams, accent inlays and rivets at the valleys
 const n=blades.length;
 for(let i=0;i<n;i++){
  const a1=blades[i].ca,a2=blades[(i+1)%n].ca+(i===n-1?Math.PI*2:0),ga=(a1+a2)/2;
  x.strokeStyle='rgba(88,102,126,.85)';x.lineWidth=1.4;
  x.beginPath();x.moveTo(...bp(C,ga-.10,17));x.lineTo(...bp(C,ga-.10,25));x.stroke();
  x.beginPath();x.moveTo(...bp(C,ga+.12,17));x.lineTo(...bp(C,ga+.12,25));x.stroke();
  x.strokeStyle='rgba(88,102,126,.6)';
  x.beginPath();x.moveTo(...bp(C,ga-.10,21.5));x.lineTo(...bp(C,ga+.12,21.5));x.stroke();
  const i1=bp(C,ga-.15,25.6),i2=bp(C,ga+.15,25.6),i3=bp(C,ga,21.8);
  x.beginPath();x.moveTo(i1[0],i1[1]);x.lineTo(i2[0],i2[1]);x.lineTo(i3[0],i3[1]);x.closePath();
  x.fillStyle=hexColor(cfg.accent);x.fill();
  x.strokeStyle='rgba(8,14,26,.7)';x.lineWidth=1;x.stroke();
  x.fillStyle='#5a677d';
  x.beginPath();x.arc(...bp(C,ga-.30,23.6),1.6,0,6.2832);x.fill();
  x.beginPath();x.arc(...bp(C,ga+.32,23.6),1.6,0,6.2832);x.fill();
 }
 // big sweeping barbed blades in the top's color
 for(const b of blades){
  const ca=b.ca,T=b.TIP,S=b.mini?.7:1;
  const R1=b.mini?22:26,R2=b.mini?26.5:31,FAC=b.mini?19:23;
  const P=[bp(C,ca-.62*S,13),bp(C,ca-.40*S,R1),bp(C,ca-.24*S,R2),bp(C,ca+.10*S,T),bp(C,ca+.26*S,T*.72),bp(C,ca+.38*S,T*.84),bp(C,ca+.54*S,T*.66),bp(C,ca+.66*S,14)];
  x.beginPath();x.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++)x.lineTo(P[i][0],P[i][1]);x.closePath();
  const gr=x.createLinearGradient(P[3][0],P[3][1],P[0][0],P[0][1]);
  gr.addColorStop(0,shadeColor(color,.5));gr.addColorStop(.55,hexColor(color));gr.addColorStop(1,shadeColor(color,-.55));
  x.fillStyle=gr;x.fill();
  // darker root facet for depth
  x.beginPath();x.moveTo(P[0][0],P[0][1]);
  x.lineTo(...bp(C,ca-.34*S,FAC));x.lineTo(...bp(C,ca+.50*S,FAC));x.lineTo(P[7][0],P[7][1]);x.closePath();
  x.fillStyle=shadeColor(color,-.5);x.globalAlpha=.45;x.fill();x.globalAlpha=1;
  x.beginPath();x.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++)x.lineTo(P[i][0],P[i][1]);x.closePath();
  x.strokeStyle='rgba(8,14,26,.9)';x.lineWidth=2.5;x.stroke();
  // spine highlight + light barbed tip edges
  x.strokeStyle=shadeColor(color,.65);x.lineWidth=1.5;
  x.beginPath();x.moveTo(...bp(C,ca-.02*S,17));x.lineTo(P[3][0],P[3][1]);x.stroke();
  x.beginPath();x.moveTo(P[2][0],P[2][1]);x.lineTo(P[3][0],P[3][1]);x.lineTo(P[4][0],P[4][1]);x.lineTo(P[5][0],P[5][1]);x.lineTo(P[6][0],P[6][1]);x.stroke();
 }
 // central chip: glow ring, metal ring, dark glass, glowing hex emblem
 x.beginPath();x.arc(C,C,15.5,0,6.2832);x.strokeStyle=rgbaColor(cfg.accent,.4);x.lineWidth=5;x.stroke();
 x.beginPath();x.arc(C,C,13.5,0,6.2832);x.fillStyle='#0e1729';x.fill();
 x.strokeStyle=hexColor(cfg.accent);x.lineWidth=2.5;x.stroke();
 x.strokeStyle=hexColor(cfg.accent);x.lineWidth=2;
 for(let i=0;i<4;i++){const t=i*Math.PI/2+Math.PI/4;x.beginPath();x.arc(C,C,15.8,t-.22,t+.22);x.stroke()}
 x.beginPath();x.arc(C,C,11,0,6.2832);x.fillStyle='#e7eef7';x.fill();
 x.beginPath();x.arc(C,C,9,0,6.2832);x.fillStyle='#0c1e38';x.fill();
 hexPath(x,C,5.8,.26);x.fillStyle=hexColor(cfg.accent);x.fill();
 x.strokeStyle=shadeColor(cfg.accent,.5);x.lineWidth=1;x.stroke();
 x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.arc(C-2.4,C-2.4,1.5,0,6.2832);x.fill();
 x.strokeStyle='rgba(0,0,0,.12)';x.lineWidth=2;x.beginPath();x.arc(C,C,24,2.4,3.6);x.stroke();
}
function paintBeyLower(x,id){
 const C=56,R=32;
 const gr=x.createLinearGradient(C,C-R,C,C+R);
 gr.addColorStop(0,'#57616f');gr.addColorStop(.45,'#2c333f');gr.addColorStop(1,'#141922');
 x.beginPath();x.arc(C,C,R,0,6.2832);x.fillStyle=gr;x.fill();
 x.strokeStyle='rgba(5,8,14,.95)';x.lineWidth=3;x.stroke();
 for(let i=0;i<20;i++){const t=i*Math.PI*2/20;
  x.save();x.translate(C+Math.cos(t)*(R-4),C+Math.sin(t)*(R-4));x.rotate(t);
  x.fillStyle=i%2?'rgba(8,11,17,.85)':'rgba(134,146,164,.5)';x.fillRect(-2,-4,4,8);x.restore()}
 x.beginPath();x.arc(C,C,23,0,6.2832);x.strokeStyle='rgba(255,255,255,.2)';x.lineWidth=1.5;x.stroke();
 x.beginPath();x.arc(C,C,14,0,6.2832);x.fillStyle='#14181f';x.fill();x.strokeStyle='#0a0d13';x.lineWidth=2;x.stroke();
 for(let i=0;i<4;i++){const t=i*Math.PI/2+Math.PI/4;x.beginPath();x.arc(C+Math.cos(t)*19,C+Math.sin(t)*19,2.2,0,6.2832);x.fillStyle='#7c8798';x.fill()}
}
function paintBey(tex,b){
 const ctx=tex.context,W=tex.width,C=W/2;
 const x=480+(b.x-480)*1.35,y=270+(b.y-270)*.88,scale=.84+b.y/270*.2,r=31*scale,s=r/31;
 ctx.clearRect(0,0,W,W);
 ctx.fillStyle='rgba(2,7,17,.55)';ctx.beginPath();ctx.ellipse(C+5*s,C+20*s,r*1.25,r*.54,0,0,6.2832);ctx.fill();
 const ml=b.masteryLevel||1;
 if(ml>=3){const tier=ml>=10?3:ml>=6?2:1;
  ctx.lineWidth=tier===3?5:3;ctx.strokeStyle=rgbaColor(tier===3?0xffd477:tier===2?0x9d8bff:0x58e8ef,.48+tier*.12);
  ctx.beginPath();ctx.ellipse(C,C+5*s,r*(1.55+tier*.08),r*(.88+tier*.05),0,0,6.2832);ctx.stroke();
  if(tier>=2){ctx.lineWidth=2;ctx.strokeStyle=rgbaColor(tier===3?0xffefaa:0xc8baff,.45);ctx.beginPath();ctx.ellipse(C,C+5*s,r*1.78,r*1.02,0,0,6.2832);ctx.stroke()}}
 const by=C+27*s;
 ctx.fillStyle='#161b27';ctx.beginPath();ctx.moveTo(C-7*s,by-4*s);ctx.lineTo(C+7*s,by-4*s);ctx.lineTo(C+4.5*s,by+9*s);ctx.lineTo(C-4.5*s,by+9*s);ctx.closePath();ctx.fill();
 ctx.strokeStyle='rgba(0,0,0,.6)';ctx.lineWidth=1.5;ctx.stroke();
 ctx.fillStyle='#9aa5b5';ctx.beginPath();ctx.ellipse(C,by+10.5*s,5*s,3*s,0,0,6.2832);ctx.fill();
 const art=beyArt(b.id,b.color);
 ctx.save();ctx.translate(C,C+11*s);ctx.scale(s,.68*s);ctx.rotate(b.angle);ctx.drawImage(art.lo,-56,-56);ctx.restore();
 ctx.save();ctx.translate(C,C);ctx.scale(s,.68*s);ctx.rotate(b.angle);ctx.drawImage(art.up,-56,-56);ctx.restore();
 if(b.guard){ctx.lineWidth=3;ctx.strokeStyle='rgba(108,236,255,.85)';ctx.beginPath();ctx.ellipse(C,C,r*1.3,r*.88,0,0,6.2832);ctx.stroke()}
 tex.refresh();
 return {x,y};
}
function snapshot(){return {t:match.time,a:{x:match.A.x,y:match.A.y,spin:match.A.spin},b:{x:match.B.x,y:match.B.y,spin:match.B.spin}}}
function finish(winner,reason){if(match.ended)return;match.ended=true;stopBattleMusic();tone(winner==='PLAYER'?880:180,.45);let won=winner==='PLAYER';if(won){save.wins++;save.coins+=35;save.xp+=80;save.rankPoints=Math.min(2200,save.rankPoints+22);save.missions=save.missions||{streak:0};save.missions.streak=(save.missions.streak||0)+1}else{save.losses++;save.coins+=10;save.xp+=25;save.rankPoints=Math.max(0,save.rankPoints-8);save.missions=save.missions||{streak:0};save.missions.streak=0}let t=top(selected);save.mastery[selected]=(save.mastery[selected]||0)+1;save.masteryXp=save.masteryXp||{};save.masteryXp[selected]=(save.masteryXp[selected]||0)+(won?35:15);save.level=Math.floor(save.xp/250)+1;const tm=tournamentMatch?{...tournamentMatch}:null;if(tm&&won){let p=tournamentState(),tier=TOURNAMENT_TIERS[tm.tier];if(tm.boss){p.bosses=p.bosses||[];if(!p.bosses.includes(tm.tier))p.bosses.push(tm.tier);p.tier=Math.min(TOURNAMENT_TIERS.length,p.tier+1);p.stage=0;save.coins+=180+tm.tier*65;save.xp+=120+tm.tier*35}else{const key=tm.tier+':'+tm.stage;p.completed=p.completed||[];if(!p.completed.includes(key))p.completed.push(key);p.stage=Math.max(p.stage,tm.stage+1);save.coins+=35+tm.tier*8;save.xp+=30+tm.tier*10}}progressMissions(won);checkAchievements();let h={result:won?'WIN':'LOSS',top:t.name,opponent:match.B.name,duration:Math.round(match.time),date:new Date().toLocaleDateString(),arena:chosenArena,collisions:match.collisions,mode:tm?'TOURNAMENT':mode};save.history.unshift(h);save.history=save.history.slice(0,50);save.level=Math.floor(save.xp/250)+1;persist();lastResult=won;$('#resultTitle').textContent=won?'VICTORY!':'DEFEAT';$('#rematch').textContent=tm?(won?'CONTINUE TOURNAMENT':'RETRY CHALLENGE'):'↻ REMATCH';$('#resultText').textContent=(tm?(tm.boss?'BOSS BATTLE · ':'TOURNAMENT STAGE · '):'')+reason+' · '+h.duration+'s · '+match.collisions+' clashes';$('#rewardText').textContent=won?'+35 COINS · +80 XP · RANK +22'+(tm?' · TOURNAMENT REWARD ADDED':''):'+10 COINS · +25 XP';tournamentMatch=tm;game?.destroy(true);game=null;show('result')}
function togglePause(){if(!match||match.ended||hudEdit)return;if(match.paused){resumeBattle()}else{pauseBattle()}}
function pauseBattle(){if(!match||match.ended)return;match.paused=true;$('#pause').textContent='▶';scene?.scene.pause();stopBattleMusic();$('#pause-menu').classList.add('open');$('#pause-menu').setAttribute('aria-hidden','false')}
function resumeBattle(){if(!match||match.ended)return;$('#pause-menu').classList.remove('open');$('#pause-menu').setAttribute('aria-hidden','true');match.paused=false;$('#pause').textContent='Ⅱ';scene?.scene.resume();if(!match.countdown)startBattleMusic()}
function quitBattle(){if(!match||match.ended)return;stopBattleMusic();game?.destroy(true);game=null;match.ended=true;match=null;tournamentMatch=null;settingsReturnToPause=false;$('#pause-menu').classList.remove('open');$('#pause-menu').setAttribute('aria-hidden','true');show('home')}
const AudioEngine={ctx:null,master:null,musicGain:null,sfxGain:null,osc:[],musicTimer:null,step:0,unlocked:false};
function audioUnlock(){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const a=AudioEngine;if(!a.ctx){a.ctx=new C();a.master=a.ctx.createGain();a.musicGain=a.ctx.createGain();a.sfxGain=a.ctx.createGain();a.musicGain.connect(a.master);a.sfxGain.connect(a.master);a.master.connect(a.ctx.destination)}a.ctx.resume();a.unlocked=true;applyAudioVolumes()}catch(e){}}
function applyAudioVolumes(){const a=AudioEngine;if(!a.ctx)return;const muted=save.settings.muted?0:(save.settings.master/100);a.master.gain.setTargetAtTime(muted,a.ctx.currentTime,.08);a.musicGain.gain.setTargetAtTime(save.settings.music/100,a.ctx.currentTime,.08);a.sfxGain.gain.setTargetAtTime(save.settings.sfx/100,a.ctx.currentTime,.08)}
function tone(freq,duration,kind='triangle'){if(save.settings.muted||!save.settings.sfx)return;try{audioUnlock();const a=AudioEngine,c=a.ctx;if(!c)return;const o=c.createOscillator(),g=c.ctx?c.createGain():c.createGain();o.type=kind;o.frequency.value=freq;g.gain.setValueAtTime(.045,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+duration);o.connect(g);g.connect(a.sfxGain);o.start();o.stop(c.currentTime+duration)}catch(e){}}
function stopBattleMusic(){const a=AudioEngine;if(a.musicTimer){clearInterval(a.musicTimer);a.musicTimer=null}a.osc.forEach(o=>{try{o.stop()}catch(e){}});a.osc=[]}
function startBattleMusic(){audioUnlock();stopBattleMusic();const a=AudioEngine,c=a.ctx;if(!c||save.settings.muted||!save.settings.music)return;const notes=[110,0,164.81,0,146.83,0,196,0,110,0,164.81,0,220,0,196,0];a.step=0;const play=()=>{if(!match||match.ended||!a.ctx)return;const phase=match.boss?(match.bossPhase||1):1,critical=match.A.hp<300||match.B.hp<300;const n=notes[a.step++%notes.length];if(n){const o=c.createOscillator(),g=c.createGain();o.type='sawtooth';o.frequency.value=n*(phase===3?1.5:phase===2?1.25:critical?1.08:1);g.gain.setValueAtTime(.0001,c.currentTime);g.gain.linearRampToValueAtTime(critical?.035:.022,c.currentTime+.04);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+.42);o.connect(g);g.connect(a.musicGain);o.start();o.stop(c.currentTime+.44);a.osc.push(o);if(a.osc.length>24)a.osc.shift()} };play();a.musicTimer=setInterval(play,260)}
document.addEventListener('pointerdown',audioUnlock,{once:true});document.addEventListener('keydown',audioUnlock,{once:true});
$$('[data-open]').forEach(b=>b.onclick=()=>{if(b.dataset.open==='builder'&&b.closest('#home'))show('collection');else show(b.dataset.open)});$$('[data-home]').forEach(b=>b.onclick=()=>{if(settingsReturnToPause)return;game?.destroy(true);game=null;tournamentMatch=null;show('home')});
$('#start').onclick=bootBattle;
function requestLandscape(){try{if(screen.orientation?.lock)screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}
function requestFullscreen(){const root=document.documentElement;try{if(!document.fullscreenElement&&root.requestFullscreen)root.requestFullscreen().catch(()=>{})}catch(e){}requestLandscape()}
$('#pause').onclick=()=>{if(hudEdit)return;togglePause()};$('#resumeBattle').onclick=resumeBattle;$('#pauseSettings').onclick=()=>{settingsReturnToPause=true;$('#settings .back').removeAttribute('data-home');$('#settings .back').textContent='← BACK TO PAUSE';show('settings')};$('#quitBattle').onclick=quitBattle;$('#settings .back').addEventListener('click',e=>{if(!settingsReturnToPause)return;e.preventDefault();settingsReturnToPause=false;$('#settings .back').setAttribute('data-home','');show('battle');$('#pause-menu').classList.add('open');$('#pause-menu').setAttribute('aria-hidden','false')});$('#editHud').onclick=openHudEditor;$('#rematch').onclick=()=>{requestLandscape();if(tournamentMatch){const tm={...tournamentMatch},p=tournamentState();if(lastResult){if(tm.boss&&p.tier>=TOURNAMENT_TIERS.length){show('tournament');return}launchTournament(tm.boss?false:p.stage>=TOURNAMENT_TIERS[p.tier].stages.length)}else launchTournament(tm.boss)}else show('battleSetup')};
$('#saveName').onclick=()=>{save.name=$('#playerName').value.trim().slice(0,18)||'PLAYER ONE';persist();renderProfile()};
$('#saveBuild').onclick=saveBuilderLoadout;
$('#resetBuild').onclick=()=>{const id=$('#buildBase').value;save.equippedParts=save.equippedParts||{};save.equippedParts[id]=[];save.equippedSkin=save.equippedSkin||{};delete save.equippedSkin[id];renderBuilder();$('#builderMessage').textContent='LOADOUT RESET TO DEFAULT.';$('#builderMessage').classList.add('show')};
$('#buildBase').addEventListener('change',()=>{selected=$('#buildBase').value;renderBuilder()});
['equipBlade','equipRatchet','equipBit','equipSkin'].forEach(id=>$('#'+id).addEventListener('change',updateBuildStats));
$('#pause').textContent='Ⅱ';

// Touch controls and persistent HUD layout editor.
function defaultHud(){return {'virtual-joystick':{x:13,y:77,size:100,opacity:82},pause:{x:95,y:5,size:100,opacity:90},guard:{x:94,y:83,size:100,opacity:82},attack:{x:84,y:67,size:112,opacity:90},special:{x:73,y:83,size:100,opacity:82}}}
function getHud(){return {...defaultHud(),...(save.settings.hud||{})}}
function applyHud(){let layout=getHud();HUD_IDS.forEach(id=>{let el=id==='virtual-joystick'?$('#virtual-joystick'):id==='pause'?$('#pause'):$('[data-action="'+id+'"]');if(!el)return;let p=layout[id]||defaultHud()[id];el.style.left=p.x+'%';el.style.top=p.y+'%';el.style.right='auto';el.style.bottom='auto';el.style.transform='translate(-50%,-50%)';el.style.opacity=String((p.opacity??82)/100);el.dataset.hudSize=p.size||100;let base=id==='virtual-joystick'?140:id==='pause'?42:id==='attack'?76:66;el.style.width=(base*(p.size||100)/100)+'px';el.style.height=(base*(p.size||100)/100)+'px';if(id==='virtual-joystick'){let ring=el.querySelector('.joystick-ring');if(ring){ring.style.width='100%';ring.style.height='100%'}}})}
function prepareBattleDisplay(){applyHud();if(match?.mode!=='local'&&match?.enemy){}}
function setTouchAction(name,value){touchInput[name]=value;let el=$('[data-action="'+name+'"]');if(el)el.classList.toggle('pressed',value)}
function joystickStart(e){if(hudEdit)return;e.preventDefault();const el=$('#virtual-joystick');el.setPointerCapture?.(e.pointerId);joystickMove(e)}
function joystickMove(e){if(hudEdit||!e.buttons)return;const rect=$('#virtual-joystick').getBoundingClientRect(),cx=rect.left+rect.width/2,cy=rect.top+rect.height/2,range=rect.width*.34;let dx=(e.clientX-cx)/range,dy=(e.clientY-cy)/range,len=Math.hypot(dx,dy);if(len>1){dx/=len;dy/=len}touchInput.x=dx;touchInput.y=dy;const knob=$('.joystick-knob');knob.style.left=(50+dx*32)+'%';knob.style.top=(50+dy*32)+'%'}
function joystickEnd(){touchInput.x=0;touchInput.y=0;const knob=$('.joystick-knob');if(knob){knob.style.left='50%';knob.style.top='50%'}}
$('#virtual-joystick').addEventListener('pointerdown',joystickStart);$('#virtual-joystick').addEventListener('pointermove',joystickMove);['pointerup','pointercancel','lostpointercapture'].forEach(ev=>$('#virtual-joystick').addEventListener(ev,joystickEnd));
document.querySelectorAll('[data-action]').forEach(el=>{const key=el.dataset.action;el.addEventListener('pointerdown',e=>{if(hudEdit)return;e.preventDefault();el.setPointerCapture?.(e.pointerId);setTouchAction(key,true)});['pointerup','pointercancel','pointerleave','lostpointercapture'].forEach(ev=>el.addEventListener(ev,()=>setTouchAction(key,false)))});
function openHudEditor(){if(!$('#battle').classList.contains('active')){show('battleSetup');return}if(match&&!match.paused){match.paused=true;scene?.scene.pause()}hudEdit=true;$('#battle').classList.add('hud-editing');$('#hud-editor').classList.add('open');$('#hud-editor').setAttribute('aria-hidden','false');selectedHud='attack';updateHudSliders();document.querySelectorAll('.hud-control').forEach(el=>{el.addEventListener('pointerdown',startHudDrag);el.addEventListener('click',selectHudControl)})}
function closeHudEditor(){hudEdit=false;$('#battle').classList.remove('hud-editing');if(match?.paused&&!match.ended){match.paused=false;scene?.scene.resume();}$('#hud-editor').classList.remove('open');$('#hud-editor').setAttribute('aria-hidden','true');document.querySelectorAll('.hud-control').forEach(el=>{el.removeEventListener('pointerdown',startHudDrag);el.removeEventListener('click',selectHudControl)});touchInput.x=touchInput.y=0}
function hudId(el){return el.id==='virtual-joystick'?'virtual-joystick':el.id==='pause'?'pause':el.dataset.action}
function selectHudControl(e){let id=hudId(e.currentTarget);if(!id)return;selectedHud=id;updateHudSliders()}
function updateHudSliders(){let p=getHud()[selectedHud]||defaultHud()[selectedHud];$('#hudSize').value=p.size||100;$('#hudOpacity').value=p.opacity??82}
let dragHud=null;
function startHudDrag(e){if(!hudEdit)return;let el=e.currentTarget,id=hudId(el);if(!id)return;e.preventDefault();selectedHud=id;updateHudSliders();el.setPointerCapture?.(e.pointerId);dragHud={id,el,pointer:e.pointerId};}
function moveHudDrag(e){if(!dragHud||e.pointerId!==dragHud.pointer)return;let rect=$('#battle').getBoundingClientRect(),p=getHud()[dragHud.id];p.x=Math.max(3,Math.min(97,(e.clientX-rect.left)/rect.width*100));p.y=Math.max(5,Math.min(95,(e.clientY-rect.top)/rect.height*100));save.settings.hud={...getHud(),[dragHud.id]:p};applyHud()}
function endHudDrag(e){if(dragHud&&e.pointerId===dragHud.pointer)dragHud=null}
$('#battle').addEventListener('pointermove',moveHudDrag);$('#battle').addEventListener('pointerup',endHudDrag);$('#battle').addEventListener('pointercancel',endHudDrag);
$('#hudSize').addEventListener('input',e=>{let p=getHud()[selectedHud];p.size=+e.target.value;save.settings.hud={...getHud(),[selectedHud]:p};applyHud()});
$('#hudOpacity').addEventListener('input',e=>{let p=getHud()[selectedHud];p.opacity=+e.target.value;save.settings.hud={...getHud(),[selectedHud]:p};applyHud()});
$('#saveHud').onclick=()=>{persist();closeHudEditor()};
$('#resetHud').onclick=()=>{save.settings.hud=defaultHud();applyHud();selectedHud='attack';updateHudSliders()};
$('#closeHudEditor').onclick=closeHudEditor;
$('#openHudSettings').onclick=()=>{pendingHudEdit=true;show('battleSetup');$('#start').scrollIntoView({behavior:'smooth',block:'center'});};

function syncSettingsUi(){$('#shake').checked=!!save.settings.shake;$('#particles').checked=!!save.settings.particles;$('#musicVol').value=save.settings.music;$('#sfxVol').value=save.settings.sfx;$('#masterVol').value=save.settings.master??80;$('#muteAudio').checked=!!save.settings.muted}syncSettingsUi();
$('#shake').onchange=e=>{save.settings.shake=e.target.checked;persist()};$('#particles').onchange=e=>{save.settings.particles=e.target.checked;persist()};$('#musicVol').oninput=e=>{save.settings.music=+e.target.value;persist();applyAudioVolumes()};$('#sfxVol').oninput=e=>{save.settings.sfx=+e.target.value;persist();applyAudioVolumes()};$('#masterVol').oninput=e=>{save.settings.master=+e.target.value;persist();applyAudioVolumes()};$('#muteAudio').onchange=e=>{save.settings.muted=e.target.checked;persist();applyAudioVolumes()};
applyAudioVolumes();$('#exportSave').onclick=()=>{let a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(save,null,2)],{type:'application/json'}));a.href=u;a.download='pixel-beyblade-save.json';a.click();URL.revokeObjectURL(u)};
$('#importSave').onchange=async e=>{try{const file=e.target.files[0];if(!file)throw Error('No file selected');const x=JSON.parse(await file.text());if(!x||typeof x!=='object'||Array.isArray(x))throw Error('Not a save file');if(typeof x.version==='number'&&x.version>2)throw Error('This save is from a newer version of the game');const s=normalizeSave(x);if(!s)throw Error('Not a save file');save=s;selected=save.selected;persist();syncSettingsUi();applyAudioVolumes();alert('Save imported')}catch(err){alert('Could not import this save file. '+(err&&err.message?err.message:''))}finally{e.target.value=''}};
$('#resetSave').onclick=()=>{if(confirm('Reset all local game progress? This cannot be undone.')){localStorage.removeItem('pixelBeybladeSave');save=structuredClone(DEFAULT);selected=save.selected;syncSettingsUi();persist();show('home')}};

// CUSTOM ARCADE SELECTS — native selects remain the source of truth.
function closeSelectMenus(except=null){
 document.querySelectorAll('.arcade-select.open').forEach(w=>{if(w!==except){w.classList.remove('open');w.querySelector('.arcade-select-trigger')?.setAttribute('aria-expanded','false')}});
}
function refreshArcadeSelect(sel){
 const wrap=sel.closest('.arcade-select');if(!wrap)return;
 const label=wrap.querySelector('.arcade-select-value');
 const chosen=sel.options[sel.selectedIndex];
 label.textContent=chosen?chosen.textContent:'Choose option';
 const list=wrap.querySelector('.arcade-select-options');
 list.innerHTML='';
 [...sel.options].forEach((opt,index)=>{
  const b=document.createElement('button');b.type='button';b.className='arcade-select-option'+(index===sel.selectedIndex?' selected':'');
  b.setAttribute('role','option');b.setAttribute('aria-selected',String(index===sel.selectedIndex));b.textContent=opt.textContent;
  b.disabled=opt.disabled;
  b.addEventListener('click',()=>{
   if(sel.selectedIndex!==index){sel.selectedIndex=index;sel.dispatchEvent(new Event('change',{bubbles:true}))}
   refreshArcadeSelect(sel);closeSelectMenus();
  });
  list.appendChild(b);
 });
}
function syncArcadeSelect(sel){
 if(!sel||sel.dataset.arcadeReady==='1'){if(sel)refreshArcadeSelect(sel);return}
 const wrap=document.createElement('div');wrap.className='arcade-select';
 sel.parentNode.insertBefore(wrap,sel);wrap.appendChild(sel);sel.dataset.arcadeReady='1';sel.classList.add('arcade-select-native');
 const trigger=document.createElement('button');trigger.type='button';trigger.className='arcade-select-trigger';trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');
 trigger.innerHTML='<span class="arcade-select-value"></span><span class="arcade-select-chevron">⌄</span>';
 const list=document.createElement('div');list.className='arcade-select-options';list.setAttribute('role','listbox');
 wrap.append(trigger,list);
 trigger.addEventListener('click',()=>{
  const willOpen=!wrap.classList.contains('open');closeSelectMenus(willOpen?wrap:null);
  wrap.classList.toggle('open',willOpen);trigger.setAttribute('aria-expanded',String(willOpen));
  if(willOpen){refreshArcadeSelect(sel);list.querySelector('.selected')?.scrollIntoView({block:'nearest'})}
 });
 sel.addEventListener('change',()=>refreshArcadeSelect(sel));
 new MutationObserver(()=>refreshArcadeSelect(sel)).observe(sel,{childList:true,subtree:true,characterData:true,attributes:true});
 refreshArcadeSelect(sel);
}
function initArcadeSelects(){document.querySelectorAll('select').forEach(syncArcadeSelect)}
document.addEventListener('click',e=>{if(!e.target.closest('.arcade-select'))closeSelectMenus()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSelectMenus()});

initArcadeSelects();
persist();renderTopSelect();applyHud();
})();