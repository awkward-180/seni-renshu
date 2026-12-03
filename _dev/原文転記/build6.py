# 練習問題⑥：t6a/t6b（原文転記）と q6exp（解説）と解答表から、
# index.html に入れる ORIG["6"]（原文）と Q6（出題データ）を作る。
# 使い方：python build6.py  → orig6.json と q6.js を出力
import json, re, sys
sys.path.insert(0, '.')
from t6b import T6
from q6exp import EXP, TOPIC
from build4 import opts_of, strip_groups, item_x   # ④と同じ規則（import 時に build4 も実行されるが出力は同じ）

ANS = '''問1: A3 B2 C2 D1 E2 F1 G1 H1 I2 J3
問2: A1 B3 C2 D4 E3 F1 G5
問3: A3 B5 C6 D10 E2 F4 G5 H3
問4: A3 B1 C3 D2 E2 F3 G1 H3 I2 J2 K3 L3
問5: A3 B1 C9 D6 E15 F11 G13 H2 I3 J6
問6: A1 B3 C3 D2 E1 F1 G3
問7: A2 B3 C1 D1 E3 F2 G2 H3 I1
問8: A2 B3 C1 D1 E3 F2
問9: A3 B1 C2 D6 E1 F4
問10: A2 B1 C3 D1 E3 F3 G1 H2 I2
問11: A3 B3 C2 D2 E2 F1 G1 H3
問12: A3 B2 C1 D3 E3 F2 G1 H1'''
ALL = set()   # ⑥には全員正解扱いの小問はない
A = {}
for line in ANS.splitlines():
    q, rest = line.split(':'); n = int(q[1:])
    A[f'q{n}'] = {m[0]: int(m[1:]) for m in rest.split()}
STAR = ['q7', 'q6', 'q10', 'q11', 'q12', 'q2', 'q3']   # 学びのポイント（問題集の表紙の順）
TF3 = ['①②とも正しい', '①②のいずれかが誤り', '①②とも誤り']

def plain(s):
    return re.sub(r'<[^>]+>', '', s)

ORIG6 = {}; Q6 = []
for i in range(1, 13):
    qid = f'q{i}'; t = T6[qid]
    q = {'id': qid, 't': f'問{i}', 'topic': TOPIC[qid]}
    if qid in STAR: q['star'] = True
    if t['type'] == 'tf':
        ORIG6[qid] = {'ins': t['ins'], 'type': 'tf', 'tf3': True, 'tf': {k: list(v) for k, v in t['tf'].items()}}
        q['type'] = 'tf'; q['items'] = []
        assert sorted(t['tf']) == sorted(A[qid]) == sorted(EXP[qid])
        for k, (s,) in t['tf'].items():
            v1, v2, r = EXP[qid][k]; a = A[qid][k]
            bad = (not v1[0]) + (not v2[0]); assert a == 1 + bad, (qid, k, a, bad)   # 解答と①②の正誤が合っているか
            q['items'].append({'k': k, 'x': plain(s), 'a': a, 'v1': list(v1), 'v2': list(v2), 'r': r})
        Q6.append(q); continue
    oq = {'ins': t['ins'], 'type': t['type'], 'bl': t.get('bl', ''), 'html': bool(t.get('html'))}
    secs = []; keys = []
    for s in t['secs']:
        sd = {'lab': s[0], 'text': s[1], 'keys': list(s[2])}
        if len(s) > 3: sd['words'] = s[3]
        secs.append(sd); keys += list(s[2])
    oq['secs'] = secs
    oq['opts'] = opts_of(t) if t['type'] == 'para' else {}
    if 'itemx' in t: oq['itemx'] = t['itemx']
    if t.get('nolab'): oq['nolab'] = True
    if t['type'] == 'shared': oq['wl'] = '［語群］'
    ORIG6[qid] = oq
    assert sorted(keys) == sorted(A[qid]), (qid, keys, A[qid])
    assert sorted(keys) == sorted(EXP[qid]), (qid, keys, sorted(EXP[qid]))
    if t['type'] == 'para':
        q['type'] = 'own'; q['items'] = []
        for s in t['secs']:
            for k in s[2]:
                o = oq['opts'][k]; a = A[qid][k]; assert 1 <= a <= len(o), (qid, k, a, o)
                w, r = EXP[qid][k]
                it = {'k': k, 'x': plain(item_x(s[1], k)), 'o': o, 'a': a, 'w': w, 'r': r}
                if (qid, k) in ALL: it['all'] = True
                q['items'].append(it)
    else:
        q['type'] = 'shared'; q['sections'] = []
        for s in t['secs']:
            words = s[3]
            stem = '' if s[1].startswith('{{') or s[1].startswith('<table') else plain(strip_groups(s[1])).split('{{')[0].strip()
            sec = {'roman': s[0].replace('．', ''), 'stem': stem, 'words': words, 'items': []}
            for k in s[2]:
                a = A[qid][k]; assert 1 <= a <= len(words), (qid, k, a)
                w, r = EXP[qid][k]
                it = {'k': k, 'a': a, 'w': w, 'r': r}
                if 'itemx' in t: it['x'] = t['itemx'][k]
                sec['items'].append(it)
            q['sections'].append(sec)
    Q6.append(q)

# 表で答える問7・問9は、GA に送る問題文（q_text）用に小問ごとの短い問題文 x を付ける
XQ = {
 'q7': {'A':'平編：同じ糸で編成した場合','B':'ゴム編：同じ糸で編成した場合','C':'パール編：同じ糸で編成した場合',
        'D':'平編：他の呼称','E':'ゴム編：他の呼称','F':'パール編：他の呼称',
        'G':'平編：編成記号','H':'ゴム編：編成記号','I':'パール編：編成記号'},
 'q9': {'A':'（ア）の工程の名称','B':'（イ）の工程の名称','C':'（ウ）の工程の名称',
        'D':'（ア）の工程の説明','E':'（イ）の工程の説明','F':'（ウ）の工程の説明'},
}
for q in Q6:
    if q['id'] in XQ:
        for sec in q['sections']:
            sec['stem'] = sec['stem'].split('\n')[0] if q['id'] == 'q9' else ''
            for it in sec['items']: it['x'] = XQ[q['id']][it['k']]
n = sum(len(q.get('items') or [x for s in q['sections'] for x in s['items']]) for q in Q6)
json.dump(ORIG6, open('orig6.json', 'w', encoding='utf8'), ensure_ascii=False)
js = 'const Q6 = [\n' + ',\n'.join(json.dumps(q, ensure_ascii=False) for q in Q6) + '\n];\n'
open('q6.js', 'w', encoding='utf8').write(js)
print('items', n, 'stars', sum(1 for q in Q6 if q.get('star')))
