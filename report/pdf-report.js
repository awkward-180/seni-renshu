// 印刷用PDF（A4縦）の中身。template.html の CUR・D・DAILY などを使い、選んでいる期間の内容で作る。
// pdfmake（表のページ送り・見出し行の繰り返しに対応）を使う。文字は pdf-fonts.js（Noto Sans JP / Noto Serif JP）。
window.pdfReport = (C, full) => {
  const K = {ink:'#1b2333', sub:'#5a6476', line:'#d5dae3', track:'#e3e7ee', ai:'#25467a', soft:'#eef2f9', bad:'#c0472e', mid:'#b07a12', good:'#2f7d52', midSoft:'#fbf1dc'};
  const W = 515;   // 本文の幅（A4 595pt − 左右 40pt ずつ）
  const col = r => r < .6 ? K.bad : r < .8 ? K.mid : K.good;
  const tx = el => el.textContent.replace(/\s+/g, ' ').trim();
  const P = pct(C.tc, C.tn), diff = d => d === 0 ? '全体と同じ' : `全体より ${Math.abs(d)}ポイント${d > 0 ? '高い' : '低い'}`;
  const boxed = {hLineWidth: () => .7, vLineWidth: () => .7, hLineColor: () => K.line, vLineColor: () => K.line, paddingLeft: () => 9, paddingRight: () => 9, paddingTop: () => 7, paddingBottom: () => 7};
  const rows = {hLineWidth: i => i === 0 ? 0 : .5, vLineWidth: () => 0, hLineColor: () => K.line, paddingLeft: () => 3, paddingRight: () => 3, paddingTop: () => 2.6, paddingBottom: () => 2.6};
  const meta = (t, m) => ({text: t, color: K.sub, fontSize: 8, margin: m || [0, 0, 0, 7]});
  const bar = (w, h, r, color, avg) => ({canvas: [{type:'rect', x:0, y:0, w, h, r:h/2, color:K.track}].concat(r > 0 ? [{type:'rect', x:0, y:0, w:Math.max(h, w*r), h, r:h/2, color}] : [], avg == null ? [] : [{type:'line', x1:w*avg, x2:w*avg, y1:-1.5, y2:h+1.5, lineWidth:1, lineColor:K.ink}])});
  // 見出しは、直後の中身と離れないようにひとまとめにする
  const sec = (title, first, ...rest) => [{unbreakable: true, margin: [0, 16, 0, 0], stack: [
    {text: title, font: 'Serif', bold: true, fontSize: 14, color: K.ink}, {canvas: [{type:'line', x1:0, x2:W, y1:3, y2:3, lineWidth:1.4, lineColor:K.ai}], margin: [0, 0, 0, 7]}, ...[].concat(first)]}, ...rest];
  const grid = (cells, n, gap) => { const out = []; for (let i = 0; i < cells.length; i += n) { const r = cells.slice(i, i + n); while (r.length < n) r.push({text: ''}); out.push({columns: r.map(c => Object.assign({width: '*'}, c)), columnGap: gap, unbreakable: true, margin: [0, 0, 0, gap]}); } return out; };
  const box = (stack, layout) => ({table: {widths: ['*'], body: [[{stack: [].concat(stack)}]]}, layout: layout || boxed});
  const th = a => a.map(t => typeof t === 'string' ? {text: t, bold: true, color: K.sub, fontSize: 7.5} : t);
  const range = C.from === C.to ? `${jd(C.from)}の記録` : `${jd(C.from)} 〜 ${jd(C.to)} の記録`;
  const c = [];

  // 表紙部分
  c.push({text: '第69期 繊維の一般知識テスト ／ 練習問題サイト', color: K.sub, fontSize: 8},
    {text: '練習問題 正解率レポート（最終版）', font: 'Serif', bold: true, fontSize: 21, color: K.ai, margin: [0, 2, 0, 4]},
    {text: `集計した期間：${range}`, bold: true, fontSize: 10, margin: [0, 0, 0, 3]},
    meta(tx(document.querySelector('header .meta')), [0, 0, 0, 9]));
  const stat = (id, small) => ({table: {widths: ['*'], body: [[{stack: [{text: $(id).textContent, bold: true, color: K.ai, fontSize: small ? 14 : 15}, {text: tx($(id).nextElementSibling), color: K.sub, fontSize: 6.8}]}]]}, layout: boxed});
  c.push(...grid(['s-n','s-items','s-rate','s-max','s-redo'].map(i => stat(i, 1)), 5, 7), ...grid(['t-users','t-ans','t-pv'].map(i => stat(i)), 3, 7), meta($('t-note').textContent));
  c.push({table: {widths: ['*'], body: [[{stack: [{text: '読むときの注意', bold: true, margin: [0, 0, 0, 3]}, {ul: Array.from(document.querySelectorAll('.note li'), tx), fontSize: 8.3}], fillColor: K.midSoft}]]}, unbreakable: true,
    layout: {hLineWidth: () => 0, vLineWidth: i => i === 0 ? 3 : 0, vLineColor: () => K.mid, paddingLeft: () => 10, paddingRight: () => 10, paddingTop: () => 7, paddingBottom: () => 7}});

  // 最終まとめ（画面の文章をそのまま使う）
  const tagCol = {bad: K.bad, good: K.good, mid: K.mid, ai: K.ai};
  const finds = Array.from(document.querySelectorAll('.finds .find'), f => { const h = f.querySelector('h3'), t = h.querySelector('.tag');
    return Object.assign(box([{text: [{text: t.textContent + '　', color: tagCol[t.classList[1]], bold: true, fontSize: 8.5}, {text: tx(h).slice(t.textContent.trim().length).trim(), font: 'Serif', bold: true, fontSize: 11}], margin: [0, 0, 0, 2]},
      ...Array.from(f.querySelectorAll(':scope > p'), p => ({text: tx(p), margin: [0, 0, 0, 2]})), ...(f.querySelector('ul') ? [{ul: Array.from(f.querySelectorAll('li'), tx)}] : [])]), {unbreakable: true, margin: [0, 0, 0, 6]}); });
  c.push(...sec('最終まとめ', [meta(`計測開始から ${jd(D.asof)} までの、全期間の記録から書いた文章です。`), finds[0]], ...finds.slice(1)));

  // 問題集ごと
  const setCards = ['①','②','③','④','⑤','⑥'].map(k => { const l = C.list.filter(x => x.set === k), n = l.reduce((s,x) => s+x.n, 0), k1 = l.reduce((s,x) => s+x.c, 0), r = n ? k1/n : 0;
    const rd = C.redoRows.filter(x => x.id.startsWith(k)).reduce((s,x) => s+x.n, 0);
    const kv = (a, b) => ({stack: [{text: a, color: K.sub, fontSize: 6.8}, {text: b, fontSize: 9}]});
    return box([{columns: [{text: [{text: '練習問題 ', fontSize: 8, color: K.sub}, {text: k, fontSize: 15, color: K.ai}]}, {text: n ? [{text: String(pct(k1, n)), fontSize: 20}, {text: '%', fontSize: 10}] : '—', font: 'Serif', bold: true, alignment: 'right'}]},
      Object.assign(bar(145, 6, r, col(r), n ? C.avg : null), {margin: [0, 2, 0, 4]}), {text: n ? diff(pct(k1, n) - P) : 'この期間の解答はありません', bold: true, fontSize: 8, margin: [0, 0, 0, 4]},
      {columns: [kv('解かれた問題', `${l.length}/100問`), kv('正解した解答', `${k1}/${n}件`)]}, {columns: [kv('1問あたり', l.length ? (n/l.length).toFixed(1) + '人' : '—'), kv('やり直し', C.redoMeasured ? rd + '回' : '—')], margin: [0, 3, 0, 0]}]); });
  const g1 = grid(setCards, 3, 8);
  c.push(...sec('問題集ごとの正解率', [meta(`棒の中の縦線は、全体の正解率（${C.tn ? P + '%' : '—'}）の位置です。問題集によって解いた人が違うので、正解率の差がそのまま難しさの差とは限りません。`), ...g1]));

  // 形式ごと
  const ring = r => { const L = 2*Math.PI*52; return `<svg viewBox="0 0 120 120" width="82" height="82"><circle cx="60" cy="60" r="52" fill="none" stroke="${K.track}" stroke-width="10"/><circle cx="60" cy="60" r="52" fill="none" stroke="${col(r)}" stroke-width="10" stroke-dasharray="${r*L} ${L}" transform="rotate(-90 60 60)"/><line x1="105" x2="119" y1="60" y2="60" stroke="${K.ink}" stroke-width="2" transform="rotate(${C.avg*360-90} 60 60)"/></svg>`; };
  const tyCards = ['shared','own','tf'].filter(k => C.ty[k]).map(k => { const t = C.ty[k], p = pct(t.c, t.n);
    return box([{svg: ring(t.c/t.n), width: 82, alignment: 'center'}, {text: [{text: String(p), fontSize: 19}, {text: '%', fontSize: 9}], font: 'Serif', bold: true, alignment: 'center', margin: [0, -58, 0, 32]},
      {text: TYPE[k], font: 'Serif', bold: true, fontSize: 10.5, alignment: 'center'}, {text: diff(p - P), bold: true, fontSize: 8, alignment: 'center'}, {text: `${t.n}件中 ${t.c}件正解`, color: K.sub, fontSize: 8, alignment: 'center'}]); });
  c.push(...sec('問題の形式ごとの正解率', tyCards.length ? [meta(`円グラフの短い線は、全体の正解率（${P}%）の位置です。`), ...grid(tyCards, 3, 8)] : meta('この期間の解答はありません。')));

  // 大問ごと（2つずつ横に並べる。ページをまたいでも順番が追える）
  const gs = C.groups;
  const gc = o => { if (!o) return [{text: ''}, {text: ''}, {text: ''}]; const r = o.c/o.n; return [{text: [{text: `${o.set}${o.q}${o.star ? '★' : ''} `, bold: true}, o.topic], fontSize: 7.2}, Object.assign(bar(50, 6, r, col(r), C.avg), {margin: [0, 2.5, 0, 0]}), {text: [{text: pct(o.c, o.n) + '% ', bold: true}, {text: `${o.c}/${o.n}`, color: K.sub, fontSize: 6.5}], fontSize: 8, alignment: 'right', noWrap: true}]; };
  const gb = []; for (let i = 0; i < gs.length; i += 2) gb.push([...gc(gs[i]), {text: ''}, ...gc(gs[i + 1])]);
  c.push(...sec('大問ごとの正解率', meta('正解率の低い順です（左 → 右 → 次の行）。赤＝60%未満、黄＝60〜79%、緑＝80%以上。縦線＝全体の平均、★＝学びのポイント。')), gb.length ? {table: {widths: ['*', 50, 46, 6, '*', 50, 46], dontBreakRows: true, body: gb}, layout: rows} : meta('この期間の解答はありません。'));

  // ワースト・ベスト
  const pages = it => it.pages.map(p => ({text: ` p.${p.n}`, color: K.ai}));
  const card = color => (it, i) => ({unbreakable: true, margin: [0, 0, 0, 5], layout: Object.assign({}, boxed, {vLineWidth: i => i === 1 ? 0 : .7, paddingTop: () => 5, paddingBottom: () => 5}), table: {widths: [32, '*'], body: [[
    {stack: [{text: String(i + 1), font: 'Serif', fontSize: 13, color: K.sub}, {text: `${pct(it.c, it.n)}%`, bold: true, fontSize: 8, color}, {text: `${it.c}/${it.n}`, fontSize: 7.5, color}], alignment: 'center'},
    {stack: [{text: [{text: label(it), bold: true, fontSize: 9.5}, {text: `　${it.star ? '★学びのポイント　' : ''}${it.topic}　${TYPE[it.type]}`, color: K.sub, fontSize: 7.5}]}, {text: it.stem, fontSize: 8.5}, {text: ['正解：', {text: it.ans, bold: true, color: K.good}], fontSize: 8.5}, {text: [it.w].concat(pages(it)), color: K.sub, fontSize: 7.8}]}]]}});
  const minN = $('min-n').value, none = meta('この期間には、当てはまる問題はありません。');
  const wl = C.worst.map(card(K.bad)), bl = C.best.map(card(K.good));
  c.push(...sec(`ワースト${wl.length}問`, [meta(`${minN}人以上が解いて、正解率が25%以下だった問題。正解率が低い順、同じなら解いた人が多い順です。`), wl[0] || none], ...wl.slice(1)));
  c.push(...sec(`ベスト${bl.length}問`, [meta(`${minN}人以上が解いて、全員が正解した問題。解いた人が多い順です。`), bl[0] || none], ...bl.slice(1)));

  // 日ごと
  const days = Array.from($('daily').rows, tr => Array.from(tr.cells, td => tx(td)).slice(0, 7)), last = days.length > 1 ? days.length - 1 : -1;
  const dn = days.map((r, i) => i === last ? 0 : parseInt(r[5]) || 0), dm = Math.max(1, ...dn);
  c.push(...sec('日ごとの利用状況', meta(tx($('daily').closest('section').querySelector('.meta')))), {table: {headerRows: 1, keepWithHeaderRows: 1, dontBreakRows: true, widths: [88, 44, 58, 48, 50, 44, 42, '*'], body: [th(['日付','訪問者','うち初めて','ページ表示','回答した人','回答数','やり直し','回答数のグラフ']), ...days.map((r, i) => r.map(t => ({text: t, bold: i === last, fontSize: 7.8})).concat(i === last ? {text: ''} : Object.assign(bar(92, 5, dn[i]/dm, K.ai), {margin: [0, 3, 0, 0]})))]}, layout: rows}, meta($('d-note').textContent, [0, 5, 0, 0]));

  // やり直し
  const KIND = {item:'1問', question:'大問', set:'問題集全体'}, name = k => '練習問題' + k;
  const about = r => { if (D.items[r.id]) return D.items[r.id].stem; const it = Object.values(D.items).find(x => x.set + x.q === r.id); return it ? it.topic : name(r.id); };
  const rr = full ? C.redoRows : C.redoRows.slice(0, 20);
  const redoSec = [...sec('やり直しの回数', meta(`${C.redoMeasured ? `合計${C.redoTotal}回。` : ''}${!full && C.redoRows.length > 20 ? `回数の多い順に、上位20件だけを載せています（全部で${C.redoRows.length}件）。` : '回数の多い順です。'}${$('r-note').textContent}`)),
    rr.length ? {table: {headerRows: 1, keepWithHeaderRows: 1, dontBreakRows: true, widths: [54, 50, '*', 26], body: [th(['対象','種類','内容','回数']), ...rr.map(r => [{text: r.id, bold: true}, KIND[r.kind], {text: about(r).slice(0, 90) + (about(r).length > 90 ? '…' : '')}, r.n + '回'].map(x => Object.assign(typeof x === 'string' ? {text: x} : x, {fontSize: 7.5})))]}, layout: rows} : meta('この期間の記録はありません。')];
  if (rr.length) redoSec[0].headlineLevel = 2;   // ページの下のほうで始まるときは、次のページから始める
  c.push(...redoSec);

  // 次に生かすこと
  c.push({unbreakable: true, stack: sec('次に生かすこと', {ol: Array.from(document.querySelectorAll('.todo li'), tx)})});

  // 全一覧（選んだときだけ）
  if (full && C.list.length) {
    const l = C.list.slice().sort(byId);
    c.push(...sec(`この期間に解かれた問題（${l.length}問）`, meta('問題番号順です。')), {table: {headerRows: 1, keepWithHeaderRows: 1, dontBreakRows: true, widths: [50, 82, '*', 82, 30, 28, 30], body: [th(['問題','分野','内容','正解','正解','正解率','やり直し']), ...l.map(it => [{text: label(it) + (it.star ? '★' : ''), bold: true}, it.topic, it.stem.slice(0, 80) + (it.stem.length > 80 ? '…' : ''), String(it.ans), `${it.c}/${it.n}`, {text: pct(it.c, it.n) + '%', bold: true, color: col(it.c/it.n)}, C.redoMeasured ? it.r + '回' : '—'].map(x => Object.assign(typeof x === 'string' ? {text: x} : x, {fontSize: 7})))]}, layout: rows});
  }
  c.push({text: tx(document.querySelector('footer')), color: K.sub, fontSize: 7.5, margin: [0, 16, 0, 0]});

  const doc = {pageSize: 'A4', pageMargins: [40, 38, 40, 42], info: {title: '練習問題 正解率レポート（最終版）'}, content: c,
    pageBreakBefore: n => n.headlineLevel === 2 && n.startPosition.verticalRatio > .8,
    defaultStyle: {font: 'Sans', fontSize: 8.8, lineHeight: 1.22, color: K.ink},
    footer: (n, all) => ({columns: [{text: '練習問題 正解率レポート（最終版）'}, {text: `${n} / ${all}`, alignment: 'right'}], margin: [40, 14, 40, 0], fontSize: 7.5, color: K.sub})};
  const f = n => ({normal: n + '-R.ttf', bold: n + '-B.ttf', italics: n + '-R.ttf', bolditalics: n + '-B.ttf'});
  // フォントにない上付き・下付きの文字は、ふつうの文字に置き換える（H₂O → H2O）
  const SUBST = {'⁺':'+', '₂':'2', '₃':'3', '⁻':'-'};
  const fix = v => typeof v === 'string' ? v.replace(/[⁺₂₃⁻]/g, x => SUBST[x]) : v;
  const walk = o => { if (Array.isArray(o)) o.forEach((v, i) => { if (typeof v === 'string') o[i] = fix(v); else walk(v); }); else if (o && typeof o === 'object') { if (typeof o.text === 'string') o.text = fix(o.text); ['text','stack','columns','ul','ol','table','body'].forEach(k => { if (o[k] && typeof o[k] === 'object') walk(o[k]); }); } };
  walk(c);
  return new Promise((ok, ng) => { try { pdfMake.createPdf(doc, null, {Sans: f('Sans'), Serif: f('Serif')}, window.PDF_FONTS).getBlob(ok); } catch (e) { ng(e); } });
};
