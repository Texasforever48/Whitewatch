'use strict';
// The language belongs to the presentation, never to the saved combat state.
const lexicon={
 stages:[['风吟平原','暮色关隘','灰烬长夜'],['The Singing Downs','Dusk Pass','The Night of Ash']],
 annals:[
  ['风过丘陵，草色如浪。白城的号角响了。','日暮关前，山壁间响起一阵鼓声。','白城的屋顶，一夜间落满了灰烬。','西门的铁环响了，门外却无人叩门。'],
  ['The wind went over the downs, and the long grass bowed before it.','Day waned in the pass. From crag to crag the drums made answer.','All night the ash fell soft as snow upon the roofs of the White City.','The ring on the West Gate stirred, though no hand had touched it.']
 ],
 cards:[
  [['林地弓手','接连向本路最前方的敌人放箭。'],['银叶圣树','每 9 秒凝聚 25 点辉光。'],['寒霜法师','让本路被击中的敌人减速 50%。'],['矮人盾卫','举盾拦住本路来敌，替身后守军争取时间。'],['龙焰陨星','短暂蓄力后落地，重创目标附近三路的敌人。']],
  [['Elf Archer','Shoots the foremost foe in her lane.'],['Silverleaf','Yields 25 Light every 9 seconds.'],['Frost Mage','Her frost halves the speed of foes she strikes.'],['Dwarf Guard','Holds the lane behind a stout oaken shield.'],['Dragonfire','A fiery stone falls after a short delay, striking nearby foes across three lanes.']]
 ],
 foes:[
  [['兽人斥候','沿本路冲锋，遇到守军会停下攻击。'],['尖耳快刀','跑得飞快，适合用冰霜减速。'],['黑甲战斧','重甲强攻，盾卫能拦住它。'],['洞窟巨魔','血厚力大，用法师拖住再集火。'],['战鼓手','为周围友军提升 28% 移速。'],['荒原萨满','每 3 秒治疗附近的受伤同伴。'],['座狼骑兵','兼具速度与耐久，留意薄弱的路。'],['血旗卫士','周围友军的近战伤害提升 35%。'],['GROND · 铁狼','从中路冲向城门，碾过守军。每次撞门损失一盾。']],
  [['Orc Scout','Rushes the gate and fights whoever bars the way.'],['Goblin Runner','Fleet of foot. A touch of frost slows him.'],['Black Axe','Heavy mail shields him. A Dwarf can hold him at bay.'],['Cave Troll','Slow the brute with frost, then bring your bows to bear.'],['Drummer','At the beat of his drum, his fellows march 28% faster.'],['Moor Shaman','Heals nearby wounded foes every 3 seconds.'],['Warg Rider','Swift and hardy. Watch the lanes you guard least.'],['Red Banner','Foes near the banner deal 35% more damage in close combat.'],['Grond, the Iron Wolf','Crushes the middle rank. Each blow costs the gate one shield.']]
 ],
 champions:[
  [['雪鸮女王','冰封全场 5 秒，暂停撞门。','长夜凝霜，万物止息。'],['曜日祭司','修复城门，恢复一面盾。','石归其位，门闩如初。'],['赤焰幼龙','召来火雨，对每名敌人造成 145 点伤害。','且看小小火星，如何烧红半边天！']],
  [['Queen of the Snow Owls','Freezes all foes for 5 seconds, halting Grond.','Be still, both wheel and wing!'],['Priest of the Sun','Restores one shield to the gate.','Stone to stone, and oak to oak.'],['Emberwing','Rains fire for 145 damage to each foe.','See how a spark may grow!']]
 ],
 tabs:[['守军与玩法','兽人军团','英雄援军'],['The Garrison','The Orc Host','Heroes']],
 tools:[['战场图鉴','切换速度','音效','全屏','暂停','城门耐久','切换 4K 与 1080p 画布','撤回守军'],['Field Guide','Battle Speed','Sound','Full Screen','Pause','Gate Shields','Switch between 4K and 1080p','Recall a Defender']],
 light:['辉光','Light'],heroBar:['英雄援军','Heroes'],defeated:['已击败','Foes slain'],recall:['撤回','Recall'],go:['开战','To Arms!'],
 rush:['破门战','Siege'],back:['回主线','Return'],siege:['挑战 · 铁狼突袭','The Iron Wolf'],campaign:['回到主线布阵','Return to the campaign'],siegeTip:['切换铁狼破门战，立即面对首领','Face Grond at the gate now'],
 guide:['战场图鉴','The Book of Whitewatch'], loading:['城防集结中…','Mustering the guard…'],failed:['载入失败','The game could not load'],retry:['请用新版 Chrome 或 Safari 重新打开文件','Reopen the file in a recent version of Chrome or Safari.'],
 stageLabel:['Whitewatch，五路守城游戏','Whitewatch, a five-lane castle defence game'],fieldLabel:['五行八列草地，点击部署','Five lanes of eight squares. Select a square to deploy.'],landscape:['横屏游玩，战场更宽阔','Turn your device sideways for a wider view.'],
 formation:['布阵阶段','Muster the Guard'],last:['最终波','Last wave'],hold:['守住城门','Hold the gate'],charging:['铁狼正在冲锋','Grond draws near'],remnants:['清剿残敌','Rout the last foes'],spent:['已用','Spent'],ready:['出战','Call'],
 call:['先从下方选择守军','Choose a defender below.'],occupied:['这里已有守军','That square is held.'],recharging:['正在恢复，稍等片刻','That card is not yet ready.'],notReady:['暂时无法部署','Cannot deploy there.'],
 recallChoose:['请选择要撤回的守军','Choose a defender to recall.'],recallHint:['点击守军撤回，返还一半辉光','Select a defender to recall for half the Light spent.'],
 rushHint:['先补强两翼，撞门前用雪鸮女王冰封。','Strengthen the flanks. Call the Queen before Grond strikes.'],
 readyHint:['准备就绪，点击「开战」迎敌。','The guard is mustered. Choose “To Arms!” to begin.'],
 bossHint:['避开中路碾压，空闲守军会自动集火铁狼。','Keep the middle lane clear. As each flank holds, its defenders turn on Grond.'],
 lightHint:['点取金色辉光，召集更多守军。','Gather the golden Light to call more defenders.'],
 autoHint:['辉光 7 秒后自动收取   ·   右键取消选择','Light gathers by itself after 7 seconds. Right-click to cancel.'],
 heroSpent:['这位英雄本关已出战','This hero has already answered the call.'],fullHP:['城门完好，无需修复','The gate still stands whole.'],noFoes:['战场上暂无敌人','There are no foes in the field.'],
 fullErr:['浏览器未允许全屏，请用浏览器菜单全屏','Use the browser menu for full screen.'],lowRes:['流畅模式  ·  1920 × 1080','Low resolution  ·  1920 × 1080'],
 lastAlarm:['最后一波！铁狼即将来袭！','The last host comes, and Grond behind it!'],march:['格隆德！格隆德！铁狼正沿中路逼近！','Grond! Grond! Down the middle road he comes!'],
 gateAlarm:['格隆德！格隆德！铁狼兵临城下！','Grond! Grond! The Iron Wolf is at the Gate!'],smash:['铁响石裂，城门受损！','Iron rings and stone gives way!'],breach:['兽人突破了防线！','Orcs within the walls!'],
 close:['返回','Back'],pause:['战斗暂停','Battle Paused'],reset:['重新布阵','Start Over'],continue:['继续游戏','Resume'],locked:['未解锁','Locked'],chooseStage:['点击已解锁关卡会从该关的布阵阶段开始。','Choose an unlocked chapter to muster the guard anew.'],
 replay:['重玩本关','Play Again'],again:['再次挑战','Try Again'],next:['下一关','Next Chapter'],restart:['再战全程','Begin Anew'],return:['回主线','Campaign'],
 victory:['守城成功！','The Gate Holds'],finalWin:['白城屹立！','Whitewatch Stands'],defeat:['城门失守','The Gate Has Fallen'],wolfWin:['铁狼伏诛！','The Iron Wolf Lies Still'],
 wonText:[['平原上的草又直起腰来。暮色关隘的烽火已经点燃。','关前的鼓声停了。守夜人往东望去，只见满天飞灰。','天明时分，白城的钟声越过了三道山岭。'],['The grass lifts on the downs. Far off, a beacon burns in Dusk Pass.','The drums fell silent in the pass. Eastward the watchmen saw a sky of ash.','At dawn the bells of Whitewatch rang, and the hills gave back their song.']],
 failedText:['给每路配上弓手，留一枚陨星迎击铁狼。','Set an archer in each lane and keep Dragonfire in reserve for Grond.'],
 wolfText:['门槛上，碎铁犹温。守门人收起了号角。','The iron lay warm upon the threshold. The watchman put away his horn.'],
 wolfLoss:['两翼增派弓手，铁狼到门前再冰封。','Set archers on the flanks. Freeze Grond when he reaches the gate.'],
 guardLore:['选卡再点草地，或直接拖入。守军会自动迎战本路敌人。点辉光立即收取，7 秒后也会自动入账。撤回返还一半辉光。敌军突破或铁狼撞门会损失一面盾，三面盾耗尽即失守。','Choose a card and then a square, or drag the card into place. Defenders guard their own lanes. Gather Light yourself or wait 7 seconds. Recall returns half the cost. Each breach or blow from Grond costs one shield. Lose all three and the gate falls.'],
 orcsLore:['铁狼会碾过中路。行进时，箭矢和冰霜难伤它分毫。等它抵达城门，护甲便会失效。守军清空本路后会自动集火。可用陨星迎击，或等撞门前召唤雪鸮女王。','On the road, Grond tramples the middle lane and shrugs off most arrows and frost. At the gate his armour fails. Archers and mages turn on him once their own lanes are clear. Use Dragonfire on the road, or call the Queen before he strikes.'],
 shortcuts:['1–5 选卡　 Q W E 召唤　 D 撤回　 空格 开战 / 暂停　 X 倍速　 F 全屏　 R 分辨率　 L 语言','1–5 Cards　 Q W E Heroes　 D Recall　 Space Start / Pause　 X Speed　 F Full Screen　 R Resolution　 L Language']
};
let english=saved('language','en')!=='zh-CN';
const tr=key=>lexicon[key][english?1:0], choose=(zh,en)=>english?en:zh;
const chapterTitle=g=>g.rush?tr('siege'):choose('第 '+g.stage+' 关 · ',['I','II','III'][g.stage-1]+'  ·  ')+tr('stages')[g.stage-1];
const annal=g=>tr('annals')[g.rush?3:g.stage-1];

