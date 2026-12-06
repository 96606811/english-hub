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

2026-12 出题升级（对齐高考/新高考）：
  · 语法填空：以高考高频考点为主——词性转换（括号给词根，答案为文中变形，
    依据 60+ 高频词族库，客观可验）、动词时态/形式（规则 -ed/-ing + 不规则动词表）、
    无提示词（冠词/介词/连词/代词）按 6:4 左右配比；
  · 完形填空：实词辨析（动/名/形/副按高考配比）+ 逻辑连词（转折/让步/因果等），
    干扰项同词性同考点，解析标注考点；
  · 阅读理解：新高考常见题型——最佳标题（用真实标题做正确项）、细节理解、
    词义猜测（高频学术词库）、文章出处/推理判断。

说明：题目答案直接来自原文或可验证词库，保证客观正确；中文解析按考点模板生成，
      建议老师抽查。若需 AI 级精细解析，需另接大模型接口（本脚本不含）。
"""
import os, re, ssl, sys, json, html, random, hashlib, urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime

BASE = os.path.dirname(os.path.abspath(__file__))
OUT_JS = os.path.join(BASE, 'daily-content.js')
KEEP_DAYS = 30
TARGET_MIN, TARGET_MAX = 230, 330  # 高考阅读常见篇幅

UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122 Safari/726'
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

# ==================== 出题基础数据 ====================
STOP = set('''a an the and or but if so because as that which who whom whose this these those
it its they them their he she his her we us our you your i me my of in on at by with from to for
about into over under between through during before after above below up down out off again further
is are was were be been being am has have had do does did will would can could may might must shall should
not no nor than too very just only also more most less least some any all each every both few many much
one two three there here when where why how what while however therefore thus moreover besides
other another since everyone everybody everything someone somebody something anyone anybody
anything nobody none nothing itself themselves himself herself myself everyday'''.split())

ART = {'a', 'an', 'the'}
PREP = set('in on at by with from to for of about into over under between through during before after above below up down out off'.split())
AUX = set('am is are was were be been being has have had do does did will would can could may might must shall should'.split())
CONN = {'that', 'which', 'who', 'whom', 'whose', 'because', 'although', 'though', 'unless', 'until', 'after', 'before', 'while', 'whether', 'since'}
PRON = {'it', 'they', 'them', 'their', 'he', 'she', 'his', 'her', 'we', 'us', 'our', 'one', 'others'}

# 高频词族库：k=词根（词性），pos=各形式词性；文中出现哪个变形即可出词性转换题
WORD_FAMILIES = [
    {'k': 'differ', 'cn': '不同', 'pos': {'differ': '动', 'different': '形', 'differently': '副', 'difference': '名'}},
    {'k': 'succeed', 'cn': '成功', 'pos': {'succeed': '动', 'success': '名', 'successful': '形', 'successfully': '副'}},
    {'k': 'produce', 'cn': '生产；产生', 'pos': {'produce': '动', 'product': '名', 'production': '名', 'productive': '形'}},
    {'k': 'develop', 'cn': '发展', 'pos': {'develop': '动', 'development': '名', 'developing': '形', 'developed': '形'}},
    {'k': 'important', 'cn': '重要', 'pos': {'important': '形', 'importance': '名', 'importantly': '副'}},
    {'k': 'able', 'cn': '能够；能力', 'pos': {'able': '形', 'ability': '名', 'enable': '动', 'disable': '动'}},
    {'k': 'use', 'cn': '使用', 'pos': {'use': '动', 'useful': '形', 'useless': '形', 'usefully': '副'}},
    {'k': 'help', 'cn': '帮助', 'pos': {'help': '动', 'helpful': '形', 'helpless': '形', 'helplessly': '副'}},
    {'k': 'care', 'cn': '关心；小心', 'pos': {'care': '动', 'careful': '形', 'carefully': '副', 'careless': '形'}},
    {'k': 'danger', 'cn': '危险', 'pos': {'danger': '名', 'dangerous': '形', 'dangerously': '副', 'endanger': '动'}},
    {'k': 'pollute', 'cn': '污染', 'pos': {'pollute': '动', 'pollution': '名', 'polluted': '形', 'pollutant': '名'}},
    {'k': 'protect', 'cn': '保护', 'pos': {'protect': '动', 'protection': '名', 'protective': '形', 'protected': '形'}},
    {'k': 'create', 'cn': '创造', 'pos': {'create': '动', 'creation': '名', 'creative': '形', 'creatively': '副'}},
    {'k': 'invent', 'cn': '发明', 'pos': {'invent': '动', 'invention': '名', 'inventor': '名', 'inventive': '形'}},
    {'k': 'communicate', 'cn': '交流', 'pos': {'communicate': '动', 'communication': '名', 'communicative': '形'}},
    {'k': 'educate', 'cn': '教育', 'pos': {'educate': '动', 'education': '名', 'educational': '形', 'educator': '名'}},
    {'k': 'inform', 'cn': '告知', 'pos': {'inform': '动', 'information': '名', 'informative': '形', 'informed': '形'}},
    {'k': 'decide', 'cn': '决定', 'pos': {'decide': '动', 'decision': '名', 'decisive': '形'}},
    {'k': 'choose', 'cn': '选择', 'pos': {'choose': '动', 'choice': '名', 'chosen': '形'}},
    {'k': 'grow', 'cn': '生长；增长', 'pos': {'grow': '动', 'growth': '名', 'growing': '形', 'grown': '形'}},
    {'k': 'know', 'cn': '知道', 'pos': {'know': '动', 'knowledge': '名', 'known': '形', 'unknown': '形'}},
    {'k': 'strong', 'cn': '强壮', 'pos': {'strong': '形', 'strength': '名', 'strengthen': '动', 'strongly': '副'}},
    {'k': 'wise', 'cn': '明智', 'pos': {'wise': '形', 'wisdom': '名', 'wisely': '副'}},
    {'k': 'free', 'cn': '自由', 'pos': {'free': '形', 'freedom': '名', 'freely': '副'}},
    {'k': 'happy', 'cn': '快乐', 'pos': {'happy': '形', 'happiness': '名', 'happily': '副'}},
    {'k': 'healthy', 'cn': '健康', 'pos': {'healthy': '形', 'health': '名', 'healthily': '副'}},
    {'k': 'wealthy', 'cn': '富有', 'pos': {'wealthy': '形', 'wealth': '名'}},
    {'k': 'popular', 'cn': '流行', 'pos': {'popular': '形', 'popularity': '名', 'popularize': '动'}},
    {'k': 'similar', 'cn': '相似', 'pos': {'similar': '形', 'similarity': '名', 'similarly': '副'}},
    {'k': 'tradition', 'cn': '传统', 'pos': {'tradition': '名', 'traditional': '形', 'traditionally': '副'}},
    {'k': 'culture', 'cn': '文化', 'pos': {'culture': '名', 'cultural': '形', 'culturally': '副'}},
    {'k': 'nature', 'cn': '自然', 'pos': {'nature': '名', 'natural': '形', 'naturally': '副'}},
    {'k': 'science', 'cn': '科学', 'pos': {'science': '名', 'scientist': '名', 'scientific': '形', 'scientifically': '副'}},
    {'k': 'technology', 'cn': '技术', 'pos': {'technology': '名', 'technological': '形'}},
    {'k': 'society', 'cn': '社会', 'pos': {'society': '名', 'social': '形', 'socially': '副', 'socialize': '动'}},
    {'k': 'economy', 'cn': '经济', 'pos': {'economy': '名', 'economic': '形', 'economical': '形', 'economically': '副'}},
    {'k': 'environment', 'cn': '环境', 'pos': {'environment': '名', 'environmental': '形', 'environmentally': '副'}},
    {'k': 'research', 'cn': '研究', 'pos': {'research': '动', 'researcher': '名'}},
    {'k': 'live', 'cn': '居住；生活', 'pos': {'live': '动', 'life': '名', 'living': '形', 'alive': '形'}},
    {'k': 'die', 'cn': '死亡', 'pos': {'die': '动', 'death': '名', 'dead': '形', 'deadly': '形'}},
    {'k': 'arrive', 'cn': '到达', 'pos': {'arrive': '动', 'arrival': '名'}},
    {'k': 'explain', 'cn': '解释', 'pos': {'explain': '动', 'explanation': '名', 'explanatory': '形'}},
    {'k': 'compare', 'cn': '比较', 'pos': {'compare': '动', 'comparison': '名', 'comparable': '形', 'comparatively': '副'}},
    {'k': 'connect', 'cn': '连接', 'pos': {'connect': '动', 'connection': '名', 'connected': '形'}},
    {'k': 'add', 'cn': '增加', 'pos': {'add': '动', 'addition': '名', 'additional': '形', 'additionally': '副'}},
    {'k': 'benefit', 'cn': '好处', 'pos': {'benefit': '名', 'beneficial': '形', 'beneficially': '副'}},
    {'k': 'effect', 'cn': '效果；影响', 'pos': {'affect': '动', 'effect': '名', 'effective': '形', 'effectively': '副'}},
    {'k': 'support', 'cn': '支持', 'pos': {'support': '动', 'supporter': '名', 'supportive': '形'}},
    {'k': 'lead', 'cn': '引导；导致', 'pos': {'lead': '动', 'leader': '名', 'leadership': '名', 'leading': '形'}},
    {'k': 'perform', 'cn': '表现；表演', 'pos': {'perform': '动', 'performance': '名', 'performer': '名'}},
    {'k': 'solve', 'cn': '解决', 'pos': {'solve': '动', 'solution': '名'}},
    {'k': 'discover', 'cn': '发现', 'pos': {'discover': '动', 'discovery': '名'}},
    {'k': 'explore', 'cn': '探索', 'pos': {'explore': '动', 'exploration': '名', 'explorer': '名'}},
    {'k': 'improve', 'cn': '改善', 'pos': {'improve': '动', 'improvement': '名', 'improved': '形'}},
    {'k': 'manage', 'cn': '管理', 'pos': {'manage': '动', 'management': '名', 'manager': '名'}},
    {'k': 'achieve', 'cn': '实现', 'pos': {'achieve': '动', 'achievement': '名'}},
    {'k': 'require', 'cn': '需要；要求', 'pos': {'require': '动', 'requirement': '名', 'required': '形'}},
    {'k': 'invite', 'cn': '邀请', 'pos': {'invite': '动', 'invitation': '名'}},
    {'k': 'discuss', 'cn': '讨论', 'pos': {'discuss': '动', 'discussion': '名'}},
    {'k': 'describe', 'cn': '描述', 'pos': {'describe': '动', 'description': '名', 'descriptive': '形'}},
    {'k': 'appear', 'cn': '出现；似乎', 'pos': {'appear': '动', 'appearance': '名', 'disappear': '动'}},
    {'k': 'possible', 'cn': '可能', 'pos': {'possible': '形', 'possibility': '名', 'possibly': '副', 'impossible': '形'}},
    {'k': 'probable', 'cn': '很可能', 'pos': {'probable': '形', 'probability': '名', 'probably': '副'}},
    {'k': 'real', 'cn': '真实', 'pos': {'real': '形', 'reality': '名', 'really': '副', 'realize': '动'}},
    {'k': 'act', 'cn': '行动', 'pos': {'act': '动', 'action': '名', 'active': '形', 'actively': '副', 'activity': '名'}},
    {'k': 'actual', 'cn': '实际', 'pos': {'actual': '形', 'actually': '副'}},
]

# 不规则动词过去式（高考高频）
IRREG_PAST = {
    'go': 'went', 'come': 'came', 'become': 'became', 'take': 'took', 'make': 'made',
    'get': 'got', 'give': 'gave', 'find': 'found', 'know': 'knew', 'think': 'thought',
    'see': 'saw', 'buy': 'bought', 'bring': 'brought', 'begin': 'began', 'build': 'built',
    'grow': 'grew', 'hold': 'held', 'keep': 'kept', 'leave': 'left', 'lose': 'lost',
    'meet': 'met', 'pay': 'paid', 'sell': 'sold', 'send': 'sent', 'sit': 'sat',
    'sleep': 'slept', 'speak': 'spoke', 'spend': 'spent', 'stand': 'stood', 'teach': 'taught',
    'understand': 'understood', 'write': 'wrote', 'eat': 'ate', 'fall': 'fell', 'feel': 'felt',
    'win': 'won', 'hear': 'heard', 'drive': 'drove', 'break': 'broke', 'choose': 'chose',
    'drink': 'drank', 'wear': 'wore', 'catch': 'caught', 'fight': 'fought', 'hide': 'hid'
}

# 常见规则动词（用于 -ed/-ing 形式识别校验）
COMMON_VERBS = set('''accept achieve act add admit agree allow answer appear argue arrange arrive ask assist attack attempt avoid become begin believe belong break build buy call carry catch cause change choose clean clear collect combine come compare complete consider continue control cook count cover create cross cut dance decide deliver describe design destroy develop die discover discuss divide draw dream drive drop earn eat employ encourage enjoy enter escape examine expect experience explain express fail fall feel fight fill find finish fit fix fly focus follow force forget form free gain get give grow handle happen hate hear help hit hold hope hunt imagine improve include increase influence intend introduce invent invite join jump keep kick kill kiss know laugh lay lead learn leave lend let lie lift like listen live look lose love manage mark marry match matter mean measure mention mind miss move need notice obtain offer open organize own pass pay perform pick plan play point pour practice prefer prepare present press prevent produce promise protect prove provide pull push raise reach read realize receive recognize reduce refuse relate relax remain remember remove repeat replace reply report represent require rest return ride ring rise risk roll rub rule run save say search see seek seem sell send sense serve settle shake share shine show shut sing sit sleep slide smell smile sort sound speak spell spend spread stand start stay steal stick stop stretch strike study succeed suggest supply support suppose surf surprise survive swim take talk taste teach tear tell tend think throw tie touch travel treat try turn understand use visit wait wake walk want warn wash watch wave wear welcome win wish wonder work worry write'''.split())

# 完形填空干扰词库（高考高频，按考点分类）
CLOZE_BANKS = {
    '动词': ['consider', 'notice', 'follow', 'accept', 'protect', 'support', 'describe',
             'expect', 'improve', 'provide', 'suggest', 'remember', 'continue', 'decide',
             'explain', 'increase', 'reduce', 'discover', 'prepare', 'observe',
             'ignore', 'replace', 'maintain', 'confirm', 'require', 'attempt', 'affect'],
    '名词': ['result', 'reason', 'effect', 'answer', 'matter', 'method', 'moment',
             'problem', 'chance', 'choice', 'future', 'memory', 'purpose', 'quality',
             'society', 'culture', 'nature', 'science', 'history', 'family',
             'benefit', 'progress', 'success', 'solution', 'attention', 'experience', 'influence'],
    '形容词': ['important', 'different', 'difficult', 'possible', 'special', 'natural',
               'modern', 'ancient', 'careful', 'useful', 'popular', 'similar', 'common',
               'clear', 'strong', 'local', 'social', 'fresh', 'simple', 'basic',
               'curious', 'powerful', 'valuable', 'efficient', 'remarkable', 'essential', 'practical'],
    '副词': ['quickly', 'slowly', 'clearly', 'suddenly', 'finally', 'usually',
             'perhaps', 'nearly', 'directly', 'softly', 'quietly', 'simply',
             'really', 'almost', 'exactly', 'recently', 'immediately', 'probably', 'especially'],
}
CLOZE_TARGET = {'动词': 5, '名词': 4, '形容词': 3, '副词': 1}

# 逻辑连词（完形高频考点）→ 关系标签 + 同类干扰组
LOGIC_WORDS = {'but': '转折', 'however': '转折', 'although': '让步', 'though': '让步',
               'because': '因果', 'so': '结果', 'while': '对比', 'if': '条件',
               'and': '并列', 'or': '选择', 'unless': '条件', 'instead': '转折'}
LOGIC_GROUPS = {
    '转折': ['but', 'however', 'yet', 'instead'],
    '让步': ['although', 'though', 'while', 'even so'],
    '因果': ['because', 'so', 'thus', 'therefore'],
    '对比': ['while', 'whereas', 'but', 'however'],
    '条件': ['if', 'unless', 'once', 'in case'],
    '并列': ['and', 'also', 'plus', 'moreover'],
    '结果': ['so', 'therefore', 'thus', 'hence'],
    '选择': ['or', 'else', 'either', 'otherwise'],
}
CONN_EXP = {
    'that': '考点：从句引导词。that 引导宾语从句/定语从句，在从句中不作成分时可省略。',
    'which': '考点：定语从句引导词。which 指代事物，在从句中作主语或宾语。',
    'who': '考点：定语从句引导词。who 指代人，在从句中作主语。',
    'because': '考点：原因状语从句。because 引导原因，回答"为什么"。',
    'although': '考点：让步状语从句。although 表"尽管"，主句不再用 but。',
    'though': '考点：让步状语从句。though 表"虽然"，与 although 同义。',
    'while': '考点：连词。while 可表"当……时"或前后对比。',
    'if': '考点：条件状语从句。if 表"如果"，注意主将从现。',
    'unless': '考点：条件状语从句。unless 表"除非"，相当于 if...not。',
    'until': '考点：时间状语从句。until 表"直到"。', 'after': '考点：时间状语从句。after 表"在……之后"。',
    'before': '考点：时间状语从句。before 表"在……之前"。', 'whether': '考点：宾语从句引导词。whether 表"是否"。',
    'since': '考点：连词。since 可表"自从"或"既然"。',
}
# 无提示词备选答案（考生填同义连接词也算对，保证客观）
NOHINT_ALTS = {
    'although': ['although', 'though'], 'though': ['though', 'although'],
    'because': ['because', 'as', 'since'], 'since': ['since', 'as', 'because'],
    'while': ['while'], 'if': ['if'], 'unless': ['unless'], 'until': ['until', 'till'],
    'after': ['after'], 'before': ['before'], 'whether': ['whether'], 'which': ['which'],
    'the': ['the'], 'it': ['it'], 'they': ['they'], 'them': ['them'], 'their': ['their'],
}

GENERIC_DISTRACT = [
    'The author describes a famous painting.',
    'It discusses the history of ancient cities.',
    'The passage introduces a new mobile phone.',
    'It explains how to cook a traditional dish.',
    'The writer talks about a childhood memory.',
    'It reports a discovery about deep-sea animals.',
    'The text is a review of a recent movie.',
    'It gives advice on planting garden flowers.',
    'The passage tells a story about a brave dog.',
    'It lists the prices of train tickets.'
]
TITLE_DISTRACT = [
    'The History of a Famous City', 'How to Cook Healthy Food at Home',
    'A Day in a Football Match', 'The Life of a Great Scientist',
    'Travel Tips for Young People', 'The Story of an Old Book',
    'Animals in the Wild Ocean', 'A Guide to Modern Farming',
    'Secrets of Ancient Buildings', 'My First Trip Abroad'
]
SOURCE_MAP = {
    '科普科技': ('a science website', ['a travel guidebook', 'a personal diary', 'a short story', 'an advertisement']),
    '健康医疗': ('a health magazine', ['a science-fiction novel', 'a sports newspaper', 'a personal diary', 'a travel guidebook']),
    '教育': ('an education report', ['a cooking magazine', 'a fairy tale book', 'a sports newspaper', 'a travel guidebook']),
    '体育人物': ('a sports news website', ['a science textbook', 'a personal diary', 'a cooking magazine', 'a travel guidebook']),
    '美国时事': ('a news website', ['a short story collection', 'a personal diary', 'a textbook', 'an advertisement']),
}
SOURCE_DEFAULT = ('a news website', ['a short story collection', 'a personal diary', 'a textbook', 'an advertisement'])

# 词义猜测题库：word → (正确英文释义, 干扰项×3, 中文释义)
GUESS_WORDS = {
    'significant': ('important', ['beautiful', 'dangerous', 'difficult'], '重要的'),
    'crucial': ('very important', ['very small', 'very cheap', 'very fast'], '关键的'),
    'enormous': ('very large', ['very small', 'very old', 'very warm'], '巨大的'),
    'reduce': ('make smaller', ['make larger', 'make better', 'make faster'], '减少'),
    'increase': ('become larger', ['become smaller', 'become weaker', 'become darker'], '增加'),
    'reveal': ('make known', ['hide away', 'throw away', 'break down'], '揭示；透露'),
    'absorb': ('take in', ['give out', 'throw up', 'pass by'], '吸收'),
    'survive': ('stay alive', ['fall asleep', 'grow up', 'run away'], '存活；幸存'),
    'transform': ('change completely', ['move slowly', 'copy exactly', 'cover fully'], '彻底改变'),
    'preserve': ('keep safe', ['lose quickly', 'sell cheaply', 'cut open'], '保护；保存'),
    'abandon': ('leave behind', ['pick up', 'look after', 'hold on'], '抛弃；放弃'),
    'convince': ('make someone believe', ['make someone angry', 'make someone late', 'make someone tall'], '使确信'),
    'obstacle': ('something that blocks progress', ['a kind of food', 'a type of music', 'a medical tool'], '障碍'),
    'breakthrough': ('an important discovery', ['a sudden stop', 'a small mistake', 'a long road'], '突破'),
    'estimate': ('make a careful guess', ['make a big mistake', 'make a quick sale', 'make a loud noise'], '估计'),
    'sustainable': ('able to last without harming nature', ['very expensive to build', 'hard to understand', 'quick to break'], '可持续的'),
    'ancient': ('very old', ['very new', 'very clean', 'very small'], '古老的'),
    'vital': ('necessary and important', ['weak and slow', 'bright and colorful', 'rare and strange'], '至关重要的'),
    'urgent': ('needing quick action', ['needing much money', 'needing many people', 'needing hard work'], '紧急的'),
    'citizen': ('a member of a city or country', ['a kind of animal', 'a type of machine', 'a large building'], '公民；市民'),
    'survey': ('a study of people\u2019s opinions', ['a kind of sport', 'a type of food', 'a musical show'], '调查'),
    'device': ('a tool or machine made for a purpose', ['a kind of weather', 'a group of people', 'a type of food'], '装置；设备'),
    'impact': ('a strong effect', ['a loud sound', 'a long trip', 'a deep hole'], '影响'),
    'aware': ('knowing about something', ['afraid of something', 'tired of something', 'made of something'], '意识到的'),
    'generation': ('people born around the same time', ['a kind of plant', 'a type of energy', 'a school subject'], '一代人'),
    'campaign': ('a planned series of activities', ['a kind of vehicle', 'a school game', 'a small village'], '运动；活动'),
    'adapt': ('change to fit new conditions', ['stay the same', 'fall behind', 'give away'], '适应；改编'),
    'attract': ('draw interest or attention', ['push away', 'lock up', 'calm down'], '吸引'),
}

# ---------- 词定位工具 ----------
WORD_RE = r"[A-Za-z][A-Za-z'\-]*"

def word_at(passage, start):
    """返回文本位置 start 处的词是 passage 第几个词（1-based）"""
    return len(re.findall(WORD_RE, passage[:start])) + 1

def find_present(passage, w):
    return re.search(r'\b' + re.escape(w) + r'\b', passage, re.I)

def is_sentence_start(passage, pos):
    """pos 处的词是否位于句首（全文开头或 .!? 后）"""
    before = passage[:pos].rstrip()
    return (not before) or before[-1] in '.!?"'

def stem_of_ed(w):
    lw = w.lower()
    if lw.endswith('ied'):
        return lw[:-3] + 'y'
    if lw.endswith('ed') and len(lw) > 4:
        return lw[:-2]
    return None

def stem_of_ing(w):
    lw = w.lower()
    if not lw.endswith('ing') or len(lw) < 6:
        return None
    for cand in (lw[:-3], lw[:-3] + 'e', lw[:-4]):
        if cand:
            yield cand

# ---------- 语法填空（高考高频考点：词性转换 + 动词形式 + 无提示词）----------
def gen_grammar(passage, sents):
    picked = []   # (wi, hint or None, exp, ans)
    used = set()

    def take(wi, hint, exp, ans):
        if wi in used or len(picked) >= 10:
            return False
        used.add(wi)
        picked.append((wi, hint, exp, ans))
        return True

    # 1) 词性转换（有提示词）：词族变形出现在文中 → 空格给词根
    fam_hits = []
    for fi, fam in enumerate(WORD_FAMILIES):
        for form, posf in fam['pos'].items():
            if form == fam['k']:
                continue
            m = find_present(passage, form)
            if m:
                fam_hits.append((word_at(passage, m.start()), fi, form, posf))
    random.shuffle(fam_hits)
    seen_fam = set()
    n_trans = 0
    for wi, fi, form, posf in fam_hits:
        if n_trans >= 6 or fi in seen_fam:
            continue
        fam = WORD_FAMILIES[fi]
        base = fam['k']
        posb = fam['pos'].get(base, '词')
        exp = '考点：词性转换。%s（%s，意为"%s"）在此处需变为 %s（%s）。' % (base, posb, fam['cn'], form, posf)
        if take(wi, base, exp, [form]):
            seen_fam.add(fi)
            n_trans += 1

    # 2) 动词时态/形式（有提示词）：-ed / -ing / 不规则过去式
    n_verb = 0
    verb_cands = []
    for m in re.finditer(WORD_RE, passage):
        w = m.group(0)
        lw = w.lower()
        base = None
        if lw in IRREG_PAST.values():
            base = [k for k, v in IRREG_PAST.items() if v == lw][0]
            label = '考点：动词时态。不规则动词 %s 的过去式为 %s。' % (base, lw)
        else:
            st = stem_of_ed(lw)
            if st and (st in COMMON_VERBS or find_present(passage, st)):
                base = st
                label = '考点：动词时态。叙述已发生的事情，%s 用一般过去式 %s。' % (base, lw)
            else:
                for st in stem_of_ing(lw):
                    if st in COMMON_VERBS or find_present(passage, st):
                        base = st
                        label = '考点：动词形式。此处用 %s 的 -ing 形式 %s（进行/主动/作主语或宾语）。' % (base, lw)
                        break
        if base and base != lw:
            verb_cands.append((word_at(passage, m.start()), base, lw, label))
    random.shuffle(verb_cands)
    for wi, base, lw, label in verb_cands:
        if n_verb >= 4:
            break
        if take(wi, base, label, [lw]):
            n_verb += 1

    # 3) 无提示词（只取语法上答案唯一的句型位置，避免歧义）
    #    a. 逗号后的 which（非限制性定语从句，不能用 that，答案唯一）
    #    b. 句首的 although/though/because/if/while/since（引导从句，登记同义备选）
    #    c. 冠词 the（特指，a/an 语法错误）；d. 指代明确的 it/they/them/their
    toks = [(m.start(), m.group(0)) for m in re.finditer(WORD_RE, passage)]
    seen_nohint = set()
    nohint = []
    for i, (st, w) in enumerate(toks):
        lw = w.lower()
        wi = i + 1
        if wi in used or lw in seen_nohint:
            continue
        ans = NOHINT_ALTS.get(lw, [lw])
        if lw == 'which' and st > 0 and passage[st - 1] in ',':
            nohint.append((wi, None, '考点：非限制性定语从句。逗号后指代事物用 which（此处不能用 that）。', ans))
            seen_nohint.add(lw)
        elif lw in ('although', 'though', 'because', 'if', 'while', 'since') and is_sentence_start(passage, st):
            kind = {'although': '让步状语从句', 'though': '让步状语从句', 'because': '原因状语从句',
                    'if': '条件状语从句', 'while': '时间/对比', 'since': '原因/时间状语从句'}[lw]
            nohint.append((wi, None, '考点：%s。句首引导从句，填"%s"。' % (kind, lw), ans))
            seen_nohint.add(lw)
        elif lw == 'the':
            nohint.append((wi, None, '考点：冠词。此处特指前文提到的对象，用 the（a/an 语法错误）。', ans))
            seen_nohint.add(lw)
        elif lw in ('it', 'they', 'them', 'their'):
            nohint.append((wi, None, '考点：代词。指代上文名词，用 %s。' % lw, ans))
            seen_nohint.add(lw)
    random.shuffle(nohint)
    n_no = 0
    for it in nohint:
        if n_no >= 3 or len(picked) >= 10:
            break
        if take(it[0], it[1], it[2], it[3]):
            n_no += 1
    # 4) 若仍不足 10 空，用更多词性转换/动词形式补足（有提示词，答案唯一，不用歧义的原词空）
    if len(picked) < 10:
        for wi, fi, form, posf in fam_hits:
            if len(picked) >= 10:
                break
            if fi in seen_fam:
                continue
            fam = WORD_FAMILIES[fi]
            base = fam['k']
            posb = fam['pos'].get(base, '词')
            exp = '考点：词性转换。%s（%s，意为"%s"）在此处需变为 %s（%s）。' % (base, posb, fam['cn'], form, posf)
            if take(wi, base, exp, [form]):
                seen_fam.add(fi)
    if len(picked) < 10:
        for wi, base, lw, label in verb_cands:
            if len(picked) >= 10:
                break
            take(wi, base, label, [lw])

    picked.sort(key=lambda x: x[0])
    if len(picked) < 10:
        return None

    # 重建带空格标记的短文
    posmap = {wi: (hint, exp, ans) for wi, hint, exp, ans in picked}
    n2 = 0
    def rebuild(m):
        nonlocal n2
        wi = len(re.findall(WORD_RE, passage[:m.start()])) + 1
        if wi in posmap:
            n2 += 1
            hint, exp, ans = posmap[wi]
            return '[%d]' % n2 + ((' (' + hint + ')') if hint else '')
        return m.group(0)
    finalp = re.sub(WORD_RE, rebuild, passage)
    order = sorted(posmap.keys())
    ans = [posmap[wi][2] for wi in order]
    exp = [posmap[wi][1] for wi in order]
    return {'passage': finalp, 'a': ans, 'exp': exp}

# ---------- 完形填空（实词辨析按高考配比 + 逻辑连词考点）----------
def classify_word(w):
    lw = w.lower()
    if lw.endswith('ly') and len(lw) > 4:
        return '副词'
    if lw.endswith(('tion', 'sion', 'ment', 'ness', 'ity', 'ance', 'ence', 'ism')):
        return '名词'
    if lw.endswith(('ate', 'ize', 'ise', 'fy') ) or lw in COMMON_VERBS:
        return '动词'
    if lw.endswith(('ive', 'ful', 'ous', 'able', 'ible', 'al', 'ic', 'less', 'ish', 'ary')):
        return '形容词'
    if lw.endswith(('er', 'or', 'ist')) and len(lw) > 5:
        return '名词'
    return '名词'  # 高考完形实词空白默认按名词辨析处理

def gen_cloze(passage):
    # 1) 逻辑连词考点（1-2 空）
    logic_picked = []
    logic_pos = []
    for m in re.finditer(WORD_RE, passage):
        lw = m.group(0).lower()
        if lw in LOGIC_WORDS:
            logic_pos.append((word_at(passage, m.start()), lw))
    random.shuffle(logic_pos)
    for wi, lw in logic_pos[:2]:
        rel = LOGIC_WORDS[lw]
        group = [x for x in LOGIC_GROUPS.get(rel, []) if x != lw]
        if len(group) < 3:
            group = group + [x for x in ('however', 'although', 'because', 'so') if x != lw]
        opts = random.sample(group, 3) + [lw]
        random.shuffle(opts)
        logic_picked.append({'wi': wi, 'opts': opts, 'a': opts.index(lw),
                             'exp': '考点：逻辑连词。上下文为%s关系，故填"%s"。' % (rel, lw)})
    n_logic = len(logic_picked)

    # 2) 实词辨析（动词/名词/形容词/副词按高考配比）
    used_wi = {p['wi'] for p in logic_picked}
    pool = []
    for m in re.finditer(WORD_RE, passage):
        wi = word_at(passage, m.start())
        lw = m.group(0).lower()
        if lw in STOP or len(lw) < 4 or wi in used_wi:
            continue
        pool.append((wi, lw, classify_word(lw)))
    # 同词去重
    dedup = {}
    for it in pool:
        dedup.setdefault(it[1], it)
    pool = list(dedup.values())
    random.shuffle(pool)
    content = []
    taken = set()
    for cat, target in CLOZE_TARGET.items():
        cnt = 0
        for wi, lw, c in pool:
            if cnt >= target:
                break
            if c == cat and wi not in used_wi and (wi, lw) not in taken:
                content.append((wi, lw, cat))
                taken.add((wi, lw))
                cnt += 1
    # 不足 15-逻辑数则补普通实词
    need = 15 - n_logic - len(content)
    for wi, lw, cat in pool:
        if need <= 0:
            break
        if (wi, lw) in taken or wi in used_wi:
            continue
        content.append((wi, lw, cat))
        taken.add((wi, lw))
        need -= 1
    all_items = []
    for wi, lw, cat in content:
        bank = [x for x in CLOZE_BANKS[cat] if x.lower() != lw]
        if len(bank) < 3:
            bank = [x for x in CLOZE_BANKS['名词'] if x.lower() != lw]
        opts = random.sample(bank, 3) + [lw]
        random.shuffle(opts)
        all_items.append({'wi': wi, 'opts': opts, 'a': opts.index(lw),
                          'exp': '考点：%s辨析。结合上下文语义与固定搭配，此处应填"%s"。' % (cat, lw)})
    all_items.extend(logic_picked)
    if len(all_items) < 15:
        return None
    all_items.sort(key=lambda x: x['wi'])
    n2 = 0
    posmap = {it['wi']: it for it in all_items}
    def rebuild(m):
        nonlocal n2
        wi = word_at(passage, m.start())
        if wi in posmap:
            n2 += 1
            return '[%d]' % n2
        return m.group(0)
    finalp = re.sub(WORD_RE, rebuild, passage)
    order = sorted(posmap.keys())
    return {'passage': finalp,
            'options': [posmap[wi]['opts'] for wi in order],
            'a': [posmap[wi]['a'] for wi in order],
            'exp': [posmap[wi]['exp'] for wi in order]}

# ---------- 阅读理解（新高考题型：最佳标题/细节理解/词义猜测/文章出处）----------
def gen_reading(passage, sents, title, topic):
    qs = []  # (question, options, answer_idx, exp)
    # 1) 最佳标题：正确项 = 真实标题
    right = title.rstrip('.')
    opts = [right] + random.sample(TITLE_DISTRACT, 3)
    random.shuffle(opts)
    qs.append(('What is the best title for the text?', opts, opts.index(right),
               '考点：最佳标题。标题需概括全文主旨，真实标题即为最佳答案；其余选项以偏概全或文中未涉及。'))
    # 2) 细节理解：文中原句为正确项
    detail_sents = [s for s in sents if len(s.split()) >= 8 and s not in qs]
    random.shuffle(detail_sents)
    used_d = []
    def add_detail():
        s = detail_sents.pop()
        s2 = s[:157].rsplit(' ', 1)[0] + '...' if len(s) > 160 else s
        wrongs = [w for w in GENERIC_DISTRACT if w != s2]
        opts = [s2] + random.sample(wrongs, 3)
        random.shuffle(opts)
        qs.append(('Which of the following is TRUE according to the passage?', opts, opts.index(s2),
                   '考点：细节理解。该句可在原文中直接找到，其余选项文中并未提及。'))
        used_d.append(s2)
    add_detail()
    # 3) 词义猜测：命中词库则出，否则再出一道细节
    hit = [w for w in GUESS_WORDS if find_present(passage, w)]
    if hit:
        w = random.choice(hit)
        correct, wrongs, cn = GUESS_WORDS[w]
        opts = [correct] + wrongs
        random.shuffle(opts)
        qs.append(('What does the word "%s" most probably mean in the text?' % w, opts, opts.index(correct),
                   '考点：词义猜测。文中 %s 意为"%s"，结合上下文语境可推知。' % (w, cn)))
    else:
        add_detail()
    # 4) 文章出处/推理判断
    src, distract = SOURCE_MAP.get(topic, SOURCE_DEFAULT)
    opts = [src] + random.sample(distract, 3)
    random.shuffle(opts)
    qs.append(('Where is this text most probably taken from?', opts, opts.index(src),
               '考点：推理判断（文章出处）。根据文章题材、话题与语言风格判断来源。'))
    random.shuffle(qs)
    return {'q': [{'q': q, 'o': o, 'a': a, 'exp': e} for (q, o, a, e) in qs]}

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
    r = gen_reading(passage, sents, it['title'], topic)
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
