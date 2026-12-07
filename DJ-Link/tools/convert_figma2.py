"""Figma 통합본(11/20~) 화면 디자인 코드(React+Tailwind) → inline-style React(TSX) 변환기.

사용법
  python3 tools/convert_figma2.py manifest   # 이미지로 바꿀 노드 목록(assets_manifest.json) 생성
  python3 tools/convert_figma2.py emit       # assets_map.json 을 읽어 frontend/src/screens/dj/*.tsx 생성

입력: /home/claude/figma2/<화면>.tsx.txt (get_design_context 결과 코드)
"""
import json, os, re, sys

SRC = '/home/claude/figma2'
OUT_DIR = '/home/claude/DJ-Link/frontend/src/screens/dj'
MANIFEST = os.path.join(SRC, 'assets_manifest.json')
ASSET_MAP = os.path.join(SRC, 'assets_map.json')

# 화면 코드 → (원본 파일, 프레임 이름 접두사(묶음 파일일 때), Figma 프레임 id)
SCREENS = {
    '04': ('wrapA', '04 AI', '3861:1084'),
    '05': ('wrapA', '05 AI', '3861:1167'),
    '06': ('06', None, '3861:3679'),
    '06-1': ('06-1', None, '3861:4000'),
    '07': ('07', None, '3861:1286'),
    '09': ('09', None, '3861:1389'),
    '09-1': ('09-1', None, '3861:2126'),
    '09-2': ('wrapB', '09-2', '3861:2308'),
    '09-3': ('wrapA', '09-3', '3861:2454'),
    '09-4': ('09-4', None, '3861:2570'),
    '09-5': ('09-5', None, '3861:2778'),
    '10': ('10', None, '3861:1765'),
    '12': ('wrapB', '12 ', '3861:2003'),
}

# Figma 프레임 크기 (registry.ts 와 같은 값)
FRAME_SIZE = {'04': (1440, 1120), '05': (1440, 1841), '06': (1280, 1939), '06-1': (1280, 1879), '07': (1440, 1668),
              '09': (1440, 1944), '09-1': (1440, 1614), '09-2': (1440, 1351), '09-3': (1440, 1087), '09-4': (1440, 1944),
              '09-5': (1440, 2103), '10': (1440, 1835), '12': (1440, 1810)}

# ---------------------------------------------------------------- Tailwind → style
WEIGHT = {'font-light': 300, 'font-normal': 400, 'font-medium': 500, 'font-bold': 700, 'font-black': 900}
SIMPLE = {
    'absolute': {'position': 'absolute'}, 'relative': {'position': 'relative'},
    'block': {'display': 'block'}, 'flex': {'display': 'flex'}, 'contents': {'display': 'contents'},
    'flex-col': {'flexDirection': 'column'}, 'flex-wrap': {'flexWrap': 'wrap'},
    'items-center': {'alignItems': 'center'}, 'items-start': {'alignItems': 'flex-start'},
    'items-baseline': {'alignItems': 'baseline'}, 'justify-center': {'justifyContent': 'center'},
    'justify-between': {'justifyContent': 'space-between'}, 'justify-end': {'justifyContent': 'flex-end'},
    'shrink-0': {'flexShrink': 0}, 'self-stretch': {'alignSelf': 'stretch'},
    'max-w-none': {'maxWidth': 'none'}, 'min-w-full': {'minWidth': '100%'}, 'min-w-px': {'minWidth': '1px'},
    'inset-0': {'top': 0, 'right': 0, 'bottom': 0, 'left': 0},
    'left-0': {'left': 0}, 'top-0': {'top': 0}, 'right-0': {'right': 0}, 'bottom-0': {'bottom': 0},
    'left-1/2': {'left': '50%'},
    'size-full': {'width': '100%', 'height': '100%'}, 'w-full': {'width': '100%'},
    'h-px': {'height': '1px'}, 'w-px': {'width': '1px'}, 'py-px': {'paddingTop': '1px', 'paddingBottom': '1px'},
    'mb-0': {'marginBottom': 0},
    'overflow-clip': {'overflow': 'hidden'}, 'overflow-hidden': {'overflow': 'hidden'},
    'whitespace-nowrap': {'whiteSpace': 'nowrap'}, 'whitespace-pre': {'whiteSpace': 'pre'},
    'whitespace-pre-wrap': {'whiteSpace': 'pre-wrap'},
    'text-center': {'textAlign': 'center'}, 'text-left': {'textAlign': 'left'},
    'text-ellipsis': {'textOverflow': 'ellipsis'},
    'text-white': {'color': '#fff'}, 'text-black': {'color': '#000'}, 'bg-white': {'backgroundColor': '#fff'},
    'cursor-pointer': {'cursor': 'pointer'}, 'opacity-45': {'opacity': 0.45},
}
IGNORE = {'content-stretch', 'content-start', 'border-solid', 'mask-alpha', 'mask-intersect', 'mask-no-clip', 'mask-no-repeat'}
SIDE = {'pl': 'paddingLeft', 'pr': 'paddingRight', 'pt': 'paddingTop', 'pb': 'paddingBottom'}


