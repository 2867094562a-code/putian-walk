// Nickname-only policy shared by offline UI and the room server. Purpose:
// family-friendly public identifiers; don't reuse as a censorship filter for
// conversation, historic material, or user content. Allow ordinary substrings.
const families={
 insult:`傻逼 傻b 傻比 沙比 煞笔 傻批 傻屌 屎逼 臭傻逼 脑残 智障滚 低能儿 弱智滚 蠢猪 猪狗不如 你个废物 废物东西 垃圾东西 狗东西 狗娘养 狗杂种 小杂种 杂碎滚 贱人 贱货 臭婊子 婊子 臭三八 臭不要脸 老不死 糟老头滚 死胖子 死瘸子 牲口滚 畜生滚 臭虫滚 滚你妈 你妈死了 你全家死 死全家 全家死 司马玩意 全家暴毙 素质真低 你是条狗 狗比 狗币 恶臭玩意 憨批 二逼 二比 二百五 sbnmsl nmsl cao你 妈的滚 艹你 草泥马 草尼玛 操你妈 艹你妈 日你妈 干你娘 奸你妈 草拟吗 你妈逼 尼玛逼 你丫滚 给爷爬 滚出中国 祖宗十八代去死 suckmydick fuckyou fuckoff motherfucker dumbass asshole bitchass bastardass`,
 hate:`黑鬼 黑猩猩滚 奴隶种 支那人 支那猪 东亚病夫 日本鬼子 小日本滚 棒子滚 绿绿滚 回回滚 穆狗 仇犹 教徒全死 女拳滚 男拳滚 死同性恋 同性恋去死 同性恋滚 死基佬 变性人去死 残废滚 残疾人去死 死农民 工地狗 土狗滚 地域狗 乡巴佬滚 真劣种 劣等民族 滚回非洲 母人滚 公狗滚 尼哥滚 nigger nigga chingchong kike faggot dykeass slanteyes whitepower heilhitler 88heil`,
 sexual:`上门服务小姐 同城约炮 同城约啪 裸聊 约炮 有偿陪睡 卖淫 招嫖 嫖娼 学生妹上门 学生妹包夜 包养学生 换妻 一夜情约 约同城嫩模 色群 色情群 黄色群 扫码看片 裸体直播 成人影视 成人直播 成人邀请码 成人软件 看片链接 看片加微 a片资源 黄色资源 福利姬 卖原味 裸照交易 买裸照 大尺度裸照 约会援交 援交学生 性交易 性服务 发骚片 偷拍裙底 儿童色情 幼女视频 未成年福利 色情资源 付费裸聊 pornsite sexservice nudechat sextape hentai18 onlyfanspromo`,
 threats:`杀你全家 杀了你 弄死你 去死吧 全家去死 砍死你 打死你 追杀你 奸杀你 轮奸你 剁你全家 灭你满门 杀光他们 炸学校 直播杀人 直播砍人 买枪改枪 出售枪支 自制炸弹教程 炸药配方 突突你 自杀教程 自残教程 教你自残 自杀群 约自杀 gangrape killyourself killurself killallwomen killallmen`,
 ads:`点头像加群 点击头像 加群领 加群看 加我领 加我微信 加我qq 加微领 加微看 微信加我 微信搜我 公众号搜我 买粉卖粉 代充充值 陪玩接单 代练接单 代打接单 代写论文 刷单返利 刷单兼职 快速赚钱 轻松月入 返现送礼 进群返现 贷款秒批 套现秒到 私贷无抵押 出售银行卡 代办假证 卖假证 招代理 代理开户 源码低价 公益引流 拼群拉人 短链跳转 关注返现 免费网赚 高额返利 低价会员 广告位招租 联系客服领 加入返利 代投简历 拉人头 buyfollowers cheapcrypto contactme whatsappme telegramme`,
 gambling:`线上赌博 澳门赌场 娱乐城开户注册 澳门威尼斯人投注 体育投注 竞猜返奖 彩票代投 线上开盘 下注送彩金 开户送彩金 一元下注 博彩代理 赌钱 必胜八码 下注教程 赌球百家乐 电子百家乐 斗地主外挂 澳门开户 赌球开户 上分下分 现金棋牌 线上棋牌赢钱 走地滚球 赌场代理 竞猜代理 usdt博彩`,
 illegal:`买冰毒 卖冰毒 摇头丸出售 销售毒品 大麻购买 冰毒快递 买迷药 卖迷药 迷奸药 代买烟弹 电子烟发货 买卖器官 低价盗号 破解账号出售 人肉你 人肉搜索接单 查开房记录 查个人定位 私发身份证 身份证代查 出售公民信息 帮查户籍 买社工库 网络诈骗教学 钓鱼网站教程 买号骗钱 代解封诈骗 招资金盘 带单操盘`,
 official:`官方客服 游戏客服 客服主管 客服小号 官方管理员 官方审核员 审核管理员 官方商店 官方认证 官方账号 官方活动主办 本站工作人员 系统管理员 系统通知 系统公告 gm客服 客服gm 游戏管理员 平台客服 平台管理员 平台运营 平台安全团队 系统维护 群主认证 官方团队 官方GM moderatorstaff gamemaster customerservice systemadmin officialadmin opsstaff`
};
const categoryMessages={insult:'昵称包含不文明用语。',hate:'昵称包含歧视或仇恨用语。',sexual:'昵称涉及不适宜的成人内容或招揽。',threats:'昵称包含威胁或危害用语。',ads:'昵称不要包含广告、引流或交易用语。',gambling:'昵称不要包含博彩推广。',illegal:'昵称不要包含非法交易或隐私招揽。',official:'请勿冒充官方或工作人员。'};
const simplified={
 統:'统',員:'员',務:'务',維:'维',護:'护',蹤:'踪',審:'审',閘:'闸',伺:'伺',訊:'讯',龐:'庞',誅:'诛',標:'标',識:'识',
 較:'较',絡:'络',碼:'码',媽:'妈',嗎:'吗',艸:'草',迗:'天',腦:'脑',殘:'残',廢:'废',壞:'坏',滾:'滚',賤:'贱',骯:'肮',
 臟:'脏',種:'种',雜:'杂',雞:'鸡',鳥:'鸟',兒:'儿',屌:'屌',艹:'艹',鬥:'斗',國:'国',傷:'伤',殺:'杀',頭:'头',砍:'砍',
 詐:'诈',騙:'骗',錢:'钱',幣:'币',賭:'赌',場:'场',臺:'台',灣:'湾',莊:'庄',號:'号',賬:'账',帳:'账',廣:'广',幫:'帮',
 賣:'卖',買:'买',學:'学',網:'网',賴:'赖',錄:'录',頻:'频',攝:'摄',檔:'档',戲:'戏',聯:'联',繫:'系',認:'认',證:'证',
 輔:'辅',輩:'辈',關:'关',鏈:'链',組:'组',群:'群',裝:'装',發:'发',給:'给',資:'资',產:'产',導:'导',體:'体',蝦:'虾',
 竈:'灶',業:'业',樂:'乐',貸:'贷',開:'开',閉:'闭',節:'节',歡:'欢',軟:'软',處:'处',騷:'骚',煞:'煞',爺:'爷',孫:'孙',
 衞:'卫',衛:'卫',機:'机',電:'电',搶:'抢',圖:'图',書:'书',綠:'绿',戀:'恋',變:'变',義:'义',須:'须',萬:'万',囯:'国',
 園:'园',夥:'伙',幹:'干',賺:'赚',廳:'厅',黨:'党',臨:'临',製:'制',槍:'枪',彈:'弹',劍:'剑',窺:'窥',袞:'滚',姦:'奸',
 妳:'你',
};
const translit={а:'a',е:'e',о:'o',р:'p',с:'c',х:'x',у:'y',і:'i',ј:'j',ѕ:'s',α:'a',ο:'o',ϲ:'c',ι:'i',κ:'k',χ:'x'};
const FMT=/[\p{Cf}\u034f\u180b-\u180f\ufe00-\ufe0f\u{e0100}-\u{e01ef}]/gu;
const normalize=s=>s.normalize('NFKC').replace(FMT,'').trim();
const fold=s=>[...normalize(s).toLowerCase()].map(c=>simplified[c]??translit[c]??c).join('');
const compact=s=>fold(s).replace(/[\s._·\-~!！@＠#＃$%&*+:/\\()[\]{}]/gu,'');
const compiled=Object.entries(families).map(([category,words])=>[category,[...new Set(words.split(/\s+/).map(compact))]]);
// Short tokens should not spill onto ordinary names like "草莓", "富士山",
// "小日本语课" or "Sakura". Compound phrases above are separately checked.
const exact=new Map(Object.entries({
 'sb':'insult','nmsl':'insult','cnm':'insult','tmd':'insult','ntmd':'insult','stfu':'insult','wtf':'insult',
 'fuck':'insult','shit':'insult','bitch':'insult','nsfw':'sexual','18x':'sexual','porn':'sexual','sex':'sexual',
 'admin':'official','administrator':'official','moderator':'official','root':'official','gm':'official',
 'official':'official','客服':'official','游戏官方':'official','管理员':'official','版主':'official',
 '卧槽':'insult','卧草':'insult','去死':'threats','弱智':'insult','脑残':'insult','傻子滚':'insult','傻逼滚':'insult'
}));
const patterns=[
 [/(?:微信|微讯|薇信|薇芯|卫星|weixin|wechat|qq号|扣扣|加v|加vx|vx号|vxid|telegram|whatsapp|lineid|vx[0-9a-z]{3,}|v信)/u,'contact','昵称请不要放社交账号或联系方式。'],
 [/(?:https?|www|\.com|\.net|\.cn|\.xyz|\.top|\.cc|t\.me|加群号|群号|二维码链接|扫码加|@|[0-9](?:[._· -]*[0-9]){6,})/iu,'contact','昵称请不要放网址、账号或长数字串。'],
 [/(?:[叉草艹槽操]+[妮你尼拟]+[麻马妈玛]|你[麻马妈玛][批比币逼]|傻[批比币逼]|死+全+家|全+家+暴+毙|恁娘|去[你妮]爹的)/u,'insult'],
 [/(?:死[男女人]+滚|[男女]人都该死|杀光[男女]|[男女]人都是狗|[男女]人[天就]生低等)/u,'hate'],
 [/(?:fu[cx]k(?:yu|you|off)|m[o0]th[e3]rf[uü][cç]k|n[i1]gg[e3]r|f[a4]gg[o0]t|(?:sh[i1]t|a[s5]s)h[o0]l[e3])/iu,'insult'],
 [/(?:官方|平台|系统)(?:认证|客服|维护|员工|组委|版主|运维|救援|后台|GM)/iu,'official'],
 [/(?:[买卖招](?:小姐|迷药|毒品)|同城[约炮啪]|艳遇[加找]|裸[聊拍播售]|成人视频|少女[私密擦边])/u,'sexual']
];
function no(category,reason){return {ok:false,category,reason:reason??categoryMessages[category]??'昵称不符合房间规则。'}}
export const nicknamePolicyStats=Object.freeze({
 groups:compiled.length,terms:compiled.reduce((n,[,x])=>n+x.length,0)+exact.size,patterns:patterns.length,maxLength:16
});
export function validateNickname(value){
 if(typeof value!=='string'||value.length>240)return no('format','请填写 2–16 个字的昵称。');
 const name=normalize(value);
 if([...name].length<2||[...name].length>16)return no('format','昵称长度应为 2–16 个字符。');
 const norm=fold(name),s=compact(norm),skipRepeat=s.replace(/(.)\1{2,}/gu,'$1');
 for(const [re,c,reason] of patterns)if(re.test(norm)||re.test(s)||re.test(skipRepeat))return no(c,reason);
 if(!/^[\p{L}\p{N}]+(?:[· _-][\p{L}\p{N}]+)*$/u.test(name))
  return no('format','昵称只用文字、数字，或中间的空格、点、横线和下划线。');
 if(!/[\p{L}]/u.test(name))return no('format','昵称中至少要有一个文字或字母。');
 for(const t of [s,skipRepeat])if(exact.has(t))return no(exact.get(t));
 for(const [group,terms] of compiled) {
  for(const term of terms) if(s.includes(term)||skipRepeat.includes(term))return no(group);
 }
 return {ok:true,name};
}
