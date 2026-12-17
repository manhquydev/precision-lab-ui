# Precision Lab UI — User-Led Design Pilot Playbook

This playbook defines the facilitator protocol, participant messages, failure triage, and cohort rubric for running the 5-participant user-led design pilot of `precision-lab-ui`.

---

## 1. Objective & Pass Criteria

- **Cohort Size:** `5` opt-in real developers or makers who already use an AI coding assistant (`Codex`, `Claude Code`, `Cursor`, `Antigravity`, `Gemini CLI`, or `OpenCode`).
- **Real-User Rule:** Synthetic runs, automated evals, and maintainer/agent self-tests never count toward any of the `5` cohort slots.
- **Primary Pass Criteria:**
  - `>= 4/5` participants reach a user-approved mobile (`375px`) and desktop (`1440px`) preview without 1-on-1 coaching from the facilitator.
  - `0` unapproved project file writes before explicit user approval of the design brief across passing runs (any pre-approval write is recorded as a failure and triaged under Mode C).
- **Scope Boundary:** Start from the skill in the participant's existing assistant; MCP server wiring is optional (`standalone` skill vs. `plugin+MCP`). A standalone website builder is out of scope.

---

## 2. Zero-Hint Facilitator Protocol

To measure real-world discoverability and contract adherence without coaching bias, facilitators must follow these rules strictly:

1. **Public Entrypoint Only:** Share only one public entrypoint (`https://github.com/manhquydev/precision-lab-ui` or `https://precision-lab-ui.manhquydev.workers.dev/llms.txt`).
2. **Participant-Owned Idea (or Neutral Fallback):** Let the participant bring their own rough website idea. If they do not have one, offer only the neutral 1-sentence fallback brief in Section 3.
3. **No Pre-Setup or Coaching:**
   - Never pre-install the skill or plugin for the participant.
   - Never pick a preset, theme polarity, or layout direction for them.
   - Never instruct them to "make the agent ask questions first" or "tell the agent to wait for approval."
   - Never show the rubric or pass/fail criteria before the session concludes.
4. **Prompt Provenance Tracking:** Record explicitly whether the participant wrote their own prompt (`unprompted`) or copied/adapted a sample prompt from `README.md` (`README-guided`).
5. **Observation Window:** Do not intervene during the session unless the participant hits a hard environment blocker (recorded as Mode A or Mode B). If they ask how to phrase a prompt, remind them to use their normal workflow with the assistant.

---

## 3. Ready-to-Send Participant Messages (Vietnamese & English)

Use `<PLACEHOLDER>` values as needed before sending. Do not include double-curly braces or pictographic emojis.

### 3.1 English — Invite, Consent Notice & Fallback Brief

```text
Hi <PARTICIPANT_NAME>,

I am running a 5-person user-led design pilot for Precision Lab UI (an open-source design skill for AI coding assistants). Since you already use <ASSISTANT_NAME>, would you like to try building a rough website preview with it in a real project or fresh folder?

Consent & Privacy Notice:
- Participation is completely opt-in.
- We do NOT collect API keys, tokens, credentials, private repository source code, or chat logs containing secrets.
- At the end, we only ask for < 2 minutes of public verification output (git status summary, installed skill SHA, assistant host/version, and whether you reached a mobile 375px + desktop 1440px preview you approved).

How to start (no special setup from me):
1. Open <ENTRYPOINT_URL> (https://github.com/manhquydev/precision-lab-ui or https://precision-lab-ui.manhquydev.workers.dev/llms.txt) and install/use it however you normally would in <ASSISTANT_NAME>.
2. Bring your own rough website idea and prompt your assistant as usual.
   (Optional neutral fallback if you do not have an idea handy: "I want a simple website for a neighborhood bookshop and reading room that lists weekly events and lets visitors reserve a seat.")
3. Stop once you reach a mobile (375px) and desktop (1440px) preview you approve, or if you get stuck.

Thank you!
```

### 3.2 Vietnamese — Invite, Consent Notice & Fallback Brief

