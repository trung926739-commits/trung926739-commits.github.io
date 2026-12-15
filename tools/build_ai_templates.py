#!/usr/bin/env python3
"""Dựng dữ liệu cho trang /ai-templates/ từ kho davila7/claude-code-templates (MIT).

Cách chạy:
  git clone --depth 1 https://github.com/davila7/claude-code-templates /tmp/cct
  python3 tools/build_ai_templates.py /tmp/cct

Tạo ra:
  ai-templates/data/index.json      danh sách mọi thành phần (bản gọn cho lưới thẻ)
  ai-templates/data/trending.json   thịnh hành tuần + số liệu tổng
  ai-templates/data/c/<loại>/<đường dẫn>.json   chi tiết từng thành phần
  ai-templates/data/jobs.json       việc làm có nhắc tới Claude Code
"""
import json, os, re, shutil, subprocess, sys

SRC = sys.argv[1] if len(sys.argv) > 1 else "/tmp/cct"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "ai-templates", "data")
PUB = os.path.join(SRC, "dashboard", "public")
MAX_TEXT = 160_000          # giới hạn độ dài mỗi file nội dung (ký tự)
MAX_DESC_CARD = 320         # mô tả trên thẻ

FLAG = {"agent": "--agent", "command": "--command", "mcp": "--mcp", "setting": "--setting",
        "hook": "--hook", "skill": "--skill", "loop": "--loop", "mod": "--mod",
        "plugin": "--plugin", "template": "--template"}
# thư mục của từng loại trong cli-tool/components
DIRS = {"agent": "agents", "command": "commands", "mcp": "mcps", "setting": "settings", "hook": "hooks",
        "skill": "skills", "loop": "loops", "mod": "mods", "plugin": "plugins", "sandbox": "sandbox"}


def clean_path(p):
    return re.sub(r"\.(md|json)$", "", (p or "").strip("/"))


def cap(s, n):
    if s is None:
        return None
    return s if len(s) <= n else s[:n] + "\n\n… (đã rút gọn, xem bản đầy đủ trên GitHub)"


def git_date():
    try:
        return subprocess.run(["git", "-C", SRC, "log", "-1", "--format=%cs"], capture_output=True, text=True).stdout.strip()
    except Exception:
        return ""