def val(v):
    v = v.replace('_', ' ')
    if re.fullmatch(r'-?\d+(\.\d+)?', v):
        return v + 'px' if v != '0' else 0
    return v


def camel(p):
    return re.sub(r'-(\w)', lambda m: m.group(1).upper(), p)


def tw(cls):
    s, grad, tf = {}, {}, []
    border = None  # 어떤 변에 테두리가 있는지
    for k in cls.split():
        if k in SIMPLE:
            s.update(SIMPLE[k]); continue
        if k in IGNORE or k.startswith('font-[') or k.startswith('[word-break'):
            if k.startswith('[word-break'):
                s['wordBreak'] = 'break-word'
            continue
        if k in WEIGHT:
            s['fontWeight'] = WEIGHT[k]; continue
        if k == 'border':
            border = border or set(); border |= {'all'}; s.setdefault('_bw', '1px'); continue
        if k == 'border-2':
            border = border or set(); border |= {'all'}; s['_bw'] = '2px'; continue
        if k in ('border-b', 'border-t', 'border-r', 'border-l'):
            border = border or set(); border |= {k[-1]}; continue
        if k == '-translate-x-1/2':
            tf.append('translateX(-50%)'); continue
        if k == 'translate-y-full':
            tf.append('translateY(100%)'); continue
        if k == 'bg-gradient-to-r':
            grad['dir'] = '90deg'; continue
        if k.startswith('[') and k.endswith(']'):
            p, v = k[1:-1].split(':', 1)
            s[camel(p)] = v.replace('_', ' '); continue
        m = re.fullmatch(r'(-?)([a-z-]+)-\[(.+)\]', k)
        if not m:
            raise ValueError('unknown token ' + k)
        neg, key, raw = m.groups()
        v = val(raw)
        if neg and isinstance(v, str):
            v = '-' + v
        if key in ('left', 'top', 'right', 'bottom'):
            s[key] = v
        elif key == 'w': s['width'] = v
        elif key == 'h': s['height'] = v
        elif key == 'size': s.update(width=v, height=v)
        elif key == 'inset':
            parts = raw.split('_')
            if len(parts) == 1: parts *= 4
            elif len(parts) == 2: parts = parts * 2
            elif len(parts) == 3: parts = parts + [parts[1]]
            for side, pv in zip(('top', 'right', 'bottom', 'left'), parts):
                s[side] = val(pv)
        elif key == 'gap': s['gap'] = v
        elif key == 'rounded': s['borderRadius'] = v
        elif key == 'rounded-tl': s['borderTopLeftRadius'] = v
        elif key == 'rounded-tr': s['borderTopRightRadius'] = v
        elif key == 'leading': s['lineHeight'] = raw if re.fullmatch(r'\d+(\.\d+)?', raw) else v  # 단위 없는 값은 배수
        elif key == 'tracking': s['letterSpacing'] = v
        elif key == 'p': s['padding'] = v
        elif key == 'px': s.update(paddingLeft=v, paddingRight=v)
        elif key == 'py': s.update(paddingTop=v, paddingBottom=v)
        elif key in SIDE: s[SIDE[key]] = v
        elif key == 'shadow': s['boxShadow'] = v
        elif key == 'flex': s['flex'] = v
        elif key == 'blur': s['filter'] = f'blur({v})'
        elif key == 'from': grad['from'] = v
        elif key == 'via': grad['via'] = v
        elif key == 'to': grad['to'] = v
        elif key == 'bg':
            if str(v).startswith('url('): s['backgroundImage'] = v
            else: s['backgroundColor'] = v
        elif key == 'text':
            if isinstance(v, str) and v.endswith('px'): s['fontSize'] = v
            else: s['color'] = v
        elif key == 'border':
            border = border or set()
            if isinstance(v, str) and v.endswith('px'): s['_bw'] = v; border |= {'all'}
            else: s['borderColor'] = v
        elif key in ('mask-position', 'mask-size'):
            s['WebkitMask' + ('Position' if key.endswith('position') else 'Size')] = v
            s['mask' + ('Position' if key.endswith('position') else 'Size')] = v
        else:
            raise ValueError('unknown ' + k)
    bw = s.pop('_bw', '1px')
    if border:
        s['borderStyle'] = 'solid'
        if 'all' in border:
            s['borderWidth'] = bw
        else:
            s['borderWidth'] = 0
            for b in border:
                s[{'b': 'borderBottomWidth', 't': 'borderTopWidth', 'r': 'borderRightWidth', 'l': 'borderLeftWidth'}[b]] = bw
    if grad:
        stops = [grad.get('from')] + ([grad['via']] if 'via' in grad else []) + [grad.get('to')]
        s['backgroundImage'] = f"linear-gradient({grad.get('dir', '180deg')}, {', '.join(x for x in stops if x)})"
    if tf:
        s['transform'] = ' '.join(tf)
    return s


