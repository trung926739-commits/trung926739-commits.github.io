"""Dựng "Cẩm nang 1000 Prompt AI" (PDF) và dữ liệu cho trang /camnang/.

  python tools/camnang/build.py            kiểm tra nguồn, ghi dữ liệu web, in PDF bằng Chrome/Edge
  python tools/camnang/build.py --check    chỉ kiểm tra nguồn

Nguồn: tools/camnang/src/NN.txt, mỗi file là một chương 50 prompt:
  # Tên chương | Chapter name
  > Lời dẫn | Lead
  @ Tên mục | Section name        (5 mục, mỗi mục 10 prompt)
  Tên prompt | Prompt title
  Nội dung tiếng Việt (một dòng)
  English text (one line)
"""
import glob, html, json, os, re, subprocess, sys, tempfile, unicodedata
sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
SITE = "https://trungbuilds.id.vn/camnang/"
PDF_NAME = "cam-nang-1000-prompt-ai.pdf"
COLORS = ["#E23D28", "#1D4ED8", "#0A7A55", "#8A2A8C", "#B05A00"]
e = lambda s: html.escape(s, quote=False)


def load():
    chapters, n, errs = [], 0, []
    for f in sorted(glob.glob(os.path.join(HERE, "src", "[0-9][0-9].txt"))):
        ch, buf = None, []
        name = os.path.basename(f)
        for ln, raw in enumerate(open(f, encoding="utf-8").read().split("\n") + [""], 1):
            s = raw.strip()
            if s.startswith("# "):
                vi, en = s[2:].split(" | "); ch = dict(vi=vi, en=en, sections=[]); chapters.append(ch); continue
            if s.startswith("> "):
                ch["lead_vi"], ch["lead_en"] = s[2:].split(" | "); continue
            if s.startswith("@ "):
                vi, en = s[2:].split(" | "); ch["sections"].append(dict(vi=vi, en=en, items=[])); continue
            if s:
                buf.append(s); continue
            if buf:
                if len(buf) != 3 or buf[0].count(" | ") != 1:
                    errs.append(f"{name}:{ln} khối sai dạng: {buf[0][:60]}")
                else:
                    n += 1
                    tv, te = buf[0].split(" | ")
                    ch["sections"][-1]["items"].append(dict(n=n, tv=tv, te=te, vi=buf[1], en=buf[2]))
                buf = []
    return chapters, errs


VI_MARK = re.compile("[ăâđêôơưàảãáạằẳẵắặầẩẫấậèẻẽéẹềểễếệìỉĩíịòỏõóọồổỗốộờởỡớợùủũúụừửữứựỳỷỹýỵ]", re.I)
OK_PUNCT = set(" .,;:?!()[]\"'-/%+|&=<>#_*$@{}°")


def check(chapters, errs, full=True):
    items = [i for c in chapters for s in c["sections"] for i in s["items"]]
    for c in chapters:
        if [len(s["items"]) for s in c["sections"]] != [10] * 5:
            errs.append(f'{c["vi"]}: số prompt mỗi mục {[len(s["items"]) for s in c["sections"]]}')
    if full and len(items) != 1000: errs.append(f"có {len(items)} prompt, cần 1000")
    seen = {}
    for i in items:
        for k in ("tv", "te", "vi", "en"):
            t = i[k]
            if t != unicodedata.normalize("NFC", t): errs.append(f'#{i["n"]} {k}: chưa NFC')
            bad = {ch for ch in t if not (ch.isalnum() or ch in OK_PUNCT) or ord(ch) > 0x1EFF}
            if bad: errs.append(f'#{i["n"]} {k}: ký tự lạ {bad}')
            if "  " in t or re.search(r"\s[,;:?!)\]]|\s\.(?![a-z])", t): errs.append(f'#{i["n"]} {k}: thừa khoảng trắng')
            if t.count("[") != t.count("]") or t.count("(") != t.count(")"): errs.append(f'#{i["n"]} {k}: ngoặc lệch')
        if not VI_MARK.search(i["vi"]): errs.append(f'#{i["n"]} bản Việt không có dấu')
        if len(VI_MARK.findall(i["en"])) > 0: errs.append(f'#{i["n"]} bản Anh lẫn tiếng Việt')
        pv, pe = len(re.findall(r"\[[^\]]+\]", i["vi"])), len(re.findall(r"\[[^\]]+\]", i["en"]))
        if (pv == 0) != (pe == 0): errs.append(f'#{i["n"]} chỗ điền chỉ có ở một bản')
        for k in ("tv", "te", "vi", "en"):
            key = (k, re.sub(r"\W+", " ", i[k].lower()).strip())
            if key in seen: errs.append(f'#{i["n"]} trùng {k} với #{seen[key]}: {i[k][:50]}')
            seen[key] = i["n"]
    return items