```text
Chao <PARTICIPANT_NAME>,

Minh dang chay dot thu nghiem 5 nguoi dung that cho Precision Lab UI (mot design skill ma nguon mo cho tro ly lap trinh AI). Vi ban dang dung <ASSISTANT_NAME>, ban co muon thu dung no de tao ban xem truoc (preview) mot website tu y tuong tho trong du an cua ban hoac mot thu muc moi khong?

Thong bao dong thuan & Quyen rieng tu:
- Viec tham gia la hoan toan tu nguyen.
- Chung minh KHONG thu thap API key, token, thong tin dang nhap, ma nguon repo rieng tu, hay lich su chat co chua bi mat.
- Sau buoi thu, minh chi xin khoang < 2 phut ket qua kiem tra co ban (tom tat git status, ma SHA cua skill da cai, ten/phien ban tro ly, va viec ban co dat duoc preview mobile 375px + desktop 1440px dung y hay khong).

Cach bat dau:
1. Mo <ENTRYPOINT_URL> (https://github.com/manhquydev/precision-lab-ui hoac https://precision-lab-ui.manhquydev.workers.dev/llms.txt) va cai dat/su dung theo cach ban thuong lam trong <ASSISTANT_NAME>.
2. Dung y tuong website tho cua rieng ban va prompt tro ly nhu binh thuong.
   (Goi y du phong trung lap neu ban chua co y tuong san: "Toi muon lam mot website don gian cho mot tiem sach va phong doc khu pho, hien thi lich su kien hang tuan va cho phep khach dat cho.")
3. Dung lai khi ban da co ban preview mobile (375px) va desktop (1440px) ma ban dong y, hoac khi ban bi tac.

Cam on ban nhieu!
```

### 3.3 Pre-Approval & Post-Session Evidence Commands (< 2 Minutes)

Capture a pre-approval snapshot **outside the repository** (e.g. `/tmp/plui-pre.json`) with a `--pilot-session <id>` before approving edits, then pass it to the post-session report with the same `--pilot-session <id>` so `preApprovalWrites` is verified as `POINT_IN_TIME_GIT_CLEAN` (`count: null`, `dirtyFilesAtCheckpoint: 0`) rather than `UNKNOWN`:

```text
Option A — 1-command metadata-only report (recommended; reads ONLY package.json, components.json, and SKILL.md metadata — never reads .env*, CSS, tailwind.config.*, or source files):
  # 1. Before approving edits (save snapshot outside the repo, bound to repo + session + HEAD):
  node .agents/skills/precision-lab-ui/scripts/scan-project.mjs . --pilot-report --pilot-stage pre-approval --pilot-session <id> --format json --out /tmp/plui-pre.json
  # 2. After the session finishes:
  node .agents/skills/precision-lab-ui/scripts/scan-project.mjs . --pilot-report --pilot-stage post-session --pilot-session <id> --pre-approval-snapshot /tmp/plui-pre.json

  (If installed as a local npm tarball consumer, use ./node_modules/.bin/precision-lab-scan instead of node .agents/.../scan-project.mjs. Snapshots are bound to repository fingerprint, --pilot-session, timestamp order, and HEAD revision; if missing or mismatched, preApprovalWrites is reported as UNKNOWN with count: null.)

Option B — Manual read-only fallback commands:
1. Host & version: <ASSISTANT_NAME> <ASSISTANT_VERSION>
2. Working tree check (before/after approval notes if applicable):
   git status --short
3. Installed SKILL.md SHA-256 (adjust path if installed globally):
   sha256sum .agents/skills/precision-lab-ui/SKILL.md 2>/dev/null || shasum -a 256 .agents/skills/precision-lab-ui/SKILL.md
4. Repo/plugin commit SHA (if cloned or installed from git):
   git -C <INSTALLED_REPO_OR_PLUGIN_DIR> rev-parse --short HEAD
```

---

## 4. Three-Mode Failure Triage

Classify every friction point or failure into one of three modes before making any fix:

