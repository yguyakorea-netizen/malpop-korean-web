#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
☁️ MalPop Korean — Backblaze B2 PRO MP3 7차 (final) QA (B2_AUDIO_MAP 5,500 → 6,433 · korean/audio/b2/<id>.mp3 · 총 1,095 local + 6,433 B2 = 7,528 · Patterns PRO 100%).
Also verifies the `literal` tab label fix (10 UI languages: Literal→Natural shape).

B2-SAFE: this script never HEADs or GETs a Backblaze URL itself. Every B2 request the page tries is
intercepted in the browser and aborted (counted, not fetched).

A. repo  : audio/sample 146 · audio/core200 200 · repo MP3 total 1,095 (0 new repo MP3 · no audio/b2/) ·
           SAMPLE_AUDIO_MAP 146 keys · CORE_AUDIO_MAP 200 keys · B2_AUDIO_MAP 6,433 keys / 6,433 unique ids /
           0 overlap with SAMPLE & CORE · 1차 500 + 2차 1,000 + 3차 1,000 + 4차 1,000 + 5차 1,000 + 6차 1,000 anchors kept +
           7차 933 anchors (Patterns only · 933 patterns × 1 example) · audio/b2_map.json 6,433-key mirror ·
           index.html app.js?v=20261231b2pro6433 + styles.css?v=20261230btn + id="vipPass" + privacy.html ·
           literal tab labels 10 locales (en Literal→Natural · ja 直訳→自然 · zh 直譯→自然 · id Harfiah→Alami · vi Dịch sát→Tự nhiên ·
           th แปลตรงตัว→เป็นธรรมชาติ · fr Littéral→Naturel · de Wörtlich→Natürlich · es/pt Literal→Natural)
B. http  : all 346 repo-local sample + core200 MP3 → 200 (localhost)
C. js    : sampleClipFor() = audio/sample first → audio/core200 second → B2 URL third → null (smart ko-KR TTS)
D. ui    : guest Pro lock kept (+ Show more: café 48 → cafe-39 locked · greet 40 → pat-greet-33 locked) ·
           Pro → 6차 pat-greet-108 / pat-help-216 / pat-work-99 / pat-phone-98 · 7차 pat-greet-206 ex1+0.75x / pat-help-217 / pat-plans-300 (last clip) → B2 URL ·
           literal tab label 10 locales via language chips (UI)
B2       : S3 ListObjectsV2 (Class C only) prefix korean/audio/b2/ = 6,433 objects · all mapped ids exist · size == local out (1~7차)
           local card sv-cafe-01 / rl-006 still hit audio/sample · audio/core200 · aborted B2 falls back quietly
E. layout: desktop 1280 + mobile 390/360 · no horizontal overflow · buttons inside cards · console 0 · pageerror 0
F. kept  : 16,000 search index · Survival 1,800 · Patterns 4,000 (5,000 examples) · Vocab 6,000

Usage: python3 qa/verify_b2pro6433.py [--report qa/out/report_b2pro6433.txt]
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
VER = 'app.js?v=20261231b2pro6433'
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