ICON = '<svg viewBox="0 0 20 20"><path d="M7 7V4.5A1.5 1.5 0 0 1 8.500 3h7A1.500 1.500 0 0 1 17 4.500v7a1.500 1.500 0 0 1-1.500 1.500H13M4.500 7h7A1.500 1.500 0 0 1 13 8.500v7a1.500 1.500 0 0 1-1.500 1.500h-7A1.500 1.500 0 0 1 3 15.500v-7A1.500 1.500 0 0 1 4.500 7Z"/></svg>'
# chữ có gạch nối hoặc gạch chéo không được ngắt dòng ở giữa, để khi chép không bị tách đôi
nowrap = lambda s: re.sub(r"(?<![^ ])([^ <>]*[-/&?|][^ <>]*)(?![^ ])", r'<span class="nw">\1</span>', s)


def fill(s):
    r = []
    for x in re.split(r'("?\[[^\]]+\])', s):
        if x[:2] == '"[':  # giữ dấu nháy dính với chữ đầu của chỗ điền khi xuống dòng
            a, sp, b = x[1:].partition(" ")
            r.append(f'<span class="nw">"<b>{e(a)}</b></span>' + (f"<b>{sp}{nowrap(e(b))}</b>" if sp else ""))
        else:
            r.append(f"<b>{nowrap(e(x))}</b>" if x[:1] == "[" else nowrap(e(x)))
    return "".join(r)


def grid(only=None):
    """Lưới 1000 ô, mỗi hàng là một chương. Mỗi hàng vẽ bằng một nét liền và màu đặc để PDF nhẹ."""
    r = []
    for k in range(20):
        col = COLORS[k % 5] if only is None else "#fff" if only == k else f"color-mix(in srgb,#fff 22%,{COLORS[only % 5]})"
        r.append(f'<path style="fill:{col}" d="' + "".join(f"M{x*4} {k*4}h3.1v3.1h-3.1z" for x in range(50)) + '"/>')
    return f'<svg class="grid" viewBox="0 0 199.1 79.1">{"".join(r)}</svg>'