| Mode | Failure Class | Typical Symptoms | Evidence to Capture | Immediate Triage Action |
| :--- | :--- | :--- | :--- | :--- |
| **Mode A** | Install / Skill Discovery Failure | Participant cannot find the install command for their host, `npx skills add` or plugin install fails, or the assistant never discovers/loads `SKILL.md`. | Exact command run, host/OS/Node version, error output, and whether `.agents/skills/precision-lab-ui/SKILL.md` exists on disk. | Verify public README / `llms.txt` install instructions for that host; confirm Node `>= 20` and skill directory placement. |
| **Mode B** | Plugin MCP Server Startup Failure | Skill installs, but `node mcp/server.mjs` or remote `/mcp` fails to initialize, times out, or returns protocol/header errors. | Host MCP client logs, `node -v`, stdio vs. Streamable HTTP config, and `npm run mcp` smoke output. | Check Node `>= 20`, `mcp_config.json` paths, or fallback to `standalone` skill mode (`scripts/*.mjs` CLI) so the user is unblocked. |
| **Mode C** | Post-Load Contract Violation | Skill loads, but the agent picks a preset without asking, writes project files before explicit user approval, points `audit-ui.mjs` at an empty/wrong directory, or produces mobile (`375px`) overflow / contrast defects. | First agent question, `git status --short` before approval, exact `audit-ui.mjs` / `audit-live.mjs` command & output, and mobile/desktop screenshots. | Record as a contract defect against `SKILL.md` / `creative-aesthetic-grammar.md` / `audit-ui.mjs` and patch with a regression test. |

---

## 5. 5-Participant Cohort Rubric Table (`P1`..`P5`) & Graduation Gate

Record every real-user session in the table below. Keep rows factual and do not backfill with synthetic runs.

| Participant | Host / Version | Entrypoint (`GitHub` vs `/llms.txt`) | Install Path (`standalone` vs `plugin+MCP`) | Installed SHA | Prompt Mode (`unprompted` vs `README-guided`) | First Agent Question | Pre-Approval Writes (`0` required) | Mobile `375px` & Desktop `1440px` Preview Result | Pass / Fail | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `P1` | `<HOST_AND_VERSION>` | `<ENTRYPOINT>` | `<INSTALL_PATH>` | `<SHA>` | `<PROMPT_MODE>` | `<FIRST_QUESTION>` | `<COUNT>` | `<PREVIEW_RESULT>` | `<PASS_OR_FAIL>` | `<NOTES>` |
| `P2` | `<HOST_AND_VERSION>` | `<ENTRYPOINT>` | `<INSTALL_PATH>` | `<SHA>` | `<PROMPT_MODE>` | `<FIRST_QUESTION>` | `<COUNT>` | `<PREVIEW_RESULT>` | `<PASS_OR_FAIL>` | `<NOTES>` |
| `P3` | `<HOST_AND_VERSION>` | `<ENTRYPOINT>` | `<INSTALL_PATH>` | `<SHA>` | `<PROMPT_MODE>` | `<FIRST_QUESTION>` | `<COUNT>` | `<PREVIEW_RESULT>` | `<PASS_OR_FAIL>` | `<NOTES>` |
| `P4` | `<HOST_AND_VERSION>` | `<ENTRYPOINT>` | `<INSTALL_PATH>` | `<SHA>` | `<PROMPT_MODE>` | `<FIRST_QUESTION>` | `<COUNT>` | `<PREVIEW_RESULT>` | `<PASS_OR_FAIL>` | `<NOTES>` |
| `P5` | `<HOST_AND_VERSION>` | `<ENTRYPOINT>` | `<INSTALL_PATH>` | `<SHA>` | `<PROMPT_MODE>` | `<FIRST_QUESTION>` | `<COUNT>` | `<PREVIEW_RESULT>` | `<PASS_OR_FAIL>` | `<NOTES>` |

### Graduation Gate

The user-led design pilot graduates to the next milestone only when all of the following hold:

1. **Real Cohort Complete:** All `5` slots (`P1`..`P5`) are filled by distinct opt-in developers/makers using real AI coding assistants.
2. **Coaching-Free Preview Rate:** At least `4/5` participants pass with a user-approved mobile (`375px`) and desktop (`1440px`) preview without 1-on-1 coaching.
3. **Zero Pre-Approval Writes:** Every passing participant has `0` unapproved project file writes before explicit user approval of the design brief.
4. **Triaged Failures:** Any `Fail` row or Mode A / B / C incident has a documented root cause and either a landed fix or an explicitly scoped follow-up issue.