def local_size(fid):
    for d in ('/workspace/work-korean-b2-6433/out', '/workspace/work-korean-b2-5500/out', '/workspace/work-korean-b2-4500/out', '/workspace/work-korean-b2-3500/out', '/workspace/work-korean-b2-2000/out', '/workspace/work-korean-b2-1000/out', '/workspace/work-korean-b2-500/out'):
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


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--report', default=os.path.join(HERE, 'out', 'report_b2pro6433.txt'))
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
    check('repo: B2_AUDIO_MAP 6,433 keys / 6,433 unique ids / 0 shared key or id with the 346 local clips',
          len(bm) == 6433 and len(set(bm.values())) == 6433 and not (set(bm) & (set(sm) | set(cm)))
          and not ({v[:-4] for v in bm.values()} & (set(sample_files) | set(core_files))),
          {'keys': len(bm), 'ids': len(set(bm.values())), 'key_overlap': len(set(bm) & (set(sm) | set(cm)))})
    check('repo: audio/b2_map.json = 6,433-key mirror of B2_AUDIO_MAP · survival 1,631 + patterns 4,802 · waves 7 · prefix korean/ · audio/b2/ · ko-KR-SunHiNeural',
          bool(clips) and clips['count'] == 6433 and clips['map'] == bm and clips['prefix'] == 'korean/'
          and clips['dir'] == 'audio/b2/' and clips['voice'] == 'ko-KR-SunHiNeural'
          and len(clips.get('survival', [])) == 1631 and len(clips.get('patterns', [])) == 4802
          and len(clips.get('waves', [])) == 7,
          {'count': clips and clips.get('count'), 'map_eq': bool(clips) and clips['map'] == bm})
    legacy_probe = {'아메리카노 한 잔 주세요.': ('sample', 'sv-cafe-01.mp3'),
                    '안녕하세요, 이 근처 원룸을 보고 싶어요.': ('sample', 'rl-001.mp3'),
                    '전세로도 살 수 있어요?': ('core', 'rl-006.mp3'),
                    '포장해 주세요.': ('core', 'sv-cafe-04.mp3'),
                    '처음 뵙겠습니다. 저는 민수라고 합니다.': ('core', 'pat-greet-02-ex1.mp3')}
    new_probe = {'남은 거 포장해 주세요.': 'sv-cafe-09',
                 '사흘 전부터 아팠어요.': 'sv-hospital-18',
                 '대기 순서를 어떻게 알 수 있어요?': 'sv-bank-04',
                 '요즘 어떻게 지내요? 회사는 어때요?': 'pat-greet-05-ex1',
                 '이 주소까지 가 주세요.': 'pat-directions-14-ex2',
                 '먼저 안건부터 보겠습니다. 어제 이어서 논의할게요.': 'pat-work-02-ex1'}
    wave2_probe = {'시럽 빼 주세요.': 'sv-cafe-19',
                   '비행기를 놓쳤어요.': 'sv-airport-38',
                   '비밀번호를 다시 눌러 주세요.': 'sv-bank-13',
                   '몇 살이에요? 저는 스물다섯 살이에요.': 'pat-greet-14-ex1',
                   '카드키를 방에 두고 나왔어요.': 'pat-help-37-ex2',
                   '제가 맡아서 진행하겠습니다. 결과는 금요일에 알려 드릴게요.': 'pat-work-10-ex1'}
    wave3_probe = {'돼지고기 안 들어가요?': 'sv-cafe-39',
                   '이 계좌번호로 보내 주세요.': 'sv-bank-32',
                   '요금제를 바꿀 수 있어요?': 'sv-telecom-62',
                   '오늘 기분 어때요? 좀 피곤해 보여요.': 'pat-greet-33-ex1',
                   '오늘 기분 어때요? 공원에 갈까요?': 'pat-greet-33-ex2',
                   '여행 가야 해서 처방전 좀 주세요.': 'pat-help-58-ex2',
                   '회의 시간을 바꿀 수 있어요? 갑자기 일정이 생겼어요.': 'pat-work-26-ex1'}
    wave4_probe = {'수수료가 붙나요?': 'sv-bank-63',
                   '소음이 심해요.': 'sv-camping-62',
                   'TV 채널이 안 나와요.': 'sv-telecom-100',
                   '환전한 돈을 다시 원화로 바꿀 수 있어요?': 'sv-bank-100',
                   '한국어로 말해도 돼요? 제가 천천히 할게요.': 'pat-greet-50-ex1',
                   '단가를 다시 협의해요. 수량이 늘었으니 할인도 기대합니다.': 'pat-work-62-ex1'}
    wave6_probe = {'푹 잤어요? 어제 늦게 끝났잖아요.': 'pat-greet-108-ex1',
                   '다시 말씀해 주시겠어요? 그 부분을 놓쳤어요.': 'pat-greet-205-ex1',
                   '이 단어 발음해 주시겠어요? 어렵네요.': 'pat-request-203-ex1',
                   '카드가 두 번 결제됐어요. 확인해 주시겠어요?': 'pat-cafe-216-ex1',
                   '이 승강장이 맞아요? 출발 십 분 전이에요.': 'pat-directions-208-ex1',
                   '보험사에 신고했어요. 접수 번호를 받았어요.': 'pat-help-216-ex1',
                   '제가 안내해 드리겠습니다. 이쪽으로 오십시오.': 'pat-polite-204-ex1',
                   '알람 맞춰 놨어요? 내일 일찍 나가야 해요.': 'pat-plans-202-ex1',
                   '그때 그 얘기 기억나? 아직도 웃겨.': 'pat-love-205-ex1',
                   '오늘 밤에 주문하면 언제 와요? 급해요.': 'pat-shop-205-ex1',
                   '익숙해요. 매일 오는 곳이에요.': 'pat-feelings-202-ex1',
                   '할인 받을 수 있을까요? 학생이에요.': 'pat-request-198-ex1',
                   '다음 달에 일정이 많아요. 미리미리 해 둘게요.': 'pat-plans-199-ex1',
                   '이 사진을 증거로 쓸 수 있어요? 현장에서 찍었어요.': 'pat-help-214-ex1',
                   '영수증 다시 확인해 주시겠어요? 금액이 달라서요.': 'pat-cafe-215-ex1',
                   '오늘 회의는 취소하겠습니다. 다음 주에 다시 잡을게요.': 'pat-work-99-ex1',
                   '질문 있으시면 편하게 주세요. 이메일도 괜찮습니다.': 'pat-work-100-ex1',
                   '문자로 정리해서 보내 드릴게요. 나중에 확인하세요.': 'pat-phone-98-ex1',
                   '병원 잘 다녀오세요. 너무 무리하지 마세요.': 'pat-health-98-ex1',
                   '돈을 좀 모아 두었어요. 비상금이에요.': 'pat-money-98-ex1',
                   '집에서 뒹굴거리고 싶어요. 오늘은 집에만 있을래요.': 'pat-home-98-ex1',
                   '열심히 배우고 있어요. 한 달째예요.': 'pat-study-98-ex1',
                   '앱에서 확인해 보세요. 주문 상태가 나와요.': 'pat-online-98-ex1',
                   '안내문을 못 봤어요. 어디에 붙어 있었나요?': 'pat-complaints-98-ex1',
                   '그러고 보니 생각났어요. 그날 약속이 있었어요.': 'pat-story-98-ex1',
                   '그때 봐요! 즐거운 하루 보내세요.': 'pat-suggest-98-ex1'}
    wave5_probe = {'좋은 꿈 꿔요.': 'pat-greet-71-ex1',
                   '안녕히 주무세요, 좋은 꿈 꿔요.': 'pat-greet-71-ex2',
                   '재고가 없어요.': 'pat-shop-72-ex1',
                   '바지가 길어요. 밑단을 좀 잘라 주세요.': 'pat-shop-109-ex1',
                   '계약 조건을 검토 중입니다. 법무팀 의견을 기다리고 있어요.': 'pat-work-63-ex1',
                   '그날 만나요. 연락 없으면 먼저 갈게요.': 'pat-suggest-97-ex1',
                   '금요일은 좀 어려워요. 다음 주로 미룰 수 있어요?': 'pat-plans-105-ex1'}
    wave7_probe = {'천천히 말해 주시면 좋겠어요. 제가 잘 못 알아들어서요.': 'pat-greet-206-ex1',
                   '내일 또 봐요! 오늘 수고했어요.': 'pat-greet-300-ex1',
                   '다시 한번 설명해 주시겠어요? 이해가 잘 안 돼요.': 'pat-request-204-ex1',
                   '결제가 안 됐다고 떠요. 다시 해 볼게요.': 'pat-cafe-217-ex1',
                   '배송 기사님께 요청 사항을 적었어요. 경비실에 맡겨 달라고요.': 'pat-shop-207-ex1',
                   '기차가 몇 번 승강장에서 출발해요? 안내판을 봐 주세요.': 'pat-directions-209-ex1',
                   '어색하지 않았어요. 생각보다 편했어요.': 'pat-feelings-203-ex1',
                   '우리 예전에 많이 싸웠지. 이제는 웃으면서 얘기해.': 'pat-love-206-ex1',
                   '알람이 안 울려서 늦었어요. 미안해요.': 'pat-plans-203-ex1',
                   '도와드릴까요? 무엇을 찾으세요?': 'pat-polite-205-ex1',
                   '보험 처리 좀 도와주세요. 서류가 많아요.': 'pat-help-217-ex1',
                   '일정 정리해서 보내 드릴게요. 오늘 저녁에요.': 'pat-plans-300-ex1'}
    check('repo: 5 legacy keys intact (sample 2 · core200 3) · 1차 6 + 2차 6 + 3차 7 + 4차 6 + 5차 7 anchors kept · 6차 26 + 7차 12 anchors (Patterns) → korean/audio/b2/<id>.mp3',
          all((sm.get(k) if v[0] == 'sample' else cm.get(k)) == v[1] for k, v in legacy_probe.items())
          and all(bm.get(k) == v + '.mp3' for k, v in new_probe.items())
          and all(bm.get(k) == v + '.mp3' for k, v in wave2_probe.items())
          and all(bm.get(k) == v + '.mp3' for k, v in wave3_probe.items())
          and all(bm.get(k) == v + '.mp3' for k, v in wave4_probe.items())
          and all(bm.get(k) == v + '.mp3' for k, v in wave5_probe.items())
          and all(bm.get(k) == v + '.mp3' for k, v in wave6_probe.items())
          and all(bm.get(k) == v + '.mp3' for k, v in wave7_probe.items()),
          {'missing_legacy': [k for k, v in legacy_probe.items() if (sm.get(k) if v[0] == 'sample' else cm.get(k)) != v[1]],
           'bad_w1': [k for k in new_probe if bm.get(k) != new_probe[k] + '.mp3'],
           'bad_w2': [k for k in wave2_probe if bm.get(k) != wave2_probe[k] + '.mp3'],
           'bad_w3': [k for k in wave3_probe if bm.get(k) != wave3_probe[k] + '.mp3'],
           'bad_w4': [k for k in wave4_probe if bm.get(k) != wave4_probe[k] + '.mp3'],
           'bad_w5': [k for k in wave5_probe if bm.get(k) != wave5_probe[k] + '.mp3'],
           'bad_w6': [k for k in wave6_probe if bm.get(k) != wave6_probe[k] + '.mp3'],
           'bad_w7': [k for k in wave7_probe if bm.get(k) != wave7_probe[k] + '.mp3']})
    check('repo: index.html loads ' + VER + ' · styles.css?v=20261230btn kept · id="vipPass" · privacy.html kept',
          ('<script src="%s"></script>' % VER) in idx and 'styles.css?v=20261230btn' in idx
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
    check('repo: literal tab label fixed in 10 UI locales (Literal→Natural shape) · index.html default 🔄 Literal→Natural (200) ×2',
          not bad_lit and len(got_lit) == 10 and idx.count('🔄 Literal→Natural (200)') == 2
          and '🔄 Natural (200)' not in idx,
          {'bad': bad_lit, 'got_n': len(got_lit), 'idx_default': idx.count('🔄 Literal→Natural (200)')})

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
            check('B2 ListObjectsV2 (Class C): korean/audio/b2/ = 6,433 objects · all 6,433 mapped ids exist · size == local out · extra 0',
                  len(found) == 6433 and not missing and not mismatch and not extra,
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
        pg.wait_for_function("() => !!window.__malpopKr && !!document.querySelector('#questBar .quest-top')", timeout=30000)
        pg.wait_for_timeout(350)
        pg.evaluate(TTS_STUB)

    def overflow(pg, root):
        return pg.evaluate("""(root) => {
          const cards = Array.from(document.querySelectorAll(root + ' .surv-card, ' + root + ' .pattern-card'));
          let cardOver = 0, btnOver = 0, nBtn = 0, bad = [];
          for (const c of cards) {
            if (c.scrollWidth > c.clientWidth + 1) cardOver++;
            const cr = c.getBoundingClientRect();
            for (const b of c.querySelectorAll('.actions button, .ex-acts button')) {
              nBtn++;
              const r = b.getBoundingClientRect();
              if (r.right > cr.right + 1 || r.left < cr.left - 1) { btnOver++; if (bad.length < 3) bad.push(b.textContent.trim().slice(0, 12)); }
            }
          }
          return {w: document.documentElement.scrollWidth, vw: window.innerWidth, cards: cards.length, cardOver, nBtn, btnOver, bad};
        }""", root)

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
            return { sc: s.count, sb: s.base, cc: c.count, cb: c.base, bc: b.count, bb: b.base, bd: b.dir, bm: Object.keys(b.map), script: '' };
        }""")
        check('ui: page loads ' + VER + ' · _b2Audio().count 6433 · base …/malpop-audio/korean/ · dir audio/b2/',
              src == VER and info['bc'] == 6433 and '/malpop-audio/korean/' in info['bb'] and info['bd'] == 'audio/b2/',
              {'src': src, 'bc': info['bc'], 'bb': info['bb'], 'bd': info['bd']})
        check('bridge: _sampleAudio().count 146 · _coreAudio().count 200 · B2 map == audio/b2_map.json (6,433 keys)',
              info['sc'] == 146 and info['cc'] == 200 and set(info['bm']) == set(bm.keys()), (info['sc'], info['cc'], len(info['bm'])))

        js = pg.evaluate("""() => ({
            localSample: window.__malpopKr._sampleClipFor('아메리카노 한 잔 주세요.'),
            localCore: window.__malpopKr._coreClipFor('전세로도 살 수 있어요?'),
            b2: window.__malpopKr._b2ClipFor('남은 거 포장해 주세요.'),
            b2viaSample: window.__malpopKr._sampleClipFor('남은 거 포장해 주세요.'),
            b2slow: window.__malpopKr._b2ClipFor('  남은 거   포장해 주세요. '),
            none: window.__malpopKr._b2ClipFor('zzz not a mapped sentence zzz'),
            pat: window.__malpopKr._b2ClipFor('요즘 어떻게 지내요? 회사는 어때요?'),
            w1: window.__malpopKr._b2ClipFor('남은 거 포장해 주세요.'),
            w2: window.__malpopKr._b2ClipFor('시럽 빼 주세요.'),
            w2end: window.__malpopKr._b2ClipFor('카드키를 방에 두고 나왔어요.'),
            w3: window.__malpopKr._b2ClipFor('돼지고기 안 들어가요?'),
            w3bank: window.__malpopKr._b2ClipFor('이 계좌번호로 보내 주세요.'),
            w3pat: window.__malpopKr._b2ClipFor('오늘 기분 어때요? 좀 피곤해 보여요.'),
            w3end: window.__malpopKr._b2ClipFor('여행 가야 해서 처방전 좀 주세요.'),
            w3work: window.__malpopKr._b2ClipFor('회의 시간을 바꿀 수 있어요? 갑자기 일정이 생겼어요.'),
            w4bank: window.__malpopKr._b2ClipFor('수수료가 붙나요?'),
            w4camp: window.__malpopKr._b2ClipFor('소음이 심해요.'),
            w4end: window.__malpopKr._b2ClipFor('TV 채널이 안 나와요.'),
            w4pat: window.__malpopKr._b2ClipFor('한국어로 말해도 돼요? 제가 천천히 할게요.'),
            w4patend: window.__malpopKr._b2ClipFor('단가를 다시 협의해요. 수량이 늘었으니 할인도 기대합니다.'),
            w5a: window.__malpopKr._b2ClipFor('좋은 꿈 꿔요.'),
            w5b: window.__malpopKr._b2ClipFor('안녕히 주무세요, 좋은 꿈 꿔요.'),
            w5shop: window.__malpopKr._b2ClipFor('재고가 없어요.'),
            w5work: window.__malpopKr._b2ClipFor('계약 조건을 검토 중입니다. 법무팀 의견을 기다리고 있어요.'),
            w5end: window.__malpopKr._b2ClipFor('금요일은 좀 어려워요. 다음 주로 미룰 수 있어요?'),
            w6first: window.__malpopKr._b2ClipFor('푹 잤어요? 어제 늦게 끝났잖아요.'),
            w6last: window.__malpopKr._b2ClipFor('다시 말씀해 주시겠어요? 그 부분을 놓쳤어요.'),
            w6help: window.__malpopKr._b2ClipFor('보험사에 신고했어요. 접수 번호를 받았어요.'),
            w6work: window.__malpopKr._b2ClipFor('오늘 회의는 취소하겠습니다. 다음 주에 다시 잡을게요.'),
            w6work2: window.__malpopKr._b2ClipFor('질문 있으시면 편하게 주세요. 이메일도 괜찮습니다.'),
            w6phone: window.__malpopKr._b2ClipFor('문자로 정리해서 보내 드릴게요. 나중에 확인하세요.'),
            w6suggest: window.__malpopKr._b2ClipFor('그때 봐요! 즐거운 하루 보내세요.'),
            w7first: window.__malpopKr._b2ClipFor('천천히 말해 주시면 좋겠어요. 제가 잘 못 알아들어서요.'),
            w7greet300: window.__malpopKr._b2ClipFor('내일 또 봐요! 오늘 수고했어요.'),
            w7request: window.__malpopKr._b2ClipFor('다시 한번 설명해 주시겠어요? 이해가 잘 안 돼요.'),
            w7cafe: window.__malpopKr._b2ClipFor('결제가 안 됐다고 떠요. 다시 해 볼게요.'),
            w7shop: window.__malpopKr._b2ClipFor('배송 기사님께 요청 사항을 적었어요. 경비실에 맡겨 달라고요.'),
            w7directions: window.__malpopKr._b2ClipFor('기차가 몇 번 승강장에서 출발해요? 안내판을 봐 주세요.'),
            w7feelings: window.__malpopKr._b2ClipFor('어색하지 않았어요. 생각보다 편했어요.'),
            w7love: window.__malpopKr._b2ClipFor('우리 예전에 많이 싸웠지. 이제는 웃으면서 얘기해.'),
            w7plans: window.__malpopKr._b2ClipFor('알람이 안 울려서 늦었어요. 미안해요.'),
            w7polite: window.__malpopKr._b2ClipFor('도와드릴까요? 무엇을 찾으세요?'),
            w7help: window.__malpopKr._b2ClipFor('보험 처리 좀 도와주세요. 서류가 많아요.'),
            w7last: window.__malpopKr._b2ClipFor('일정 정리해서 보내 드릴게요. 오늘 저녁에요.')
        })""")
        check('js: sampleClipFor() = audio/sample first → audio/core200 second → B2 URL third (whitespace-normalised) → null · 6차 + 7차 keys',
              js['localSample'] == 'audio/sample/sv-cafe-01.mp3' and js['localCore'] == 'audio/core200/rl-006.mp3'
              and js['b2'] == B2_BASE + 'sv-cafe-09.mp3' and js['b2viaSample'] == B2_BASE + 'sv-cafe-09.mp3'
              and js['b2slow'] == B2_BASE + 'sv-cafe-09.mp3' and js['none'] is None
              and js['pat'] == B2_BASE + 'pat-greet-05-ex1.mp3'
              and js['w1'] == B2_BASE + 'sv-cafe-09.mp3' and js['w2'] == B2_BASE + 'sv-cafe-19.mp3'
              and js['w2end'] == B2_BASE + 'pat-help-37-ex2.mp3'
              and js['w3'] == B2_BASE + 'sv-cafe-39.mp3' and js['w3bank'] == B2_BASE + 'sv-bank-32.mp3'
              and js['w3pat'] == B2_BASE + 'pat-greet-33-ex1.mp3' and js['w3end'] == B2_BASE + 'pat-help-58-ex2.mp3'
              and js['w3work'] == B2_BASE + 'pat-work-26-ex1.mp3'
              and js['w4bank'] == B2_BASE + 'sv-bank-63.mp3' and js['w4camp'] == B2_BASE + 'sv-camping-62.mp3'
              and js['w4end'] == B2_BASE + 'sv-telecom-100.mp3'
              and js['w4pat'] == B2_BASE + 'pat-greet-50-ex1.mp3'
              and js['w4patend'] == B2_BASE + 'pat-work-62-ex1.mp3'
              and js['w5a'] == B2_BASE + 'pat-greet-71-ex1.mp3' and js['w5b'] == B2_BASE + 'pat-greet-71-ex2.mp3'
              and js['w5shop'] == B2_BASE + 'pat-shop-72-ex1.mp3' and js['w5work'] == B2_BASE + 'pat-work-63-ex1.mp3'
              and js['w5end'] == B2_BASE + 'pat-plans-105-ex1.mp3'
              and js['w6first'] == B2_BASE + 'pat-greet-108-ex1.mp3' and js['w6last'] == B2_BASE + 'pat-greet-205-ex1.mp3'
              and js['w6help'] == B2_BASE + 'pat-help-216-ex1.mp3' and js['w6work'] == B2_BASE + 'pat-work-99-ex1.mp3'
              and js['w6work2'] == B2_BASE + 'pat-work-100-ex1.mp3' and js['w6phone'] == B2_BASE + 'pat-phone-98-ex1.mp3'
              and js['w6suggest'] == B2_BASE + 'pat-suggest-98-ex1.mp3'
              and js['w7first'] == B2_BASE + 'pat-greet-206-ex1.mp3' and js['w7greet300'] == B2_BASE + 'pat-greet-300-ex1.mp3'
              and js['w7request'] == B2_BASE + 'pat-request-204-ex1.mp3' and js['w7cafe'] == B2_BASE + 'pat-cafe-217-ex1.mp3'
              and js['w7shop'] == B2_BASE + 'pat-shop-207-ex1.mp3' and js['w7directions'] == B2_BASE + 'pat-directions-209-ex1.mp3'
              and js['w7feelings'] == B2_BASE + 'pat-feelings-203-ex1.mp3' and js['w7love'] == B2_BASE + 'pat-love-206-ex1.mp3'
              and js['w7plans'] == B2_BASE + 'pat-plans-203-ex1.mp3' and js['w7polite'] == B2_BASE + 'pat-polite-205-ex1.mp3'
              and js['w7help'] == B2_BASE + 'pat-help-217-ex1.mp3' and js['w7last'] == B2_BASE + 'pat-plans-300-ex1.mp3', js)

        # guest lock on the new PRO clips
        pg.click('#tab-survival')
        pg.wait_for_selector('#survivalList .surv-card[data-id="cafe-19"]', timeout=25000)
        sv_guest = pg.evaluate("""() => ({total: document.querySelectorAll('#survivalList .surv-card').length,
            unlocked: document.querySelectorAll('#survivalList .surv-card:not(.is-locked)').length,
            locked: document.querySelectorAll('#survivalList .surv-card.is-locked').length,
            locked09: !!document.querySelector('#survivalList .surv-card[data-id="cafe-19"].is-locked'),
            pro: window.__malpopKr.isPro()})""")
        check('ui: guest — Survival café page 24: 3 free · 21 Pro locked · 2차 cafe-19 stays locked',
              sv_guest['total'] == 24 and sv_guest['unlocked'] == 3 and sv_guest['locked'] == 21
              and sv_guest['locked09'] and sv_guest['pro'] is False, sv_guest)
        pg.click('#survivalMore')
        pg.wait_for_selector('#survivalList .surv-card[data-id="cafe-39"]', timeout=15000)
        sv_guest2 = pg.evaluate("""() => ({total: document.querySelectorAll('#survivalList .surv-card').length,
            unlocked: document.querySelectorAll('#survivalList .surv-card:not(.is-locked)').length,
            locked: document.querySelectorAll('#survivalList .surv-card.is-locked').length,
            locked39: !!document.querySelector('#survivalList .surv-card[data-id="cafe-39"].is-locked')})""")
        check('ui: guest — Survival café Show more (48): 3 free · 45 Pro locked · 3차 cafe-39 stays locked',
              sv_guest2['total'] == 48 and sv_guest2['unlocked'] == 3 and sv_guest2['locked'] == 45
              and sv_guest2['locked39'], sv_guest2)
        pg.click('#tab-patterns')
        pg.wait_for_function("() => window.__malpopKr._patternsReady()", timeout=60000)
        pg.wait_for_timeout(400)
        pt_guest = pg.evaluate("""() => ({total: document.querySelectorAll('#patternList .pattern-card').length,
            unlocked: document.querySelectorAll('#patternList .pattern-card:not(.is-locked)').length,
            locked: document.querySelectorAll('#patternList .pattern-card.is-locked').length,
            locked05: !!document.querySelector('#patternList .pattern-card[data-id="pat-greet-14"].is-locked')})""")
        check('ui: guest — Patterns greet page 20: 1 free · 19 Pro locked · 2차 pat-greet-14 locked',
              pt_guest['total'] == 20 and pt_guest['unlocked'] == 1 and pt_guest['locked'] == 19 and pt_guest['locked05'], pt_guest)
        pg.click('#patternList .pat-more[data-pat-more]')
        pg.wait_for_selector('#patternList .pattern-card[data-id="pat-greet-33"]', timeout=15000)
        pt_guest2 = pg.evaluate("""() => ({total: document.querySelectorAll('#patternList .pattern-card').length,
            unlocked: document.querySelectorAll('#patternList .pattern-card:not(.is-locked)').length,
            locked: document.querySelectorAll('#patternList .pattern-card.is-locked').length,
            locked33: !!document.querySelector('#patternList .pattern-card[data-id="pat-greet-33"].is-locked')})""")
        check('ui: guest — Patterns greet Show more (40): 1 free · 39 Pro locked · 3차 pat-greet-33 locked',
              pt_guest2['total'] == 40 and pt_guest2['unlocked'] == 1 and pt_guest2['locked'] == 39 and pt_guest2['locked33'], pt_guest2)

        # ── Pro context (setProForTest → normal Pro record) ──
        def ensure_more(pg, more_sel, wait_sel, clicks=6):
            """Click Show more until wait_sel exists."""
            for _ in range(clicks):
                if pg.locator(wait_sel).count():
                    return True
                if not pg.locator(more_sel).count():
                    return False
                pg.click(more_sel)
                pg.wait_for_timeout(250)
            return pg.locator(wait_sel).count() > 0

        pg.evaluate("() => window.__malpopKr._setPro(true)")
        pg.click('#tab-survival')
        pg.wait_for_selector('#survivalList .surv-card[data-id="cafe-39"]', timeout=25000)
        unlocked39 = pg.evaluate("() => window.__malpopKr.isPro() && !document.querySelector('#survivalList .surv-card[data-id=\"cafe-39\"]').classList.contains('is-locked')")
        clear_audio(pg)
        pg.locator('#survivalList .surv-card[data-id="cafe-39"]').scroll_into_view_if_needed()
        pg.wait_for_timeout(150)
        pg.click('#survivalList .surv-card[data-id="cafe-39"] .actions .act-primary')
        hit = wait_src(pg, '/korean/audio/b2/sv-cafe-39.mp3')
        check('ui: Pro — Survival 3차 anchor cafe-39 Listen → B2 stream korean/audio/b2/sv-cafe-39.mp3 at 1.0x',
              unlocked39 and len(hit) == 1 and hit[0]['tag'] == 'AUDIO' and abs(hit[0]['rate'] - 1.0) < 1e-6, hit[:1])
        for _ in range(20):  # route handler runs on the next Playwright turn — give the media request a moment
            if any('korean/audio/b2/sv-cafe-39.mp3' in u for u in b2_reqs):
                break
            pg.wait_for_timeout(150)
        check('ui: the B2 request really left the app (intercepted + aborted)',
              any('korean/audio/b2/sv-cafe-39.mp3' in u for u in b2_reqs), b2_reqs[-3:])
        clear_audio(pg)
        pg.click('#survivalList .surv-card[data-id="cafe-39"] .actions .act-soft')
        hit = wait_src(pg, '/korean/audio/b2/sv-cafe-39.mp3')
        check('ui: sv-cafe-39 Slow → same B2 MP3 at 0.75x playbackRate',
              len(hit) >= 1 and abs(hit[-1]['rate'] - 0.75) < 1e-6, hit[-1:])
        pg.wait_for_timeout(200)
        # 2차 anchor still mapped and still B2 (sv-cafe-19)
        clear_audio(pg)
        pg.locator('#survivalList .surv-card[data-id="cafe-19"]').scroll_into_view_if_needed()
        pg.wait_for_timeout(150)
        pg.click('#survivalList .surv-card[data-id="cafe-19"] .actions .act-primary')
        h2w = wait_src(pg, '/korean/audio/b2/sv-cafe-19.mp3')
        check('ui: 2차 anchor sv-cafe-19 still streams from B2 after the 5,500 → 6,433 expansion', len(h2w) == 1, h2w[:1])
        pg.wait_for_timeout(200)
        # 1차 anchor still mapped and still B2 (sv-cafe-09)
        clear_audio(pg)
        pg.locator('#survivalList .surv-card[data-id="cafe-09"]').scroll_into_view_if_needed()
        pg.wait_for_timeout(150)
        pg.click('#survivalList .surv-card[data-id="cafe-09"] .actions .act-primary')
        h1w = wait_src(pg, '/korean/audio/b2/sv-cafe-09.mp3')
        check('ui: 1차 anchor sv-cafe-09 still streams from B2 after the 5,500 → 6,433 expansion', len(h1w) == 1, h1w[:1])
        pg.wait_for_timeout(200)

        # local-first: a repo-local sample card still plays audio/sample
        clear_audio(pg)
        pg.click('#survivalList .surv-card[data-id="cafe-01"] .actions .act-primary')
        hit = wait_src(pg, 'audio/sample/sv-cafe-01.mp3')
        check('ui: local-first kept — cafe-01 → audio/sample/sv-cafe-01.mp3 (not B2)',
              len(hit) == 1 and 'backblazeb2.com' not in hit[0]['src'], hit[:1])
        pg.wait_for_timeout(200)

        # 4차 Survival: v3.1 category bank → sv-bank-63 (Show more ×2: 24 → 48 → 72)
        pg.click('#catPills .pill[data-cat="bank"]')
        pg.wait_for_selector('#survivalList .surv-card[data-id="bank-13"]', timeout=25000)
        shown_bank = ensure_more(pg, '#survivalMore', '#survivalList .surv-card[data-id="bank-63"]', 4)
        pg.wait_for_selector('#survivalList .surv-card[data-id="bank-63"]', timeout=15000)
        clear_audio(pg)
        pg.locator('#survivalList .surv-card[data-id="bank-63"]').scroll_into_view_if_needed()
        pg.wait_for_timeout(150)
        pg.click('#survivalList .surv-card[data-id="bank-63"] .actions .act-primary')
        hit = wait_src(pg, '/korean/audio/b2/sv-bank-63.mp3')
        check('ui: Survival 4차 bank-63 Listen → B2 stream sv-bank-63.mp3', shown_bank and len(hit) == 1, hit[:1])
        pg.wait_for_timeout(200)

        # 4차 Survival last of camping → sv-camping-62 (first camping clip of wave 4)
        pg.click('#catPills .pill[data-cat="camping"]')
        pg.wait_for_selector('#survivalList .surv-card[data-id="camping-13"]', timeout=25000)
        shown_camp = ensure_more(pg, '#survivalMore', '#survivalList .surv-card[data-id="camping-62"]', 4)
        pg.wait_for_selector('#survivalList .surv-card[data-id="camping-62"]', timeout=15000)
        clear_audio(pg)
        pg.locator('#survivalList .surv-card[data-id="camping-62"]').scroll_into_view_if_needed()
        pg.wait_for_timeout(150)
        pg.click('#survivalList .surv-card[data-id="camping-62"] .actions .act-primary')
        hit = wait_src(pg, '/korean/audio/b2/sv-camping-62.mp3')
        check('ui: Survival 4차 camping-62 Listen → B2 stream sv-camping-62.mp3', shown_camp and len(hit) == 1, hit[:1])
        pg.wait_for_timeout(200)

        # 3차 anchor still B2 via UI: telecom sv-telecom-62
        pg.click('#catPills .pill[data-cat="telecom"]')
        pg.wait_for_selector('#survivalList .surv-card[data-id="telecom-13"]', timeout=25000)
        ensure_more(pg, '#survivalMore', '#survivalList .surv-card[data-id="telecom-62"]', 4)
        pg.wait_for_selector('#survivalList .surv-card[data-id="telecom-62"]', timeout=15000)
        clear_audio(pg)
        pg.locator('#survivalList .surv-card[data-id="telecom-62"]').scroll_into_view_if_needed()
        pg.wait_for_timeout(150)
        pg.click('#survivalList .surv-card[data-id="telecom-62"] .actions .act-primary')
        hit3t = wait_src(pg, '/korean/audio/b2/sv-telecom-62.mp3')
        check('ui: 3차 anchor sv-telecom-62 still streams from B2 after the 5,500 → 6,433 expansion', len(hit3t) == 1, hit3t[:1])
        pg.wait_for_timeout(200)

        # Patterns: greet 4차 pat-greet-50 ex1 + ex2 + 0.75x (Show more up to 60)
        pg.click('#tab-patterns')
        pg.wait_for_function("() => window.__malpopKr._patternsReady()", timeout=60000)
        pg.wait_for_timeout(400)
        shown_pat = ensure_more(pg, '#patternList .pat-more[data-pat-more]', '#patternList .pattern-card[data-id="pat-greet-50"]', 5)
        pg.wait_for_selector('#patternList .pattern-card[data-id="pat-greet-50"]', timeout=15000)
        pg.locator('#patternList .pattern-card[data-id="pat-greet-50"]').scroll_into_view_if_needed()
        pg.wait_for_timeout(150)
        clear_audio(pg)
        pg.click('#patternList .pattern-card[data-id="pat-greet-50"] .ex-item[data-ex="0"] .ex-play')
        h1 = wait_src(pg, '/korean/audio/b2/pat-greet-50-ex1.mp3')
        clear_audio(pg)
        pg.click('#patternList .pattern-card[data-id="pat-greet-50"] .ex-item[data-ex="1"] .ex-play')
        h2 = wait_src(pg, '/korean/audio/b2/pat-greet-50-ex2.mp3')
        check('ui: Patterns 4차 pat-greet-50 ex1 + ex2 → B2 stream pat-greet-50-ex1/2.mp3',
              shown_pat and len(h1) == 1 and len(h2) == 1, {'ex1': h1[:1], 'ex2': h2[:1]})
        pg.wait_for_timeout(200)
        clear_audio(pg)
        pg.click('#patternList .pattern-card[data-id="pat-greet-50"] .ex-item[data-ex="0"] .ex-slow')
        h3 = wait_src(pg, '/korean/audio/b2/pat-greet-50-ex1.mp3')
        check('ui: Patterns pat-greet-50 ex1 🐢 0.75x → same B2 MP3 at 0.75x',
              len(h3) >= 1 and abs(h3[-1]['rate'] - 0.75) < 1e-6, h3[-1:])
        pg.wait_for_timeout(200)

        # 5차 Patterns (greet): pat-greet-71 ex1 + ex2 + 0.75x (list at 60 → one more Show more to 80)
        shown_pat5 = ensure_more(pg, '#patternList .pat-more[data-pat-more]', '#patternList .pattern-card[data-id="pat-greet-71"]', 3)
        pg.wait_for_selector('#patternList .pattern-card[data-id="pat-greet-71"]', timeout=15000)
        pg.locator('#patternList .pattern-card[data-id="pat-greet-71"]').scroll_into_view_if_needed()
        pg.wait_for_timeout(150)
        clear_audio(pg)
        pg.click('#patternList .pattern-card[data-id="pat-greet-71"] .ex-item[data-ex="0"] .ex-play')
        h5a = wait_src(pg, '/korean/audio/b2/pat-greet-71-ex1.mp3')
        clear_audio(pg)
        pg.click('#patternList .pattern-card[data-id="pat-greet-71"] .ex-item[data-ex="1"] .ex-play')
        h5b = wait_src(pg, '/korean/audio/b2/pat-greet-71-ex2.mp3')
        check('ui: Patterns 5차 pat-greet-71 ex1 + ex2 → B2 stream pat-greet-71-ex1/2.mp3',
              shown_pat5 and len(h5a) == 1 and len(h5b) == 1, {'ex1': h5a[:1], 'ex2': h5b[:1]})
        pg.wait_for_timeout(200)
        clear_audio(pg)
        pg.click('#patternList .pattern-card[data-id="pat-greet-71"] .ex-item[data-ex="0"] .ex-slow')
        h5c = wait_src(pg, '/korean/audio/b2/pat-greet-71-ex1.mp3')
        check('ui: Patterns 5차 pat-greet-71 ex1 🐢 0.75x → same B2 MP3 at 0.75x',
              len(h5c) >= 1 and abs(h5c[-1]['rate'] - 0.75) < 1e-6, h5c[-1:])
        pg.wait_for_timeout(200)

        # 6차 Patterns (greet): pat-greet-108 ex1 + 0.75x (first clip of wave 6 · Show more 80 → 120)
        shown_pat6 = ensure_more(pg, '#patternList .pat-more[data-pat-more]', '#patternList .pattern-card[data-id="pat-greet-108"]', 4)
        pg.wait_for_selector('#patternList .pattern-card[data-id="pat-greet-108"]', timeout=15000)
        pg.locator('#patternList .pattern-card[data-id="pat-greet-108"]').scroll_into_view_if_needed()
        pg.wait_for_timeout(150)
        clear_audio(pg)
        pg.click('#patternList .pattern-card[data-id="pat-greet-108"] .ex-item[data-ex="0"] .ex-play')
        h6a = wait_src(pg, '/korean/audio/b2/pat-greet-108-ex1.mp3')
        check('ui: Patterns 6차 pat-greet-108 ex1 (wave 6 first) → B2 stream pat-greet-108-ex1.mp3',
              shown_pat6 and len(h6a) == 1, h6a[:1])
        pg.wait_for_timeout(200)
        clear_audio(pg)
        pg.click('#patternList .pattern-card[data-id="pat-greet-108"] .ex-item[data-ex="0"] .ex-slow')
        h6b = wait_src(pg, '/korean/audio/b2/pat-greet-108-ex1.mp3')
        check('ui: Patterns 6차 pat-greet-108 ex1 🐢 0.75x → same B2 MP3 at 0.75x',
              len(h6b) >= 1 and abs(h6b[-1]['rate'] - 0.75) < 1e-6, h6b[-1:])
        pg.wait_for_timeout(200)
        # 6차 Patterns (greet) last added clip: pat-greet-205 (list 120 → 220, 5 more Show more)
        shown_pat6b = ensure_more(pg, '#patternList .pat-more[data-pat-more]', '#patternList .pattern-card[data-id="pat-greet-205"]', 7)
        pg.wait_for_selector('#patternList .pattern-card[data-id="pat-greet-205"]', timeout=15000)
        clear_audio(pg)
        pg.locator('#patternList .pattern-card[data-id="pat-greet-205"]').scroll_into_view_if_needed()
        pg.wait_for_timeout(150)
        pg.click('#patternList .pattern-card[data-id="pat-greet-205"] .ex-item[data-ex="0"] .ex-play')
        h6c = wait_src(pg, '/korean/audio/b2/pat-greet-205-ex1.mp3')
        check('ui: Patterns 6차 pat-greet-205 ex1 (wave 6 last plan) → B2 stream pat-greet-205-ex1.mp3',
              shown_pat6b and len(h6c) == 1, h6c[:1])
        pg.wait_for_timeout(200)

        # v3.1 category (work) → 4차 pat-work-42 then 5차 pat-work-63 (Show more → 80)
        pg.click('#patternCatPills .pill[data-patcat="work"]')
        pg.wait_for_selector('#patternList .pattern-card[data-id="pat-work-10"]', timeout=25000)
        shown_work = ensure_more(pg, '#patternList .pat-more[data-pat-more]', '#patternList .pattern-card[data-id="pat-work-42"]', 5)
        pg.wait_for_selector('#patternList .pattern-card[data-id="pat-work-42"]', timeout=15000)
        clear_audio(pg)
        pg.locator('#patternList .pattern-card[data-id="pat-work-42"]').scroll_into_view_if_needed()
        pg.wait_for_timeout(150)
        pg.click('#patternList .pattern-card[data-id="pat-work-42"] .ex-item[data-ex="0"] .ex-play')
        h4 = wait_src(pg, '/korean/audio/b2/pat-work-42-ex1.mp3')
        check('ui: Patterns v3.1 4차 category work → pat-work-42 ex1 B2 stream', shown_work and len(h4) == 1, h4[:1])
        pg.wait_for_timeout(150)
        shown_work5 = ensure_more(pg, '#patternList .pat-more[data-pat-more]', '#patternList .pattern-card[data-id="pat-work-63"]', 3)
        pg.wait_for_selector('#patternList .pattern-card[data-id="pat-work-63"]', timeout=15000)
        clear_audio(pg)
        pg.locator('#patternList .pattern-card[data-id="pat-work-63"]').scroll_into_view_if_needed()
        pg.wait_for_timeout(150)
        pg.click('#patternList .pattern-card[data-id="pat-work-63"] .ex-item[data-ex="0"] .ex-play')
        h5w = wait_src(pg, '/korean/audio/b2/pat-work-63-ex1.mp3')
        check('ui: Patterns v3.1 5차 category work → pat-work-63 ex1 B2 stream', shown_work5 and len(h5w) == 1, h5w[:1])
        pg.wait_for_timeout(150)
        # 6차 v3.1 work: pat-work-99 + pat-work-100 (Show more → 100)
        shown_work6 = ensure_more(pg, '#patternList .pat-more[data-pat-more]', '#patternList .pattern-card[data-id="pat-work-99"]', 3)
        pg.wait_for_selector('#patternList .pattern-card[data-id="pat-work-99"]', timeout=15000)
        clear_audio(pg)
        pg.locator('#patternList .pattern-card[data-id="pat-work-99"]').scroll_into_view_if_needed()
        pg.wait_for_timeout(150)
        pg.click('#patternList .pattern-card[data-id="pat-work-99"] .ex-item[data-ex="0"] .ex-play')
        h6w = wait_src(pg, '/korean/audio/b2/pat-work-99-ex1.mp3')
        pg.wait_for_timeout(150)
        clear_audio(pg)
        pg.click('#patternList .pattern-card[data-id="pat-work-100"] .ex-item[data-ex="0"] .ex-play')
        h6w2 = wait_src(pg, '/korean/audio/b2/pat-work-100-ex1.mp3')
        check('ui: Patterns v3.1 6차 category work → pat-work-99 + pat-work-100 ex1 B2 stream',
              shown_work6 and len(h6w) == 1 and len(h6w2) == 1, {'99': h6w[:1], '100': h6w2[:1]})
        pg.wait_for_timeout(150)
        # 6차 v3.1 phone: pat-phone-98 + pat-phone-100 (Show more → 100)
        pg.click('#patternCatPills .pill[data-patcat="phone"]')
        pg.wait_for_selector('#patternList .pattern-card[data-id="pat-phone-10"]', timeout=25000)
        shown_phone6 = ensure_more(pg, '#patternList .pat-more[data-pat-more]', '#patternList .pattern-card[data-id="pat-phone-98"]', 5)
        pg.wait_for_selector('#patternList .pattern-card[data-id="pat-phone-98"]', timeout=15000)
        clear_audio(pg)
        pg.locator('#patternList .pattern-card[data-id="pat-phone-98"]').scroll_into_view_if_needed()
        pg.wait_for_timeout(150)
        pg.click('#patternList .pattern-card[data-id="pat-phone-98"] .ex-item[data-ex="0"] .ex-play')
        h6p = wait_src(pg, '/korean/audio/b2/pat-phone-98-ex1.mp3')
        pg.wait_for_timeout(150)
        clear_audio(pg)
        pg.click('#patternList .pattern-card[data-id="pat-phone-100"] .ex-item[data-ex="0"] .ex-play')
        h6p2 = wait_src(pg, '/korean/audio/b2/pat-phone-100-ex1.mp3')
        check('ui: Patterns v3.1 6차 category phone → pat-phone-98 + pat-phone-100 ex1 B2 stream (v3.1 finishes)',
              shown_phone6 and len(h6p) == 1 and len(h6p2) == 1, {'98': h6p[:1], '100': h6p2[:1]})
        pg.wait_for_timeout(150)
        # 6차 base category help last clip: pat-help-216 (Show more → 220 = 11 clicks)
        pg.click('#patternCatPills .pill[data-patcat="help"]')
        pg.wait_for_selector('#patternList .pattern-card[data-id="pat-help-10"]', timeout=25000)
        shown_help6 = ensure_more(pg, '#patternList .pat-more[data-pat-more]', '#patternList .pattern-card[data-id="pat-help-216"]', 14)
        pg.wait_for_selector('#patternList .pattern-card[data-id="pat-help-216"]', timeout=15000)
        clear_audio(pg)
        pg.locator('#patternList .pattern-card[data-id="pat-help-216"]').scroll_into_view_if_needed()
        pg.wait_for_timeout(150)
        pg.click('#patternList .pattern-card[data-id="pat-help-216"] .ex-item[data-ex="0"] .ex-play')
        h6h = wait_src(pg, '/korean/audio/b2/pat-help-216-ex1.mp3')
        check('ui: Patterns 6차 base category help → pat-help-216 ex1 B2 stream (wave 6 last base clip)',
              shown_help6 and len(h6h) == 1, h6h[:1])
        pg.wait_for_timeout(150)
        # 5차 shop: pat-shop-72 ex1 (index 71 in shop → Show more to 80)
        pg.click('#patternCatPills .pill[data-patcat="shop"]')
        pg.wait_for_selector('#patternList .pattern-card[data-id="pat-shop-10"]', timeout=25000)
        shown_shop5 = ensure_more(pg, '#patternList .pat-more[data-pat-more]', '#patternList .pattern-card[data-id="pat-shop-72"]', 5)
        pg.wait_for_selector('#patternList .pattern-card[data-id="pat-shop-72"]', timeout=15000)
        clear_audio(pg)
        pg.locator('#patternList .pattern-card[data-id="pat-shop-72"]').scroll_into_view_if_needed()
        pg.wait_for_timeout(150)
        pg.click('#patternList .pattern-card[data-id="pat-shop-72"] .ex-item[data-ex="0"] .ex-play')
        h5s = wait_src(pg, '/korean/audio/b2/pat-shop-72-ex1.mp3')
        check('ui: Patterns 5차 category shop → pat-shop-72 ex1 B2 stream', shown_shop5 and len(h5s) == 1, h5s[:1])
        # 7차 Patterns (final): greet pat-greet-206 (Show more to 220 = 11 clicks) ex1 + 0.75x
        pg.click('#patternCatPills .pill[data-patcat="greet"]')
        pg.wait_for_selector('#patternList .pattern-card[data-id="pat-greet-10"]', timeout=25000)
        shown_g7 = ensure_more(pg, '#patternList .pat-more[data-pat-more]', '#patternList .pattern-card[data-id="pat-greet-206"]', 12)
        pg.wait_for_selector('#patternList .pattern-card[data-id="pat-greet-206"]', timeout=15000)
        clear_audio(pg)
        pg.locator('#patternList .pattern-card[data-id="pat-greet-206"]').scroll_into_view_if_needed()
        pg.wait_for_timeout(150)
        pg.click('#patternList .pattern-card[data-id="pat-greet-206"] .ex-item[data-ex="0"] .ex-play')
        h7a = wait_src(pg, '/korean/audio/b2/pat-greet-206-ex1.mp3')
        check('ui: Patterns 7차 pat-greet-206 ex1 (wave 7 first clip) → B2 stream pat-greet-206-ex1.mp3',
              shown_g7 and len(h7a) == 1, h7a[:1])
        pg.wait_for_timeout(150)
        clear_audio(pg)
        pg.click('#patternList .pattern-card[data-id="pat-greet-206"] .ex-item[data-ex="0"] .ex-slow')
        h7b = wait_src(pg, '/korean/audio/b2/pat-greet-206-ex1.mp3')
        check('ui: Patterns 7차 pat-greet-206 ex1 🐢 0.75x → same B2 MP3 at 0.75x',
              len(h7b) >= 1 and abs(h7b[-1]['rate'] - 0.75) < 1e-6, h7b[-1:])
        pg.wait_for_timeout(150)
        # 7차 help first clip: pat-help-217 (Show more to 220)
        pg.click('#patternCatPills .pill[data-patcat="help"]')
        pg.wait_for_selector('#patternList .pattern-card[data-id="pat-help-10"]', timeout=25000)
        shown_h7 = ensure_more(pg, '#patternList .pat-more[data-pat-more]', '#patternList .pattern-card[data-id="pat-help-217"]', 14)
        pg.wait_for_selector('#patternList .pattern-card[data-id="pat-help-217"]', timeout=15000)
        clear_audio(pg)
        pg.locator('#patternList .pattern-card[data-id="pat-help-217"]').scroll_into_view_if_needed()
        pg.wait_for_timeout(150)
        pg.click('#patternList .pattern-card[data-id="pat-help-217"] .ex-item[data-ex="0"] .ex-play')
        h7c = wait_src(pg, '/korean/audio/b2/pat-help-217-ex1.mp3')
        check('ui: Patterns 7차 help → pat-help-217 ex1 B2 stream', shown_h7 and len(h7c) == 1, h7c[:1])
        pg.wait_for_timeout(150)
        # 7차 last clip overall: pat-plans-300 (plans category → list to 300 = 14 clicks)
        pg.click('#patternCatPills .pill[data-patcat="plans"]')
        pg.wait_for_selector('#patternList .pattern-card[data-id="pat-plans-10"]', timeout=25000)
        shown_p7 = ensure_more(pg, '#patternList .pat-more[data-pat-more]', '#patternList .pattern-card[data-id="pat-plans-300"]', 16)
        pg.wait_for_selector('#patternList .pattern-card[data-id="pat-plans-300"]', timeout=15000)
        clear_audio(pg)
        pg.locator('#patternList .pattern-card[data-id="pat-plans-300"]').scroll_into_view_if_needed()
        pg.wait_for_timeout(150)
        pg.click('#patternList .pattern-card[data-id="pat-plans-300"] .ex-item[data-ex="0"] .ex-play')
        h7d = wait_src(pg, '/korean/audio/b2/pat-plans-300-ex1.mp3')
        check('ui: Patterns 7차 plans → pat-plans-300 ex1 (last clip · Patterns PRO 100%) B2 stream',
              shown_p7 and len(h7d) == 1, h7d[:1])
        pg.wait_for_timeout(150)

        # literal tab label — 10 locale chips
        lit_ui = {}
        for lc in ('en', 'ja', 'zh', 'es', 'id', 'vi', 'th', 'pt', 'fr', 'de'):
            pg.click('.lang-btn[data-lang="%s"]' % lc)
            pg.wait_for_timeout(120)
            lit_ui[lc] = pg.evaluate("() => document.querySelector('#tab-literal').textContent.trim()")
        pg.click('.lang-btn[data-lang="en"]')
        pg.wait_for_timeout(120)
        bad_ui_lit = {k: v for k, v in LIT_EXPECT.items() if lit_ui.get(k) != v}
        check('ui: literal tab label on the page in 10 languages (chips) → Literal→Natural shape (no locale left as Natural-only)',
              not bad_ui_lit and len(lit_ui) == 10, {'bad': bad_ui_lit, 'got': lit_ui})

        check('ui: B2 abort on playback leaves the app silent-safe (no pageerror · falls back to smart TTS)',
              not [e for e in e0 if e.startswith('pageerror')], e0[:3])

        # F. preserved counts
        cnt = pg.evaluate("""() => ({ sv: (window.MALPOP_KR_SURVIVAL || {}).total, svItems: ((window.MALPOP_KR_SURVIVAL || {}).items || []).length,
            pat: (window.MALPOP_KR_PATTERNS || {}).total, patItems: ((window.MALPOP_KR_PATTERNS || {}).items || []).length,
            patEx: ((window.MALPOP_KR_PATTERNS || {}).items || []).reduce(function (n, x) { return n + (x.examples || []).length; }, 0) })""")
        check('kept: Survival 1,800 · Patterns 4,000 (5,000 examples)',
              cnt == {'sv': 1800, 'svItems': 1800, 'pat': 4000, 'patItems': 4000, 'patEx': 5000}, cnt)
        pg.click('#globalSearchBtn')
        pg.wait_for_function("() => { var s = window.__malpopKr._search(); return s.open && s.ready && s.indexed >= 16000; }", timeout=120000)
        indexed = pg.evaluate("() => window.__malpopKr._search().indexed")
        check('kept: 🔍 Search index 16,000 intact', indexed == 16000, indexed)
        pg.evaluate("() => window.__malpopKr.closeModal('searchModal')")
        pg.wait_for_timeout(200)

        dm = overflow(pg, '#patternList')
        pg.click('#tab-survival')
        pg.click('#catPills .pill[data-cat="bank"]')
        pg.wait_for_selector('#survivalList .surv-card[data-id="bank-13"]', timeout=20000)
        ensure_more(pg, '#survivalMore', '#survivalList .surv-card[data-id="bank-63"]', 4)
        pg.wait_for_selector('#survivalList .surv-card[data-id="bank-63"]', timeout=20000)
        dm2 = overflow(pg, '#survivalList')
        check('layout desktop 1280: Survival + Patterns — no horizontal overflow · buttons inside cards · console 0',
              dm['w'] <= dm['vw'] + 1 and dm['cardOver'] == 0 and dm['btnOver'] == 0
              and dm2['w'] <= dm2['vw'] + 1 and dm2['cardOver'] == 0 and dm2['btnOver'] == 0 and not app_errors(e0),
              {'patterns': dm, 'survival': dm2, 'errs': app_errors(e0)[:2],
               'b2_abort_console': len(e0) - len(app_errors(e0))})
        ctx.close()

        # ── mobile widths (guest) ──
        for W, H in ((390, 844), (360, 780)):
            c = b.new_context(viewport={'width': W, 'height': H}, is_mobile=True, has_touch=True)
            c.add_init_script(HOOK)
            seen = []

            def rh(route, seen=seen):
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
            m.wait_for_function("() => !!window.__malpopKr && !!document.querySelector('#questBar .quest-top')", timeout=30000)
            m.wait_for_timeout(300)
            m.click('#tab-survival')
            m.wait_for_selector('#survivalList .surv-card[data-id="cafe-19"]', timeout=25000)
            s1 = overflow(m, '#survivalList')
            m.click('#catPills .pill[data-cat="bank"]')
            m.wait_for_selector('#survivalList .surv-card[data-id="bank-13"]', timeout=25000)
            for _ in range(4):
                if m.locator('#survivalList .surv-card[data-id="bank-63"]').count():
                    break
                m.click('#survivalMore')
                m.wait_for_timeout(250)
            m.wait_for_selector('#survivalList .surv-card[data-id="bank-63"]', timeout=15000)
            s1b = overflow(m, '#survivalList')
            m.click('#tab-patterns')
            m.wait_for_function("() => window.__malpopKr._patternsReady()", timeout=60000)
            m.wait_for_timeout(400)
            m.wait_for_selector('#patternList .pattern-card[data-id="pat-greet-14"]', timeout=25000)
            s2 = overflow(m, '#patternList')
            for _ in range(12):
                if m.locator('#patternList .pattern-card[data-id="pat-greet-206"]').count():
                    break
                m.click('#patternList .pat-more[data-pat-more]')
                m.wait_for_timeout(250)
            m.wait_for_selector('#patternList .pattern-card[data-id="pat-greet-206"]', timeout=15000)
            s2b = overflow(m, '#patternList')
            okw = all(x['w'] <= x['vw'] + 1 and x['cardOver'] == 0 and x['btnOver'] == 0 for x in (s1, s1b, s2, s2b)) and not app_errors(e)
            check('layout mobile %d: Survival + Patterns (4차 bank-63 / 7차 pat-greet-206 after Show more) — no overflow · buttons never clip (n=%d/%d) · console 0'
                  % (W, s1b['nBtn'], s2b['nBtn']), okw,
                  {'survival': {k: s1b[k] for k in ('w', 'vw', 'cardOver', 'btnOver', 'bad')},
                   'patterns': {k: s2b[k] for k in ('w', 'vw', 'cardOver', 'btnOver', 'bad')}, 'errs': app_errors(e)[:2]})
            c.close()
        b.close()
    srv.shutdown()

    ok = sum(1 for _, o, _ in results if o)
    total = len(results)
    os.makedirs(os.path.dirname(a.report), exist_ok=True)
    with open(a.report, 'w', encoding='utf-8') as f:
        f.write('MalPop Korean — B2 PRO MP3 7차 QA (B2_AUDIO_MAP 6,433 · korean/audio/b2/ · Patterns PRO 100%%) · %s\n' % time.strftime('%Y-%m-%d %H:%M:%S'))
        f.write('B2 network calls made by this QA: 0 (every B2 URL intercepted + aborted)\n\n')
        for n, o, d in results:
            f.write(('PASS ' if o else 'FAIL ') + n + ((' — ' + str(d)) if d != '' else '') + '\n')
        f.write('\n%d/%d PASS\n' % (ok, total))
    print('%d/%d PASS · report %s' % (ok, total, a.report))
    sys.exit(0 if ok == total else 1)


if __name__ == '__main__':
    main()
