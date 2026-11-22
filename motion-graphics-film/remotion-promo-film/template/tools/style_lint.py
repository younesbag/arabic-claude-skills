# python tools/style_lint.py [--root .] [--min-font 28]
# Style-discipline gate: every colour/type decision must come from src/style.ts (roles), never be invented in a
# shot. Scans src/film/**/*.tsx and **/*.ts for: raw colour literals (#rgb/#rrggbb/#rrggbbaa, rgb()/rgba()/hsl()/
# hsla(), CSS named colours used as a colour value), fontFamily string literals, and numeric fontSize literals
# below --min-font. A line with `// style-ok` is exempt (e.g. a deliberate one-off inside the engine).
# Also FAILs if src/style.ts still exports the neutral scaffold placeholder (STYLE = {...NEUTRAL} / STYLE with
# name: 'UNSET') — i.e. nobody has picked a style yet.
# Exit 1 on any FAIL.
import glob, os, re, sys

NAMED_COLORS = {
    'aliceblue', 'antiquewhite', 'aqua', 'aquamarine', 'azure', 'beige', 'bisque', 'black', 'blanchedalmond',
    'blue', 'blueviolet', 'brown', 'burlywood', 'cadetblue', 'chartreuse', 'chocolate', 'coral', 'cornflowerblue',
    'cornsilk', 'crimson', 'cyan', 'darkblue', 'darkcyan', 'darkgoldenrod', 'darkgray', 'darkgreen', 'darkgrey',
    'darkkhaki', 'darkmagenta', 'darkolivegreen', 'darkorange', 'darkorchid', 'darkred', 'darksalmon',
    'darkseagreen', 'darkslateblue', 'darkslategray', 'darkslategrey', 'darkturquoise', 'darkviolet', 'deeppink',
    'deepskyblue', 'dimgray', 'dimgrey', 'dodgerblue', 'firebrick', 'floralwhite', 'forestgreen', 'fuchsia',
    'gainsboro', 'ghostwhite', 'gold', 'goldenrod', 'gray', 'green', 'greenyellow', 'grey', 'honeydew', 'hotpink',
    'indianred', 'indigo', 'ivory', 'khaki', 'lavender', 'lavenderblush', 'lawngreen', 'lemonchiffon', 'lightblue',
    'lightcoral', 'lightcyan', 'lightgoldenrodyellow', 'lightgray', 'lightgreen', 'lightgrey', 'lightpink',
    'lightsalmon', 'lightseagreen', 'lightskyblue', 'lightslategray', 'lightslategrey', 'lightsteelblue',
    'lightyellow', 'lime', 'limegreen', 'linen', 'magenta', 'maroon', 'mediumaquamarine', 'mediumblue',
    'mediumorchid', 'mediumpurple', 'mediumseagreen', 'mediumslateblue', 'mediumspringgreen', 'mediumturquoise',
    'mediumvioletred', 'midnightblue', 'mintcream', 'mistyrose', 'moccasin', 'navajowhite', 'navy', 'oldlace',
    'olive', 'olivedrab', 'orange', 'orangered', 'orchid', 'palegoldenrod', 'palegreen', 'paleturquoise',
    'palevioletred', 'papayawhip', 'peachpuff', 'peru', 'pink', 'plum', 'powderblue', 'purple', 'rebeccapurple',
    'red', 'rosybrown', 'royalblue', 'saddlebrown', 'salmon', 'sandybrown', 'seagreen', 'seashell', 'sienna',
    'silver', 'skyblue', 'slateblue', 'slategray', 'slategrey', 'snow', 'springgreen', 'steelblue', 'tan', 'teal',
    'thistle', 'tomato', 'turquoise', 'violet', 'wheat', 'white', 'whitesmoke', 'yellow', 'yellowgreen',
}

HEX_RE = re.compile(r'#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b')
FUNC_COLOR_RE = re.compile(r'\b(?:rgb|rgba|hsl|hsla)\s*\(')
COLOR_PROP_STR_RE = re.compile(r"[\w.]*(?:[Cc]olor|[Bb]ackground|[Ff]ill|[Ss]troke|[Ss]hadow|[Bb]order)\w*\s*[:=]\s*[\'\"`]([A-Za-z]+)[\'\"`]")
FONT_FAMILY_RE = re.compile(r'fontFamily\s*:\s*[\'"`]')
FONT_SIZE_RE = re.compile(r'fontSize\s*:\s*[\'"`]?(\d+(?:\.\d+)?)')


def find_files(root):
    out = []
    for pat in ('src/film/**/*.tsx', 'src/film/**/*.ts'):
        out += glob.glob(os.path.join(root, pat), recursive=True)
    return sorted(set(out))


def lint_file(path, min_font, findings):
    with open(path, encoding='utf-8') as f:
        lines = f.readlines()
    for n, line in enumerate(lines, 1):
        if '// style-ok' in line:
            continue
        for m in HEX_RE.finditer(line):
            findings.append(f'{path}:{n}: raw hex colour literal {m.group(0)!r}')
        if FUNC_COLOR_RE.search(line):
            findings.append(f'{path}:{n}: raw functional colour literal (rgb/rgba/hsl/hsla)')
        for m in COLOR_PROP_STR_RE.finditer(line):
            word = m.group(1).lower()
            if word in NAMED_COLORS:
                findings.append(f'{path}:{n}: CSS named colour literal {word!r} used as a colour value')
        if FONT_FAMILY_RE.search(line):
            findings.append(f'{path}:{n}: fontFamily string literal (font must come from src/style.ts)')
        for m in FONT_SIZE_RE.finditer(line):
            size = float(m.group(1))
            if size < min_font:
                findings.append(f'{path}:{n}: fontSize {size:g} below --min-font {min_font}')


def check_style_unset(root):
    path = os.path.join(root, 'src', 'style.ts')
    if not os.path.isfile(path):
        return None, path
    txt = open(path, encoding='utf-8').read()
    m = re.search(r'export\s+const\s+STYLE\b.*?;', txt, re.S)
    if not m:
        return None, path
    block = m.group(0)
    unset = bool(
        re.search(r'\.\.\.NEUTRAL\b', block)
        or re.search(r'=\s*NEUTRAL\b', block)
        or re.search(r"name\s*:\s*['\"]UNSET['\"]", block)
    )
    return unset, path


def main():
    argv = sys.argv[1:]
    root = '.'
    min_font = 28
    if '--root' in argv:
        root = argv[argv.index('--root') + 1]
    if '--min-font' in argv:
        min_font = float(argv[argv.index('--min-font') + 1])

    findings = []
    files = find_files(root)
    for f in files:
        lint_file(f, min_font, findings)
    for line in findings:
        print(line)

    unset, style_path = check_style_unset(root)
    if unset is None:
        print(f'({style_path} not found or STYLE not found in it — scaffold check skipped)')
    elif unset:
        findings.append(f'{style_path}: exported STYLE is still the neutral scaffold placeholder (UNSET) — pick a style')
        print(findings[-1])
    else:
        print(f'{style_path}: STYLE is set (not the neutral placeholder) — OK')

    print(f'\n{len(files)} file(s) scanned under {os.path.join(root, "src/film")}')
    print('PASS' if not findings else f'FAIL ({len(findings)} finding(s))')
    sys.exit(1 if findings else 0)


if __name__ == '__main__':
    main()
