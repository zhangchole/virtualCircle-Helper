<!doctype html><html lang="zh-CN">
<!-- PolyForm Noncommercial License 1.0.0 https://polyformproject.org/licenses/noncommercial/1.0.0 --><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>虚环 · 芯盒排布助手</title><style>/*CSS*/</style></head>
<body>
<header><div class="wrap top"><div class="brand"><svg width="37" height="37" viewBox="0 0 40 40"><path fill="#6538eb" d="M1 11 20 0l19 11-19 11zM1 16l16 9v14L1 30zM39 16l-16 9v14l16-9z"/><path fill="white" d="m12 11 8-5 8 5-8 5z"/></svg><div>虚环 <span>/</span> 芯盒排布助手</div></div><div class="tools"><button onclick="help()">ⓘ 规则说明</button></div></div></header>
<main class="wrap">
<div class="headline"><div><small>VIRTUAL CIRCLE　/　CORE BOX</small><h1>芯盒工作台</h1></div><div class="tools"><span id="state"></span><button onclick="resetDemo()">↻ 示例阵容</button></div></div>
<div class="layout">
<section class="left pane">
<h2><i>01</i>阵容设置</h2>
<div class="body">
<label>芯盒预设</label><div id="presets"></div>
<div class="line"><label>上阵角色</label><small id="teamCount"></small></div>
<div id="pool" aria-label="角色池"></div>
<div id="players"></div>
<div class="line"><label for="teamSense">队伍感知总和</label><input id="teamSense" type="number" min="0" inputmode="numeric" aria-describedby="senseHint"></div>
<div class="attrnote" id="senseHint">含上阵和场下角色，直接填全队总和。</div>
<div id="attr"></div>

<hr><div class="line"><label for="expand">可解锁格数</label><input id="expand" type="number" min="0" max="36" placeholder="0"></div>
<div id="expandNote" class="attrnote"></div>
<div class="line"><label for="limit">心得卡上限</label><input id="limit" type="number" min="0" max="32" placeholder="自动"></div>
<div class="line"><label for="deep">搜索方式</label><select id="deep"><option value="3">快速 · 3 秒</option><option value="15">深入 · 15 秒</option><option value="60">深入 · 60 秒</option><option value="all">强制穷举</option></select></div>
<button class="primary" id="go" onclick="run()">✦　自动排布</button><div id="progress"></div>
</div></section>
<section class="center">
<div class="boardpane"><div class="boardhead"><div><span id="bname"></span><small id="unlocks"></small></div><div id="total"></div></div>
<div class="board moving" id="board"></div>
<div class="legend"><span><b>△</b> 特性格</span><span>▧ 已锁定</span><span>★ 结算星数</span><span id="used"></span></div></div>
<div class="boardtools"><div class="seg"><button id="move" onclick="mode('move')">移动</button><button id="pin" onclick="mode('pin')" title="点选角色或心得卡，固定或解除固定">固定位置</button></div><button onclick="setOpen(false)" title="恢复芯盒初始格，保留阵容和候选卡">重置</button><button onclick="setOpen(true)">全解锁</button><button onclick="undo()" id="undo">撤销</button></div>
<div class="hint" id="hint"></div><div id="planRoute" hidden></div><details id="route" hidden><summary></summary><div id="steps"></div></details>
<div class="pane calc"><div id="summary"></div><div id="inspect"></div><details id="details"><summary>查看全部得分明细</summary><div id="breakdown"></div></details></div>
</section>
<section class="right pane"><h2><i>02</i>心得卡库 <span id="selected"></span><button onclick="clearPool()">清空</button></h2>
<div class="filters"><input id="search" placeholder="搜索卡名或摆放效果" type="search"><div class="seg" id="types"></div><div class="line"><label class="check"><input id="only" type="checkbox"> 已选卡片</label><select id="quality"><option value="0">全部品质</option><option value="4">橙色</option><option value="3">紫色</option><option value="2">蓝色</option><option value="1">绿色</option></select></div></div>
<div id="hiddenPicks" hidden><span></span><button onclick="showPicks()">查看全部已选</button></div><div class="catalog" id="catalog"></div><div class="note">＋ 增加同名卡 · 拖动 ⠿ 上阵或替换</div></section>
</div>
<footer>虚环 · 芯盒排布助手（非官方）　<span>本地计算，配置保存在当前浏览器</span>　<a href="https://github.com/zhangchole/virtualCircle-Helper" target="_blank" rel="noopener noreferrer">源码与许可</a></footer>
</main>
<aside id="roleTip" role="tooltip" hidden></aside><dialog id="dialog"><button class="close" onclick="$('dialog').close()">×</button><div id="content"></div></dialog><div id="toast" role="status"></div>
<script id="data">/*DATA*/</script><script id="attributes">/*ATTRIBUTES*/</script><script id="rosterData">/*ROSTER*/</script><script id="roleCode">/*PANEL*/</script><script id="engine">/*ENGINE*/</script><script type="text/plain" id="worker">/*SOLVER*/</script><script>/*APP*/</script></body></html>