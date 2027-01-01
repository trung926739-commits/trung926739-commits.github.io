#!/usr/bin/env python3
"""Tạo trang chi tiết cho từng skill: skills/<id>/index.html

Chạy lại mỗi khi sửa content/free-skills.json:
    python3 tools/build_skill_pages.py
"""
import html
import json
import pathlib
import shutil

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = json.loads((ROOT / "content/free-skills.json").read_text(encoding="utf-8"))
OUT = ROOT / "skills"
VER = "40"

VENDOR = {
    "anthropic": "Anthropic · Claude",
    "openai": "OpenAI · ChatGPT Codex",
    "google": "Google · Gemini",
    "community": "Cộng đồng",
}
TARGETS = {"claude": ("Claude Code", "~/.claude/skills"), "codex": ("Codex", "~/.codex/skills")}
e = html.escape


def num(n):
    return f"{n:,}".replace(",", ".")


def install_prompt(it, target):
    tool, folder = TARGETS[target]
    lic = it["license"] or "xem trong repo"
    return (
        f'Cài giúp tôi skill mã nguồn mở "{it["name"]}" cho {tool} '
        f'({it["authorName"]}, giấy phép {lic}).\n'
        f'Nguồn: {it["url"]}\n\n'
        f"Làm theo thứ tự:\n"
        f"1. Chỉ tải thư mục ở đường dẫn trên (thư mục có file SKILL.md). Không tải cả kho, "
        f"không chạy script nào trong lúc cài.\n"
        f'2. Lưu vào {folder}/{it["name"]}/ và giữ nguyên các file đi kèm.\n'
        f"3. Đọc SKILL.md rồi tóm tắt cho tôi bằng tiếng Việt: skill dùng để làm gì, "
        f"gọi nó ra thế nào, có cần cài thêm gì không.\n\n"
        f"Nếu không tải được, hãy báo lỗi và dừng lại, đừng tự viết một skill khác thay thế."
    )


