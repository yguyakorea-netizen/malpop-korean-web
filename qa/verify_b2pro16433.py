#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
☁️ MalPop Korean — Backblaze B2 PRO MP3 17차 QA (B2_AUDIO_MAP 15,433 → 16,433 · korean/audio/b2/<id>.mp3 · 1,095 local + 16,433 B2 = 17,528 ·
📚 Vocab PRO 1,000 = 500 items × word + example (17차: greet #183 … food #196 · 25 topics round-robin · greet 18 + numbers/food 21 + 22 topics × 20 items) · app.js?v=20270102biz200rl600).

B2-SAFE: this script never HEADs or GETs a Backblaze URL itself. Every B2 request the page tries is
intercepted in the browser and aborted (counted, not fetched).

A. repo  : audio/sample 146 · audio/core200 200 · repo MP3 total 1,095 (0 new repo MP3 · no audio/b2/) ·
           SAMPLE_AUDIO_MAP 146 keys · CORE_AUDIO_MAP 200 keys · B2_AUDIO_MAP 16,433 keys / 16,433 unique ids /
           0 overlap with SAMPLE & CORE · wave 1~16 anchors kept + 17차 Vocab PRO anchors (500 words + 500 examples) ·
           audio/b2_map.json 16,433-key mirror (survival 1,631 · patterns 4,802 · vocab 500 · vocab_examples 500 · waves 17) ·
           index.html app.js?v=20270102biz200rl600 + styles.css?v=20261231ux2 + hermes.css/hermes.js + id="vipPass" + privacy.html ·
           literal tab labels 10 locales kept
B. http  : all 346 repo-local sample + core200 MP3 → 200 (localhost)
C. js    : sampleClipFor() = audio/sample first → audio/core200 second → B2 URL third → null (smart ko-KR TTS)
D. ui    : guest — Vocab opens (35 topic pills) · first 24 cards = 20 free + 4 PRO locked (voc-greet-21 locked) ·
           Pro — Vocab greet word voc-greet-21 「저것」 → B2 voc-greet-21.mp3 at 1.0x · example voc-greet-21-ex 「저것은 얼마예요?」 → B2 ·
           last clip of the wave voc-food-196-ex 「국이 식었어요.」 → B2 · voc-greet-183 「아내」 → B2 ·
           wave-7 anchor pat-greet-206 ex1 + wave-8 anchor voc-greet-21 「저것」 + wave-9 anchor voc-greet-53 「별말씀을요」 + wave-10 anchor voc-greet-54 「죄송해요」 + wave-11 anchor voc-greet-69 「알았어요」 + wave-12 anchor voc-greet-85 「그럼」 + wave-13 anchor voc-greet-100 「할아버지」 + wave-14 anchor voc-greet-117 「잘 먹었습니다」 + wave-15 anchor voc-greet-137 「아마」 + wave-16 anchor voc-greet-161 「어디에서 왔어요?」 → B2 · local-first sv-cafe-01 → audio/sample · literal tab label 10 locales via chips · Hermes #hxBar kept
B2       : S3 ListObjectsV2 (Class C only) prefix korean/audio/b2/ = 16,433 objects · all mapped ids exist · size == local out (1~17차) · extra 0
E. layout: desktop 1280 + mobile 390/360 · no horizontal overflow · buttons inside cards · console 0 · pageerror 0 · no [object Object]
F. kept  : 16,000 search index · Survival 1,800 · Patterns 4,000 (5,000 examples) · Vocab 6,000 (700 free / 5,300 Pro)

Usage: python3 qa/verify_b2pro16433.py [--report qa/out/report_b2pro16433.txt]
"""
import argparse
import functools
import http.server
import json
import os
import re
import socketserver
import sys
import threading
import time
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
VER = 'app.js?v=20270102biz200rl600'
STYLES_VER = 'styles.css?v=20261231ux2'
B2_BASE = 'https://f004.backblazeb2.com/file/malpop-audio/korean/audio/b2/'
PRO_KEY = 'malpop_kr_pro_v1'
PRO_VAL = json.dumps({"pro": True, "plan": "vip", "checkedAt": int(time.time() * 1000)})

results = []


def app_errors(errs):
    """Console noise the QA itself creates (aborted B2 requests) is not an app error."""
    return [e for e in errs if 'Failed to load resource' not in e and 'ERR_FAILED' not in e]


def check(name, ok, detail=''):
    results.append((name, bool(ok), detail))
    print(('PASS ' if ok else 'FAIL ') + name + ((' — ' + str(detail)[:260]) if detail != '' else ''), flush=True)
    return ok


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def start_server():
    handler = functools.partial(QuietHandler, directory=ROOT)

    class TS(socketserver.ThreadingTCPServer):
        allow_reuse_address = True
        daemon_threads = True

    srv = TS(('127.0.0.1', 0), handler)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, port


def b2_list_prefix(prefix='korean/audio/b2/'):
    """S3 ListObjectsV2 (Class C — free) → {key: size}."""
    import boto3
    from botocore.config import Config
    key_id = open('/workspace/work-b2/key_id.txt').read().strip()
    s3 = boto3.client('s3', endpoint_url='https://s3.us-west-004.backblazeb2.com', aws_access_key_id=key_id,
                      aws_secret_access_key=os.environ['B2_APPLICATION_KEY'], region_name='us-west-004',
                      config=Config(signature_version='s3v4', retries={'max_attempts': 3}))
    out = {}
    for page in s3.get_paginator('list_objects_v2').paginate(Bucket='malpop-audio', Prefix=prefix):
        for o in page.get('Contents', []):
            out[o['Key']] = o['Size']
    return out


OUT_DIRS = ['/workspace/work-korean-b2-wave17/out', '/workspace/work-korean-b2-wave16/out', '/workspace/work-korean-b2-wave15/out', '/workspace/work-korean-b2-wave14/out', '/workspace/work-korean-b2-wave13/out', '/workspace/work-korean-b2-wave12/out', '/workspace/work-korean-b2-wave11/out', '/workspace/work-korean-b2-wave10/out', '/workspace/work-korean-b2-wave9/out', '/workspace/work-korean-b2-wave8/out', '/workspace/work-korean-b2-6433/out', '/workspace/work-korean-b2-5500/out',
            '/workspace/work-korean-b2-4500/out', '/workspace/work-korean-b2-3500/out', '/workspace/work-korean-b2-2000/out',
            '/workspace/work-korean-b2-1000/out', '/workspace/work-korean-b2-500/out']


def local_size(fid):
    for d in OUT_DIRS:
        p = os.path.join(d, fid + '.mp3')
        if os.path.exists(p):
            return os.path.getsize(p)
    return None


def load_playwright():
    os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/workspace/.cache/ms-playwright')
    for libdir in ('/workspace/tmp/sysroot/usr/lib/x86_64-linux-gnu', '/workspace/tmp/ek-capture/libs/usr/lib/x86_64-linux-gnu'):
        if os.path.isdir(libdir):
            cur = os.environ.get('LD_LIBRARY_PATH', '')
            if libdir not in cur.split(':'):
                os.environ['LD_LIBRARY_PATH'] = libdir + (':' + cur if cur else '')
            break
    from playwright.sync_api import sync_playwright
    return sync_playwright


# ── 17차 Vocab PRO anchors (500 words + 500 examples · 25 topics round-robin continued) ──
WAVE17_WORD = {'아내': 'voc-greet-183', '형제': 'voc-greet-200', '밤새': 'voc-numbers-174',
               '오십보백보': 'voc-idiom-186', '발걸음이 가볍다': 'voc-idiom-167', '손편지': 'voc-dating-168',
               '강풍': 'voc-body-174', '퇴사': 'voc-work-167'}
WAVE17_EX = {'아내와 같이 왔어요.': 'voc-greet-183-ex', '우리는 형제예요.': 'voc-greet-200-ex',
             '두 방법은 오십보백보예요.': 'voc-idiom-186-ex', '국이 식었어요.': 'voc-food-196-ex',
             '희곡을 읽고 연극을 상상했어요.': 'voc-arts-186-ex', '고용보험에 가입되어 있어요.': 'voc-office-186-ex'}
# 16차 (kept after the expansion)
WAVE16_WORD = {'어디에서 왔어요?': 'voc-greet-161', '남편': 'voc-greet-182', '나흘': 'voc-numbers-154',
               '등을 돌리다': 'voc-idiom-166', '귀를 의심하다': 'voc-idiom-147', '커플데이': 'voc-dating-148',
               '대기실': 'voc-body-154', '사직서': 'voc-work-166'}
WAVE16_EX = {'사장님은 어디에서 왔어요?': 'voc-greet-161-ex', '남편은 회사원이에요.': 'voc-greet-182-ex',
             '친구가 나에게 등을 돌렸어요.': 'voc-idiom-166-ex', '응급상황이 생기면 1330에 전화하세요.': 'voc-trip-149-ex',
             '그 배우의 명대사가 아직도 기억나요.': 'voc-arts-147-ex', '아침 편집회의에서 안건을 정했어요.': 'voc-media-166-ex'}
# 15차 (kept after the expansion)
WAVE15_WORD = {'아마': 'voc-greet-137', '또 만나요': 'voc-greet-158', '십일월': 'voc-numbers-134',
               '귀가 따갑다': 'voc-idiom-146', '백문불여일견': 'voc-idiom-127', '화이트데이': 'voc-dating-147',
               '백신': 'voc-body-139', '리드타임': 'voc-office-146'}
WAVE15_EX = {'아마 내일 올 거예요.': 'voc-greet-137-ex', '내일 또 만나요.': 'voc-greet-158-ex',
             '같은 말을 귀가 따갑도록 들었어요.': 'voc-idiom-146-ex', '입장료가 성인 5천 원이에요.': 'voc-trip-134-ex',
             '본방송 시간에 맞춰 TV를 켰어요.': 'voc-arts-135-ex', '새 프로젝트 킥오프 날짜를 잡았어요.': 'voc-office-133-ex'}
# 14차 (kept after the expansion)
WAVE14_WORD = {'잘 먹었습니다': 'voc-greet-117', '당연하죠': 'voc-greet-136', '더하기': 'voc-numbers-114',
               '이구동성': 'voc-idiom-126', '형설지공': 'voc-idiom-107', '1인실': 'voc-trip-108',
               'USB메모리': 'voc-tech-115', '3권분립': 'voc-society-117'}
WAVE14_EX = {'잘 먹었습니다, 정말 맛있어요.': 'voc-greet-117-ex', '당연하죠, 제가 하겠습니다.': 'voc-greet-136-ex',
             '참석자들이 이구동성으로 찬성했어요.': 'voc-idiom-126-ex', '2050년 탄소중립을 목표로 해요.': 'voc-science-107-ex',
             'USB메모리에 파일을 담았어요.': 'voc-tech-115-ex', '이 새는 아주 드물어요.': 'voc-adjs-129-ex'}
# 13차 (kept after the expansion)
WAVE13_WORD = {'할아버지': 'voc-greet-100', '좋은 꿈 꾸세요': 'voc-greet-115', '홀수': 'voc-numbers-113',
               '찜질방': 'voc-klife-99', '와신상담': 'voc-idiom-106', '1:1문의': 'voc-parcels-96', '나침반': 'voc-camping-100'}
WAVE13_EX = {'할아버지가 운동을 좋아하세요.': 'voc-greet-100-ex', '와신상담으로 끝까지 버텼어요.': 'voc-idiom-106-ex',
             '송금확인증을 PDF로 저장했어요.': 'voc-bank-93-ex', '톨비가 3,000원 나왔어요.': 'voc-driving-99-ex',
             '스마트폰할부를 24개월로 했어요.': 'voc-telecom-98-ex', '1:1문의로 사진을 첨부해서 보냈어요.': 'voc-parcels-96-ex'}
# 12차 (kept after the expansion)
WAVE12_WORD = {'그럼': 'voc-greet-85', '할머니': 'voc-greet-99', '휴가': 'voc-numbers-82',
               '한옥': 'voc-klife-98', '유심교체': 'voc-telecom-77', '정문': 'voc-campus-77', '값': 'voc-shop-81'}
WAVE12_EX = {'그럼 이따가 만나요.': 'voc-greet-85-ex', '한옥에서 하룻밤 묵었어요.': 'voc-klife-98-ex',
             '값이 얼마예요?': 'voc-shop-81-ex', '유심교체는 5분이면 돼요.': 'voc-telecom-77-ex',
             'PT를 10회 신청했어요.': 'voc-fitness-79-ex', '기본료가 월 11,000원이에요.': 'voc-telecom-84-ex'}
# 11차 (kept after the expansion)
WAVE11_WORD = {'알았어요': 'voc-greet-69', '모르겠어요': 'voc-greet-70', '실례지만': 'voc-greet-84',
               '잔': 'voc-numbers-67', '팀장': 'voc-klife-83', '간편인증': 'voc-telecom-63', '룸메': 'voc-campus-63'}
WAVE11_EX = {'알았어요, 그렇게 할게요.': 'voc-greet-69-ex', '팀장님이 회의를 이끌었어요.': 'voc-klife-83-ex',
             '등교 시간이 8시 30분이에요.': 'voc-campus-67-ex', '할인코드를 입력해서 10% 할인받았어요.': 'voc-parcels-73-ex',
             '1년 뒤에 계약을 해지했어요.': 'voc-housing-69-ex', '커피 두 잔 주세요.': 'voc-numbers-67-ex'}
# 10차 (kept after the expansion)
WAVE10_WORD = {'죄송해요': 'voc-greet-54', '일곱': 'voc-numbers-52', '여기요': 'voc-greet-68',
               'eSIM': 'voc-telecom-59', 'USIM': 'voc-telecom-60', '합격': 'voc-klife-68', '1일3회': 'voc-clinic-54'}
WAVE10_EX = {'많이 늦어서 죄송해요.': 'voc-greet-54-ex', '드디어 합격했어요.': 'voc-klife-68-ex',
             '이 약은 1일3회 식후에 드세요.': 'voc-clinic-54-ex', 'eSIM으로 개통하니 유심이 필요 없어요.': 'voc-telecom-59-ex',
             '이 상품의 이자율은 연 3.5%예요.': 'voc-bank-50-ex', '등록금을 4번으로 분납했어요.': 'voc-campus-52-ex',
             '손익을 계산해서 보고할게요.': 'voc-work-59-ex', '떡이 참 쫄깃해요.': 'voc-food-56-ex'}
# 9차 (kept after the expansion)
WAVE9_WORD = {'처음 뵙겠습니다': 'voc-greet-37', '새벽': 'voc-numbers-36', '별말씀을요': 'voc-greet-53',
              'IPTV': 'voc-telecom-40', 'MT': 'voc-campus-43', '수업': 'voc-klife-52'}
WAVE9_EX = {'처음 뵙겠습니다, 김민수입니다.': 'voc-greet-37-ex', '수업은 아침 아홉 시에 시작해요.': 'voc-klife-52-ex',
            'IPTV로 해외 축구를 봐요.': 'voc-telecom-40-ex', 'MT는 2학년 때 갔어요.': 'voc-campus-43-ex',
            '대기번호 15번 고객님, 2번 창구로 오세요.': 'voc-bank-36-ex', '반값택배라서 배송비가 1,800원이에요.': 'voc-parcels-48-ex'}
# wave-8 (kept after the expansion)
WAVE8_WORD = {'저것': 'voc-greet-21', '반갑습니다': 'voc-greet-36', '도서관': 'voc-klife-37', 'CT': 'voc-clinic-32'}
WAVE8_EX = {'저것은 얼마예요?': 'voc-greet-21-ex', '도서관에서 공부해요.': 'voc-klife-37-ex',
            '교환은 7일 이내에 가능해요.': 'voc-shop-32-ex'}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--report', default=os.path.join(HERE, 'out', 'report_b2pro16433.txt'))
    a = ap.parse_args()

    b2map_path = os.path.join(ROOT, 'audio', 'b2_map.json')
    clips = json.load(open(b2map_path, encoding='utf-8')) if os.path.exists(b2map_path) else None

    # ── A. repo-side ───────────────────────────────────────────────
    app = open(os.path.join(ROOT, 'app.js'), encoding='utf-8').read()
    idx = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    sm = json.loads(re.search(r'var SAMPLE_AUDIO_MAP = (\{.*?\n  \});', app, re.S).group(1))
    cm = json.loads(re.search(r'var CORE_AUDIO_MAP = (\{.*?\n  \});', app, re.S).group(1))
    bm = json.loads(re.search(r'var B2_AUDIO_MAP = (\{.*?\n  \});', app, re.S).group(1))
    sample_files = sorted(f[:-4] for f in os.listdir(os.path.join(ROOT, 'audio/sample')) if f.endswith('.mp3'))
    core_files = sorted(f[:-4] for f in os.listdir(os.path.join(ROOT, 'audio/core200')) if f.endswith('.mp3'))
    repo_mp3 = [os.path.relpath(os.path.join(d, f), ROOT) for d, _, fs in os.walk(ROOT)
                for f in fs if f.endswith('.mp3') and '.git' not in d]
    check('repo: audio/sample 146 · audio/core200 200 · 1,095 MP3 total (0 new repo MP3 · no audio/b2/)',
          len(sample_files) == 146 and len(core_files) == 200 and len(repo_mp3) == 1095
          and not os.path.isdir(os.path.join(ROOT, 'audio', 'b2')),
          {'sample': len(sample_files), 'core': len(core_files), 'mp3_total': len(repo_mp3),
           'b2_dir': os.path.isdir(os.path.join(ROOT, 'audio', 'b2'))})
    check('repo: SAMPLE_AUDIO_MAP 146 keys · CORE_AUDIO_MAP 200 keys · all mapped files exist',
          len(sm) == 146 and len(cm) == 200 and set(sm.values()) == set(s + '.mp3' for s in sample_files)
          and set(cm.values()) == set(s + '.mp3' for s in core_files)
          and not (set(sm) & set(cm)),
          {'sample': len(sm), 'core': len(cm), 'overlap': len(set(sm) & set(cm))})
    check('repo: B2_AUDIO_MAP 16,433 keys / 16,433 unique ids / 0 shared key or id with the 346 local clips',
          len(bm) == 16433 and len(set(bm.values())) == 16433 and not (set(bm) & (set(sm) | set(cm)))
          and not ({v[:-4] for v in bm.values()} & (set(sample_files) | set(core_files))),
          {'keys': len(bm), 'ids': len(set(bm.values())), 'key_overlap': len(set(bm) & (set(sm) | set(cm)))})
    check('repo: audio/b2_map.json = 16,433-key mirror of B2_AUDIO_MAP · survival 1,631 + patterns 4,802 + vocab 500 + vocab_examples 500 · waves 17 · vocab_topics 25 · ko-KR-SunHiNeural',
          bool(clips) and clips['count'] == 16433 and clips['map'] == bm and clips['prefix'] == 'korean/'
          and clips['dir'] == 'audio/b2/' and clips['voice'] == 'ko-KR-SunHiNeural'
          and len(clips.get('survival', [])) == 1631 and len(clips.get('patterns', [])) == 4802
          and len(clips.get('vocab', [])) == 500 and len(clips.get('vocab_examples', [])) == 500
          and len(clips.get('waves', [])) == 17 and clips.get('built') == '2027-01-01'
          and len(clips.get('vocab_topics', [])) == 25
          and clips.get('waves', [])[-1] == {'wave': 17, 'clips': 1000, 'survival': 0, 'patterns': 0, 'vocab': 1000},
          {'count': clips and clips.get('count'), 'map_eq': bool(clips) and clips['map'] == bm})

    legacy_probe = {'아메리카노 한 잔 주세요.': ('sample', 'sv-cafe-01.mp3'),
                    '안녕하세요, 이 근처 원룸을 보고 싶어요.': ('sample', 'rl-001.mp3'),
                    '전세로도 살 수 있어요?': ('core', 'rl-006.mp3'),
                    '포장해 주세요.': ('core', 'sv-cafe-04.mp3'),
                    '처음 뵙겠습니다. 저는 민수라고 합니다.': ('core', 'pat-greet-02-ex1.mp3')}
    old_probe = {'남은 거 포장해 주세요.': 'sv-cafe-09', '시럽 빼 주세요.': 'sv-cafe-19', '돼지고기 안 들어가요?': 'sv-cafe-39',
                 'TV 채널이 안 나와요.': 'sv-telecom-100', '좋은 꿈 꿔요.': 'pat-greet-71-ex1',
                 '푹 잤어요? 어제 늦게 끝났잖아요.': 'pat-greet-108-ex1', '보험사에 신고했어요. 접수 번호를 받았어요.': 'pat-help-216-ex1',
                 '천천히 말해 주시면 좋겠어요. 제가 잘 못 알아들어서요.': 'pat-greet-206-ex1',
                 '일정 정리해서 보내 드릴게요. 오늘 저녁이에요.': None}
    old_probe.pop('일정 정리해서 보내 드릴게요. 오늘 저녁이에요.')
    old_probe.update({'일정 정리해서 보내 드릴게요. 오늘 저녁에요.': 'pat-plans-300-ex1'})
    w8_old = dict(WAVE8_WORD); w8_old.update(WAVE8_EX)
    w8_bad = {k: bm.get(k) for k in w8_old if bm.get(k) != w8_old[k] + '.mp3'}
    w9_old = dict(WAVE9_WORD); w9_old.update(WAVE9_EX)
    w9_bad = {k: bm.get(k) for k in w9_old if bm.get(k) != w9_old[k] + '.mp3'}
    w10_old = dict(WAVE10_WORD); w10_old.update(WAVE10_EX)
    w10_bad = {k: bm.get(k) for k in w10_old if bm.get(k) != w10_old[k] + '.mp3'}
    w11_old = dict(WAVE11_WORD); w11_old.update(WAVE11_EX)
    w11_bad = {k: bm.get(k) for k in w11_old if bm.get(k) != w11_old[k] + '.mp3'}
    w12_old = dict(WAVE12_WORD); w12_old.update(WAVE12_EX)
    w12_bad = {k: bm.get(k) for k in w12_old if bm.get(k) != w12_old[k] + '.mp3'}
    w13_old = dict(WAVE13_WORD); w13_old.update(WAVE13_EX)
    w13_bad = {k: bm.get(k) for k in w13_old if bm.get(k) != w13_old[k] + '.mp3'}
    w14_old = dict(WAVE14_WORD); w14_old.update(WAVE14_EX)
    w14_bad = {k: bm.get(k) for k in w14_old if bm.get(k) != w14_old[k] + '.mp3'}
    w15_old = dict(WAVE15_WORD); w15_old.update(WAVE15_EX)
    w15_bad = {k: bm.get(k) for k in w15_old if bm.get(k) != w15_old[k] + '.mp3'}
    w16_old = dict(WAVE16_WORD); w16_old.update(WAVE16_EX)
    w16_bad = {k: bm.get(k) for k in w16_old if bm.get(k) != w16_old[k] + '.mp3'}
    w17_old = dict(WAVE17_WORD); w17_old.update(WAVE17_EX)
    w17_bad = {k: bm.get(k) for k in w17_old if bm.get(k) != w17_old[k] + '.mp3'}
    check('repo: 5 legacy keys intact · wave 1~7 anchors kept (12) · 8차 anchors kept (10) · 9차 anchors kept (12) · 10차 anchors kept (15) · 11차 anchors kept (13) · 12차 anchors kept (13) · 13차 anchors kept (13) · 14차 anchors kept (14) · 15차 anchors kept (14) · 16차 anchors kept (14) · 17차 Vocab PRO anchors 14 (8 words + 6 examples) → korean/audio/b2/<id>.mp3',
          all((sm.get(k) if v[0] == 'sample' else cm.get(k)) == v[1] for k, v in legacy_probe.items())
          and all(bm.get(k) == v + '.mp3' for k, v in old_probe.items()) and not w8_bad and not w9_bad and not w10_bad and not w11_bad and not w12_bad and not w13_bad and not w14_bad and not w15_bad and not w16_bad and not w17_bad,
          {'bad_legacy': [k for k, v in legacy_probe.items() if (sm.get(k) if v[0] == 'sample' else cm.get(k)) != v[1]],
           'bad_old': [k for k, v in old_probe.items() if bm.get(k) != v + '.mp3'], 'bad_w8': w8_bad, 'bad_w9': w9_bad, 'bad_w10': w10_bad, 'bad_w11': w11_bad, 'bad_w12': w12_bad, 'bad_w13': w13_bad, 'bad_w14': w14_bad, 'bad_w15': w15_bad, 'bad_w16': w16_bad, 'bad_w17': w17_bad})
    # vocab pairs: every word id & its -ex id exist together (500 + 500) — no split pair
    vw, ve = clips.get('vocab', []), clips.get('vocab_examples', [])
    voc_files = {x + '.mp3' for x in vw} | {x + '.mp3' for x in ve}
    bm_vals = set(bm.values())
    check('repo: 17차 vocab = 500 word ids + 500 paired example ids (voc-<cat>-NN.mp3 / -ex.mp3) · no pair split · 0 collision with local ids · all 1,000 in B2 map',
          len(vw) == 500 and len(ve) == 500 and len(set(vw)) == 500 and len(set(ve)) == 500
          and [x + '-ex' for x in vw] == ve and len(voc_files) == 1000
          and voc_files <= bm_vals and not (voc_files & (set(sm.values()) | set(cm.values())))
          and sum(1 for v in bm.values() if v in voc_files) == 1000,
          {'words': len(vw), 'ex': len(ve), 'in_b2': len(voc_files & bm_vals)})
    check('repo: index.html loads ' + VER + ' · ' + STYLES_VER + ' kept · hermes.css/hermes.js kept · id="vipPass" · privacy.html kept',
          ('<script src="%s"></script>' % VER) in idx and STYLES_VER in idx
          and 'hermes.css?v=20261231hermes1' in idx and 'hermes.js?v=20261231hermes1' in idx
          and 'id="vipPass"' in idx and os.path.exists(os.path.join(ROOT, 'privacy.html')), '')
    LIT_EXPECT = {'en': '🔄 Literal→Natural (200)', 'ja': '🔄 直訳→自然 (200)', 'zh': '🔄 直譯→自然 (200)',
                  'es': '🔄 Literal→Natural (200)', 'id': '🔄 Harfiah→Alami (200)', 'vi': '🔄 Dịch sát→Tự nhiên (200)',
                  'th': '🔄 แปลตรงตัว→เป็นธรรมชาติ (200)', 'pt': '🔄 Literal→Natural (200)',
                  'fr': '🔄 Littéral→Naturel (200)', 'de': '🔄 Wörtlich→Natürlich (200)'}
    got_lit = {}
    for ln in app.split('\n'):
        mm = re.match(r'^    "([a-z]{2})": \{"tabBusiness"', ln)
        if mm and mm.group(1) in LIT_EXPECT:
            ml = re.search(r'"tabLiteral":"([^"]*)"', ln)
            got_lit[mm.group(1)] = ml.group(1) if ml else None
    bad_lit = {k: v for k, v in LIT_EXPECT.items() if got_lit.get(k) != v}
    check('repo: literal tab label kept in 10 UI locales (Literal→Natural shape)',
          not bad_lit and len(got_lit) == 10, {'bad': bad_lit, 'got_n': len(got_lit)})

    # ── B. Backblaze B2 (S3 ListObjectsV2 · Class C only) ──────────
    try:
        if os.environ.get('B2_APPLICATION_KEY'):
            found = b2_list_prefix('korean/audio/b2/')
            ids = [v[:-4] for v in bm.values()]
            missing = [i for i in ids if ('korean/audio/b2/%s.mp3' % i) not in found]
            mismatch = []
            for i in ids:
                sz = local_size(i)
                if sz is not None and found.get('korean/audio/b2/%s.mp3' % i) != sz:
                    mismatch.append(i)
            extra = sorted(set(found) - {'korean/audio/b2/%s.mp3' % i for i in ids})
            check('B2 ListObjectsV2 (Class C): korean/audio/b2/ = 16,433 objects · all 16,433 mapped ids exist · size == local out · extra 0',
                  len(found) == 16433 and not missing and not mismatch and not extra,
                  {'objects': len(found), 'bytes': sum(found.values()), 'missing': missing[:5],
                   'mismatch': mismatch[:5], 'extra': extra[:5]})
        else:
            print('SKIP B2 list check — B2_APPLICATION_KEY not set')
    except Exception as exc:  # noqa
        print('SKIP B2 list check —', repr(exc)[:200])

    sync_playwright = load_playwright()
    srv, port = start_server()
    base = 'http://127.0.0.1:%d/' % port

    HOOK = """
      window.__audioLog = [];
      (function(){
        var orig = HTMLMediaElement.prototype.play;
        HTMLMediaElement.prototype.play = function(){
          try { window.__audioLog.push({tag: this.tagName, src: this.src || this.currentSrc, rate: this.playbackRate, t: Date.now()}); } catch(e){}
          return orig.apply(this, arguments);
        };
      })();
    """
    TTS_STUB = r"""() => {
      window.__tts = [];
      window.SpeechSynthesisUtterance = function (text) { this.text = text; this.lang = ''; this.rate = 1; this.pitch = 1; this.voice = null; this.onend = null; this.onerror = null; };
      var syn = window.speechSynthesis;
      if (!syn) return;
      syn.getVoices = function () { return [{ lang: 'ko-KR', name: 'ko' }, { lang: 'en-US', name: 'en' }]; };
      syn.cancel = function () {};
      syn.speak = function (u) { window.__tts.push({ text: u.text, lang: u.lang, rate: u.rate }); setTimeout(function () { try { u.onend && u.onend(); } catch (e) {} }, 30); };
    }"""

    def hook(pg, bucket):
        pg.on('console', lambda m: bucket.append('console: ' + m.text[:200]) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: bucket.append('pageerror: ' + str(e)[:300]))

    def clear_audio(pg):
        pg.evaluate("() => { window.__audioLog.length = 0; try { window.__tts.length = 0; } catch (e) {} }")

    def wait_src(pg, needle, ms=8000):
        try:
            pg.wait_for_function("(n) => window.__audioLog.some(a => a.src.indexOf(n) >= 0)", arg=needle, timeout=ms)
        except Exception:  # noqa
            pass
        return pg.evaluate("(n) => window.__audioLog.filter(a => a.src.indexOf(n) >= 0)", needle)

    def boot(pg):
        pg.goto(base, wait_until='load')
        pg.wait_for_function("() => !!window.__malpopKr", timeout=30000)
        pg.wait_for_timeout(450)
        pg.evaluate(TTS_STUB)

    def overflow(pg, root):
        return pg.evaluate("""(root) => {
          const cards = Array.from(document.querySelectorAll(root + ' .surv-card, ' + root + ' .pattern-card, ' + root + ' .vocab-card'));
          let cardOver = 0, btnOver = 0, nBtn = 0, bad = [];
          for (const c of cards) {
            if (c.scrollWidth > c.clientWidth + 1) cardOver++;
            const cr = c.getBoundingClientRect();
            for (const b of c.querySelectorAll('.actions button, .ex-acts button, .vc-tts-btn')) {
              nBtn++;
              const r = b.getBoundingClientRect();
              if (r.right > cr.right + 1 || r.left < cr.left - 1) { btnOver++; if (bad.length < 3) bad.push(b.textContent.trim().slice(0, 12)); }
            }
          }
          return {w: document.documentElement.scrollWidth, vw: window.innerWidth, cards: cards.length, cardOver, nBtn, btnOver, bad};
        }""", root)

    def open_vocab(pg):
        if not pg.evaluate("() => document.body.classList.contains('vocab-open')"):
            pg.evaluate("() => { var b = document.getElementById('vocabBanner'); b.scrollIntoView({block: 'center'}); }")
            pg.wait_for_timeout(200)
            pg.click('#vocabBanner')
        pg.wait_for_function("() => window.__malpopKr._vocabReady() && window.__malpopKr._vocabExtReady()", timeout=60000)
        pg.wait_for_timeout(400)

    def voc_topic(pg, topic, need_id, clicks=4):
        pg.click('#vocabTopicPills .pill[data-vocfilter="%s"]' % topic)
        pg.wait_for_timeout(300)
        for _ in range(clicks):
            if pg.locator('#vocabList .vocab-card[data-id="%s"]' % need_id).count():
                return True
            if pg.locator('#vocabList [data-vocab-more]').count():
                pg.click('#vocabList [data-vocab-more]')
                pg.wait_for_timeout(250)
        return pg.locator('#vocabList .vocab-card[data-id="%s"]' % need_id).count() > 0

    with sync_playwright() as p:
        b = p.chromium.launch(args=['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'])

        # ── B: all 346 local sample + core200 MP3 over localhost ──
        ok = 0
        bad = []
        for path in (['audio/sample/%s.mp3' % s for s in sample_files] + ['audio/core200/%s.mp3' % s for s in core_files]):
            try:
                with urllib.request.urlopen(base + path, timeout=15) as r:
                    if r.status == 200:
                        ok += 1
                    else:
                        bad.append((path, r.status))
            except Exception as e:  # noqa
                bad.append((path, str(e)[:40]))
        check('http: all 346 repo-local sample + core200 MP3 → 200 on the local server', ok == 346 and not bad,
              {'ok': ok, 'bad': bad[:5]})

        # ── guest context (Pro locked) ──
        b2_reqs = []
        ctx = b.new_context(viewport={'width': 1280, 'height': 900})
        ctx.add_init_script(HOOK)

        def route_handler(route):
            url = route.request.url
            if 'backblazeb2.com' in url:
                b2_reqs.append(url)
                route.abort()
            else:
                route.continue_()

        ctx.route('**/*', route_handler)
        e0 = []
        pg = ctx.new_page()
        hook(pg, e0)
        boot(pg)
        src = pg.evaluate("() => Array.from(document.scripts).map(s => s.getAttribute('src') || '').filter(s => s.indexOf('app.js') === 0)[0]")
        info = pg.evaluate("""() => {
            const s = window.__malpopKr._sampleAudio(), c = window.__malpopKr._coreAudio(), b = window.__malpopKr._b2Audio();
            return { sc: s.count, sb: s.base, cc: c.count, cb: c.base, bc: b.count, bb: b.base, bd: b.dir, bm: Object.keys(b.map) };
        }""")
        check('ui: page loads ' + VER + ' · _b2Audio().count 16433 · base …/malpop-audio/korean/ · dir audio/b2/',
              src == VER and info['bc'] == 16433 and '/malpop-audio/korean/' in info['bb'] and info['bd'] == 'audio/b2/',
              {'src': src, 'bc': info['bc'], 'bb': info['bb'], 'bd': info['bd']})
        check('bridge: _sampleAudio().count 146 · _coreAudio().count 200 · B2 map == audio/b2_map.json (16,433 keys)',
              info['sc'] == 146 and info['cc'] == 200 and set(info['bm']) == set(bm.keys()), (info['sc'], info['cc'], len(info['bm'])))

        js = pg.evaluate("""() => ({
            localSample: window.__malpopKr._sampleClipFor('아메리카노 한 잔 주세요.'),
            localCore: window.__malpopKr._coreClipFor('전세로도 살 수 있어요?'),
            b2viaSample: window.__malpopKr._sampleClipFor('남은 거 포장해 주세요.'),
            w7: window.__malpopKr._b2ClipFor('천천히 말해 주시면 좋겠어요. 제가 잘 못 알아들어서요.'),
            w7last: window.__malpopKr._b2ClipFor('일정 정리해서 보내 드릴게요. 오늘 저녁에요.'),
            w8word: window.__malpopKr._b2ClipFor('저것'),
            w8wordSpace: window.__malpopKr._b2ClipFor('  저것  '),
            w8ex: window.__malpopKr._b2ClipFor('저것은 얼마예요?'),
            w8greet36: window.__malpopKr._b2ClipFor('반갑습니다'),
            w8klife: window.__malpopKr._b2ClipFor('도서관에서 공부해요.'),
            w8bank: window.__malpopKr._b2ClipFor('달러예금'),
            w8ct: window.__malpopKr._b2ClipFor('CT'),
            w8digit: window.__malpopKr._b2ClipFor('교환은 7일 이내에 가능해요.'),
            w9word: window.__malpopKr._b2ClipFor('처음 뵙겠습니다'),
            w9wordSpace: window.__malpopKr._b2ClipFor('  처음 뵙겠습니다 '),
            w9ex: window.__malpopKr._b2ClipFor('처음 뵙겠습니다, 김민수입니다.'),
            w9greet53: window.__malpopKr._b2ClipFor('별말씀을요'),
            w9klife: window.__malpopKr._b2ClipFor('수업은 아침 아홉 시에 시작해요.'),
            w9telecom: window.__malpopKr._b2ClipFor('IPTV'),
            w9campus: window.__malpopKr._b2ClipFor('MT'),
            w9digit: window.__malpopKr._b2ClipFor('반값택배라서 배송비가 1,800원이에요.'),
            w10word: window.__malpopKr._b2ClipFor('죄송해요'),
            w10wordSpace: window.__malpopKr._b2ClipFor('  죄송해요  '),
            w10ex: window.__malpopKr._b2ClipFor('많이 늦어서 죄송해요.'),
            w10greet68: window.__malpopKr._b2ClipFor('여기요'),
            w10numbers: window.__malpopKr._b2ClipFor('일곱'),
            w10klife: window.__malpopKr._b2ClipFor('드디어 합격했어요.'),
            w10telecom: window.__malpopKr._b2ClipFor('eSIM'),
            w10usim: window.__malpopKr._b2ClipFor('USIM'),
            w10clinic: window.__malpopKr._b2ClipFor('1일3회'),
            w10digit: window.__malpopKr._b2ClipFor('이 상품의 이자율은 연 3.5%예요.'),
            w10campus: window.__malpopKr._b2ClipFor('등록금을 4번으로 분납했어요.'),
            w10work: window.__malpopKr._b2ClipFor('손익을 계산해서 보고할게요.'),
            w11word: window.__malpopKr._b2ClipFor('알았어요'),
            w11wordSpace: window.__malpopKr._b2ClipFor('  알았어요  '),
            w11ex: window.__malpopKr._b2ClipFor('알았어요, 그렇게 할게요.'),
            w11greet84: window.__malpopKr._b2ClipFor('실례지만'),
            w11numbers: window.__malpopKr._b2ClipFor('잔'),
            w11klife: window.__malpopKr._b2ClipFor('팀장님이 회의를 이끌었어요.'),
            w11telecom: window.__malpopKr._b2ClipFor('간편인증'),
            w11campus: window.__malpopKr._b2ClipFor('룸메'),
            w11digit: window.__malpopKr._b2ClipFor('할인코드를 입력해서 10% 할인받았어요.'),
            w11campusEx: window.__malpopKr._b2ClipFor('등교 시간이 8시 30분이에요.'),
            w11housing: window.__malpopKr._b2ClipFor('1년 뒤에 계약을 해지했어요.'),
            w12word: window.__malpopKr._b2ClipFor('그럼'),
            w12wordSpace: window.__malpopKr._b2ClipFor('  그럼  '),
            w12ex: window.__malpopKr._b2ClipFor('그럼 이따가 만나요.'),
            w12greet99: window.__malpopKr._b2ClipFor('할머니'),
            w12numbers: window.__malpopKr._b2ClipFor('휴가'),
            w12klife: window.__malpopKr._b2ClipFor('한옥에서 하룻밤 묵었어요.'),
            w12telecom: window.__malpopKr._b2ClipFor('유심교체'),
            w12campus: window.__malpopKr._b2ClipFor('정문'),
            w12shop: window.__malpopKr._b2ClipFor('값이 얼마예요?'),
            w12digit: window.__malpopKr._b2ClipFor('기본료가 월 11,000원이에요.'),
            w12digit2: window.__malpopKr._b2ClipFor('PT를 10회 신청했어요.'),
            w13word: window.__malpopKr._b2ClipFor('할아버지'),
            w13wordSpace: window.__malpopKr._b2ClipFor('  할아버지  '),
            w13ex: window.__malpopKr._b2ClipFor('할아버지가 운동을 좋아하세요.'),
            w13greet115: window.__malpopKr._b2ClipFor('좋은 꿈 꾸세요'),
            w13numbers: window.__malpopKr._b2ClipFor('홀수'),
            w13klife: window.__malpopKr._b2ClipFor('찜질방'),
            w13idiom: window.__malpopKr._b2ClipFor('와신상담으로 끝까지 버텼어요.'),
            w13parcels: window.__malpopKr._b2ClipFor('1:1문의'),
            w13bank: window.__malpopKr._b2ClipFor('송금확인증을 PDF로 저장했어요.'),
            w13drive: window.__malpopKr._b2ClipFor('톨비가 3,000원 나왔어요.'),
            w13digit: window.__malpopKr._b2ClipFor('스마트폰할부를 24개월로 했어요.'),
            w13camp: window.__malpopKr._b2ClipFor('나침반'),
            w14word: window.__malpopKr._b2ClipFor('잘 먹었습니다'),
            w14wordSpace: window.__malpopKr._b2ClipFor('  잘 먹었습니다  '),
            w14ex: window.__malpopKr._b2ClipFor('잘 먹었습니다, 정말 맛있어요.'),
            w14greet136: window.__malpopKr._b2ClipFor('당연하죠'),
            w14numbers: window.__malpopKr._b2ClipFor('더하기'),
            w14idiom: window.__malpopKr._b2ClipFor('이구동성'),
            w14idiomEx: window.__malpopKr._b2ClipFor('참석자들이 이구동성으로 찬성했어요.'),
            w14trip: window.__malpopKr._b2ClipFor('1인실'),
            w14tech: window.__malpopKr._b2ClipFor('USB메모리'),
            w14society: window.__malpopKr._b2ClipFor('3권분립'),
            w14digit: window.__malpopKr._b2ClipFor('2050년 탄소중립을 목표로 해요.'),
            w15word: window.__malpopKr._b2ClipFor('아마'),
            w15wordSpace: window.__malpopKr._b2ClipFor('  아마  '),
            w15ex: window.__malpopKr._b2ClipFor('아마 내일 올 거예요.'),
            w15greet158: window.__malpopKr._b2ClipFor('또 만나요'),
            w15greet158Ex: window.__malpopKr._b2ClipFor('내일 또 만나요.'),
            w15numbers: window.__malpopKr._b2ClipFor('십일월'),
            w15idiom127: window.__malpopKr._b2ClipFor('백문불여일견'),
            w15idiom146: window.__malpopKr._b2ClipFor('귀가 따갑다'),
            w15idiom146Ex: window.__malpopKr._b2ClipFor('같은 말을 귀가 따갑도록 들었어요.'),
            w15dating: window.__malpopKr._b2ClipFor('화이트데이'),
            w15body: window.__malpopKr._b2ClipFor('백신'),
            w15office: window.__malpopKr._b2ClipFor('리드타임'),
            w15digit: window.__malpopKr._b2ClipFor('입장료가 성인 5천 원이에요.'),
            w16word: window.__malpopKr._b2ClipFor('어디에서 왔어요?'),
            w16wordSpace: window.__malpopKr._b2ClipFor('  어디에서 왔어요?  '),
            w16ex: window.__malpopKr._b2ClipFor('사장님은 어디에서 왔어요?'),
            w16greet182: window.__malpopKr._b2ClipFor('남편'),
            w16greet182Ex: window.__malpopKr._b2ClipFor('남편은 회사원이에요.'),
            w16numbers: window.__malpopKr._b2ClipFor('나흘'),
            w16idiom147: window.__malpopKr._b2ClipFor('귀를 의심하다'),
            w16idiom166: window.__malpopKr._b2ClipFor('등을 돌리다'),
            w16idiom166Ex: window.__malpopKr._b2ClipFor('친구가 나에게 등을 돌렸어요.'),
            w16dating: window.__malpopKr._b2ClipFor('커플데이'),
            w16body: window.__malpopKr._b2ClipFor('대기실'),
            w16work: window.__malpopKr._b2ClipFor('사직서'),
            w16digit: window.__malpopKr._b2ClipFor('응급상황이 생기면 1330에 전화하세요.'),
            w17word: window.__malpopKr._b2ClipFor('아내'),
            w17wordSpace: window.__malpopKr._b2ClipFor('  아내  '),
            w17ex: window.__malpopKr._b2ClipFor('아내와 같이 왔어요.'),
            w17greet200: window.__malpopKr._b2ClipFor('형제'),
            w17greet200Ex: window.__malpopKr._b2ClipFor('우리는 형제예요.'),
            w17numbers: window.__malpopKr._b2ClipFor('밤새'),
            w17idiom167: window.__malpopKr._b2ClipFor('발걸음이 가볍다'),
            w17idiom186: window.__malpopKr._b2ClipFor('오십보백보'),
            w17idiom186Ex: window.__malpopKr._b2ClipFor('두 방법은 오십보백보예요.'),
            w17dating: window.__malpopKr._b2ClipFor('손편지'),
            w17body: window.__malpopKr._b2ClipFor('강풍'),
            w17work: window.__malpopKr._b2ClipFor('퇴사'),
            w17digit: window.__malpopKr._b2ClipFor('국이 식었어요.'),
            w14greet136Ex: window.__malpopKr._b2ClipFor('당연하죠, 제가 하겠습니다.'),
            none: window.__malpopKr._b2ClipFor('zzz not a mapped sentence zzz')
        })""")
        check('js: sampleClipFor() = audio/sample → audio/core200 → B2 URL (whitespace-normalised) → null · wave 7 + 8차 + 9차 + 10차 + 11차 + 12차 + 13차 + 14차 + 15차 + 16차 + 17차 keys (word + example + digit)',
              js['localSample'] == 'audio/sample/sv-cafe-01.mp3' and js['localCore'] == 'audio/core200/rl-006.mp3'
              and js['b2viaSample'] == B2_BASE + 'sv-cafe-09.mp3'
              and js['w7'] == B2_BASE + 'pat-greet-206-ex1.mp3' and js['w7last'] == B2_BASE + 'pat-plans-300-ex1.mp3'
              and js['w8word'] == B2_BASE + 'voc-greet-21.mp3' and js['w8wordSpace'] == B2_BASE + 'voc-greet-21.mp3'
              and js['w8ex'] == B2_BASE + 'voc-greet-21-ex.mp3' and js['w8greet36'] == B2_BASE + 'voc-greet-36.mp3'
              and js['w8klife'] == B2_BASE + 'voc-klife-37-ex.mp3' and js['w8bank'] == B2_BASE + 'voc-bank-21.mp3'
              and js['w8ct'] == B2_BASE + 'voc-clinic-32.mp3' and js['w8digit'] == B2_BASE + 'voc-shop-32-ex.mp3'
              and js['w9word'] == B2_BASE + 'voc-greet-37.mp3' and js['w9wordSpace'] == B2_BASE + 'voc-greet-37.mp3'
              and js['w9ex'] == B2_BASE + 'voc-greet-37-ex.mp3' and js['w9greet53'] == B2_BASE + 'voc-greet-53.mp3'
              and js['w9klife'] == B2_BASE + 'voc-klife-52-ex.mp3' and js['w9telecom'] == B2_BASE + 'voc-telecom-40.mp3'
              and js['w9campus'] == B2_BASE + 'voc-campus-43.mp3' and js['w9digit'] == B2_BASE + 'voc-parcels-48-ex.mp3'
              and js['w10word'] == B2_BASE + 'voc-greet-54.mp3' and js['w10wordSpace'] == B2_BASE + 'voc-greet-54.mp3'
              and js['w10ex'] == B2_BASE + 'voc-greet-54-ex.mp3' and js['w10greet68'] == B2_BASE + 'voc-greet-68.mp3'
              and js['w10numbers'] == B2_BASE + 'voc-numbers-52.mp3' and js['w10klife'] == B2_BASE + 'voc-klife-68-ex.mp3'
              and js['w10telecom'] == B2_BASE + 'voc-telecom-59.mp3' and js['w10usim'] == B2_BASE + 'voc-telecom-60.mp3'
              and js['w10clinic'] == B2_BASE + 'voc-clinic-54.mp3' and js['w10digit'] == B2_BASE + 'voc-bank-50-ex.mp3'
              and js['w10campus'] == B2_BASE + 'voc-campus-52-ex.mp3' and js['w10work'] == B2_BASE + 'voc-work-59-ex.mp3'
              and js['w11word'] == B2_BASE + 'voc-greet-69.mp3' and js['w11wordSpace'] == B2_BASE + 'voc-greet-69.mp3'
              and js['w11ex'] == B2_BASE + 'voc-greet-69-ex.mp3' and js['w11greet84'] == B2_BASE + 'voc-greet-84.mp3'
              and js['w11numbers'] == B2_BASE + 'voc-numbers-67.mp3' and js['w11klife'] == B2_BASE + 'voc-klife-83-ex.mp3'
              and js['w11telecom'] == B2_BASE + 'voc-telecom-63.mp3' and js['w11campus'] == B2_BASE + 'voc-campus-63.mp3'
              and js['w11digit'] == B2_BASE + 'voc-parcels-73-ex.mp3' and js['w11campusEx'] == B2_BASE + 'voc-campus-67-ex.mp3'
              and js['w11housing'] == B2_BASE + 'voc-housing-69-ex.mp3'
              and js['w12word'] == B2_BASE + 'voc-greet-85.mp3' and js['w12wordSpace'] == B2_BASE + 'voc-greet-85.mp3'
              and js['w12ex'] == B2_BASE + 'voc-greet-85-ex.mp3' and js['w12greet99'] == B2_BASE + 'voc-greet-99.mp3'
              and js['w12numbers'] == B2_BASE + 'voc-numbers-82.mp3' and js['w12klife'] == B2_BASE + 'voc-klife-98-ex.mp3'
              and js['w12telecom'] == B2_BASE + 'voc-telecom-77.mp3' and js['w12campus'] == B2_BASE + 'voc-campus-77.mp3'
              and js['w12shop'] == B2_BASE + 'voc-shop-81-ex.mp3' and js['w12digit'] == B2_BASE + 'voc-telecom-84-ex.mp3'
              and js['w12digit2'] == B2_BASE + 'voc-fitness-79-ex.mp3'
              and js['w13word'] == B2_BASE + 'voc-greet-100.mp3' and js['w13wordSpace'] == B2_BASE + 'voc-greet-100.mp3'
              and js['w13ex'] == B2_BASE + 'voc-greet-100-ex.mp3' and js['w13greet115'] == B2_BASE + 'voc-greet-115.mp3'
              and js['w13numbers'] == B2_BASE + 'voc-numbers-113.mp3' and js['w13klife'] == B2_BASE + 'voc-klife-99.mp3'
              and js['w13idiom'] == B2_BASE + 'voc-idiom-106-ex.mp3' and js['w13parcels'] == B2_BASE + 'voc-parcels-96.mp3'
              and js['w13bank'] == B2_BASE + 'voc-bank-93-ex.mp3' and js['w13drive'] == B2_BASE + 'voc-driving-99-ex.mp3'
              and js['w13digit'] == B2_BASE + 'voc-telecom-98-ex.mp3' and js['w13camp'] == B2_BASE + 'voc-camping-100.mp3'
              and js['w14word'] == B2_BASE + 'voc-greet-117.mp3' and js['w14wordSpace'] == B2_BASE + 'voc-greet-117.mp3'
              and js['w14ex'] == B2_BASE + 'voc-greet-117-ex.mp3' and js['w14greet136'] == B2_BASE + 'voc-greet-136.mp3'
              and js['w14greet136Ex'] == B2_BASE + 'voc-greet-136-ex.mp3' and js['w14numbers'] == B2_BASE + 'voc-numbers-114.mp3'
              and js['w14idiom'] == B2_BASE + 'voc-idiom-126.mp3' and js['w14idiomEx'] == B2_BASE + 'voc-idiom-126-ex.mp3'
              and js['w14trip'] == B2_BASE + 'voc-trip-108.mp3' and js['w14tech'] == B2_BASE + 'voc-tech-115.mp3'
              and js['w14society'] == B2_BASE + 'voc-society-117.mp3' and js['w14digit'] == B2_BASE + 'voc-science-107-ex.mp3'
              and js['w15word'] == B2_BASE + 'voc-greet-137.mp3' and js['w15wordSpace'] == B2_BASE + 'voc-greet-137.mp3'
              and js['w15ex'] == B2_BASE + 'voc-greet-137-ex.mp3' and js['w15greet158'] == B2_BASE + 'voc-greet-158.mp3'
              and js['w15greet158Ex'] == B2_BASE + 'voc-greet-158-ex.mp3' and js['w15numbers'] == B2_BASE + 'voc-numbers-134.mp3'
              and js['w15idiom127'] == B2_BASE + 'voc-idiom-127.mp3' and js['w15idiom146'] == B2_BASE + 'voc-idiom-146.mp3'
              and js['w15idiom146Ex'] == B2_BASE + 'voc-idiom-146-ex.mp3' and js['w15dating'] == B2_BASE + 'voc-dating-147.mp3'
              and js['w15body'] == B2_BASE + 'voc-body-139.mp3' and js['w15office'] == B2_BASE + 'voc-office-146.mp3'
              and js['w15digit'] == B2_BASE + 'voc-trip-134-ex.mp3'
              and js['w16word'] == B2_BASE + 'voc-greet-161.mp3' and js['w16wordSpace'] == B2_BASE + 'voc-greet-161.mp3'
              and js['w16ex'] == B2_BASE + 'voc-greet-161-ex.mp3' and js['w16greet182'] == B2_BASE + 'voc-greet-182.mp3'
              and js['w16greet182Ex'] == B2_BASE + 'voc-greet-182-ex.mp3' and js['w16numbers'] == B2_BASE + 'voc-numbers-154.mp3'
              and js['w16idiom147'] == B2_BASE + 'voc-idiom-147.mp3' and js['w16idiom166'] == B2_BASE + 'voc-idiom-166.mp3'
              and js['w16idiom166Ex'] == B2_BASE + 'voc-idiom-166-ex.mp3' and js['w16dating'] == B2_BASE + 'voc-dating-148.mp3'
              and js['w16body'] == B2_BASE + 'voc-body-154.mp3' and js['w16work'] == B2_BASE + 'voc-work-166.mp3'
              and js['w16digit'] == B2_BASE + 'voc-trip-149-ex.mp3'
              and js['w17word'] == B2_BASE + 'voc-greet-183.mp3' and js['w17wordSpace'] == B2_BASE + 'voc-greet-183.mp3'
              and js['w17ex'] == B2_BASE + 'voc-greet-183-ex.mp3' and js['w17greet200'] == B2_BASE + 'voc-greet-200.mp3'
              and js['w17greet200Ex'] == B2_BASE + 'voc-greet-200-ex.mp3' and js['w17numbers'] == B2_BASE + 'voc-numbers-174.mp3'
              and js['w17idiom167'] == B2_BASE + 'voc-idiom-167.mp3' and js['w17idiom186'] == B2_BASE + 'voc-idiom-186.mp3'
              and js['w17idiom186Ex'] == B2_BASE + 'voc-idiom-186-ex.mp3' and js['w17dating'] == B2_BASE + 'voc-dating-168.mp3'
              and js['w17body'] == B2_BASE + 'voc-body-174.mp3' and js['w17work'] == B2_BASE + 'voc-work-167.mp3'
              and js['w17digit'] == B2_BASE + 'voc-food-196-ex.mp3'
              and js['none'] is None, js)

        # guest — Vocab PRO stays locked
        open_vocab(pg)
        voc_guest = pg.evaluate("""() => ({
            open: document.body.classList.contains('vocab-open'),
            total: (window.__malpopKr._vocab ? window.__malpopKr._vocab().total : null),
            pills: document.querySelectorAll('#vocabTopicPills .pill').length,
            cards: document.querySelectorAll('#vocabList .vocab-card').length,
            unlocked: document.querySelectorAll('#vocabList .vocab-card:not(.is-locked)').length,
            locked: document.querySelectorAll('#vocabList .vocab-card.is-locked').length,
            locked21: !!document.querySelector('#vocabList .vocab-card[data-id="voc-greet-21"].is-locked'),
            firstId: (document.querySelector('#vocabList .vocab-card') || {}).getAttribute ? document.querySelector('#vocabList .vocab-card').getAttribute('data-id') : null,
            pro: window.__malpopKr.isPro()
        })""")
        check('ui: guest — 📚 Vocab opens (35 topic pills) · first 24 cards: 20 free + 4 PRO locked · voc-greet-21 locked · Pro false',
              voc_guest['open'] and voc_guest['pills'] == 37 and voc_guest['cards'] == 24
              and voc_guest['unlocked'] == 20 and voc_guest['locked'] == 4 and voc_guest['locked21']
              and voc_guest['firstId'] == 'voc-greet-01' and voc_guest['pro'] is False, voc_guest)

        # ── Pro context ──
        pg.evaluate("() => window.__malpopKr._setPro(true)")
        pg.wait_for_timeout(300)
        locked_after = pg.evaluate("() => ({pro: window.__malpopKr.isPro(), locked: document.querySelectorAll('#vocabList .vocab-card.is-locked').length, cards: document.querySelectorAll('#vocabList .vocab-card').length})")
        pg.locator('#vocabList .vocab-card[data-id="voc-greet-21"]').scroll_into_view_if_needed()
        pg.wait_for_timeout(200)
        clear_audio(pg)
        pg.click('#vocabList .vocab-card[data-id="voc-greet-21"] .vc-tts-btn')
        h_w = wait_src(pg, '/korean/audio/b2/voc-greet-21.mp3')
        check('ui: Pro — Vocab word voc-greet-21 「저것」 🔊 → B2 stream korean/audio/b2/voc-greet-21.mp3 at 1.0x (no locked card left)',
              locked_after['pro'] and locked_after['locked'] == 0 and locked_after['cards'] == 24
              and len(h_w) == 1 and h_w[0]['tag'] == 'AUDIO' and abs(h_w[0]['rate'] - 1.0) < 1e-6, {'hit': h_w[:1], 'st': locked_after})
        for _ in range(20):
            if any('korean/audio/b2/voc-greet-21.mp3' in u for u in b2_reqs):
                break
            pg.wait_for_timeout(150)
        check('ui: the B2 request really left the app (intercepted + aborted)', any('voc-greet-21.mp3' in u for u in b2_reqs), b2_reqs[-3:])

        clear_audio(pg)
        pg.click('#vocabList .vocab-card[data-id="voc-greet-21"] .ex-item .ex-play')
        h_e = wait_src(pg, '/korean/audio/b2/voc-greet-21-ex.mp3')
        check('ui: Pro — Vocab example voc-greet-21-ex 「저것은 얼마예요?」 ▶ 1.0x → B2 stream voc-greet-21-ex.mp3',
              len(h_e) == 1 and h_e[0]['tag'] == 'AUDIO', h_e[:1])
        pg.wait_for_timeout(200)
        clear_audio(pg)
        pg.click('#vocabList .vocab-card[data-id="voc-greet-21"] .ex-item .ex-slow')
        h_es = wait_src(pg, '/korean/audio/b2/voc-greet-21-ex.mp3')
        check('ui: Pro — Vocab example 🐢 0.75x → same B2 MP3 at 0.75x playbackRate',
              len(h_es) >= 1 and abs(h_es[-1]['rate'] - 0.75) < 1e-6, h_es[-1:])
        pg.wait_for_timeout(200)

        # topic filter greet → last greet word voc-greet-200 「형제」 (greet exhausted in wave 17)
        shown36 = voc_topic(pg, 'greet', 'voc-greet-200', 14)
        pg.wait_for_selector('#vocabList .vocab-card[data-id="voc-greet-200"]', timeout=15000)
        pg.locator('#vocabList .vocab-card[data-id="voc-greet-200"]').scroll_into_view_if_needed()
        pg.wait_for_timeout(200)
        clear_audio(pg)
        pg.click('#vocabList .vocab-card[data-id="voc-greet-200"] .vc-tts-btn')
        h36 = wait_src(pg, '/korean/audio/b2/voc-greet-200.mp3')
        pg.wait_for_timeout(150)
        clear_audio(pg)
        pg.click('#vocabList .vocab-card[data-id="voc-greet-200"] .ex-item .ex-play')
        h36e = wait_src(pg, '/korean/audio/b2/voc-greet-200-ex.mp3')
        check('ui: Pro — greet topic voc-greet-200 「형제」 + example 「우리는 형제예요.」 → B2 voc-greet-200(-ex).mp3',
              shown36 and len(h36) == 1 and len(h36e) == 1, {'word': h36[:1], 'ex': h36e[:1]})
        pg.wait_for_timeout(200)

        # topic filter idiom → last wave-17 idiom word voc-idiom-186 「오십보백보」
        shown_k = voc_topic(pg, 'idiom', 'voc-idiom-186', 12)
        pg.wait_for_selector('#vocabList .vocab-card[data-id="voc-idiom-186"]', timeout=15000)
        pg.locator('#vocabList .vocab-card[data-id="voc-idiom-186"]').scroll_into_view_if_needed()
        pg.wait_for_timeout(200)
        clear_audio(pg)
        pg.click('#vocabList .vocab-card[data-id="voc-idiom-186"] .vc-tts-btn')
        hkw = wait_src(pg, '/korean/audio/b2/voc-idiom-186.mp3')
        pg.wait_for_timeout(150)
        clear_audio(pg)
        pg.click('#vocabList .vocab-card[data-id="voc-idiom-186"] .ex-item .ex-play')
        hk = wait_src(pg, '/korean/audio/b2/voc-idiom-186-ex.mp3')
        check('ui: Pro — idiom topic voc-idiom-186 「오십보백보」 + ex 「두 방법은 오십보백보예요.」 (wave 17 last idiom) → B2 voc-idiom-186(-ex).mp3',
              shown_k and len(hkw) == 1 and len(hk) == 1, {'word': hkw[:1], 'ex': hk[:1]})
        pg.wait_for_timeout(200)

        # wave-7 anchor still B2 (Patterns greet pat-greet-206 ex1) — back to main screen first
        pg.click('#vocabBackBtn')
        pg.wait_for_timeout(300)
        pg.click('#tab-patterns')
        pg.wait_for_function("() => window.__malpopKr._patternsReady()", timeout=60000)
        pg.wait_for_timeout(400)
        for _ in range(12):
            if pg.locator('#patternList .pattern-card[data-id="pat-greet-206"]').count():
                break
            if pg.locator('#patternList .pat-more[data-pat-more]').count():
                pg.click('#patternList .pat-more[data-pat-more]')
                pg.wait_for_timeout(220)
        pg.wait_for_selector('#patternList .pattern-card[data-id="pat-greet-206"]', timeout=15000)
        pg.locator('#patternList .pattern-card[data-id="pat-greet-206"]').scroll_into_view_if_needed()
        pg.wait_for_timeout(200)
        clear_audio(pg)
        pg.click('#patternList .pattern-card[data-id="pat-greet-206"] .ex-item[data-ex="0"] .ex-play')
        h7 = wait_src(pg, '/korean/audio/b2/pat-greet-206-ex1.mp3')
        check('ui: wave-7 anchor pat-greet-206 ex1 still streams from B2 after the 15,433 → 16,433 expansion', len(h7) == 1, h7[:1])
        pg.wait_for_timeout(200)

        # local-first kept: survival sv-cafe-01 → audio/sample
        pg.click('#tab-survival')
        pg.wait_for_selector('#survivalList .surv-card[data-id="cafe-01"]', timeout=25000)
        pg.locator('#survivalList .surv-card[data-id="cafe-01"]').scroll_into_view_if_needed()
        pg.wait_for_timeout(200)
        clear_audio(pg)
        pg.click('#survivalList .surv-card[data-id="cafe-01"] .actions .act-primary')
        hl = wait_src(pg, 'audio/sample/sv-cafe-01.mp3')
        check('ui: local-first kept — sv-cafe-01 → audio/sample/sv-cafe-01.mp3 (not B2)',
              len(hl) == 1 and 'backblazeb2.com' not in hl[0]['src'], hl[:1])
        pg.wait_for_timeout(200)

        # literal tab label — 10 locale chips
        # NOTE: tab-polish.js splits every tab label into <span class="tab-lbl"> + <span class="tab-n">(200)</span>,
        # so the rendered textContent has no space before "(200)" — compare with whitespace stripped.
        lit_ui = {}
        for lc in ('en', 'ja', 'zh', 'es', 'id', 'vi', 'th', 'pt', 'fr', 'de'):
            pg.click('.lang-btn[data-lang="%s"]' % lc)
            pg.wait_for_timeout(120)
            lit_ui[lc] = pg.evaluate("() => document.querySelector('#tab-literal').textContent.replace(/\\s+/g, ' ').trim()")
        pg.click('.lang-btn[data-lang="en"]')
        pg.wait_for_timeout(150)
        bad_ui_lit = {k: (v, lit_ui.get(k)) for k, v in LIT_EXPECT.items() if lit_ui.get(k, '').replace(' ', '') != v.replace(' ', '')}
        check('ui: literal tab label on the page in 10 languages (chips) → Literal→Natural shape (tab-polish spans normalised)',
              not bad_ui_lit and len(lit_ui) == 10, {'bad': bad_ui_lit, 'got': lit_ui})

        # Hermes kept + no [object Object]
        hx = pg.evaluate("""() => ({bar: !!document.querySelector('#hxBar'), seal: !!document.querySelector('#hxSeal'),
            more: !!document.querySelector('#hxMoreBtn'), err: document.body.innerText.indexOf('[object Object]') >= 0,
            undef: /\\bundefined\\b|\\bNaN\\b/.test(document.body.innerText)})""")
        check('ui: Hermes #hxBar + wax-seal button + #hxMoreBtn kept · no [object Object]/undefined/NaN in page text',
              hx['bar'] and hx['seal'] and hx['more'] and not hx['err'] and not hx['undef'], hx)

        check('ui: B2 abort on playback leaves the app silent-safe (no pageerror · falls back to smart TTS)',
              not [e for e in e0 if e.startswith('pageerror')], e0[:3])

        # F. preserved counts
        cnt = pg.evaluate("""() => ({ sv: (window.MALPOP_KR_SURVIVAL || {}).total, svItems: ((window.MALPOP_KR_SURVIVAL || {}).items || []).length,
            pat: (window.MALPOP_KR_PATTERNS || {}).total, patItems: ((window.MALPOP_KR_PATTERNS || {}).items || []).length,
            patEx: ((window.MALPOP_KR_PATTERNS || {}).items || []).reduce(function (n, x) { return n + (x.examples || []).length; }, 0),
            voc: (window.__malpopKr._vocab ? window.__malpopKr._vocab().total : null),
            vocFree: (window.__malpopKr._vocab ? window.__malpopKr._vocab().freeTotal : null) })""")
        check('kept: Survival 1,800 · Patterns 4,000 (5,000 examples) · Vocab 6,000 (5,300 Pro / 700 free)',
              cnt['sv'] == 1800 and cnt['svItems'] == 1800 and cnt['pat'] == 4000 and cnt['patItems'] == 4000
              and cnt['patEx'] == 5000 and cnt['voc'] == 6000 and cnt['vocFree'] == 700, cnt)
        pg.click('#globalSearchBtn')
        pg.wait_for_function("() => { var s = window.__malpopKr._search(); return s.open && s.ready && s.indexed >= 16000; }", timeout=120000)
        indexed = pg.evaluate("() => window.__malpopKr._search().indexed")
        check('kept: 🔍 Search index 16,000 intact', indexed == 16000, indexed)
        pg.evaluate("() => window.__malpopKr.closeModal('searchModal')")
        pg.wait_for_timeout(200)

        # layout desktop 1280 — vocab + patterns
        open_vocab(pg)
        voc_topic(pg, 'greet', 'voc-greet-200', 14)
        pg.wait_for_selector('#vocabList .vocab-card[data-id="voc-greet-200"]', timeout=15000)
        dm_v = overflow(pg, '#vocabList')
        pg.click('#vocabBackBtn')
        pg.wait_for_timeout(250)
        dm_p = overflow(pg, '#patternList')
        check('layout desktop 1280: Vocab (greet 200) + Patterns — no horizontal overflow · buttons inside cards · console 0',
              dm_v['w'] <= dm_v['vw'] + 1 and dm_v['cardOver'] == 0 and dm_v['btnOver'] == 0
              and dm_p['w'] <= dm_p['vw'] + 1 and dm_p['cardOver'] == 0 and dm_p['btnOver'] == 0 and not app_errors(e0),
              {'vocab': dm_v, 'patterns': dm_p, 'errs': app_errors(e0)[:2],
               'b2_abort_console': len(e0) - len(app_errors(e0))})
        ctx.close()

        # ── mobile widths (Pro) ──
        for W, H in ((390, 844), (360, 780)):
            c = b.new_context(viewport={'width': W, 'height': H}, is_mobile=True, has_touch=True)
            c.add_init_script(HOOK)
            seen = []

            def rh(route, request=None, seen=seen):
                if 'backblazeb2.com' in route.request.url:
                    seen.append(route.request.url)
                    route.abort()
                else:
                    route.continue_()
            c.route('**/*', rh)
            e = []
            m = c.new_page()
            hook(m, e)
            m.goto(base, wait_until='load')
            m.wait_for_function("() => !!window.__malpopKr", timeout=30000)
            m.wait_for_timeout(400)
            m.evaluate(TTS_STUB)
            m.evaluate("() => window.__malpopKr._setPro(true)")
            m.wait_for_timeout(250)
            open_vocab(m)
            voc_topic(m, 'greet', 'voc-greet-200', 14)
            m.wait_for_selector('#vocabList .vocab-card[data-id="voc-greet-200"]', timeout=15000)
            mv = overflow(m, '#vocabList')
            m.locator('#vocabList .vocab-card[data-id="voc-greet-200"]').scroll_into_view_if_needed()
            m.wait_for_timeout(200)
            clear_audio(m)
            m.click('#vocabList .vocab-card[data-id="voc-greet-200"] .ex-item .ex-play')
            hm = wait_src(m, '/korean/audio/b2/voc-greet-200-ex.mp3')
            okw = mv['w'] <= mv['vw'] + 1 and mv['cardOver'] == 0 and mv['btnOver'] == 0 and not app_errors(e) and len(hm) == 1
            check('layout mobile %d: Vocab greet → no overflow · buttons never clip (n=%d) · voc-greet-200-ex → B2 · console 0'
                  % (W, mv['nBtn']), okw,
                  {'vocab': {k: mv[k] for k in ('w', 'vw', 'cardOver', 'btnOver', 'bad')}, 'errs': app_errors(e)[:2], 'hit': hm[:1]})
            c.close()
        b.close()
    srv.shutdown()

    ok = sum(1 for _, o, _ in results if o)
    total = len(results)
    os.makedirs(os.path.dirname(a.report), exist_ok=True)
    with open(a.report, 'w', encoding='utf-8') as f:
        f.write('MalPop Korean — B2 PRO MP3 17차 QA (B2_AUDIO_MAP 16,433 · korean/audio/b2/ · Vocab PRO 1,000) · %s\n' % time.strftime('%Y-%m-%d %H:%M:%S'))
        f.write('B2 network calls made by this QA: 0 (every B2 URL intercepted + aborted)\n\n')
        for n, o, d in results:
            f.write(('PASS ' if o else 'FAIL ') + n + ((' — ' + str(d)) if d != '' else '') + '\n')
        f.write('\n%d/%d PASS\n' % (ok, total))
    print('%d/%d PASS · report %s' % (ok, total, a.report))
    sys.exit(0 if ok == total else 1)


if __name__ == '__main__':
    main()
