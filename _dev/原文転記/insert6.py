# 練習問題⑥を index.html に組み込む（1回だけ実行する）。使い方：python insert6.py（_dev/原文転記 で実行）
# ⑥は新しい表示の仕組みを使わない（⑤までの para・shared・図・表の組み合わせ）。
#  - 問2Ⅰ：図中の［A］～［D］（B・C は本文に空欄がないので「答える記号」から選ぶ）
#  - 問7：表を行ごとに3つの節に分け、Ⅲの語群（編成記号の図）は「図の1」～「図の3」
#  - 問9：工程図と（ア）～（ウ）の表
import os
p = os.path.join('..', '..', 'index.html')
s = open(p, encoding='utf8').read()
assert 'const Q6 = [' not in s, 'すでに組み込み済み'
q6 = open('q6.js', encoding='utf8').read()
orig6 = open('orig6.json', encoding='utf8').read()
figs = open('figs6.js', encoding='utf8').read()

def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, (old, s.count(old))
    s = s.replace(old, new)

# 1) Q6 を原文データの直前に入れる
anchor = '// 問題集の原文（指示文・本文・選択肢・語群）'
rep(anchor, q6 + '\n' + anchor)

# 2) ORIG["6"]・図と、Q6 への原文の結び付け
old = '[Q1,Q2,Q3,Q4,Q5].forEach((qs,i)=>qs.forEach(q=>{ q.orig = ORIG[String(i+1)][q.id]; }));'
rep(old, 'ORIG["6"] = ' + orig6 + ';\n' + figs + '\n' + old.replace('[Q1,Q2,Q3,Q4,Q5]', '[Q1,Q2,Q3,Q4,Q5,Q6]'))

# 3) SETS に⑥を追加（学びのポイントは問題集の表紙の順）
old3 = "['q2','問2 物性管理'],['q1','問1 繊維特性・極細繊維']]}\n];"
rep(old3, "['q2','問2 物性管理'],['q1','問1 繊維特性・極細繊維']]},\n"
  " {no:'⑥',name:'練習問題⑥',date:'2026年12月1日配布',Q:Q6,skey:'seni-renshu6-answers',\n"
  "  points:[['q7','問7 平編・リブ編・パール編'],['q6','問6 編物物性・スナッギング'],['q10','問10 染色・色管理'],['q11','問11 前処理・減量加工・漂白'],['q12','問12 仕上加工'],['q2','問2 吸湿性・水分率'],['q3','問3 物性・複合繊維']]}\n];")

open(p, 'w', encoding='utf8').write(s)
print('ok')