# ---------------------------------------------------------------- 아주 작은 JSX 파서
TAG = re.compile(r'<(/?)([A-Za-z][\w.]*)((?:\s+[\w-]+(?:=(?:"[^"]*"|\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\}))?)*)\s*(/?)>')
ATTR = re.compile(r'([\w-]+)(?:=("[^"]*"|\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\}))?')


class El:
    def __init__(self, tag, attrs):
        self.tag, self.attrs, self.kids, self.parent = tag, attrs, [], None

    @property
    def nid(self):
        return (self.attrs.get('data-node-id') or '"').strip('"') or None

    @property
    def name(self):
        return (self.attrs.get('data-name') or '"').strip('"')


def parse(jsx):
    root = El('#root', {})
    cur = root
    pos = 0
    for m in TAG.finditer(jsx):
        text = jsx[pos:m.start()]
        if text.strip():
            cur.kids.append(text.strip())
        pos = m.end()
        close, tag, attrs, selfclose = m.groups()
        if close:
            assert cur.tag == tag, (cur.tag, tag, jsx[m.start() - 80:m.start() + 20])
            cur = cur.parent
            continue
        el = El(tag, {a.group(1): a.group(2) for a in ATTR.finditer(attrs)})
        el.parent = cur
        cur.kids.append(el)
        if not selfclose:
            cur = el
    return root


def has_text(el):
    for k in el.kids:
        if isinstance(k, str):
            return True
        if k.tag in ('p', 'span', 'button', 'input') or has_text(k):
            return True
    return False


def has_img(el):
    return any(not isinstance(k, str) and (k.tag == 'img' or has_img(k)) for k in el.kids)


def cls_of(el):
    c = el.attrs.get('className')
    if not c:
        return ''
    if c.startswith('{'):
        m = re.search(r'"([^"]*)"', c)
        return m.group(1) if m else ''
    return c.strip('"')


def num(v):
    if isinstance(v, (int, float)):
        return float(v)
    m = re.fullmatch(r'(-?\d+(?:\.\d+)?)px', str(v))
    return float(m.group(1)) if m else None


def split_source(name, prefix):
    """원본 코드에서 (헬퍼 함수들, 화면 루트 El) 반환"""
    code = open(os.path.join(SRC, name + '.tsx.txt')).read()
    consts = dict(re.findall(r'const (\w+) = "([^"]+)";', code))
    helpers = {}
    for m in re.finditer(r'^function (\w+)\((.*?)\) \{\n  return \(\n(.*?)\n  \);\n\}', code, re.M | re.S):
        helpers[m.group(1)] = (m.group(2), parse(m.group(3)).kids[0])
    main = re.search(r'export default function \w+\(\) \{\n  return \(\n(.*)\n  \);\n\}', code, re.S).group(1)
    tree = parse(main).kids[0]
    if prefix:
        tree = next(k for k in tree.kids if not isinstance(k, str) and k.name.startswith(prefix))
    return consts, helpers, tree


def walk(el, fn, depth=0):
    fn(el, depth)
    for k in el.kids:
        if not isinstance(k, str):
            walk(k, fn, depth + 1)


