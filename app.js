// R17: do not abort when a browser blocks storage (e.g. local ZIP/file previews).
const hclSafeStorage = (() => {
  try {
    const storage = window.localStorage;
    storage.getItem('__hcl_storage_probe__');
    return storage;
  } catch (error) {
    return {getItem: () => null, setItem: () => {}, removeItem: () => {}};
  }
})();


let data = window.SITE_DATA;

const LANGUAGE_OPTIONS = [
  {code:'zh', short:'简', native:'简体中文', english:'Simplified Chinese', aliases:'中文 简体 普通话 Chinese Mandarin', primary:true, htmlLang:'zh-CN'},
  {code:'zh-Hant', short:'繁', native:'繁體中文', english:'Traditional Chinese', aliases:'中文 繁体 繁體 Traditional Cantonese', primary:true, htmlLang:'zh-TW'},
  {code:'en', short:'EN', native:'English', english:'English', aliases:'英语 英語 英文', primary:true, htmlLang:'en'},
  {code:'de', short:'DE', native:'Deutsch', english:'German', aliases:'德语 德語 German Germany', htmlLang:'de'},
  {code:'fr', short:'FR', native:'Français', english:'French', aliases:'法语 法語 French France Francais', htmlLang:'fr'},
  {code:'it', short:'IT', native:'Italiano', english:'Italian', aliases:'意大利语 義大利語 Italian Italy', htmlLang:'it'},
  {code:'ru', short:'RU', native:'Русский', english:'Russian', aliases:'俄语 俄語 Russian Russia Русский', htmlLang:'ru'},
  {code:'vi', short:'VI', native:'Tiếng Việt', english:'Vietnamese', aliases:'越南语 越南語 Vietnamese Vietnam Tieng Viet', htmlLang:'vi'},
  {code:'ar', short:'AR', native:'العربية', english:'Arabic', aliases:'阿拉伯语 阿拉伯語 Arabic Arab', htmlLang:'ar', rtl:true},
  {code:'ja', short:'日', native:'日本語', english:'Japanese', aliases:'日语 日語 Japanese Japan Nihongo', htmlLang:'ja'},
  {code:'ko', short:'한', native:'한국어', english:'Korean', aliases:'韩语 韓語 Korean Korea Hangul', htmlLang:'ko'}
];

const GOOGLE_TRANSLATE_LANGUAGES = [
  ['ab','Abkhaz'],['ace','Acehnese'],['ach','Acholi'],['af','Afrikaans'],['sq','Albanian'],['alz','Alur'],['am','Amharic'],['ar','Arabic'],['hy','Armenian'],['as','Assamese'],['awa','Awadhi'],['ay','Aymara'],['az','Azerbaijani'],['ban','Balinese'],['bm','Bambara'],['ba','Bashkir'],['eu','Basque'],['btx','Batak Karo'],['bts','Batak Simalungun'],['bbc','Batak Toba'],['be','Belarusian'],['bem','Bemba'],['bn','Bengali'],['bew','Betawi'],['bho','Bhojpuri'],['bik','Bikol'],['bs','Bosnian'],['br','Breton'],['bg','Bulgarian'],['bua','Buryat'],['yue','Cantonese'],['ca','Catalan'],['ceb','Cebuano'],['ny','Chichewa'],['zh-CN','Chinese (Simplified)'],['zh-TW','Chinese (Traditional)'],['cv','Chuvash'],['co','Corsican'],['crh','Crimean Tatar'],['hr','Croatian'],['cs','Czech'],['da','Danish'],['din','Dinka'],['dv','Divehi'],['doi','Dogri'],['dov','Dombe'],['nl','Dutch'],['dz','Dzongkha'],['en','English'],['eo','Esperanto'],['et','Estonian'],['ee','Ewe'],['fj','Fijian'],['fil','Filipino'],['fi','Finnish'],['fr','French'],['fy','Frisian'],['ff','Fulfulde'],['gaa','Ga'],['gl','Galician'],['lg','Ganda'],['ka','Georgian'],['de','German'],['el','Greek'],['gn','Guarani'],['gu','Gujarati'],['ht','Haitian Creole'],['cnh','Hakha Chin'],['ha','Hausa'],['haw','Hawaiian'],['he','Hebrew'],['hil','Hiligaynon'],['hi','Hindi'],['hmn','Hmong'],['hu','Hungarian'],['hrx','Hunsrik'],['is','Icelandic'],['ig','Igbo'],['ilo','Iloko'],['id','Indonesian'],['ga','Irish'],['it','Italian'],['ja','Japanese'],['jv','Javanese'],['kn','Kannada'],['pam','Kapampangan'],['kk','Kazakh'],['km','Khmer'],['cgg','Kiga'],['rw','Kinyarwanda'],['ktu','Kituba'],['gom','Konkani'],['ko','Korean'],['kri','Krio'],['ku','Kurdish (Kurmanji)'],['ckb','Kurdish (Sorani)'],['ky','Kyrgyz'],['lo','Lao'],['ltg','Latgalian'],['la','Latin'],['lv','Latvian'],['lij','Ligurian'],['li','Limburgan'],['ln','Lingala'],['lt','Lithuanian'],['lmo','Lombard'],['luo','Luo'],['lb','Luxembourgish'],['mk','Macedonian'],['mai','Maithili'],['mak','Makassar'],['mg','Malagasy'],['ms','Malay'],['ms-Arab','Malay (Jawi)'],['ml','Malayalam'],['mt','Maltese'],['mi','Maori'],['mr','Marathi'],['chm','Meadow Mari'],['mni-Mtei','Meiteilon'],['min','Minang'],['lus','Mizo'],['mn','Mongolian'],['my','Myanmar'],['nr','Ndebele (South)'],['new','Nepalbhasa'],['ne','Nepali'],['nso','Northern Sotho'],['no','Norwegian'],['nus','Nuer'],['oc','Occitan'],['or','Odia'],['om','Oromo'],['pag','Pangasinan'],['pap','Papiamento'],['ps','Pashto'],['fa','Persian'],['pl','Polish'],['pt','Portuguese'],['pt-PT','Portuguese (Portugal)'],['pt-BR','Portuguese (Brazil)'],['pa','Punjabi'],['pa-Arab','Punjabi (Shahmukhi)'],['qu','Quechua'],['rom','Romani'],['ro','Romanian'],['rn','Rundi'],['ru','Russian'],['sm','Samoan'],['sg','Sango'],['sa','Sanskrit'],['gd','Scots Gaelic'],['sr','Serbian'],['st','Sesotho'],['crs','Seychellois Creole'],['shn','Shan'],['sn','Shona'],['scn','Sicilian'],['szl','Silesian'],['sd','Sindhi'],['si','Sinhala'],['sk','Slovak'],['sl','Slovenian'],['so','Somali'],['es','Spanish'],['su','Sundanese'],['sw','Swahili'],['ss','Swati'],['sv','Swedish'],['tg','Tajik'],['ta','Tamil'],['tt','Tatar'],['te','Telugu'],['tet','Tetum'],['th','Thai'],['ti','Tigrinya'],['ts','Tsonga'],['tn','Tswana'],['tr','Turkish'],['tk','Turkmen'],['ak','Twi'],['uk','Ukrainian'],['ur','Urdu'],['ug','Uyghur'],['uz','Uzbek'],['vi','Vietnamese'],['cy','Welsh'],['xh','Xhosa'],['yi','Yiddish'],['yo','Yoruba'],['yua','Yucatec Maya'],['zu','Zulu']
].map(([code, english]) => ({code, english}));

const supportedLanguages = new Set(LANGUAGE_OPTIONS.map(item => item.code));
const storedLanguage = hclSafeStorage.getItem('hcl-language');
let lang = supportedLanguages.has(storedLanguage) ? storedLanguage : 'zh';
data = lang === 'zh-Hant' ? (window.SITE_DATA_TW || window.SITE_DATA) : window.SITE_DATA;
let themeFilter = '全部';
let yearFilter = '全部';
let keyword = '';
let currentPaper = null;
let activeGlobalLanguage = hclSafeStorage.getItem('hcl-global-language') || '';
let translationToastTimer = null;
let googleTranslateLoadPromise = null;

const zhText = {
  welcomeSubtitle: "城市疗愈与恢复性环境研究",
  welcomeAbout: "关于我们 · ABOUT",
  welcomeAbout1: "Healing City Lab 是一支以具身疗愈为方向、聚焦城市疗愈与恢复性环境的设计研究型设计团队。当城市从效率的逻辑中生长，我们更愿意停下脚步，问一个朴素的问题：我们生活的空间，能不能让人真正放松下来，重新感受到自己？",
  welcomeAbout2: "我们以建筑、规划、景观为基础，联合医学、心理、人因、教育等领域的伙伴开展跨学科合作，借助前沿具身科技，探索空间与具身智能的融合，以循证设计的方法，尝试一种不同于以往的环境设计：不再仅凭经验，而是让空间对人的影响变得可观测、可验证、可预测。",
  welcomeAbout3: "我们主张，自然性、体验性与健康性并非彼此并列的目标，只是在同一空间中相互交织、共同生成的人居品质——让疗愈走出专用场所，回归日常生活，使每一次行走与停留，都成为人与环境相互滋养的日常实践。",
  welcomeConnect: "加入我们 · CONNECT",
  welcomeConnectCopy: "欢迎与我们一同探索人境共生的更多可能。",
  welcomeEnter: "进入网站",
  heroEyebrow: 'HEALING CITY / 2026',
  heroTitleA: '让城市', heroTitleB: '成为疗愈',
  scrollDown:'向下浏览',
  stat1:'主要研究<br>方向', stat2:'学术专著', stat3:'篇学术文章',
  statTeam:'位团队<br>成员',
  libraryKicker:'HEALING UPDATES', libraryTitleA:'疗愈动态', libraryTitleB:'', libraryDesc:'记录团队最新实验通告、疗愈实践与项目进展，按更新时间呈现。', libraryCountLabel:'项内容', libraryAuto:'AUTO SCROLL · 4.3秒自动切换',
  newsKicker:'HEALING NEWS EXPRESS', newsTitleA:'疗愈研究，', newsTitleB:'正在发生。', newsDesc:'汇集团队近期浏览的新文章与研究线索，为访客持续推送疗愈环境、城市健康与生态设计的新观点。', newsStatus:'TEAM CURATED · 持续更新', profileResearchTitle:'主要研究方向', profileResearchDesc:'完整展示城市设计、城市公共空间与疗愈环境、生态园林城市三项主要研究方向，点击卡片进入全屏滑动浏览。',
  portalHealing:'疗愈新闻', portalTeam:'团队动态', portalMore:'查看详情',
  builtProjectsKicker:'HEALING PROJECTS', builtProjectsTitleA:'疗愈项目', builtProjectsTitleB:'', builtProjectsDesc:'呈现团队已完成和正在推进的疗愈环境实践与竞赛探索，点击项目卡片进入完整项目长页。', builtProjectCountLabel:'个项目内容', competitionTitle:'竞赛与工作营成果',
  teamKicker:'THE HEALING CITY TEAM', teamTitleA:'团队介绍', teamTitleB:'', teamDesc:'由刘韩昕副教授及其研究生组成，与王晓、宾国澍两位合作教师共同开展城市疗愈与恢复性环境设计研究。', teamLeaderCredential:'副教授 · 博士', teamLeader:'负责人 / 刘韩昕', teamLeaderEn:'TEAM LEADER', teamRoster:'团队成员', teamRosterEn:'TEAM MEMBERS', teamOrder:'排名不分先后 · TEAM MEMBERS',
  aboutKicker:'ABOUT THE LAB', aboutTitleA:'山水不是背景，', aboutTitleB:'而是身心恢复的媒介。', school:'桂林理工大学',
  moreProfile:'查看详细资料', moreAchievements:'查看科研成果概览', moreDirections:'主要研究方向',
  projectsKicker:'PUBLICATIONS / PAPERS', projectsTitle:'论文成果', projectsDesc:'19篇论文原件完整保留。点击成果卡片查看中间页，再次点击进入原文阅读。',
  paperCountLabel:'篇论文成果', readerNote:'点击成果卡片查看论文中间页，再次点击进入原文阅读；上下滑动逐页翻阅，双指缩放查看细节。',
  libraryHistoryKicker:'READING HISTORY', libraryHistoryTitle:'过往内容记录', libraryHistoryHint:'点击回看',
  libraryHistoryItem1:'古典园林与私密活动', libraryHistoryItem2:'榕湖景观提升项目', libraryHistoryItem3:'像素绿洲', libraryHistoryItem4:'私密性活动视角下环境恢复性效应测度与感知偏好研究', libraryHistoryItem5:'山水情境疗愈工坊具身体验计划', libraryHistoryItem6:'花笺寄情，春日抚心', libraryHistoryItem7:'榕湖｜叠彩疗愈工坊体验',
  navResearch:'研究方向', navNews:'疗愈动态', navPapers:'论文成果', navProjects:'疗愈项目', navTeam:'团队介绍', sectionArrival:'已进入新板块',
  profileSheetSmall:'ABOUT THE LAB', profileSheetTitle:'刘韩昕教授个人简介', close:'关闭', basicInfo:'基本信息', teachingResearch:'教学科研情况',
  achievementSmall:'RESEARCH OVERVIEW', achievementTitle:'科研成果概览', tabProjects:'科研项目', tabPapers:'代表论文', tabBooks:'著作',
  readerSmall:'PUBLICATION', readerFailed:'部分页面载入失败', readerBack:'返回', readerOpening:'正在准备论文页面', readerSourceTitle:'论文原文', readerVerified:'已收录', readerSwipeStart:'向上滑动进入原文', readerAutoLoading:'全文正在自动载入', readerAutoReady:'全文已就绪', readerOverviewLabel:'论文信息', tabOverview:'论文信息', tabRead:'论文页面', readerEnterFullscreen:'再次点击进入论文原文', readerPreviewHint:'进入后上下滑动逐页翻阅', readerBackUpper:'返回上一级', readerFullSmall:'FULL TEXT', readerPreviewReady:'再次点击论文页面进入原文阅读',
  searchAction:'搜索', searchPlaceholder:'搜索标题、作者、期刊或关键词', clearSearch:'清除搜索', searchAria:'搜索论文成果',
  musicOn:'开启背景音乐', musicOff:'关闭背景音乐',
  readNow:'在线阅读', details:'查看详情', all:'全部',
  languageSmall:'LANGUAGE', languageTitle:'选择网站语言', languageSubtitle:'已内置 Google Translate 语言目录中的192种语言与语言变体；可直接搜索并在当前网页内切换。简体中文、繁體中文和英语置顶显示。',
  primaryLanguages:'主要语言', moreLanguages:'常用语言', allLanguages:'全部内置语言 · 192', selectedLanguage:'当前语言', languageSearchPlaceholder:'搜索192种语言，例如“俄语”“Spanish”或“हिन्दी”', languageSearchAria:'搜索网站语言', languageSearchCount:'种语言可选', languageNoResults:'未找到匹配语言，请尝试中文名、英文名、本地名称或语言代码', translationEngineHint:'选择其他语种后将在当前网页内翻译，不会跳转至外部页面。自动翻译功能需要联网。', translating:'正在当前网页内切换语言', translationReady:'网页语言已切换', translationFailed:'自动翻译暂时无法载入，请检查网络后重试', contactKicker:'PROFESSOR CONTACT', contactEmail:'邮箱', contactAddress:'通讯地址', contactPostcode:'邮编'
};


const zhHantText = {
  welcomeSubtitle: "城市療癒與恢復性環境研究",
  welcomeAbout: "關於我們 · ABOUT",
  welcomeAbout1: "Healing City Lab 是一支以具身療癒為方向、聚焦城市療癒與恢復性環境的設計研究型設計團隊。當城市從效率的邏輯中生長，我們更願意停下腳步，問一個樸素的問題：我們生活的空間，能不能讓人真正放鬆下來，重新感受到自己？",
  welcomeAbout2: "我們以建築、規劃、景觀為基礎，聯合醫學、心理、人因、教育等領域的夥伴開展跨學科合作，借助前沿具身科技，探索空間與具身智能的融合，以循證設計的方法，嘗試一種不同於以往的環境設計：不再僅憑經驗，而是讓空間對人的影響變得可觀測、可驗證、可預測。",
  welcomeAbout3: "我們主張，自然性、體驗性與健康性並非彼此並列的目標，只是在同一空間中相互交織、共同生成的人居品質——讓療癒走出專用場所，回歸日常生活，使每一次行走與停留，都成為人與環境相互滋養的日常實踐。",
  welcomeConnect: "加入我們 · CONNECT",
  welcomeConnectCopy: "歡迎與我們一同探索人境共生的更多可能。",
  welcomeEnter: "進入網站",
  heroEyebrow: 'HEALING CITY / 2026',
  heroTitleA: '讓城市', heroTitleB: '成為療癒',
  scrollDown:'向下瀏覽',
  stat1:'主要研究<br>方向', stat2:'學術專著', stat3:'篇學術文章',
  statTeam:'位團隊<br>成員',
  libraryKicker:'HEALING UPDATES', libraryTitleA:'療癒動態', libraryTitleB:'', libraryDesc:'記錄團隊最新實驗通告、療癒實踐與項目進展，按更新時間呈現。', libraryCountLabel:'項內容', libraryAuto:'AUTO SCROLL · 4.3秒自動切換',
  newsKicker:'HEALING NEWS EXPRESS', newsTitleA:'療癒研究，', newsTitleB:'正在發生。', newsDesc:'匯集團隊近期瀏覽的新文章與研究線索，為訪客持續推送療癒環境、城市健康與生態設計的新觀點。', newsStatus:'TEAM CURATED · 持續更新', profileResearchTitle:'主要研究方向', profileResearchDesc:'完整展示城市設計、城市公共空間與療癒環境、生態園林城市三項主要研究方向，點擊卡片進入全螢幕滑動瀏覽。',
  portalHealing:'療癒新聞', portalTeam:'團隊動態', portalMore:'查看詳情',
  builtProjectsKicker:'HEALING PROJECTS', builtProjectsTitleA:'療癒項目', builtProjectsTitleB:'', builtProjectsDesc:'呈現團隊已完成和正在推進的療癒環境實踐與競賽探索，點擊項目卡片進入完整項目長頁。', builtProjectCountLabel:'個項目內容', competitionTitle:'競賽與工作營成果',
  teamKicker:'THE HEALING CITY TEAM', teamTitleA:'團隊介紹', teamTitleB:'', teamDesc:'由劉韓昕副教授及其研究生組成，與王曉、賓國澍兩位合作教師共同開展城市療癒與恢復性環境設計研究。', teamLeaderCredential:'副教授 · 博士', teamLeader:'負責人 / 劉韓昕', teamLeaderEn:'TEAM LEADER', teamRoster:'團隊成員', teamRosterEn:'TEAM MEMBERS', teamOrder:'排名不分先後 · TEAM MEMBERS',
  aboutKicker:'ABOUT THE LAB', aboutTitleA:'山水不是背景，', aboutTitleB:'而是身心恢復的媒介。', school:'桂林理工大學',
  moreProfile:'查看詳細資料', moreAchievements:'查看科研成果概覽', moreDirections:'主要研究方向',
  projectsKicker:'PUBLICATIONS / PAPERS', projectsTitle:'論文成果', projectsDesc:'19篇論文原件完整保留。點擊成果卡片查看中間頁，再次點擊進入原文閱讀。',
  paperCountLabel:'篇論文成果', readerNote:'點擊成果卡片查看論文中間頁，再次點擊進入原文閱讀；上下滑動逐頁翻閱，雙指縮放查看細節。',
  libraryHistoryKicker:'READING HISTORY', libraryHistoryTitle:'過往內容記錄', libraryHistoryHint:'點擊回看',
  libraryHistoryItem1:'古典園林與私密活動', libraryHistoryItem2:'榕湖景觀提升項目', libraryHistoryItem3:'像素綠洲', libraryHistoryItem4:'私密性活動視角下環境恢復性效應測度與感知偏好研究', libraryHistoryItem5:'山水情境療癒工坊具身體驗計劃', libraryHistoryItem6:'花箋寄情，春日撫心', libraryHistoryItem7:'榕湖｜疊彩療癒工坊體驗',
  navResearch:'研究方向', navNews:'療癒動態', navPapers:'論文成果', navProjects:'療癒項目', navTeam:'團隊介紹', sectionArrival:'已進入新板塊',
  profileSheetSmall:'ABOUT THE LAB', profileSheetTitle:'劉韓昕教授個人簡介', close:'關閉', basicInfo:'基本資料', teachingResearch:'教學科研情況',
  achievementSmall:'RESEARCH OVERVIEW', achievementTitle:'科研成果概覽', tabProjects:'科研項目', tabPapers:'代表論文', tabBooks:'著作',
  readerSmall:'PUBLICATION', readerFailed:'部分頁面載入失敗', readerBack:'返回', readerOpening:'正在準備論文頁面', readerSourceTitle:'論文原文', readerVerified:'已收錄', readerSwipeStart:'向上滑動進入原文', readerAutoLoading:'全文正在自動載入', readerAutoReady:'全文已就緒', readerOverviewLabel:'論文資訊', tabOverview:'論文資訊', tabRead:'論文頁面', readerEnterFullscreen:'再次點擊進入論文原文', readerPreviewHint:'進入後上下滑動逐頁翻閱', readerBackUpper:'返回上一級', readerFullSmall:'FULL TEXT', readerPreviewReady:'再次點擊論文頁面進入原文閱讀',
  searchAction:'搜尋', searchPlaceholder:'搜尋標題、作者、期刊或關鍵詞', clearSearch:'清除搜尋', searchAria:'搜尋論文成果',
  musicOn:'開啟背景音樂', musicOff:'關閉背景音樂',
  readNow:'線上閱讀', details:'查看詳情', all:'全部',
  languageSmall:'LANGUAGE', languageTitle:'選擇網站語言', languageSubtitle:'已內置 Google Translate 語言目錄中的192種語言與語言變體；可直接搜尋並在目前網頁內切換。簡體中文、繁體中文和英語置頂顯示。',
  primaryLanguages:'主要語言', moreLanguages:'常用語言', allLanguages:'全部內置語言 · 192', selectedLanguage:'目前語言', languageSearchPlaceholder:'搜尋192種語言，例如「俄語」「Spanish」或「हिन्दी」', languageSearchAria:'搜尋網站語言', languageSearchCount:'種語言可選', languageNoResults:'找不到相符語言，請嘗試中文名、英文名、本地名稱或語言代碼', translationEngineHint:'選擇其他語種後將在目前網頁內翻譯，不會跳轉至外部頁面。自動翻譯功能需要連線。', translating:'正在目前網頁內切換語言', translationReady:'網頁語言已切換', translationFailed:'自動翻譯暫時無法載入，請檢查網路後重試', contactKicker:'PROFESSOR CONTACT', contactEmail:'電子郵件', contactAddress:'通訊地址', contactPostcode:'郵遞區號'
};

const enText = {
  welcomeSubtitle: "Urban Healing & Restorative Environment Research",
  welcomeAbout: "ABOUT",
  welcomeAbout1: "Healing City Lab is a design research team focused on embodied healing, urban healing and restorative environments. As cities grow according to the logic of efficiency, we prefer to pause and ask a simple question: can the spaces we live in help us truly relax and reconnect with ourselves?",
  welcomeAbout2: "Grounded in architecture, planning and landscape architecture, we collaborate across medicine, psychology, human factors and education. By drawing on emerging embodied technologies and exploring the integration of space and embodied intelligence, we pursue evidence-based design that makes the effects of environments on people observable, verifiable and predictable.",
  welcomeAbout3: "We see nature, experience and health not as independent goals but as intertwined qualities of the living environment. We aim to bring healing beyond dedicated spaces and into everyday life, so that every walk and pause becomes an opportunity for people and their environments to nourish each other.",
  welcomeConnect: "CONNECT",
  welcomeConnectCopy: "Join us in exploring more possibilities for human–environment coexistence.",
  welcomeEnter: "Enter website",
  heroEyebrow: 'HEALING CITY / 2026',
  heroTitleA: 'Make the city', heroTitleB: 'a place for healing',
  scrollDown:'Scroll down',
  stat1:'Major research<br>directions', stat2:'Academic books', stat3:'Academic articles',
  statTeam:'Team<br>members',
  libraryKicker:'HEALING UPDATES', libraryTitleA:'Healing Updates', libraryTitleB:'', libraryDesc:'Updates on research sessions, healing practices and projects, presented with the latest notice first.', libraryCountLabel:'items', libraryAuto:'AUTO SCROLL · 4.3 SECONDS',
  newsKicker:'HEALING NEWS EXPRESS', newsTitleA:'Healing research, ', newsTitleB:'as it happens.', newsDesc:'A team-curated stream of newly discovered articles and research leads across healing environments, urban health and ecological design.', newsStatus:'TEAM CURATED · UPDATED REGULARLY', profileResearchTitle:'Major Research Directions', profileResearchDesc:'The three retained directions are Urban Design, Urban Public Space & Healing Environments, and Ecological Garden City. Open a card for the full-screen swipe story.',
  portalHealing:'Healing News', portalTeam:'Team Updates', portalMore:'View details',
  builtProjectsKicker:'HEALING PROJECTS', builtProjectsTitleA:'Healing Projects', builtProjectsTitleB:'', builtProjectsDesc:'Completed, ongoing and competition-based healing-environment practices. Open a card for the full project story.', builtProjectCountLabel:'projects', competitionTitle:'Competitions & Workshop Outcomes',
  teamKicker:'THE HEALING CITY TEAM', teamTitleA:'Team', teamTitleB:'', teamDesc:'Led by Associate Professor Hanxin Liu and his graduate students, the team collaborates with faculty members Wang Xiao and Bin Guoshu on urban healing and restorative environment design research.', teamLeaderCredential:'Associate Professor · PhD', teamLeader:'Team Leader / Hanxin Liu', teamLeaderEn:'TEAM LEADER', teamRoster:'Team Members', teamRosterEn:'TEAM MEMBERS', teamOrder:'IN NO PARTICULAR ORDER · TEAM MEMBERS',
  aboutKicker:'ABOUT THE LAB', aboutTitleA:'Shanshui is not a backdrop, ', aboutTitleB:'but a medium for restoration.', school:'Guilin University of Technology',
  moreProfile:'View detailed profile', moreAchievements:'View research overview', moreDirections:'Major research directions',
  projectsKicker:'PUBLICATIONS / PAPERS', projectsTitle:'Academic Publications', projectsDesc:'All 19 original papers are preserved. Tap a card for the intermediate page, then tap again to open the full text.',
  paperCountLabel:'papers and research outputs', readerNote:'Tap a card for the paper page, then tap again to open the full text. Swipe vertically between pages and pinch to zoom.',
  libraryHistoryKicker:'READING HISTORY', libraryHistoryTitle:'Previous entries', libraryHistoryHint:'Tap to revisit',
  libraryHistoryItem1:'Classical Gardens and Privacy Activities', libraryHistoryItem2:'Ronghu Landscape Enhancement', libraryHistoryItem3:'Pixel Oasis', libraryHistoryItem4:'Restorative Effects and Perceptual Preference in Guilin Waterfront Space', libraryHistoryItem5:'Shanshui Healing Workshop', libraryHistoryItem6:'Floral Notes · A Spring Healing Workshop', libraryHistoryItem7:'Ronghu | Diecai Healing Workshop Experience',
  navResearch:'Research', navNews:'Healing Updates', navPapers:'Outputs', navProjects:'Healing Projects', navTeam:'Team', sectionArrival:'NOW VIEWING · NEW SECTION',
  profileSheetSmall:'ABOUT THE LAB', profileSheetTitle:'Hanxin Liu · Full Profile', close:'Close', basicInfo:'Basic Information', teachingResearch:'Teaching & Research',
  achievementSmall:'RESEARCH OVERVIEW', achievementTitle:'Research Overview', tabProjects:'Projects', tabPapers:'Selected Papers', tabBooks:'Books',
  readerSmall:'PUBLICATION', readerFailed:'Some pages failed to load', readerBack:'Back', readerOpening:'Preparing the paper page', readerSourceTitle:'Paper full text', readerVerified:'Included', readerSwipeStart:'Swipe up to enter the full text', readerAutoLoading:'Full text is loading automatically', readerAutoReady:'Full text ready', readerOverviewLabel:'Paper details', tabOverview:'Paper details', tabRead:'Paper page', readerEnterFullscreen:'Tap again to open the full text', readerPreviewHint:'Swipe vertically through pages after opening', readerBackUpper:'Back one level', readerFullSmall:'FULL TEXT', readerPreviewReady:'Tap the paper page again to open the full text',
  searchAction:'Search', searchPlaceholder:'Search title, author, journal or keywords', clearSearch:'Clear search', searchAria:'Search academic publications',
  musicOn:'Turn background music on', musicOff:'Turn background music off',
  readNow:'Read now', details:'More details', all:'All',
  languageSmall:'LANGUAGE', languageTitle:'Choose website language', languageSubtitle:'All 192 languages and variants in the Google Translate directory are built into this selector. Search and switch within the current page. Simplified Chinese, Traditional Chinese and English remain pinned.',
  primaryLanguages:'Primary languages', moreLanguages:'Common languages', allLanguages:'ALL BUILT-IN LANGUAGES · 192', selectedLanguage:'Current language', languageSearchPlaceholder:'Search 192 languages, e.g. Russian, Español or हिन्दी', languageSearchAria:'Search website languages', languageSearchCount:'languages available', languageNoResults:'No matching language. Try its native, English or Chinese name, or language code.', translationEngineHint:'Other languages are translated within the current page without opening an external page. Automatic translation requires an internet connection.', translating:'Switching language within this page', translationReady:'Page language updated', translationFailed:'Automatic translation could not load. Check your connection and try again.', contactKicker:'PROFESSOR CONTACT', contactEmail:'Email', contactAddress:'Address', contactPostcode:'Postcode'
};

const staticText = {
  zh: zhText,
  'zh-Hant': zhHantText,
  en: enText,
  ja: {...enText, heroTitleA:'都市を', heroTitleB:'癒やしの場所へ', scrollDown:'下へスクロール', stat1:'主要研究<br>プロジェクト', stat2:'学術書', stat3:'学術論文', aboutTitleA:'山水は背景ではなく、', aboutTitleB:'心身回復の媒体です。', school:'桂林理工大学', moreProfile:'詳細プロフィール', moreAchievements:'研究成果の概要', projectsTitle:'論文成果', projectsDesc:'19本の論文をウェブ上で直接閲覧できます。', paperCountLabel:'PDF成果', navResearch:'研究分野', navPapers:'研究成果', profileSheetTitle:'劉韓昕 教授 詳細プロフィール', close:'閉じる', basicInfo:'基本情報', teachingResearch:'教育・研究', achievementTitle:'研究成果概要', tabProjects:'研究プロジェクト', tabPapers:'代表論文', tabBooks:'著書', tabOverview:'概要', tabRead:'ウェブ閲覧', loadPages:'全ページを読み込む', searchAction:'検索', searchPlaceholder:'タイトル・著者・雑誌・キーワードを検索', clearSearch:'検索を消去', musicOn:'BGMをオン', musicOff:'BGMをオフ', readNow:'オンラインで読む', all:'すべて', languageTitle:'言語を選択', languageSubtitle:'中国語と英語が主要な完全コンテンツ言語です。その他の言語では画面を翻訳し、論文情報は英語を使用します。', primaryLanguages:'主要言語', moreLanguages:'その他の言語'},
  ko: {...enText, heroTitleA:'도시를', heroTitleB:'치유의 장소로', scrollDown:'아래로 보기', stat1:'주요 연구<br>프로젝트', stat2:'학술 저서', stat3:'학술 논문', aboutTitleA:'산수는 배경이 아니라,', aboutTitleB:'회복을 위한 매개입니다.', school:'구이린 이공대학교', moreProfile:'상세 프로필', moreAchievements:'연구 성과 개요', projectsTitle:'논문 성과', projectsDesc:'19편의 논문을 웹에서 직접 읽을 수 있습니다.', paperCountLabel:'PDF 성과', navResearch:'연구 분야', navPapers:'연구 성과', profileSheetTitle:'류한신 교수 상세 정보', close:'닫기', basicInfo:'기본 정보', teachingResearch:'교육 및 연구', achievementTitle:'연구 성과 개요', tabProjects:'연구 과제', tabPapers:'대표 논문', tabBooks:'저서', tabOverview:'개요', tabRead:'웹 읽기', loadPages:'전체 페이지 불러오기', searchAction:'검색', searchPlaceholder:'제목, 저자, 저널 또는 키워드 검색', clearSearch:'검색 지우기', musicOn:'배경 음악 켜기', musicOff:'배경 음악 끄기', readNow:'온라인 읽기', all:'전체', languageTitle:'언어 선택', languageSubtitle:'중국어와 영어가 주요 전체 콘텐츠 언어입니다. 다른 언어는 인터페이스를 번역하고 논문 정보는 영어를 사용합니다.', primaryLanguages:'주요 언어', moreLanguages:'더 많은 언어'},
  fr: {...enText, heroTitleA:'Faire de la ville', heroTitleB:'un lieu de guérison', scrollDown:'Faire défiler', stat1:'Axes de projets<br>de recherche', stat2:'Ouvrages académiques', stat3:'Articles scientifiques', moreProfile:'Profil détaillé', moreAchievements:'Aperçu des recherches', projectsTitle:'Publications scientifiques', projectsDesc:'Les 19 articles peuvent être lus directement sur le site.', paperCountLabel:'publications PDF', navResearch:'Recherche', navPapers:'Publications', profileSheetTitle:'Profil détaillé de Hanxin Liu', close:'Fermer', basicInfo:'Informations de base', teachingResearch:'Enseignement et recherche', achievementTitle:'Aperçu des recherches', tabProjects:'Projets', tabPapers:'Articles sélectionnés', tabBooks:'Livres', tabOverview:'Aperçu', tabRead:'Lecture web', loadPages:'Charger toutes les pages', searchAction:'Rechercher', searchPlaceholder:'Rechercher titre, auteur, revue ou mot-clé', clearSearch:'Effacer', musicOn:'Activer la musique', musicOff:'Désactiver la musique', readNow:'Lire en ligne', all:'Tous', languageTitle:'Choisir la langue', languageSubtitle:'Le chinois et l’anglais sont les langues principales du contenu complet. Les autres langues traduisent l’interface et utilisent les informations de publication en anglais.', primaryLanguages:'Langues principales', moreLanguages:'Autres langues'},
  de: {...enText, heroTitleA:'Die Stadt', heroTitleB:'zum Ort der Heilung machen', scrollDown:'Nach unten', stat1:'Forschungs-<br>projekte', stat2:'Fachbücher', stat3:'Fachartikel', moreProfile:'Ausführliches Profil', moreAchievements:'Forschungsübersicht', projectsTitle:'Publikationen', projectsDesc:'Alle 19 Beiträge können direkt im Web gelesen werden.', paperCountLabel:'PDF-Publikationen', navResearch:'Forschung', navPapers:'Publikationen', profileSheetTitle:'Detailliertes Profil von Hanxin Liu', close:'Schließen', basicInfo:'Grundinformationen', teachingResearch:'Lehre und Forschung', achievementTitle:'Forschungsübersicht', tabProjects:'Projekte', tabPapers:'Ausgewählte Artikel', tabBooks:'Bücher', tabOverview:'Überblick', tabRead:'Web-Lesen', loadPages:'Alle Seiten laden', searchAction:'Suchen', searchPlaceholder:'Titel, Autor, Zeitschrift oder Stichwort suchen', clearSearch:'Suche löschen', musicOn:'Hintergrundmusik einschalten', musicOff:'Hintergrundmusik ausschalten', readNow:'Online lesen', all:'Alle', languageTitle:'Sprache wählen', languageSubtitle:'Chinesisch und Englisch sind die primären Vollinhaltssprachen. Weitere Sprachen übersetzen die Oberfläche und verwenden englische Publikationsdaten.', primaryLanguages:'Hauptsprachen', moreLanguages:'Weitere Sprachen'},
  es: {...enText, heroTitleA:'Hacer de la ciudad', heroTitleB:'un lugar para sanar', scrollDown:'Desplazar', stat1:'Líneas de proyectos<br>de investigación', stat2:'Libros académicos', stat3:'Artículos académicos', moreProfile:'Perfil detallado', moreAchievements:'Resumen de investigación', projectsTitle:'Publicaciones académicas', projectsDesc:'Los 19 artículos pueden leerse directamente en la web.', paperCountLabel:'publicaciones PDF', navResearch:'Investigación', navPapers:'Publicaciones', profileSheetTitle:'Perfil detallado de Hanxin Liu', close:'Cerrar', basicInfo:'Información básica', teachingResearch:'Docencia e investigación', achievementTitle:'Resumen de investigación', tabProjects:'Proyectos', tabPapers:'Artículos seleccionados', tabBooks:'Libros', tabOverview:'Resumen', tabRead:'Lectura web', loadPages:'Cargar todas las páginas', searchAction:'Buscar', searchPlaceholder:'Buscar título, autor, revista o palabra clave', clearSearch:'Borrar búsqueda', musicOn:'Activar música', musicOff:'Desactivar música', readNow:'Leer en línea', all:'Todos', languageTitle:'Elegir idioma', languageSubtitle:'El chino y el inglés son los idiomas principales de contenido completo. Los demás idiomas traducen la interfaz y usan información de publicaciones en inglés.', primaryLanguages:'Idiomas principales', moreLanguages:'Más idiomas'},
  pt: {...enText, heroTitleA:'Transformar a cidade', heroTitleB:'num lugar de cura', scrollDown:'Descer', stat1:'Linhas de projetos<br>de pesquisa', stat2:'Livros acadêmicos', stat3:'Artigos acadêmicos', moreProfile:'Perfil detalhado', moreAchievements:'Visão geral da pesquisa', projectsTitle:'Publicações acadêmicas', projectsDesc:'Os 19 artigos podem ser lidos diretamente na web.', paperCountLabel:'publicações PDF', navResearch:'Pesquisa', navPapers:'Publicações', profileSheetTitle:'Perfil detalhado de Hanxin Liu', close:'Fechar', basicInfo:'Informações básicas', teachingResearch:'Ensino e pesquisa', achievementTitle:'Visão geral da pesquisa', tabProjects:'Projetos', tabPapers:'Artigos selecionados', tabBooks:'Livros', tabOverview:'Visão geral', tabRead:'Leitura web', loadPages:'Carregar todas as páginas', searchAction:'Pesquisar', searchPlaceholder:'Pesquisar título, autor, revista ou palavra-chave', clearSearch:'Limpar pesquisa', musicOn:'Ativar música', musicOff:'Desativar música', readNow:'Ler online', all:'Todos', languageTitle:'Escolher idioma', languageSubtitle:'Chinês e inglês são os principais idiomas de conteúdo completo. Outros idiomas traduzem a interface e usam informações de publicação em inglês.', primaryLanguages:'Idiomas principais', moreLanguages:'Mais idiomas'},
  it: {...enText, heroTitleA:'Rendere la città', heroTitleB:'un luogo di cura', scrollDown:'Scorri verso il basso', stat1:'Linee di progetti<br>di ricerca', stat2:'Libri accademici', stat3:'Articoli accademici', moreProfile:'Profilo dettagliato', moreAchievements:'Panoramica della ricerca', projectsTitle:'Pubblicazioni accademiche', projectsDesc:'Tutti i 19 articoli possono essere letti direttamente sul web.', paperCountLabel:'pubblicazioni PDF', navResearch:'Ricerca', navPapers:'Pubblicazioni', profileSheetTitle:'Profilo dettagliato di Hanxin Liu', close:'Chiudi', basicInfo:'Informazioni di base', teachingResearch:'Didattica e ricerca', achievementTitle:'Panoramica della ricerca', tabProjects:'Progetti', tabPapers:'Articoli selezionati', tabBooks:'Libri', tabOverview:'Panoramica', tabRead:'Lettura web', loadPages:'Carica tutte le pagine', searchAction:'Cerca', searchPlaceholder:'Cerca titolo, autore, rivista o parola chiave', clearSearch:'Cancella ricerca', musicOn:'Attiva musica', musicOff:'Disattiva musica', readNow:'Leggi online', all:'Tutti', languageTitle:'Scegli la lingua', languageSubtitle:'Cinese e inglese sono le lingue principali con contenuti completi. Le altre lingue traducono l’interfaccia e usano informazioni di pubblicazione in inglese.', primaryLanguages:'Lingue principali', moreLanguages:'Altre lingue'},
  ru: {...enText, heroTitleA:'Сделать город', heroTitleB:'местом исцеления', scrollDown:'Прокрутить вниз', stat1:'Направления<br>исследований', stat2:'Научные книги', stat3:'Научные статьи', moreProfile:'Подробный профиль', moreAchievements:'Обзор исследований', projectsTitle:'Научные публикации', projectsDesc:'Все 19 статей можно читать прямо на сайте.', paperCountLabel:'PDF-публикаций', navResearch:'Исследования', navPapers:'Публикации', profileSheetTitle:'Подробный профиль Ханьсиня Лю', close:'Закрыть', basicInfo:'Основная информация', teachingResearch:'Преподавание и исследования', achievementTitle:'Обзор исследований', tabProjects:'Проекты', tabPapers:'Избранные статьи', tabBooks:'Книги', tabOverview:'Обзор', tabRead:'Чтение в браузере', loadPages:'Загрузить все страницы', searchAction:'Поиск', searchPlaceholder:'Поиск по названию, автору, журналу или ключевому слову', clearSearch:'Очистить поиск', musicOn:'Включить музыку', musicOff:'Выключить музыку', readNow:'Читать онлайн', all:'Все', languageTitle:'Выбрать язык', languageSubtitle:'Китайский и английский — основные языки полного содержания. Другие языки переводят интерфейс и используют английские сведения о публикациях.', primaryLanguages:'Основные языки', moreLanguages:'Другие языки'},
  ar: {...enText, heroTitleA:'لنجعل المدينة', heroTitleB:'مكانًا للشفاء', scrollDown:'مرّر لأسفل', stat1:'مسارات مشاريع<br>البحث', stat2:'كتب أكاديمية', stat3:'مقالات أكاديمية', moreProfile:'الملف التفصيلي', moreAchievements:'نظرة عامة على البحث', projectsTitle:'المنشورات الأكاديمية', projectsDesc:'يمكن قراءة جميع المقالات التسعة عشر مباشرة على الويب.', paperCountLabel:'منشورات PDF', navResearch:'البحث', navPapers:'المنشورات', profileSheetTitle:'الملف التفصيلي لهانشين ليو', close:'إغلاق', basicInfo:'المعلومات الأساسية', teachingResearch:'التدريس والبحث', achievementTitle:'نظرة عامة على البحث', tabProjects:'المشاريع', tabPapers:'مقالات مختارة', tabBooks:'الكتب', tabOverview:'نظرة عامة', tabRead:'قراءة على الويب', loadPages:'تحميل جميع الصفحات', searchAction:'بحث', searchPlaceholder:'ابحث بالعنوان أو المؤلف أو المجلة أو الكلمة المفتاحية', clearSearch:'مسح البحث', musicOn:'تشغيل الموسيقى', musicOff:'إيقاف الموسيقى', readNow:'اقرأ الآن', all:'الكل', languageTitle:'اختر اللغة', languageSubtitle:'الصينية والإنجليزية هما لغتا المحتوى الكامل الرئيسيتان. اللغات الأخرى تترجم الواجهة وتستخدم معلومات النشر بالإنجليزية.', primaryLanguages:'اللغات الرئيسية', moreLanguages:'لغات أخرى'},
  hi: {...enText, heroTitleA:'शहर को', heroTitleB:'उपचार का स्थान बनाएँ', scrollDown:'नीचे जाएँ', stat1:'मुख्य शोध<br>परियोजनाएँ', stat2:'शैक्षणिक पुस्तकें', stat3:'शैक्षणिक लेख', moreProfile:'विस्तृत परिचय', moreAchievements:'शोध अवलोकन', projectsTitle:'शैक्षणिक प्रकाशन', projectsDesc:'सभी 19 लेख वेब पर सीधे पढ़े जा सकते हैं।', paperCountLabel:'PDF प्रकाशन', navResearch:'शोध', navPapers:'प्रकाशन', profileSheetTitle:'हानशिन लियू का विस्तृत परिचय', close:'बंद करें', basicInfo:'मूल जानकारी', teachingResearch:'शिक्षण और शोध', achievementTitle:'शोध अवलोकन', tabProjects:'परियोजनाएँ', tabPapers:'चयनित लेख', tabBooks:'पुस्तकें', tabOverview:'अवलोकन', tabRead:'वेब पर पढ़ें', loadPages:'सभी पृष्ठ लोड करें', searchAction:'खोजें', searchPlaceholder:'शीर्षक, लेखक, पत्रिका या कीवर्ड खोजें', clearSearch:'खोज साफ़ करें', musicOn:'संगीत चालू करें', musicOff:'संगीत बंद करें', readNow:'ऑनलाइन पढ़ें', all:'सभी', languageTitle:'भाषा चुनें', languageSubtitle:'चीनी और अंग्रेज़ी मुख्य पूर्ण-सामग्री भाषाएँ हैं। अन्य भाषाएँ इंटरफ़ेस का अनुवाद करती हैं और अंग्रेज़ी प्रकाशन जानकारी का उपयोग करती हैं।', primaryLanguages:'मुख्य भाषाएँ', moreLanguages:'अन्य भाषाएँ'},
  th: {...enText, heroTitleA:'ทำให้เมือง', heroTitleB:'เป็นพื้นที่แห่งการเยียวยา', scrollDown:'เลื่อนลง', stat1:'แนวทางโครงการ<br>วิจัย', stat2:'หนังสือวิชาการ', stat3:'บทความวิชาการ', moreProfile:'ประวัติโดยละเอียด', moreAchievements:'ภาพรวมงานวิจัย', projectsTitle:'ผลงานตีพิมพ์', projectsDesc:'บทความทั้ง 19 เรื่องอ่านได้โดยตรงบนเว็บไซต์', paperCountLabel:'ผลงาน PDF', navResearch:'งานวิจัย', navPapers:'ผลงาน', profileSheetTitle:'ประวัติโดยละเอียดของ Hanxin Liu', close:'ปิด', basicInfo:'ข้อมูลพื้นฐาน', teachingResearch:'การสอนและวิจัย', achievementTitle:'ภาพรวมงานวิจัย', tabProjects:'โครงการ', tabPapers:'บทความคัดสรร', tabBooks:'หนังสือ', tabOverview:'ภาพรวม', tabRead:'อ่านบนเว็บ', loadPages:'โหลดทุกหน้า', searchAction:'ค้นหา', searchPlaceholder:'ค้นหาชื่อเรื่อง ผู้เขียน วารสาร หรือคำสำคัญ', clearSearch:'ล้างการค้นหา', musicOn:'เปิดเพลง', musicOff:'ปิดเพลง', readNow:'อ่านออนไลน์', all:'ทั้งหมด', languageTitle:'เลือกภาษา', languageSubtitle:'ภาษาจีนและอังกฤษเป็นภาษาหลักที่มีเนื้อหาครบถ้วน ภาษาอื่นแปลส่วนติดต่อและใช้ข้อมูลสิ่งพิมพ์ภาษาอังกฤษ', primaryLanguages:'ภาษาหลัก', moreLanguages:'ภาษาเพิ่มเติม'},
  vi: {...enText, heroTitleA:'Biến thành phố', heroTitleB:'thành nơi chữa lành', scrollDown:'Cuộn xuống', stat1:'Hướng dự án<br>nghiên cứu', stat2:'Sách học thuật', stat3:'Bài báo khoa học', moreProfile:'Hồ sơ chi tiết', moreAchievements:'Tổng quan nghiên cứu', projectsTitle:'Công bố khoa học', projectsDesc:'Cả 19 bài báo có thể đọc trực tiếp trên web.', paperCountLabel:'công bố PDF', navResearch:'Nghiên cứu', navPapers:'Công bố', profileSheetTitle:'Hồ sơ chi tiết của Hanxin Liu', close:'Đóng', basicInfo:'Thông tin cơ bản', teachingResearch:'Giảng dạy và nghiên cứu', achievementTitle:'Tổng quan nghiên cứu', tabProjects:'Dự án', tabPapers:'Bài báo chọn lọc', tabBooks:'Sách', tabOverview:'Tổng quan', tabRead:'Đọc trên web', loadPages:'Tải tất cả trang', searchAction:'Tìm kiếm', searchPlaceholder:'Tìm tiêu đề, tác giả, tạp chí hoặc từ khóa', clearSearch:'Xóa tìm kiếm', musicOn:'Bật nhạc', musicOff:'Tắt nhạc', readNow:'Đọc trực tuyến', all:'Tất cả', languageTitle:'Chọn ngôn ngữ', languageSubtitle:'Tiếng Trung và tiếng Anh là hai ngôn ngữ nội dung đầy đủ chính. Các ngôn ngữ khác dịch giao diện và dùng thông tin xuất bản tiếng Anh.', primaryLanguages:'Ngôn ngữ chính', moreLanguages:'Ngôn ngữ khác'},
  id: {...enText, heroTitleA:'Jadikan kota', heroTitleB:'tempat untuk pulih', scrollDown:'Gulir ke bawah', stat1:'Jalur proyek<br>penelitian', stat2:'Buku akademik', stat3:'Artikel akademik', moreProfile:'Profil lengkap', moreAchievements:'Ikhtisar penelitian', projectsTitle:'Publikasi akademik', projectsDesc:'Semua 19 artikel dapat dibaca langsung di web.', paperCountLabel:'publikasi PDF', navResearch:'Penelitian', navPapers:'Publikasi', profileSheetTitle:'Profil lengkap Hanxin Liu', close:'Tutup', basicInfo:'Informasi dasar', teachingResearch:'Pengajaran dan penelitian', achievementTitle:'Ikhtisar penelitian', tabProjects:'Proyek', tabPapers:'Artikel pilihan', tabBooks:'Buku', tabOverview:'Ikhtisar', tabRead:'Baca di web', loadPages:'Muat semua halaman', searchAction:'Cari', searchPlaceholder:'Cari judul, penulis, jurnal, atau kata kunci', clearSearch:'Hapus pencarian', musicOn:'Nyalakan musik', musicOff:'Matikan musik', readNow:'Baca daring', all:'Semua', languageTitle:'Pilih bahasa', languageSubtitle:'Bahasa Mandarin dan Inggris adalah bahasa utama dengan konten lengkap. Bahasa lain menerjemahkan antarmuka dan menggunakan informasi publikasi bahasa Inggris.', primaryLanguages:'Bahasa utama', moreLanguages:'Bahasa lainnya'},
  ms: {...enText, heroTitleA:'Jadikan bandar', heroTitleB:'tempat penyembuhan', scrollDown:'Tatal ke bawah', stat1:'Arah projek<br>penyelidikan', stat2:'Buku akademik', stat3:'Artikel akademik', moreProfile:'Profil terperinci', moreAchievements:'Gambaran penyelidikan', projectsTitle:'Penerbitan akademik', projectsDesc:'Kesemua 19 artikel boleh dibaca terus di web.', paperCountLabel:'penerbitan PDF', navResearch:'Penyelidikan', navPapers:'Penerbitan', profileSheetTitle:'Profil terperinci Hanxin Liu', close:'Tutup', basicInfo:'Maklumat asas', teachingResearch:'Pengajaran dan penyelidikan', achievementTitle:'Gambaran penyelidikan', tabProjects:'Projek', tabPapers:'Artikel terpilih', tabBooks:'Buku', tabOverview:'Gambaran', tabRead:'Baca di web', loadPages:'Muat semua halaman', searchAction:'Cari', searchPlaceholder:'Cari tajuk, pengarang, jurnal atau kata kunci', clearSearch:'Kosongkan carian', musicOn:'Hidupkan muzik', musicOff:'Matikan muzik', readNow:'Baca dalam talian', all:'Semua', languageTitle:'Pilih bahasa', languageSubtitle:'Bahasa Cina dan Inggeris ialah bahasa utama dengan kandungan penuh. Bahasa lain menterjemah antara muka dan menggunakan maklumat penerbitan bahasa Inggeris.', primaryLanguages:'Bahasa utama', moreLanguages:'Bahasa lain'},
  tr: {...enText, heroTitleA:'Şehri', heroTitleB:'iyileşme alanına dönüştür', scrollDown:'Aşağı kaydır', stat1:'Başlıca araştırma<br>proje alanları', stat2:'Akademik kitaplar', stat3:'Akademik makaleler', moreProfile:'Ayrıntılı profil', moreAchievements:'Araştırma özeti', projectsTitle:'Akademik yayınlar', projectsDesc:'19 makalenin tamamı web üzerinden doğrudan okunabilir.', paperCountLabel:'PDF yayını', navResearch:'Araştırma', navPapers:'Yayınlar', profileSheetTitle:'Hanxin Liu ayrıntılı profili', close:'Kapat', basicInfo:'Temel bilgiler', teachingResearch:'Eğitim ve araştırma', achievementTitle:'Araştırma özeti', tabProjects:'Projeler', tabPapers:'Seçilmiş makaleler', tabBooks:'Kitaplar', tabOverview:'Genel bakış', tabRead:'Web okuma', loadPages:'Tüm sayfaları yükle', searchAction:'Ara', searchPlaceholder:'Başlık, yazar, dergi veya anahtar kelime ara', clearSearch:'Aramayı temizle', musicOn:'Müziği aç', musicOff:'Müziği kapat', readNow:'Çevrimiçi oku', all:'Tümü', languageTitle:'Dil seçin', languageSubtitle:'Çince ve İngilizce ana tam içerik dilleridir. Diğer diller arayüzü çevirir ve İngilizce yayın bilgilerini kullanır.', primaryLanguages:'Ana diller', moreLanguages:'Diğer diller'},
  nl: {...enText, heroTitleA:'Maak van de stad', heroTitleB:'een plek voor herstel', scrollDown:'Scroll omlaag', stat1:'Belangrijkste<br>onderzoeksprojecten', stat2:'Academische boeken', stat3:'Academische artikelen', moreProfile:'Uitgebreid profiel', moreAchievements:'Onderzoeksoverzicht', projectsTitle:'Academische publicaties', projectsDesc:'Alle 19 artikelen zijn direct op het web te lezen.', paperCountLabel:'PDF-publicaties', navResearch:'Onderzoek', navPapers:'Publicaties', profileSheetTitle:'Uitgebreid profiel van Hanxin Liu', close:'Sluiten', basicInfo:'Basisinformatie', teachingResearch:'Onderwijs en onderzoek', achievementTitle:'Onderzoeksoverzicht', tabProjects:'Projecten', tabPapers:'Geselecteerde artikelen', tabBooks:'Boeken', tabOverview:'Overzicht', tabRead:'Lezen op web', loadPages:'Alle pagina’s laden', searchAction:'Zoeken', searchPlaceholder:'Zoek titel, auteur, tijdschrift of trefwoord', clearSearch:'Zoekopdracht wissen', musicOn:'Muziek aan', musicOff:'Muziek uit', readNow:'Online lezen', all:'Alles', languageTitle:'Kies taal', languageSubtitle:'Chinees en Engels zijn de primaire talen met volledige inhoud. Andere talen vertalen de interface en gebruiken Engelse publicatiegegevens.', primaryLanguages:'Primaire talen', moreLanguages:'Meer talen'}
};

const heroLead = document.getElementById('heroLead');
const miniName = document.getElementById('miniName');
const miniTitle = document.getElementById('miniTitle');
const aboutDesc = document.getElementById('aboutDesc');
const profileName = document.getElementById('profileName');
const profileIntro = document.getElementById('profileIntro');
const miniFacts = document.getElementById('miniFacts');
const profileResearchGrid = document.getElementById('profileResearchGrid');
const teamLeaderCard = document.getElementById('teamLeaderCard');
const profileSheet = document.getElementById('profileSheet');
const profileSheetBody = document.getElementById('profileSheetBody');
const profileFullName = document.getElementById('profileFullName');
const profileFullIntro = document.getElementById('profileFullIntro');
const profileFullFacts = document.getElementById('profileFullFacts');
const profileDetailSection = document.getElementById('profileDetailSection');
const profileDirectionsSection = document.getElementById('profileDirectionsSection');
const libraryCarousel = document.getElementById('libraryCarousel');
const libraryTrack = document.getElementById('libraryTrack');
const librarySlides = [...document.querySelectorAll('.library-slide')];
const libraryDots = document.getElementById('libraryDots');
const libraryPrev = document.getElementById('libraryPrev');
const libraryNext = document.getElementById('libraryNext');
const libraryHistoryItems = [...document.querySelectorAll('[data-library-history-index]')];
const updateShowcase = document.getElementById('updateShowcase');
const updateShowcaseKicker = document.getElementById('updateShowcaseKicker');
const updateShowcaseTitle = document.getElementById('updateShowcaseTitle');
const updateShowcaseDate = document.getElementById('updateShowcaseDate');
const updateShowcasePlace = document.getElementById('updateShowcasePlace');
const updateShowcaseDesc = document.getElementById('updateShowcaseDesc');
const updateShowcaseArticle = document.getElementById('updateShowcaseArticle');
const updateShowcaseStream = document.getElementById('updateShowcaseStream');

const healingUpdateData = {
  'xiamen-healthy-landscape-forum-2026-11-21': {
  "kicker": "ACADEMIC EXCHANGE · LANDSCAPE HEALTH",
  "dateZh": "2026年11月20—21日 · 学术交流",
  "dateHant": "2026年11月20—21日 · 學術交流",
  "dateEn": "20–21 NOVEMBER 2026 · ACADEMIC EXCHANGE",
  "placeZh": "福建厦门 · 华侨大学厦门校区",
  "placeHant": "福建廈門 · 華僑大學廈門校區",
  "placeEn": "Huaqiao University, Xiamen Campus, Fujian, China",
  "titleZh": "学术交流｜赴厦门参加园林康养与人居健康前沿论坛",
  "titleHant": "學術交流｜赴廈門參加園林康養與人居健康前沿論壇",
  "titleEn": "Academic Exchange | Landscape Wellness and Healthy Human Settlements Forum in Xiamen",
  "descZh": "2026年11月20日至21日，园林康养与人居健康研讨会暨第一届园林康养与人居健康前沿研究生学术论坛在福建厦门华侨大学厦门校区举行。本次论坛由中国风景园林学会园林康养与园艺疗法专业委员会指导，华侨大学主办，华侨大学建筑学院、华侨大学可持续景观设计研究中心承办。 论坛以“园林康养与人居健康前沿”为主题，聚焦园林康养基础理论、健康绩效测度、园艺疗法、康养景观设计及人居环境健康等前沿议题，汇聚来自全国高校、科研院所的专家学者与青年研究生，共同探讨园林康养与人居健康领域的学术进展、技术创新及未来发展方向。 11月20日至21日，工作室成员赴厦门参加本次学术论坛，积极参与学术交流与成果展示，在跨学科的学术对话中拓展研究视野，交流科研思路。",
  "descHant": "2026年11月20日至21日，工作室成员赴福建厦门华侨大学厦门校区参加园林康养与人居健康研讨会暨第一届园林康养与人居健康前沿研究生学术论坛。论坛由中国风景园林学会园林康养与园艺疗法专业委员会指导、华侨大学主办，华侨大学建筑学院和可持续景观设计研究中心承办，围绕园林康养基础理论、健康绩效测度、园艺疗法、康养景观设计和人居环境健康等方向展开交流。工作室成员参与学术分享与阶段性成果展示。",
  "descEn": "From 20 to 21 November 2026, members of the research studio attended the Landscape Wellness and Healthy Human Settlements Seminar and the First Graduate Research Forum on Landscape Wellness and Healthy Human Settlements at the Xiamen Campus of Huaqiao University. The forum discussed landscape wellness theory, health performance measurement, horticultural therapy, restorative landscape design and healthy human settlements. Studio members joined academic exchange and presented ongoing research.",
  "sectionsZh": [
    {
      "title": "聚焦学科前沿，共探园林康养新方向",
      "body": "本次论坛围绕园林康养与人居健康领域的前沿科学问题，设置专家主旨报告、研究生学术汇报、专题研讨及交流点评等环节。 会议内容涉及景观环境与身心健康的作用机制、健康效益测度、园艺疗法实践、康养空间设计优化以及多学科交叉研究等多个方向，展现了当前园林康养研究从理论探索、技术方法到实践应用的多元发展趋势。 通过聆听专家报告与不同研究团队的学术分享，工作室成员进一步了解了园林康养与人居健康领域的前沿研究动态，也对景观环境、人的感知体验与健康效益之间的关系有了更加深入的认识。"
    },
    {
      "title": "立足研究实践，展示阶段性学术成果",
      "body": "在研究生学术交流环节，工作室成员围绕自身研究方向进行学术汇报，分享阶段性研究成果与探索思考。 本次汇报以《行为模式差异下景观感知深度与恢复效益分异机制与路径——以桂林穿山公园为例》为题，聚焦城市滨水景观中不同游憩行为模式下的恢复效益差异及其感知作用路径。 研究以普通休闲活动与私密性活动为切入点，综合运用眼动、生理及心理测量等多模态研究方法，探讨不同活动模式下景观感知投入、主观环境感知与身心恢复之间的关联机制。 此次汇报围绕行为模式、景观感知深度与恢复效益之间的关系展开交流，展示了工作室在行为差异、景观疗愈与人因多模态评价交叉研究方面的阶段性探索。 汇报过程中，与会专家及同行围绕研究思路、指标选取、作用机制与研究拓展等方面进行了交流，为后续研究的深化与完善提供了新的启发。"
    },
    {
      "title": "以交流促成长，以探索启新程",
      "body": "此次厦门之行，是工作室参与园林康养与人居健康领域学术交流、展示阶段性研究成果的一次重要实践。 未来，工作室将继续围绕景观感知、环境恢复、具身体验与人居健康等研究方向，深化多学科交叉探索，持续完善研究方法与评价体系，推动科研成果与景观实践相结合。 以学术交流拓宽研究视野，以科研探索回应现实需求。工作室也将继续保持开放、求实、创新的科研态度，在景观与健康交叉研究领域不断探索，为健康人居环境建设与园林康养事业发展贡献青年科研力量。"
    }
  ],
  "sectionsHant": [
    {
      "title": "聚焦學科前沿，共探園林康養新方向",
      "body": "本次論壇圍繞園林康養與人居健康領域的前沿科學問題，設置專家主旨報告、研究生學術彙報、專題研討及交流點評等環節。議題涵蓋景觀環境與身心健康的作用機制、健康效益測度、園藝療法實踐、康養空間設計優化，以及多學科交叉研究。透過報告與交流，工作室成員拓展了對景觀感知與健康效益關聯的理解。"
    },
    {
      "title": "立足研究實踐，展示階段性學術成果",
      "body": "工作室成員在研究生學術交流環節彙報《行為模式差異下景觀感知深度與恢復效益分異機制與路徑——以桂林穿山公園為例》，探討普通休閒活動與私密性活動兩類行為模式下的恢復效益差異，並結合眼動、生理和心理測量方法分析景觀感知投入、主觀環境感知與身心恢復之間的關聯。與會專家就研究思路、指標選取與機制等提出交流意見。"
    },
    {
      "title": "以交流促成長，以探索啟新程",
      "body": "此次廈門學術交流展示了工作室在景觀感知、環境恢復、具身體驗與人居健康交叉領域的階段性探索。工作室將持續完善方法與評價體系，推動科研成果與景觀實踐相結合。"
    }
  ],
  "sectionsEn": [
    {
      "title": "Engaging with frontiers in landscape wellness",
      "body": "The forum featured expert keynotes, postgraduate research presentations and themed discussion. Topics included mechanisms linking landscapes and physical or mental health, measurement of health benefits, horticultural therapy, restorative landscape optimisation and interdisciplinary approaches. These exchanges offered new perspectives on landscape perception and health outcomes."
    },
    {
      "title": "Presenting research on behaviour and restorative benefits",
      "body": "At a graduate research session, a studio member presented “Mechanisms and Pathways of Landscape Perception Depth and Restorative Benefits under Different Behavioural Patterns: A Case Study of Chuanshan Park, Guilin.” The work compared ordinary leisure and privacy-related activities using eye-tracking, physiological and psychological measurements to explore relationships between landscape perception, subjective environmental experience and restoration. Experts and peers discussed the research framing, indicators and analytical pathways."
    },
    {
      "title": "Continuing academic exchange and exploration",
      "body": "The Xiamen forum provided an opportunity to present the studio’s research and connect with scholars working on landscape perception, environmental restoration, embodied experience and healthy human settlements. The team will continue developing its research methods and strengthening links between evidence and landscape practice."
    }
  ],
  "images": [
    "assets/updates/xiamen-healthy-landscape-forum-2026-11-21/04-team-portrait.webp",
    "assets/updates/xiamen-healthy-landscape-forum-2026-11-21/01-opening.webp",
    "assets/updates/xiamen-healthy-landscape-forum-2026-11-21/02-forum-hall.webp",
    "assets/updates/xiamen-healthy-landscape-forum-2026-11-21/03-student-presentation.webp"
  ],
  "captionsZh": [
    "工作室成员厦门参会留影",
    "会议开幕式现场：论坛于华侨大学厦门校区举行",
    "园林康养与人居健康前沿学术交流会场",
    "工作室成员进行学术成果汇报"
  ],
  "captionsHant": [
    "工作室成員廈門參會留影",
    "會議開幕式現場：論壇於華僑大學廈門校區舉行",
    "園林康養與人居健康前沿學術交流會場",
    "工作室成員進行學術成果彙報"
  ],
  "captionsEn": [
    "Research studio members at the Xiamen forum",
    "Opening session at Huaqiao University in Xiamen",
    "Conference session on landscape wellness and human health",
    "Graduate academic presentation by a studio member"
  ]
},
  'feifeng-pet-room-followup-2026-12-19': {
  "kicker": "EVIDENCE-BASED DESIGN · FIELD STUDY",
  "dateZh": "2026年12月19日 · 研究进展",
  "dateHant": "2026年12月19日 · 研究進展",
  "dateEn": "19 DECEMBER 2026 · FIELD STUDY UPDATE",
  "placeZh": "桂林市飞凤小学 · 宠物疗愈教室",
  "placeHant": "桂林市飛鳳小學 · 寵物療癒教室",
  "placeEn": "Pet Healing Classroom, Feifeng Primary School, Guilin",
  "titleZh": "从设计走向循证｜飞凤小学宠物疗愈教室持续性体验评估",
  "titleHant": "從設計走向循證｜飛鳳小學寵物療癒教室持續性體驗評估",
  "titleEn": "From Design to Evidence | Follow-up Evaluation of Feifeng Primary School’s Pet Healing Classroom",
  "descZh": "飞凤小学宠物疗愈教室建成启用后，Healing City Lab 团队开展了现场体验与数据采集，并计划在校园内持续开展使用后评估。教室落成并不是研究的终点。我们希望通过心境问卷、空间设计评价与可穿戴生理测量相结合的方式，了解真实使用情境中师生的空间体验及体验前后的状态变化，为教室后续优化和校园恢复性环境设计积累依据。",
  "descHant": "飛鳳小學寵物療癒教室建成啟用後，Healing City Lab 團隊開展了現場體驗與資料採集，並計劃在校園內持續開展使用後評估。教室落成並不是研究的終點。我們希望透過心境問卷、空間設計評價與穿戴式生理測量相結合的方式，了解真實使用情境中師生的空間體驗及體驗前後的狀態變化，為教室後續優化和校園恢復性環境設計累積依據。",
  "descEn": "Following the opening of the pet healing classroom at Feifeng Primary School, Healing City Lab has conducted on-site experiences and data collection and plans to continue post-occupancy evaluation in the school. The completion of the classroom is not the end of the research. By combining mood questionnaires, spatial design evaluations and wearable physiological measurements in a real school setting, the study aims to understand teachers’ and students’ experiences and changes in their state before and after each session, informing classroom refinement and restorative campus design.",
  "sectionsZh": [
    {
      "title": "固定时段，持续记录真实体验",
      "body": "后续体验活动计划在每周一、周二开展，每日开放两个研究时段：上午9:00至12:00，下午15:00至17:00，具体轮次由学校协调确认。首阶段拟邀请40名三至六年级学生与40名在职教师自愿参与，安排20轮体验，每轮2名学生、2名教师，单次时长30分钟。以上为计划人数与轮次，并非已经完成的样本数量。"
    },
    {
      "title": "30分钟的体验与评估",
      "body": "前5分钟填写简式心境问卷，随后15分钟按照个人意愿进行自主空间体验，最后10分钟完成心境后测及简短空间体验评价。现场已开展生理手环佩戴与设备记录，研究结合可穿戴手环采集体验过程中的生理数据，并通过体验前后评价了解参与者的即时感受。量表版本、设备型号及具体测量指标以后续确认的研究方案为准。"
    },
    {
      "title": "分区体验，尊重人宠双方",
      "body": "学生在无直接接触猫咪的观察区活动，可选择观察猫咪、绘画速写、静坐、微景观照护或交流；教师在独立的宠物区开展观察或由现场人员引导的近距离互动。学生与教师的活动分区独立、分别引导，参与者可自主选择是否参与每项活动，猫咪也保有自由躲藏和退避的空间。"
    },
    {
      "title": "从空间体验到循证设计",
      "body": "团队希望将师生的主观体验、前后心境评价、空间设计评分及拟采集的生理数据相互参照，分析空间使用中的需求与问题，而非预先假定疗愈效果。研究开展应以校方协调、参与者自愿、知情同意及数据去标识化处理为前提，未成年人参与还需监护人同意。研究数据用于空间体验与设计评价，不用于个体医学或心理诊断。"
    }
  ],
  "sectionsHant": [
    {
      "title": "固定時段，持續記錄真實體驗",
      "body": "後續體驗活動計劃在每週一、週二開展，每日開放兩個研究時段：上午9:00至12:00，下午15:00至17:00，具體輪次由學校協調確認。首階段擬邀請40名三至六年級學生與40名在職教師自願參與，安排20輪體驗，每輪2名學生、2名教師，單次時長30分鐘。以上為計劃人數與輪次，並非已經完成的樣本數量。"
    },
    {
      "title": "30分鐘的體驗與評估",
      "body": "前5分鐘填寫簡式心境問卷，隨後15分鐘按照個人意願進行自主空間體驗，最後10分鐘完成心境後測及簡短空間體驗評價。現場已開展生理手環佩戴與設備記錄，研究結合穿戴式手環採集體驗過程中的生理資料，並透過體驗前後評價了解參與者的即時感受。量表版本、設備型號及具體測量指標以後續確認的研究方案為準。"
    },
    {
      "title": "分區體驗，尊重人寵雙方",
      "body": "學生在無直接接觸貓咪的觀察區活動，可選擇觀察貓咪、繪畫速寫、靜坐、微景觀照護或交流；教師在獨立的寵物區開展觀察或由現場人員引導的近距離互動。學生與教師的活動分區獨立、分別引導，參與者可自主選擇是否參與每項活動，貓咪也保有自由躲藏和退避的空間。"
    },
    {
      "title": "從空間體驗到循證設計",
      "body": "團隊希望將師生的主觀體驗、前後心境評價、空間設計評分及擬採集的生理資料相互參照，分析空間使用中的需求與問題，而非預先假定療癒效果。研究開展應以校方協調、參與者自願、知情同意及資料去識別化處理為前提，未成年人參與還需監護人同意。研究資料用於空間體驗與設計評價，不用於個體醫學或心理診斷。"
    }
  ],
  "sectionsEn": [
    {
      "title": "Regular sessions to document real experiences",
      "body": "Follow-up activities are planned for Mondays and Tuesdays, with sessions scheduled within 9:00–12:00 and 15:00–17:00 each day. Individual times will be coordinated with the school. The initial plan is to invite 40 students in grades 3–6 and 40 current teachers to volunteer across 20 sessions, each involving two students and two teachers for 30 minutes. These are planned participant and session totals, not the number of participants who have already completed the study."
    },
    {
      "title": "A 30-minute experience and evaluation",
      "body": "Participants complete a brief mood questionnaire during the first five minutes, spend the next 15 minutes in self-directed spatial activities, and complete a post-experience mood questionnaire and short spatial experience assessment during the final ten minutes. The field sessions have included wristband fitting and device recording; wearable wristbands are used to collect physiological data during the experience. Questionnaire versions, device models and measurement variables will follow the confirmed research protocol."
    },
    {
      "title": "Separate activity zones and respect for participants and cats",
      "body": "Students remain in a no-direct-contact observation zone and can observe cats, draw, sit quietly, care for miniature gardens or converse. Teachers use a separate pet area for observation or supervised close interaction. The two groups are guided independently. Participants may decline any activity, and cats are free to retreat and hide."
    },
    {
      "title": "From experience to evidence-based design",
      "body": "The team aims to compare subjective experiences, pre- and post-session mood assessments, spatial design ratings and planned physiological measurements to examine needs and issues in the classroom, without assuming a healing effect in advance. Research should be conducted with school coordination, voluntary participation, informed consent and de-identification of data; minors also require guardian consent. The data are intended for environmental experience and design assessment, not individual medical or psychological diagnosis."
    }
  ],
  "images": [
    "assets/updates/feifeng-pet-room-followup-2026-12-19/235311.webp",
    "assets/updates/feifeng-pet-room-followup-2026-12-19/235613.webp",
    "assets/updates/feifeng-pet-room-followup-2026-12-19/235612.webp",
    "assets/updates/feifeng-pet-room-followup-2026-12-19/field-06-observation.webp",
    "assets/updates/feifeng-pet-room-followup-2026-12-19/field-07-wearables.webp",
    "assets/updates/feifeng-pet-room-followup-2026-12-19/field-08-fitting.webp",
    "assets/updates/feifeng-pet-room-followup-2026-12-19/field-09-monitoring.webp",
    "assets/updates/feifeng-pet-room-followup-2026-12-19/field-10-spatial-experience.webp",
    "assets/updates/feifeng-pet-room-followup-2026-12-19/235506_0_1_3148885.webp",
    "assets/updates/feifeng-pet-room-followup-2026-12-19/235503.webp"
  ],
  "captionsZh": [
    "数据采集当天：学生在教室中自主开展活动，远景可见观察区与宠物区的空间关系",
    "隔着透明界面观察猫咪：学生与引导人员在分区空间内交流",
    "现场手作体验：学生展示自己的作品",
    "研究人员陪同学生在透明展示界面外观察猫咪",
    "参与学生佩戴生理手环，现场记录设备准备情况",
    "研究人员协助学生佩戴和调整生理手环",
    "现场同步进行手环佩戴检查与平板设备记录",
    "研究人员陪同学生在宠物疗愈教室内开展空间体验",
    "宠物区现场：成人参与者在猫咪陪伴下交流",
    "宠物区现场：成人参与者与猫咪近距离互动"
  ],
  "captionsHant": [
    "資料採集當天：學生在教室中自主開展活動，遠景可見觀察區與寵物區的空間關係",
    "隔著透明界面觀察貓咪：學生與引導人員在分區空間內交流",
    "現場手作體驗：學生展示自己的作品",
    "研究人員陪同學生在透明展示介面外觀察貓咪",
    "參與學生佩戴生理手環，現場記錄設備準備情況",
    "研究人員協助學生佩戴和調整生理手環",
    "現場同步進行手環佩戴檢查與平板設備記錄",
    "研究人員陪同學生在寵物療癒教室內開展空間體驗",
    "寵物區現場：成人參與者在貓咪陪伴下交流",
    "寵物區現場：成人參與者與貓咪近距離互動"
  ],
  "captionsEn": [
    "Data collection day: students take part in activities inside the classroom, showing the relationship between the observation and pet zones",
    "Observing a cat through the transparent partition and conversing with an activity facilitator",
    "Hands-on activity: students show their creations",
    "A researcher accompanies a student observing cats through the transparent display partition",
    "Participating students wear physiological wristbands during on-site equipment preparation",
    "A researcher assists students in fitting and adjusting physiological wristbands",
    "Wristband fitting checks and recording on a tablet during the field session",
    "A researcher accompanies students during the spatial experience in the pet healing classroom",
    "Adults converse in the pet area with cats nearby",
    "Close interaction between adult participants and cats in the pet area"
  ]
},

  'feifeng-pet-room-launch-2026-12-09': {
    kicker:'HEALING CLASSROOM · SCHOOL UPDATE',
    dateZh:'2026年12月9日 · 疗愈动态',
    dateHant:'2026年12月9日 · 療癒動態',
    dateEn:'9 DECEMBER 2026 · HEALING UPDATE',
    placeZh:'桂林市飞凤小学 · 萌宠心理疗愈室',
    placeHant:'桂林市飛鳳小學 · 萌寵心理療癒室',
    placeEn:'Pet Healing Room, Feifeng Primary School, Guilin',
    titleZh:'萌宠相伴，润心育善｜桂林首个公立学校萌宠心理疗愈室启用',
    titleHant:'萌寵相伴，潤心育善｜桂林首個公立學校萌寵心理療癒室啟用',
    titleEn:'Pets with Children, Healing with Care | Guilin’s first public-school pet healing room opens',
    descZh:'桂林市飞凤小学萌宠心理疗愈室正式启用。该空间由飞凤小学与桂林理工大学旅游与风景园林学院等共同推进，围绕“萌宠相伴，润心育善”的主题，将猫咪陪伴、空间营造、学生手作与日常心理支持结合起来，成为桂林首个在公立学校落地的萌宠心理疗愈空间。启动现场同步展示疗愈室环境、猫咪辅助治疗师档案、学生作品与团队合影，记录了项目从理念到空间落地的重要时刻。',
    descHant:'桂林市飛鳳小學萌寵心理療癒室正式啟用。該空間由飛鳳小學與桂林理工大學旅遊與風景園林學院等共同推進，圍繞「萌寵相伴，潤心育善」的主題，將貓咪陪伴、空間營造、學生手作與日常心理支持結合起來，成為桂林首個在公立學校落地的萌寵心理療癒空間。啟動現場同步展示療癒室環境、貓咪輔助治療師檔案、學生作品與團隊合影，記錄了項目從理念到空間落地的重要時刻。',
    descEn:'The pet healing room at Feifeng Primary School in Guilin has officially opened. Jointly advanced by the school and the College of Tourism and Landscape Architecture at Guilin University of Technology, the project links cat companionship, spatial design, student making and everyday psychological support. It marks Guilin’s first pet-healing room established in a public school, with the launch displaying the room environment, cat-assistant profiles, student works and team photographs.',
    sectionsZh:[
      {title:'项目启动：让萌宠温柔守护童心',body:'本次新动态围绕飞凤小学萌宠心理疗愈室的正式启用展开。项目以“萌宠相伴，润心育善”为主题，希望借助温和、可亲近的猫咪陪伴与舒缓空间环境，为儿童日常情绪支持、心理关怀与校园疗愈实践提供新的场景。启动仪式现场汇集了学校、合作教师与研究团队，共同见证这一空间落成。'},
      {title:'疗愈室空间亮相：从教室到可停留的陪伴环境',body:'疗愈室内部设置了猫咪活动区、观察交流区与柔和的休憩界面，整体采用温暖木色、通透玻璃与可视化展示墙，兼顾陪伴、观察、互动与管理需求。空间不仅服务于猫咪的日常活动，也为师生提供了一个可以进入、停留、交流与放松的温和室内环境。'},
      {title:'猫咪辅助治疗师与学生作品同步呈现',body:'现场展示了三只“猫咪辅助治疗师”的入职档案，包括基本信息、性格特征与互动特点，让参与者更直观地理解动物辅助陪伴的日常管理方式。与此同时，学生围绕疗愈主题完成的书签与手工作品也一并上墙，使疗愈空间从单一场所转化为具有参与感、记忆感与展示性的校园角落。'},
      {title:'校校协同与后续运行',body:'此次启用不仅是一个空间的开放，更是飞凤小学与桂林理工大学旅游与风景园林学院持续合作的实践节点。后续团队将继续围绕宠物疗愈教室、儿童情绪支持、活动组织与循证研究展开跟进，让这一空间在校园心理支持、疗愈教育与研究实践中持续发挥作用。'}
    ],
    sectionsHant:[
      {title:'項目啟動：讓萌寵溫柔守護童心',body:'本次新動態圍繞飛鳳小學萌寵心理療癒室的正式啟用展開。項目以「萌寵相伴，潤心育善」為主題，希望借助溫和、可親近的貓咪陪伴與舒緩空間環境，為兒童日常情緒支持、心理關懷與校園療癒實踐提供新的場景。啟動儀式現場匯集了學校、合作教師與研究團隊，共同見證這一空間落成。'},
      {title:'療癒室空間亮相：從教室到可停留的陪伴環境',body:'療癒室內部設置了貓咪活動區、觀察交流區與柔和的休憩界面，整體採用溫暖木色、通透玻璃與可視化展示牆，兼顧陪伴、觀察、互動與管理需求。空間不僅服務於貓咪的日常活動，也為師生提供了一個可以進入、停留、交流與放鬆的溫和室內環境。'},
      {title:'貓咪輔助治療師與學生作品同步呈現',body:'現場展示了三隻「貓咪輔助治療師」的入職檔案，包括基本資訊、性格特徵與互動特點，讓參與者更直觀地理解動物輔助陪伴的日常管理方式。與此同時，學生圍繞療癒主題完成的書籤與手工作品也一併上牆，使療癒空間從單一場所轉化為具有參與感、記憶感與展示性的校園角落。'},
      {title:'校校協同與後續運行',body:'此次啟用不僅是一個空間的開放，更是飛鳳小學與桂林理工大學旅遊與風景園林學院持續合作的實踐節點。後續團隊將繼續圍繞寵物療癒教室、兒童情緒支持、活動組織與循證研究展開跟進，讓這一空間在校園心理支持、療癒教育與研究實踐中持續發揮作用。'}
    ],
    sectionsEn:[
      {title:'Project launch: gentle animal companionship for children',body:'This new update records the official opening of the pet healing room at Feifeng Primary School. Framed by the theme “pets with children, healing with care”, the project uses approachable cat companionship and a calming spatial setting to support everyday emotional care, psychological concern and school-based healing practice.'},
      {title:'The healing room unveiled',body:'The room includes areas for cat activity, observation and conversation, together with a soft resting environment. Warm wood tones, transparent glass and display surfaces support companionship, observation, interaction and management, creating a gentle interior where teachers and students can enter, pause, communicate and relax.'},
      {title:'Cat-assistant profiles and student works on display',body:'The launch displayed the “employment profiles” of three cat assistants, including basic information, temperament and interaction characteristics, helping visitors understand daily management in animal-assisted companionship. Student bookmarks and handmade works were also exhibited, turning the room into a participatory and memorable campus corner.'},
      {title:'Collaboration and next steps',body:'The opening marks not only the use of a new room, but also an ongoing collaboration between Feifeng Primary School and the College of Tourism and Landscape Architecture at Guilin University of Technology. Follow-up work will continue around pet-healing classrooms, emotional support for children, activity organisation and evidence-based research.'}
    ],
    images:[
      'assets/updates/feifeng-pet-room-launch-2026-12-09/01.webp',
      'assets/updates/feifeng-pet-room-launch-2026-12-09/02.webp',
      'assets/updates/feifeng-pet-room-launch-2026-12-09/03.webp',
      'assets/updates/feifeng-pet-room-launch-2026-12-09/04.webp',
      'assets/updates/feifeng-pet-room-launch-2026-12-09/05.webp',
      'assets/updates/feifeng-pet-room-launch-2026-12-09/06.webp'
    ],
    captionsZh:['启用活动合影：团队与猫咪在疗愈室内留影','启动仪式现场：萌宠心理疗愈项目正式启动','疗愈室空间：猫咪活动区与交流休憩界面','现场展示：三只“猫咪辅助治疗师”亮相','档案与作品墙：猫咪信息与学生手工作品展示','项目团队合影：校方、合作教师与研究成员留影'],
    captionsHant:['啟用活動合影：團隊與貓咪在療癒室內留影','啟動儀式現場：萌寵心理療癒項目正式啟動','療癒室空間：貓咪活動區與交流休憩界面','現場展示：三隻「貓咪輔助治療師」亮相','檔案與作品牆：貓咪資訊與學生手工作品展示','項目團隊合影：校方、合作教師與研究成員留影'],
    captionsEn:['Opening group photo in the healing room','Launch ceremony of the pet-healing project','Interior environment of the healing room','Three “cat assistant therapists” introduced on site','Cat profiles and student handmade works on display','Project team group photo']
  },
  'art-healing-human-factors-2026-10-22': {
    kicker:'LATEST NOTICE · WORKSHOP / VOLUNTEERS',
    dateZh:'2026年10月22日 · 疗愈动态',
    dateHant:'2026年10月22日 · 療癒動態',
    dateEn:'22 OCTOBER 2026 · HEALING UPDATE',
    placeZh:'桂林理工大学 · 博雅讲堂',
    placeHant:'桂林理工大學 · 博雅講堂',
    placeEn:'Boya Lecture Hall, Guilin University of Technology',
    titleZh:'艺术疗愈与人因工程工作坊｜设备培训与志愿者招募',
    titleHant:'藝術療癒與人因工程工作坊｜設備培訓與志願者招募',
    titleEn:'Art Healing & Human Factors Workshop | Equipment Training and Volunteer Recruitment',
    descZh:'艺术学院于2026年10月22日下午联合旅游与风景园林学院师生，在博雅讲堂开展“艺术疗愈与人因工程工作坊”体验活动。活动联合恒挚科技 EVERLOYAL，由技术支持吴海蓬携带多套多模态手环及可穿戴脑机接口设备到场，面向相关研究方向的师生进行设备培训、现场演示与疗愈测试，并同步招募后续实验志愿者。',
    descHant:'藝術學院於2026年10月22日下午聯合旅遊與風景園林學院師生，在博雅講堂開展「藝術療癒與人因工程工作坊」體驗活動。活動聯合恒摯科技 EVERLOYAL，由技術支持吳海蓬攜帶多套多模態手環及可穿戴腦機介面設備到場，面向相關研究方向的師生進行設備培訓、現場演示與療癒測試，並同步招募後續實驗志願者。',
    descEn:'On the afternoon of 22 October 2026, the School of Arts joined teachers and students from Tourism and Landscape Architecture at Boya Lecture Hall for an “Art Healing and Human Factors Workshop”. Supported by EVERLOYAL and technical specialist Wu Haipeng, the session brought multiple multimodal wristband systems and wearable brain–computer interface devices for live demonstration, equipment training, healing tests and follow-up volunteer recruitment.',
    sectionsZh:[
      {title:'实验志愿者招募',body:'本次疗愈动态同时发布实验志愿者招募信息。欢迎对艺术疗愈、人因工程、具身感知与疗愈测试相关研究方向感兴趣的师生积极报名参与，后续将根据实验安排进一步组织体验与数据采集。'},
      {title:'联合讲座与设备培训',body:'风景园林学院已与艺术学院联合开展讲座和工作坊，由恒挚科技 EVERLOYAL 提供技术支持。现场展示了多套多模态手环、可穿戴脑机接口及配套记录设备，并面向教师与学生进行使用讲解、流程演示与测试培训。'},
      {title:'现场体验内容',body:'工作坊围绕艺术疗愈与人因工程展开，内容包括主题介绍、研究案例分享、设备连接与佩戴示范、脑电与多模态数据的现场测试，以及面向后续研究活动的交流答疑。'}
    ],
    sectionsHant:[
      {title:'實驗志願者招募',body:'本次療癒動態同步發布實驗志願者招募資訊。歡迎對藝術療癒、人因工程、具身感知與療癒測試相關研究方向感興趣的師生積極報名參與，後續將依實驗安排進一步組織體驗與資料採集。'},
      {title:'聯合講座與設備培訓',body:'風景園林學院已與藝術學院聯合開展講座與工作坊，由恒摯科技 EVERLOYAL 提供技術支持。現場展示多套多模態手環、可穿戴腦機介面及配套記錄設備，並面向教師與學生進行使用講解、流程示範與測試培訓。'},
      {title:'現場體驗內容',body:'工作坊圍繞藝術療癒與人因工程展開，內容包括主題介紹、研究案例分享、設備連接與佩戴示範、腦電與多模態資料的現場測試，以及面向後續研究活動的交流答疑。'}
    ],
    sectionsEn:[
      {title:'Volunteer recruitment',body:'This update also serves as a volunteer call for future experiments. Teachers and students interested in art healing, human factors, embodied sensing and healing tests are welcome to sign up for later sessions and data-collection activities.'},
      {title:'Joint lecture and equipment training',body:'The School of Landscape Architecture and the School of Arts jointly organised the session, with technical support from EVERLOYAL. Multiple multimodal wristbands, wearable BCI devices and recording systems were presented and explained through live demonstrations.'},
      {title:'On-site workshop activities',body:'The workshop included an introduction to art healing and human factors, case sharing, device connection and wearing demonstrations, real-time EEG and multimodal testing, and discussion for follow-up research participation.'}
    ],
    images:['assets/updates/art-healing-2026-10-22/01.webp','assets/updates/art-healing-2026-10-22/02.webp','assets/updates/art-healing-2026-10-22/03.webp','assets/updates/art-healing-2026-10-22/04.webp','assets/updates/art-healing-2026-10-22/05.webp'],
    captionsZh:['活动海报：艺术疗愈与人因工程工作坊','活动前准备：技术支持与设备到场','案例分享：自然视听体验与压力后恢复研究','现场演示：脑电与多模态数据测试流程','多模态手环与可穿戴脑机接口设备'],
    captionsHant:['活動海報：藝術療癒與人因工程工作坊','活動前準備：技術支持與設備到場','案例分享：自然視聽體驗與壓力後恢復研究','現場演示：腦電與多模態資料測試流程','多模態手環與可穿戴腦機介面設備'],
    captionsEn:['Workshop poster: Art Healing & Human Factors','Pre-session setup: technical support and equipment arrival','Case sharing: nature audiovisual experience and post-stress recovery','Live demonstration: EEG and multimodal testing process','Multimodal wristbands and wearable brain–computer interface devices']
  },
  'teachers-day-micro-landscape-2026': {
  "kicker": "TEACHERS’ DAY · NATURE CONNECTEDNESS WORKSHOP",
  "dateZh": "2026年9月10日 · 校园疗愈实践",
  "dateHant": "2026年9月10日 · 校園療癒實踐",
  "dateEn": "10 SEPTEMBER 2026 · SCHOOL HEALING PRACTICE",
  "placeZh": "桂林市飞凤小学",
  "placeHant": "桂林市飛鳳小學",
  "placeEn": "Feifeng Primary School · Guilin",
  "titleZh": "巧手润心灵，微光悦己身｜飞凤小学植物微景观疗愈沙龙",
  "titleHant": "巧手潤心靈，微光悅己身｜飛鳳小學植物微景觀療癒沙龍",
  "titleEn": "Nurturing the Mind through Handcraft · Feifeng Primary School Micro-landscape Healing Workshop",
  "descZh": "2026年9月10日，桂林理工大学刘韩昕工作室走进桂林市飞凤小学，面向学校教师开展植物微景观疗愈沙龙。活动将自然联结主题讲座与植物微景观手工制作相结合，让教师在日常教学工作之余，重新感受自然、关注自我，体验亲手创造绿色空间的乐趣。",
  "descHant": "2026年9月10日，桂林理工大學劉韓昕工作室走進桂林市飛鳳小學，面向學校教師開展植物微景觀療癒沙龍。活動將自然聯結主題講座與植物微景觀手工製作相結合，讓教師在日常教學工作之餘，重新感受自然、關注自我，體驗親手創造綠色空間的樂趣。",
  "descEn": "On 10 September 2026, the Hanxin Liu Studio at Guilin University of Technology visited Feifeng Primary School in Guilin to hold a plant micro-landscape healing workshop for teachers. Combining a talk on nature connectedness with hands-on creation, the event invited teachers to reconnect with nature, attend to their own well-being and experience the joy of creating a small green space.",
  "sectionsZh": [
    {
      "title": "从自然联结到亲生物疗愈",
      "body": "何霁芸以《基于自然联结的植物微景观疗愈沙龙活动》为主题，围绕自然接触、情感体验、美感、意义与生命关怀，介绍人与自然建立联系的多种路径，探讨如何将亲自然疗愈理念融入校园及日常生活。"
    },
    {
      "title": "用双手创造属于自己的自然世界",
      "body": "在手工实践环节，教师们通过选择植物、铺设基质、栽植绿植、布置苔藓和景观小品，将自然材料组合成一座座独具特色的微型花园，在观察、触摸与创作中体验人与自然的互动。活动课件以感知自然、选择自然、创造自然、表达自然、关怀自然、分享自然为体验线索，将自然联结的理念转化为可以亲身参与的制作过程。"
    },
    {
      "title": "让自然联结延续至日常生活",
      "body": "活动不仅关注作品的完成，也强调后续对植物的观察与照料。通过将微景观带回工作和生活空间，让自然体验从一次集体活动延伸至日常，探索面向教师群体的低门槛、可持续的亲自然疗愈实践。"
    }
  ],
  "sectionsHant": [
    {
      "title": "從自然聯結到親生物療癒",
      "body": "何霽芸以《基於自然聯結的植物微景觀療癒沙龍活動》為主題，圍繞自然接觸、情感體驗、美感、意義與生命關懷，介紹人與自然建立聯繫的多種路徑，探討如何將親自然療癒理念融入校園及日常生活。"
    },
    {
      "title": "用雙手創造屬於自己的自然世界",
      "body": "在手工實踐環節，教師們透過選擇植物、鋪設基質、栽植綠植、布置苔蘚和景觀小品，將自然材料組合成一座座獨具特色的微型花園，在觀察、觸摸與創作中體驗人與自然的互動。活動課件以感知自然、選擇自然、創造自然、表達自然、關懷自然、分享自然為體驗線索，將自然聯結的理念轉化為可以親身參與的製作過程。"
    },
    {
      "title": "讓自然聯結延續至日常生活",
      "body": "活動不僅關注作品的完成，也強調後續對植物的觀察與照料。透過將微景觀帶回工作和生活空間，讓自然體驗從一次集體活動延伸至日常，探索面向教師群體的低門檻、可持續的親自然療癒實踐。"
    }
  ],
  "sectionsEn": [
    {
      "title": "From nature connectedness to biophilic healing",
      "body": "In the talk “Plant Micro-landscape Healing Workshop Based on Nature Connectedness,” Jiyun He introduced five pathways for connecting with nature: contact, emotion, beauty, meaning and compassion. The session explored how nature-based healing principles might be integrated into school settings and everyday life."
    },
    {
      "title": "Creating a small natural world by hand",
      "body": "Teachers selected plants, prepared planting substrates, planted greenery and arranged moss and miniature ornaments to create individual gardens. Observation, touch and creative making offered a direct way to engage with nature. The workshop materials followed six experiential steps: sensing, choosing, creating, expressing, caring for and sharing nature, turning the concept of nature connectedness into hands-on participation."
    },
    {
      "title": "Extending nature connectedness into everyday life",
      "body": "Beyond completing the pieces, the workshop emphasized continued observation and plant care. Bringing the miniature gardens into work and living spaces extends the experience beyond the group activity, exploring accessible and sustainable nature-based practices for teachers."
    }
  ],
  "images": [
    "assets/updates/teachers-day-micro-landscape-2026/235610.webp",
    "assets/updates/teachers-day-micro-landscape-2026/235609.webp",
    "assets/updates/teachers-day-micro-landscape-2026/235608.webp",
    "assets/updates/teachers-day-micro-landscape-2026/235607.webp",
    "assets/updates/teachers-day-micro-landscape-2026/235606.webp",
    "assets/updates/teachers-day-micro-landscape-2026/235605.webp"
  ],
  "captionsZh": [
    "自然联结主题讲座：飞凤小学教师节工会活动现场",
    "教师将植物与基质放入玻璃容器，制作微型花园",
    "微景观手工实践：现场交流与制作指导",
    "教师布置种植材料，共同完成微景观",
    "活动交流：展示亲手制作的绿色作品",
    "参与活动的教师与团队合影，展示植物微景观作品"
  ],
  "captionsHant": [
    "自然聯結主題講座：飛鳳小學教師節工會活動現場",
    "教師將植物與基質放入玻璃容器，製作微型花園",
    "微景觀手工實踐：現場交流與製作指導",
    "教師布置種植材料，共同完成微景觀",
    "活動交流：展示親手製作的綠色作品",
    "參與活動的教師與團隊合影，展示植物微景觀作品"
  ],
  "captionsEn": [
    "Talk on nature connectedness during the Teachers’ Day union event",
    "Teachers create small gardens with plants and substrate in glass containers",
    "Hands-on micro-landscape making, conversation and guidance",
    "Teachers arrange planting materials and create their gardens",
    "Sharing and displaying a handmade green creation",
    "Teachers and the team pose with their plant micro-landscape creations"
  ]
},
  'flower-letter-2026': {
    kicker:'HEALING FLORAL WORKSHOP',
    dateZh:'2026年4月26日',
    dateHant:'2026年4月26日',
    dateEn:'26 APRIL 2026',
    placeZh:'桂林理工大学 · 旅游与风景园林学院',
    placeHant:'桂林理工大學 · 旅遊與風景園林學院',
    placeEn:'College of Tourism & Landscape Architecture · Guilin University of Technology',
    titleZh:'花笺寄情，春日抚心',
    titleHant:'花箋寄情，春日撫心',
    titleEn:'Floral Notes · A Spring Healing Workshop',
    descZh:'桂林理工大学旅游与风景园林学院开展“花笺寄情，春日抚心”疗愈植物手作活动。参与者以花材、叶片与纸笺为媒介，通过选择、组合、粘贴与构图，将自然材料转化为可触摸、可保存的春日记忆。',
    descHant:'桂林理工大學旅遊與風景園林學院開展「花箋寄情，春日撫心」療癒植物手作活動。參與者以花材、葉片與紙箋為媒介，透過選擇、組合、黏貼與構圖，將自然材料轉化為可觸摸、可保存的春日記憶。',
    descEn:'The College of Tourism & Landscape Architecture at Guilin University of Technology hosted a spring plant-craft workshop using flowers, leaves and paper as tactile materials for calm, focused making.',
    sectionsZh:[
      {title:'以植物为媒介的低门槛疗愈体验',body:'活动围绕真实花材与叶片展开。参与者在桌面上完成挑选、整理、配色和组合，在反复观察与手工操作中把注意力放回材料本身，让植物的形态、色彩与触感成为连接自然和日常情绪的媒介。'},
      {title:'从花材选择到个人作品',body:'不同参与者形成了各自的花笺与信封构图：有的强调综合色彩与层次，有的保留枝叶的自然走势。作品不是统一模板的复制，而是将个人偏好、春日植物与手作过程共同留存在一张可以带走的纸笺中。'}
    ],
    sectionsHant:[
      {title:'以植物為媒介的低門檻療癒體驗',body:'活動圍繞真實花材與葉片展開。參與者在桌面上完成挑選、整理、配色和組合，在反覆觀察與手工操作中把注意力放回材料本身，讓植物的形態、色彩與觸感成為連接自然和日常情緒的媒介。'},
      {title:'從花材選擇到個人作品',body:'不同參與者形成了各自的花箋與信封構圖：有的強調综合色彩與層次，有的保留枝葉的自然走勢。作品不是統一模板的複製，而是將個人偏好、春日植物與手作過程共同留存在一張可以帶走的紙箋中。'}
    ],
    sectionsEn:[
      {title:'A low-threshold healing experience through plants',body:'Participants selected, arranged and composed real flowers and leaves. Repeated observation and careful handwork shifted attention toward colour, texture and form, turning natural materials into a direct everyday connection with nature.'},
      {title:'From material selection to personal composition',body:'Each participant produced a different floral note or envelope composition. Rather than copying a fixed template, the works preserved individual preferences, seasonal plant material and the process of making in a small object that could be taken away.'}
    ],
    images:[
      'assets/updates/flower-letter-2026/01.webp',
      'assets/updates/flower-letter-2026/02.webp',
      'assets/updates/flower-letter-2026/03.webp',
      'assets/updates/flower-letter-2026/04.webp',
      'assets/updates/flower-letter-2026/05.webp'
    ],
    captionsZh:['活动现场：围绕花材与纸笺进行植物手作','不同参与者完成的花笺与植物构图','专注于花材选择、粘贴与细部组合','从参考图像到个人花笺作品的制作过程','手部操作与花材细节'],
    captionsHant:['活動現場：圍繞花材與紙箋進行植物手作','不同參與者完成的花箋與植物構圖','專注於花材選擇、黏貼與細部組合','從參考圖像到個人花箋作品的製作過程','手部操作與花材細節'],
    captionsEn:['Workshop setting with flowers and paper craft','Floral compositions created by participants','Focused selection and arrangement of plant material','From visual reference to a personal floral note','Hands-on detail with flowers and foliage']
  },
  'ronghu-diecai-2026': {
    kicker:'SHANSHUI HEALING · EMBODIED EXPERIENCE',
    dateZh:'2026年5—6月 · 疗愈动态',
    dateHant:'2026年5—6月 · 療癒動態',
    dateEn:'MAY–JUNE 2026 · HEALING UPDATE',
    placeZh:'中国 · 桂林 · 榕湖与叠彩山水场景',
    placeHant:'中國 · 桂林 · 榕湖與疊彩山水場景',
    placeEn:'Ronghu and Diecai, Guilin, China',
    titleZh:'山水情境疗愈工坊｜榕湖·叠彩具身体验',
    titleHant:'山水情境療癒工坊｜榕湖·疊彩具身體驗',
    titleEn:'Shanshui Healing Workshop | Ronghu–Diecai Embodied Experience',
    descZh:'本次动态合并“山水情境疗愈工坊具身体验计划”与“榕湖｜叠彩疗愈工坊体验”的现场内容，以桂林榕湖、叠彩等山水场景为体验环境，记录参与者在步行、停留与静坐过程中对水岸、林荫、草地及半围合空间的感知。活动结合便携式脑电与相关感知设备，通过现场观察、主观体验与记录，为后续恢复性环境评价提供实践素材。',
    descHant:'本次動態合併「山水情境療癒工坊具身體驗計劃」與「榕湖｜疊彩療癒工坊體驗」的現場內容，以桂林榕湖、疊彩等山水場景為體驗環境，記錄參與者在步行、停留與靜坐過程中對水岸、林蔭、草地及半圍合空間的感知。活動結合便攜式腦電與相關感知設備，透過現場觀察、主觀體驗與記錄，為後續恢復性環境評價提供實踐素材。',
    descEn:'This combined entry brings together the Shanshui Healing Workshop programme and the Ronghu–Diecai field experience. Participants walked, paused and sat in waterfront, shaded, lawn and semi-enclosed settings in Guilin. The team documented perception and environmental experience alongside portable EEG and other sensing equipment, providing field material for subsequent restorative-environment research.',
    sectionsZh:[
      {title:'山水环境中的具身体验',body:'以桂林榕湖与叠彩等真实山水空间为场地，参与者并非只观看景观，而是通过移动、驻足与静坐进入不同的空间情境，感受水体、树荫、光照、视野开敞度及周边活动的变化。'},
      {title:'山水情境疗愈工坊体验计划',body:'工坊将自然接触与现场观察相结合，组织参与者在不同景观节点开展体验，重点关注步行路线、停留位置与环境特征之间的关系。相关照片保留计划中真实的户外参与、设备佩戴与现场记录过程。'},
      {title:'榕湖—叠彩现场体验与设备记录',body:'团队在水岸与林荫场景中开展步行、驻足和静坐观察，部分参与者佩戴便携式脑电设备并使用移动终端记录。现场展示的是体验和数据采集过程，不直接等同于已经证实的疗愈效果。'},
      {title:'从空间体验走向循证研究',body:'两部分内容统一呈现后，可以连续观察从场景选择、体验组织到设备记录的实践流程，为后续探讨景观感知、日常使用行为与恢复性体验之间的关系提供研究线索。'}
    ],
    sectionsHant:[
      {title:'山水環境中的具身體驗',body:'以桂林榕湖與疊彩等真實山水空間為場地，參與者透過移動、駐足與靜坐進入不同的空間情境，感受水體、樹蔭、光照、視野開敞度及周邊活動的變化。'},
      {title:'山水情境療癒工坊體驗計劃',body:'工坊將自然接觸與現場觀察相結合，組織參與者在不同景觀節點開展體驗，重點關注步行路線、停留位置與環境特徵之間的關係。相關照片保留真實的戶外參與、設備佩戴與現場記錄過程。'},
      {title:'榕湖—疊彩現場體驗與設備記錄',body:'團隊在水岸與林蔭場景中開展步行、駐足和靜坐觀察，部分參與者佩戴便攜式腦電設備並使用移動終端記錄。現場展示的是體驗和資料採集過程，不直接等同於已經證實的療癒效果。'},
      {title:'從空間體驗走向循證研究',body:'兩部分內容統一呈現後，可連續觀察場景選擇、體驗組織與設備記錄的流程，為後續探討景觀感知、日常使用行為與恢復性體驗之間的關係提供研究線索。'}
    ],
    sectionsEn:[
      {title:'Embodied experience in shanshui settings',body:'Participants moved through the real Ronghu and Diecai landscapes, pausing and sitting to observe differences in water, canopy shade, sunlight, visual openness and nearby activity.'},
      {title:'The embodied-experience workshop programme',body:'The programme linked nature contact with field observation at different landscape nodes. Original field photographs document outdoor participation, device wearing and recording activities.'},
      {title:'Ronghu–Diecai field sessions and sensing',body:'Walking, standing and sitting sessions were documented in shaded and waterfront settings. Some participants wore portable EEG devices while the team recorded observations with mobile terminals. These are records of experience and data collection, not proof of therapeutic efficacy.'},
      {title:'From field experience to evidence-based research',body:'The merged story presents a continuous pathway from selecting scenes and organising experiences to device-assisted documentation, supporting further investigation into landscape perception, everyday behaviour and restorative experience.'}
    ],
    images:[
      'assets/healing-plan/01.jpg',
      'assets/healing-plan/02.jpg',
      'assets/healing-plan/03.jpg',
      'assets/healing-plan/04.jpg',
      'assets/healing-plan/05.jpg',
      'assets/updates/ronghu-diecai-2026/01.webp',
      'assets/updates/ronghu-diecai-2026/02.webp',
      'assets/updates/ronghu-diecai-2026/03.webp',
      'assets/updates/ronghu-diecai-2026/04.webp',
      'assets/updates/ronghu-diecai-2026/05.webp'
    ],
    captionsZh:['户外具身体验：参与者在树荫草地佩戴设备静坐','水岸空间中的静坐与观察','树下停留：水岸与林荫环境感知','不同光照和空间开敞度条件下的观察','研究人员在户外进行现场记录','榕湖现场：步行状态下的便携式记录','树荫下的静坐体验与设备记录','滨水空间中的静坐观察','水岸与林荫交界处的驻足体验','开敞草地环境中的便携式脑电体验'],
    captionsHant:['戶外具身體驗：參與者在樹蔭草地佩戴設備靜坐','水岸空間中的靜坐與觀察','樹下停留：水岸與林蔭環境感知','不同光照和空間開敞度條件下的觀察','研究人員在戶外進行現場記錄','榕湖現場：步行狀態下的便攜式記錄','樹蔭下的靜坐體驗與設備記錄','濱水空間中的靜坐觀察','水岸與林蔭交界處的駐足體驗','開敞草地環境中的便攜式腦電體驗'],
    captionsEn:['Participant seated beneath trees wearing sensing equipment','Seated observation at a waterfront setting','Pausing under trees beside water','Observation across light and spatial openness conditions','Researchers recording outdoors','Portable field recording during a walking session','Seated experience and recording beneath tree shade','Seated observation beside the waterfront','A pause at the threshold between water and shade','Portable EEG experience in an open lawn setting']
  }
};
const builtProjectsGrid = document.getElementById('builtProjectsGrid');
const competitionProjectsGrid = document.getElementById('competitionProjectsGrid');
const teamGrid = document.getElementById('teamGrid');
const teamMemberSheet = document.getElementById('teamMemberSheet');
const teamMemberDetailPhoto = document.getElementById('teamMemberDetailPhoto');
const teamMemberDetailCount = document.getElementById('teamMemberDetailCount');
const teamMemberDetailRole = document.getElementById('teamMemberDetailRole');
const teamMemberDetailName = document.getElementById('teamMemberDetailName');
const teamMemberDetailIntro = document.getElementById('teamMemberDetailIntro');
const teamMemberDetailSchool = document.getElementById('teamMemberDetailSchool');
const teamMemberDetailStatus = document.getElementById('teamMemberDetailStatus');
const teamMemberDetailGroup = document.getElementById('teamMemberDetailGroup');
const teamMemberSheetTitle = document.getElementById('teamMemberSheetTitle');
const teamMemberSchoolLabel = document.getElementById('teamMemberSchoolLabel');
const teamMemberStatusLabel = document.getElementById('teamMemberStatusLabel');
const teamMemberGroupLabel = document.getElementById('teamMemberGroupLabel');
const projectShowcase = document.getElementById('projectShowcase');
const projectGallery = document.getElementById('projectGallery');
const projectGalleryTrack = document.getElementById('projectGalleryTrack');
const projectGalleryCounter = document.getElementById('projectGalleryCounter');
const projectGalleryPrev = document.getElementById('projectGalleryPrev');
const projectGalleryNext = document.getElementById('projectGalleryNext');
const projectEditorialMeta = document.getElementById('projectEditorialMeta');
const projectTechnical = document.getElementById('projectTechnical');
const newsPortalContent = document.getElementById('newsPortalContent');
const newsPortalTabs = [...document.querySelectorAll('.news-portal-tab')];
const directionsGrid = profileResearchGrid;
const builtProjects = [
  {
    index:'01',
    slug:'ronghu-landscape',
    kicker:'RONGHU LANDSCAPE ENHANCEMENT',
    titleZh:'榕湖景观提升设计项目',
    titleHant:'榕湖景觀提升設計項目',
    titleEn:'Ronghu Landscape Enhancement Project',
    descZh:'围绕榕湖周边公共景观节点开展提升设计，呈现建成现场、植物景观、空间界面与施工过程。',
    descHant:'圍繞榕湖周邊公共景觀節點開展提升設計，呈現建成現場、植物景觀、空間界面與施工過程。',
    descEn:'A landscape upgrade for public-space nodes around Ronghu, documented through completed views, planting, spatial interfaces and construction.',
    tagZh:'景观提升',
    tagHant:'景觀提升',
    tagEn:'LANDSCAPE ENHANCEMENT',
    images:[
      'assets/projects/ronghu/01.webp',
      'assets/projects/ronghu/02.webp',
      'assets/projects/ronghu/03.webp',
      'assets/projects/ronghu/04-clean-r27.webp',
      'assets/projects/ronghu/05.webp'
    ]
  },
  {
    index:'02',
    slug:'feifeng-pet-healing-classroom',
    kicker:'FEIFENG PRIMARY SCHOOL',
    titleZh:'飞凤小学宠物疗愈教室设计',
    titleHant:'飛鳳小學寵物療癒教室設計',
    titleEn:'Feifeng Primary School Pet-Assisted Healing Classroom',
    descZh:'面向儿童日常心理支持，以自然联结与人宠互动为线索，整合阅读、交流、观察和宠物友好空间。',
    descHant:'面向兒童日常心理支持，以自然聯結與人寵互動為線索，整合閱讀、交流、觀察和寵物友好空間。',
    descEn:'A daily mental-health support space for children, integrating reading, communication, observation and pet-friendly settings through nature connection and human–animal interaction.',
    tagZh:'校园疗愈',
    tagHant:'校園療癒',
    tagEn:'CAMPUS HEALING',
    images:[
      'assets/projects/feifeng/01.webp',
      'assets/projects/feifeng/02.webp',
      'assets/projects/feifeng/03.webp',
      'assets/projects/feifeng/04.webp',
      'assets/projects/feifeng/05.webp'
    ]
  },
{
  "index": "03",
  "slug": "feifeng-pet-healing-classroom-progress",
  "kicker": "FEIFENG PRIMARY SCHOOL / BUILT PROJECT",
  "titleZh": "飞凤小学宠物疗愈教室｜建成与使用进展",
  "titleHant": "飛鳳小學寵物療癒教室｜建成與使用進展",
  "titleEn": "Feifeng Pet Healing Classroom | Completion and Use",
  "descZh": "以桂林市飞凤小学64㎡既有教室为改造对象，将亲生物设计与自然联结转化为儿童友好的校园环境。教室已建成启用，后续持续开展真实空间体验与使用后评估。",
  "descHant": "以桂林市飛鳳小學64㎡既有教室為改造對象，將親生物設計與自然聯結轉化為兒童友好的校園環境。教室已建成啟用，後續持續開展真實空間體驗與使用後評估。",
  "descEn": "A 64 m² classroom renovation at Feifeng Primary School in Guilin translates biophilic design and nature connectedness into a child-friendly school environment. The classroom is complete and in use, with follow-up spatial experience and post-occupancy evaluation underway.",
  "tagZh": "建成实践",
  "tagHant": "建成實踐",
  "tagEn": "BUILT PROJECT",
  "coverImage": "assets/projects/feifeng-progress/235400.webp",
  "images": [
    "assets/projects/feifeng-progress/235398.webp",
    "assets/projects/feifeng-progress/235394.webp",
    "assets/projects/feifeng-progress/235395.webp",
    "assets/projects/feifeng-progress/235396.webp",
    "assets/projects/feifeng-progress/235397.webp",
    "assets/projects/feifeng-progress/235400.webp"
  ],
  "captionsZh": [
    "教室整体空间效果展示：自然色彩、木质家具与透明人宠界面",
    "空间设计效果图：阅读休憩区与猫咪活动区",
    "建成细部：宠物生活与休息设施",
    "建成细部：猫咪攀爬设施与曲线台阶",
    "建成细部：猫咪休息与照护设施",
    "教室建成现场全景：学生观察区与猫咪活动区"
  ],
  "captionsHant": [
    "教室整體空間效果展示：自然色彩、木質家具與透明人寵界面",
    "空間設計效果圖：閱讀休憩區與貓咪活動區",
    "建成細部：寵物生活與休息設施",
    "建成細部：貓咪攀爬設施與曲線台階",
    "建成細部：貓咪休息與照護設施",
    "教室建成現場全景：學生觀察區與貓咪活動區"
  ],
  "captionsEn": [
    "Overall spatial visualization: natural colors, wooden furniture and transparent human–animal boundary",
    "Design rendering: reading and resting area alongside the cat activity zone",
    "Built detail: pet living and resting facilities",
    "Built detail: cat climbing structures and curved steps",
    "Built detail: cat resting and care facilities",
    "Completed classroom: student observation and cat activity zones"
  ]
},
  {
    index:'04',
    slug:'suoluo-secret-xiangshan',
    kicker:'SUOLUO SECRET REALM / XIANGSHAN RESORT',
    titleZh:'桫椤秘境——佛山大香山度假区景观提升',
    titleHant:'桫欏秘境——佛山大香山度假區景觀提升',
    titleEn:'Suoluo Secret Realm - Foshan Xiangshan Resort Landscape Enhancement',
    descZh:'以“轻介入、深体验、显生态”为设计准则，依托原生桫椤林、溪流与瀑布，串联溯溪营地门户、临水通道、瀑布体验与林下秘境节点，形成兼顾生态保护、自然教育与亲子探险的沉浸式游线。',
    descHant:'以「輕介入、深體驗、顯生態」為設計準則，依託原生桫欏林、溪流與瀑布，串聯溯溪營地門戶、臨水通道、瀑布體驗與林下秘境節點，形成兼顧生態保護、自然教育與親子探險的沉浸式遊線。',
    descEn:'Guided by minimal intervention, deep experience and visible ecology, the scheme links a creek-tracing gateway, waterside passages, waterfall experiences and forest nodes within native tree-fern habitat.',
    tagZh:'生态文旅',
    tagHant:'生態文旅',
    tagEn:'ECO-TOURISM',
    coverImage:'assets/projects/suoluo-secret/cover.webp',
    captionsZh:['桫椤秘境场景封面','概念总览','设计挑战与策略','生态保护限制','总体布局与三类游线','桫椤秘境空间结构','溯溪营地门户','临水通道提升','瀑布与水中咖啡','参与水域与坡地营地','桫椤林秘境节点'],
    captionsHant:['桫欏秘境場景封面','概念總覽','設計挑戰與策略','生態保護限制','總體佈局與三類遊線','桫欏秘境空間結構','溯溪營地門戶','臨水通道提升','瀑布與水中咖啡','參與水域與坡地營地','桫欏林秘境節點'],
    captionsEn:['Suoluo Secret Realm Cover','Concept Overview','Design Challenges and Strategy','Ecological Protection Constraints','Master Plan and Three Routes','Spatial Structure','Creek-Trekking Gateway','Waterside Passage Upgrade','Waterfall and Creek Cafe','Interactive Waters and Hillside Camp','Tree-Fern Forest Node'],
    images:[
      'assets/projects/suoluo-secret/cover.webp',
      'assets/projects/suoluo-secret/01.webp',
      'assets/projects/suoluo-secret/02.webp',
      'assets/projects/suoluo-secret/03.webp',
      'assets/projects/suoluo-secret/04.webp',
      'assets/projects/suoluo-secret/05.webp',
      'assets/projects/suoluo-secret/06.webp',
      'assets/projects/suoluo-secret/07.webp',
      'assets/projects/suoluo-secret/08.webp',
      'assets/projects/suoluo-secret/09.webp',
      'assets/projects/suoluo-secret/10.webp'
    ]
  }
];
const competitionProjects = [
  {
    index:'01',
    slug:'pixel-oasis',
    kicker:'PIXEL OASIS / COMPETITION PROJECT',
    titleZh:'竞赛项目：像素绿洲',
    titleHant:'競賽項目：像素綠洲',
    titleEn:'Competition Project: Pixel Oasis',
    descZh:'基于植物疗愈的多巴胺风格景观设计，以明快色彩、模块化场景与自然体验营造充满活力的疗愈绿洲。',
    descHant:'基於植物療癒的多巴胺風格景觀設計，以明快色彩、模組化場景與自然體驗營造充滿活力的療癒綠洲。',
    descEn:'A dopamine-style landscape concept grounded in plant-based healing, combining vivid color, modular scenes and nature experience.',
    tagZh:'竞赛项目',
    tagHant:'競賽項目',
    tagEn:'COMPETITION',
    coverImage:'assets/projects/pixel-oasis/cover-hd.webp',
    captionsZh:['像素绿洲高清竞赛展板'],
    captionsHant:['像素綠洲高清競賽展板'],
    captionsEn:['Pixel Oasis Competition Board'],
    images:['assets/projects/pixel-oasis/cover-hd.webp']
  },
  {
    index:'02',
    slug:'biophilic-micro-landscape',
    kicker:'BIOPHILIC DESIGN / WORKSHOP P25–P31',
    titleZh:'亲生物设计：微景观营造（P25–P31）',
    titleHant:'親生物設計：微景觀營造（P25–P31）',
    titleEn:'Biophilic Design: Micro-Landscape Creation (P25–P31)',
    descZh:'选取《Biophilic Design》英文课件第25—31页，聚焦日常空间诊断、容器类型与植物组合、微景观结构与湿度管理、具身参与、八步制作流程及小组工作坊组织。',
    descHant:'選取《Biophilic Design》英文課件第25—31頁，聚焦日常空間診斷、容器類型與植物組合、微景觀結構與濕度管理、具身參與、八步製作流程及小組工作坊組織。',
    descEn:'A selected seven-page segment from the Biophilic Design deck (pages 25–31), focusing on everyday-space diagnosis, container-based planting, terrarium structure and moisture management, embodied participation, the eight-step making process and group workshop organisation.',
    tagZh:'教学工作坊',
    tagHant:'教學工作坊',
    tagEn:'TEACHING WORKSHOP',
    coverImage:'assets/projects/biophilic-micro-landscape/cover-field-r31.webp',
    pdfPath:'pdfs/biophilic-design-micro-landscape-P25-P31.pdf',
    captionsZh:[
      '日常空间诊断练习','容器类型决定植物组合','微景观构成与湿度管理','微景观制作中的具身参与','八步制作法（上）','八步制作法（下）','小组工作坊组织'
    ],
    captionsHant:[
      '日常空間診斷練習','容器類型決定植物組合','微景觀構成與濕度管理','微景觀製作中的具身參與','八步製作法（上）','八步製作法（下）','小組工作坊組織'
    ],
    captionsEn:[
      'Everyday-space diagnosis exercise','Container type determines plant combination','Terrarium composition and moisture management','Embodied participation in terrarium making','Eight steps for making a terrarium (Part I)','Eight steps for making a terrarium (Part II)','Group workshop organisation'
    ],
    images:[
      'assets/projects/biophilic-micro-landscape/page-01.webp','assets/projects/biophilic-micro-landscape/page-02.webp','assets/projects/biophilic-micro-landscape/page-03.webp','assets/projects/biophilic-micro-landscape/page-04.webp','assets/projects/biophilic-micro-landscape/page-05.webp','assets/projects/biophilic-micro-landscape/page-06.webp','assets/projects/biophilic-micro-landscape/page-07.webp'
    ]
  },
{
  "index": "03",
  "slug": "qingchen-house-pet-healing-classroom",
  "kicker": "QINGCHEN HOUSE / COMPETITION PROJECT",
  "titleZh": "晴晨屋·宠物疗愈教室",
  "titleHant": "晴晨屋·寵物療癒教室",
  "titleEn": "Qingchen House · Pet Healing Classroom",
  "descZh": "校园亲生物设计与儿童疗愈实践，以桂林市飞凤小学为例，呈现既有教室改造、亲生物设计转译、人宠共融情境与项目研究展板。",
  "descHant": "校園親生物設計與兒童療癒實踐，以桂林市飛鳳小學為例，呈現既有教室改造、親生物設計轉譯、人寵共融情境與項目研究展板。",
  "descEn": "Biophilic school design and child-focused restorative practice at Feifeng Primary School, Guilin, presenting classroom renovation, design translation, human–animal scenarios and the research-oriented project board.",
  "tagZh": "竞赛项目",
  "tagHant": "競賽項目",
  "tagEn": "COMPETITION",
  "coverImage": "assets/projects/qingchen-house/235251.webp",
  "boardPath": "assets/projects/qingchen-house/235251.webp",
  "images": [
    "assets/projects/qingchen-house/235251.webp"
  ],
  "captionsZh": [
    "晴晨屋·宠物疗愈教室｜竞赛展板原图"
  ],
  "captionsHant": [
    "晴晨屋·寵物療癒教室｜競賽展板原圖"
  ],
  "captionsEn": [
    "Qingchen House · Pet Healing Classroom | Original competition board"
  ]
}
];
competitionProjects.push(...[
  {
    "index": "04",
    "slug": "digitalfutures-he-jiyun",
    "kicker": "DIGITALFUTURES 2025 / WORKSHOP",
    "coverImage": "assets/projects/digitalfutures-he-jiyun/cover.jpeg",
    "pdfPath": "pdfs/digitalfutures-he-jiyun-selected.pdf",
    "images": [
      "assets/projects/digitalfutures-he-jiyun/page-16.webp",
      "assets/projects/digitalfutures-he-jiyun/page-17.webp",
      "assets/projects/digitalfutures-he-jiyun/page-18.webp"
    ],
    "titleZh": "数字未来工作营｜Smart Eyes on the Street",
    "titleHant": "數字未來工作營｜Smart Eyes on the Street",
    "titleEn": "DigitalFUTURES Workshop | Smart Eyes on the Street",
    "descZh": "2025年7月，同济大学数字未来暑期工作营围绕公共空间、计算机视觉与生成式人工智能展开探索，呈现M3小组成果、现场交流及实践记录。",
    "descHant": "2025年7月，同濟大學數字未來暑期工作營圍繞公共空間、計算機視覺與生成式人工智能展開探索，呈現M3小組成果、現場交流及實踐記錄。",
    "descEn": "The July 2025 DigitalFUTURES summer workshop at Tongji University explored digital methods for urban public space. This feature presents the M3 group outcomes, exhibition and workshop documentation exploring public space, computer vision and generative AI.",
    "tagZh": "工作营成果",
    "tagHant": "工作營成果",
    "tagEn": "WORKSHOP OUTCOME",
    "captionsZh": [
      "工作营主题 Smart Eyes on the Street 与参营合影（原PDF第16页）",
      "M3小组展板与导师指导交流（原PDF第17页）",
      "工作营团队交流、成果展示与现场体验（原PDF第18页）"
    ],
    "captionsHant": [
      "工作營主題 Smart Eyes on the Street 與參營合影（原PDF第16頁）",
      "M3小組展板與導師指導交流（原PDF第17頁）",
      "工作營團隊交流、成果展示與現場體驗（原PDF第18頁）"
    ],
    "captionsEn": [
      "Smart Eyes on the Street theme and workshop group photo (source PDF p. 16)",
      "M3 group board and instructor exchange (source PDF p. 17)",
      "Workshop collaboration, exhibition and on-site activities (source PDF p. 18)"
    ]
  },
  {
    "index": "05",
    "slug": "digitalfutures-huang-tianzhilei",
    "kicker": "DIGITALFUTURES 2025 / WORKSHOP",
    "coverImage": "assets/projects/digitalfutures-huang-tianzhilei/cover.webp",
    "pdfPath": "pdfs/digitalfutures-huang-tianzhilei-selected.pdf",
    "images": [
      "assets/projects/digitalfutures-huang-tianzhilei/page-02.webp",
      "assets/projects/digitalfutures-huang-tianzhilei/page-03.webp",
      "assets/projects/digitalfutures-huang-tianzhilei/page-04.webp",
      "assets/projects/digitalfutures-huang-tianzhilei/page-16.webp",
      "assets/projects/digitalfutures-huang-tianzhilei/page-17.webp",
      "assets/projects/digitalfutures-huang-tianzhilei/page-18.webp",
      "assets/projects/digitalfutures-huang-tianzhilei/page-21.webp",
      "assets/projects/digitalfutures-huang-tianzhilei/cover.webp"
    ],
    "titleZh": "数字未来工作营｜NEBULA 混合现实瑜伽疗愈场",
    "titleHant": "數字未來工作營｜NEBULA 混合現實瑜伽療癒場",
    "titleEn": "DigitalFUTURES Workshop | NEBULA Mixed-Reality Yoga Healing Field",
    "descZh": "2025同济大学数字未来工作营成果，结合混合现实、深度相机与脑电反馈探索动态瑜伽场景中的身体行为计算、虚实空间交互及具身体验。",
    "descHant": "2025同濟大學數字未來工作營成果，結合混合現實、深度相機與腦電反饋探索動態瑜伽場景中的身體行為計算、虛實空間交互及具身體驗。",
    "descEn": "A 2025 DigitalFUTURES workshop outcome combining mixed reality, depth cameras and EEG feedback to explore bodily behaviour, spatial interaction and embodied experience in dynamic yoga.",
    "tagZh": "工作营成果",
    "tagHant": "工作營成果",
    "tagEn": "WORKSHOP OUTCOME",
    "captionsZh": [
      "混合现实与人居环境设计的工作营背景（原PDF第2页）",
      "BodyMR 与行为计算工具的工作框架（原PDF第3页）",
      "具身形态学理论基础（原PDF第4页）",
      "DigitalFUTURES 2025 工作营主题（原PDF第16页）",
      "ZED 动态捕捉、设备与数据记录（原PDF第17页）",
      "MR 眼镜体验与计算设计界面（原PDF第18页）",
      "瑜伽体验、骨骼关键点捕捉与波形记录（原PDF第21页）",
      "NEBULA 项目海报、成果表达及参营记录（补充成果图）"
    ],
    "captionsHant": [
      "混合現實與人居環境設計的工作營背景（原PDF第2頁）",
      "BodyMR 與行為計算工具的工作框架（原PDF第3頁）",
      "具身形態學理論基礎（原PDF第4頁）",
      "DigitalFUTURES 2025 工作營主題（原PDF第16頁）",
      "ZED 動態捕捉、設備與數據記錄（原PDF第17頁）",
      "MR 眼鏡體驗與計算設計界面（原PDF第18頁）",
      "瑜伽體驗、骨骼關鍵點捕捉與波形記錄（原PDF第21頁）",
      "NEBULA 項目海報、成果表達及參營記錄（補充成果圖）"
    ],
    "captionsEn": [
      "Mixed reality and inhabited-space design context (source PDF p. 2)",
      "BodyMR and behavioural computation framework (source PDF p. 3)",
      "Embodied morphology reference (source PDF p. 4)",
      "DigitalFUTURES 2025 workshop theme (source PDF p. 16)",
      "ZED motion capture, equipment and data recordings (source PDF p. 17)",
      "MR headset experience and computational design interface (source PDF p. 18)",
      "Yoga experience, skeletal keypoints and waveforms (source PDF p. 21)",
      "NEBULA poster, final presentation and workshop record (supplementary image)"
    ]
  }
]);
const featureProjects = [
  {
    index:'05',
    slug:'shanshui-healing-workshop',
    kicker:'SHANSHUI HEALING WORKSHOP',
    titleZh:'山水情境疗愈工坊｜榕湖·叠彩具身体验',
    titleHant:'山水情境療癒工坊｜榕湖·疊彩具身體驗',
    titleEn:'Shanshui Healing Workshop | Ronghu–Diecai Embodied Experience',
    descZh:'以桂林山水为情境，将科技疗愈融入日常生活的具身体验计划。活动时间为2026年5月6日至6月20日，地点为桂林榕湖与叠彩。',
    descHant:'以桂林山水為情境，將科技療癒融入日常生活的具身體驗計劃。活動時間為2026年5月6日至6月20日，地點為桂林榕湖與疊彩。',
    descEn:'An embodied experience program set within Guilin’s shanshui landscape, bringing technology-assisted healing into everyday life at Ronghu and Diecai from 6 May to 20 June 2026.',
    tagZh:'具身体验',
    tagHant:'具身體驗',
    tagEn:'EMBODIED EXPERIENCE',
    captionsZh:['草地静坐与设备体验','设备佩戴与参与者静坐体验','具身感知设备与现场记录','参与者佩戴设备开展环境体验','户外场景中的设备测量与观察'],
    captionsHant:['草地靜坐與設備體驗','設備佩戴與參與者靜坐體驗','具身感知設備與現場記錄','參與者佩戴設備開展環境體驗','戶外場景中的設備測量與觀察'],
    captionsEn:['Seated experience in a green setting','Participant wearing sensing equipment during a seated session','Embodied sensing equipment and field recording','Participant wearing equipment during environmental experience','Outdoor measurement and observation session'],
    coverImage:'assets/healing-plan/01.jpg',
    images:['assets/healing-plan/01.jpg','assets/healing-plan/02.jpg','assets/healing-plan/03.jpg','assets/healing-plan/04.jpg','assets/healing-plan/05.jpg']
  }
];
const allShowcaseProjects = [...builtProjects,...competitionProjects,...featureProjects];
const portalStreams = {
  healing:[
{
    "date": "2026.12.19",
    "titleZh": "从设计走向循证｜飞凤小学宠物疗愈教室持续性体验评估",
    "titleHant": "從設計走向循證｜飛鳳小學寵物療癒教室持續性體驗評估",
    "titleEn": "From Design to Evidence | Follow-up Evaluation of Feifeng Primary School’s Pet Healing Classroom",
    "summaryZh": "团队已开展现场体验与数据采集，后续每周一、周二持续评估，结合心境问卷、空间设计评价与拟使用的可穿戴生理手环。",
    "summaryHant": "團隊已開展現場體驗與資料採集，後續每週一、週二持續評估，結合心境問卷、空間設計評價與擬使用的穿戴式生理手環。",
    "summaryEn": "On-site activity and data collection have begun. Further evaluation on Mondays and Tuesdays will combine mood questionnaires, spatial design evaluation and planned wearable physiological measurements.",
    "image": "assets/updates/feifeng-pet-room-followup-2026-12-19/235311.webp",
    "action": {
        "type": "update",
        "target": "feifeng-pet-room-followup-2026-12-19"
    }
},
    {
      date:'2026.12.09',
      titleZh:'萌宠相伴，润心育善｜桂林首个公立学校萌宠心理疗愈室启用',
      titleHant:'萌寵相伴，潤心育善｜桂林首個公立學校萌寵心理療癒室啟用',
      titleEn:'Pets with Children, Healing with Care | Guilin public-school pet healing room opens',
      summaryZh:'飞凤小学萌宠心理疗愈室正式启用，现场展示疗愈空间、猫咪辅助治疗师档案与学生作品，记录校校协同推进校园疗愈实践的重要节点。',
      summaryHant:'飛鳳小學萌寵心理療癒室正式啟用，現場展示療癒空間、貓咪輔助治療師檔案與學生作品，記錄校校協同推進校園療癒實踐的重要節點。',
      summaryEn:'Feifeng Primary School’s pet healing room is now open, presenting the new space, cat-assistant profiles and student works as part of a collaborative healing-environment practice.',
      image:'assets/updates/feifeng-pet-room-launch-2026-12-09/cover.webp',
      action:{type:'update',target:'feifeng-pet-room-launch-2026-12-09'}
    },
    {
      date:'2026.11.21',
      titleZh:'学术交流｜赴厦门参加园林康养与人居健康前沿论坛',
      titleHant:'學術交流｜赴廈門參加園林康養與人居健康前沿論壇',
      titleEn:'Academic Exchange | Landscape Wellness and Healthy Human Settlements Forum in Xiamen',
      summaryZh:'2026年11月20日至21日，工作室成员赴华侨大学厦门校区参会，围绕园林康养与人居健康前沿展开交流，并汇报桂林穿山公园景观感知与恢复效益研究。',
      summaryHant:'2026年11月20日至21日，工作室成員赴華僑大學廈門校區參會，圍繞園林康養與人居健康前沿展開交流，並彙報桂林穿山公園景觀感知與恢復效益研究。',
      summaryEn:'Studio members attended the Xiamen landscape wellness forum and presented research on behavioural patterns, landscape perception and restorative benefits in Chuanshan Park, Guilin.',
      image:'assets/updates/xiamen-healthy-landscape-forum-2026-11-21/cover.webp',
      action:{type:'update',target:'xiamen-healthy-landscape-forum-2026-11-21'}
    },
    {
      date:'2026.06.20',
      titleZh:'山水情境疗愈工坊｜榕湖·叠彩具身体验',
      titleHant:'山水情境療癒工坊｜榕湖·疊彩具身體驗',
      titleEn:'Shanshui Healing Workshop | Ronghu–Diecai Embodied Experience',
      image:'assets/healing-plan/01.jpg',
      action:{type:'update',target:'ronghu-diecai-2026'}
    },
    {
      date:'2026.05.18',
      titleZh:'榕湖公共景观节点中的恢复性空间实践',
      titleHant:'榕湖公共景觀節點中的恢復性空間實踐',
      titleEn:'Restorative spatial practice at Ronghu’s public landscape nodes',
      image:'assets/projects/ronghu/01.webp',
      action:{type:'project',target:'ronghu-landscape'}
    },
    {
      date:'2026.04.26',
      titleZh:'飞凤小学宠物疗愈教室：自然联结与日常心理支持',
      titleHant:'飛鳳小學寵物療癒教室：自然聯結與日常心理支持',
      titleEn:'Feifeng healing classroom: nature connection and daily support',
      image:'assets/projects/feifeng/01.webp',
      action:{type:'project',target:'feifeng-pet-healing-classroom'}
    },
    {
      date:'2026.07.22',
      titleZh:'“像素绿洲”高清竞赛展板完成更新',
      titleHant:'「像素綠洲」高清競賽展板完成更新',
      titleEn:'Pixel Oasis high-resolution competition board updated',
      image:'assets/projects/pixel-oasis/cover-hd.webp',
      action:{type:'project',target:'pixel-oasis'}
    },
    {
      date:'2026.07.16',
      titleZh:'团队成员页面更新：研究生个人介绍上线',
      titleHant:'團隊成員頁面更新：研究生個人介紹上線',
      titleEn:'Team page updated with postgraduate profiles',
      image:'assets/team/han-zhuang.webp',
      action:{type:'section',target:'team'}
    },
    {
      date:'2026.07.08',
      titleZh:'刘韩昕老师全屏个人简介与三项研究方向上线',
      titleHant:'劉韓昕老師全屏個人簡介與三項研究方向上線',
      titleEn:'Hanxin Liu’s full-screen profile and three research directions launched',
      image:'assets/portrait.webp',
      action:{type:'profile',section:'top'}
    },
    {
      date:'2026.06.18',
      titleZh:'榕湖景观提升项目阶段资料归档',
      titleHant:'榕湖景觀提升項目階段資料歸檔',
      titleEn:'Ronghu landscape project materials archived',
      image:'assets/projects/ronghu/03.webp',
      action:{type:'project',target:'ronghu-landscape'}
    }
  ]
};

const projectEditorialData = {
  'ronghu-landscape':{
    year:'2026',locationZh:'中国 · 桂林 · 榕湖',locationHant:'中國 · 桂林 · 榕湖',locationEn:'Ronghu, Guilin, China',
    statusZh:'设计实践',statusHant:'設計實踐',statusEn:'Design Practice',
    sectionsZh:[
      {title:'从湖岸日常出发',body:'项目从榕湖周边既有公共空间的日常使用出发，梳理步行、停留、观景与交往行为，重新组织景观节点之间的关系。设计希望让更新后的空间既回应山水城市特征，也能承载居民熟悉而松弛的湖岸生活。'},
      {title:'自然界面与恢复体验',body:'通过植物层次、水岸界面、休憩设施与视线通廊的协同调整，强化人在行走与停留过程中的自然联结。连续而不过度的设计介入，使水、树影与城市生活共同构成可感知的恢复性环境。'},
      {title:'从方案走向现场',body:'项目将材料、植物与施工过程一并纳入表达，关注设计意图如何在真实场地中落地。细部控制与现场反馈共同推动公共景观从图纸转化为可使用、可维护的日常空间。'}
    ],
    sectionsEn:[
      {title:'Beginning with everyday life by the lake',body:'The project starts with walking, pausing, viewing and social activity around Ronghu, reorganizing the relationships between existing public-space nodes.'},
      {title:'Natural interfaces and restorative experience',body:'Planting layers, waterfront edges, seating and view corridors are coordinated to strengthen nature connection without overpowering the familiar lakeside setting.'},
      {title:'From proposal to site',body:'Materials, planting and construction are presented as part of the design story, showing how spatial intentions become a usable and maintainable public landscape.'}
    ]
  },
  'feifeng-pet-healing-classroom':{
    year:'2026',locationZh:'中国 · 桂林 · 飞凤小学',locationHant:'中國 · 桂林 · 飛鳳小學',locationEn:'Feifeng Primary School, Guilin, China',
    statusZh:'校园空间设计',statusHant:'校園空間設計',statusEn:'Campus Interior',
    sectionsZh:[
      {title:'面向儿童的日常心理支持',body:'项目把疗愈从一次性活动转化为校园日常环境的一部分。阅读、交流、观察与安静停留被组织在同一空间中，为儿童提供可选择、可退让、可互动的多层次使用方式。'},
      {title:'自然联结与人宠互动',body:'空间以自然材料、柔和色彩与宠物友好设施建立安全、亲近的氛围。人宠互动被视作情绪表达与社会交往的媒介，同时通过明确分区保障卫生、秩序与动物福利。'},
      {title:'小尺度空间的多重场景',body:'可调整家具与模块化界面支持课程、个体观察、小组活动和开放阅读等不同情境，使有限教室能够在日常教学与疗愈活动之间灵活转换。'}
    ],
    sectionsEn:[
      {title:'Everyday mental-health support for children',body:'Healing is embedded into the everyday school environment through spaces for reading, conversation, observation and quiet retreat.'},
      {title:'Nature connection and human–animal interaction',body:'Natural materials, gentle color and pet-friendly facilities create a safe setting where interaction supports emotional expression and social connection.'},
      {title:'Multiple settings at a small scale',body:'Adjustable furniture and modular interfaces allow the classroom to shift among lessons, observation, group activity and open reading.'}
    ]
  },
  'feifeng-pet-healing-classroom-progress':{
  "year": "2026",
  "locationZh": "广西桂林市飞凤小学",
  "locationHant": "廣西桂林市飛鳳小學",
  "locationEn": "Feifeng Primary School, Guilin, Guangxi, China",
  "statusZh": "已建成启用 · 使用后评估",
  "statusHant": "已建成啟用 · 使用後評估",
  "statusEn": "Completed and in use · Post-occupancy evaluation",
  "projectNameZh": "飞凤小学宠物疗愈教室",
  "projectNameHant": "飛鳳小學寵物療癒教室",
  "projectNameEn": "Feifeng Primary School Pet Healing Classroom",
  "projectTypeZh": "儿童友好型校园疗愈空间",
  "projectTypeHant": "兒童友好型校園療癒空間",
  "projectTypeEn": "Child-friendly restorative school environment",
  "areaZh": "64㎡",
  "areaHant": "64㎡",
  "areaEn": "64 m²",
  "conceptZh": "亲生物设计与自然联结",
  "conceptHant": "親生物設計與自然聯結",
  "conceptEn": "Biophilic design and nature connectedness",
  "teamZh": "桂林理工大学刘韩昕工作室",
  "teamHant": "桂林理工大學劉韓昕工作室",
  "teamEn": "Hanxin Liu Studio, Guilin University of Technology",
  "sectionsZh": [
    {
      "title": "让自然走进课堂",
      "body": "项目位于桂林市飞凤小学，以校园内64㎡既有教室为改造对象，探索亲生物设计理念在儿童友好型校园空间中的应用。不同于以教学功能为主的传统教室，我们希望通过真实生命的参与，为儿童创造一个能够亲近自然、舒缓情绪、感知生命的校园空间。"
    },
    {
      "title": "从观察到退避：四种人宠相处情境",
      "body": "设计以自然联结为导向，将动物观察、自然探索与日常阅读融入空间。透明界面组织学生观察区与猫咪活动区，支持观察、接近、互动、退避四种情境。儿童可自主选择观察与接近，教师在相应区域引导互动，参与者可以主动退出；猫咪也拥有自主选择和退避的空间。设计旨在构建儿童、教师与猫咪之间安全、适度且可持续的相处关系。"
    },
    {
      "title": "兼顾儿童体验与动物需求",
      "body": "温润的木质材料、柔和的自然色彩与富有生命意象的空间形态，共同营造具有亲和力的室内环境。猫咪活动区设置攀爬栖架、休息箱与照护设施，为猫咪保留自主停留和躲藏的选择。在关注儿童感受的同时，设计将动物的自主性纳入空间组织。"
    },
    {
      "title": "从设计方案到建成使用",
      "body": "教室已于2026年12月9日正式启用。团队在建成空间中开展体验活动与数据采集，并计划通过心境问卷、空间评价和可穿戴生理测量开展后续使用评估。空间落成是循证研究的新起点，后续将结合真实使用反馈持续完善设计与活动组织，不预先断言疗愈效果。让自然走进课堂，让关爱在日常相处中发生。"
    }
  ],
  "sectionsHant": [
    {
      "title": "讓自然走進課堂",
      "body": "項目位於桂林市飛鳳小學，以校園內64㎡既有教室為改造對象，探索親生物設計理念在兒童友好型校園空間中的應用。不同於以教學功能為主的傳統教室，我們希望透過真實生命的參與，為兒童創造一個能夠親近自然、舒緩情緒、感知生命的校園空間。"
    },
    {
      "title": "從觀察到退避：四種人寵相處情境",
      "body": "設計以自然聯結為導向，將動物觀察、自然探索與日常閱讀融入空間。透明界面組織學生觀察區與貓咪活動區，支持觀察、接近、互動、退避四種情境。兒童可自主選擇觀察與接近，教師在相應區域引導互動，參與者可以主動退出；貓咪也擁有自主選擇和退避的空間。設計旨在構建兒童、教師與貓咪之間安全、適度且可持續的相處關係。"
    },
    {
      "title": "兼顧兒童體驗與動物需求",
      "body": "溫潤的木質材料、柔和的自然色彩與富有生命意象的空間形態，共同營造具有親和力的室內環境。貓咪活動區設置攀爬棲架、休息箱與照護設施，為貓咪保留自主停留和躲藏的選擇。在關注兒童感受的同時，設計將動物的自主性納入空間組織。"
    },
    {
      "title": "從設計方案到建成使用",
      "body": "教室已於2026年12月9日正式啟用。團隊在建成空間中開展體驗活動與資料採集，並計劃透過心境問卷、空間評價和穿戴式生理測量開展後續使用評估。空間落成是循證研究的新起點，後續將結合真實使用回饋持續完善設計與活動組織，不預先斷言療癒效果。讓自然走進課堂，讓關愛在日常相處中發生。"
    }
  ],
  "sectionsEn": [
    {
      "title": "Bringing nature into the classroom",
      "body": "This project renovates an existing 64 m² classroom at Feifeng Primary School, Guilin, to explore biophilic design in a child-friendly school setting. Unlike a conventional teaching-focused classroom, the presence of living animals creates opportunities for children to encounter nature, unwind and engage with other living beings."
    },
    {
      "title": "From observation to retreat: four human–animal scenarios",
      "body": "Animal observation, nature exploration and everyday reading are incorporated into the space. The transparent interface separates the student observation area and cat activity zone, supporting observation, approach, interaction and retreat. Children may choose to observe or approach the interface; teachers guide interaction in the appropriate area. Both people and cats retain opportunities to step away. The design seeks an appropriate, safe and sustainable relationship among children, teachers and cats."
    },
    {
      "title": "Children’s experiences and animal needs",
      "body": "Warm wood, gentle natural colors and life-inspired forms create an inviting environment. Climbing perches, resting boxes and care facilities provide choices for the cats to stay or hide. Animal autonomy is integrated into spatial organization alongside children’s experiences."
    },
    {
      "title": "From design to everyday use",
      "body": "The classroom officially opened on 9 December 2026. The team has conducted on-site experiences and data collection, with further post-occupancy evaluation planned through mood questionnaires, spatial ratings and wearable physiological measurements. Completion is a new starting point for evidence-based design; future improvements will be informed by actual use rather than assumptions about restorative effects."
    }
  ]
},
  'suoluo-secret-xiangshan':{
    year:'2026',locationZh:'中国 · 佛山 · 大香山度假区',locationHant:'中國 · 佛山 · 大香山度假區',locationEn:'Xiangshan Resort, Foshan, China',
    statusZh:'景观提升方案',statusHant:'景觀提升方案',statusEn:'Landscape Proposal',
    sectionsZh:[
      {title:'轻介入，深体验，显生态',body:'项目以原生桫椤林、溪流与瀑布为最重要的场地资产。设计不追求强势造景，而是通过低干预路径、轻量设施与清晰导览，让自然本身成为空间叙事的主角。'},
      {title:'沿水展开的沉浸游线',body:'溯溪营地门户、临水通道、瀑布体验、水中咖啡与林下秘境节点被串联为层层递进的探索序列。不同年龄的访客可以在观察、涉水、停留与亲子探险中建立对场地的身体记忆。'},
      {title:'保护与使用的动态平衡',body:'方案把桫椤保护、坡地安全、雨季水文与游客承载力作为设计边界，在敏感区域减少接触，在适宜节点集中活动，让自然教育、生态保护与度假体验相互支撑。'}
    ],
    sectionsEn:[
      {title:'Minimal intervention, deep experience, visible ecology',body:'Native tree-fern forest, streams and waterfalls are treated as the site’s primary assets. Lightweight paths and facilities let nature remain the protagonist.'},
      {title:'An immersive route unfolding along water',body:'A creek gateway, waterside passages, waterfall encounters, a creek cafe and forest nodes form a progressive sequence of exploration.'},
      {title:'A dynamic balance of protection and use',body:'Tree-fern protection, slope safety, seasonal hydrology and visitor capacity define the design boundaries, concentrating activity where the landscape can support it.'}
    ]
  },
  'pixel-oasis':{
    year:'2026',locationZh:'概念场地',locationHant:'概念場地',locationEn:'Conceptual Site',
    statusZh:'竞赛方案',statusHant:'競賽方案',statusEn:'Competition Entry',
    sectionsZh:[
      {title:'植物疗愈的像素化表达',body:'“像素绿洲”将植物疗愈转译为明快、可识别的空间语言。色彩、植物与模块单元共同构成具有节奏的场景，使绿地成为能够激发情绪、参与和社交的活力媒介。'},
      {title:'可组合的多巴胺场景',body:'模块化构件支持休憩、游戏、种植与小型活动的自由组合。统一的像素逻辑让不同功能保持整体感，也为场地后续调整与生长保留弹性。'}
    ],
    sectionsEn:[
      {title:'A pixel language for plant-based healing',body:'Pixel Oasis translates plant-based healing into a vivid spatial language where color, planting and modular units create an energetic restorative setting.'},
      {title:'Combinable dopamine scenes',body:'Modular elements support resting, play, planting and small events while preserving flexibility for future change.'}
    ]
  },
  'qingchen-house-pet-healing-classroom':{
  "year": "2026",
  "locationZh": "广西桂林市飞凤小学",
  "locationHant": "廣西桂林市飛鳳小學",
  "locationEn": "Feifeng Primary School, Guilin, Guangxi, China",
  "statusZh": "竞赛作品展示",
  "statusHant": "競賽作品展示",
  "statusEn": "Competition Project Showcase",
  "teamZh": "桂林理工大学刘韩昕工作室",
  "teamHant": "桂林理工大學劉韓昕工作室",
  "teamEn": "Hanxin Liu Studio, Guilin University of Technology",
  "sectionsZh": [
    {
      "title": "校园亲生物设计与儿童疗愈实践",
      "body": "“晴晨屋”以飞凤小学宠物疗愈教室为案例，在一张展板中组织项目基本信息、亲生物理论与设计策略、空间应用、平面图与四种人宠相处情境，并呈现研究图表和空间图像。下方保留用户提供的完整原始展板，可打开原图查看细节。"
    }
  ],
  "sectionsHant": [
    {
      "title": "校園親生物設計與兒童療癒實踐",
      "body": "「晴晨屋」以飛鳳小學寵物療癒教室為案例，在一張展板中組織項目基本資訊、親生物理論與設計策略、空間應用、平面圖與四種人寵相處情境，並呈現研究圖表和空間圖像。下方保留使用者提供的完整原始展板，可開啟原圖查看細節。"
    }
  ],
  "sectionsEn": [
    {
      "title": "Biophilic school design and child-focused restorative practice",
      "body": "Qingchen House presents the Feifeng Primary School pet healing classroom in a single board, bringing together project information, biophilic theory, design strategies, spatial application, a floor plan, four human–animal scenarios, research graphics and spatial images. The original supplied board is preserved below and can be opened at full size."
    }
  ]
},
  'biophilic-micro-landscape':{
    year:'2026',locationZh:'Biophilic Design 英文课件 · P25–P31',locationHant:'Biophilic Design 英文課件 · P25–P31',locationEn:'Biophilic Design slide deck · pages 25–31',
    statusZh:'专题课件 · 工作坊展示',statusHant:'專題課件 · 工作坊展示',statusEn:'Workshop Deck · Selected Pages',
    sectionsZh:[
      {title:'从空间诊断进入微景观设计',body:'这一组页面首先把“教室中的日常空间”作为观察对象，围绕采光与视野、停留与活动、维护与参与三个维度提出现场问题与可行改进，让亲生物设计从抽象理念进入具体空间判断。'},
      {title:'容器—植物—湿度的结构逻辑',body:'课件进一步讨论容器类型如何影响植物组合，并用微景观的五层结构说明排水、隔离、基质、表层覆盖与植物配置之间的关系，同时区分封闭与开敞容器的湿度管理差异。'},
      {title:'具身参与、八步制作与小组组织',body:'后续内容强调在制作过程中通过触摸、观察、情感表达与照护建立人与自然的联系，并以八步制作法和小组工作坊流程，将亲生物理念转化为可操作、可教学、可协作的实践活动。'}
    ],
    sectionsEn:[
      {title:'From spatial diagnosis to micro-landscape design',body:'The selected slides begin by treating the everyday classroom as an object of diagnosis, using light and view, activity and stay, and maintenance and participation as three practical dimensions for improvement.'},
      {title:'The structural logic of container, plants and moisture',body:'The deck then explains how container type shapes plant combinations and uses a five-layer terrarium structure to clarify drainage, separation, substrate, surface cover and planting, alongside moisture management in closed versus open containers.'},
      {title:'Embodied participation, eight steps and group workshop delivery',body:'The final pages highlight touch, observation, emotion and care as pathways of human–nature connection, translating biophilic design into an eight-step making process and a teachable group-workshop format.'}
    ]
  },
  'shanshui-healing-workshop':{
    year:'2026',locationZh:'中国 · 桂林 · 榕湖与叠彩',locationHant:'中國 · 桂林 · 榕湖與疊彩',locationEn:'Ronghu & Diecai, Guilin, China',
    statusZh:'具身体验计划',statusHant:'具身體驗計劃',statusEn:'Embodied Program',
    sectionsZh:[
      {title:'把山水转化为具身体验',body:'工坊以桂林山水为真实情境，邀请参与者通过行走、观察、感知记录与互动任务重新认识日常环境。自然景观不只是观看对象，也成为情绪调节和身体认知发生的媒介。'},
      {title:'设备与参与者展示',body:'恢复现场设备佩戴、参与者静坐与户外实验记录等图像，直观呈现具身感知设备如何进入真实场景，并与参与者的环境体验同步开展。'},
      {title:'科技疗愈融入日常',body:'计划将感知反馈与体验记录融入活动过程，尝试建立从身体反应、主观感受到空间特征的关联，为疗愈环境研究与公众参与之间搭建可持续的实践路径。'}
    ],
    sectionsEn:[
      {title:'Turning shanshui into embodied experience',body:'The workshop uses Guilin’s real landscape as a setting for walking, observation, sensory recording and interaction.'},
      {title:'Equipment and participant demonstration',body:'Field photographs show sensing equipment, seated sessions and outdoor experimental records, making the embodied research process visible in real settings.'},
      {title:'Technology-assisted healing in daily life',body:'Perceptual feedback and experience records connect bodily response, subjective feeling and spatial characteristics within a public-facing research program.'}
    ]
  }
};
// R30: reviewed long-form editorial text; original sources, media and paper files remain intact.
for(const [slug,copy] of Object.entries(window.HCL_R30_COPY?.updates||{})){
  if(healingUpdateData[slug])Object.assign(healingUpdateData[slug],copy);
}
for(const [slug,copy] of Object.entries(window.HCL_R30_COPY?.projects||{})){
  if(projectEditorialData[slug])Object.assign(projectEditorialData[slug],copy);
}

Object.assign(projectEditorialData, {
  "digitalfutures-he-jiyun": {
    "year": "2025",
    "locationZh": "中国 · 上海 · 同济大学",
    "locationHant": "中國 · 上海 · 同濟大學",
    "locationEn": "Tongji University, Shanghai, China",
    "statusZh": "工作营阶段性成果",
    "statusHant": "工作營階段性成果",
    "statusEn": "Workshop prototype / interim results",
    "projectNameZh": "数字未来工作营｜Smart Eyes on the Street",
    "projectNameHant": "數字未來工作營｜Smart Eyes on the Street",
    "projectNameEn": "DigitalFUTURES Workshop | Smart Eyes on the Street",
    "projectTypeZh": "数字设计工作营",
    "projectTypeHant": "數字設計工作營",
    "projectTypeEn": "Computational design workshop",
    "teamZh": "何霁芸 · M3小组",
    "teamHant": "何霽芸 · M3小組",
    "teamEn": "He Jiyun · M3 group",
    "articleDescZh": "2025年7月，桂林理工大学研究生参加同济大学第十五届数字未来暑期工作营的 Smart Eyes on the Street 方向。工作营关注生成式人工智能和计算机视觉如何参与公共空间与生活场景的研究和设计。本次展示以个人分享材料第16至18页为依据，记录工作营主题、M3小组成果及学习交流过程。",
    "articleDescHant": "2025年7月，桂林理工大學研究生參加同濟大學第十五屆數字未來暑期工作營的 Smart Eyes on the Street 方向。工作營關注生成式人工智能和計算機視覺如何參與公共空間與生活場景的研究和設計。本次展示以個人分享材料第16至18頁為依據，記錄工作營主題、M3小組成果及學習交流過程。",
    "articleDescEn": "In July 2025, a Guilin University of Technology graduate student joined Smart Eyes on the Street at the 15th DigitalFUTURES Summer Workshops at Tongji University. The workshop explored generative AI and computer vision in public-space research and design. This feature draws on pages 16–18 of the workshop presentation and documents the theme, M3 group outputs and learning experience.",
    "sectionsZh": [
      {
        "title": "从公共空间观察到数字化表达",
        "body": "Smart Eyes on the Street 将街道、公共空间及生活场景置于数字技术的观察视野之中。第16页的工作营主题图呈现了计算机视觉、街道尺度分析与生成式设计之间的联系。传统空间设计往往从现场调研、图纸和经验判断出发，而图像资料的计算分析能够为观察空间使用、识别视觉要素及表达设计问题提供新的工具。工作营的学习价值在于将不同技术置于具体空间问题中理解，而不是简单追求算法和画面的复杂程度。对风景园林研究而言，这种训练也提示我们在面对街道与公共空间时，需要关注可观察的环境特征、真实的使用体验和后续可验证的设计判断之间的关系。"
      },
      {
        "title": "M3小组成果：记忆、文化与山水场景",
        "body": "第17页保留了M3小组展板及现场指导交流的照片。展板呈现三类不同的生成式表达实践：一是以“家在厂上”为主题，通过连续影像表达工厂与居住空间相互叠合的生活记忆；二是围绕敦煌壁画保护，探索以图像生成与数字修复表达文化遗产的可能性，展板提及掩膜、LoRA与图像修复等方法；三是以桂林雁山区喀斯特山水为背景，尝试将峰丛、溶洞及层叠岩体的形态特征转化为度假空间的设计意象。这些成果的共同点是让数字工具参与叙事、视觉表达与场地构想，但其生成方案与真实文物修复、实际建筑建成仍应明确区分。此处按小组展板展示，不将共同成果归为个人独立创作。"
      },
      {
        "title": "实践交流与后续研究启发",
        "body": "第18页记录了工作营期间的团队交流、成果展示、现场体验及设备操作等情景，体现了短期工作营从学习工具到讨论设计问题、形成协作成果的过程。不同专业背景的参与者围绕同一主题交流，有助于比较技术路径与表达方式，也使设计问题能够在反馈中不断调整。对于疗愈城市与恢复性环境研究，这段实践的启发是将数字技术应用进一步连接到人的感知、行为与环境品质。未来可结合街景图像、现场观察与主观评价，探索更有依据的环境分析与设计回应，同时保留实际调查与生成图像之间的证据边界。这里呈现的三页为工作营学习与阶段性成果记录，而非经验证的研究结论。"
      }
    ],
    "sectionsHant": [
      {
        "title": "從公共空間觀察到數字化表達",
        "body": "Smart Eyes on the Street 將街道、公共空間及生活場景置於數字技術的觀察視野之中。第16頁的工作營主題圖呈現了計算機視覺、街道尺度分析與生成式設計之間的聯繫。傳統空間設計往往從現場調研、圖紙和經驗判斷出發，而圖像資料的計算分析能夠為觀察空間使用、識別視覺要素及表達設計問題提供新的工具。工作營的學習價值在於將不同技術置於具體空間問題中理解，而不是簡單追求算法和畫面的複雜程度。對風景園林研究而言，這種訓練也提示我們在面對街道與公共空間時，需要關注可觀察的環境特徵、真實的使用體驗和後續可驗證的設計判斷之間的關係。"
      },
      {
        "title": "M3小組成果：記憶、文化與山水場景",
        "body": "第17頁保留了M3小組展板及現場指導交流的照片。展板呈現三類不同的生成式表達實踐：一是以“家在廠上”為主題，通過連續影像表達工廠與居住空間相互疊合的生活記憶；二是圍繞敦煌壁畫保護，探索以圖像生成與數字修復表達文化遺產的可能性，展板提及掩膜、LoRA與圖像修復等方法；三是以桂林雁山區喀斯特山水為背景，嘗試將峰叢、溶洞及層疊岩體的形態特徵轉化為度假空間的設計意象。這些成果的共同點是讓數字工具參與敘事、視覺表達與場地構想，但其生成方案與真實文物修復、實際建築建成仍應明確區分。此處按小組展板展示，不將共同成果歸為個人獨立創作。"
      },
      {
        "title": "實踐交流與後續研究啓發",
        "body": "第18頁記錄了工作營期間的團隊交流、成果展示、現場體驗及設備操作等情景，體現了短期工作營從學習工具到討論設計問題、形成協作成果的過程。不同專業背景的參與者圍繞同一主題交流，有助於比較技術路徑與表達方式，也使設計問題能夠在反饋中不斷調整。對於療癒城市與恢復性環境研究，這段實踐的啓發是將數字技術應用進一步連接到人的感知、行為與環境品質。未來可結合街景圖像、現場觀察與主觀評價，探索更有依據的環境分析與設計回應，同時保留實際調查與生成圖像之間的證據邊界。這裡呈現的三頁為工作營學習與階段性成果記錄，而非經驗證的研究結論。"
      }
    ],
    "sectionsEn": [
      {
        "title": "From observation to digital representation",
        "body": "The workshop theme brings streets, public space and everyday life into the field of digital observation. The graphic on page 16 links computer vision, street-scale analysis and generative design. Image-based analysis can complement field investigation and drawings, helping identify visual features and communicate spatial questions. For landscape research, the value lies in connecting tools to specific site problems and keeping design judgments open to verification."
      },
      {
        "title": "M3 group outcomes: memory, culture and landscape",
        "body": "Page 17 documents the M3 presentation and discussion with an instructor. The board includes Home Above the Factory, digital image-restoration explorations inspired by Dunhuang murals, and a resort concept drawing on Guilin’s karst scenery. They show how generative tools can support narrative, visual representation and design exploration; conceptual images do not establish completed restoration or construction. The outcomes are presented as group work."
      },
      {
        "title": "Exchange and implications for future research",
        "body": "Page 18 records team exchange, exhibitions, on-site experience and equipment use. The workshop links tool learning, design discussion and collaborative outputs. For restorative-environment research, this experience suggests connecting digital methods to perception, behaviour and environmental quality, while distinguishing field evidence from generated representations. The selected pages document learning and interim outcomes, not validated research findings."
      }
    ]
  },
  "digitalfutures-huang-tianzhilei": {
    "year": "2025",
    "locationZh": "中国 · 上海 · 同济大学",
    "locationHant": "中國 · 上海 · 同濟大學",
    "locationEn": "Tongji University, Shanghai, China",
    "statusZh": "工作营阶段性成果",
    "statusHant": "工作營階段性成果",
    "statusEn": "Workshop prototype / interim results",
    "projectNameZh": "数字未来工作营｜NEBULA 混合现实瑜伽疗愈场",
    "projectNameHant": "數字未來工作營｜NEBULA 混合現實瑜伽療癒場",
    "projectNameEn": "DigitalFUTURES Workshop | NEBULA Mixed-Reality Yoga Healing Field",
    "projectTypeZh": "数字设计工作营",
    "projectTypeHant": "數字設計工作營",
    "projectTypeEn": "Computational design workshop",
    "teamZh": "黄田志磊 · NEBULA项目小组",
    "teamHant": "黃田志磊 · NEBULA項目小組",
    "teamEn": "Huang Tianzhilei · NEBULA project group",
    "articleDescZh": "2025年第十五届数字未来暑期工作营以 QUANTUM HABITATION 为主题。NEBULA 项目围绕人因工程与混合现实技术展开，通过动态瑜伽任务探索身体动作、脑电记录与虚拟空间反馈之间的关系。本次展示选取分享材料第2、3、4、16、17、18及21页，并结合提供的最终成果介绍图呈现工作营实践。",
    "articleDescHant": "2025年第十五屆數字未來暑期工作營以 QUANTUM HABITATION 為主題。NEBULA 項目圍繞人因工程與混合現實技術展開，通過動態瑜伽任務探索身體動作、腦電記錄與虛擬空間反饋之間的關係。本次展示選取分享材料第2、3、4、16、17、18及21頁，並結合提供的最終成果介紹圖呈現工作營實踐。",
    "articleDescEn": "At the 15th DigitalFUTURES Summer Workshops in 2025, themed QUANTUM HABITATION, the NEBULA project explored human factors and mixed reality through the relationship between yoga movement, EEG recording and virtual spatial feedback. The article uses the selected source pages 2, 3, 4, 16, 17, 18 and 21, alongside the supplied final-results image.",
    "sectionsZh": [
      {
        "title": "虚实融合的人居环境",
        "body": "分享材料从人居环境的数字化演进出发，讨论虚拟现实与混合现实的差异及其对空间设计的启发。混合现实使数字对象与真实场地建立关联，参与者可以在保留对周围环境感知的同时与虚拟内容互动。工作营以自主研发的 BodyMR 混合现实软件服务端、BodyAnalytics Grasshopper 行为计算插件等工具为基础，连接头戴式显示器和深度相机，尝试将身体行为信息纳入空间设计反馈。第4页引用的具身形态学研究为这种探索提供理论线索：从身体行为出发理解计算性几何和建筑空间的关系。"
      },
      {
        "title": "NEBULA：以瑜伽为具身互动任务",
        "body": "项目以动态瑜伽为具体实验情境。根据成果介绍图，系统使用 ZED 深度相机记录身体动作，通过身体关键点、视线及肢体动态信息建立虚拟单元与空间之间的映射，并将脑电 Alpha 波信息纳入反馈逻辑，用于探索与呼吸节奏相关的空间形态变化。与传统的静态效果图不同，这种设计尝试使空间表达随人体行动而变化，让参与者通过动作与可见反馈产生交互。相关演示体现的是原型系统和交互设计思路，脑电信号与心理状态的具体关系仍需在规范的实验条件及统计分析中检验。"
      },
      {
        "title": "真实场地中的动作捕捉与混合现实体验",
        "body": "第17、18页分别记录了 ZED 摄像机的动态捕捉过程以及混合现实眼镜的使用情境。第21页进一步并列展示真人瑜伽体验、骨骼关键点图像、波形记录和实际场地。图像说明工作营尝试把可穿戴设备、动作记录和环境体验置于同一工作流程中：参与者完成动作，设备采集信息，数字工具处理数据并形成空间反馈。在场地应用中，设备佩戴、光照、动作识别条件及数据同步都会影响记录质量。将这些因素纳入分析，才能让后续空间设计研究建立更可靠的证据链。"
      },
      {
        "title": "从实验原型到成果表达",
        "body": "最终成果图展示 NEBULA 项目海报、交互反馈流程及工作营合影。根据提供的介绍，黄田志磊参与核心实验，并负责项目标志、效果图和最终成果图纸的视觉表达。该经验将实验操作、设计原型和成果沟通联系起来，也为疗愈环境研究提供了将人因数据与空间设计结合的实践参考。项目处于工作营原型探索阶段，不能仅凭设备演示或波形图判断瑜伽疗愈效果。后续若开展循证研究，应明确实验任务、评价指标与对照条件，并区分技术可行性和实际恢复效益。"
      }
    ],
    "sectionsHant": [
      {
        "title": "虛實融合的人居環境",
        "body": "分享材料從人居環境的數字化演進出發，討論虛擬現實與混合現實的差異及其對空間設計的啓發。混合現實使數字對象與真實場地建立關聯，參與者可以在保留對周圍環境感知的同時與虛擬內容互動。工作營以自主研發的 BodyMR 混合現實軟件服務端、BodyAnalytics Grasshopper 行為計算插件等工具為基礎，連接頭戴式顯示器和深度相機，嘗試將身體行為信息納入空間設計反饋。第4頁引用的具身形態學研究為這種探索提供理論線索：從身體行為出發理解計算性幾何和建築空間的關係。"
      },
      {
        "title": "NEBULA：以瑜伽為具身互動任務",
        "body": "項目以動態瑜伽為具體實驗情境。根據成果介紹圖，系統使用 ZED 深度相機記錄身體動作，通過身體關鍵點、視線及肢體動態信息建立虛擬單元與空間之間的映射，並將腦電 Alpha 波信息納入反饋邏輯，用於探索與呼吸節奏相關的空間形態變化。與傳統的靜態效果圖不同，這種設計嘗試使空間表達隨人體行動而變化，讓參與者通過動作與可見反饋產生交互。相關演示體現的是原型系統和交互設計思路，腦電信號與心理狀態的具體關係仍需在規範的實驗條件及統計分析中檢驗。"
      },
      {
        "title": "真實場地中的動作捕捉與混合現實體驗",
        "body": "第17、18頁分別記錄了 ZED 攝像機的動態捕捉過程以及混合現實眼鏡的使用情境。第21頁進一步並列展示真人瑜伽體驗、骨骼關鍵點圖像、波形記錄和實際場地。圖像說明工作營嘗試把可穿戴設備、動作記錄和環境體驗置於同一工作流程中：參與者完成動作，設備採集信息，數字工具處理數據並形成空間反饋。在場地應用中，設備佩戴、光照、動作識別條件及數據同步都會影響記錄質量。將這些因素納入分析，才能讓後續空間設計研究建立更可靠的證據鏈。"
      },
      {
        "title": "從實驗原型到成果表達",
        "body": "最終成果圖展示 NEBULA 項目海報、交互反饋流程及工作營合影。根據提供的介紹，黃田志磊參與核心實驗，並負責項目標誌、效果圖和最終成果圖紙的視覺表達。該經驗將實驗操作、設計原型和成果溝通聯繫起來，也為療癒環境研究提供了將人因數據與空間設計結合的實踐參考。項目處於工作營原型探索階段，不能僅憑設備演示或波形圖判斷瑜伽療癒效果。後續若開展循證研究，應明確實驗任務、評價指標與對照條件，並區分技術可行性和實際恢復效益。"
      }
    ],
    "sectionsEn": [
      {
        "title": "Mixed reality and inhabited space",
        "body": "The source introduces the transition from virtual to mixed reality. Mixed reality relates digital objects to physical settings while allowing participants to perceive the surrounding environment. BodyMR and BodyAnalytics Grasshopper tools connect head-mounted displays and depth cameras to incorporate bodily behaviour in spatial feedback. The embodied-morphology reference on page 4 offers a theoretical connection between body movement and computational geometry."
      },
      {
        "title": "NEBULA: yoga as an embodied interaction task",
        "body": "NEBULA uses dynamic yoga as an interaction setting. The supplied results graphic describes ZED depth-camera recording, mapping of body keypoints, gaze and limb dynamics, and EEG-derived alpha information in the feedback logic. The prototype explores spatial responses related to breathing and movement, rather than static renderings. Any interpretation of EEG or restorative outcomes requires controlled evaluation."
      },
      {
        "title": "Motion capture and mixed-reality experience in a real setting",
        "body": "Pages 17 and 18 show ZED motion capture and mixed-reality headset use. Page 21 juxtaposes yoga experience, tracked skeletal keypoints, waveforms and the physical setting. This demonstrates a workflow integrating movement, sensing, computational processing and spatial feedback. Device fit, light, tracking conditions and data synchronisation matter for later analysis."
      },
      {
        "title": "From experimental prototype to visual communication",
        "body": "The supplied results graphic includes the NEBULA poster, interaction feedback workflow and workshop group photograph. It identifies Huang’s contribution to core experiments, logo, renderings and final presentation graphics. The prototype offers a reference for integrating human-factors data with design; demonstrations and waveforms alone do not establish restorative outcomes. Future evidence-based evaluation would need defined tasks, measures and controls."
      }
    ]
  }
});

const teamMembers = [
  {nameZh:'刘敏怡',nameEn:'Minyi Liu',degreeZh:'桂林理工大学2024级城乡规划学在读研究生',degreeHant:'桂林理工大學2024級城鄉規劃學在讀研究生',degreeEn:'2024 graduate student in Urban and Rural Planning, Guilin University of Technology',image:'assets/team/r27/liu-minyi.webp',avatarCrop:'--avatar-width:100%;--avatar-left:0%;--avatar-top:0%'},
  {nameZh:'韩庄',nameEn:'Zhuang Han',degreeZh:'桂林理工大学2024级城乡规划学在读研究生',degreeHant:'桂林理工大學2024級城鄉規劃學在讀研究生',degreeEn:'2024 graduate student in Urban and Rural Planning, Guilin University of Technology',image:'assets/team/r27/han-zhuang.webp',avatarCrop:'--avatar-width:100%;--avatar-left:0%;--avatar-top:0%'},
  {nameZh:'于晨阳',nameEn:'Chenyang Yu',degreeZh:'桂林理工大学2024级风景园林在读研究生',degreeHant:'桂林理工大學2024級風景園林在讀研究生',degreeEn:'2024 graduate student in Landscape Architecture, Guilin University of Technology',image:'assets/team/r27/yu-chenyang.webp',avatarCrop:'--avatar-width:100%;--avatar-left:0%;--avatar-top:0%'},
  {nameZh:'潘恒恒',nameEn:'Hengheng Pan',degreeZh:'桂林理工大学2025级风景园林在读研究生',degreeHant:'桂林理工大學2025級風景園林在讀研究生',degreeEn:'2025 graduate student in Landscape Architecture, Guilin University of Technology',image:'assets/team/r27/pan-hengheng.webp',avatarCrop:'--avatar-width:100%;--avatar-left:0%;--avatar-top:0%'},
  {nameZh:'黄田志磊',nameEn:'Tianzhilei Huang',degreeZh:'桂林理工大学2026级城乡规划学在读研究生',degreeHant:'桂林理工大學2026級城鄉規劃學在讀研究生',degreeEn:'2026 graduate student in Urban and Rural Planning, Guilin University of Technology',image:'assets/team/r27/huang-tianzhilei.webp',avatarCrop:'--avatar-width:100%;--avatar-left:0%;--avatar-top:0%'},
  {nameZh:'何霁芸',nameEn:'Jiyun He',degreeZh:'桂林理工大学2024级风景园林在读研究生',degreeHant:'桂林理工大學2024級風景園林在讀研究生',degreeEn:'2024 graduate student in Landscape Architecture, Guilin University of Technology',image:'assets/team/r27/he-jiyun.webp',avatarCrop:'--avatar-width:100%;--avatar-left:0%;--avatar-top:0%'},
  {nameZh:'郝婉汀',nameEn:'Wanting Hao',degreeZh:'桂林理工大学2026级风景园林在读研究生',degreeHant:'桂林理工大學2026級風景園林在讀研究生',degreeEn:'2026 graduate student in Landscape Architecture, Guilin University of Technology',image:'assets/team/r27/hao-wanting.webp',avatarCrop:'--avatar-width:100%;--avatar-left:0%;--avatar-top:0%'}
];
const facultyMembers = [
  {
    "nameZh": "王晓",
    "nameHant": "王曉",
    "nameEn": "Xiao Wang",
    "image": "assets/team/r27/wang-xiao.webp",
    "titleZh": "讲师 · 硕士",
    "titleHant": "講師 · 碩士",
    "titleEn": "Lecturer · Master’s degree",
    "introZh": "桂林理工大学讲师，主要研究儿童友好城市与疗愈空间环境。具有城乡规划和国际规划与开发的教育背景，参与国家级、省部级科研课题及城市规划实践，并开展教学创新与学生竞赛指导。",
    "introHant": "桂林理工大學講師，主要研究兒童友好城市與療癒空間環境。具有城鄉規劃和國際規劃與開發的教育背景，參與國家級、省部級科研課題及城市規劃實踐，並開展教學創新與學生競賽指導。",
    "introEn": "Lecturer at Guilin University of Technology, focusing on child-friendly cities and therapeutic spatial environments. Her background spans urban and rural planning and international planning and development, with research, planning practice, teaching innovation and student mentoring.",
    "factsZh": [
      [
        "研究方向",
        "儿童友好城市"
      ],
      [
        "研究方向",
        "疗愈空间环境"
      ],
      [
        "最高学位",
        "硕士"
      ],
      [
        "毕业院校",
        "英国卡迪夫大学"
      ]
    ],
    "factsHant": [
      [
        "研究方向",
        "兒童友好城市"
      ],
      [
        "研究方向",
        "療癒空間環境"
      ],
      [
        "最高學位",
        "碩士"
      ],
      [
        "畢業院校",
        "英國卡迪夫大學"
      ]
    ],
    "factsEn": [
      [
        "Research",
        "Child-friendly cities"
      ],
      [
        "Research",
        "Therapeutic environments"
      ],
      [
        "Degree",
        "Master’s"
      ],
      [
        "University",
        "Cardiff University"
      ]
    ],
    "basicZh": [
      [
        "学校",
        "桂林理工大学"
      ],
      [
        "职称",
        "讲师"
      ],
      [
        "性别",
        "女"
      ],
      [
        "民族",
        "满族"
      ],
      [
        "籍贯",
        "广西桂林"
      ],
      [
        "最高学位",
        "硕士"
      ],
      [
        "毕业院校",
        "英国卡迪夫大学"
      ],
      [
        "邮箱",
        "148392686@qq.com"
      ],
      [
        "QQ",
        "148392686"
      ],
      [
        "通讯地址",
        "桂林市建干路12号"
      ],
      [
        "邮编",
        "541004"
      ]
    ],
    "basicHant": [
      [
        "學校",
        "桂林理工大學"
      ],
      [
        "職稱",
        "講師"
      ],
      [
        "性別",
        "女"
      ],
      [
        "民族",
        "滿族"
      ],
      [
        "籍貫",
        "廣西桂林"
      ],
      [
        "最高學位",
        "碩士"
      ],
      [
        "畢業院校",
        "英國卡迪夫大學"
      ],
      [
        "電子郵件",
        "148392686@qq.com"
      ],
      [
        "QQ",
        "148392686"
      ],
      [
        "通訊地址",
        "桂林市建干路12號"
      ],
      [
        "郵編",
        "541004"
      ]
    ],
    "basicEn": [
      [
        "Institution",
        "Guilin University of Technology"
      ],
      [
        "Title",
        "Lecturer"
      ],
      [
        "Gender",
        "Female"
      ],
      [
        "Ethnicity",
        "Manchu"
      ],
      [
        "Hometown",
        "Guilin, Guangxi"
      ],
      [
        "Degree",
        "Master’s"
      ],
      [
        "University",
        "Cardiff University"
      ],
      [
        "Email",
        "148392686@qq.com"
      ],
      [
        "QQ",
        "148392686"
      ],
      [
        "Address",
        "12 Jiangan Road, Guilin"
      ],
      [
        "Postal code",
        "541004"
      ]
    ],
    "sectionsZh": [
      [
        "教育背景",
        [
          "2012.09–2013.08　英国卡迪夫大学，国际规划与开发，硕士。",
          "2007.09–2012.07　华中科技大学，城乡规划学（五年制），学士。"
        ]
      ],
      [
        "科研工作",
        [
          "主持、参与国家级、省部级课题8项；发表论文十余篇，其中SCI论文4篇；参与桂林“十四五”住房发展规划等横向项目十余项。"
        ]
      ],
      [
        "教学工作",
        [
          "获省部级、校级教学奖励十余项。近五年获广西高校教师教学创新大赛一等奖1项、二等奖1项、三等奖2项（主持与参与），广西高等学校（本科）自治区级教学成果二等奖（5/20），桂林理工大学“十佳青年授课教师”等荣誉。",
          "指导学生获全国性、省部级竞赛奖项数十项；获国家级、区级大学生创新创业训练计划立项十余项；指导本科生发表知网检索省级期刊论文人次十余次。"
        ]
      ]
    ],
    "sectionsHant": [
      [
        "教育背景",
        [
          "2012.09–2013.08　英國卡迪夫大學，國際規劃與開發，碩士。",
          "2007.09–2012.07　華中科技大學，城鄉規劃學（五年制），學士。"
        ]
      ],
      [
        "科研工作",
        [
          "主持、參與國家級、省部級課題8項；發表論文十餘篇，其中SCI論文4篇；參與桂林「十四五」住房發展規劃等橫向項目十餘項。"
        ]
      ],
      [
        "教學工作",
        [
          "獲省部級、校級教學獎勵十餘項。近五年獲廣西高校教師教學創新大賽一等獎1項、二等獎1項、三等獎2項（主持與參與），廣西高等學校（本科）自治區級教學成果二等獎（5/20），桂林理工大學「十佳青年授課教師」等榮譽。",
          "指導學生獲全國性、省部級競賽獎項數十項；獲國家級、區級大學生創新創業訓練計劃立項十餘項；指導本科生發表知網檢索省級期刊論文人次十餘次。"
        ]
      ]
    ],
    "sectionsEn": [
      [
        "Education",
        [
          "Sep 2012–Aug 2013: Master’s in International Planning and Development, Cardiff University, UK.",
          "Sep 2007–Jul 2012: Bachelor’s in Urban and Rural Planning (five-year programme), Huazhong University of Science and Technology."
        ]
      ],
      [
        "Research",
        [
          "Led or participated in eight national and provincial/ministerial research projects; published more than ten papers, including four SCI-indexed papers; participated in more than ten commissioned projects, including Guilin’s 14th Five-Year Housing Development Plan."
        ]
      ],
      [
        "Teaching",
        [
          "Received more than ten provincial and university teaching awards, including first, second and third prizes in the Guangxi Higher Education Teaching Innovation Competition (one, one and two awards respectively), a second prize for Guangxi undergraduate teaching achievements (5/20), and the university’s Top Ten Young Instructors honour.",
          "Mentored students to dozens of national and provincial competition awards, more than ten national or regional undergraduate innovation and entrepreneurship projects, and more than ten undergraduate publication instances in CNKI-indexed provincial journals."
        ]
      ]
    ]
  },
  {
    "nameZh": "宾国澍",
    "nameHant": "賓國澍",
    "nameEn": "Guoshu Bin",
    "image": "assets/team/r27/bin-guoshu.webp",
    "detailImage": "assets/team/r27/bin-guoshu-sketch.webp",
    "titleZh": "讲师 · 硕士",
    "titleHant": "講師 · 碩士",
    "titleEn": "Lecturer · Master’s degree",
    "introZh": "桂林理工大学讲师，主要研究低碳城市与绿色建筑。研究涉及城市碳排放、建筑全生命周期、生态足迹及可持续发展。承担城乡规划相关教学，并长期指导数学建模和创新创业竞赛。",
    "introHant": "桂林理工大學講師，主要研究低碳城市與綠色建築。研究涉及城市碳排放、建築全生命週期、生態足跡及可持續發展。承擔城鄉規劃相關教學，並長期指導數學建模和創新創業競賽。",
    "introEn": "Lecturer at Guilin University of Technology, focusing on low-carbon cities and green buildings. His research covers urban carbon emissions, building life cycles, ecological footprints and sustainability. He teaches urban and rural planning and mentors students in mathematical modelling and innovation competitions.",
    "factsZh": [
      [
        "研究方向",
        "低碳城市"
      ],
      [
        "研究方向",
        "绿色建筑"
      ],
      [
        "最高学位",
        "硕士"
      ],
      [
        "毕业院校",
        "北京大学、滑铁卢大学"
      ]
    ],
    "factsHant": [
      [
        "研究方向",
        "低碳城市"
      ],
      [
        "研究方向",
        "綠色建築"
      ],
      [
        "最高學位",
        "碩士"
      ],
      [
        "畢業院校",
        "北京大學、滑鐵盧大學"
      ]
    ],
    "factsEn": [
      [
        "Research",
        "Low-carbon cities"
      ],
      [
        "Research",
        "Green buildings"
      ],
      [
        "Degree",
        "Master’s"
      ],
      [
        "Universities",
        "Peking University; University of Waterloo"
      ]
    ],
    "basicZh": [
      [
        "学校",
        "桂林理工大学"
      ],
      [
        "职称",
        "讲师"
      ],
      [
        "性别",
        "男"
      ],
      [
        "民族",
        "汉族"
      ],
      [
        "籍贯",
        "桂林"
      ],
      [
        "出生年月",
        "1979年5月"
      ],
      [
        "最高学位",
        "硕士"
      ],
      [
        "毕业院校",
        "北京大学、滑铁卢大学（University of Waterloo）"
      ],
      [
        "通讯地址",
        "桂林市建干路12号"
      ],
      [
        "邮编",
        "541004"
      ]
    ],
    "basicHant": [
      [
        "學校",
        "桂林理工大學"
      ],
      [
        "職稱",
        "講師"
      ],
      [
        "性別",
        "男"
      ],
      [
        "民族",
        "漢族"
      ],
      [
        "籍貫",
        "桂林"
      ],
      [
        "出生年月",
        "1979年5月"
      ],
      [
        "最高學位",
        "碩士"
      ],
      [
        "畢業院校",
        "北京大學、滑鐵盧大學（University of Waterloo）"
      ],
      [
        "通訊地址",
        "桂林市建干路12號"
      ],
      [
        "郵編",
        "541004"
      ]
    ],
    "basicEn": [
      [
        "Institution",
        "Guilin University of Technology"
      ],
      [
        "Title",
        "Lecturer"
      ],
      [
        "Gender",
        "Male"
      ],
      [
        "Ethnicity",
        "Han"
      ],
      [
        "Hometown",
        "Guilin"
      ],
      [
        "Birth date",
        "May 1979"
      ],
      [
        "Degree",
        "Master’s"
      ],
      [
        "Universities",
        "Peking University; University of Waterloo"
      ],
      [
        "Address",
        "12 Jiangan Road, Guilin"
      ],
      [
        "Postal code",
        "541004"
      ]
    ],
    "sectionsZh": [
      [
        "教授课程",
        [
          "《城乡规划学专业英语》《城市经济学》《规划布局自然基础》《城乡生态与环境规划》等。"
        ]
      ],
      [
        "竞赛指导",
        [
          "多次指导学生参加美国大学生数学建模竞赛（MCM/ICM）获奖，最高至国际二等奖。",
          "多次指导大学生创新创业及互联网+赛事，2023广西互联网+大赛银奖。"
        ]
      ],
      [
        "参与课题",
        [
          "2023广西哲学社会科学研究课题“广西城市公共空间改造提升路径研究”（23FSH018）。"
        ]
      ],
      [
        "翻译与跨学科实践",
        [
          "外国语学院特聘翻译学硕导，高级中英双语翻译，十余年笔译经验，文字总量逾500万，发表译著2部、译作20篇。",
          "《纽约时报儿童版》（中文刊名《栩栩多多》）、《风景园林》《金融市场研究》指定双语高翻。服务万豪、希尔顿、加拿大驻华使馆、教育部中外语言交流合作中心（原孔子学院）等机构；加拿大总理特鲁多两次访华期间全程负责加方笔译工作。",
          "央视电影频道（CCTV6）及多家影视公司指定高翻，字幕和剧本汉译英作品百余部，包括2022北京冬奥会、2023杭州亚运会等大赛宣传片、中华文化海外传播官方系列短片、《如懿传》、国家食药监总局等政府部门宣传片，以及CCTV6微电影、剧情短片和纪录片。"
        ]
      ]
    ],
    "sectionsHant": [
      [
        "教授課程",
        [
          "《城鄉規劃學專業英語》《城市經濟學》《規劃布局自然基礎》《城鄉生態與環境規劃》等。"
        ]
      ],
      [
        "競賽指導",
        [
          "多次指導學生參加美國大學生數學建模競賽（MCM/ICM）獲獎，最高至國際二等獎。",
          "多次指導大學生創新創業及互聯網+賽事，2023廣西互聯網+大賽銀獎。"
        ]
      ],
      [
        "參與課題",
        [
          "2023廣西哲學社會科學研究課題「廣西城市公共空間改造提升路徑研究」（23FSH018）。"
        ]
      ],
      [
        "翻譯與跨學科實踐",
        [
          "外國語學院特聘翻譯學碩導，高級中英雙語翻譯，十餘年筆譯經驗，文字總量逾500萬，發表譯著2部、譯作20篇。",
          "《紐約時報兒童版》（中文刊名《栩栩多多》）、《風景園林》《金融市場研究》指定雙語高翻。服務萬豪、希爾頓、加拿大駐華使館、教育部中外語言交流合作中心等機構；加拿大總理特魯多兩次訪華期間全程負責加方筆譯工作。",
          "央視電影頻道（CCTV6）及多家影視公司指定高翻，字幕和劇本漢譯英作品百餘部，包括北京冬奧會、杭州亞運會宣傳片、海外文化傳播短片、《如懿傳》、政府宣傳片，以及微電影、劇情短片及紀錄片。"
        ]
      ]
    ],
    "sectionsEn": [
      [
        "Teaching",
        [
          "Professional English for Urban and Rural Planning; Urban Economics; Natural Foundations of Planning and Layout; Urban and Rural Ecology and Environmental Planning, among other courses."
        ]
      ],
      [
        "Competition mentoring",
        [
          "Mentored award-winning teams in the Mathematical Contest in Modeling / Interdisciplinary Contest in Modeling (MCM/ICM), including an international second prize.",
          "Mentored innovation and entrepreneurship and Internet+ competition teams, including the 2023 Guangxi Internet+ silver award."
        ]
      ],
      [
        "Research project",
        [
          "2023 Guangxi Philosophy and Social Science project: Research on pathways for upgrading urban public spaces in Guangxi (23FSH018)."
        ]
      ],
      [
        "Translation and interdisciplinary practice",
        [
          "Appointed master’s supervisor in translation at the School of Foreign Languages; senior Chinese–English translator with over a decade of experience, more than five million words, two translated books and twenty translated works.",
          "Designated bilingual translator for the New York Times for Kids Chinese edition, Landscape Architecture and Financial Market Research; served Marriott, Hilton, the Canadian Embassy and the Ministry of Education’s Center for Language Education and Cooperation, including Canadian-side written translation during two visits to China by Prime Minister Trudeau.",
          "Designated translator for CCTV6 and film companies, with over one hundred Chinese-to-English subtitle and script projects, including the 2022 Beijing Winter Olympics and 2023 Hangzhou Asian Games promotional films, cultural shorts, Ruyi’s Royal Love in the Palace, government promotional films, microfilms, narrative shorts and documentaries."
        ]
      ]
    ],
    "papersZh": [
      "Can Cui, Bofeng Cai, Guoshu Bin, Zhen Wang. (2020). Decennary spatial pattern changes and scaling effects of CO₂ emissions of urban agglomerations in China. Cities, 105, 102818.",
      "Cui Can, Wang Zhen, Bin Guoshu. (2019). Life-cycle CO₂ emissions and their driving factors in construction sector in China. Chinese Geographical Science, 29(2), 293–305.",
      "Zhen Wang, Liyuan Wei, Beibei Niu, Yong Liu, Guoshu Bin. (2017). Controlling sectors’ embedded carbon emissions through supply chains: A perspective of power-of-pull approach. Applied Energy, 206, 1544–1551.",
      "Bin, G., & Parker, P. (2012). Measuring buildings for sustainability: Comparing the initial and retrofit ecological footprint of a century home – the REEP House. Applied Energy, 93, 24–32.",
      "毛锋、宾国澍、肖劲松（2005）。生态足迹与区域可持续发展评价。地域研究与开发，24(5)，42–47。"
    ],
    "papersHant": [
      "Can Cui, Bofeng Cai, Guoshu Bin, Zhen Wang. (2020). Decennary spatial pattern changes and scaling effects of CO₂ emissions of urban agglomerations in China. Cities, 105, 102818.",
      "Cui Can, Wang Zhen, Bin Guoshu. (2019). Life-cycle CO₂ emissions and their driving factors in construction sector in China. Chinese Geographical Science, 29(2), 293–305.",
      "Zhen Wang, Liyuan Wei, Beibei Niu, Yong Liu, Guoshu Bin. (2017). Controlling sectors’ embedded carbon emissions through supply chains: A perspective of power-of-pull approach. Applied Energy, 206, 1544–1551.",
      "Bin, G., & Parker, P. (2012). Measuring buildings for sustainability: Comparing the initial and retrofit ecological footprint of a century home – the REEP House. Applied Energy, 93, 24–32.",
      "毛鋒、賓國澍、肖勁松（2005）。生態足跡與區域可持續發展評價。地域研究與開發，24(5)，42–47。"
    ],
    "papersEn": [
      "Can Cui, Bofeng Cai, Guoshu Bin, Zhen Wang. (2020). Decennary spatial pattern changes and scaling effects of CO₂ emissions of urban agglomerations in China. Cities, 105, 102818.",
      "Cui Can, Wang Zhen, Bin Guoshu. (2019). Life-cycle CO₂ emissions and their driving factors in construction sector in China. Chinese Geographical Science, 29(2), 293–305.",
      "Zhen Wang, Liyuan Wei, Beibei Niu, Yong Liu, Guoshu Bin. (2017). Controlling sectors’ embedded carbon emissions through supply chains: A perspective of power-of-pull approach. Applied Energy, 206, 1544–1551.",
      "Bin, G., & Parker, P. (2012). Measuring buildings for sustainability: Comparing the initial and retrofit ecological footprint of a century home – the REEP House. Applied Energy, 93, 24–32.",
      "Mao Feng, Bin Guoshu, Xiao Jinsong (2005). Ecological footprint and regional sustainable development evaluation [in Chinese]. Areal Research and Development, 24(5), 42–47."
    ]
  }
];
const directionShowcases = [
  {
    index:'01',
    slug:'urban-design',
    titleZh:'城市设计',
    titleEn:'Urban Design',
    kicker:'URBAN DESIGN',
    image:'assets/directions/01-urban-design-v2.webp',
    accent:'#c9dc76',
    descZh:'聚焦城市空间结构、形态演变与场所更新，从街区、公共空间到城市网络，探索设计策略与空间治理的协同。',
    descEn:'Focusing on urban structure, morphological transformation and place renewal, from blocks and public spaces to citywide networks.',
    keywordsZh:['空间结构','城市更新','场所营造','设计策略'],
    keywordsEn:['Urban Structure','Urban Renewal','Place Making','Design Strategy']
  },
  {
    index:'02',
    slug:'public-space-healing',
    titleZh:'城市公共空间与疗愈环境',
    titleEn:'Urban Public Space & Healing Environments',
    kicker:'PUBLIC SPACE / HEALING',
    image:'assets/directions/02-public-space-healing-v2.webp',
    accent:'#b8d6c9',
    descZh:'关注公共空间的感知、行为与恢复性效应，通过生理反馈、环境评价与循证设计，营造支持情绪调节和日常交往的疗愈场所。',
    descEn:'Studying perception, behavior and restorative effects in public space through physiological feedback, environmental evaluation and evidence-based design.',
    keywordsZh:['恢复性环境','环境感知','行为观察','循证设计'],
    keywordsEn:['Restorative Environment','Environmental Perception','Behavior Observation','Evidence-Based Design']
  },
  {
    index:'03',
    slug:'ecological-garden-city',
    titleZh:'生态园林城市',
    titleEn:'Ecological Garden City',
    kicker:'ECOLOGICAL LANDSCAPE CITY',
    image:'assets/directions/03-ecological-garden-city-v2.webp',
    accent:'#98b96d',
    descZh:'面向山水城市与生态文明建设，研究蓝绿网络、生态修复、园林文化与低碳空间的协同转化，探索城市自然系统与公共生活的共生路径。',
    descEn:'Exploring blue-green networks, ecological restoration, garden culture and low-carbon space for symbiosis between urban natural systems and public life.',
    keywordsZh:['蓝绿网络','生态修复','园林文化','低碳韧性'],
    keywordsEn:['Blue-Green Network','Ecological Restoration','Garden Culture','Low-Carbon Resilience']
  }
];
const paperWall = document.getElementById('paperWall');
const paperCount = document.getElementById('paperCount');
const themeFilters = document.getElementById('themeFilters');
const yearFilters = document.getElementById('yearFilters');
const searchInput = document.getElementById('searchInput');
const searchForm = document.getElementById('searchForm');
const clearSearchButton = document.getElementById('clearSearch');
const searchSubmitButton = document.getElementById('searchSubmit');
const searchIconButton = document.getElementById('searchIconButton');
const searchFeedback = document.getElementById('searchFeedback');
const langToggle = document.getElementById('langToggle');
const langCurrent = document.getElementById('langCurrent');
const languagePrimary = document.getElementById('languagePrimary');
const languageGrid = document.getElementById('languageGrid');
const languageSearchForm = document.getElementById('languageSearchForm');
const languageSearchInput = document.getElementById('languageSearchInput');
const clearLanguageSearch = document.getElementById('clearLanguageSearch');
const languageSearchFeedback = document.getElementById('languageSearchFeedback');
const primaryLanguageLabel = document.getElementById('primaryLanguageLabel');
const moreLanguageLabel = document.getElementById('moreLanguageLabel');
const allLanguageLabel = document.getElementById('allLanguageLabel');
const allLanguageGrid = document.getElementById('allLanguageGrid');
const translationEngineNote = document.getElementById('translationEngineNote');
const translationToast = document.getElementById('translationToast');
let languageQuery = '';
const bgMusic = document.getElementById('bgMusic');
const musicToggle = document.getElementById('musicToggle');
let musicEnabled = true;
let musicFadeFrame = null;
let musicLoopFadeStarted = false;
const MUSIC_VOLUME = 0.34;
const MUSIC_LOOP_FADE_SECONDS = 3;

function t(key){ return staticText[lang]?.[key] || staticText.en[key] || key; }
function usesChineseContent(){ return lang === 'zh' || lang === 'zh-Hant'; }
function usesTraditionalContent(){ return lang === 'zh-Hant'; }
function textByLang(obj, prefix){ return obj[prefix + (usesChineseContent() ? 'Zh' : 'En')] || ''; }
function currentLanguageOption(){ return LANGUAGE_OPTIONS.find(item => item.code === lang) || LANGUAGE_OPTIONS[0]; }

function updateLanguageButton(){
  if (activeGlobalLanguage) {
    const globalOption = ALL_GOOGLE_LANGUAGE_OPTIONS.find(item => item.code === activeGlobalLanguage);
    if (globalOption) {
      langCurrent.innerHTML = `<strong>${languageCodeBadge(globalOption.code)}</strong><span class="lang-main-hint">${globalOption.native}</span>`;
      langToggle.setAttribute('aria-label', `${t('languageTitle')}: ${globalOption.native}`);
      return;
    }
  }
  const option = currentLanguageOption();
  if (lang === 'zh') {
    langCurrent.innerHTML = '<strong>简</strong><span class="lang-main-hint">繁 / EN</span>';
  } else if (lang === 'zh-Hant') {
    langCurrent.innerHTML = '<strong>繁</strong><span class="lang-main-hint">简 / EN</span>';
  } else if (lang === 'en') {
    langCurrent.innerHTML = '<strong>EN</strong><span class="lang-main-hint">简 / 繁</span>';
  } else {
    langCurrent.innerHTML = `<strong>${option.short}</strong><span class="lang-main-hint">简 / 繁 / EN</span>`;
  }
  langToggle.setAttribute('aria-label', `${t('languageTitle')}: ${option.native}`);
}

function normalizeLanguageText(value){
  return String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[\s\-_/]+/g, ' ')
    .trim();
}

function languageMatches(option, query){
  if (!query) return true;
  const haystack = normalizeLanguageText([option.native, option.english, option.aliases, option.code, option.short].join(' '));
  return normalizeLanguageText(query).split(' ').filter(Boolean).every(token => haystack.includes(token));
}

const BUILT_IN_GOOGLE_CODES = new Set(['zh','zh-CN','zh-TW','zh-Hant','en','de','fr','it','ru','vi','ar','ja','ko']);

function safeLanguageDisplayName(code, locale, fallback){
  try {
    const display = new Intl.DisplayNames([locale], {type:'language'});
    return display.of(code) || fallback;
  } catch (error) {
    return fallback;
  }
}

function expandedGoogleLanguage(option){
  const displayCode = option.code === 'zh-CN' ? 'zh-Hans' : option.code === 'zh-TW' ? 'zh-Hant' : option.code;
  return {
    ...option,
    chinese: safeLanguageDisplayName(displayCode, 'zh-CN', option.english),
    native: safeLanguageDisplayName(displayCode, displayCode, option.english)
  };
}

const ALL_GOOGLE_LANGUAGE_OPTIONS = GOOGLE_TRANSLATE_LANGUAGES.map(expandedGoogleLanguage);
const GOOGLE_LANGUAGE_OPTIONS = ALL_GOOGLE_LANGUAGE_OPTIONS.filter(option => !BUILT_IN_GOOGLE_CODES.has(option.code));
const RTL_LANGUAGE_CODES = new Set(['ar','dv','fa','he','iw','ku','ckb','ps','sd','ug','ur','yi','pa-Arab','ms-Arab']);

function languageCodeBadge(code){
  const clean = String(code).split('-')[0];
  return clean.length <= 3 ? clean.toUpperCase() : clean.slice(0,3).toUpperCase();
}

function isRightToLeftLanguage(code){
  return RTL_LANGUAGE_CODES.has(code) || /-Arab$/i.test(code);
}

function applyDocumentLanguage(code){
  const htmlCode = code === 'zh-CN' ? 'zh-Hans' : code === 'zh-TW' ? 'zh-Hant' : code;
  const rtl = isRightToLeftLanguage(code);
  document.documentElement.lang = htmlCode;
  document.documentElement.dir = rtl ? 'rtl' : 'ltr';
  document.body.classList.toggle('is-rtl', rtl);
}

function googleLanguageMatches(option, query){
  if (!query) return true;
  const haystack = normalizeLanguageText([option.native, option.chinese, option.english, option.code].join(' '));
  return normalizeLanguageText(query).split(' ').filter(Boolean).every(token => haystack.includes(token));
}

function showTranslationToast(message, duration=2600){
  window.clearTimeout(translationToastTimer);
  translationToast.textContent = message;
  translationToast.classList.add('show');
  translationToastTimer = window.setTimeout(() => translationToast.classList.remove('show'), duration);
}

function writeGoogleTranslationCookie(code){
  const value = code ? `/zh-CN/${code}` : '';
  const expires = code ? '' : ';expires=Thu, 01 Jan 1970 00:00:00 GMT';
  document.cookie = `googtrans=${value};path=/${expires};SameSite=Lax`;
  if (location.hostname && location.hostname.includes('.')) {
    document.cookie = `googtrans=${value};path=/;domain=.${location.hostname}${expires};SameSite=Lax`;
  }
}

window.googleTranslateElementInit = function(){
  if (!window.google?.translate?.TranslateElement) return;
  const includedLanguages = GOOGLE_TRANSLATE_LANGUAGES.map(item => item.code).join(',');
  new google.translate.TranslateElement({
    pageLanguage:'zh-CN',
    includedLanguages,
    autoDisplay:false,
    multilanguagePage:true
  }, 'google_translate_element');
};

function ensureGoogleTranslateEngine(){
  if (document.querySelector('.goog-te-combo')) return Promise.resolve();
  if (googleTranslateLoadPromise) return googleTranslateLoadPromise;
  googleTranslateLoadPromise = new Promise((resolve, reject) => {
    const existing = document.getElementById('google-translate-engine-script');
    const started = Date.now();
    const waitForCombo = () => {
      if (document.querySelector('.goog-te-combo')) return resolve();
      if (Date.now() - started > 12000) return reject(new Error('Google Translate timeout'));
      window.setTimeout(waitForCombo, 120);
    };
    if (!existing) {
      const script = document.createElement('script');
      script.id = 'google-translate-engine-script';
      script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.async = true;
      script.onerror = () => reject(new Error('Google Translate failed to load'));
      document.head.appendChild(script);
    }
    waitForCombo();
  }).catch(error => {
    googleTranslateLoadPromise = null;
    throw error;
  });
  return googleTranslateLoadPromise;
}

async function applyInPageGoogleTranslation(code){
  const option = ALL_GOOGLE_LANGUAGE_OPTIONS.find(item => item.code === code);
  if (!option) return;
  if (activeGlobalLanguage === code) {
    closeSheet('languageSheet');
    return;
  }
  if (activeGlobalLanguage && activeGlobalLanguage !== code) {
    activeGlobalLanguage = code;
    hclSafeStorage.setItem('hcl-global-language', code);
    writeGoogleTranslationCookie(code);
    window.location.reload();
    return;
  }
  lang = 'zh';
  data = window.SITE_DATA;
  hclSafeStorage.setItem('hcl-language', 'zh');
  themeFilter = zhText.all;
  yearFilter = zhText.all;
  activeGlobalLanguage = code;
  hclSafeStorage.setItem('hcl-global-language', code);
  writeGoogleTranslationCookie(code);
  applyDocumentLanguage(code);
  applyStaticText();
  applyDocumentLanguage(code);
  renderProfile();
  renderHealingNews();
  renderNewsPortal();
  renderBuiltProjects();
  renderTeam();
  renderAchievementSheet();
  renderFilters();
  renderWall();
  closeSheet('languageSheet');
  langToggle.setAttribute('aria-expanded','false');
  showTranslationToast(`${t('translating')} · ${option.native}` , 12000);
  try {
    await ensureGoogleTranslateEngine();
    const combo = document.querySelector('.goog-te-combo');
    const optionExists = [...combo.options].some(item => item.value === code);
    if (!optionExists) throw new Error(`Unsupported translation option: ${code}`);
    combo.value = code;
    combo.dispatchEvent(new Event('change', {bubbles:true}));
    applyDocumentLanguage(code);
    window.setTimeout(() => showTranslationToast(`${t('translationReady')} · ${option.native}`), 850);
  } catch (error) {
    showTranslationToast(t('translationFailed'), 4800);
  }
}

function renderLanguageSelector(){
  const makeButton = option => `
    <button class="language-option ${option.primary ? 'primary' : ''} ${!activeGlobalLanguage && option.code === lang ? 'active' : ''}" type="button" data-language="${option.code}" lang="${option.htmlLang}" ${option.rtl ? 'dir="rtl"' : ''}>
      <span class="language-badge">${option.short}</span>
      <span class="language-copy"><b>${option.native}</b><small>${option.english}</small></span>
      <i>${option.code === lang ? '✓' : '›'}</i>
    </button>`;
  const makeGoogleButton = option => `
    <button class="language-option global ${option.code === activeGlobalLanguage ? 'active' : ''}" type="button" data-global-language="${option.code}" lang="${option.code}" ${isRightToLeftLanguage(option.code) ? 'dir="rtl"' : ''}>
      <span class="language-badge">${languageCodeBadge(option.code)}</span>
      <span class="language-copy"><b>${option.native}</b><small>${option.chinese} · ${option.english}</small></span>
      <i>${option.code === activeGlobalLanguage ? '✓' : '›'}</i>
    </button>`;

  const matched = LANGUAGE_OPTIONS.filter(option => languageMatches(option, languageQuery));
  const primary = matched.filter(item => item.primary);
  const secondary = matched.filter(item => !item.primary);
  const googleMatches = GOOGLE_LANGUAGE_OPTIONS.filter(option => googleLanguageMatches(option, languageQuery));

  languagePrimary.innerHTML = primary.map(makeButton).join('');
  languageGrid.innerHTML = secondary.map(makeButton).join('');
  allLanguageGrid.innerHTML = googleMatches.map(makeGoogleButton).join('');

  primaryLanguageLabel.hidden = primary.length === 0;
  moreLanguageLabel.hidden = secondary.length === 0;
  allLanguageLabel.hidden = googleMatches.length === 0;
  translationEngineNote.hidden = googleMatches.length === 0;

  const totalMatches = matched.length + googleMatches.length;
  if (!totalMatches) {
    languageGrid.innerHTML = `<div class="language-empty">${t('languageNoResults')}</div>`;
    moreLanguageLabel.hidden = true;
    allLanguageLabel.hidden = true;
    translationEngineNote.hidden = true;
  }
  languageSearchFeedback.innerHTML = `<strong>${totalMatches}</strong> ${t('languageSearchCount')}`;
  clearLanguageSearch.hidden = !languageQuery;
}

function applyStaticText(){
  document.querySelectorAll('[data-i18n]').forEach(el=>{
    const key = el.dataset.i18n;
    if (el.tagName === 'INPUT') {
      el.placeholder = t(key);
    } else {
      el.innerHTML = t(key);
    }
  });
  searchInput.placeholder = t('searchPlaceholder');
  searchSubmitButton.textContent = t('searchAction');
  searchInput.setAttribute('aria-label', t('searchAria'));
  searchIconButton.setAttribute('aria-label', t('searchAction'));
  clearSearchButton.setAttribute('aria-label', t('clearSearch'));
  languageSearchInput.placeholder = t('languageSearchPlaceholder');
  languageSearchInput.setAttribute('aria-label', t('languageSearchAria'));
  languageSearchForm.querySelector('.language-search-icon').setAttribute('aria-label', t('languageSearchAria'));
  clearLanguageSearch.setAttribute('aria-label', t('clearSearch'));
  const option = currentLanguageOption();
  document.documentElement.lang = option.htmlLang;
  document.documentElement.dir = option.rtl ? 'rtl' : 'ltr';
  document.body.classList.toggle('is-rtl', Boolean(option.rtl));
  updateLanguageButton();
  renderLanguageSelector();
  updateMusicButton();
}

function renderProfile(){
  const p = data.profile;
  if (heroLead) heroLead.textContent = textByLang(p, 'headline');
  if (miniName) miniName.textContent = usesChineseContent() ? p.nameZh : p.nameEn;
  if (miniTitle) miniTitle.textContent = textByLang(p, 'title');
  if (aboutDesc) aboutDesc.textContent = textByLang(p, 'intro');
  if (profileName) profileName.textContent = usesChineseContent() ? p.nameZh : p.nameEn;
  if (profileIntro) profileIntro.textContent = textByLang(p, 'intro');
  if (miniFacts) miniFacts.innerHTML = p.miniFacts.map(item=>`<div class="cell"><small>${usesChineseContent()?item.zh:item.en}</small><b>${usesChineseContent()?item.valueZh:item.valueEn}</b></div>`).join('');
  profileFullName.textContent = usesChineseContent() ? p.nameZh : p.nameEn;
  profileFullIntro.textContent = textByLang(p, 'intro');
  profileFullFacts.innerHTML = p.miniFacts.map(item=>`<div><small>${usesChineseContent()?item.zh:item.en}</small><b>${usesChineseContent()?item.valueZh:item.valueEn}</b></div>`).join('');
  document.getElementById('eduText').textContent = usesChineseContent() ? p.educationZh : p.educationEn;
  document.getElementById('researchAreaText').textContent = usesChineseContent() ? p.researchAreasZh : p.researchAreasEn;
  document.getElementById('basicInfoGrid').innerHTML = p.basicInfo.map(item=>`<div class="item"><small>${usesChineseContent()?item.labelZh:item.labelEn}</small><b>${usesChineseContent()?item.valueZh:item.valueEn}</b></div>`).join('');
}

function renderHealingNews(){
  const chinese = usesChineseContent();
  profileResearchGrid.innerHTML = directionShowcases.map((item,index)=>`
    <article class="news-card research-direction-card" data-direction="${index}" role="button" tabindex="0" aria-label="${chinese?'打开研究方向：':'Open research direction: '}${chinese?item.titleZh:item.titleEn}" style="--news-accent:${item.accent}">
      <figure class="news-card-media">
        <img src="${item.image}" alt="${chinese?item.titleZh:item.titleEn}" loading="${index===0?'eager':'lazy'}" decoding="async">
        <span>${item.kicker}</span>
      </figure>
      <div class="news-card-copy">
        <div class="news-card-meta"><b>ABOUT THE LAB</b><i>${item.index} / 03</i></div>
        <small>${chinese?'主要研究方向':'MAJOR RESEARCH DIRECTION'}</small>
        <h3>${chinese?item.titleZh:item.titleEn}</h3>
        <p>${chinese?item.descZh:item.descEn}</p>
        <div class="news-card-foot"><span>${chinese?'进入方向展示':'OPEN DIRECTION STORY'}</span><i aria-hidden="true">↗</i></div>
      </div>
    </article>
  `).join('');
}

let activePortalTab = 'healing';

function localizedPortalValue(item,field){
  if (usesTraditionalContent()) return item[`${field}Hant`] || item[`${field}Zh`] || '';
  if (usesChineseContent()) return item[`${field}Zh`] || '';
  return item[`${field}En`] || '';
}

function openPortalItem(item){
  if (!item?.action) return;
  if (item.action.type === 'project') openBuiltProject(item.action.target);
  if (item.action.type === 'paper') openReader(item.action.target);
  if (item.action.type === 'profile') openPersonalProfile(item.action.section || 'top');
  if (item.action.type === 'update') openHealingUpdate(item.action.target);
  if (item.action.type === 'section') {
    document.getElementById(item.action.target)?.scrollIntoView({behavior:'smooth',block:'start'});
  }
}

function renderNewsPortal({animate=false}={}){
  if (!newsPortalContent) return;
  const items = portalStreams[activePortalTab] || [];
  const featured = items[0];
  if (!featured) return;
  if (animate) newsPortalContent.classList.add('is-switching');
  newsPortalContent.innerHTML = `
    <button class="news-portal-feature" type="button" data-portal-index="0">
      <figure>
        <img src="${featured.image}" alt="${localizedPortalValue(featured,'title')}" loading="eager" decoding="async">
      </figure>
      <div class="news-portal-feature-copy">
        <small>${activePortalTab === 'healing' ? 'HEALING NEWS' : 'TEAM UPDATES'}</small>
        <h3>${localizedPortalValue(featured,'title')}</h3>
        <p>${localizedPortalValue(featured,'summary')}</p>
        <footer>
          <span aria-hidden="true">◷</span>
          <time datetime="${featured.date.replaceAll('.','-')}">${featured.date}</time>
          <b>${t('portalMore')} <i aria-hidden="true">↗</i></b>
        </footer>
      </div>
    </button>
    <div class="news-portal-list">
      ${items.slice(1).map((item,index)=>`
        <button class="news-portal-list-item" type="button" data-portal-index="${index+1}">
          <i aria-hidden="true">›</i>
          <span>${localizedPortalValue(item,'title')}</span>
          <time datetime="${item.date.replaceAll('.','-')}">${item.date}</time>
        </button>
      `).join('')}
    </div>
  `;
  newsPortalTabs.forEach(tab=>{
    const selected = tab.dataset.portalTab === activePortalTab;
    tab.classList.toggle('active',selected);
    tab.setAttribute('aria-selected',selected ? 'true' : 'false');
  });
  if (animate) {
    requestAnimationFrame(()=>requestAnimationFrame(()=>newsPortalContent.classList.remove('is-switching')));
  }
}

newsPortalTabs.forEach(tab=>tab.addEventListener('click',()=>{
  if (activePortalTab === tab.dataset.portalTab) return;
  activePortalTab = tab.dataset.portalTab;
  renderNewsPortal({animate:true});
}));
newsPortalContent?.addEventListener('click',event=>{
  const target = event.target.closest('[data-portal-index]');
  if (!target) return;
  openPortalItem((portalStreams[activePortalTab] || [])[Number(target.dataset.portalIndex)]);
});

let librarySlideIndex = 0;
let libraryAutoTimer = null;
let libraryTouchStartX = 0;
let libraryWasSwiped = false;

function setLibrarySlide(index,{animate=true,restart=true}={}){
  if (!librarySlides.length) return;
  librarySlideIndex = (index+librarySlides.length)%librarySlides.length;
  libraryTrack.style.transition = animate ? 'transform .72s cubic-bezier(.22,.78,.26,1)' : 'none';
  libraryTrack.style.transform = `translate3d(${-librarySlideIndex*100}%,0,0)`;
  librarySlides.forEach((slide,slideIndex)=>slide.classList.toggle('is-active',slideIndex===librarySlideIndex));
  libraryHistoryItems.forEach((item,itemIndex)=>{
    const active = itemIndex===librarySlideIndex;
    item.classList.toggle('is-active',active);
    item.setAttribute('aria-current',active?'true':'false');
  });
  [...libraryDots.children].forEach((dot,dotIndex)=>{
    const active = dotIndex===librarySlideIndex;
    dot.classList.toggle('active',active);
    dot.setAttribute('aria-current',active?'true':'false');
  });
  if (restart) startLibraryAutoplay();
}

function stopLibraryAutoplay(){
  if (libraryAutoTimer) window.clearInterval(libraryAutoTimer);
  libraryAutoTimer = null;
}

function startLibraryAutoplay(){
  stopLibraryAutoplay();
  if (prefersReducedMotion() || document.hidden || !librarySlides.length || !document.getElementById('brandStory').hidden) return;
  libraryAutoTimer = window.setInterval(()=>setLibrarySlide(librarySlideIndex+1,{restart:false}),4300);
}

function setupLibraryCarousel(){
  if (!libraryCarousel || !librarySlides.length) return;
  libraryDots.innerHTML = librarySlides.map((_,index)=>`<button type="button" aria-label="${usesChineseContent()?`查看第${index+1}项`:`View item ${index+1}`}"></button>`).join('');
  [...libraryDots.children].forEach((dot,index)=>dot.addEventListener('click',()=>setLibrarySlide(index)));
  libraryPrev.addEventListener('click',()=>setLibrarySlide(librarySlideIndex-1));
  libraryNext.addEventListener('click',()=>setLibrarySlide(librarySlideIndex+1));
  libraryHistoryItems.forEach(item=>item.addEventListener('click',()=>{
    setLibrarySlide(Number(item.dataset.libraryHistoryIndex));
    libraryCarousel.scrollIntoView({behavior:'smooth',block:'center'});
  }));
  libraryCarousel.addEventListener('mouseenter',stopLibraryAutoplay);
  libraryCarousel.addEventListener('mouseleave',startLibraryAutoplay);
  libraryCarousel.addEventListener('focusin',stopLibraryAutoplay);
  libraryCarousel.addEventListener('focusout',event=>{
    if (!libraryCarousel.contains(event.relatedTarget)) startLibraryAutoplay();
  });
  libraryCarousel.addEventListener('touchstart',event=>{
    libraryTouchStartX = event.touches[0]?.clientX || 0;
    libraryWasSwiped = false;
    stopLibraryAutoplay();
  },{passive:true});
  libraryCarousel.addEventListener('touchend',event=>{
    const endX = event.changedTouches[0]?.clientX || libraryTouchStartX;
    const delta = endX-libraryTouchStartX;
    if (Math.abs(delta)>42) {
      libraryWasSwiped = true;
      setLibrarySlide(librarySlideIndex+(delta<0?1:-1));
      window.setTimeout(()=>{ libraryWasSwiped = false; },320);
    }
    else startLibraryAutoplay();
  },{passive:true});
  const openLibrarySlide = slide=>{
    if (libraryWasSwiped) return;
    if (slide.dataset.libraryType === 'paper') openReader(slide.dataset.libraryTarget);
    if (slide.dataset.libraryType === 'project') openBuiltProject(slide.dataset.libraryTarget);
    if (slide.dataset.libraryType === 'update') openHealingUpdate(slide.dataset.libraryTarget);
  };
  librarySlides.forEach(slide=>{
    slide.addEventListener('click',()=>openLibrarySlide(slide));
    slide.addEventListener('keydown',event=>{
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      openLibrarySlide(slide);
    });
  });
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) stopLibraryAutoplay();
    else if (brandStory.hidden) startLibraryAutoplay();
  });
  setLibrarySlide(0,{animate:false,restart:false});
}

function localizedProjectValue(project,field){
  if (usesTraditionalContent()) return project[`${field}Hant`] || project[`${field}Zh`];
  if (usesChineseContent()) return project[`${field}Zh`];
  return project[`${field}En`];
}

function projectCardMarkup(project,index){
  return `
    <article class="built-project-card" data-project-slug="${project.slug}" role="button" tabindex="0" aria-label="${usesChineseContent()?'查看项目：':'View project: '}${localizedProjectValue(project,'title')}">
      <figure class="built-project-cover">
        <img src="${project.coverImage || project.images[0]}" alt="${localizedProjectValue(project,'title')}" loading="${index===0?'eager':'lazy'}" decoding="async">
        <div class="built-project-cover-top">
          <span>${localizedProjectValue(project,'tag')}</span>
          <time class="r29-card-year">${projectEditorialData[project.slug]?.year||''}</time>
        </div>
      </figure>
      <div class="built-project-copy">
        <h3><span>${localizedProjectValue(project,'title')}</span></h3>
        <p>${localizedProjectValue(project,'desc')}</p>
        <div><span>${usesChineseContent()?'查看完整项目':'VIEW FULL PROJECT'}</span><i aria-hidden="true">↗</i></div>
      </div>
    </article>
  `;
}

function wireProjectCards(container){
  container.querySelectorAll('.built-project-card').forEach(card=>{
    const open = ()=>openBuiltProject(card.dataset.projectSlug);
    card.addEventListener('click',open);
    card.addEventListener('keydown',event=>{
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      open();
    });
  });
}

const r29ProjectState={query:'',category:'all',year:'all'};
const r29ProjectGroups={
  'ronghu-landscape':['landscape','waterfront'],
  'feifeng-pet-healing-classroom':['campus','design'],
  'feifeng-pet-healing-classroom-progress':['campus','implementation'],
  'suoluo-secret-xiangshan':['landscape','ecology'],
  'pixel-oasis':['competition','landscape'],
  'biophilic-micro-landscape':['workshop','campus'],
  'qingchen-house-pet-healing-classroom':['competition','campus'],
  'digitalfutures-he-jiyun':['workshop','competition'],
  'digitalfutures-huang-tianzhilei':['workshop','competition']
};
const r29CategoryLabels={
  all:['全部','全部','All'],
  landscape:['景观设计','景觀設計','Landscape'],
  campus:['校园疗愈','校園療癒','Campus healing'],
  ecology:['生态文旅','生態文旅','Ecotourism'],
  competition:['竞赛项目','競賽項目','Competition'],
  workshop:['教学工作坊','教學工作坊','Teaching workshop']
};
function r29Locale(zh,hant,en){return usesTraditionalContent()?hant:usesChineseContent()?zh:en;}
function r29ProjectFilter(project){
  const info=projectEditorialData[project.slug]||{};
  const groups=r29ProjectGroups[project.slug]||[];
  const hay=normalizeSearchText([project.titleZh,project.titleHant,project.titleEn,project.descZh,project.descHant,project.descEn,project.tagZh,project.tagEn,info.locationZh,info.locationHant,info.locationEn,info.teamZh,info.teamHant,info.teamEn,info.year,groups.map(g=>r29CategoryLabels[g]?.join(' ')||g),...(info.sectionsZh||[]).map(s=>s.title+' '+s.body)].join(' '));
  return (r29ProjectState.category==='all'||groups.includes(r29ProjectState.category))&&(r29ProjectState.year==='all'||info.year===r29ProjectState.year)&&getSearchTokens(r29ProjectState.query).every(t=>hay.includes(t));
}
function r29RenderProjectFilters(total,matched){
  const search=document.getElementById('r29ProjectQuery'), clear=document.getElementById('r29ProjectClear');
  search.placeholder=r29Locale('搜索项目名称、地点或关键词','搜尋專案名稱、地點或關鍵詞','Search project, location or keywords');
  clear.hidden=!r29ProjectState.query;
  const categories=document.getElementById('r29ProjectCategories'),years=document.getElementById('r29ProjectYears');
  const options=Object.keys(r29CategoryLabels);
  categories.innerHTML=options.map(k=>`<button type="button" data-project-category="${k}" class="chip ${r29ProjectState.category===k?'active':''}" aria-pressed="${r29ProjectState.category===k}">${r29Locale(...r29CategoryLabels[k])}</button>`).join('');
  const available=[...new Set([...builtProjects,...competitionProjects].map(p=>projectEditorialData[p.slug]?.year).filter(Boolean))].sort().reverse();
  years.innerHTML=['all',...available].map(k=>`<button type="button" data-project-year="${k}" class="chip ${r29ProjectState.year===k?'active':''}" aria-pressed="${r29ProjectState.year===k}">${k==='all'?r29Locale('全部','全部','All'):k}</button>`).join('');
  const active=r29ProjectState.query||r29ProjectState.category!=='all'||r29ProjectState.year!=='all';
  document.getElementById('r29ProjectFeedback').innerHTML=active?r29Locale(`找到 <strong>${matched}</strong> 个项目，共 ${total} 个。`,`找到 <strong>${matched}</strong> 個專案，共 ${total} 個。`,`<strong>${matched}</strong> of ${total} projects.`):r29Locale(`共收录 <strong>${total}</strong> 个项目，可按名称、地点、类型或年份检索。`,`共收錄 <strong>${total}</strong> 個專案，可按名稱、地點、類型或年份檢索。`,`<strong>${total}</strong> projects. Search by name, location, type or year.`);
  document.getElementById('r29ProjectCount').textContent=String(total).padStart(2,'0');
}
function r29ResetProjects(){
  Object.assign(r29ProjectState,{query:'',category:'all',year:'all'});
  document.getElementById('r29ProjectQuery').value='';
  renderBuiltProjects();
}
function r29BindProjectFilters(){
  const form=document.getElementById('r29ProjectSearch'),input=document.getElementById('r29ProjectQuery');
  const search=()=>{r29ProjectState.query=input.value.trim();renderBuiltProjects();};
  form.addEventListener('submit',e=>{e.preventDefault();search();});
  input.addEventListener('input',search);
  document.getElementById('r29ProjectClear').addEventListener('click',()=>{input.value='';search();input.focus();});
  document.getElementById('r29ProjectCategories').addEventListener('click',e=>{const b=e.target.closest('[data-project-category]');if(b){r29ProjectState.category=b.dataset.projectCategory;renderBuiltProjects();document.querySelector('[data-project-category="'+r29ProjectState.category+'"]')?.focus({preventScroll:true});}});
  document.getElementById('r29ProjectYears').addEventListener('click',e=>{const b=e.target.closest('[data-project-year]');if(b){r29ProjectState.year=b.dataset.projectYear;renderBuiltProjects();document.querySelector('[data-project-year="'+r29ProjectState.year+'"]')?.focus({preventScroll:true});}});
}

function renderBuiltProjects(){
  const built=builtProjects.filter(r29ProjectFilter), competition=competitionProjects.filter(r29ProjectFilter);
  const total=builtProjects.length+competitionProjects.length;
  const head=competitionProjectsGrid.previousElementSibling;
  builtProjectsGrid.innerHTML=built.map(projectCardMarkup).join('');
  competitionProjectsGrid.innerHTML=competition.map(projectCardMarkup).join('');
  builtProjectsGrid.hidden=!built.length;
  competitionProjectsGrid.hidden=!competition.length;
  head.hidden=!competition.length;
  const empty=document.getElementById('r29ProjectEmpty');
  empty.hidden=Boolean(built.length+competition.length);
  if(!empty.hidden){empty.innerHTML=`<b>${r29Locale('没有找到匹配项目','沒有找到符合條件的專案','No matching projects')}</b><p>${r29Locale('尝试更换关键词或筛选条件。','嘗試更換關鍵詞或篩選條件。','Try another keyword or filter.')}</p><button type="button">${r29Locale('清除搜索与筛选','清除搜尋與篩選','Clear search and filters')}</button>`;empty.querySelector('button').addEventListener('click',r29ResetProjects);}
  r29RenderProjectFilters(total,built.length+competition.length);
  wireProjectCards(builtProjectsGrid);
  wireProjectCards(competitionProjectsGrid);
}

function localizedUpdateField(item,key){
  if (usesTraditionalContent()) return item[`${key}Hant`] || item[`${key}Zh`] || item[`${key}En`] || '';
  if (usesChineseContent()) return item[`${key}Zh`] || item[`${key}En`] || '';
  return item[`${key}En`] || item[`${key}Zh`] || '';
}

function localizedUpdateArray(item,key){
  if (usesTraditionalContent()) return item[`${key}Hant`] || item[`${key}Zh`] || item[`${key}En`] || [];
  if (usesChineseContent()) return item[`${key}Zh`] || item[`${key}En`] || [];
  return item[`${key}En`] || item[`${key}Zh`] || [];
}

function renderHealingUpdate(item){
  if (!item || !updateShowcase) return;
  const title = localizedUpdateField(item,'title');
  const sections = localizedUpdateArray(item,'sections');
  const captions = localizedUpdateArray(item,'captions');
  updateShowcaseKicker.textContent = item.kicker || 'HEALING UPDATE';
  updateShowcaseTitle.textContent = title;
  updateShowcaseDate.textContent = localizedUpdateField(item,'date');
  updateShowcasePlace.textContent = localizedUpdateField(item,'place');
  updateShowcaseDesc.textContent = localizedUpdateField(item,'desc');

  const sectionIndexes = new Map();
  sections.forEach((section,index)=>{
    const insertion = sections.length === 1 ? 0 : Math.round(index * Math.max(0,item.images.length-1) / Math.max(1,sections.length-1));
    if (!sectionIndexes.has(insertion)) sectionIndexes.set(insertion,[]);
    sectionIndexes.get(insertion).push({section,index});
  });

  const storyMarkup = (section,index)=>`
    <section class="project-story-section update-story-section">
      <h3>${section.title}</h3>
      <p>${section.body}</p>
    </section>
  `;

  updateShowcaseStream.innerHTML = item.images.map((image,index)=>`
    ${(sectionIndexes.get(index) || []).map(entry=>storyMarkup(entry.section,entry.index)).join('')}
    <figure class="project-article-figure update-article-figure">
      <img src="${image}" alt="${title} · ${index+1}" loading="${index===0?'eager':'lazy'}" decoding="async">
      <figcaption><span>${captions[index] || (usesChineseContent()?'活动现场':'Workshop image')}</span></figcaption>
    </figure>
  `).join('');
  updateShowcaseArticle.scrollTop = 0;
}

function openHealingUpdate(slug){
  const item = healingUpdateData[slug];
  if (!item || !updateShowcase) return;
  renderHealingUpdate(item);
  updateShowcase.dataset.updateSlug = slug;
  updateShowcase.hidden = false;
  updateShowcase.setAttribute('aria-hidden','false');
  document.body.classList.add('project-showcase-open');
  requestAnimationFrame(()=>{
    updateShowcase.classList.add('open');
    window.setTimeout(()=>showGestureCue(
      updateShowcase,
      `page-healing-update-${slug}-vertical`,
      {coach:true,direction:'vertical',label:usesChineseContent()?'向上滑动查看完整动态':'SWIPE UP FOR THE FULL UPDATE'}
    ),340);
  });
  pushLayerHistory('healing-update');
}

function closeHealingUpdate(options={}){
  if (!updateShowcase || updateShowcase.hidden) return;
  if (!options.fromHistory && requestLayerHistoryDismiss('healing-update')) return;
  updateShowcase.classList.remove('open');
  document.body.classList.remove('project-showcase-open');
  window.setTimeout(()=>{
    updateShowcase.hidden = true;
    updateShowcase.setAttribute('aria-hidden','true');
    updateShowcaseStream.innerHTML = '';
    updateShowcase.removeAttribute('data-update-slug');
  },240);
}

document.querySelectorAll('[data-update-close]').forEach(button=>button.addEventListener('click',closeHealingUpdate));

let currentBuiltProject = null;
let currentProjectImageIndex = 0;

function localizedProjectCaptions(project){
  if (usesTraditionalContent()) return project.captionsHant || project.captionsZh || [];
  if (usesChineseContent()) return project.captionsZh || [];
  return project.captionsEn || [];
}

function localizedEditorialSections(info){
  if (usesTraditionalContent()) return info.sectionsHant || info.sectionsZh || [];
  return usesChineseContent() ? (info.sectionsZh || []) : (info.sectionsEn || []);
}

function renderProjectArticle(project){
  const info = projectEditorialData[project.slug] || {};
  const sections = localizedEditorialSections(info);
  const captions = localizedProjectCaptions(project);
  const title = localizedProjectValue(project,'title');
  const location = localizedProjectValue(info,'location') || (usesChineseContent() ? '项目场地' : 'Project Site');
  const status = localizedProjectValue(info,'status') || localizedProjectValue(project,'tag');
  const projectName = localizedProjectValue(info,'projectName') || title;
  const projectType = localizedProjectValue(info,'projectType') || localizedProjectValue(project,'tag');
  const area = localizedProjectValue(info,'area');
  const concept = localizedProjectValue(info,'concept');
  const team = localizedProjectValue(info,'team') || (usesChineseContent()?'刘韩昕老师疗愈城市研究团队':'Hanxin Liu · Healing City Research Team');
  const originalBoardLabel = usesTraditionalContent() ? '開啟原尺寸展板' : (usesChineseContent()?'打开原尺寸展板':'OPEN FULL-SIZE BOARD');

  document.getElementById('projectShowcaseKicker').textContent = `${project.kicker}`;
  document.getElementById('projectShowcaseTitle').textContent = title;
  document.getElementById('projectShowcaseDesc').textContent = localizedProjectValue(info,'articleDesc') || localizedProjectValue(project,'desc');
  projectEditorialMeta.innerHTML = `
    <div><small>${usesChineseContent()?'类型':'TYPE'}</small><b>${localizedProjectValue(project,'tag')}</b></div>
    <div><small>${usesChineseContent()?'地点':'LOCATION'}</small><b>${location}</b></div>
    <div><small>${usesChineseContent()?'阶段':'STATUS'}</small><b>${status}</b></div>
    <div><small>${usesChineseContent()?'年份 / 图像':'YEAR / IMAGES'}</small><b>${info.year || '2026'} · ${String(project.images.length).padStart(2,'0')}</b></div>
  `;

  const sectionIndexes = new Map();
  sections.forEach((section,index)=>{
    const insertion = sections.length === 1 ? 0 : Math.round(index * Math.max(0,project.images.length-1) / Math.max(1,sections.length-1));
    if (!sectionIndexes.has(insertion)) sectionIndexes.set(insertion,[]);
    sectionIndexes.get(insertion).push({section,index});
  });
  const storyMarkup = (section,index)=>`
    <section class="project-story-section">
      <h3>${section.title}</h3>
      <p>${section.body}</p>
    </section>
  `;
  projectGalleryTrack.innerHTML = project.images.map((image,index)=>`
    ${(sectionIndexes.get(index) || []).map(item=>storyMarkup(item.section,item.index)).join('')}
    ${project.boardPath === image ? `<div class="project-board-actions"><a class="project-pdf-link" href="${project.boardPath}" target="_blank" rel="noopener"><span>${originalBoardLabel}</span><i aria-hidden="true">↗</i></a></div>` : ''}
    <figure class="project-article-figure">
      <img src="${image}" alt="${title} · ${index+1}" loading="${index===0?'eager':'lazy'}" decoding="async">
      <figcaption><span>${captions[index] || (usesChineseContent()?'项目图像':'Project Image')}</span></figcaption>
    </figure>
  `).join('');

  const pdfLabel = usesTraditionalContent() ? '開啟原始 PDF' : (usesChineseContent() ? '打开原始 PDF' : 'OPEN ORIGINAL PDF');
  projectTechnical.innerHTML = `
    <h3>${usesChineseContent()?'项目信息':'Project Information'}</h3>
    <dl>
      <div><dt>${usesChineseContent()?'项目名称':'Project'}</dt><dd>${projectName}</dd></div>
      <div><dt>${usesChineseContent()?'项目类型':'Type'}</dt><dd>${projectType}</dd></div>
      ${area ? `<div><dt>${usesTraditionalContent()?'建築面積':(usesChineseContent()?'建筑面积':'Area')}</dt><dd>${area}</dd></div>` : ''}
      ${concept ? `<div><dt>${usesTraditionalContent()?'設計理念':(usesChineseContent()?'设计理念':'Design concept')}</dt><dd>${concept}</dd></div>` : ''}
      <div><dt>${usesChineseContent()?'项目地点':'Location'}</dt><dd>${location}</dd></div>
      <div><dt>${usesChineseContent()?'项目阶段':'Status'}</dt><dd>${status}</dd></div>
      <div><dt>${usesChineseContent()?'设计年份':'Year'}</dt><dd>${info.year || '2026'}</dd></div>
      <div><dt>${usesChineseContent()?'研究团队':'Team'}</dt><dd>${team}</dd></div>
    </dl>
    ${project.pdfPath ? `<a class="project-pdf-link" href="${project.pdfPath}" target="_blank" rel="noopener"><span>${pdfLabel}</span><i aria-hidden="true">↗</i></a>` : ''}
  `;
  projectGalleryCounter.textContent = `${String(currentProjectImageIndex+1).padStart(2,'0')} / ${String(allShowcaseProjects.length).padStart(2,'0')}`;
  projectGalleryPrev.disabled = currentProjectImageIndex === 0;
  projectGalleryNext.disabled = currentProjectImageIndex === allShowcaseProjects.length-1;
  projectGallery.scrollTop = 0;
}

function setProjectGalleryIndex(index){
  const nextIndex = Math.max(0,Math.min(allShowcaseProjects.length-1,index));
  if (nextIndex === currentProjectImageIndex && currentBuiltProject) return;
  currentProjectImageIndex = nextIndex;
  currentBuiltProject = allShowcaseProjects[currentProjectImageIndex];
  renderProjectArticle(currentBuiltProject);
}

function openBuiltProject(slug){
  currentProjectImageIndex = allShowcaseProjects.findIndex(project=>project.slug===slug);
  currentBuiltProject = allShowcaseProjects[currentProjectImageIndex];
  if (!currentBuiltProject) return;
  renderProjectArticle(currentBuiltProject);
  projectShowcase.hidden = false;
  projectShowcase.setAttribute('aria-hidden','false');
  document.body.classList.add('project-showcase-open');
  requestAnimationFrame(()=>{
    projectShowcase.classList.add('open');
    window.setTimeout(()=>showGestureCue(
      projectShowcase,
      'page-project-detail-vertical',
      {coach:true,direction:'vertical',label:usesChineseContent()?'向上滑动查看完整项目':'SWIPE UP FOR THE FULL PROJECT'}
    ),340);
  });
  pushLayerHistory('built-project');
}

function closeBuiltProject(options={}){
  if (projectShowcase.hidden) return;
  if (!options.fromHistory && requestLayerHistoryDismiss('built-project')) return;
  projectShowcase.classList.remove('open');
  document.body.classList.remove('project-showcase-open');
  window.setTimeout(()=>{
    projectShowcase.hidden = true;
    projectShowcase.setAttribute('aria-hidden','true');
    projectGalleryTrack.innerHTML = '';
    projectEditorialMeta.innerHTML = '';
    projectTechnical.innerHTML = '';
    currentBuiltProject = null;
  },240);
}

document.querySelectorAll('[data-project-close]').forEach(button=>button.addEventListener('click',closeBuiltProject));
projectGalleryPrev?.addEventListener('click',()=>setProjectGalleryIndex(currentProjectImageIndex-1));
projectGalleryNext?.addEventListener('click',()=>setProjectGalleryIndex(currentProjectImageIndex+1));

function renderTeam(){
  const leaderCard = teamGrid.querySelector('#teamLeaderCard') || teamLeaderCard;
  teamGrid.innerHTML = '';
  if (leaderCard) teamGrid.append(leaderCard);

  const studentLabel = usesTraditionalContent()?'研究生團隊':(usesChineseContent()?'研究生团队':'Graduate Students');
  const facultyLabel = usesTraditionalContent()?'教師團隊':(usesChineseContent()?'教师团队':'Faculty');
  const groups = [{labelZh:'研究生团队',labelHant:'研究生團隊',labelEn:'Graduate Students',members:[0,1,2,3,5,4,6]}];
  const groupLabel = group=>usesTraditionalContent()?group.labelHant:(usesChineseContent()?group.labelZh:group.labelEn);
  const faculty = document.createElement('section');
  faculty.className = 'team-faculty team-subgroup';
  faculty.setAttribute('aria-label',facultyLabel);
  faculty.innerHTML = `<div class="team-subgroup-head"><h3>${facultyLabel}</h3></div><div class="team-faculty-grid team-subgroup-grid"></div>`;
  const facultyGrid = faculty.querySelector('.team-faculty-grid');
  if (leaderCard) facultyGrid.append(leaderCard);
  facultyMembers.forEach((member,index)=>{
    const name = usesTraditionalContent()?member.nameHant:(usesChineseContent()?member.nameZh:member.nameEn);
    facultyGrid.insertAdjacentHTML('beforeend',`<article class="team-member-card team-faculty-card">
      <button class="team-member-avatar team-avatar-button avatar-window" type="button" data-faculty-profile="${index}" aria-label="${name}"><img src="${member.image}" alt="${name}" loading="lazy" decoding="async"></button>
      <div class="team-member-copy"><h4>${name}</h4><small>${usesTraditionalContent()?member.titleHant:(usesChineseContent()?member.titleZh:member.titleEn)}</small></div>
    </article>`);
  });
  teamGrid.append(faculty);
  const memberMarkup = memberIndex=>{
    const member = teamMembers[memberIndex];
    return `
      <article class="team-member-card team-member-expandable">
        <button class="team-member-avatar team-avatar-button avatar-window" style="${member.avatarCrop}" type="button" data-team-profile="${memberIndex}" aria-label="${usesChineseContent()?'打开团队成员介绍：':'Open team member profile: '}${usesChineseContent()?member.nameZh:member.nameEn}">
          <img src="${member.image}" alt="${usesChineseContent()?member.nameZh:member.nameEn}" loading="lazy" decoding="async">
        </button>
        <div class="team-member-copy">
          <h4>${usesChineseContent()?member.nameZh:member.nameEn}</h4>
          <small>${usesTraditionalContent()?member.degreeHant:(usesChineseContent()?member.degreeZh:member.degreeEn)}</small>
        </div>
      </article>`;
  };

  teamGrid.insertAdjacentHTML('beforeend',groups.map((group,groupIndex)=>`
    <section class="team-subgroup team-subgroup-${groupIndex+1}" aria-label="${groupLabel(group)}" data-group-size="${group.members.length}">
      <div class="team-subgroup-head"><h3>${groupLabel(group)}</h3></div>
      <div class="team-subgroup-grid">${group.members.map(memberMarkup).join('')}</div>
    </section>
  `).join(''));
}

function renderAchievementSheet(){
  document.getElementById('projectList').innerHTML = data.projects.map(p=>`
    <div class="list-row">
      <b>${usesChineseContent()?p.titleZh:p.titleEn}</b>
      <small>${p.year} · ${usesChineseContent()?p.sourceZh:p.sourceEn} · ${usesChineseContent()?p.typeZh:p.typeEn}</small>
      <small>${p.code} · ${usesChineseContent()?p.periodZh:p.periodEn} · ${p.fund} · ${usesChineseContent()?p.statusZh:p.statusEn}</small>
    </div>`).join('');
  document.getElementById('paperListPanel').innerHTML = data.papersList.map(p=>`
    <div class="list-row">
      <b>${usesChineseContent()?p.titleZh:p.titleEn}</b>
      <small>${p.year} · ${usesChineseContent()?p.typeZh:p.typeEn}</small>
    </div>`).join('');
  document.getElementById('bookGrid').innerHTML = data.books.map(b=>`
    <div class="book-card">
      <img src="${b.cover}" alt="${usesChineseContent()?b.titleZh:b.titleEn}">
      <h4>${usesChineseContent()?b.titleZh:b.titleEn}</h4>
      <p>${b.year} · ${usesChineseContent()?b.publisherZh:b.publisherEn}<br>${usesChineseContent()?b.roleZh:b.roleEn}</p>
    </div>`).join('');
}

function uniqueThemes(){ return [t('all'), ...new Set(data.papers.map(p=> usesChineseContent()?p.themeZh:p.themeEn))]; }
function uniqueYears(){
  const requestedOrder = ['2025','2024','2023','2022','2021','2020','2019','2017','2016'];
  return [t('all'), ...requestedOrder];
}

function renderFilters(){
  themeFilters.innerHTML = uniqueThemes().map(theme=>`<button class="chip ${theme===themeFilter?'active':''}" data-theme="${theme}">${theme}</button>`).join('');
  yearFilters.innerHTML = uniqueYears().map(year=>`<button class="chip ${year===yearFilter?'active':''}" data-year="${year}">${year}</button>`).join('');
}

function normalizeSearchText(value){
  return String(value || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[“”‘’《》〈〉【】\[\]（）()，,。.!！?？:：;；·—_\-\/\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getSearchTokens(value){
  return normalizeSearchText(value).split(' ').filter(Boolean);
}

function paperSearchText(p){
  return normalizeSearchText([
    p.titleZh, p.titleEn, p.fullTitleZh, p.fullTitleEn,
    p.authorsZh, p.authorsEn, p.themeZh, p.themeEn,
    p.venueZh, p.venueEn, p.descZh, p.descEn,
    p.year, p.file
  ].join(' '));
}

function filterPapers(){
  const tokens = getSearchTokens(keyword);
  return data.papers
    .map((paper,sourceIndex)=>({paper,sourceIndex}))
    .filter(({paper:p})=>{
      const themeName = usesChineseContent()?p.themeZh:p.themeEn;
      const passTheme = themeFilter === t('all') || themeName === themeFilter;
      const passYear = yearFilter === t('all') || p.year === yearFilter;
      const hay = paperSearchText(p);
      const passKey = tokens.length === 0 || tokens.every(token => hay.includes(token));
      return passTheme && passYear && passKey;
    })
    .sort((a,b)=>{
      const yearDifference = (Number.parseInt(b.paper.year,10)||0) - (Number.parseInt(a.paper.year,10)||0);
      return yearDifference || a.sourceIndex-b.sourceIndex;
    })
    .map(({paper})=>paper);
}

function resetSearch(){
  keyword = '';
  themeFilter = t('all');
  yearFilter = t('all');
  searchInput.value = '';
  renderFilters();
  renderWall();
  searchInput.focus({preventScroll:true});
}

function updateSearchFeedback(resultCount){
  clearSearchButton.hidden = keyword.length === 0;
  const hasFilters = themeFilter !== t('all') || yearFilter !== t('all');
  if (!keyword && !hasFilters) {
    searchFeedback.innerHTML = usesChineseContent()
      ? (usesTraditionalContent() ? `共收錄 <strong>${data.papers.length}</strong> 篇論文，可依標題、作者、期刊、年份或關鍵詞搜尋。` : `共收录 <strong>${data.papers.length}</strong> 篇论文，可按标题、作者、期刊、年份或关键词检索。`)
      : `<strong>${data.papers.length}</strong> publications. Search by title, author, journal, year or keyword.`;
    return;
  }
  const queryPart = keyword ? `“${keyword}”` : (usesTraditionalContent() ? '目前篩選條件' : (usesChineseContent() ? '当前筛选条件' : 'Current filters'));
  if (resultCount > 0) {
    searchFeedback.innerHTML = usesChineseContent()
      ? (usesTraditionalContent() ? `${queryPart} 找到 <strong>${resultCount}</strong> 篇論文。` : `${queryPart} 找到 <strong>${resultCount}</strong> 篇论文。`)
      : `${queryPart}: <strong>${resultCount}</strong> result${resultCount === 1 ? '' : 's'}.`;
  } else {
    searchFeedback.innerHTML = usesChineseContent()
      ? (usesTraditionalContent() ? `${queryPart} 暫無結果。<button type="button" class="reset-search" id="resetSearchInline">清除條件</button>` : `${queryPart} 暂无结果。<button type="button" class="reset-search" id="resetSearchInline">清除条件</button>`)
      : `No results for ${queryPart}.<button type="button" class="reset-search" id="resetSearchInline">Clear filters</button>`;
    document.getElementById('resetSearchInline')?.addEventListener('click', resetSearch);
  }
}

function renderWall(){
  const list = filterPapers();
  paperCount.textContent = data.papers.length;
  updateSearchFeedback(list.length);

  if (list.length === 0) {
    paperWall.innerHTML = `<div class="search-empty"><b>${usesTraditionalContent() ? '沒有找到符合條件的論文' : (usesChineseContent() ? '没有找到匹配论文' : 'No matching publications')}</b><p>${usesTraditionalContent() ? '可嘗試減少關鍵詞或切換至「全部」主題。' : (usesChineseContent() ? '可以尝试减少关键词或切换到“全部”主题。' : 'Try fewer keywords or choose All themes.')}</p><button type="button" id="resetSearchEmpty">${usesTraditionalContent() ? '清除搜尋與篩選' : (usesChineseContent() ? '清除搜索与筛选' : 'Clear search and filters')}</button></div>`;
    document.getElementById('resetSearchEmpty')?.addEventListener('click', resetSearch);
    return;
  }

  const showFeatured = themeFilter === t('all') && yearFilter === t('all') && keyword.length === 0;
  paperWall.innerHTML = list.map((p,idx)=>`
    <article class="paper-card ${idx === 0 && showFeatured ? 'featured' : ''}" data-slug="${p.slug}" role="button" tabindex="0" aria-label="${usesChineseContent()?'阅读：':'Read: '}${usesChineseContent()?p.fullTitleZh:p.fullTitleEn}">
      <div class="paper-thumb">
        <img src="${p.thumb}?v=20260723-hd-thumbnails-v1" alt="${usesChineseContent()?p.fullTitleZh:p.fullTitleEn}" loading="${idx === 0 ? 'eager' : 'lazy'}" decoding="async">
        <span class="theme-pill">${usesChineseContent()?p.themeZh:p.themeEn}</span>
        <b class="paper-year">${p.year}</b>
      </div>
      <div class="paper-body">
        <small>${usesChineseContent()?p.authorsZh:p.authorsEn}</small>
        <h3>${usesChineseContent()?p.fullTitleZh:p.fullTitleEn}</h3>
        <p>${usesChineseContent()?p.descZh:p.descEn}</p>
      </div>
      <button class="paper-action" type="button" tabindex="-1"><span>${t('readNow')}</span><i aria-hidden="true">↗</i></button>
    </article>`).join('');
  paperWall.querySelectorAll('.paper-card').forEach(card=>{
    card.addEventListener('click',()=>openReader(card.dataset.slug));
    card.addEventListener('keydown',event=>{
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      openReader(card.dataset.slug);
    });
  });
}

function setLanguage(code){
  if (!supportedLanguages.has(code)) {
    closeSheet('languageSheet');
    return;
  }
  const leavingGlobalTranslation = Boolean(activeGlobalLanguage);
  activeGlobalLanguage = '';
  hclSafeStorage.removeItem('hcl-global-language');
  writeGoogleTranslationCookie('');
  lang = code;
  data = lang === 'zh-Hant' ? (window.SITE_DATA_TW || window.SITE_DATA) : window.SITE_DATA;
  hclSafeStorage.setItem('hcl-language', lang);
  if (leavingGlobalTranslation) {
    window.location.reload();
    return;
  }
  themeFilter = t('all');
  yearFilter = t('all');
  applyStaticText();
  renderProfile();
  renderHealingNews();
  renderNewsPortal();
  renderBuiltProjects();
  renderTeam();
  renderAchievementSheet();
  renderFilters();
  renderWall();
  closeSheet('languageSheet');
}

let readerReturnSlug = '';
let readerClosing = false;

function returnToOpenedPaperCard(){
  const slug = readerReturnSlug;
  if (!slug) return;
  window.requestAnimationFrame(()=>{
    const card = [...document.querySelectorAll('.paper-card')].find(item=>item.dataset.slug===slug);
    const target = card || document.getElementById('paperWall') || document.getElementById('papers');
    if (!target) return;
    target.scrollIntoView({behavior:'smooth',block:card?'center':'start'});
    if (card) {
      card.classList.remove('reader-return-target');
      void card.offsetWidth;
      card.classList.add('reader-return-target');
      window.setTimeout(()=>{
        try { card.focus({preventScroll:true}); } catch (error) { card.focus(); }
      },420);
      window.setTimeout(()=>card.classList.remove('reader-return-target'),1600);
    }
  });
}

let profileReturnScrollY = null;
let profileReturnTrigger = null;
let teamMemberReturnTrigger = null;
const navigationToast = document.getElementById('navigationToast');
let navigationToastTimer = null;
let safeBackReady = false;
let exitBackArmedUntil = 0;
let historyDismissPending = '';

function showNavigationToast(message,duration=1800){
  if (!navigationToast || !message) return;
  window.clearTimeout(navigationToastTimer);
  navigationToast.textContent = message;
  navigationToast.classList.add('show');
  navigationToastTimer = window.setTimeout(()=>navigationToast.classList.remove('show'),duration);
}

function historyOwnsLayer(key){
  return history.state?.hclLayer === key;
}

function requestLayerHistoryDismiss(key){
  if (!historyOwnsLayer(key)) return false;
  if (!historyDismissPending) {
    historyDismissPending = key;
    history.back();
  }
  return true;
}

function pushLayerHistory(key){
  if (!safeBackReady || !key || historyOwnsLayer(key)) return;
  try {
    history.pushState({...history.state,hclLayer:key},'',location.href);
  } catch (error) {}
}

function openSheet(id){
  const el = document.getElementById(id);
  if (!el) return;
  if (id === 'teamMemberSheet') el.classList.remove('is-entered');
  el.classList.add('open');
  el.setAttribute('aria-hidden','false');
  document.body.style.overflow='hidden';
  pushLayerHistory(`sheet:${id}`);
  if (id === 'teamMemberSheet') window.requestAnimationFrame(()=>el.classList.add('is-entered'));
  const cueConfig = {
    achievementSheet:{direction:'horizontal',labelZh:'左右滑动切换成果',labelEn:'SWIPE TO SWITCH RESULTS'},
    profileSheet:{direction:'vertical',labelZh:'向上滑动查看完整简介',labelEn:'SWIPE UP FOR THE FULL PROFILE'},
    teamMemberSheet:{direction:'vertical',labelZh:'向上滑动查看成员介绍',labelEn:'SWIPE UP FOR THE MEMBER PROFILE'},
    readerSheet:{direction:'vertical',labelZh:'向上滑动查看论文页面',labelEn:'SWIPE UP TO VIEW THE PAPER'},
    languageSheet:{direction:'vertical',labelZh:'向上滑动查看更多语言',labelEn:'SWIPE UP FOR MORE LANGUAGES'}
  }[id];
  if (cueConfig) {
    window.setTimeout(()=>showGestureCue(
      el,
      `page-${id}-${cueConfig.direction}`,
      {coach:true,direction:cueConfig.direction,label:usesChineseContent()?cueConfig.labelZh:cueConfig.labelEn}
    ),300);
  }
}
function closeSheet(id,options={}){
  const el = document.getElementById(id);
  if (!el) return;
  if (!options.fromHistory && requestLayerHistoryDismiss(`sheet:${id}`)) return;
  if (id === 'readerSheet' && readerClosing) return;
  if (id === 'readerSheet') readerClosing = true;
  if (id === 'teamMemberSheet') el.classList.remove('is-entered');
  el.classList.remove('open');
  el.setAttribute('aria-hidden','true');
  if (id === 'languageSheet') langToggle.setAttribute('aria-expanded','false');
  if (![...document.querySelectorAll('.sheet.open')].length && !document.getElementById('fullReader')?.classList.contains('open')) document.body.style.overflow='';
  if (id === 'profileSheet' && Number.isFinite(profileReturnScrollY)) {
    const returnY = profileReturnScrollY;
    profileReturnScrollY = null;
    window.requestAnimationFrame(()=>{
      window.scrollTo({top:returnY,left:0,behavior:'auto'});
      (profileReturnTrigger || teamGrid?.querySelector('[data-team-profile="leader"]'))?.focus({preventScroll:true});
      profileReturnTrigger = null;
    });
  }
  if (id === 'teamMemberSheet') {
    const returnTrigger = teamMemberReturnTrigger;
    teamMemberReturnTrigger = null;
    window.requestAnimationFrame(()=>returnTrigger?.focus({preventScroll:true}));
  }
  if (id === 'readerSheet') {
    readerClosing = false;
    window.setTimeout(returnToOpenedPaperCard,60);
  }
}

function scrollProfileTo(section='top',behavior='smooth'){
  if (!profileSheetBody) return;
  const target = section === 'directions' ? profileDirectionsSection : section === 'details' ? profileDetailSection : null;
  const top = target ? Math.max(0,target.offsetTop-12) : 0;
  profileSheetBody.scrollTo({top,behavior});
}

function openPersonalProfile(section='top',trigger=null){
  if (!profileSheet?.classList.contains('open')) profileReturnScrollY = window.scrollY;
  if (trigger) profileReturnTrigger = trigger;
  openSheet('profileSheet');
  window.requestAnimationFrame(()=>scrollProfileTo(section,'auto'));
}

function openTeamMemberProfile(index,trigger){
  const member = teamMembers[index];
  if (!member || !teamMemberSheet) return;
  teamMemberSheet.querySelector('.member-profile-facts').hidden = false;
  teamMemberSheet.classList.remove('r28-faculty-profile','r28-sketch-profile');
  teamMemberSheet.querySelector('.profile-full-copy > .r28-faculty-facts')?.remove();
  document.getElementById('facultyProfileNav').hidden=true;
  document.getElementById('facultyProfileDetail').hidden=true;
  const chinese = usesChineseContent();
  const traditional = usesTraditionalContent();
  const name = chinese ? member.nameZh : member.nameEn;
  const status = traditional ? member.degreeHant : (chinese ? member.degreeZh : member.degreeEn);
  teamMemberReturnTrigger = trigger || null;
  teamMemberDetailPhoto.src = member.image;
  teamMemberDetailPhoto.parentElement.setAttribute("style",member.avatarCrop);
  teamMemberDetailPhoto.alt = chinese ? `${name}团队成员照片` : `${name}, team member`;
  teamMemberDetailCount.textContent = 'TEAM MEMBER';
  teamMemberDetailRole.textContent = chinese ? '团队成员 · TEAM MEMBER' : 'HEALING CITY LAB · TEAM MEMBER';
  teamMemberDetailName.textContent = name;
  teamMemberDetailIntro.textContent = traditional
    ? `${name}，${status}。作為 Healing City Lab 團隊成員，參與團隊日常研究、設計實踐與學術交流。`
    : chinese
      ? `${name}，${status}。作为 Healing City Lab 团队成员，参与团队日常研究、设计实践与学术交流。`
      : `${name} is ${status}. As a member of Healing City Lab, they participate in the team’s research, design practice and academic exchange.`;
  teamMemberDetailSchool.textContent = chinese ? (traditional?'桂林理工大學':'桂林理工大学') : 'Guilin University of Technology';
  teamMemberDetailStatus.textContent = status;
  teamMemberDetailGroup.textContent = chinese ? (traditional?'Healing City Lab 團隊成員':'Healing City Lab 团队成员') : 'Healing City Lab · Team Member';
  teamMemberSheetTitle.textContent = chinese ? (traditional?'團隊成員介紹':'团队成员介绍') : 'Team Member Profile';
  teamMemberSchoolLabel.textContent = chinese ? (traditional?'學校':'学校') : 'School';
  teamMemberStatusLabel.textContent = chinese ? (traditional?'在讀資訊':'在读信息') : 'Academic Status';
  teamMemberGroupLabel.textContent = chinese ? (traditional?'團隊身份':'团队身份') : 'Team Role';
  openSheet('teamMemberSheet');
  document.getElementById('teamMemberSheetBody').scrollTop=0;
}

const copyrightPage = document.getElementById('copyrightPage');
const copyrightPageBody = copyrightPage?.querySelector('.copyright-page-body');
const openCopyrightButton = document.getElementById('openCopyright');
const copyrightCloseButton = document.getElementById('copyrightClose');
let copyrightReturnScrollY = null;
let copyrightClosing = false;

function openCopyrightPage(){
  if (!copyrightPage?.hidden || copyrightClosing) return;
  copyrightReturnScrollY = window.scrollY;
  copyrightPage.hidden = false;
  copyrightPage.setAttribute('aria-hidden','false');
  openCopyrightButton?.setAttribute('aria-expanded','true');
  document.body.classList.add('copyright-page-open');
  if (copyrightPageBody) copyrightPageBody.scrollTop = 0;
  window.requestAnimationFrame(()=>{
    copyrightPage.classList.add('open');
    window.setTimeout(()=>showGestureCue(
      copyrightPage,
      'page-copyright-vertical',
      {coach:true,direction:'vertical',label:usesChineseContent()?'向上滑动查看完整声明':'SWIPE UP FOR THE FULL NOTICE'}
    ),320);
    window.setTimeout(()=>copyrightCloseButton?.focus({preventScroll:true}),60);
  });
  pushLayerHistory('copyright');
}

function closeCopyrightPage(options={}){
  if (copyrightPage?.hidden || copyrightClosing) return;
  if (!options.fromHistory && requestLayerHistoryDismiss('copyright')) return;
  copyrightClosing = true;
  copyrightPage.classList.remove('open');
  openCopyrightButton?.setAttribute('aria-expanded','false');
  window.setTimeout(()=>{
    copyrightPage.hidden = true;
    copyrightPage.setAttribute('aria-hidden','true');
    document.body.classList.remove('copyright-page-open');
    const returnY = copyrightReturnScrollY;
    copyrightReturnScrollY = null;
    copyrightClosing = false;
    if (Number.isFinite(returnY)) window.scrollTo({top:returnY,left:0,behavior:'auto'});
    openCopyrightButton?.focus({preventScroll:true});
  },300);
}

openCopyrightButton?.addEventListener('click',openCopyrightPage);
copyrightCloseButton?.addEventListener('click',closeCopyrightPage);


function updateMusicButton(){
  if (!musicToggle) return;
  const actionLabel = musicEnabled ? t('musicOff') : t('musicOn');
  musicToggle.setAttribute('aria-label', actionLabel);
  musicToggle.setAttribute('title', actionLabel);
  musicToggle.setAttribute('aria-pressed', String(musicEnabled));
  musicToggle.classList.toggle('is-on', musicEnabled);
  musicToggle.classList.toggle('is-playing', musicEnabled && bgMusic && !bgMusic.paused);
}

function fadeMusic(targetVolume, duration = 900, onComplete){
  if (!bgMusic) return;
  if (musicFadeFrame) cancelAnimationFrame(musicFadeFrame);
  const startVolume = Number.isFinite(bgMusic.volume) ? bgMusic.volume : 0;
  const startTime = performance.now();
  const safeDuration = Math.max(1, duration);
  const step = now => {
    const progress = Math.min(1, (now - startTime) / safeDuration);
    const eased = progress < .5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
    bgMusic.volume = Math.max(0, Math.min(1, startVolume + (targetVolume - startVolume) * eased));
    if (progress < 1) {
      musicFadeFrame = requestAnimationFrame(step);
    } else {
      musicFadeFrame = null;
      if (typeof onComplete === 'function') onComplete();
      updateMusicButton();
    }
  };
  musicFadeFrame = requestAnimationFrame(step);
}

async function startBackgroundMusic({restart = false} = {}){
  if (!bgMusic || !musicEnabled || !document.getElementById('brandStory')?.hidden) return false;
  try {
    if (restart || (Number.isFinite(bgMusic.duration) && bgMusic.currentTime >= bgMusic.duration - .2)) {
      bgMusic.currentTime = 0;
    }
    musicLoopFadeStarted = false;
    bgMusic.volume = 0;
    await bgMusic.play();
    fadeMusic(MUSIC_VOLUME, 1800);
    updateMusicButton();
    return true;
  } catch (error) {
    updateMusicButton();
    return false;
  }
}

function stopBackgroundMusic(){
  if (!bgMusic) return;
  musicLoopFadeStarted = false;
  fadeMusic(0, 850, () => {
    bgMusic.pause();
    updateMusicButton();
  });
}

function toggleBackgroundMusic(){
  musicEnabled = !musicEnabled;
  if (musicEnabled) {
    startBackgroundMusic();
  } else {
    stopBackgroundMusic();
  }
  updateMusicButton();
}

musicToggle?.addEventListener('click', toggleBackgroundMusic);
bgMusic?.addEventListener('play', updateMusicButton);
bgMusic?.addEventListener('pause', updateMusicButton);
bgMusic?.addEventListener('timeupdate', () => {
  if (!musicEnabled || musicLoopFadeStarted || !Number.isFinite(bgMusic.duration)) return;
  const remaining = bgMusic.duration - bgMusic.currentTime;
  if (remaining > 0 && remaining <= MUSIC_LOOP_FADE_SECONDS) {
    musicLoopFadeStarted = true;
    fadeMusic(0, Math.max(450, remaining * 1000));
  }
});
bgMusic?.addEventListener('ended', async () => {
  if (!musicEnabled) return;
  musicLoopFadeStarted = false;
  bgMusic.currentTime = 0;
  bgMusic.volume = 0;
  try {
    await bgMusic.play();
    fadeMusic(MUSIC_VOLUME, 1800);
  } catch (error) {
    updateMusicButton();
  }
});
bgMusic?.addEventListener('seeked', () => {
  if (!Number.isFinite(bgMusic.duration) || bgMusic.duration - bgMusic.currentTime > MUSIC_LOOP_FADE_SECONDS) {
    musicLoopFadeStarted = false;
  }
});

// 默认开启；若移动浏览器限制自动播放，将在用户第一次触碰页面时继续播放。
window.addEventListener('load', () => {
  startBackgroundMusic();
});
window.addEventListener('pointerdown', () => {
  if (musicEnabled && bgMusic && bgMusic.paused) startBackgroundMusic();
}, { once: true, passive: true });

document.querySelectorAll('[data-close]').forEach(btn=>btn.addEventListener('click',()=>closeSheet(btn.dataset.close)));
document.getElementById('openProfileSheet')?.addEventListener('click',event=>{
  event.stopPropagation();
  openPersonalProfile('details');
});
document.getElementById('openAchievementSheet')?.addEventListener('click',event=>{
  event.stopPropagation();
  setAchievementTab('projects');
  openSheet('achievementSheet');
});
document.getElementById('openResearchDirections')?.addEventListener('click',event=>{
  event.stopPropagation();
  openPersonalProfile('directions');
});
function openFacultyProfile(index,trigger){
  const member=facultyMembers[index];
  if (!member) return;
  const suffix=usesTraditionalContent()?'Hant':(usesChineseContent()?'Zh':'En');
  const pick=key=>member[key+suffix] || member[key+'Zh'];
  const name=pick('name');
  const words=usesTraditionalContent()?['個人簡介','基本資料','教學科研情況','代表論文','查看詳細資料','研究與教學','代表論文']:
    (usesChineseContent()?['个人简介','基本信息','教学科研情况','代表论文','查看详细资料','研究与教学','代表论文']:
    ['Personal profile','Basic information','Teaching and research','Selected publications','View details','Research & teaching','Publications']);
  const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const info=items=>items.map(([label,value])=>`<div class="item"><small>${esc(label)}</small><b>${esc(value)}</b></div>`).join('');
  teamMemberReturnTrigger=trigger;
  teamMemberDetailPhoto.src=member.detailImage || member.image;
  teamMemberDetailPhoto.parentElement.removeAttribute('style');
  teamMemberDetailPhoto.alt=name;
  teamMemberDetailName.textContent=name;
  teamMemberDetailIntro.textContent=pick('intro');
  teamMemberSheetTitle.textContent=name+' · '+words[0];
  teamMemberDetailRole.textContent=pick('title');
  const facts=teamMemberSheet.querySelector('.member-profile-facts');
  facts.hidden=true;
  teamMemberSheet.classList.add('r28-faculty-profile');
  teamMemberSheet.classList.toggle('r28-sketch-profile',Boolean(member.detailImage));
  const nav=document.getElementById('facultyProfileNav');
  const detail=document.getElementById('facultyProfileDetail');
  const papers=pick('papers')||[];
  nav.hidden=false;
  nav.innerHTML=`<button type="button" data-faculty-jump="facultyBasic">${words[4]}</button><button type="button" data-faculty-jump="facultyResearch">${words[5]}</button>${papers.length?`<button type="button" data-faculty-jump="facultyPapers">${words[6]}</button>`:''}`;
  detail.hidden=false;
  detail.innerHTML=`<div class="profile-full-facts r28-faculty-facts">${pick('facts').map(([label,value])=>`<div><small>${esc(label)}</small><b>${esc(value)}</b></div>`).join('')}</div>
    <div class="overview-grid r28-faculty-overview">
      <section class="info-card" id="facultyBasic"><h4>${words[1]}</h4><div class="info-table">${info(pick('basic'))}</div></section>
      <section class="info-card" id="facultyResearch"><h4>${words[2]}</h4>${pick('sections').map(([label,paras])=>`<section class="r28-bio-section"><h5>${esc(label)}</h5>${paras.map(para=>`<p>${esc(para)}</p>`).join('')}</section>`).join('')}</section>
    </div>
    ${papers.length?`<section class="info-card r28-faculty-papers" id="facultyPapers"><h4>${words[3]}</h4><ol>${papers.map(p=>`<li>${esc(p)}</li>`).join('')}</ol></section>`:''}`;
  // Keep the summary facts inside the hero, just like the team leader.
  const old=teamMemberSheet.querySelector('.profile-full-copy > .r28-faculty-facts');
  if(old) old.remove();
  nav.before(detail.querySelector('.r28-faculty-facts'));
  nav.querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>document.getElementById(button.dataset.facultyJump)?.scrollIntoView({behavior:prefersReducedMotion()?'auto':'smooth',block:'start'})));
  openSheet('teamMemberSheet');
  document.getElementById('teamMemberSheetBody').scrollTop=0;
}

teamGrid?.addEventListener('click',event=>{
  const facultyTrigger = event.target.closest('[data-faculty-profile]');
  if (facultyTrigger) {
    openFacultyProfile(Number(facultyTrigger.dataset.facultyProfile),facultyTrigger);
    return;
  }
  const trigger = event.target.closest('[data-team-profile]');
  if (!trigger) return;
  if (trigger.dataset.teamProfile === 'leader') {
    openPersonalProfile('top',trigger);
    return;
  }
  openTeamMemberProfile(Number(trigger.dataset.teamProfile),trigger);
});
profileSheet?.querySelectorAll('[data-profile-jump]').forEach(button=>button.addEventListener('click',()=>{
  scrollProfileTo(button.dataset.profileJump);
}));
profileSheet?.querySelector('[data-profile-achievement]')?.addEventListener('click',()=>{
  setAchievementTab('projects');
  openSheet('achievementSheet');
});
directionsGrid?.addEventListener('click',event=>{
  const card = event.target.closest('[data-direction]');
  if (!card) return;
  openDirectionStory(Number(card.dataset.direction),card);
});
directionsGrid?.addEventListener('keydown',event=>{
  const card = event.target.closest('[data-direction]');
  if (!card || (event.key!=='Enter' && event.key!==' ')) return;
  event.preventDefault();
  openDirectionStory(Number(card.dataset.direction),card);
});
langToggle.addEventListener('click',()=>{
  languageQuery = '';
  languageSearchInput.value = '';
  renderLanguageSelector();
  openSheet('languageSheet');
  langToggle.setAttribute('aria-expanded','true');
});
[languagePrimary, languageGrid, allLanguageGrid].forEach(container => container.addEventListener('click', event => {
  const localButton = event.target.closest('[data-language]');
  if (localButton) { setLanguage(localButton.dataset.language); return; }
  const globalButton = event.target.closest('[data-global-language]');
  if (globalButton) applyInPageGoogleTranslation(globalButton.dataset.globalLanguage);
}));

languageSearchInput.addEventListener('input', event => {
  languageQuery = event.target.value.trim();
  renderLanguageSelector();
});
languageSearchForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!languageQuery) return;
  const firstLocalMatch = document.querySelector('[data-language]');
  if (firstLocalMatch) { setLanguage(firstLocalMatch.dataset.language); return; }
  const firstGlobalMatch = document.querySelector('[data-global-language]');
  if (firstGlobalMatch) applyInPageGoogleTranslation(firstGlobalMatch.dataset.globalLanguage);
});
clearLanguageSearch.addEventListener('click', () => {
  languageQuery = '';
  languageSearchInput.value = '';
  renderLanguageSelector();
  languageSearchInput.focus();
});

themeFilters.addEventListener('click',e=>{const btn=e.target.closest('[data-theme]'); if(!btn) return; themeFilter=btn.dataset.theme; renderFilters(); renderWall();});
yearFilters.addEventListener('click',e=>{const btn=e.target.closest('[data-year]'); if(!btn) return; yearFilter=btn.dataset.year; renderFilters(); renderWall();});

let searchTimer = null;
searchInput.addEventListener('input',e=>{
  keyword = e.target.value.trim();
  clearSearchButton.hidden = keyword.length === 0;
  window.clearTimeout(searchTimer);
  searchTimer = window.setTimeout(renderWall, 120);
});
searchInput.addEventListener('keydown',e=>{
  if (e.key === 'Escape' && searchInput.value) {
    e.preventDefault();
    resetSearch();
  }
});
searchForm.addEventListener('submit',e=>{
  e.preventDefault();
  window.clearTimeout(searchTimer);
  keyword = searchInput.value.trim();
  renderWall();
  searchInput.blur();
});
clearSearchButton.addEventListener('click',resetSearch);

const directionStory = document.getElementById('directionStory');
const directionStoryShell = document.getElementById('directionStoryShell');
const directionStoryPage = document.getElementById('directionStoryPage');
const directionStoryImage = document.getElementById('directionStoryImage');
const directionStoryCaption = document.getElementById('directionStoryCaption');
const directionStoryScrollHint = document.getElementById('directionStoryScrollHint');
const directionStoryCount = document.getElementById('directionStoryCount');
const directionStoryKicker = document.getElementById('directionStoryKicker');
const directionStoryTitle = document.getElementById('directionStoryTitle');
const directionStoryDescription = document.getElementById('directionStoryDescription');
const directionStoryKeywords = document.getElementById('directionStoryKeywords');
const directionStoryDots = document.getElementById('directionStoryDots');
const directionStoryPrev = document.getElementById('directionStoryPrev');
const directionStoryNext = document.getElementById('directionStoryNext');
const directionStoryClose = document.getElementById('directionStoryClose');
const directionStoryBackdrop = document.getElementById('directionStoryBackdrop');
let currentDirectionIndex = 0;
let directionStorySourceCard = null;
let directionStoryAnimating = false;
let directionStoryTouch = null;

function directionImageMorphTransform(sourceElement,targetElement){
  const source = sourceElement?.getBoundingClientRect();
  const target = targetElement?.getBoundingClientRect();
  if (!source || !target || !source.width || !source.height || !target.width || !target.height) return 'none';
  return `translate3d(${source.left+source.width/2-target.left-target.width/2}px,${source.top+source.height/2-target.top-target.height/2}px,0) scale(${source.width/target.width},${source.height/target.height})`;
}

function populateDirectionStory(index){
  currentDirectionIndex = Math.max(0,Math.min(directionShowcases.length-1,index));
  const item = directionShowcases[currentDirectionIndex];
  const chinese = usesChineseContent();
  directionStory.style.setProperty('--direction-accent',item.accent);
  directionStoryImage.src = item.image;
  directionStoryImage.alt = `${chinese?item.titleZh:item.titleEn} · ${chinese?'研究拼贴':'research collage'}`;
  directionStoryCaption.textContent = chinese?'拼贴图 / 研究素材':'COLLAGE / RESEARCH MATERIAL';
  directionStoryScrollHint.querySelector('span').textContent = chinese?'上下滑动查看完整拼贴':'SWIPE VERTICALLY TO VIEW THE FULL COLLAGE';
  directionStoryCount.textContent = `${item.index} / 03`;
  directionStoryKicker.textContent = `${item.kicker} / ${item.index}`;
  directionStoryTitle.textContent = chinese?item.titleZh:item.titleEn;
  directionStoryDescription.textContent = chinese?item.descZh:item.descEn;
  directionStoryKeywords.innerHTML = (chinese?item.keywordsZh:item.keywordsEn).map((keyword,keywordIndex)=>`
    <span><i>${String(keywordIndex+1).padStart(2,'0')}</i>${keyword}</span>
  `).join('');
  directionStoryDots.innerHTML = directionShowcases.map((direction,dotIndex)=>`
    <i class="${dotIndex===currentDirectionIndex?'active':''}" title="${chinese?direction.titleZh:direction.titleEn}"></i>
  `).join('');
  directionStoryPrev.disabled = currentDirectionIndex === 0;
  directionStoryNext.disabled = currentDirectionIndex === directionShowcases.length-1;
  directionStoryPage.dataset.direction = item.slug;
  directionStoryShell.scrollTop = 0;
  directionStory.classList.remove('is-scrolled');
}

function openDirectionStory(index,sourceCard){
  if (!directionStory?.hidden || directionStoryAnimating) return;
  directionStoryAnimating = true;
  directionStorySourceCard = sourceCard || directionsGrid.querySelector(`[data-direction="${index}"]`);
  populateDirectionStory(index);
  directionStory.hidden = false;
  directionStory.setAttribute('aria-hidden','false');
  document.body.classList.add('direction-story-open');
  pushLayerHistory('direction-story');

  window.requestAnimationFrame(()=>{
    const sourceImage = directionStorySourceCard?.querySelector('img');
    const initialTransform = directionImageMorphTransform(sourceImage,directionStoryImage);
    directionStory.classList.add('open');
    window.setTimeout(()=>showGestureCue(
      directionStory,
      'page-direction-both',
      {coach:true,direction:'both',label:usesChineseContent()?'上下滑动阅读 · 左右滑动切换':'SWIPE VERTICALLY · SWIPE SIDEWAYS'}
    ),420);
    if (!prefersReducedMotion() && directionStoryImage.animate && initialTransform !== 'none') {
      const animation = directionStoryImage.animate([
        {transform:initialTransform,filter:'saturate(.7) brightness(.72)',borderRadius:'20px'},
        {transform:'translate3d(0,0,0) scale(1)',filter:'saturate(1) brightness(1)',borderRadius:'0px'}
      ],{
        duration:620,
        easing:'cubic-bezier(.18,.82,.22,1)',
        fill:'both'
      });
      animation.finished.catch(()=>{}).finally(()=>{
        animation.cancel();
        directionStoryAnimating = false;
        directionStoryClose.focus({preventScroll:true});
      });
    } else {
      directionStoryAnimating = false;
      directionStoryClose.focus({preventScroll:true});
    }
  });
}

function finishCloseDirectionStory(){
  directionStory.hidden = true;
  directionStory.setAttribute('aria-hidden','true');
  directionStory.classList.remove('open','is-closing');
  document.body.classList.remove('direction-story-open');
  directionStoryPage.style.transform = '';
  directionStoryPage.style.opacity = '';
  directionStoryAnimating = false;
  directionStorySourceCard?.focus({preventScroll:true});
}

function closeDirectionStory(options={}){
  if (directionStory?.hidden || directionStoryAnimating) return;
  if (!options.fromHistory && requestLayerHistoryDismiss('direction-story')) return;
  directionStoryAnimating = true;
  directionStory.classList.add('is-closing');
  directionStorySourceCard = directionsGrid.querySelector(`[data-direction="${currentDirectionIndex}"]`) || directionStorySourceCard;
  const targetImage = directionStorySourceCard?.querySelector('img');
  const finalTransform = directionImageMorphTransform(targetImage,directionStoryImage);
  if (!prefersReducedMotion() && directionStoryImage.animate && finalTransform !== 'none') {
    const animation = directionStoryImage.animate([
      {transform:'translate3d(0,0,0) scale(1)',opacity:1},
      {transform:finalTransform,opacity:.55}
    ],{
      duration:390,
      easing:'cubic-bezier(.55,.05,.8,.35)',
      fill:'both'
    });
    animation.finished.catch(()=>{}).finally(()=>{
      animation.cancel();
      finishCloseDirectionStory();
    });
  } else {
    window.setTimeout(finishCloseDirectionStory,120);
  }
}

function switchDirectionStory(nextIndex,direction=1){
  if (directionStoryAnimating || nextIndex<0 || nextIndex>=directionShowcases.length || nextIndex===currentDirectionIndex) {
    directionStoryPage.style.transform = '';
    directionStoryPage.style.opacity = '';
    return;
  }
  directionStoryAnimating = true;
  const outX = direction>0?-46:46;
  const inX = direction>0?46:-46;
  const change = ()=>{
    populateDirectionStory(nextIndex);
    directionStorySourceCard = directionsGrid.querySelector(`[data-direction="${currentDirectionIndex}"]`);
  };
  if (!prefersReducedMotion() && directionStoryPage.animate) {
    const outAnimation = directionStoryPage.animate([
      {transform:directionStoryPage.style.transform || 'translate3d(0,0,0)',opacity:1},
      {transform:`translate3d(${outX}px,0,0)`,opacity:0}
    ],{duration:180,easing:'ease-in',fill:'both'});
    outAnimation.finished.catch(()=>{}).finally(()=>{
      outAnimation.cancel();
      change();
      const inAnimation = directionStoryPage.animate([
        {transform:`translate3d(${inX}px,0,0)`,opacity:0},
        {transform:'translate3d(0,0,0)',opacity:1}
      ],{duration:330,easing:'cubic-bezier(.18,.82,.22,1)',fill:'both'});
      inAnimation.finished.catch(()=>{}).finally(()=>{
        inAnimation.cancel();
        directionStoryPage.style.transform = '';
        directionStoryPage.style.opacity = '';
        directionStoryAnimating = false;
      });
    });
  } else {
    change();
    directionStoryPage.style.transform = '';
    directionStoryPage.style.opacity = '';
    directionStoryAnimating = false;
  }
}

directionStoryClose?.addEventListener('click',closeDirectionStory);
directionStoryBackdrop?.addEventListener('click',closeDirectionStory);
directionStoryPrev?.addEventListener('click',()=>switchDirectionStory(currentDirectionIndex-1,-1));
directionStoryNext?.addEventListener('click',()=>switchDirectionStory(currentDirectionIndex+1,1));
directionStoryShell?.addEventListener('touchstart',event=>{
  if (event.touches.length!==1 || directionStoryAnimating) {
    directionStoryTouch = null;
    return;
  }
  const touch = event.touches[0];
  directionStoryTouch = {x:touch.clientX,y:touch.clientY,time:performance.now(),axis:''};
},{passive:true});
directionStoryShell?.addEventListener('scroll',()=>{
  directionStory.classList.toggle('is-scrolled',directionStoryShell.scrollTop>24);
},{passive:true});
directionStoryShell?.addEventListener('touchmove',event=>{
  if (!directionStoryTouch || event.touches.length!==1 || directionStoryAnimating) return;
  const touch = event.touches[0];
  const dx = touch.clientX-directionStoryTouch.x;
  const dy = touch.clientY-directionStoryTouch.y;
  if (!directionStoryTouch.axis && Math.max(Math.abs(dx),Math.abs(dy))>7) {
    directionStoryTouch.axis = Math.abs(dx)>Math.abs(dy)*1.18?'x':'y';
  }
  if (directionStoryTouch.axis!=='x') return;
  event.preventDefault();
  let pull = dx;
  if ((currentDirectionIndex===0 && dx>0) || (currentDirectionIndex===directionShowcases.length-1 && dx<0)) pull*=.34;
  directionStoryPage.style.transform = `translate3d(${Math.max(-110,Math.min(110,pull))}px,0,0)`;
  directionStoryPage.style.opacity = String(Math.max(.72,1-Math.abs(pull)/520));
},{passive:false});
directionStoryShell?.addEventListener('touchend',event=>{
  if (!directionStoryTouch || event.changedTouches.length!==1) return;
  const touch = event.changedTouches[0];
  const dx = touch.clientX-directionStoryTouch.x;
  const dy = touch.clientY-directionStoryTouch.y;
  const elapsed = Math.max(1,performance.now()-directionStoryTouch.time);
  const horizontal = directionStoryTouch.axis==='x' && Math.abs(dx)>Math.abs(dy)*1.1;
  const triggered = horizontal && (Math.abs(dx)>48 || Math.abs(dx)/elapsed>.36);
  directionStoryTouch = null;
  if (!triggered) {
    directionStoryPage.animate?.([
      {transform:directionStoryPage.style.transform || 'translate3d(0,0,0)',opacity:directionStoryPage.style.opacity || 1},
      {transform:'translate3d(0,0,0)',opacity:1}
    ],{duration:220,easing:'ease-out'});
    directionStoryPage.style.transform = '';
    directionStoryPage.style.opacity = '';
    return;
  }
  if (dx<0 && currentDirectionIndex<directionShowcases.length-1) switchDirectionStory(currentDirectionIndex+1,1);
  else if (dx>0 && currentDirectionIndex>0) switchDirectionStory(currentDirectionIndex-1,-1);
  else if (dx>0 && currentDirectionIndex===0) {
    directionStoryPage.style.transform = '';
    directionStoryPage.style.opacity = '';
    closeDirectionStory();
  } else {
    directionStoryPage.style.transform = '';
    directionStoryPage.style.opacity = '';
  }
},{passive:true});
directionStoryShell?.addEventListener('touchcancel',()=>{
  directionStoryTouch = null;
  directionStoryPage.style.transform = '';
  directionStoryPage.style.opacity = '';
},{passive:true});

const brandLogoButton = document.getElementById('brandLogoButton');
const brandStory = document.getElementById('brandStory');
const brandEntryTrigger = document.getElementById('brandEntryTrigger');
const mainApp = document.querySelector('.app');

function prefersReducedMotion(){
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

function setBrandStoryVisible(visible){
  brandStory.hidden = !visible;
  brandStory.classList.toggle('open',visible);
  brandStory.setAttribute('aria-hidden',String(!visible));
  brandLogoButton.setAttribute('aria-expanded',String(visible));
  document.body.classList.toggle('brand-story-open',visible);
  mainApp.inert = visible;
  if (visible) { if (bgMusic && !bgMusic.paused) stopBackgroundMusic(); }
  else if (musicEnabled) startBackgroundMusic();
}

function openBrandStory(){
  if (!brandStory.hidden) return;
  setBrandStoryVisible(true);
  stopLibraryAutoplay();
  pushLayerHistory('brand-story');
  brandStory.querySelector('.welcome-scroll').scrollTop = 0;
  brandEntryTrigger.focus({preventScroll:true});
}

function closeBrandStory(options={}){
  if (brandStory.hidden) return;
  if (!options.fromHistory && requestLayerHistoryDismiss('brand-story')) return;
  setBrandStoryVisible(false);
  brandLogoButton.focus({preventScroll:true});
  startLibraryAutoplay();
  updateActiveNavigation();
  const activeSectionId = sectionTargets[activePrimarySectionIndex()]?.section?.id || 'news';
  announceSectionPortal(activeSectionId);
}

brandLogoButton.addEventListener('click',openBrandStory);
brandEntryTrigger.addEventListener('click',()=>closeBrandStory());

const achievementSheet = document.getElementById('achievementSheet');
const achievementSwipeViewport = document.getElementById('achievementSwipeViewport');
const achievementTrack = document.getElementById('achievementTrack');
const achievementTabOrder = ['projects','papers','books'];
let achievementTabIndex = 0;
let achievementCloseTimer = null;

function setAchievementTrackPosition(index=achievementTabIndex,dragX=0,animate=true){
  if (!achievementTrack) return;
  if (animate) achievementTrack.classList.remove('is-dragging');
  achievementTrack.style.transform = `translate3d(calc(-${index*33.333333}% + ${dragX}px),0,0)`;
}

function setAchievementTab(tab,options={}){
  const index = achievementTabOrder.indexOf(tab);
  const selected = achievementSheet?.querySelector(`[data-achieve-tab="${tab}"]`);
  if (index < 0 || !selected) return;
  achievementTabIndex = index;
  achievementSheet.querySelectorAll('[data-achieve-tab]').forEach(button=>{
    const active = button === selected;
    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', String(active));
  });
  achievementSheet.querySelectorAll('[data-achieve-panel]').forEach(panel=>{
    const active = panel.dataset.achievePanel === tab;
    panel.classList.toggle('active',active);
    panel.setAttribute('aria-hidden',String(!active));
    if (active && options.resetScroll !== false) panel.scrollTop = 0;
  });
  setAchievementTrackPosition(index,0,options.animate !== false);
}

function closeAchievementBySwipe(){
  if (!achievementTrack || achievementCloseTimer) return;
  const width = Math.max(achievementSwipeViewport?.clientWidth || 0,window.innerWidth);
  achievementTrack.classList.remove('is-dragging');
  achievementTrack.classList.add('is-closing');
  window.requestAnimationFrame(()=>{
    achievementTrack.style.transform = `translate3d(${Math.round(width*.52)}px,0,0)`;
  });
  achievementCloseTimer = window.setTimeout(()=>{
    closeSheet('achievementSheet');
    achievementTrack.classList.remove('is-closing');
    achievementCloseTimer = null;
    setAchievementTab('projects',{animate:false});
  },210);
}

function bindAchievementSwipe(){
  if (!achievementSwipeViewport || !achievementTrack) return;
  let startX = 0;
  let startY = 0;
  let startTime = 0;
  let lastX = 0;
  let lastTime = 0;
  let velocityX = 0;
  let lock = '';
  let tracking = false;

  const settle = (event,cancelled=false)=>{
    if (!tracking) return;
    const touch = event.changedTouches?.[0];
    const endX = touch ? touch.clientX : lastX;
    const dx = endX-startX;
    const elapsed = Math.max(1,performance.now()-startTime);
    const speed = Math.max(Math.abs(velocityX),Math.abs(dx)/elapsed);
    const width = Math.max(1,achievementSwipeViewport.clientWidth);
    const distanceTrigger = Math.min(58,Math.max(34,width*.11));
    const shouldMove = !cancelled && lock === 'horizontal'
      && (Math.abs(dx) >= distanceTrigger || (Math.abs(dx) >= 18 && speed >= .36));

    tracking = false;
    achievementTrack.classList.remove('is-dragging');

    if (!shouldMove) {
      setAchievementTrackPosition(achievementTabIndex,0,true);
      return;
    }
    if (dx < 0) {
      if (achievementTabIndex < achievementTabOrder.length-1) {
        setAchievementTab(achievementTabOrder[achievementTabIndex+1]);
      } else {
        setAchievementTrackPosition(achievementTabIndex,0,true);
      }
      return;
    }
    if (achievementTabIndex > 0) {
      setAchievementTab(achievementTabOrder[achievementTabIndex-1]);
      return;
    }
    closeAchievementBySwipe();
  };

  achievementSwipeViewport.addEventListener('touchstart',event=>{
    if (!achievementSheet.classList.contains('open') || event.touches.length !== 1 || achievementCloseTimer) {
      tracking = false;
      return;
    }
    const touch = event.touches[0];
    startX = lastX = touch.clientX;
    startY = touch.clientY;
    startTime = lastTime = performance.now();
    velocityX = 0;
    lock = '';
    tracking = true;
  },{passive:true});

  achievementSwipeViewport.addEventListener('touchmove',event=>{
    if (!tracking || event.touches.length !== 1) return;
    const touch = event.touches[0];
    const dx = touch.clientX-startX;
    const dy = touch.clientY-startY;
    if (!lock) {
      if (Math.abs(dx) < 7 && Math.abs(dy) < 7) return;
      if (Math.abs(dx) >= 8 && Math.abs(dx) > Math.abs(dy)*1.08) lock = 'horizontal';
      else if (Math.abs(dy) >= 14 && Math.abs(dy) > Math.abs(dx)*1.25) lock = 'vertical';
      else return;
    }
    if (lock !== 'horizontal') return;
    event.preventDefault();
    const now = performance.now();
    const deltaTime = Math.max(1,now-lastTime);
    velocityX = (touch.clientX-lastX)/deltaTime;
    lastX = touch.clientX;
    lastTime = now;

    let dragX = dx;
    if ((achievementTabIndex === 0 && dx > 0) || (achievementTabIndex === achievementTabOrder.length-1 && dx < 0)) {
      dragX = dx*.72;
    }
    achievementTrack.classList.add('is-dragging');
    setAchievementTrackPosition(achievementTabIndex,dragX,false);
  },{passive:false});

  achievementSwipeViewport.addEventListener('touchend',event=>settle(event),{passive:true});
  achievementSwipeViewport.addEventListener('touchcancel',event=>settle(event,true),{passive:true});
}

bindAchievementSwipe();

window.addEventListener('resize',()=>{
  if (achievementSheet?.classList.contains('open') && !achievementTrack?.classList.contains('is-dragging')) {
    setAchievementTrackPosition(achievementTabIndex,0,true);
  }
},{passive:true});

document.querySelectorAll('[data-achieve-tab]').forEach(button=>{
  button.addEventListener('click',()=>setAchievementTab(button.dataset.achieveTab));
});

const bottomNavLinks = [...document.querySelectorAll('.bottom-nav a')];
const sectionTargets = bottomNavLinks
  .map(link => ({link, section: document.querySelector(link.getAttribute('href'))}))
  .filter(item => item.section);

function getSectionScrollTop(target){
  const topbar = document.querySelector('.topbar');
  const topbarHeight = topbar ? topbar.getBoundingClientRect().height : 0;
  return Math.max(0, window.scrollY + target.getBoundingClientRect().top - topbarHeight - 12);
}

function setActiveNavigation(activeLink){
  bottomNavLinks.forEach(link => {
    const isActive = link === activeLink;
    link.classList.toggle('active', isActive);
    if (isActive) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

let sectionJumpInProgress = false;

function scrollToSectionFirstFrame(target){
  const root = document.documentElement;
  const previousInlineBehavior = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  window.scrollTo({top:getSectionScrollTop(target),left:0,behavior:'auto'});
  root.style.scrollBehavior = previousInlineBehavior;
}

function commitSectionJump(hash,updateHash){
  const target = document.querySelector(hash);
  if (!target) return;
  const matchingLink = bottomNavLinks.find(link => link.getAttribute('href') === hash);
  if (matchingLink) setActiveNavigation(matchingLink);
  scrollToSectionFirstFrame(target);
  if (updateHash) history.replaceState({...history.state,hclSection:hash},'',hash);
  window.requestAnimationFrame(updateActiveNavigation);
}

function jumpToSection(hash,updateHash=true,options={}){
  const target = document.querySelector(hash);
  if (!target || sectionJumpInProgress) return;
  const animate = options.transition !== false && !prefersReducedMotion();
  sectionJumpInProgress = true;
  commitSectionJump(hash,updateHash);
  const portal = target.matches('[data-section-portal]')
    ? target
    : target.querySelector('[data-section-portal]');
  if (animate && portal) {
    portal.classList.remove('nav-arrival');
    window.requestAnimationFrame(()=>portal.classList.add('nav-arrival'));
    window.setTimeout(()=>portal.classList.remove('nav-arrival'),280);
  }
  window.requestAnimationFrame(()=>{
    sectionJumpInProgress = false;
    if (portal) showGestureCue(portal,`portal-${portal.dataset.sectionPortal}`);
  });
}

document.querySelectorAll('a[href="#news"], a[href="#papers"], a[href="#projects"], a[href="#team"]').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    const isBottomNavigation = Boolean(link.closest('.bottom-nav'));
    jumpToSection(link.getAttribute('href'),true,{transition:isBottomNavigation});
  });
});

const updateActiveNavigation = () => {
  const topbar = document.querySelector('.topbar');
  const marker = (topbar ? topbar.getBoundingClientRect().height : 0) + 28;
  let current = sectionTargets[0];
  sectionTargets.forEach(item => {
    if (item.section.getBoundingClientRect().top <= marker) current = item;
  });
  if (current) {
    setActiveNavigation(current.link);
    document.querySelectorAll('[data-section-portal]').forEach(portal=>{
      portal.classList.toggle('is-section-active',portal.dataset.sectionPortal === current.section.id);
    });
    announceSectionPortal(current.section.id);
  }
};
window.addEventListener('scroll', updateActiveNavigation, {passive:true});
window.addEventListener('resize', updateActiveNavigation);
window.addEventListener('hashchange', () => {
  if (location.hash === '#news' || location.hash === '#papers' || location.hash === '#projects' || location.hash === '#team') jumpToSection(location.hash, false, {transition:false});
});
if (location.hash === '#news' || location.hash === '#papers' || location.hash === '#projects' || location.hash === '#team') {
  window.setTimeout(() => jumpToSection(location.hash, false, {transition:false}), 80);
}

const sectionPortalNames = {
  news:{zh:'疗愈动态',en:'Healing Updates'},
  papers:{zh:'论文成果',en:'Publications'},
  projects:{zh:'疗愈项目',en:'Healing Projects'},
  team:{zh:'团队介绍',en:'Team'}
};
let announcedPortalId = '';

function activePrimarySectionIndex(){
  const activeLink = bottomNavLinks.find(link=>link.classList.contains('active'));
  const index = sectionTargets.findIndex(item=>item.link === activeLink);
  return Math.max(0,index);
}

function announceSectionPortal(id){
  if (!id || id === announcedPortalId || !brandStory?.hidden) return;
  announcedPortalId = id;
  const name = sectionPortalNames[id];
  if (!name) return;
  showNavigationToast(usesChineseContent()?`已浏览到新板块 · ${name.zh}`:`Now viewing · ${name.en}`,1450);
}

function setupSectionPortalObserver(){
  const portals = [...document.querySelectorAll('[data-section-portal]')];
  if (!portals.length) return;
  if (!('IntersectionObserver' in window)) {
    portals[0].classList.add('is-section-active');
    return;
  }
  const observer = new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if (!entry.isIntersecting || entry.intersectionRatio < .42) return;
      const id = entry.target.dataset.sectionPortal;
      portals.forEach(portal=>portal.classList.toggle('is-section-active',portal === entry.target));
      announceSectionPortal(id);
    });
  },{threshold:[.42,.62],rootMargin:'-8% 0px -44% 0px'});
  portals.forEach(portal=>observer.observe(portal));
}

function pushMainHistoryGuard(){
  try {
    history.pushState({...history.state,hclBase:false,hclMain:true,hclLayer:null},'',location.href);
  } catch (error) {}
}

function initializeSafeBackNavigation(){
  try {
    if (!history.state?.hclBase && !history.state?.hclMain) {
      history.replaceState({...history.state,hclBase:true,hclMain:false,hclLayer:null},'',location.href);
      history.pushState({...history.state,hclBase:false,hclMain:true,hclLayer:null},'',location.href);
    } else if (history.state?.hclBase) {
      pushMainHistoryGuard();
    }
    safeBackReady = true;
  } catch (error) {
    safeBackReady = false;
  }
}

function navigateToPreviousPrimarySection(){
  const index = activePrimarySectionIndex();
  if (index <= 0) return false;
  const previous = sectionTargets[index-1];
  if (!previous) return false;
  jumpToSection(previous.link.getAttribute('href'),false,{transition:false});
  const name = sectionPortalNames[previous.section.id];
  showNavigationToast(usesChineseContent()?`返回上一级 · ${name.zh}`:`Back one level · ${name.en}`);
  return true;
}

function navigateUpOneLevel(){
  if (fullReader?.classList.contains('open')) {
    requestCloseFullReader();
    return true;
  }
  if (!directionStory?.hidden) {
    closeDirectionStory();
    return true;
  }
  if (updateShowcase && !updateShowcase.hidden) {
    closeHealingUpdate();
    return true;
  }
  if (!projectShowcase?.hidden) {
    closeBuiltProject();
    return true;
  }
  if (!copyrightPage?.hidden) {
    closeCopyrightPage();
    return true;
  }
  const openSheets = [...document.querySelectorAll('.sheet.open')];
  if (openSheets.length) {
    const topSheet = openSheets[openSheets.length-1];
    closeSheet(topSheet.id);
    return true;
  }
  if (!brandStory?.hidden) {
    closeBrandStory();
    return true;
  }
  if (navigateToPreviousPrimarySection()) return true;
  showNavigationToast(usesChineseContent()?'当前为首个板块 · 浏览器再次返回可退出':'You are at the first section · use Back again to exit',2200);
  return false;
}

function setupEdgeBackGesture(){
  let edgeTouch = null;
  document.addEventListener('touchstart',event=>{
    if (event.touches.length !== 1) {
      edgeTouch = null;
      return;
    }
    const touch = event.touches[0];
    if (touch.clientX > 28) {
      edgeTouch = null;
      return;
    }
    edgeTouch = {x:touch.clientX,y:touch.clientY,time:performance.now()};
    document.documentElement.classList.add('edge-back-tracking');
  },{passive:true});
  document.addEventListener('touchend',event=>{
    document.documentElement.classList.remove('edge-back-tracking');
    if (!edgeTouch || event.changedTouches.length !== 1) {
      edgeTouch = null;
      return;
    }
    const touch = event.changedTouches[0];
    const dx = touch.clientX-edgeTouch.x;
    const dy = touch.clientY-edgeTouch.y;
    const elapsed = performance.now()-edgeTouch.time;
    edgeTouch = null;
    if (dx < 72 || elapsed > 950 || Math.abs(dx) < Math.abs(dy)*1.3) return;
    navigateUpOneLevel();
  },{passive:true});
  document.addEventListener('touchcancel',()=>{
    edgeTouch = null;
    document.documentElement.classList.remove('edge-back-tracking');
  },{passive:true});
}

updateActiveNavigation();

function updateReaderOverview(p){
  document.getElementById('readerOverview').innerHTML = `
    <div class="overview-grid">
      <div class="info-card">
        <h4>${usesChineseContent()?'成果信息':'Publication Overview'}</h4>
        <p>${usesChineseContent()?p.descZh:p.descEn}</p>
      </div>
      <div class="info-card">
        <h4>${usesChineseContent()?'元数据':'Metadata'}</h4>
        <div class="info-table">
          <div class="item"><small>${usesChineseContent()?'年份':'Year'}</small><b>${p.year}</b></div>
          <div class="item"><small>${usesChineseContent()?'主题':'Theme'}</small><b>${usesChineseContent()?p.themeZh:p.themeEn}</b></div>
          <div class="item"><small>${usesChineseContent()?'作者':'Authors'}</small><b>${usesChineseContent()?p.authorsZh:p.authorsEn}</b></div>
          <div class="item"><small>${usesChineseContent()?'期刊 / 来源':'Venue'}</small><b>${usesChineseContent()?p.venueZh:p.venueEn}</b></div>
          <div class="item"><small>${usesChineseContent()?'页数':'Pages'}</small><b>${p.pageCount}</b></div>
          <div class="item"><small>${usesChineseContent()?'文件':'File'}</small><b>PDF</b></div>
        </div>
      </div>
    </div>`;
}

const readerSheet = document.getElementById('readerSheet');
const readerOverviewTab = document.getElementById('readerOverviewTab');
const readerWebTab = document.getElementById('readerWebTab');
const readerOverviewPane = document.getElementById('readerOverviewPane');
const readerWebPane = document.getElementById('readerWebPane');
const readerPreviewImage = document.getElementById('readerPreviewImage');
const readerPreviewMeta = document.getElementById('readerPreviewMeta');
const readerPreviewStatus = document.getElementById('readerPreviewStatus');
const openFullReaderButton = document.getElementById('openFullReader');
const fullReader = document.getElementById('fullReader');
const fullReaderTitle = document.getElementById('fullReaderTitle');
const readerScroll = document.getElementById('readerScroll');
const readerPageCounter = document.getElementById('readerPageCounter');
const readerProgressBar = document.getElementById('readerProgressBar');
const readerZoomIndicator = document.getElementById('readerZoomIndicator');
let readerScrollFrame = null;
let fullReaderWasFullscreen = false;
let fullReaderClosing = false;
let fullReaderHistoryPushed = false;
const fullReaderZoom = {
  page:null,
  img:null,
  scale:1,
  x:0,
  y:0,
  mode:'',
  startDistance:0,
  startScale:1,
  anchorX:0,
  anchorY:0,
  panStartX:0,
  panStartY:0,
  startX:0,
  startY:0
};

function clampNumber(value,min,max){
  return Math.min(max,Math.max(min,value));
}

function touchDistance(first,second){
  return Math.hypot(second.clientX-first.clientX,second.clientY-first.clientY);
}

function touchMidpoint(first,second){
  return {
    x:(first.clientX+second.clientX)/2,
    y:(first.clientY+second.clientY)/2
  };
}

function currentFullReaderPage(){
  const pages = [...document.querySelectorAll('#readerPages .reader-page')];
  if (!pages.length) return null;
  const pageHeight = Math.max(1,readerScroll.clientHeight);
  const index = clampNumber(Math.round(readerScroll.scrollTop/pageHeight),0,pages.length-1);
  return pages[index];
}

function setFullReaderZoomTarget(page){
  if (!page) return false;
  const img = page.querySelector('img');
  if (!img) return false;
  if (fullReaderZoom.img && fullReaderZoom.img !== img) resetFullReaderZoom();
  fullReaderZoom.page = page;
  fullReaderZoom.img = img;
  return true;
}

function clampFullReaderPan(){
  const {page,img,scale} = fullReaderZoom;
  if (!page || !img || scale <= 1) {
    fullReaderZoom.x = 0;
    fullReaderZoom.y = 0;
    return;
  }
  const maxX = Math.max(0,(img.offsetWidth*scale-page.clientWidth)/2);
  const maxY = Math.max(0,(img.offsetHeight*scale-page.clientHeight)/2);
  fullReaderZoom.x = clampNumber(fullReaderZoom.x,-maxX,maxX);
  fullReaderZoom.y = clampNumber(fullReaderZoom.y,-maxY,maxY);
}

function renderFullReaderZoom(){
  const {page,img,scale,x,y} = fullReaderZoom;
  const zoomed = Boolean(img && scale > 1.001);
  if (img) img.style.transform = zoomed ? `translate3d(${x}px,${y}px,0) scale(${scale})` : '';
  page?.classList.toggle('is-zoomed',zoomed);
  fullReader.classList.toggle('is-zoomed',zoomed);
  readerZoomIndicator.textContent = `${Math.round(scale*100)}%`;
}

function resetFullReaderZoom(){
  if (fullReaderZoom.img) fullReaderZoom.img.style.transform = '';
  fullReaderZoom.page?.classList.remove('is-zoomed');
  Object.assign(fullReaderZoom,{
    page:null,
    img:null,
    scale:1,
    x:0,
    y:0,
    mode:'',
    startDistance:0,
    startScale:1,
    anchorX:0,
    anchorY:0,
    panStartX:0,
    panStartY:0,
    startX:0,
    startY:0
  });
  fullReader.classList.remove('is-zoomed','is-zoom-interacting');
  readerZoomIndicator.textContent = '100%';
}

function beginFullReaderPinch(event){
  const page = event.target.closest?.('.reader-page') || currentFullReaderPage();
  if (!setFullReaderZoomTarget(page)) return;
  const [first,second] = event.touches;
  const midpoint = touchMidpoint(first,second);
  const rect = fullReaderZoom.page.getBoundingClientRect();
  fullReaderZoom.mode = 'pinch';
  fullReaderZoom.startDistance = Math.max(1,touchDistance(first,second));
  fullReaderZoom.startScale = fullReaderZoom.scale;
  fullReaderZoom.anchorX = (midpoint.x-(rect.left+rect.width/2)-fullReaderZoom.x)/fullReaderZoom.scale;
  fullReaderZoom.anchorY = (midpoint.y-(rect.top+rect.height/2)-fullReaderZoom.y)/fullReaderZoom.scale;
  fullReader.classList.add('is-zoom-interacting');
  event.preventDefault();
}

function beginFullReaderPan(event){
  if (fullReaderZoom.scale <= 1 || event.touches.length !== 1) return;
  const page = event.target.closest?.('.reader-page');
  if (page !== fullReaderZoom.page) return;
  const touch = event.touches[0];
  fullReaderZoom.mode = 'pan';
  fullReaderZoom.panStartX = touch.clientX;
  fullReaderZoom.panStartY = touch.clientY;
  fullReaderZoom.startX = fullReaderZoom.x;
  fullReaderZoom.startY = fullReaderZoom.y;
  fullReader.classList.add('is-zoom-interacting');
  event.preventDefault();
}

readerScroll.addEventListener('touchstart',event=>{
  if (!fullReader.classList.contains('open')) return;
  if (event.touches.length === 2) beginFullReaderPinch(event);
  else if (event.touches.length === 1) beginFullReaderPan(event);
},{passive:false});

readerScroll.addEventListener('touchmove',event=>{
  if (!fullReader.classList.contains('open')) return;
  if (event.touches.length === 2) {
    if (fullReaderZoom.mode !== 'pinch') beginFullReaderPinch(event);
    if (fullReaderZoom.mode !== 'pinch' || !fullReaderZoom.page) return;
    const [first,second] = event.touches;
    const midpoint = touchMidpoint(first,second);
    const rect = fullReaderZoom.page.getBoundingClientRect();
    fullReaderZoom.scale = clampNumber(
      fullReaderZoom.startScale*(touchDistance(first,second)/fullReaderZoom.startDistance),
      1,
      4
    );
    fullReaderZoom.x = midpoint.x-(rect.left+rect.width/2)-fullReaderZoom.anchorX*fullReaderZoom.scale;
    fullReaderZoom.y = midpoint.y-(rect.top+rect.height/2)-fullReaderZoom.anchorY*fullReaderZoom.scale;
    clampFullReaderPan();
    renderFullReaderZoom();
    event.preventDefault();
    return;
  }
  if (event.touches.length === 1 && fullReaderZoom.mode === 'pan' && fullReaderZoom.scale > 1) {
    const touch = event.touches[0];
    fullReaderZoom.x = fullReaderZoom.startX+(touch.clientX-fullReaderZoom.panStartX);
    fullReaderZoom.y = fullReaderZoom.startY+(touch.clientY-fullReaderZoom.panStartY);
    clampFullReaderPan();
    renderFullReaderZoom();
    event.preventDefault();
  }
},{passive:false});

readerScroll.addEventListener('touchend',event=>{
  if (!fullReaderZoom.mode) return;
  if (event.touches.length === 1 && fullReaderZoom.scale > 1) {
    const touch = event.touches[0];
    fullReaderZoom.mode = 'pan';
    fullReaderZoom.panStartX = touch.clientX;
    fullReaderZoom.panStartY = touch.clientY;
    fullReaderZoom.startX = fullReaderZoom.x;
    fullReaderZoom.startY = fullReaderZoom.y;
    return;
  }
  fullReaderZoom.mode = '';
  fullReader.classList.remove('is-zoom-interacting');
  if (fullReaderZoom.scale < 1.04) {
    fullReaderZoom.scale = 1;
    fullReaderZoom.x = 0;
    fullReaderZoom.y = 0;
  }
  clampFullReaderPan();
  renderFullReaderZoom();
},{passive:true});

readerScroll.addEventListener('touchcancel',()=>{
  fullReaderZoom.mode = '';
  fullReader.classList.remove('is-zoom-interacting');
  clampFullReaderPan();
  renderFullReaderZoom();
},{passive:true});

function setPublicationTab(tab){
  const showOverview = tab !== 'web';
  readerOverviewTab.classList.toggle('active', showOverview);
  readerWebTab.classList.toggle('active', !showOverview);
  readerOverviewTab.setAttribute('aria-selected', String(showOverview));
  readerWebTab.setAttribute('aria-selected', String(!showOverview));
  readerOverviewPane.hidden = !showOverview;
  readerWebPane.hidden = showOverview;
  if (!showOverview) {
    window.setTimeout(()=>openFullReaderButton.focus({preventScroll:true}),30);
  }
}

document.querySelectorAll('[data-reader-tab]').forEach(button=>{
  button.addEventListener('click',()=>setPublicationTab(button.dataset.readerTab));
});

function bindHorizontalSwipe(element, onSwipe){
  if (!element) return;
  let startX = 0;
  let startY = 0;
  let startTime = 0;
  let tracking = false;
  let verticalGesture = false;

  element.addEventListener('touchstart', event=>{
    if (event.touches.length !== 1) {
      tracking = false;
      return;
    }
    const touch = event.touches[0];
    startX = touch.clientX;
    startY = touch.clientY;
    startTime = performance.now();
    tracking = true;
    verticalGesture = false;
  }, {passive:true});

  element.addEventListener('touchmove', event=>{
    if (!tracking || event.touches.length !== 1) return;
    const touch = event.touches[0];
    const dx = touch.clientX - startX;
    const dy = touch.clientY - startY;
    if (Math.abs(dy) > 18 && Math.abs(dy) > Math.abs(dx)) verticalGesture = true;
  }, {passive:true});

  element.addEventListener('touchend', event=>{
    if (!tracking || verticalGesture || event.changedTouches.length !== 1) {
      tracking = false;
      return;
    }
    const touch = event.changedTouches[0];
    const dx = touch.clientX - startX;
    const dy = touch.clientY - startY;
    const elapsed = performance.now() - startTime;
    tracking = false;
    if (elapsed > 900 || Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.25) return;
    onSwipe(dx > 0 ? 'right' : 'left');
  }, {passive:true});

  element.addEventListener('touchcancel', ()=>{
    tracking = false;
  }, {passive:true});
}

bindHorizontalSwipe(readerSheet, direction=>{
  if (!readerSheet.classList.contains('open') || fullReader.classList.contains('open')) return;
  if (direction === 'right') closeSheet('readerSheet');
});

function updateReaderPagePosition(){
  readerScrollFrame = null;
  if (!currentPaper || !fullReader.classList.contains('open')) return;
  const pageHeight = Math.max(1, readerScroll.clientHeight);
  const pageIndex = Math.min(currentPaper.pageCount, Math.max(1, Math.round(readerScroll.scrollTop / pageHeight) + 1));
  readerPageCounter.textContent = `${pageIndex} / ${currentPaper.pageCount}`;
  readerProgressBar.style.width = `${(pageIndex / currentPaper.pageCount) * 100}%`;
}

readerScroll.addEventListener('scroll',()=>{
  if (readerScrollFrame) return;
  readerScrollFrame = window.requestAnimationFrame(updateReaderPagePosition);
},{passive:true});

function resetFullReaderPages(){
  const wrap = document.getElementById('readerPages');
  resetFullReaderZoom();
  readerScroll.scrollTop = 0;
  wrap.innerHTML = '';
  wrap.dataset.loaded = '';
  readerPageCounter.textContent = currentPaper ? `1 / ${currentPaper.pageCount}` : '1 / 1';
  readerProgressBar.style.width = currentPaper ? `${100 / currentPaper.pageCount}%` : '0%';
}

function loadFullReaderPages(p){
  const wrap = document.getElementById('readerPages');
  if (wrap.dataset.loaded === p.slug) return;
  wrap.innerHTML = p.pages.map((src, idx)=>`
    <figure class="reader-page" data-page="${idx+1}">
      <img src="${src}" alt="${(usesChineseContent()?p.fullTitleZh:p.fullTitleEn)} · ${usesChineseContent()?'第':'Page'} ${idx+1} ${usesChineseContent()?'页':''}" decoding="async" loading="${idx < 2 ? 'eager' : 'lazy'}" fetchpriority="${idx < 2 ? 'high' : 'low'}">
      <figcaption>${idx+1} / ${p.pageCount}</figcaption>
    </figure>`).join('');
  wrap.dataset.loaded = p.slug;
  readerScroll.scrollTop = 0;
  readerPageCounter.textContent = `1 / ${p.pageCount}`;
  readerProgressBar.style.width = `${100 / p.pageCount}%`;

  [...wrap.querySelectorAll('img')].forEach(img=>{
    const settle = ok=>{
      const page = img.closest('.reader-page');
      if (page.dataset.settled) return;
      page.dataset.settled = 'true';
      if (ok) page.classList.add('is-ready');
      else {
        page.classList.add('is-error');
        img.remove();
        page.insertAdjacentHTML('afterbegin', `<span>${usesChineseContent()?'本页暂未载入':'This page could not be loaded'}</span>`);
      }
    };
    img.addEventListener('load',()=>settle(true),{once:true});
    img.addEventListener('error',()=>settle(false),{once:true});
    if (img.complete) settle(img.naturalWidth > 0);
  });
}

function pushFullReaderHistory(){
  if (history.state?.hclFullReader) {
    fullReaderHistoryPushed = true;
    return;
  }
  try {
    history.pushState({...(history.state || {}), hclFullReader:true, slug:currentPaper?.slug || ''}, '', location.href);
    fullReaderHistoryPushed = true;
  } catch (error) {
    fullReaderHistoryPushed = false;
  }
}

function openFullReader(){
  if (!currentPaper || fullReader.classList.contains('open')) return;
  fullReaderTitle.textContent = usesChineseContent()?currentPaper.fullTitleZh:currentPaper.fullTitleEn;
  resetFullReaderPages();
  loadFullReaderPages(currentPaper);
  fullReader.classList.add('open');
  fullReader.setAttribute('aria-hidden','false');
  document.body.style.overflow='hidden';
  pushFullReaderHistory();
  window.setTimeout(()=>showGestureCue(
    fullReader,
    'page-reader-vertical',
    {coach:true,direction:'vertical',label:usesChineseContent()?'向上滑动逐页阅读':'SWIPE UP TO READ PAGE BY PAGE'}
  ),360);

  const requestFullscreen = fullReader.requestFullscreen || fullReader.webkitRequestFullscreen;
  if (requestFullscreen && !(document.fullscreenElement || document.webkitFullscreenElement)) {
    try {
      const request = requestFullscreen === fullReader.requestFullscreen
        ? requestFullscreen.call(fullReader,{navigationUI:'hide'})
        : requestFullscreen.call(fullReader);
      request?.then?.(()=>{ fullReaderWasFullscreen = true; }).catch?.(()=>{});
    } catch (error) {}
  }
}

function finishCloseFullReader(){
  resetFullReaderZoom();
  fullReader.classList.remove('open');
  fullReader.setAttribute('aria-hidden','true');
  fullReaderWasFullscreen = false;
  fullReaderClosing = false;
  if (![...document.querySelectorAll('.sheet.open')].length) document.body.style.overflow='';
  if (readerSheet?.classList.contains('open')) {
    window.setTimeout(()=>{
      setPublicationTab('web');
      try { openFullReaderButton.focus({preventScroll:true}); } catch (error) {}
    },40);
  } else {
    document.body.style.overflow='';
    window.setTimeout(returnToOpenedPaperCard,60);
  }
}

function closeFullReader(options={}){
  if (!fullReader.classList.contains('open') || fullReaderClosing) return;
  fullReaderClosing = true;
  const fullscreenElement = document.fullscreenElement || document.webkitFullscreenElement;
  if (fullscreenElement && !options.skipFullscreenExit) {
    const exitFullscreen = document.exitFullscreen || document.webkitExitFullscreen;
    try {
      const result = exitFullscreen?.call(document);
      if (result?.then) {
        result.catch(()=>{}).finally(finishCloseFullReader);
        return;
      }
    } catch (error) {}
  }
  finishCloseFullReader();
}

function requestCloseFullReader(){
  if (fullReaderHistoryPushed && history.state?.hclFullReader) {
    if (!historyDismissPending) {
      historyDismissPending = 'full-reader';
      history.back();
    }
  } else {
    closeFullReader();
  }
}

function openReader(slug){
  readerReturnSlug = slug;
  currentPaper = data.papers.find(x=>x.slug===slug);
  if (!currentPaper) return;
  document.getElementById('readerTitle').textContent = usesChineseContent()?currentPaper.fullTitleZh:currentPaper.fullTitleEn;
  document.getElementById('readerSourceMeta').textContent = usesChineseContent()
    ? `${currentPaper.authorsZh} · ${currentPaper.year} · ${currentPaper.pageCount} 页`
    : `${currentPaper.authorsEn} · ${currentPaper.year} · ${currentPaper.pageCount} pages`;
  updateReaderOverview(currentPaper);
  readerPreviewMeta.textContent = usesChineseContent()
    ? `${currentPaper.pageCount} 页`
    : `${currentPaper.pageCount} pages`;
  readerPreviewStatus.textContent = usesChineseContent()?'正在载入论文第一页':'Loading the first page';
  readerPreviewImage.src = '';
  readerPreviewImage.alt = `${usesChineseContent()?currentPaper.fullTitleZh:currentPaper.fullTitleEn} · ${usesChineseContent()?'第一页':'first page'}`;
  readerPreviewImage.src = currentPaper.pages[0];
  setPublicationTab('web');
  resetFullReaderPages();
  openSheet('readerSheet');
}

readerPreviewImage.addEventListener('load',()=>{
  readerPreviewStatus.textContent = t('readerPreviewReady');
  openFullReaderButton.classList.add('is-ready');
});
readerPreviewImage.addEventListener('error',()=>{
  readerPreviewStatus.textContent = t('readerFailed');
  openFullReaderButton.classList.remove('is-ready');
});
openFullReaderButton.addEventListener('click',openFullReader);
bindHorizontalSwipe(fullReader, direction=>{
  if (fullReader.classList.contains('is-zoomed') || fullReader.classList.contains('is-zoom-interacting')) return;
  if (direction === 'right') requestCloseFullReader();
});

function handleFullReaderFullscreenChange(){
  const fullscreenElement = document.fullscreenElement || document.webkitFullscreenElement;
  if (fullscreenElement === fullReader) {
    fullReaderWasFullscreen = true;
    return;
  }
  if (!fullscreenElement && fullReaderWasFullscreen && fullReader.classList.contains('open') && !fullReaderClosing) {
    if (history.state?.hclFullReader) history.back();
    else closeFullReader({skipFullscreenExit:true});
  }
}
document.addEventListener('fullscreenchange',handleFullReaderFullscreenChange);
document.addEventListener('webkitfullscreenchange',handleFullReaderFullscreenChange);

window.addEventListener('popstate',event=>{
  historyDismissPending = '';
  if (fullReader.classList.contains('open')) {
    fullReaderHistoryPushed = false;
    closeFullReader();
    return;
  }
  if (!directionStory.hidden) {
    closeDirectionStory({fromHistory:true});
    return;
  }
  if (updateShowcase && !updateShowcase.hidden) {
    closeHealingUpdate({fromHistory:true});
    return;
  }
  if (!projectShowcase.hidden) {
    closeBuiltProject({fromHistory:true});
    return;
  }
  if (!copyrightPage.hidden) {
    closeCopyrightPage({fromHistory:true});
    return;
  }
  const openSheets = [...document.querySelectorAll('.sheet.open')];
  if (openSheets.length) {
    closeSheet(openSheets[openSheets.length-1].id,{fromHistory:true});
    return;
  }
  if (!brandStory.hidden) {
    closeBrandStory({fromHistory:true});
    return;
  }
  if (event.state?.hclBase) {
    if (navigateToPreviousPrimarySection()) {
      pushMainHistoryGuard();
      return;
    }
    if (Date.now() < exitBackArmedUntil) {
      exitBackArmedUntil = 0;
      history.back();
      return;
    }
    exitBackArmedUntil = Date.now()+1800;
    showNavigationToast(usesChineseContent()?'已返回首个板块 · 再返回一次退出网页':'At the first section · press Back again to exit',1800);
    pushMainHistoryGuard();
  }
});

document.addEventListener('keydown',event=>{
  if (!brandStory.hidden && event.key === 'Escape') {
    event.preventDefault();
    event.stopImmediatePropagation();
    closeBrandStory();
    return;
  }
  if (!copyrightPage.hidden && event.key === 'Escape') {
    event.preventDefault();
    closeCopyrightPage();
    return;
  }
  if (updateShowcase && !updateShowcase.hidden) {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeHealingUpdate();
      return;
    }
  }
  if (!projectShowcase.hidden) {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeBuiltProject();
      return;
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setProjectGalleryIndex(currentProjectImageIndex-1);
      return;
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      setProjectGalleryIndex(currentProjectImageIndex+1);
      return;
    }
  }
  if (!directionStory.hidden) {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeDirectionStory();
      return;
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      switchDirectionStory(currentDirectionIndex-1,-1);
      return;
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      switchDirectionStory(currentDirectionIndex+1,1);
      return;
    }
  }
  if (fullReader.classList.contains('open')) {
    if (event.key === 'Escape') {
      event.preventDefault();
      requestCloseFullReader();
      return;
    }
    const forward = event.key === 'ArrowDown' || event.key === 'PageDown' || event.key === ' ';
    const backward = event.key === 'ArrowUp' || event.key === 'PageUp';
    if (!forward && !backward) return;
    if (fullReader.classList.contains('is-zoomed')) return;
    event.preventDefault();
    readerScroll.scrollBy({top:(forward ? 1 : -1) * readerScroll.clientHeight,behavior:'smooth'});
    return;
  }
  if (event.key === 'Escape') document.querySelectorAll('.sheet.open').forEach(el=>closeSheet(el.id));
});

const shownGestureCues = new Set();

function gestureCueMarkup(direction,label){
  const horizontalArrow = '<path class="gesture-arrow gesture-arrow-x" d="M7 29h22m-22 0 4-3m-4 3 4 3m18-3-4-3m4 3-4 3"/>';
  const verticalArrow = '<path class="gesture-arrow gesture-arrow-y" d="M31 7v20m0-20-3 4m3-4 3 4m-3 16-3-4m3 4 3-4"/>';
  const arrow = direction === 'horizontal'
    ? horizontalArrow
    : direction === 'both'
      ? `${horizontalArrow}${verticalArrow}`
      : verticalArrow;
  return `
    <svg viewBox="0 0 38 34" aria-hidden="true">
      <rect class="gesture-phone" x="9" y="2" width="18" height="29" rx="4"/>
      <rect class="gesture-screen" x="12" y="6" width="12" height="19" rx="1.5"/>
      <g class="gesture-hand">
        <path d="M24.4 18.2c-.2-1.3-1.7-1.7-2.4-.8l-.1-4c0-1.7-2.5-1.7-2.5 0v5.2l-1-1.2c-1-1.2-2.8.3-1.9 1.5l2.9 4c.6.8 1.5 1.2 2.5 1.2h2.4c1.6 0 2.8-1.2 2.8-2.8v-3c0-1.4-1.8-1.8-2.7-.9z"/>
      </g>
      ${arrow}
    </svg>
    <small>${label}</small>`;
}

function ensureGestureCue(target,key,options={}){
  if (!target) return null;
  let cue = target.querySelector(`.gesture-cue[data-gesture-key="${key}"]`);
  if (cue) return cue;
  const direction = options.direction || (key.includes('horizontal')?'horizontal':key.includes('both')?'both':'vertical');
  cue = document.createElement('div');
  cue.className = `gesture-cue gesture-cue--${direction}${options.coach?' gesture-cue--coach':''}`;
  cue.dataset.gestureKey = key;
  cue.setAttribute('aria-hidden','true');
  const chinese = usesChineseContent();
  const label = options.label || (
    direction === 'horizontal'
      ? (chinese?'左右滑动查看更多':'SWIPE FOR MORE')
      : direction === 'both'
        ? (chinese?'上下滑动阅读 · 左右滑动切换':'SWIPE VERTICALLY · SWIPE SIDEWAYS')
        : (chinese?'向上滑动查看更多':'SWIPE UP FOR MORE')
  );
  cue.innerHTML = gestureCueMarkup(direction,label);
  target.appendChild(cue);
  return cue;
}

function showGestureCue(target,key,options={}){
  if (!target || shownGestureCues.has(key) || (document.body.classList.contains('brand-story-open') && !options.allowWhileBrand)) return;
  const cue = ensureGestureCue(target,key,options);
  if (!cue) return;
  shownGestureCues.add(key);
  window.requestAnimationFrame(()=>cue.classList.add('is-visible'));
  const dismiss = ()=>{
    cue.classList.remove('is-visible');
    target.removeEventListener('touchstart',dismiss);
    target.removeEventListener('pointerdown',dismiss);
    target.removeEventListener('wheel',dismiss);
  };
  target.addEventListener('touchstart',dismiss,{passive:true});
  target.addEventListener('pointerdown',dismiss,{passive:true});
  target.addEventListener('wheel',dismiss,{passive:true});
  window.setTimeout(dismiss,options.coach?2350:2600);
}

function initGestureGuides(){
  const verticalPortals = [...document.querySelectorAll('[data-section-portal]')];
  verticalPortals.forEach(portal=>ensureGestureCue(portal,`portal-${portal.dataset.sectionPortal}`));
  ensureGestureCue(libraryCarousel,'library-horizontal');

  const directionMini = directionStoryScrollHint?.querySelector('i');
  if (directionMini) {
    directionMini.className = 'gesture-mini';
    directionMini.textContent = '';
  }

  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if (!entry.isIntersecting || entry.intersectionRatio < .58) return;
      const target = entry.target;
      if (target === libraryCarousel) showGestureCue(target,'library-horizontal');
      else showGestureCue(target,`portal-${target.dataset.sectionPortal}`);
    });
  },{threshold:[.58]});
  verticalPortals.forEach(portal=>observer.observe(portal));
  if (libraryCarousel) observer.observe(libraryCarousel);
}


/* V17 · Arabic numerals restored. Transition-page numbering is hidden by CSS only. */
applyStaticText();
renderProfile();
renderHealingNews();
renderNewsPortal();
setupLibraryCarousel();
initGestureGuides();
r29BindProjectFilters();
renderBuiltProjects();
renderTeam();
renderAchievementSheet();
renderFilters();
renderWall();
initializeSafeBackNavigation();
setupSectionPortalObserver();
setupEdgeBackGesture();
if (!location.hash) openBrandStory();
if (activeGlobalLanguage && ALL_GOOGLE_LANGUAGE_OPTIONS.some(item => item.code === activeGlobalLanguage)) {
  window.setTimeout(() => {
    const storedCode = activeGlobalLanguage;
    activeGlobalLanguage = '';
    applyInPageGoogleTranslation(storedCode);
  }, 80);
}
