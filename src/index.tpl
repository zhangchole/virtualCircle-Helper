<!doctype html><html lang="zh-CN">
<!--
本许可适用于项目原创代码，不包含游戏图标等第三方素材。
/*LICENSE*/
-->
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>虚环 · 芯盒排布助手</title><script>
const themeKey = 'virtualring.theme';
try {
 const savedTheme = localStorage.getItem(themeKey);
 if (savedTheme === 'dark' || savedTheme === 'light') document.documentElement.dataset.theme = savedTheme;
} catch {}
</script><style>/*CSS*/</style></head>
<body>
<header><div class="wrap top"><h1 class="brand"><svg width="37" height="37" viewBox="0 0 40 40"><path fill="#6538eb" d="M1 11 20 0l19 11-19 11zM1 16l16 9v14L1 30zM39 16l-16 9v14l16-9z"/><path fill="white" d="m12 11 8-5 8 5-8 5z"/></svg><div>虚环 <span>/</span> 芯盒排布助手</div><small id="buildInfo"></small></h1><a class="headerLink" href="https://www.bilibili.com/video/BV1Tu1fz3Ee2" target="_blank" rel="noopener noreferrer">B 站演示</a><a class="headerLink" href="https://github.com/zhangchole/virtualCircle-Helper/issues" target="_blank" rel="noopener noreferrer">反馈问题</a><button id="guide" aria-haspopup="dialog" onclick="showGuide()">公告与指南</button><button id="advanced" aria-haspopup="dialog" onclick="advancedOptions()">高级选项</button><button id="configButton" onclick="configMenu()" aria-haspopup="dialog">导入 / 导出</button><div class="topShop"><label for="budgetToggle">规划模式：</label><select required id="budgetToggle" aria-label="规划模式" onchange="changePool(this.value)"><option value="" disabled>请选择</option><option value="stock">仅库存卡</option><option value="free">全部免费</option><option value="shop">商店规划</option></select><button id="topPT" hidden title="预计花费 / 总预算 · 点击查看商店" onclick="leftView(true)"></button></div><button id="newRound" aria-haspopup="dialog" onclick="confirmNewRound()">新一局</button><button id="themeToggle" type="button" aria-label="深色模式" aria-pressed="false" title="切换深浅模式">
<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
<path class="moon" d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/>
<g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></g>
</svg></button></div></header>
<main class="wrap">
<div class="layout">
<section class="left pane">
<div class="sideTabs"><button id="teamTab" onclick="leftView(false)">阵容设置</button><button id="marketTab" onclick="leftView(true)">心得图鉴</button></div>
<div id="market" hidden>
<div class="filters">
<p id="atlasHint">您可以点击或者拖动，将对应心得卡加入牌库。</p>
<div id="marketActions"><button class="primary" onclick="browseCards(true)">＋ 添加商品卡</button><button class="scanAction" onclick="openScan()">识别截图</button><button onclick="clearSide(true)">清空商品</button></div>
<div id="shopBill" hidden>
<div class="budgetLine"><label>总预算 <span class="ptField"><input id="balancePT" type="number" min="0" onchange="changeBudget(this)"> PT</span></label><b id="remainingPT" aria-live="polite"></b></div>
<div class="spendMeter" aria-hidden="true"><span id="spentBar"></span></div>
<details id="purchaseDetails"><summary><span id="spentPT"></span><span id="purchaseCount"></span></summary><div id="purchases"></div></details>
<button id="reviewTrade" class="primary" onclick="reviewTrade()" disabled>确认交易</button>
</div>