def main():
    comps = json.load(open(os.path.join(PUB, "components.json"), encoding="utf-8"))
    # bản dịch tiếng Việt viết tay cho các thành phần được cài nhiều nhất
    vi_path = os.path.join(ROOT, "tools", "vi_descriptions.json")
    VI = json.load(open(vi_path, encoding="utf-8")) if os.path.isfile(vi_path) else {}
    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    os.makedirs(os.path.join(OUT, "c"))

    index, seen = [], set()
    for key, items in comps.items():
        if not isinstance(items, list):
            continue
        for it in items:
            typ = it.get("type") or key.rstrip("s")
            if typ == "sandbo":            # lỗi chính tả trong dữ liệu gốc
                typ = "sandbox"
            if typ == "sandbox" and not (it.get("description") or "").strip():
                continue                   # bỏ file ghi chú nội bộ (IMPLEMENTATION_SUMMARY…) không phải thành phần
            path = clean_path(it.get("path") or it.get("id") or it["name"])
            uid = f"{typ}/{path}"
            if uid in seen:
                continue
            seen.add(uid)
            sec = it.get("skillspector") or {}
            cmd = it.get("installCommand") or (f"npx claude-code-templates@latest {FLAG[typ]} {path}" if typ in FLAG else "")
            desc = (it.get("description") or "").replace("\\n", "\n").strip()
            row = {
                "t": typ, "p": path, "n": it["name"], "c": it.get("category") or "",
                "d": desc if len(desc) <= MAX_DESC_CARD else desc[:MAX_DESC_CARD].rstrip() + "…",
                "dl": it.get("downloads") or 0,
            }
            if it.get("author"): row["a"] = it["author"]
            if sec: row["s"] = [sec.get("score", 0), sec.get("recommendation", ""), sec.get("issueCount", 0)]
            if it.get("source"): row["x"] = 1      # skill lấy từ repo của tác giả
            kw = it.get("keywords") or []
            if kw: row["k"] = kw[:8]
            if uid in VI:
                lead = VI[uid]["lead"]
                row["v"] = lead if len(lead) <= MAX_DESC_CARD else lead[:MAX_DESC_CARD].rstrip() + "…"
            index.append(row)

            # ---- chi tiết ----
            det = {
                "type": typ, "path": path, "name": it["name"], "category": it.get("category") or "",
                "description": desc, "downloads": it.get("downloads") or 0, "install": cmd,
                "author": it.get("author") or "", "repo": it.get("repo") or "", "version": it.get("version") or "",
                "license": it.get("license") or "", "keywords": kw,
                "references": it.get("references") or [], "source": it.get("source"),
                "contains": it.get("contains"), "modules": it.get("modules"), "userConfig": it.get("userConfig"),
                "subtype": it.get("subtype"), "language": it.get("language"), "file": it.get("path"),
                "security": sec or None, "descriptionVi": VI.get(uid),
                "dir": DIRS.get(typ, ""),
            }
            cf = os.path.join(PUB, "component-content", DIRS.get(typ, key), path + ".json")
            if typ == "template":
                # mẫu dự án: file thật nằm ở cli-tool/templates/<ngôn ngữ>[/examples/<tên>]
                tdir = os.path.join(SRC, "cli-tool", "templates", path) if it.get("subtype") == "language" else \
                    os.path.join(SRC, "cli-tool", "templates", it.get("language") or "", "examples", path)
                if os.path.isdir(tdir):
                    files, contents = [], {}
                    for dp, _, fns in os.walk(tdir):
                        if os.sep + "examples" in dp[len(tdir):]:
                            continue          # mẫu ngôn ngữ không lấy các ví dụ framework bên trong
                        for fn in sorted(fns):
                            full = os.path.join(dp, fn); rel = os.path.relpath(full, tdir)
                            txt = open(full, encoding="utf-8", errors="replace").read()
                            files.append({"path": rel, "bytes": os.path.getsize(full), "lines": txt.count("\n") + 1})
                            contents[rel] = cap(txt, MAX_TEXT)
                    files.sort(key=lambda f: (f["path"] not in ("CLAUDE.md", "README.md"), f["path"].count("/"), f["path"]))
                    det["files"] = contents; det["meta"] = {"files": files}
                    det["content"] = contents.get("CLAUDE.md") or contents.get("README.md") or ""
                    det["tdir"] = os.path.relpath(tdir, SRC)
            if os.path.isfile(cf):
                c = json.load(open(cf, encoding="utf-8"))
                det["content"] = cap(c.get("content"), MAX_TEXT)
                if isinstance(c.get("files"), dict):
                    det["files"] = {k: cap(v, MAX_TEXT) for k, v in c["files"].items() if isinstance(v, str)}
                m = c.get("meta") or {}
                det["meta"] = {k: m.get(k) for k in ("files", "languages", "lastCommit", "addedAt") if m.get(k)}
                if c.get("harness"): det["harness"] = c["harness"]
                if c.get("usedByLoops"): det["usedByLoops"] = c["usedByLoops"]
                if c.get("serverCard"): det["serverCard"] = c["serverCard"]
                if c.get("scanSnippets"): det["scanSnippets"] = c["scanSnippets"][:20]
            det = {k: v for k, v in det.items() if v not in (None, "", [], {})}
            fp = os.path.join(OUT, "c", typ, path + ".json")
            os.makedirs(os.path.dirname(fp), exist_ok=True)
            json.dump(det, open(fp, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))

    # ---- sandbox: dữ liệu gốc liệt kê từng file lẻ, gom lại thành 3 nhà cung cấp ----
    SB = {"e2b": ("e2b/claude-code-sandbox.md", "Chạy Claude Code trong môi trường đám mây cô lập của E2B, cài sẵn công cụ phát triển."),
          "cloudflare": ("cloudflare/README.md", "Chạy Claude Code trong sandbox Cloudflare Workers, triển khai ở biên mạng toàn cầu."),
          "docker": ("docker/README.md", "Chạy Claude Code trong container Docker cô lập, dùng Claude Agent SDK.")}
    sbdir = os.path.join(SRC, "cli-tool", "components", "sandbox")
    sb_dl = {}
    for it in comps.get("sandbox", []):
        prov = (it.get("path") or "").split("/")[0]
        sb_dl[prov] = sb_dl.get(prov, 0) + (it.get("downloads") or 0)
    for prov, (main_file, vi) in SB.items():
        pdir = os.path.join(sbdir, prov)
        if not os.path.isdir(pdir):
            continue
        files, contents = [], {}
        for dp, _, fns in os.walk(pdir):
            for fn in sorted(fns):
                full = os.path.join(dp, fn); rel = os.path.relpath(full, pdir)
                txt = open(full, encoding="utf-8", errors="replace").read()
                files.append({"path": rel, "bytes": os.path.getsize(full), "lines": txt.count("\n") + 1})
                contents[rel] = cap(txt, MAX_TEXT)
        files.sort(key=lambda f: (f["path"] != os.path.basename(main_file), f["path"].count("/"), f["path"]))
        first = open(os.path.join(sbdir, main_file), encoding="utf-8").read()
        desc = next((l.strip() for l in first.splitlines() if l.strip() and not l.startswith("#")), "")
        index.append({"t": "sandbox", "p": prov, "n": prov, "c": "sandbox", "d": desc, "dl": sb_dl.get(prov, 0)})
        det = {"type": "sandbox", "path": prov, "name": prov, "category": "sandbox", "description": desc,
               "descriptionVi": vi, "downloads": sb_dl.get(prov, 0),
               "install": f"npx claude-code-templates@1.30.0 --sandbox {prov} --prompt \"…\"",
               "removed": "Đã gỡ khỏi CLI từ bản 1.31.0. Mã nguồn vẫn giữ trong kho để tham khảo; lệnh trên chỉ chạy với bản cũ 1.30.0. Muốn chạy thử thành phần trên đám mây, bản mới dùng cờ --try.",
               "dir": "sandbox", "content": contents.get(os.path.basename(main_file)) or first,
               "files": contents, "meta": {"files": files}}
        fp = os.path.join(OUT, "c", "sandbox", prov + ".json")
        os.makedirs(os.path.dirname(fp), exist_ok=True)
        json.dump(det, open(fp, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))

    index.sort(key=lambda r: -r["dl"])
    tr = json.load(open(os.path.join(PUB, "trending-data.json"), encoding="utf-8"))
    meta = {"source": "https://github.com/davila7/claude-code-templates", "license": "MIT",
            "built": git_date(), "trendingUpdated": tr.get("lastUpdated", ""), "count": len(index)}
    json.dump({"meta": meta, "items": index}, open(os.path.join(OUT, "index.json"), "w", encoding="utf-8"),
              ensure_ascii=False, separators=(",", ":"))

    # ---- thịnh hành ----
    trend = {}
    for typ, rows in (tr.get("trending") or {}).items():
        trend[typ] = [{k: r.get(k) for k in ("id", "name", "category", "path", "downloadsWeek", "downloadsMonth",
                                              "downloadsTotal", "installersWeek", "installersPrevWeek")} for r in rows[:12]]
    json.dump({"updated": tr.get("lastUpdated", ""), "global": tr.get("globalStats", {}),
               "countries": tr.get("topCountries", [])[:10], "trending": trend},
              open(os.path.join(OUT, "trending.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))

    # ---- việc làm ----
    jb = json.load(open(os.path.join(PUB, "claude-jobs.json"), encoding="utf-8"))
    jobs = []
    for j in jb.get("jobs", []):
        jobs.append({k: j.get(k) for k in ("id", "company", "position", "location", "remote", "salary",
                                            "applyUrl", "source", "postedAt", "tags")} |
                    {"description": cap((j.get("description") or "").strip(), 420)})
    json.dump({"updated": jb.get("lastUpdated", ""), "sources": jb.get("sources", []), "jobs": jobs},
              open(os.path.join(OUT, "jobs.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(len(index), "thành phần,", len(jobs), "việc làm")


if __name__ == "__main__":
    main()
