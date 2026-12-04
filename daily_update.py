# -*- coding: utf-8 -*-
"""
英语学习台 · 每日内容自动更新脚本
------------------------------------------------
功能：从高考相关的国外网站/期刊 RSS 抓取真实英文文章，清洗成高考阅读篇幅，
      自动改编成语法填空 / 完形填空 / 阅读理解，写入 daily-content.js，
      供 english-learning-hub.html / index.html 读取。

运行：python daily_update.py
持久化：脚本会保留最近 KEEP_DAYS 天生成的文章（默认 30），滚动更新。
零依赖：仅使用 Python 标准库。

说明：题目答案直接从原文挖出，保证客观正确；中文解析按考点类型模板生成，
      建议老师抽查。若需 AI 级精细解析，需另接大模型接口（本脚本不含）。
"""
import os, re, ssl, sys, json, html, random, hashlib, urllib.request
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime
from datetime import datetime

BASE = os.path.dirname(os.path.abspath(__file__))
OUT_JS = os.path.join(BASE, 'daily-content.js')
KEEP_DAYS = 30
TARGET_MIN, TARGET_MAX = 230, 330  # 高考阅读常见篇幅

UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122 Safari/537.36'
CTX = ssl.create_default_context()
CTX.check_hostname = False
CTX.verify_mode = ssl.CERT_NONE

# 高考阅读高频话题优先的源（探测：以下源可稳定访问并抓到正文）
FEEDS = [
    ('科技科普', 'https://www.newscientist.com/feed/'),
    ('科技新闻', 'https://feeds.npr.org/1003/rss.xml'),
    ('教育', 'https://feeds.npr.org/1004/rss.xml'),
    ('健康', 'https://feeds.npr.org/1019/rss.xml'),
    ('美国时事', 'https://feeds.npr.org/1006/rss.xml'),
    ('体育人物', 'https://www.espn.com/espn/rss/news'),
]

CONTENT_NS = '{http://purl.org/rss/1.0/modules/content/}encoded'

# ---------- 抓取 ----------
def fetch(url, timeout=12):
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=timeout, context=CTX) as r:
        return r.read()