<div id="atlasFilters"><input type="search" id="atlasSearch" placeholder="搜索卡名" aria-label="图鉴搜索卡名" oninput="drawAtlas()"><div id="atlasTypes"></div><div id="atlasRanks"></div></div>
</div>
<div class="shelfTitle"><b id="marketName"></b><small id="marketCount"></small></div>
<div id="goods" class="catalog"></div><div class="note" id="marketHint">拖入棋盘试购 · 确认交易后转为库存卡</div></div>
<div class="body" id="teamEditorPane">
<div class="teamEditor"><div class="presetRow"><label>芯盒预设</label><div id="presets"></div></div>
<div class="line"><label>队伍成员</label><small id="teamCount"></small></div>
<div id="pool" aria-label="角色池"></div>
<div id="players"></div></div>
<div id="lineup" role="group" aria-label="上场人员" hidden></div>
<div class="searchSetup">
<div class="line"><div class="senseLabel"><label for="teamSense">队伍感知总和</label><button type="button" aria-haspopup="dialog" onclick="showSenseLocation()">在哪看？</button></div><input id="teamSense" type="number" min="0" inputmode="numeric" aria-describedby="senseHint senseTierHint"></div>
<div class="attrnote" id="senseTierHint"></div>
<div class="attrnote" id="senseHint">含上阵和场下角色，直接填全队总和。</div>
<div id="attr"></div>