def page(it, related):
    cat = DATA["categories"][it["cat"]]
    lic = e(it["license"]) if it["license"] else f'<a href="{e(it["skillMd"])}" target="_blank" rel="noopener">Theo từng skill</a>'
    more = it["fileCount"] - len(it["files"])
    files = "".join(f"<li><code>{e(f)}</code></li>" for f in it["files"])
    if more > 0:
        files += f'<li class="more">và {more} file khác trong <a href="{e(it["url"])}" target="_blank" rel="noopener">thư mục gốc</a></li>'
    prompts = "".join(
        f'<pre class="sd-prompt" data-target="{k}"{"" if k == "claude" else " hidden"}>{e(install_prompt(it, k))}</pre>'
        for k in TARGETS
    )
    prep = "".join(f"<li>{e(x)}</li>" for x in it["prep"])
    notes = "".join(f"<li>{e(x)}</li>" for x in it["notes"])
    rel = "".join(
        f'<a class="sd-rel" href="../{e(r["id"])}/"><span>{e(VENDOR[r["vendor"]])}</span><b>{e(r["title"])}</b><small>{e(r["desc"])}</small></a>'
        for r in related
    )
    desc_meta = e(f'{it["title"]}: {it["desc"]} Skill miễn phí của {it["authorName"]}.')
    return f"""<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{e(it["title"])} · Skill miễn phí · Nguyễn Minh Trung</title>
  <meta name="description" content="{desc_meta}">
  <meta name="theme-color" content="#050a12">
  <link rel="canonical" href="https://trungbuilds.id.vn/skills/{e(it["id"])}/">
  <link rel="icon" type="image/png" sizes="48x48" href="../../img/favicon.png">
  <meta property="og:type" content="article">
  <meta property="og:title" content="{e(it["title"])} · skill AI miễn phí">
  <meta property="og:description" content="{desc_meta}">
  <meta property="og:image" content="https://trungbuilds.id.vn/img/og.jpg?v=2">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:site_name" content="Trung Builds">
  <meta property="og:locale" content="vi_VN">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../../css/style.css?v={VER}">
</head>
<body class="skills-page">
  <canvas id="bg" aria-hidden="true"></canvas>
  <nav aria-label="Chính">
    <div class="wrap">
      <a class="brand" href="../../"><img class="mono" src="../../img/logo.png" width="34" height="34" alt=""><span id="brandName">Nguyễn Minh Trung</span></a>
      <ul class="menu" id="menu">
        <li><a href="../../#about">Giới thiệu</a></li>
        <li><a href="../../#projects">Dự án</a></li>
        <li><a href="../../cong-cu-ai/">Công cụ AI</a></li>
        <li><a href="../" aria-current="page">Skill miễn phí</a></li>
        <li><a href="../../ai-templates/">AI Templates</a></li>
        <li><a href="../../camnang/">Cẩm nang</a></li>
      </ul>
      <div class="tools">
        <a class="btn pri sm navcta" href="../../#contact">Liên hệ</a>
        <button class="burger" id="burger" aria-label="Mở menu" aria-expanded="false" aria-controls="menu">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        </button>
      </div>
    </div>
  </nav>

  <main class="band sd">
    <div class="wrap">
      <a class="sd-back" href="../"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5"/></svg>Tất cả skill miễn phí</a>
      <div class="sd-grid">
        <div class="sd-body">
          <header class="sd-head">
            <p class="sd-cat">{e(cat)}</p>
            <h1>{e(it["title"])}</h1>
            <p class="sd-lead">{e(it["desc"])}</p>
            <div class="sd-tags"><span class="sd-free">Miễn phí</span><span>Skill <code>{e(it["name"])}</code></span><span class="sk-v {e(it["vendor"])}">{e(VENDOR[it["vendor"]])}</span><span>Dùng với Claude Code, Codex</span></div>
          </header>

          <section class="sd-box" aria-labelledby="h-prompt">
            <div class="sd-box-head">
              <h2 id="h-prompt">Prompt cài</h2>
              <div class="sd-tabs" role="group" aria-label="Cài cho">
                <button type="button" data-t="claude" aria-pressed="true">Claude Code</button>
                <button type="button" data-t="codex" aria-pressed="false">Codex</button>
              </div>
            </div>
            {prompts}
            <div class="sd-box-foot"><span>Chép rồi dán vào cuộc trò chuyện với trợ lý.</span><button type="button" class="btn pri sm sd-copy">Chép prompt</button></div>
          </section>
          <p class="sd-warn">Skill do bên thứ ba viết. Nên xem qua <a href="{e(it["skillMd"])}" target="_blank" rel="noopener">SKILL.md</a> trước khi cho AI làm việc với dữ liệu quan trọng.</p>

          <section class="sd-sec" aria-labelledby="h-prep">
            <h2 id="h-prep">Cần chuẩn bị</h2>
            <ul class="sd-list">{prep}</ul>
          </section>

          <section class="sd-sec" aria-labelledby="h-notes">
            <h2 id="h-notes">Lưu ý</h2>
            <ul class="sd-list note">{notes}</ul>
          </section>

          <section class="sd-sec" aria-labelledby="h-orig">
            <h2 id="h-orig">Tác giả mô tả skill này</h2>
            <div class="sd-quote">
              <blockquote lang="en"><p>{e(it["origDesc"])}</p><footer>Bản gốc, trích từ <a href="{e(it["skillMd"])}" target="_blank" rel="noopener">SKILL.md</a> của {e(it["authorName"])}</footer></blockquote>
              <div class="sd-vi"><p class="sd-vi-lab">Bản dịch tiếng Việt</p><p>{e(it["origDescVi"])}</p></div>
            </div>
          </section>

          <section class="sd-sec" aria-labelledby="h-files">
            <h2 id="h-files">Trong thư mục skill có gì</h2>
            <p class="sd-sub">{it["fileCount"]} file. AI đọc SKILL.md trước, các file còn lại là hướng dẫn phụ, mẫu hoặc script đi kèm.</p>
            <ul class="sd-files">{files}</ul>
          </section>

          <section class="sd-sec" aria-labelledby="h-manual">
            <h2 id="h-manual">Tự cài bằng tay</h2>
            <ol class="sd-steps">
              <li>Mở <a href="{e(it["url"])}" target="_blank" rel="noopener">thư mục skill trên GitHub</a> và tải toàn bộ thư mục đó về máy.</li>
              <li>Chép thư mục vào <code>~/.claude/skills/{e(it["name"])}/</code> nếu dùng Claude Code, hoặc <code>~/.codex/skills/{e(it["name"])}/</code> nếu dùng Codex.</li>
              <li>Mở phiên làm việc mới. Trợ lý sẽ tự dùng skill khi yêu cầu của bạn khớp với mô tả.</li>
            </ol>
          </section>
        </div>

        <aside class="sd-side" aria-label="Thông tin skill">
          <div class="sd-card">
            <p class="sd-price">Miễn phí</p>
            <dl>
              <div><dt>Loại</dt><dd>Skill mã nguồn mở</dd></div>
              <div><dt>Nguồn</dt><dd>{e(VENDOR[it["vendor"]])}</dd></div>
              <div><dt>Tác giả</dt><dd><a href="https://github.com/{e(it["author"])}" target="_blank" rel="noopener">{e(it["authorName"])}</a></dd></div>
              <div><dt>Giấy phép</dt><dd>{lic}</dd></div>
              <div><dt>Sao GitHub (cả kho)</dt><dd><a class="sk-stars" href="https://github.com/{e(it["repo"])}/stargazers" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z"/></svg><b>{num(it["stars"])}</b></a></dd></div>
              <div><dt>Kho mã</dt><dd><code>{e(it["repo"])}</code></dd></div>
            </dl>
            <button type="button" class="btn pri sd-copy">Chép prompt cài</button>
            <a class="btn sec" href="{e(it["url"])}" target="_blank" rel="noopener">Mã nguồn trên GitHub</a>
            <p class="sd-date">Số sao lấy từ GitHub API ngày {e("/".join(reversed(DATA["updated"].split("-"))))}.</p>
          </div>
        </aside>
      </div>

      <section class="sd-sec sd-related" aria-labelledby="h-rel">
        <h2 id="h-rel">Skill cùng chủ đề</h2>
        <div class="sd-rels">{rel}</div>
      </section>
    </div>
  </main>

  <footer>
    <div class="wrap"><span>© 2026 Nguyễn Minh Trung · TP. Hồ Chí Minh</span><a href="../">Tất cả skill miễn phí</a></div>
  </footer>

  <script src="../../js/bg.js?v={VER}"></script>
  <script src="../../js/skill-page.js?v={VER}"></script>
</body>
</html>
"""


def main():
    items = DATA["items"]
    # Xoá trang cũ (thư mục con của skills/) để không còn trang của skill đã bỏ
    for d in OUT.iterdir():
        if d.is_dir():
            shutil.rmtree(d)
    for i, it in enumerate(items):
        same = [x for x in items if x["cat"] == it["cat"] and x["id"] != it["id"]]
        # lấy 3 skill gần nhất trong danh sách, ưu tiên khác tác giả để đa dạng
        same.sort(key=lambda x: (x["author"] == it["author"], abs(items.index(x) - i)))
        d = OUT / it["id"]
        d.mkdir(parents=True, exist_ok=True)
        (d / "index.html").write_text(page(it, same[:3]), encoding="utf-8")
    print(f"Đã tạo {len(items)} trang chi tiết trong skills/")


if __name__ == "__main__":
    main()