def collapse_targets(root, alive):
    """텍스트 없이 이미지만 있는 가장 바깥 노드 → 통째로 이미지 하나로 렌더"""
    targets = []

    def visit(el):
        if el is not root and el.nid and has_img(el) and not has_text(el) and not el.name.startswith('→'):
            targets.append(el)
            el.collapse = True
            return
        for k in el.kids:
            if not isinstance(k, str):
                visit(k)
    visit(root)
    return targets


def abs_pos(el, root):
    """루트 기준 절대 좌표 (left/top 으로만 놓인 경우만)"""
    x = y = 0.0
    e = el
    while e is not root and e is not None:
        st = tw(cls_of(e))
        lx, ty = num(st.get('left', 0) if st.get('position') == 'absolute' else None), num(st.get('top', 0) if st.get('position') == 'absolute' else None)
        if lx is None or ty is None:
            return None
        x += lx; y += ty
        e = e.parent
    return round(x, 1), round(y, 1)


def size_of(el):
    st = tw(cls_of(el))
    return num(st.get('width')), num(st.get('height'))


# ---------------------------------------------------------------- manifest
def build_manifest():
    entries = []
    for code, (src, prefix, fid) in SCREENS.items():
        consts, helpers, tree = split_source(src, prefix)
        wrapped = prefix is not None
        for hname, (_, hroot) in helpers.items():
            for t in collapse_targets(hroot, True):
                entries.append({'key': 'id:' + t.nid, 'id': t.nid, 'name': t.name})
        for t in collapse_targets(tree, True):
            dead = wrapped and (t.nid.startswith('3979:') or t.nid.startswith('I3979:'))
            if dead:
                p = abs_pos(t, tree)
                w, h = size_of(t)
                entries.append({'key': f'pos:{code}:{p}:{w}x{h}:{t.name}', 'frame': fid, 'pos': p, 'w': w, 'h': h, 'name': t.name})
            else:
                entries.append({'key': 'id:' + t.nid, 'id': t.nid, 'name': t.name})
    uniq = {e['key']: e for e in entries}
    json.dump(list(uniq.values()), open(MANIFEST, 'w'), ensure_ascii=False, indent=0)
    print('manifest', len(uniq), 'entries;', sum(1 for e in uniq.values() if 'pos' in e), 'by position;',
          sum(1 for e in uniq.values() if 'pos' in e and e['pos'] is None), 'unresolved')


# ---------------------------------------------------------------- emit
LAYOUT_KEYS = {'position', 'left', 'top', 'right', 'bottom', 'width', 'height', 'transform', 'flex', 'flexShrink',
               'alignSelf', 'marginBottom', 'minWidth', 'zIndex'}
DEST_OK = {'00', '00-1', '01', '01-1', '01-2', '01-3', '02', '03', '03-1', '03-2', '04', '05', '06', '06-1', '07',
           '09', '09-1', '09-2', '09-3', '09-4', '09-5', '10', '12'}


def js(v):
    return json.dumps(v, ensure_ascii=False)


def style_js(s):
    return '{' + ', '.join(f'{k}: {js(v)}' for k, v in s.items()) + '}'