</div></div></section>
<section class="center">
<div class="planner">
<div class="boardtools"><div class="seg"><button id="move" onclick="mode('move')">移动</button><button id="pin" onclick="mode('pin')" title="点选角色或心得卡，固定或解除固定">固定位置</button></div><button onclick="resetBoard()" title="按高级选项重置棋盘">重置</button><button onclick="undo()" id="undo">撤销</button><div class="unlockSetup" id="unlockSetup"><div><label for="expand">可解锁格数</label><div id="expandNote" hidden></div></div><span class="stepper"><button type="button" aria-label="减少可解锁格数" onclick="stepNumber(this,-1)">−</button><input id="expand" type="number" min="0" max="36" placeholder="0" aria-describedby="expandNote"><button type="button" aria-label="增加可解锁格数" onclick="stepNumber(this,1)">+</button></span></div></div>
<div class="solveTools"><select id="objective" aria-label="自动排布目标"><option value="fit">角色收益优先</option><option value="stars">总星数优先</option></select><div class="searchField" title="建议先用 3 秒快排，可重置后多试几次，或选 60 秒深入搜索。15 秒提升可能有限，强制穷举可能耗时很久。"><label for="deep">搜索方式</label><select id="deep"><option value="3">快速 · 3 秒</option><option value="loop">循环 · 3 秒</option><option value="15">深入 · 15 秒</option><option value="60">深入 · 60 秒</option><option value="all">强制穷举</option></select></div><button class="primary" id="go" onclick="run()">自动排布</button></div>
<div id="progress" role="status"></div>
</div>
<div class="boardpane" id="boardPane"><div class="boardhead"><div><span id="bname"></span><small id="unlocks"></small></div><div class="boardActions"><button id="requiredButton" onclick="editRequired()">必开格子</button><button id="savedLayouts" onclick="openLayouts()" aria-haspopup="dialog">历史方案</button></div><div id="total"></div></div>
<div id="requiredEditor" hidden>
<div class="requiredHead"><strong id="requiredCount">必开格子</strong><button onclick="clearRequired()">清空</button><button onclick="exitRequired()">取消</button><button id="requiredDone" onclick="confirmRequired()">完成选择</button></div>
<div class="board" id="requiredGrid" role="group" aria-label="选择必开格子"></div>
<div id="requiredInfo" role="status"></div>
</div>
<div class="board moving" id="board"></div>
<div class="legend"><span class="key-next" id="nextLegend">可解锁</span><span class="key-open">已解锁</span><button type="button" id="traitGuard" onclick="toggleGuard()" aria-pressed="true">关闭限制保护</button><span id="used"></span></div></div>
<div class="hint" id="hint"></div>
<div class="pane calc"><div id="summary"></div><div id="fitInfo"></div><div id="activeTraits"></div><div id="inspect"></div><details id="details"><summary>查看全部得分明细</summary><div id="breakdown"></div></details></div>
</section>
<section class="right pane">
<div class="sideTabs"><button id="cardsTab" onclick="rightView(false)">装备心得</button><button id="unitsTab" onclick="rightView(true)">更换机体</button></div>
<div id="unitsPane" hidden><div class="shelfTitle"><b>队伍机体</b><small id="unitCount"></small></div><div id="units"></div><div id="unitReturn">将棋盘上的角色拖到这里下场</div></div>
<div id="stockPane">
<div class="filters">
<div class="stockActions">
<button class="primary" onclick="browseCards()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg><span id="addStockLabel">添加心得卡</span></button>
<button class="scanAction" onclick="openScan()"><svg id="scanIcon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V5a2 2 0 0 1 2-2h4m6 0h4a2 2 0 0 1 2 2v4M3 15v4a2 2 0 0 0 2 2h4m6 0h4a2 2 0 0 0 2-2v-4M4 12h16"/></svg>识别截图</button>
</div>
<div class="stockSettings">
<button id="mustChoose" onclick="chooseTraits()">必激活特性</button><button class="clearStock" aria-describedby="relayClearHint" title="清空会保留开局中继卡，单张移除请点 ×" onclick="clearSide(false)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/></svg>清空</button>
</div>
<p id="relayClearHint" hidden>清空会保留开局中继卡。单张移除请点卡面 ×。</p>
<div id="requiredNames"></div>
<div class="shelfTitle"><b>心得卡库存</b><span id="selected"></span><button id="sortStock" onclick="sortStock()" title="按游戏首次排序规则，依次按品质、等级、卡牌编号从高到低排列备选卡">库存排序</button></div><div id="reserveLabel"></div>
</div><div class="catalog" id="catalog"></div><div class="note" id="cardHelp"></div></div></section>
</div>
<footer>虚环 · 芯盒排布助手（非官方）　<span>本地计算，配置保存在当前浏览器</span>　<a href="https://github.com/zhangchole/virtualCircle-Helper" target="_blank" rel="noopener noreferrer">源码与许可</a></footer>
</main>
<dialog id="picker" aria-labelledby="pickerHeading">
<div class="pickerHeader"><h3 id="pickerHeading">添加心得卡</h3><div class="seg" id="charge"><button onclick="setCharge(false)">库存卡</button><button onclick="setCharge(true)">商品卡</button></div><button class="primary" onclick="$('picker').close()">完成</button></div>
<div id="priceFields" hidden></div>
<div class="pickerBody">
<section class="pickerSource">
<div class="pickerFilters">
<input id="search" placeholder="搜索卡名" aria-label="搜索卡名" type="search" autofocus>
<div class="filterRow"><span>类别</span><div class="filterTabs" id="types" role="group" aria-label="类别"></div></div>
<div class="filterRow"><span>品质</span><div class="filterTabs" id="quality" role="group" aria-label="品质"></div></div>
</div>
<div id="pickerList"></div>
</section>
<section id="pickerStock" aria-label="库存放置区"><div class="line"><b id="stockHeading">当前库存</b><span id="pickerCount"></span></div><div id="stockList"></div></section>
</div><div id="pickerHint" role="status"></div>
</dialog>
<aside id="updateBanner" class="releaseBox" role="status" hidden></aside><aside id="roleTip" role="tooltip" hidden></aside><dialog id="dialog"><button class="close" onclick="$('dialog').close()">×</button><div id="content"></div></dialog><div id="toast" role="status"></div>
<script id="data">/*DATA*/</script><script id="attributes">/*ATTRIBUTES*/</script><script id="rosterData">/*ROSTER*/</script><script id="roleCode">/*PANEL*/</script><script id="fit">/*FIT*/</script><script id="engine">/*ENGINE*/</script><script type="text/plain" id="worker">/*SOLVER*/</script><script>/*SCAN*/</script><script>/*APP*/</script></body></html>