def strip_tags(s):
    # 先解码 HTML 实体再去标签：&lt;img&gt; 这类编码标签也会被剥掉，避免转义后的标签残留
    s = html.unescape(s or '')
    s = re.sub(r'<(script|style)[^>]*>.*?</\1>', ' ', s, flags=re.S | re.I)
    s = re.sub(r'<[^>]+>', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()

def clean_sentences(text):
    """去掉 RSS 噪声，返回干净句子列表"""
    noise = re.compile(
        r'sign up|subscribe|newsletter|read more|click here|copyright|all rights reserved|'
        r'follow us|share this|advertisement|get the latest|email address|terms of use',
        re.I)
    text = strip_tags(text)
    parts = re.split(r'(?<=[.!?])\s+', text)
    out = []
    for s in parts:
        s = s.strip()
        w = len(s.split())
        if 6 <= w <= 60 and not noise.search(s) and not s.startswith('<'):
            out.append(s)
    return out

def fetch_feed_items(url):
    raw = fetch(url)
    root = ET.fromstring(raw)
    items = []
    for it in root.findall('.//item'):
        t = it.find('title')
        l = it.find('link')
        if t is None or l is None or not t.text or not l.text:
            continue
        body = it.find(CONTENT_NS)
        desc = it.find('description')
        content = ''
        if body is not None and body.text and len(strip_tags(body.text)) > 400:
            content = body.text
        elif desc is not None and desc.text:
            content = desc.text
        items.append({'title': strip_tags(t.text), 'link': l.text.strip(), 'content': content})
    return items

def get_article_body(link, rss_content):
    """优先用 RSS 自带正文，不足则抓原文页"""
    text = strip_tags(rss_content)
    if len(text.split()) >= TARGET_MIN + 40:
        return text
    try:
        page = fetch(link, timeout=12).decode('utf-8', 'ignore')
        ps = re.findall(r'<p[^>]*>(.*?)</p>', page, flags=re.S | re.I)
        cand = ' '.join(strip_tags(p) for p in ps)
        cand = strip_tags(cand)
        if len(cand.split()) > len(text.split()):
            return cand
    except Exception:
        pass
    return text

def pick_article():
    """从多个源中挑一篇篇幅合适的文章"""
    pools = []
    random.shuffle(FEEDS)
    for topic, url in FEEDS:
        try:
            items = fetch_feed_items(url)
            random.shuffle(items)
            for it in items[:5]:
                body = get_article_body(it['link'], it['content'])
                sents = clean_sentences(body)
                words = sum(len(s.split()) for s in sents)
                if words >= TARGET_MIN + 30:
                    pools.append((topic, it, sents))
                    break
        except Exception as e:
            print('  [跳过源]', url.split('/')[2], type(e).__name__)
        if len(pools) >= 3:
            break
    if not pools:
        return None
    return random.choice(pools)

def trim_passage(sents):
    """截取到目标词数，按句子边界"""
    out, total = [], 0
    for s in sents:
        w = len(s.split())
        if total and total + w > TARGET_MAX:
            break
        out.append(s)
        total += w
        if total >= TARGET_MIN:
            break
    return ' '.join(out), total

# ---------- 题目生成 ----------
STOP = set('''a an the and or but if so because as that which who whom whose this these those
it its they them their he she his her we us our you your i me my of in on at by with from to for
about into over under between through during before after above below up down out off again further
is are was were be been being am has have had do does did will would can could may might must shall should
not no nor than too very just only also more most less least some any all each every both few many much
one two three there here when where why how what while however therefore thus moreover besides'''.split())

ART = {'a', 'an', 'the'}
PREP = set('in on at by with from to for of about into over under between through during before after above below up down out off'.split())
AUX = set('am is are was were be been being has have had do does did will would can could may might must shall should'.split())

def mask(text, idx, token, hint=None):
    """把文本中第 idx 个独立单词 token 替换为占位符"""
    pat = re.compile(r'\b' + re.escape(token) + r'\b')
    seen = [0]
    def repl(m):
        seen[0] += 1
        if seen[0] == idx:
            return '[%d]' + (('(' + hint + ')') if hint else '')
        return m.group(0)
    return pat.sub(repl, text, count=idx)

def gen_grammar(passage, sents):
    """语法填空：从原文挖 10 个可考语法点，答案=原词"""
    words = re.findall(r"[A-Za-z][A-Za-z'\-]*", passage)
    candidates = []
    for i, w in enumerate(words):
        lw = w.lower()
        if lw in ART:
            candidates.append((i, w, None, '冠词：a/an 表泛指，the 表特指。结合上下文判断。'))
        elif lw in PREP:
            candidates.append((i, w, None, '介词：根据固定搭配或语义选择。'))
        elif lw in AUX:
            candidates.append((i, w, None, '时态/语态/助动词：结合上下文时态与主谓一致判断。'))
        elif re.search(r'(ly|ful|ous|ive|able|ible|less)$', lw) and len(lw) > 5:
            # 词性转换题：不给切分后的词根（易误导，如 federal→feder），只给通用提示
            candidates.append((i, w, '适当形式', '词性转换：用括号内所给词的适当形式填空（注意形容词/副词/词性变化）。'))
    # 去重、均匀取样 10 个
    picked, used = [], set()
    random.shuffle(candidates)
    for c in candidates:
        if c[0] in used:
            continue
        used.add(c[0]); picked.append(c)
        if len(picked) == 10:
            break
    if len(picked) < 10:
        # 补充：挖普通实词
        for i, w in enumerate(words):
            lw = w.lower()
            if lw in STOP or i in used or len(lw) < 4:
                continue
            used.add(i); picked.append((i, w, lw, '根据上下文语义填入恰当的单词。'))
            if len(picked) == 10:
                break
    picked.sort(key=lambda x: x[0])
    if len(picked) < 10:
        return None
    # 逐词定位替换（按 passage 中的词序）
    tokens = re.findall(r"[A-Za-z][A-Za-z'\-]*", passage)
    pos = {idx: (w, hint, exp) for idx, w, hint, exp in picked}
    out, wi = [], 0
    ans, exp = [], []
    n = 0
    for m in re.finditer(r"[A-Za-z][A-Za-z'\-]*", passage):
        wi += 1
        if wi in pos:
            n += 1
            w, hint, e = pos[wi]
            out.append('[%d]' % n + (('(' + hint + ')') if hint else ''))
            ans.append([w]); exp.append(e)
        else:
            out.append(m.group(0))
    # 重建带标点的文本
    newp = re.sub(r"[A-Za-z][A-Za-z'\-]*", lambda _: '', passage)
    # 用占位符序列重建：依次把标记或非标记词放回
    final, wi, n2 = [], 0, 0
    def rebuild(m):
        nonlocal wi, n2
        wi += 1
        if wi in pos:
            n2 += 1
            w, hint, e = pos[wi]
            return '[%d]' % n2 + (('(' + hint + ')') if hint else '')
        return m.group(0)
    finalp = re.sub(r"[A-Za-z][A-Za-z'\-]*", rebuild, passage)
    return {'passage': finalp, 'a': ans, 'exp': exp}

def gen_cloze(passage):
    """完形填空：挖 15 个实词，干扰项从原文词表生成"""
    words = re.findall(r"[A-Za-z][A-Za-z'\-]*", passage)
    pool = []
    for i, w in enumerate(words):
        lw = w.lower()
        if lw in STOP or len(lw) < 4:
            continue
        pool.append((i, w))
    if len(pool) < 15:
        return None
    random.shuffle(pool)
    picked = sorted(pool[:15], key=lambda x: x[0])
    # 干扰词库：原文其他实词，排除答案
    answers = [w.lower() for _, w in picked]
    # 干扰项用高考高频词库，按词形分类，保证四个选项性质一致
    CLOZE_BANK = {
        'verb': ['consider', 'notice', 'follow', 'accept', 'protect', 'support', 'describe',
                 'expect', 'improve', 'provide', 'suggest', 'remember', 'continue', 'decide',
                 'explain', 'increase', 'reduce', 'discover', 'prepare', 'suggest'],
        'noun': ['result', 'reason', 'effect', 'answer', 'matter', 'method', 'moment',
                 'problem', 'chance', 'choice', 'future', 'memory', 'purpose', 'quality',
                 'society', 'culture', 'nature', 'science', 'history', 'family'],
        'adj': ['important', 'different', 'difficult', 'possible', 'special', 'natural',
                'modern', 'ancient', 'careful', 'useful', 'popular', 'similar', 'common',
                'clear', 'strong', 'young', 'local', 'social', 'final', 'fresh'],
        'adv': ['quickly', 'slowly', 'clearly', 'suddenly', 'finally', 'usually',
                'perhaps', 'nearly', 'directly', 'softly', 'bravely', 'quietly',
                'widely', 'deeply', 'simply', 'really', 'almost', 'already', 'still', 'often'],
    }
    def kind(word):
        lw = word.lower()
        if lw.endswith('ly') and len(lw) > 4:
            return 'adv'
        if lw.endswith(('tion', 'sion', 'ment', 'ness', 'ity', 'er', 'or', 'ance', 'ence')):
            return 'noun'
        if lw.endswith(('ed', 'ing', 'ize', 'ise')):
            return 'verb'
        if lw.endswith(('ive', 'ful', 'ous', 'able', 'ible', 'al', 'ic', 'less')):
            return 'adj'
        return 'noun'  # 默认按名词处理
    pos = {i: w for i, w in picked}
    ans, options, exp = [], [], []
    n = 0
    def rebuild(m):
        nonlocal wi, n
        wi += 1
        if wi in pos:
            n += 1
            correct = pos[wi]
            bank = [x for x in CLOZE_BANK[kind(correct)] if x.lower() != correct.lower()]
            others = random.sample(bank, 3)
            opts = others + [correct]
            random.shuffle(opts)
            idx = opts.index(correct)
            options.append(opts)
            ans.append(idx)
            exp.append('联系上下文语义与搭配，此处应为“%s”。' % correct)
            return '[%d]' % n
        return m.group(0)
    wi = 0
    finalp = re.sub(r"[A-Za-z][A-Za-z'\-]*", rebuild, passage)
    return {'passage': finalp, 'options': options, 'a': ans, 'exp': exp}

GENERIC_DISTRACT = [
    'The author describes a famous painting.',
    'It discusses the history of ancient cities.',
    'The passage introduces a new mobile phone.',
    'It explains how to cook a traditional dish.',
    'The writer talks about a childhood memory.',
    'It reports a discovery about deep-sea animals.',
    'The text is a review of a recent movie.'
]

def gen_reading(passage, sents, title):
    """阅读理解：4 题（1 主旨 + 3 细节判断），答案唯一"""
    qs = []
    # 主旨题：选项 = 标题改写 + 干扰项
    right = 'The passage mainly discusses ' + re.sub(r'^(The|A|An)\s+', '', title).rstrip('.') + '.'
    opts = [right] + random.sample(GENERIC_DISTRACT, 3)
    random.shuffle(opts)
    qs.append({'q': 'What is the passage mainly about?', 'o': opts,
               'a': opts.index(right), 'exp': '通读全文，文章核心围绕标题所示主题展开，其余选项文中未涉及。'})
    # 细节判断题：正确=文中句子，干扰=无关句子
    detail_sents = [s for s in sents if len(s.split()) >= 8][:6]
    random.shuffle(detail_sents)
    for s in detail_sents[:3]:
        if len(s) > 160:
            s2 = s[:157].rsplit(' ', 1)[0] + '...'
        else:
            s2 = s
        wrongs = [w for w in GENERIC_DISTRACT if w != s2]
        opts2 = [s2] + random.sample(wrongs, 3)
        random.shuffle(opts2)
        qs.append({'q': 'Which of the following is mentioned in the passage?', 'o': opts2,
                   'a': opts2.index(s2), 'exp': '该句可在原文中直接找到，其余选项文中并未提及。'})
    return {'q': qs}

def infer_topic(title, feed_topic):
    t = title.lower()
    if any(k in t for k in ('health', 'medical', 'disease', 'brain', 'doctor', 'patient')):
        return '健康医疗'
    if any(k in t for k in ('ai ', 'artificial', 'technology', 'space', 'science', 'computer', 'robot')):
        return '科普科技'
    if any(k in t for k in ('school', 'education', 'student', 'teacher', 'university')):
        return '教育'
    if any(k in t for k in ('sport', 'game', 'player', 'team', 'nba', 'football')):
        return '体育人物'
    return feed_topic

def make_article(topic, it, sents):
    passage, wc = trim_passage(sents)
    if wc < TARGET_MIN:
        return None
    g = gen_grammar(passage, sents)
    c = gen_cloze(passage)
    if not g or not c:
        return None
    r = gen_reading(passage, sents, it['title'])
    aid = 'daily-' + hashlib.md5(it['link'].encode()).hexdigest()[:8]
    now = datetime.now()
    return {
        'id': aid,
        'topic': infer_topic(it['title'], topic),
        'source': '自动抓取 · ' + it['link'].split('/')[2],
        'link': it['link'],
        'date': now.strftime('%Y-%m-%d'),
        'level': 3,
        'words': wc,
        'title': it['title'],
        'passage': passage,
        'grammar': g,
        'cloze': c,
        'reading': r,
    }

def load_existing():
    if not os.path.exists(OUT_JS):
        return []
    try:
        txt = open(OUT_JS, encoding='utf-8').read()
        m = re.search(r'window\.DAILY_ARTICLES\s*=\s*(\[.*\])\s*;', txt, re.S)
        return json.loads(m.group(1)) if m else []
    except Exception as e:
        print('  [读取旧内容失败]', e)
        return []

def save_js(articles):
    data = json.dumps(articles, ensure_ascii=False, separators=(',', ':'))
    header = ('/* 英语学习台 · 每日自动更新内容（由 daily_update.py 生成，请勿手动编辑） */\n'
              '/* 生成时间：%s · 共 %d 篇 */\n' % (datetime.now().strftime('%Y-%m-%d %H:%M'), len(articles)))
    with open(OUT_JS, 'w', encoding='utf-8') as f:
        f.write(header + 'window.DAILY_ARTICLES = ' + data + ';\n')

def main():
    print('=' * 56)
    print('英语学习台 · 每日内容更新', datetime.now().strftime('%Y-%m-%d %H:%M:%S'))
    print('=' * 56)
    existing = load_existing()
    today = datetime.now().strftime('%Y-%m-%d')
    if any(a.get('date') == today for a in existing):
        print('今天的内容已存在，跳过抓取。')
        print('当前内容库：%d 篇' % len(existing))
        return 0
    picked = pick_article()
    if not picked:
        print('未抓到合适的文章（网络或源不可用），保留现有内容。')
        print('当前内容库：%d 篇' % len(existing))
        return 0
    topic, it, sents = picked
    art = make_article(topic, it, sents)
    if not art:
        print('文章改编失败（篇幅或挖空不足），保留现有内容。')
        return 0
    new_list = [art] + [a for a in existing if a.get('id') != art['id']]
    # 按日期保留最近 KEEP_DAYS 篇
    new_list.sort(key=lambda a: a.get('date', ''), reverse=True)
    new_list = new_list[:KEEP_DAYS]
    save_js(new_list)
    print('已生成新文章：')
    print('  标题：', art['title'][:60])
    print('  话题：', art['topic'], '| 词数：', art['words'])
    print('  语法填空 %d 空 / 完形填空 %d 空 / 阅读 %d 题' %
          (len(art['grammar']['a']), len(art['cloze']['a']), len(art['reading']['q'])))
    print('  来源：', art['source'])
    print('内容库现有：%d 篇 → %s' % (len(new_list), OUT_JS))
    print('完成。')
    return 0

if __name__ == '__main__':
    sys.exit(main())