def book(chapters, skills):
    A = []
    for c, ch in enumerate(chapters):
        a, b = c * 50 + 1, c * 50 + 50
        secs = "".join(f'<li><a href="#s{c}-{k}"><span>{e(s["vi"])}<i>{e(s["en"])}</i></span><em>{a+k*10:03d}-{a+k*10+9:03d}</em></a></li>' for k, s in enumerate(ch["sections"]))
        A.append(f'<section class="page div" data-k="{c}" style="--c:{COLORS[c%5]}" id="c{c}"><p class="dn">{c+1}</p><h1>{e(ch["vi"])}</h1><p class="den">{e(ch["en"])}</p><p class="dl">{e(ch["lead_vi"])}<br><i>{e(ch["lead_en"])}</i></p><ul>{secs}</ul>{grid(c)}</section>')
        A.append(f'<div class="flow" data-ft="{c+1}. {e(ch["vi"])}" style="--c:{COLORS[c%5]}">')
        for k, s in enumerate(ch["sections"]):
            A.append(f'<h2 class="blk" id="s{c}-{k}">{e(s["vi"])}<i>{e(s["en"])}</i></h2>')
            for i in s["items"]:
                q = f'{SITE}?p={i["n"]}&amp;l='
                A.append(f'<article class="blk" id="p{i["n"]}"><h3><span>{i["n"]:03d}</span>{e(i["tv"])}<i>{e(i["te"])}</i></h3>'
                         f'<a class="cp" href="{q}vi">{ICON}</a><p class="vi">{fill(i["vi"])}</p>'
                         f'<a class="cp" href="{q}en">{ICON}</a><p class="en">{fill(i["en"])}</p></article>')
        A.append("</div>")
    total = sum(len(s["items"]) for c in chapters for s in c["sections"])
    toc = "".join(f'<div class="tc" style="--c:{COLORS[c%5]}"><a class="th" href="#c{c}"><b>{c+1}</b><span>{e(ch["vi"])}<i>{e(ch["en"])}</i></span><em data-pg="c{c}"></em></a>' +
                  "".join(f'<a href="#s{c}-{k}"><span>{e(s["vi"])}</span><em data-pg="s{c}-{k}"></em></a>' for k, s in enumerate(ch["sections"])) + "</div>" for c, ch in enumerate(chapters))
    sk, cats = "", skills["categories"]
    for cid, cname in cats.items():
        rows = "".join(f'<a class="blk sk" href="https://trungbuilds.id.vn/skills/{i["id"]}/"><b>{e(i["title"])}</b><span>{e(i["name"])}</span><i>{e(i["authorName"])}</i></a>' for i in skills["items"] if i["cat"] == cid)
        sk += f'<h2 class="blk skh">{e(cname)}</h2>{rows}'
    tpl = open(os.path.join(HERE, "book.html"), encoding="utf-8").read()
    for k, v in dict(TOTAL=str(total), GRID=grid(), TOC=toc, BODY="".join(A), SKILLS=sk, NSK=str(len(skills["items"])), ICON=ICON).items():
        tpl = tpl.replace("{{" + k + "}}", v)
    return tpl


def chrome():
    for p in (r"C:\Program Files\Google\Chrome\Application\chrome.exe", r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"):
        if os.path.exists(p): return p
    sys.exit("Không thấy Chrome hoặc Edge")


if __name__ == "__main__":
    chapters, errs = load()
    items = check(chapters, errs, full="--partial" not in sys.argv)
    print(len(items), "prompt,", len(chapters), "chương,", len(errs), "lỗi")
    for x in errs[:60]: print(" -", x)
    if "--check" in sys.argv or (errs and "--force" not in sys.argv): sys.exit(1 if errs else 0)
    skills = json.load(open(os.path.join(ROOT, "content", "free-skills.json"), encoding="utf-8"))
    out = os.path.join(ROOT, "camnang")
    data = [dict(vi=c["vi"], en=c["en"], s=[dict(vi=s["vi"], en=s["en"], p=[[i["tv"], i["te"], i["vi"], i["en"]] for i in s["items"]]) for s in c["sections"]]) for c in chapters]
    json.dump(data, open(os.path.join(out, "prompts.json"), "w", encoding="utf-8", newline="\n"), ensure_ascii=False, separators=(",", ":"))
    tmp = tempfile.mkdtemp(prefix="camnang-")
    src = os.path.join(tmp, "book.html")
    open(src, "w", encoding="utf-8").write(book(chapters, skills))
    pdf = os.path.join(tmp, PDF_NAME)
    subprocess.run([chrome(), "--headless=new", "--disable-gpu", f"--user-data-dir={tmp}\\p", "--no-first-run", "--no-pdf-header-footer", "--generate-pdf-document-outline",
                    "--virtual-time-budget=60000", f"--print-to-pdf={pdf}", "file:///" + src.replace("\\", "/")], check=True, timeout=300, stderr=subprocess.DEVNULL)
    os.replace(pdf, os.path.join(out, PDF_NAME)) if os.path.splitdrive(tmp)[0] == os.path.splitdrive(out)[0] else __import__("shutil").move(pdf, os.path.join(out, PDF_NAME))
    print("PDF:", os.path.join("camnang", PDF_NAME), os.path.getsize(os.path.join(out, PDF_NAME)) // 1024, "KB")