class Emitter:
    def __init__(self, code, amap, wrapped, tree):
        self.code, self.amap, self.wrapped, self.tree = code, amap, wrapped, tree
        self.imports = {}

    def asset(self, el):
        key = None
        if el.nid and not (self.wrapped and (el.nid.startswith('3979:') or el.nid.startswith('I3979:'))):
            key = 'id:' + el.nid
        else:
            p = abs_pos(el, self.tree)
            w, h = size_of(el)
            key = f'pos:{self.code}:{p}:{w}x{h}:{el.name}'
        a = self.amap.get(key)
        if not a:
            return None
        var = 'a_' + re.sub(r'\W', '_', a['file'].rsplit('.', 1)[0])
        self.imports[var] = a['file']
        return var, a

    def el(self, el, ind):
        sp = '  ' * ind
        if getattr(el, 'collapse', False):
            res = self.asset(el)
            st = {k: v for k, v in tw(cls_of(el)).items() if k in LAYOUT_KEYS}
            if not res:
                return f'{sp}{{/* 누락된 이미지: {el.name} */}}'
            var, a = res
            if 'width' not in st and 'right' not in st:
                st['width'] = f"{a['w']}px"
            if 'height' not in st and 'bottom' not in st:
                st['height'] = f"{a['h']}px"
            st.setdefault('position', 'relative')
            return f'{sp}<img alt="" src={{{var}}} draggable={{false}} style={{{style_js({**st, "display": "block", "maxWidth": "none"})}}} />'
        name = el.name
        st = tw(cls_of(el))
        if name.startswith('→') or name.startswith('[접수처]'):
            m = re.match(r'→ (\S+)', name)
            dest = m.group(1) if m else ''
            href = el.attrs.get('href')
            pos = {k: v for k, v in st.items() if k in LAYOUT_KEYS}
            if href:
                return f'{sp}<Hot href={href} style={{{style_js(pos)}}} />'
            if dest in DEST_OK:
                return f'{sp}<Hot to="{dest}" style={{{style_js(pos)}}} />'
            return f'{sp}<Hot note="{dest}" style={{{style_js(pos)}}} />'
        tag = el.tag
        if tag in ('button', 'a'):
            tag = 'div'
        attrs = []
        extra = el.attrs.get('style')
        if extra:
            # maskImage: `url("${imgGroup1}")` → 이 경우는 상위 노드가 이미지로 바뀌어 여기 오지 않음
            pass
        if tag[0].isupper():  # 헬퍼 컴포넌트 사용 (className → style)
            attrs.append(f'style={{{style_js(st)}}}')
            for k, v in el.attrs.items():
                if k not in ('className', 'data-node-id', 'data-name'):
                    attrs.append(f'{k}={v}')
            return f'{sp}<{tag} {" ".join(attrs)} />'
        if el.attrs.get('className', '').startswith('{className'):
            attrs.append(f'style={{style || {style_js(st)}}}')
        elif st:
            attrs.append(f'style={{{style_js(st)}}}')
        if tag == 'img':
            return f'{sp}{{/* 이미지 누락 */}}'
        kids = el.kids
        if not kids:
            return f'{sp}<{tag} {" ".join(attrs)} />'
        inner = []
        for k in kids:
            if isinstance(k, str):
                inner.append(sp + '  ' + k)
            else:
                inner.append(self.el(k, ind + 1))
        return f'{sp}<{tag} {" ".join(attrs)}>\n' + '\n'.join(inner) + f'\n{sp}</{tag}>'


def emit():
    amap = json.load(open(ASSET_MAP))
    os.makedirs(OUT_DIR, exist_ok=True)
    index = []
    for code, (src, prefix, fid) in SCREENS.items():
        consts, helpers, tree = split_source(src, prefix)
        for _, (_, hroot) in helpers.items():
            collapse_targets(hroot, True)
        collapse_targets(tree, True)
        em = Emitter(code, amap, prefix is not None, tree)
        st = tw(cls_of(tree))
        w, h = FRAME_SIZE[code]
        helper_src = []
        for hname, (params, hroot) in helpers.items():
            if f'<{hname}' not in open(os.path.join(SRC, src + '.tsx.txt')).read().split('export default')[1]:
                continue
            body = em.el(hroot, 2)
            helper_src.append(f'function {hname}({{ style }}: {{ style?: CSSProperties }}) {{\n  return (\n{body}\n  );\n}}\n')
        root_st = {k: v for k, v in st.items() if k not in ('position', 'left', 'top', 'width', 'height', 'right', 'bottom')}
        kids = '\n'.join(em.el(k, 3) if not isinstance(k, str) else '      ' + k for k in tree.kids)
        comp = 'Dj' + code.replace('-', '_')
        imports = '\n'.join(f"import {v} from '../../assets/dj/{f}';" for v, f in sorted(em.imports.items()))
        body = (
            f"// 자동 생성: tools/convert_figma2.py 가 Figma 통합본 '{code}' 프레임({fid})을 변환한 파일. 직접 고치지 말고 변환기를 다시 돌릴 것.\n"
            f"import {{ CSSProperties }} from 'react';\nimport {{ Hot }} from './Hot';\n{imports}\n\n"
            + '\n'.join(helper_src) +
            f"\nexport const SIZE = {{ w: {int(w)}, h: {int(h) if h else 0} }};\n\n"
            f"export default function {comp}() {{\n  return (\n    <div style={{{style_js({**root_st, 'position': 'relative', 'width': w, 'height': h})}}}>\n{kids}\n    </div>\n  );\n}}\n"
        )
        fn = os.path.join(OUT_DIR, f'S{code.replace("-", "_")}.tsx')
        open(fn, 'w').write(body)
        index.append((code, comp, fn, len(em.imports)))
    for c in index:
        print(c[0], os.path.basename(c[2]), 'assets', c[3])


if __name__ == '__main__':
    {'manifest': build_manifest, 'emit': emit}[sys.argv[1]]()
