"""Kiểm tra copy trong PDF: lấy chữ bằng PDFium (bộ đọc PDF của Chrome và Edge), so từng ký tự với nguồn.
Cần gói pypdfium2:  python tools/camnang/verify.py [--partial]"""
import os, re, sys
import pypdfium2 as pdfium
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build
chapters, errs = build.load()
items = build.check(chapters, errs, full="--partial" not in sys.argv)
doc = pdfium.PdfDocument(os.path.join(build.ROOT, "camnang", build.PDF_NAME))
pages = []
for p in range(len(doc)):
    t = doc[p].get_textpage().get_text_range()
    # xuống dòng ở cuối mỗi hàng chữ là thứ duy nhất được phép khác nguồn
    pages.append(re.sub(r" ?\r?\n", " ", t))
ok, bad, cur = 0, [], 0
for i in items:
    for lang in ("vi", "en"):
        hit = next((p for p in list(range(cur, len(pages))) if i[lang] in pages[p]), None)
        if hit is None: bad.append((i["n"], lang, i[lang][:50]))
        else:
            ok += 1; cur = hit
            t, a = pages[hit], pages[hit].index(i[lang])
            before, after = t[:a].rstrip(" ")[-1:], t[a + len(i[lang]):].lstrip(" ")[:1]
            if t[a - 1:a] not in (" ", ""): bad.append((i["n"], lang, "dính trước: " + t[a - 5:a]))
print(f"{len(doc)} trang; copy đúng từng ký tự: {ok}/{len(items) * 2} khối")
for b in bad[:30]: print(" -", *b)
sys.exit(bool(bad))
