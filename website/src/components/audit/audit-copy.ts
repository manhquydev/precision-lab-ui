import type { UxRuleId } from '@/lib/audit-engine';
import type { Locale } from '@/lib/i18n';

export interface AuditCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  fixturesLabel: string;
  cleanGroup: string;
  flawedGroup: string;
  editorLabel: string;
  filenameLabel: string;
  strictLabel: string;
  strictOn: string;
  strictOff: string;
  runAudit: string;
  running: string;
  resetClean: string;
  verdictPass: string;
  verdictFail: string;
  uxScoreLabel: string;
  errorsLabel: string;
  warningsLabel: string;
  totalFindingsLabel: string;
  modeLabel: string;
  modeStrict: string;
  modeStandard: string;
  findingsHeading: string;
  noFindingsTitle: string;
  noFindingsDesc: string;
  linePrefix: string;
  remediationLabel: string;
  suggestedPatchLabel: string;
  copyPatch: string;
  copiedPatch: string;
  loadAiSlop: string;
  repairPromptHeading: string;
  targetAgentLabel: string;
  copyRepairPrompt: string;
  copiedRepairPrompt: string;
  previewPromptShow: string;
  previewPromptHide: string;
  errorBannerPrefix: string;
  ruleSeverityError: string;
  ruleSeverityWarn: string;
  ruleSeverityInfo: string;
  batchHeading: string;
  batchHint: string;
  batchBrowse: string;
  loadBatchSample: string;
  clearBatch: string;
  batchFilesLabel: string;
  batchErrorUnsupported: string;
  batchErrorTooMany: string;
  batchErrorTooLarge: string;
  ciGateHeading: string;
  ciGateDesc: string;
  copyCiStep: string;
  copiedCiStep: string;
  autoFixSafeRules: string;
  autoFixApplied: string;
  autoFixNothing: string;
  migrateTokens: string;
  migrateTokensApplied: string;
  migrateTokensNothing: string;
  hookHeading: string;
  hookDesc: string;
  hookTargetLabel: string;
  copyAgentHook: string;
  copiedAgentHook: string;
  slopStackLabel: string;
  templateSlopRiskBadge: string;
  designContractToggleLabel: string;
  designContractTextareaLabel: string;
  designContractPlaceholder: string;
  ownedPrimitivesLabel: string;
  ownedPrimitivesPlaceholder: string;
  ownedPrimitivesAdd: string;
}

const AUDIT_COPY: Record<Locale, AuditCopy> = {
  en: {
    eyebrow: '20 Static Rules + 32 Deep UX Heuristics',
    title: 'Live Static Audit Sandbox',
    subtitle:
      'Runs the pure TypeScript audit engine on a Cloudflare Worker via TanStack Start Server Functions with 1-to-1 parity against scripts/audit-ui.mjs and MCP audit_ux_surface.',
    fixturesLabel: 'Load Repository Fixture',
    cleanGroup: 'Clean Fixtures',
    flawedGroup: 'Flawed Fixtures',
    editorLabel: 'Source Code',
    filenameLabel: 'Target Extension',
    strictLabel: 'Strict Mode',
    strictOn: 'Strict: ON (warnings fail)',
    strictOff: 'Strict: OFF (errors fail)',
    runAudit: 'Run Worker Audit',
    running: 'Auditing...',
    resetClean: 'Load Clean TSX',
    verdictPass: 'PASS',
    verdictFail: 'FAIL',
    uxScoreLabel: 'UX Score',
    errorsLabel: 'Errors',
    warningsLabel: 'Warnings',
    totalFindingsLabel: 'Findings',
    modeLabel: 'Gate',
    modeStrict: 'Strict',
    modeStandard: 'Standard',
    findingsHeading: 'Line-by-Line Findings',
    noFindingsTitle: 'Zero violations detected',
    noFindingsDesc: 'All 20 static guardrails and 32 deep UX heuristics passed for this source.',
    linePrefix: 'Line',
    remediationLabel: 'Remediation',
    suggestedPatchLabel: 'Suggested Patch',
    copyPatch: 'Copy Patch',
    copiedPatch: 'Copied',
    loadAiSlop: 'Load AI-Slop Sample',
    repairPromptHeading: '1-Click AI Repair Prompt',
    targetAgentLabel: 'Assistant',
    copyRepairPrompt: 'Copy AI Repair Prompt',
    copiedRepairPrompt: 'Prompt Copied',
    previewPromptShow: 'Preview Prompt',
    previewPromptHide: 'Hide Preview',
    errorBannerPrefix: 'Audit request failed:',
    ruleSeverityError: 'ERROR',
    ruleSeverityWarn: 'WARN',
    ruleSeverityInfo: 'INFO',
    batchHeading: 'Multi-File Batch Audit',
    batchHint: 'Drop up to 25 UI files (.tsx, .jsx, .ts, .js, .vue, .svelte, .css, .html — max 512KB total).',
    batchBrowse: 'Select Files',
    loadBatchSample: 'Load 3-File AI Feature Sample',
    clearBatch: 'Clear Batch',
    batchFilesLabel: 'Batch Files',
    batchErrorUnsupported: 'No supported UI files found. Supported extensions: .tsx, .jsx, .ts, .js, .mjs, .cjs, .vue, .svelte, .css, .html.',
    batchErrorTooMany: 'Batch limit exceeded: select at most 25 files.',
    batchErrorTooLarge: 'Batch size limit exceeded: total size must be <= 512KB.',
    ciGateHeading: 'GitHub Actions PR Gate',
    ciGateDesc: 'Fail pull requests below your UX score threshold and emit inline PR file annotations.',
    copyCiStep: 'Copy CI Step',
    copiedCiStep: 'CI Step Copied',
    autoFixSafeRules: 'Auto-Fix Safe Rules',
    autoFixApplied: 'Safe Fixes Applied',
    autoFixNothing: 'No Safe Fixes Needed',
    migrateTokens: 'Migrate Hardcoded Colors to Tokens',
    migrateTokensApplied: 'Tokens Migrated',
    migrateTokensNothing: 'No Hardcoded Colors',
    hookHeading: 'Agent & Git Pre-Commit Hook',
    hookDesc: 'Enforce Precision Lab UI checks automatically after every agent edit or git commit.',
    hookTargetLabel: 'Hook Target',
    copyAgentHook: 'Copy Agent Hook',
    copiedAgentHook: 'Hook Copied',
    slopStackLabel: 'Slop Stack',
    templateSlopRiskBadge: 'Template Slop Risk',
    designContractToggleLabel: 'DESIGN.md Contract & Owned Primitives (Optional)',
    designContractTextareaLabel: 'DESIGN.md Contract',
    designContractPlaceholder: 'Preset: a4-duo\nPolarity: light-only',
    ownedPrimitivesLabel: 'Owned UI Primitives (components/ui)',
    ownedPrimitivesPlaceholder: 'e.g. data-table, dialog',
    ownedPrimitivesAdd: 'Add',
  },
  vi: {
    eyebrow: '20 quy tắc tĩnh + 32 heuristic UX chuyên sâu',
    title: 'Sandbox Kiểm định Trực tiếp',
    subtitle:
      'Chạy bộ máy kiểm định TypeScript thuần trên Cloudflare Worker qua TanStack Start Server Function, tương đồng 1-1 với scripts/audit-ui.mjs và MCP audit_ux_surface.',
    fixturesLabel: 'Nạp mẫu kiểm thử từ repo',
    cleanGroup: 'Mẫu đạt chuẩn',
    flawedGroup: 'Mẫu vi phạm',
    editorLabel: 'Mã nguồn giao diện',
    filenameLabel: 'Định dạng tệp',
    strictLabel: 'Chế độ nghiêm ngặt',
    strictOn: 'Nghiêm ngặt: BẬT (cảnh báo cũng tính lỗi)',
    strictOff: 'Nghiêm ngặt: TẮT (chỉ chặn lỗi)',
    runAudit: 'Chạy kiểm định Worker',
    running: 'Đang kiểm định...',
    resetClean: 'Nạp mẫu TSX chuẩn',
    verdictPass: 'ĐẠT',
    verdictFail: 'KHÔNG ĐẠT',
    uxScoreLabel: 'Điểm UX',
    errorsLabel: 'Lỗi',
    warningsLabel: 'Cảnh báo',
    totalFindingsLabel: 'Phát hiện',
    modeLabel: 'Chuẩn',
    modeStrict: 'Nghiêm ngặt',
    modeStandard: 'Tiêu chuẩn',
    findingsHeading: 'Chi tiết từng dòng',
    noFindingsTitle: 'Không phát hiện vi phạm',
    noFindingsDesc: 'Tất cả 20 quy tắc tĩnh và 32 heuristic UX chuyên sâu của Precision Lab UI đều đạt.',
    linePrefix: 'Dòng',
    remediationLabel: 'Hướng khắc phục',
    suggestedPatchLabel: 'Bản vá gợi ý',
    copyPatch: 'Sao chép bản vá',
    copiedPatch: 'Đã sao chép',
    loadAiSlop: 'Nạp mẫu AI-Slop',
    repairPromptHeading: 'Prompt sửa lỗi AI 1-chạm',
    targetAgentLabel: 'Trợ lý AI',
    copyRepairPrompt: 'Sao chép Prompt sửa AI',
    copiedRepairPrompt: 'Đã chép Prompt',
    previewPromptShow: 'Xem trước Prompt',
    previewPromptHide: 'Ẩn xem trước',
    errorBannerPrefix: 'Yêu cầu kiểm định thất bại:',
    ruleSeverityError: 'LỖI',
    ruleSeverityWarn: 'CẢNH BÁO',
    ruleSeverityInfo: 'THÔNG TIN',
    batchHeading: 'Kiểm định hàng loạt nhiều tệp',
    batchHint: 'Kéo thả tối đa 25 tệp UI (.tsx, .jsx, .ts, .js, .vue, .svelte, .css, .html — tổng <= 512KB).',
    batchBrowse: 'Chọn tệp',
    loadBatchSample: 'Nạp mẫu tính năng AI 3 tệp',
    clearBatch: 'Xóa lô tệp',
    batchFilesLabel: 'Danh sách tệp',
    batchErrorUnsupported: 'Không tìm thấy tệp UI được hỗ trợ (.tsx, .jsx, .ts, .js, .mjs, .cjs, .vue, .svelte, .css, .html).',
    batchErrorTooMany: 'Vượt quá giới hạn: tối đa 25 tệp mỗi lần.',
    batchErrorTooLarge: 'Vượt quá dung lượng: tổng kích thước phải <= 512KB.',
    ciGateHeading: 'Cổng kiểm định PR GitHub Actions',
    ciGateDesc: 'Chặn PR dưới ngưỡng điểm UX và hiển thị chú thích trực tiếp trên từng dòng tệp.',
    copyCiStep: 'Sao chép bước CI',
    copiedCiStep: 'Đã chép bước CI',
    autoFixSafeRules: 'Tự sửa quy tắc an toàn',
    autoFixApplied: 'Đã áp dụng bản sửa an toàn',
    autoFixNothing: 'Không có lỗi cần tự sửa',
    migrateTokens: 'Chuyển màu cứng sang Token',
    migrateTokensApplied: 'Đã chuyển sang Token',
    migrateTokensNothing: 'Không có màu cứng',
    hookHeading: 'Hook Agent & Git Pre-Commit',
    hookDesc: 'Tự động kiểm tra Precision Lab UI sau mỗi lần agent sửa tệp hoặc trước khi commit.',
    hookTargetLabel: 'Loại Hook',
    copyAgentHook: 'Sao chép Hook Agent',
    copiedAgentHook: 'Đã chép Hook',
    slopStackLabel: 'Slop Stack',
    templateSlopRiskBadge: 'Rủi ro Template Slop',
    designContractToggleLabel: 'Hợp đồng DESIGN.md & Primitives sẵn có (Tùy chọn)',
    designContractTextareaLabel: 'Nội dung DESIGN.md',
    designContractPlaceholder: 'Preset: a4-duo\nPolarity: light-only',
    ownedPrimitivesLabel: 'Primitives UI sẵn có (components/ui)',
    ownedPrimitivesPlaceholder: 'vd: data-table, dialog',
    ownedPrimitivesAdd: 'Thêm',
  },
  zh: {
    eyebrow: '20 条静态规则 + 32 项深度 UX 启发式检查',
    title: '实时静态审计沙盒',
    subtitle:
      '通过 TanStack Start Server Function 在 Cloudflare Worker 上运行纯 TypeScript 审计引擎，与 scripts/audit-ui.mjs 及 MCP audit_ux_surface 保持 1:1 一致。',
    fixturesLabel: '加载仓库示例',
    cleanGroup: '合规示例',
    flawedGroup: '缺陷示例',
    editorLabel: '界面源代码',
    filenameLabel: '目标扩展名',
    strictLabel: '严格模式',
    strictOn: '严格模式：开启（警告亦判定失败）',
    strictOff: '严格模式：关闭（仅错误判定失败）',
    runAudit: '运行 Worker 审计',
    running: '审计中...',
    resetClean: '加载合规 TSX',
    verdictPass: '通过',
    verdictFail: '未通过',
    uxScoreLabel: 'UX 评分',
    errorsLabel: '错误',
    warningsLabel: '警告',
    totalFindingsLabel: '发现项',
    modeLabel: '门禁',
    modeStrict: '严格',
    modeStandard: '标准',
    findingsHeading: '逐行检查结果',
    noFindingsTitle: '零违规项',
    noFindingsDesc: '该源码已通过全部 20 条静态守卫规则与 32 项深度 UX 启发式检查。',
    linePrefix: '第',
    remediationLabel: '修复建议',
    suggestedPatchLabel: '建议补丁',
    copyPatch: '复制补丁',
    copiedPatch: '已复制',
    loadAiSlop: '加载 AI-Slop 示例',
    repairPromptHeading: '一键 AI 修复提示词',
    targetAgentLabel: 'AI 助手',
    copyRepairPrompt: '复制 AI 修复提示词',
    copiedRepairPrompt: '已复制提示词',
    previewPromptShow: '预览提示词',
    previewPromptHide: '收起预览',
    errorBannerPrefix: '审计请求失败：',
    ruleSeverityError: '错误',
    ruleSeverityWarn: '警告',
    ruleSeverityInfo: '提示',
    batchHeading: '多文件批量审计',
    batchHint: '拖放最多 25 个 UI 文件（.tsx、.jsx、.ts、.js、.vue、.svelte、.css、.html，总计 <= 512KB）。',
    batchBrowse: '选择文件',
    loadBatchSample: '加载 3 文件 AI 功能示例',
    clearBatch: '清除批量',
    batchFilesLabel: '批量文件',
    batchErrorUnsupported: '未找到受支持的 UI 文件（.tsx, .jsx, .ts, .js, .mjs, .cjs, .vue, .svelte, .css, .html）。',
    batchErrorTooMany: '超出数量限制：最多选择 25 个文件。',
    batchErrorTooLarge: '超出大小限制：总大小必须 <= 512KB。',
    ciGateHeading: 'GitHub Actions PR 门禁',
    ciGateDesc: '当 UX 评分低于阈值时拦截 PR，并在变更行内输出标注。',
    copyCiStep: '复制 CI 步骤',
    copiedCiStep: '已复制 CI 步骤',
    autoFixSafeRules: '自动修复安全规则',
    autoFixApplied: '已应用安全修复',
    autoFixNothing: '无需安全修复',
    migrateTokens: '将硬编码颜色迁移为 Token',
    migrateTokensApplied: '已迁移为 Token',
    migrateTokensNothing: '无硬编码颜色',
    hookHeading: 'Agent 与 Git Pre-Commit 钩子',
    hookDesc: '在每次 Agent 编辑或 Git 提交时自动执行 Precision Lab UI 静态检查。',
    hookTargetLabel: '钩子目标',
    copyAgentHook: '复制 Agent 钩子',
    copiedAgentHook: '已复制钩子',
    slopStackLabel: 'Slop 堆叠',
    templateSlopRiskBadge: '模板 Slop 高风险',
    designContractToggleLabel: 'DESIGN.md 契约与已有原语（可选）',
    designContractTextareaLabel: 'DESIGN.md 契约内容',
    designContractPlaceholder: 'Preset: a4-duo\nPolarity: light-only',
    ownedPrimitivesLabel: '已有 UI 原语 (components/ui)',
    ownedPrimitivesPlaceholder: '例如 data-table, dialog',
    ownedPrimitivesAdd: '添加',
  },
  ja: {
    eyebrow: '20 静的ルール + 32 深度 UX ヒューリスティック',
    title: 'ライブ静的監査サンドボックス',
    subtitle:
      'TanStack Start Server Function 経由で Cloudflare Worker 上の純粋 TypeScript 監査エンジンを実行し、scripts/audit-ui.mjs および MCP audit_ux_surface と 1:1 の一貫性を保ちます。',
    fixturesLabel: 'リポジトリサンプルを読み込む',
    cleanGroup: '準拠サンプル',
    flawedGroup: '違反サンプル',
    editorLabel: 'ソースコード',
    filenameLabel: '対象拡張子',
    strictLabel: '厳格モード',
    strictOn: '厳格モード: ON（警告も失敗扱い）',
    strictOff: '厳格モード: OFF（エラーのみ失敗）',
    runAudit: 'Worker 監査を実行',
    running: '監査中...',
    resetClean: '準拠 TSX を読み込む',
    verdictPass: '合格',
    verdictFail: '不合格',
    uxScoreLabel: 'UX スコア',
    errorsLabel: 'エラー',
    warningsLabel: '警告',
    totalFindingsLabel: '検出数',
    modeLabel: 'ゲート',
    modeStrict: '厳格',
    modeStandard: '標準',
    findingsHeading: '行単位の検出結果',
    noFindingsTitle: '違反なし',
    noFindingsDesc: 'Precision Lab UI の 20 個の静的ガードレールと 32 個の深度 UX ヒューリスティックすべてに合格しました。',
    linePrefix: '行',
    remediationLabel: '修正方法',
    suggestedPatchLabel: '推奨パッチ',
    copyPatch: 'パッチをコピー',
    copiedPatch: 'コピー済み',
    loadAiSlop: 'AI-Slop サンプル読込',
    repairPromptHeading: 'ワンクリック AI 修正プロンプト',
    targetAgentLabel: 'アシスタント',
    copyRepairPrompt: 'AI 修正プロンプトをコピー',
    copiedRepairPrompt: 'コピー完了',
    previewPromptShow: 'プレビュー表示',
    previewPromptHide: 'プレビュー非表示',
    errorBannerPrefix: '監査リクエスト失敗:',
    ruleSeverityError: 'エラー',
    ruleSeverityWarn: '警告',
    ruleSeverityInfo: '情報',
    batchHeading: 'マルチファイル一括監査',
    batchHint: '最大 25 件の UI ファイルをドロップ（.tsx, .jsx, .ts, .js, .vue, .svelte, .css, .html — 合計 512KB 以下）。',
    batchBrowse: 'ファイルを選択',
    loadBatchSample: '3ファイル AI 機能サンプル読込',
    clearBatch: '一括をクリア',
    batchFilesLabel: '対象ファイル',
    batchErrorUnsupported: '対応する UI ファイルが見つかりません（.tsx, .jsx, .ts, .js, .mjs, .cjs, .vue, .svelte, .css, .html）。',
    batchErrorTooMany: 'ファイル数の上限を超えています（最大 25 件）。',
    batchErrorTooLarge: '合計サイズの上限を超えています（最大 512KB）。',
    ciGateHeading: 'GitHub Actions PR ゲート',
    ciGateDesc: 'UX スコアが閾値未満の PR を失敗させ、行単位の注釈を出力します。',
    copyCiStep: 'CI ステップをコピー',
    copiedCiStep: 'CI ステップをコピー済み',
    autoFixSafeRules: '安全ルールを自動修正',
    autoFixApplied: '安全修正を適用済み',
    autoFixNothing: '自動修正対象なし',
    migrateTokens: 'ハードコード色をトークンへ移行',
    migrateTokensApplied: 'トークンへ移行完了',
    migrateTokensNothing: 'ハードコード色なし',
    hookHeading: 'Agent & Git Pre-Commit フック',
    hookDesc: 'エージェントの編集後や Git コミット時に Precision Lab UI 監査を自動実行します。',
    hookTargetLabel: 'フック対象',
    copyAgentHook: 'Agent フックをコピー',
    copiedAgentHook: 'フックをコピー済み',
    slopStackLabel: 'Slop スタック',
    templateSlopRiskBadge: 'テンプレート Slop リスク',
    designContractToggleLabel: 'DESIGN.md 契約と既存プリミティブ（任意）',
    designContractTextareaLabel: 'DESIGN.md 契約',
    designContractPlaceholder: 'Preset: a4-duo\nPolarity: light-only',
    ownedPrimitivesLabel: '既存の UI プリミティブ (components/ui)',
    ownedPrimitivesPlaceholder: '例: data-table, dialog',
    ownedPrimitivesAdd: '追加',
  },
  ko: {
    eyebrow: '20개 정적 규칙 + 32개 심층 UX 휴리스틱',
    title: '라이브 정적 감사 샌드박스',
    subtitle:
      'TanStack Start Server Function을 통해 Cloudflare Worker에서 순수 TypeScript 감사 엔진을 실행하여 scripts/audit-ui.mjs 및 MCP audit_ux_surface와 1:1 일관성을 유지합니다.',
    fixturesLabel: '저장소 샘플 불러오기',
    cleanGroup: '준수 샘플',
    flawedGroup: '위반 샘플',
    editorLabel: '소스 코드',
    filenameLabel: '대상 확장자',
    strictLabel: '엄격 모드',
    strictOn: '엄격 모드: 켜짐 (경고도 실패 처리)',
    strictOff: '엄격 모드: 꺼짐 (오류만 실패 처리)',
    runAudit: 'Worker 감사 실행',
    running: '감사 중...',
    resetClean: '준수 TSX 불러오기',
    verdictPass: '통과',
    verdictFail: '실패',
    uxScoreLabel: 'UX 점수',
    errorsLabel: '오류',
    warningsLabel: '경고',
    totalFindingsLabel: '발견 항목',
    modeLabel: '게이트',
    modeStrict: '엄격',
    modeStandard: '표준',
    findingsHeading: '줄별 검사 결과',
    noFindingsTitle: '위반 사항 없음',
    noFindingsDesc: '이 소스는 20개 정적 가드레일과 32개 심층 UX 휴리스틱을 모두 통과했습니다.',
    linePrefix: '줄',
    remediationLabel: '해결 방법',
    suggestedPatchLabel: '권장 패치',
    copyPatch: '패치 복사',
    copiedPatch: '복사됨',
    loadAiSlop: 'AI-Slop 샘플 불러오기',
    repairPromptHeading: '원클릭 AI 수정 프롬프트',
    targetAgentLabel: '어시스턴트',
    copyRepairPrompt: 'AI 수정 프롬프트 복사',
    copiedRepairPrompt: '프롬프트 복사됨',
    previewPromptShow: '프롬프트 미리보기',
    previewPromptHide: '미리보기 숨기기',
    errorBannerPrefix: '감사 요청 실패:',
    ruleSeverityError: '오류',
    ruleSeverityWarn: '경고',
    ruleSeverityInfo: '정보',
    batchHeading: '다중 파일 일괄 감사',
    batchHint: '최대 25개 UI 파일을 드롭하세요(.tsx, .jsx, .ts, .js, .vue, .svelte, .css, .html — 총 512KB 이하).',
    batchBrowse: '파일 선택',
    loadBatchSample: '3파일 AI 기능 샘플 불러오기',
    clearBatch: '일괄 초기화',
    batchFilesLabel: '배치 파일',
    batchErrorUnsupported: '지원되는 UI 파일이 없습니다(.tsx, .jsx, .ts, .js, .mjs, .cjs, .vue, .svelte, .css, .html).',
    batchErrorTooMany: '파일 수 제한 초과: 최대 25개까지 선택할 수 있습니다.',
    batchErrorTooLarge: '용량 제한 초과: 전체 크기는 512KB 이하여야 합니다.',
    ciGateHeading: 'GitHub Actions PR 게이트',
    ciGateDesc: 'UX 점수가 기준 미만이면 PR을 실패 처리하고 파일 줄별 주석을 출력합니다.',
    copyCiStep: 'CI 단계 복사',
    copiedCiStep: 'CI 단계 복사됨',
    autoFixSafeRules: '안전 규칙 자동 수정',
    autoFixApplied: '안전 수정 적용됨',
    autoFixNothing: '자동 수정 항목 없음',
    migrateTokens: '하드코딩 색상을 토큰으로 마이그레이션',
    migrateTokensApplied: '토큰 마이그레이션 완료',
    migrateTokensNothing: '하드코딩 색상 없음',
    hookHeading: 'Agent & Git Pre-Commit 훅',
    hookDesc: '에이전트 편집 후 또는 Git 커밋 시 Precision Lab UI 감사를 자동으로 실행합니다.',
    hookTargetLabel: '훅 대상',
    copyAgentHook: 'Agent 훅 복사',
    copiedAgentHook: '훅 복사됨',
    slopStackLabel: 'Slop 스택',
    templateSlopRiskBadge: '템플릿 Slop 위험',
    designContractToggleLabel: 'DESIGN.md 계약 및 보유 프리미티브(선택)',
    designContractTextareaLabel: 'DESIGN.md 계약',
    designContractPlaceholder: 'Preset: a4-duo\nPolarity: light-only',
    ownedPrimitivesLabel: '보유 UI 프리미티브 (components/ui)',
    ownedPrimitivesPlaceholder: '예: data-table, dialog',
    ownedPrimitivesAdd: '추가',
  },
  es: {
    eyebrow: '20 reglas estáticas + 32 heurísticas UX profundas',
    title: 'Entorno de auditoría estática en vivo',
    subtitle:
      'Ejecuta el motor de auditoría TypeScript puro en Cloudflare Worker mediante TanStack Start Server Functions con paridad 1 a 1 respecto a scripts/audit-ui.mjs y MCP audit_ux_surface.',
    fixturesLabel: 'Cargar ejemplo del repositorio',
    cleanGroup: 'Ejemplos válidos',
    flawedGroup: 'Ejemplos con fallos',
    editorLabel: 'Código fuente',
    filenameLabel: 'Extensión objetivo',
    strictLabel: 'Modo estricto',
    strictOn: 'Estricto: ACTIVO (las advertencias fallan)',
    strictOff: 'Estricto: INACTIVO (solo fallan errores)',
    runAudit: 'Ejecutar auditoría Worker',
    running: 'Auditando...',
    resetClean: 'Cargar TSX válido',
    verdictPass: 'APROBADO',
    verdictFail: 'FALLIDO',
    uxScoreLabel: 'Puntuación UX',
    errorsLabel: 'Errores',
    warningsLabel: 'Advertencias',
    totalFindingsLabel: 'Hallazgos',
    modeLabel: 'Puerta',
    modeStrict: 'Estricto',
    modeStandard: 'Estándar',
    findingsHeading: 'Hallazgos línea por línea',
    noFindingsTitle: 'Cero infracciones detectadas',
    noFindingsDesc: 'Este código superó las 20 reglas estáticas y las 32 heurísticas UX profundas de Precision Lab UI.',
    linePrefix: 'Línea',
    remediationLabel: 'Remediación',
    suggestedPatchLabel: 'Parche sugerido',
    copyPatch: 'Copiar parche',
    copiedPatch: 'Copiado',
    loadAiSlop: 'Cargar ejemplo AI-Slop',
    repairPromptHeading: 'Prompt de reparación IA (1 clic)',
    targetAgentLabel: 'Asistente',
    copyRepairPrompt: 'Copiar Prompt de reparación',
    copiedRepairPrompt: 'Prompt copiado',
    previewPromptShow: 'Ver vista previa',
    previewPromptHide: 'Ocultar vista previa',
    errorBannerPrefix: 'Error en la solicitud de auditoría:',
    ruleSeverityError: 'ERROR',
    ruleSeverityWarn: 'ADVERTENCIA',
    ruleSeverityInfo: 'INFO',
    batchHeading: 'Auditoría por lotes multiarchivo',
    batchHint: 'Arrastra hasta 25 archivos UI (.tsx, .jsx, .ts, .js, .vue, .svelte, .css, .html — máx. 512KB en total).',
    batchBrowse: 'Seleccionar archivos',
    loadBatchSample: 'Cargar ejemplo AI de 3 archivos',
    clearBatch: 'Limpiar lote',
    batchFilesLabel: 'Archivos del lote',
    batchErrorUnsupported: 'No se encontraron archivos UI compatibles (.tsx, .jsx, .ts, .js, .mjs, .cjs, .vue, .svelte, .css, .html).',
    batchErrorTooMany: 'Límite superado: selecciona como máximo 25 archivos.',
    batchErrorTooLarge: 'Tamaño superado: el total debe ser <= 512KB.',
    ciGateHeading: 'Puerta PR de GitHub Actions',
    ciGateDesc: 'Falla los PR por debajo del umbral UX y emite anotaciones en línea por archivo.',
    copyCiStep: 'Copiar paso CI',
    copiedCiStep: 'Paso CI copiado',
    autoFixSafeRules: 'Autocorregir reglas seguras',
    autoFixApplied: 'Correcciones seguras aplicadas',
    autoFixNothing: 'Sin correcciones seguras pendientes',
    migrateTokens: 'Migrar colores fijos a Tokens',
    migrateTokensApplied: 'Tokens migrados',
    migrateTokensNothing: 'Sin colores fijos',
    hookHeading: 'Hook de Agente y Git Pre-Commit',
    hookDesc: 'Ejecuta las comprobaciones de Precision Lab UI tras cada edición del agente o commit de Git.',
    hookTargetLabel: 'Destino del Hook',
    copyAgentHook: 'Copiar Hook de Agente',
    copiedAgentHook: 'Hook copiado',
    slopStackLabel: 'Slop Stack',
    templateSlopRiskBadge: 'Riesgo de Template Slop',
    designContractToggleLabel: 'Contrato DESIGN.md y Primitivas propias (Opcional)',
    designContractTextareaLabel: 'Contrato DESIGN.md',
    designContractPlaceholder: 'Preset: a4-duo\nPolarity: light-only',
    ownedPrimitivesLabel: 'Primitivas UI propias (components/ui)',
    ownedPrimitivesPlaceholder: 'ej. data-table, dialog',
    ownedPrimitivesAdd: 'Agregar',
  },
};

const REMEDIATION_HINTS: Record<Locale, Record<string, string>> = {
  en: {
    'no-ui-emoji':
      'Remove pictographic emojis and replace with crisp Lucide stroke icons (strokeWidth={1.75}) or monospace status pills.',
    'ios-input-zoom':
      'Add `text-base md:text-sm` (or CSS font-size >= 16px) on `<input>`, `<textarea>`, and `<select>` so iOS Safari does not auto-zoom.',
    'touch-target-44':
      'Ensure interactive controls (`button`, `a`, `[role="button"]`, `[role="tab"]`) include `min-h-11 min-w-11` (>= 44x44px).',
    'dvh-viewport':
      'Replace static vh / `h-screen` with dynamic viewport units (`min-h-[100dvh]` or `max-h-[90dvh]`).',
    'reduced-motion-guard':
      'Wrap CSS animations/transitions in `@media (prefers-reduced-motion: reduce)` and gate `requestAnimationFrame` with `prefers-reduced-motion`.',
    'forbidden-surface-gradient':
      'Remove gradients from tables, form inputs, and sidebars. Reserve brand gradients strictly for hero/action surfaces.',
    'shadow-stacking':
      'Replace stacked `shadow-*` utilities or multi-layer `box-shadow` with `1px` hairline borders (`border-[var(--border-hairline)]`).',
    'no-raw-template-leak':
      'Replace unrendered template placeholders with real bound values or remove leaked placeholder syntax from UI copy.',
    'ime-safe-enter-submit':
      'Guard Enter key handlers with `if (e.nativeEvent.isComposing || e.keyCode === 229) return;` so CJK/Vietnamese IME confirmation never submits prematurely.',
    'color-scheme-meta-sync':
      'Sync both `document.documentElement.style.colorScheme` and `meta[name="color-scheme"].content` whenever toggling `.dark` or `data-theme`.',
    'overflow-risk-layout':
      'Add `min-w-0` on flex/grid children with long text or tables, and wrap wide tables in `overflow-x-auto max-w-full`.',
    'content-visibility-trap':
      'Replace `content-visibility: auto` on wrappers above `<footer>` with `contain: layout style` so offscreen subtrees and anchor targets always paint.',
    'missing-touch-action':
      'Add `touch-action: manipulation` on `:where(a, button, [role="tab"], [role="button"], input, select, textarea)` in your global CSS entry.',
    'hardcoded-accent-foreground':
      'Replace hardcoded `text-white`, `text-black`, `text-[#fff]`, or `text-[#000]` on accent/gradient surfaces with `text-[var(--on-brand-gradient)]` or `text-[var(--brand-foreground)]`.',
    'oklch-apca-palette-contrast':
      'Replace hardcoded low-contrast hex pairs or arbitrary colors with verified OKLCH/APCA token pairs (`var(--brand-foreground)`, `var(--on-brand-gradient)`) meeting WCAG AA >= 4.5:1.',
    'theme-inline-var':
      'Use `@theme inline { ... }` when referencing CSS custom properties inside a Tailwind v4 `@theme` block.',
    'img-alt-required':
      'Add a descriptive `alt` attribute (or `alt=""` for decorative images) to every `<img>` element.',
    'focus-visible-ring':
      'Pair `outline-none` with an explicit `focus-visible:ring-2` (or `:focus-visible` indicator) so keyboard users retain a clear focus ring.',
    'tailwind-v4-color-wrap':
      'Never wrap OKLCH/RGB/var(--...) tokens inside `hsl(var(--...))` in Tailwind v4; use `var(--...)` directly or `@theme inline`.',
    'tailwind-mixed-v3-v4':
      'Do not mix Tailwind v3 `@tailwind base/components/utilities` or `tailwind.config.*` with Tailwind v4 `@import "tailwindcss"` / `@theme` in the same project.',
    'raf-lifecycle-guard':
      'Pause `requestAnimationFrame` loops when off-screen (`IntersectionObserver`), hidden (`visibilitychange`), or `prefers-reduced-motion` is enabled.',
    'dialog-dismiss-guard':
      'Add `closedby="any"` or backdrop dismiss plus `overscroll-behavior: contain` (`overscroll-contain`) on `<dialog>` overlays.',
    'icon-button-aria-label':
      'Provide `aria-label`, `aria-labelledby`, or `.sr-only` text on icon-only `<button>` elements.',
    'flex-overflow-risk':
      'Add `min-w-0` on flex/grid children containing `<code>`/`<' + 'pre>` or long unbroken text.',
    'sticky-ancestor-overflow':
      'Replace `overflow-hidden` / `overflow-x-hidden` on `html`, `body`, and layout/shell wrappers with `overflow-x-clip` so `position: sticky` stays pinned.',
    'non-semantic-click-handler':
      'Replace clickable `<div>`/`<span>` elements with a native `<button type="button">` or add `role="button"`, `tabIndex={0}`, and `onKeyDown`.',
    'unlabeled-form-control':
      'Associate every `<input>`, `<select>`, and `<textarea>` with `<label htmlFor>`, an enclosing `<label>`, `aria-label`, `aria-labelledby`, or `title`.',
    'unguarded-mobile-backdrop-blur':
      'Gate heavy `backdrop-blur-*` (`md`/`lg`/`xl`/`2xl`/`3xl`) behind `md:` (e.g. `md:backdrop-blur-md`) or use a crisp opaque/translucent surface.',
    'implicit-button-type':
      'Add explicit `type="button"` (or `type="submit"`/`type="reset"`) on `<button>` elements to prevent accidental form submission.',
    'dead-interactive-link':
      'Replace dead `href="#"` or `javascript:` links with a `<button type="button">` for actions or a real route/fragment `#section-id`.',
    'z-index-arms-race':
      'Replace arbitrary `z-[999]` / `zIndex: 9999` values with semantic layering tokens or `z-10`–`z-50`.',
    'unsized-img-cls':
      'Add explicit `width` and `height` attributes (or `aspect-*`/`w-* h-*`/`size-*`/`fill`) on `<img>` elements to prevent Cumulative Layout Shift (CLS).',
    'arbitrary-color-drift':
      'Replace hardcoded arbitrary hex Tailwind utilities (`bg-[#...]`, `text-[#...]`) with semantic CSS variables (`var(--surface-*)`, `var(--text-*)`).',
    'unwrapped-wide-table':
      'Wrap `<table>` in an `overflow-x-auto` (or `overflow-auto` / `overflow-x-scroll`) container so wide tables scroll horizontally on mobile.',
    'form-autocomplete-wiring':
      'Add explicit `autoComplete` (`email`, `current-password`, `new-password`, `tel`) on email/password/tel `<input>` elements inside `<form>`.',
    'fixed-bottom-safe-area':
      'Add `pb-[env(safe-area-inset-bottom)]` or `pb-safe` on `fixed bottom-0` bars so content clears mobile home indicators.',
    'react-hook-in-callback':
      'Never call React hooks (`useState`, `useEffect`, `useMemo`, etc.) inside `.map()`, `.filter()`, or `.forEach()` callbacks; extract a child component and call the hook at its top level.',
    'ai-placeholder-copy-leak':
      'Replace unreplaced AI placeholder copy/data ("Lorem ipsum", "m@example.com", "Acme Inc", "Elevate your workflow", "+20.1% from last month", "John Doe", "Oops! Something went wrong") with domain-authentic copy.',
    'decorative-blur-orb-spam':
      'Remove stacked decorative `blur-3xl` / `blur-[80px+]` `rounded-full` glow orbs and replace with 1px hairlines or subtle coordinate grids.',
    'gradient-heading-clip':
      'Use crisp solid typography (`text-[var(--text-primary)]`) on `<h1>`–`<h3>` headings instead of `bg-clip-text text-transparent` gradients.',
    'design-contract-drift':
      'Align polarity (`dark:` vs `bg-white`), palette tokens (avoid unmapped `indigo`/`violet`/`purple` utilities), and reuse existing `components/ui/` primitives instead of raw `<table>`/`<dialog>`.',
    'rigid-desktop-grid':
      'Collapse unprefixed `grid-cols-4`..`grid-cols-12` and fixed `grid-cols-[200px+]` tracks with `grid-cols-1` + responsive `md:` prefixes, and guard `w-[380px+]` elements with `max-w-full` or `overflow-x-auto`.',
    'unhandled-async-triad':
      'Handle all three async lifecycle states (`loading` skeleton/spinner, `error` alert/boundary, and `empty` fallback) when rendering `.map()` over fetched data.',
    'multi-route-layout-drift':
      'Align route container `mx-auto max-w-*` widths and `<PageShell>` wrappers across sibling routes and DESIGN.md.',
    'unpaired-polarity-surface':
      'Pair hardcoded light-only Tailwind utilities (`bg-white`, `bg-gray-50`, `text-slate-900`, `border-zinc-200`) with `dark:` variants or semantic CSS variables.',
    'ssr-hydration-hazard':
      'Defer browser-only (`localStorage`, `window`, `navigator`) and non-deterministic (`Date.now()`, `Math.random()`) reads to `useEffect` or client-only state.',
    'form-submit-hazard':
      'Wire `<form>` with `onSubmit` (or `action` / `method="dialog"`) and guard async submit buttons with `disabled` or `aria-disabled`.',
    'touch-hover-only-disclosure':
      'Pair `group-hover:` disclosure controls with `focus-visible:`, `group-focus-within:`, or mobile `max-md:` visibility so touch and keyboard users can reach them.',
    'destructive-action-unguarded':
      'Guard irreversible destructive buttons (delete account/project, revoke token/access, drop table) behind an `AlertDialog`/`ConfirmDialog` or explicit two-step confirmation state.',
    'accessible-chart-and-svg':
      'Add `aria-label`, `aria-labelledby`, or a `<title>` element to chart-scale `<svg>` elements, or mark decorative SVGs with `aria-hidden="true"`.',
  },
  vi: {
    'no-ui-emoji':
      'Loại bỏ emoji và thay bằng icon nét Lucide (`strokeWidth={1.75}`) hoặc nhãn trạng thái monospace.',
    'ios-input-zoom':
      'Thêm `text-base md:text-sm` (hoặc CSS font-size >= 16px) cho `<input>`, `<textarea>`, `<select>` để tránh iOS Safari tự động phóng to.',
    'touch-target-44':
      'Đảm bảo các phần tử tương tác (`button`, `a`, `[role="button"]`, `[role="tab"]`) có `min-h-11 min-w-11` (>= 44x44px).',
    'dvh-viewport':
      'Thay vh tĩnh / `h-screen` bằng đơn vị động (`min-h-[100dvh]` hoặc `max-h-[90dvh]`) để tránh thanh địa chỉ mobile che khuất.',
    'reduced-motion-guard':
      'Bọc animation/transition trong `@media (prefers-reduced-motion: reduce)` và kiểm tra `prefers-reduced-motion` trước khi chạy `requestAnimationFrame`.',
    'forbidden-surface-gradient':
      'Không dùng gradient trên bảng dữ liệu, ô nhập liệu hoặc thanh bên. Chỉ dùng gradient cho vùng hero/nút hành động chính.',
    'shadow-stacking':
      'Thay thế nhiều lớp `shadow-*` hoặc `box-shadow` chồng chéo bằng đường viền 1px (`border-[var(--border-hairline)]`).',
    'no-raw-template-leak':
      'Thay thế các chuỗi giữ chỗ chưa được thay thế bằng dữ liệu thật trong giao diện người dùng.',
    'ime-safe-enter-submit':
      'Bảo vệ trình xử lý phím Enter bằng `if (e.nativeEvent.isComposing || e.keyCode === 229) return;` để bộ gõ tiếng Việt/CJK không gửi nhầm.',
    'color-scheme-meta-sync':
      'Đồng bộ cả `document.documentElement.style.colorScheme` và `meta[name="color-scheme"].content` khi đổi `.dark` hoặc `data-theme`.',
    'overflow-risk-layout':
      'Thêm `min-w-0` cho phần tử con flex/grid và bọc bảng rộng trong `overflow-x-auto max-w-full`.',
    'content-visibility-trap':
      'Thay `content-visibility: auto` trên các khối phía trên `<footer>` bằng `contain: layout style` để không bị lỗi ẩn nội dung.',
    'missing-touch-action':
      'Thêm `touch-action: manipulation` cho `:where(a, button, [role="tab"], [role="button"], input, select, textarea)` trong tệp CSS gốc.',
    'hardcoded-accent-foreground':
      'Thay thế `text-white`, `text-black`, `text-[#fff]` hoặc `text-[#000]` cố định trên nền nhấn/gradient bằng `text-[var(--on-brand-gradient)]` hoặc `text-[var(--brand-foreground)]`.',
    'oklch-apca-palette-contrast':
      'Thay thế các cặp mã màu hex độ tương phản thấp bằng token OKLCH/APCA đã kiểm chứng (`var(--brand-foreground)`, `var(--on-brand-gradient)`) đạt chuẩn WCAG AA >= 4.5:1.',
    'theme-inline-var':
      'Dùng `@theme inline { ... }` khi tham chiếu CSS custom properties bên trong khối `@theme` của Tailwind v4.',
    'img-alt-required':
      'Thêm thuộc tính `alt` mô tả (hoặc `alt=""` cho ảnh trang trí) trên mọi thẻ `<img>`.',
    'focus-visible-ring':
      'Luôn ghép `outline-none` cùng `focus-visible:ring-2` (hoặc `:focus-visible`) để người dùng bàn phím thấy rõ vòng focus.',
    'tailwind-v4-color-wrap':
      'Không bọc biến OKLCH/RGB/var(--...) trong `hsl(var(--...))` ở Tailwind v4; hãy dùng trực tiếp `var(--...)` hoặc `@theme inline`.',
    'tailwind-mixed-v3-v4':
      'Không trộn lẫn cú pháp Tailwind v3 (`@tailwind`, `tailwind.config.*`) với Tailwind v4 (`@import "tailwindcss"`, `@theme`) trong cùng dự án.',
    'raf-lifecycle-guard':
      'Tạm dừng vòng lặp `requestAnimationFrame` khi ngoài màn hình (`IntersectionObserver`), ẩn tab (`visibilitychange`) hoặc bật `prefers-reduced-motion`.',
    'dialog-dismiss-guard':
      'Thêm `closedby="any"` hoặc đóng qua backdrop cùng `overscroll-behavior: contain` (`overscroll-contain`) trên `<dialog>`.',
    'icon-button-aria-label':
      'Cung cấp `aria-label`, `aria-labelledby` hoặc văn bản `.sr-only` cho `<button>` chỉ có icon.',
    'flex-overflow-risk':
      'Thêm `min-w-0` cho phần tử con flex chứa `<code>`/`<' + 'pre>` hoặc chuỗi dài không ngắt dòng.',
    'sticky-ancestor-overflow':
      'Thay `overflow-hidden` / `overflow-x-hidden` trên `html`, `body` và khung bao layout bằng `overflow-x-clip` để `position: sticky` hoạt động.',
    'non-semantic-click-handler':
      'Thay thế `<div>`/`<span>` có sự kiện click bằng `<button type="button">` chuẩn hoặc thêm `role="button"`, `tabIndex={0}` và `onKeyDown`.',
    'unlabeled-form-control':
      'Gắn `<label htmlFor>`, bọc trong `<label>`, hoặc thêm `aria-label` / `aria-labelledby` / `title` cho `<input>`, `<select>`, `<textarea>`.',
    'unguarded-mobile-backdrop-blur':
      'Giới hạn `backdrop-blur-*` nặng (`md`/`lg`/`xl`/`2xl`/`3xl`) sau `md:` (ví dụ `md:backdrop-blur-md`) hoặc dùng nền đặc/bán trong suốt.',
    'implicit-button-type':
      'Thêm `type="button"` (hoặc `type="submit"`/`type="reset"`) rõ ràng cho `<button>` để tránh gửi biểu mẫu ngoài ý muốn.',
    'dead-interactive-link':
      'Thay thế liên kết chết `href="#"` hoặc `javascript:` bằng `<button type="button">` cho hành động hoặc đường dẫn/neo `#section-id` hợp lệ.',
    'z-index-arms-race':
      'Thay `z-[999]` / `zIndex: 9999` tùy ý bằng token phân lớp ngữ nghĩa hoặc thang chuẩn `z-10`–`z-50`.',
    'unsized-img-cls':
      'Thêm `width` và `height` rõ ràng (hoặc `aspect-*`/`w-* h-*`/`size-*`/`fill`) cho `<img>` để tránh dịch chuyển bố cục (CLS).',
    'arbitrary-color-drift':
      'Thay thế các lớp màu hex tùy ý (`bg-[#...]`, `text-[#...]`) bằng biến CSS ngữ nghĩa (`var(--surface-*)`, `var(--text-*)`).',
    'unwrapped-wide-table':
      'Bọc `<table>` trong khung `overflow-x-auto` (hoặc `overflow-auto` / `overflow-x-scroll`) để bảng rộng cuộn ngang an toàn trên mobile.',
    'form-autocomplete-wiring':
      'Thêm thuộc tính `autoComplete` (`email`, `current-password`, `new-password`, `tel`) cho các `<input>` email/password/tel trong `<form>`.',
    'fixed-bottom-safe-area':
      'Thêm `pb-[env(safe-area-inset-bottom)]` hoặc `pb-safe` cho thanh `fixed bottom-0` để tránh thanh điều hướng dưới cùng trên mobile.',
    'react-hook-in-callback':
      'Không gọi React hook (`useState`, `useEffect`, `useMemo`, v.v.) bên trong callback `.map()`, `.filter()`, `.forEach()`; hãy tách thành component con và gọi hook ở cấp cao nhất của nó.',
    'ai-placeholder-copy-leak':
      'Thay thế văn bản/dữ liệu mẫu AI chưa chỉnh sửa ("Lorem ipsum", "m@example.com", "Acme Inc", "Elevate your workflow", "+20.1% from last month", "John Doe", "Oops! Something went wrong") bằng nội dung đúng miền nghiệp vụ.',
    'decorative-blur-orb-spam':
      'Loại bỏ các khối cầu phát sáng `blur-3xl` / `blur-[80px+]` `rounded-full` xếp chồng trang trí; thay bằng viền mảnh 1px hoặc lưới tọa độ tinh tế.',
    'gradient-heading-clip':
      'Dùng kiểu chữ đơn sắc sắc nét (`text-[var(--text-primary)]`) cho tiêu đề `<h1>`–`<h3>` thay vì hiệu ứng `bg-clip-text text-transparent`.',
    'design-contract-drift':
      'Tuân thủ cực tính giao diện (`dark:` hoặc `bg-white`), bảng màu của DESIGN.md (tránh `indigo`/`violet`/`purple` mặc định) và tái sử dụng primitive trong `components/ui/` thay vì viết lại `<table>`/`<dialog>`.',
    'rigid-desktop-grid':
      'Thu gọn `grid-cols-4`..`grid-cols-12` và `grid-cols-[200px+]` bằng `grid-cols-1` + tiền tố `md:`, đồng thời bọc phần tử `w-[380px+]` với `max-w-full` hoặc `overflow-x-auto`.',
    'unhandled-async-triad':
      'Xử lý đầy đủ 3 trạng thái vòng đời bất đồng bộ (`loading`, `error` với `role="alert"`, và `empty`) khi render danh sách `.map()` từ dữ liệu tải bất đồng bộ.',
    'multi-route-layout-drift':
      'Đồng bộ vùng chứa `mx-auto max-w-*` và `<PageShell>` giữa các route cùng cấp theo hợp đồng DESIGN.md.',
    'unpaired-polarity-surface':
      'Ghép cặp class nền/chữ sáng cứng (`bg-white`, `bg-gray-50`, `text-slate-900`, `border-zinc-200`) với tiền tố `dark:` hoặc biến CSS ngữ nghĩa.',
    'ssr-hydration-hazard':
      'Chuyển các lời gọi chỉ có trên trình duyệt (`localStorage`, `window`, `navigator`) hoặc giá trị không tất định (`Date.now()`, `Math.random()`) vào `useEffect` để tránh lỗi hydration SSR.',
    'form-submit-hazard':
      'Gắn `onSubmit` (hoặc `action` / `method="dialog"`) cho `<form>` và thêm `disabled` hoặc `aria-disabled` cho nút `type="submit"` khi xử lý submit bất đồng bộ.',
    'touch-hover-only-disclosure':
      'Kết hợp điều khiển ẩn hiện theo `group-hover:` với `focus-visible:`, `group-focus-within:`, hoặc `max-md:` để người dùng cảm ứng và bàn phím vẫn thao tác được.',
    'destructive-action-unguarded':
      'Bảo vệ các nút hủy diệt không thể hoàn tác (xóa tài khoản/dự án, thu hồi token/quyền, drop table) bằng `AlertDialog`/`ConfirmDialog` hoặc bước xác nhận hai lần.',
    'accessible-chart-and-svg':
      'Thêm `aria-label`, `aria-labelledby`, hoặc thẻ `<title>` cho `<svg>` biểu đồ kích thước lớn, hoặc gắn `aria-hidden="true"` nếu chỉ mang tính trang trí.',
  },
  zh: {
    'no-ui-emoji':
      '移除象形 Emoji，改用清晰的 Lucide 描边图标（strokeWidth={1.75}）或等宽状态标签。',
    'ios-input-zoom':
      '为 `<input>`、`<textarea>` 和 `<select>` 添加 `text-base md:text-sm`（或 CSS font-size >= 16px），防止 iOS Safari 自动放大。',
    'touch-target-44':
      '确保交互控件（`button`、`a`、`[role="button"]`、`[role="tab"]`）包含 `min-h-11 min-w-11`（>= 44x44px）。',
    'dvh-viewport':
      '将静态 vh / `h-screen` 替换为动态视口单位（`min-h-[100dvh]` 或 `max-h-[90dvh]`）。',
    'reduced-motion-guard':
      '用 `@media (prefers-reduced-motion: reduce)` 包裹 CSS 动画/过渡，并在执行 `requestAnimationFrame` 前检查 `prefers-reduced-motion`。',
    'forbidden-surface-gradient':
      '移除表格、表单输入框与侧边栏上的渐变背景，仅在 Hero 或主操作表面使用品牌渐变。',
    'shadow-stacking':
      '将多层 `shadow-*` 工具类或多重 `box-shadow` 替换为 1px 细线边框（`border-[var(--border-hairline)]`）。',
    'no-raw-template-leak':
      '将未渲染的模板占位符替换为真实绑定值，或从界面文案中移除泄露的占位符语法。',
    'ime-safe-enter-submit':
      '使用 `if (e.nativeEvent.isComposing || e.keyCode === 229) return;` 保护 Enter 键处理，避免中日韩/越南语输入法确认选词时误提交。',
    'color-scheme-meta-sync':
      '切换 `.dark` 或 `data-theme` 时，同步更新 `document.documentElement.style.colorScheme` 与 `meta[name="color-scheme"].content`。',
    'overflow-risk-layout':
      '为含长文本或表格的 flex/grid 子项添加 `min-w-0`，并用 `overflow-x-auto max-w-full` 包裹宽表格。',
    'content-visibility-trap':
      '将 `<footer>` 上方容器的 `content-visibility: auto` 替换为 `contain: layout style`，防止屏外子树或锚点目标被隐藏。',
    'missing-touch-action':
      '在全局 CSS 入口为 `:where(a, button, [role="tab"], [role="button"], input, select, textarea)` 添加 `touch-action: manipulation`。',
    'hardcoded-accent-foreground':
      '将强调色/渐变表面上硬编码的 `text-white`、`text-black`、`text-[#fff]` 或 `text-[#000]` 替换为 `text-[var(--on-brand-gradient)]` 或 `text-[var(--brand-foreground)]`。',
    'oklch-apca-palette-contrast':
      '将低对比度的硬编码十六进制配色替换为经过验证的 OKLCH/APCA 令牌组合（`var(--brand-foreground)`、`var(--on-brand-gradient)`），确保满足 WCAG AA >= 4.5:1。',
    'theme-inline-var':
      '在 Tailwind v4 的 `@theme` 块中引用 CSS 变量时请使用 `@theme inline { ... }`。',
    'img-alt-required':
      '为每个 `<img>` 元素添加描述性的 `alt` 属性（装饰性图片使用 `alt=""`）。',
    'focus-visible-ring':
      '使用 `outline-none` 时请搭配 `focus-visible:ring-2`（或 `:focus-visible`）以保留键盘焦点环。',
    'tailwind-v4-color-wrap':
      'Tailwind v4 中切勿用 `hsl(var(--...))` 包裹 OKLCH/RGB 变量；请直接使用 `var(--...)` 或 `@theme inline`。',
    'tailwind-mixed-v3-v4':
      '请勿在同一项目中混用 Tailwind v3（`@tailwind`、`tailwind.config.*`）与 Tailwind v4（`@import "tailwindcss"`、`@theme`）语法。',
    'raf-lifecycle-guard':
      '当元素离开视口（`IntersectionObserver`）、页面隐藏（`visibilitychange`）或开启 `prefers-reduced-motion` 时暂停 `requestAnimationFrame` 循环。',
    'dialog-dismiss-guard':
      '为 `<dialog>` 弹窗添加 `closedby="any"` 或背景点击关闭，并设置 `overscroll-behavior: contain`（`overscroll-contain`）。',
    'icon-button-aria-label':
      '为纯图标 `<button>` 提供 `aria-label`、`aria-labelledby` 或 `.sr-only` 文本。',
    'flex-overflow-risk':
      '为包含 `<code>`/`<' + 'pre>` 或长连续文本的 flex 子项添加 `min-w-0`。',
    'sticky-ancestor-overflow':
      '将 `html`、`body` 或布局容器上的 `overflow-hidden` / `overflow-x-hidden` 替换为 `overflow-x-clip`，避免破坏 `position: sticky`。',
    'non-semantic-click-handler':
      '将可点击的 `<div>`/`<span>` 替换为原生 `<button type="button">`，或添加 `role="button"`、`tabIndex={0}` 与 `onKeyDown`。',
    'unlabeled-form-control':
      '为 `<input>`、`<select>`、`<textarea>` 关联 `<label htmlFor>`、外层 `<label>`、`aria-label`、`aria-labelledby` 或 `title`。',
    'unguarded-mobile-backdrop-blur':
      '将重度 `backdrop-blur-*`（`md`/`lg`/`xl`/`2xl`/`3xl`）限制在 `md:` 断点下（如 `md:backdrop-blur-md`），移动端使用纯色或半透明表面。',
    'implicit-button-type':
      '为 `<button>` 显式添加 `type="button"`（或 `type="submit"`/`type="reset"`），防止在表单中意外触发表单提交。',
    'dead-interactive-link':
      '将无效的 `href="#"` 或 `javascript:` 链接替换为 `<button type="button">`（用于交互操作）或真实路由/锚点 `#section-id`。',
    'z-index-arms-race':
      '将任意三位数的 `z-[999]` / `zIndex: 9999` 替换为语义化层级 Token 或标准 `z-10`–`z-50`。',
    'unsized-img-cls':
      '为 `<img>` 添加显式 `width` 与 `height` 属性（或 `aspect-*`/`w-* h-*`/`size-*`/`fill`），防止累计布局偏移（CLS）。',
    'arbitrary-color-drift':
      '将硬编码的任意十六进制 Tailwind 颜色工具类（`bg-[#...]`、`text-[#...]`）替换为语义化 CSS 变量（`var(--surface-*)`、`var(--text-*)`）。',
    'unwrapped-wide-table':
      '用 `overflow-x-auto`（或 `overflow-auto` / `overflow-x-scroll`）容器包裹 `<table>`，避免宽表格在移动端横向溢出。',
    'form-autocomplete-wiring':
      '为 `<form>` 中的 email/password/tel `<input>` 添加显式 `autoComplete` 属性以支持自动填充与密码管理器。',
    'fixed-bottom-safe-area':
      '为 `fixed bottom-0` 底栏添加 `pb-[env(safe-area-inset-bottom)]` 或 `pb-safe`，避开移动端底部手势条。',
    'react-hook-in-callback':
      '切勿在 `.map()`、`.filter()` 或 `.forEach()` 回调中调用 React Hook（`useState`、`useEffect`、`useMemo` 等）；请提取子组件并在其顶层调用 Hook。',
    'ai-placeholder-copy-leak':
      '将未替换的 AI 占位文案与数据（如 "Lorem ipsum"、"m@example.com"、"Acme Inc"、"Elevate your workflow"、"+20.1% from last month"、"John Doe"、"Oops! Something went wrong"）替换为真实业务文案。',
    'decorative-blur-orb-spam':
      '移除堆叠的装饰性 `blur-3xl` / `blur-[80px+]` `rounded-full` 光晕球，改用 1px 细线边框或细腻坐标网格。',
    'gradient-heading-clip':
      '在 `<h1>`–`<h3>` 标题中使用高对比度纯色排版（`text-[var(--text-primary)]`），避免 `bg-clip-text text-transparent` 渐变裁剪。',
    'design-contract-drift':
      '与 DESIGN.md 的明暗极性（`dark:` 与 `bg-white`）、配色令牌（避免未映射的 `indigo`/`violet`/`purple` 类名）保持一致，并复用 `components/ui/` 已有原语而非手写 `<table>`/`<dialog>`。',
    'rigid-desktop-grid':
      '为未加响应式前缀的 `grid-cols-4`..`grid-cols-12` 或固定像素轨道添加 `grid-cols-1` + `md:` 折叠，并为 `w-[380px+]` 元素添加 `max-w-full` 或 `overflow-x-auto`。',
    'unhandled-async-triad':
      '在使用 `.map()` 渲染异步数据列表时，完整处理加载中（loading）、错误提示（error）与空状态（empty）三个分支。',
    'multi-route-layout-drift':
      '保持各路由页面容器（`mx-auto max-w-*`）与 `<PageShell>` 包装器与 DESIGN.md 及同级路由一致。',
    'unpaired-polarity-surface':
      '为硬编码浅色工具类（`bg-white`、`bg-gray-50`、`text-slate-900`、`border-zinc-200`）补充 `dark:` 变体或改用语义化 CSS 变量。',
    'ssr-hydration-hazard':
      '将仅浏览器可用的 API（`localStorage`、`window`、`navigator`）和非确定性值（`Date.now()`、`Math.random()`）延后至 `useEffect` 中读取，避免 SSR 水合不一致。',
    'form-submit-hazard':
      '为 `<form>` 绑定 `onSubmit`（或 `action` / `method="dialog"`），并在异步提交期间为 `type="submit"` 按钮添加 `disabled` 或 `aria-disabled`。',
    'touch-hover-only-disclosure':
      '为依赖 `group-hover:` 显隐的控件补充 `focus-visible:`、`group-focus-within:` 或移动端 `max-md:` 回退，确保触控和键盘用户可访问。',
    'destructive-action-unguarded':
      '将不可逆的高危操作按钮（删除账号/项目、吊销令牌、删表等）置于 `AlertDialog`/`ConfirmDialog` 或显式二次确认状态之后。',
    'accessible-chart-and-svg':
      '为图表尺寸的 `<svg>` 添加 `aria-label`、`aria-labelledby` 或 `<title>` 元素；若为纯装饰图形，请标记 `aria-hidden="true"`。',
  },
  ja: {
    'no-ui-emoji':
      '絵文字を削除し、シャープな Lucide ストロークアイコン（strokeWidth={1.75}）または等幅ステータスピルに置き換えてください。',
    'ios-input-zoom':
      'iOS Safari の自動ズームを防ぐため、`<input>`、`<textarea>`、`<select>` に `text-base md:text-sm`（または font-size >= 16px）を追加してください。',
    'touch-target-44':
      'インタラクティブ要素（`button`、`a`、`[role="button"]`、`[role="tab"]`）に `min-h-11 min-w-11`（>= 44x44px）を含めてください。',
    'dvh-viewport':
      '静的な vh / `h-screen` を動的ビューポート単位（`min-h-[100dvh]` または `max-h-[90dvh]`）に置き換えてください。',
    'reduced-motion-guard':
      'CSS アニメーション/トランジションを `@media (prefers-reduced-motion: reduce)` で囲み、`requestAnimationFrame` 実行前に低減設定を確認してください。',
    'forbidden-surface-gradient':
      'テーブル、フォーム入力、サイドバーからグラデーションを削除し、ブランドグラデーションは Hero や主要 CTA 表面に限定してください。',
    'shadow-stacking':
      '多重の `shadow-*` ユーティリティや多層 `box-shadow` を 1px ヘアラインボーダー（`border-[var(--border-hairline)]`）に置き換えてください。',
    'no-raw-template-leak':
      '未展開のテンプレートプレースホルダーを実際のバインド値に置き換えるか、UI コピーから削除してください。',
    'ime-safe-enter-submit':
      '日本語/CJK/ベトナム語 IME 変換確定時の誤送信を防ぐため、Enter キー処理に `if (e.nativeEvent.isComposing || e.keyCode === 229) return;` を追加してください。',
    'color-scheme-meta-sync':
      '`.dark` または `data-theme` の切り替え時に `document.documentElement.style.colorScheme` と `meta[name="color-scheme"].content` の両方を同期してください。',
    'overflow-risk-layout':
      '長いテキストやテーブルを含む flex/grid 子要素に `min-w-0` を付与し、幅広テーブルを `overflow-x-auto max-w-full` で囲んでください。',
    'content-visibility-trap':
      '`<footer>` より上のラッパーにある `content-visibility: auto` を `contain: layout style` に置き換え、画面外サブツリーやアンカーの描画欠落を防いでください。',
    'missing-touch-action':
      'グローバル CSS エントリで `:where(a, button, [role="tab"], [role="button"], input, select, textarea)` に `touch-action: manipulation` を設定してください。',
    'hardcoded-accent-foreground':
      'アクセント/グラデーション面上の固定 `text-white`、`text-black`、`text-[#fff]`、`text-[#000]` を `text-[var(--on-brand-gradient)]` または `text-[var(--brand-foreground)]` に置き換えてください。',
    'oklch-apca-palette-contrast':
      '低コントラストの固定 16 進カラーを、WCAG AA >= 4.5:1 を満たす検証済み OKLCH/APCA トークンペア（`var(--brand-foreground)`、`var(--on-brand-gradient)`）に置き換えてください。',
    'theme-inline-var':
      'Tailwind v4 の `@theme` ブロック内で CSS カスタムプロパティを参照する場合は `@theme inline { ... }` を使用してください。',
    'img-alt-required':
      'すべての `<img>` 要素に `alt` 属性（装飾画像には `alt=""`）を指定してください。',
    'focus-visible-ring':
      '`outline-none` を使用する場合は `focus-visible:ring-2` などの `:focus-visible` フォーカスリングを併記してください。',
    'tailwind-v4-color-wrap':
      'Tailwind v4 で OKLCH/RGB 変数を `hsl(var(--...))` でラップしないでください。`var(--...)` または `@theme inline` を直接使用してください。',
    'tailwind-mixed-v3-v4':
      '同一プロジェクト内で Tailwind v3（`@tailwind`、`tailwind.config.*`）と Tailwind v4（`@import "tailwindcss"`、`@theme`）を混在させないでください。',
    'raf-lifecycle-guard':
      '画面外（`IntersectionObserver`）、非表示（`visibilitychange`）、または `prefers-reduced-motion` 有効時に `requestAnimationFrame` ループを一時停止してください。',
    'dialog-dismiss-guard':
      '`<dialog>` に `closedby="any"` または背景クリック閉じと `overscroll-behavior: contain`（`overscroll-contain`）を追加してください。',
    'icon-button-aria-label':
      'アイコンのみの `<button>` には `aria-label`、`aria-labelledby`、または `.sr-only` テキストを指定してください。',
    'flex-overflow-risk':
      '`<code>`/`<' + 'pre>` や長い連続テキストを含む flex 子要素に `min-w-0` を追加してください。',
    'sticky-ancestor-overflow':
      '`position: sticky` が効かなくなるため、`html`・`body`・レイアウトラッパーの `overflow-hidden` / `overflow-x-hidden` を `overflow-x-clip` に置き換えてください。',
    'non-semantic-click-handler':
      'クリック可能な `<div>`/`<span>` をネイティブの `<button type="button">` に置き換えるか、`role="button"`、`tabIndex={0}`、`onKeyDown` を追加してください。',
    'unlabeled-form-control':
      '`<input>`、`<select>`、`<textarea>` に `<label htmlFor>`、内包する `<label>`、`aria-label`、`aria-labelledby`、または `title` を関連付けてください。',
    'unguarded-mobile-backdrop-blur':
      '重い `backdrop-blur-*`（`md`/`lg`/`xl`/`2xl`/`3xl`）は `md:` 以降に限定（例: `md:backdrop-blur-md`）し、モバイルではソリッド/半透明サーフェスを使用してください。',
    'implicit-button-type':
      '意図しないフォーム送信を防ぐため、`<button>` に明示的な `type="button"`（または `submit`/`reset`）を指定してください。',
    'dead-interactive-link':
      '無効な `href="#"` や `javascript:` リンクは、アクション用の `<button type="button">` または有効なルート/フラグメント `#section-id` に置き換えてください。',
    'z-index-arms-race':
      '任意の `z-[999]` / `zIndex: 9999` をセマンティックなレイヤートークンまたは `z-10`–`z-50` に置き換えてください。',
    'unsized-img-cls':
      'CLS（Cumulative Layout Shift）を防ぐため、`<img>` に明示的な `width`/`height` または `aspect-*`/`w-* h-*`/`size-*`/`fill` を指定してください。',
    'arbitrary-color-drift':
      'ハードコードされた任意の 16 進 Tailwind カラー（`bg-[#...]`、`text-[#...]`）をセマンティックな CSS 変数（`var(--surface-*)`、`var(--text-*)`）に置き換えてください。',
    'unwrapped-wide-table':
      'モバイルでの横スクロール崩れを防ぐため、`<table>` を `overflow-x-auto`（または `overflow-auto` / `overflow-x-scroll`）コンテナで囲んでください。',
    'form-autocomplete-wiring':
      '`<form>` 内の email/password/tel `<input>` に `autoComplete` 属性を指定し、自動入力やパスワードマネージャーに対応させてください。',
    'fixed-bottom-safe-area':
      '`fixed bottom-0` バーに `pb-[env(safe-area-inset-bottom)]` または `pb-safe` を追加し、モバイルのホームインジケーターと重ならないようにしてください。',
    'react-hook-in-callback':
      '`.map()`、`.filter()`、`.forEach()` のコールバック内で React フック（`useState`、`useEffect`、`useMemo` など）を呼び出さないでください。子コンポーネントを切り出し、そのトップレベルでフックを呼び出してください。',
    'ai-placeholder-copy-leak':
      '未置換の AI プレースホルダー文言やダミーデータ（"Lorem ipsum"、"m@example.com"、"Acme Inc"、"Elevate your workflow"、"+20.1% from last month"、"John Doe"、"Oops! Something went wrong"）を実ドメインの文言に置き換えてください。',
    'decorative-blur-orb-spam':
      '装飾用の `blur-3xl` / `blur-[80px+]` `rounded-full` グローオーブの多重配置を削除し、1px ヘアライン境界線や座標グリッドに置き換えてください。',
    'gradient-heading-clip':
      '`<h1>`–`<h3>` の見出しには `bg-clip-text text-transparent` グラデーションではなく、視認性の高い単色テキスト（`text-[var(--text-primary)]`）を使用してください。',
    'design-contract-drift':
      'DESIGN.md の極性（`dark:` と `bg-white`）やカラーパレット（未定義の `indigo`/`violet`/`purple` を回避）に合わせ、生の `<table>`/`<dialog>` ではなく `components/ui/` の既存プリミティブを再利用してください。',
    'rigid-desktop-grid':
      'プレフィックスなしの `grid-cols-4`..`grid-cols-12` や固定幅トラックは `grid-cols-1` + `md:` で折りたたみ、`w-[380px+]` 要素には `max-w-full` または `overflow-x-auto` を付与してください。',
    'unhandled-async-triad':
      '非同期データ配列を `.map()` で描画する際は、読み込み中（loading）・エラー（error）・空状態（empty）の 3 つすべてを明示的に実装してください。',
    'multi-route-layout-drift':
      'ルートページの `mx-auto max-w-*` コンテナ幅と `<PageShell>` ラッパーを DESIGN.md および兄弟ルートと統一してください。',
    'unpaired-polarity-surface':
      'ハードコードされたライト専用クラス（`bg-white`、`bg-gray-50`、`text-slate-900`、`border-zinc-200`）には `dark:` バリアントを対にするか、セマンティック CSS 変数を使用してください。',
    'ssr-hydration-hazard':
      'ブラウザ専用 API（`localStorage`、`window`、`navigator`）や非決定的な値（`Date.now()`、`Math.random()`）の読み取りは `useEffect` に移し、SSR ハイドレーション不整合を防いでください。',
    'form-submit-hazard':
      '`<form>` に `onSubmit`（または `action` / `method="dialog"`）を設定し、非同期送信中は `type="submit"` ボタンに `disabled` または `aria-disabled` を付与してください。',
    'touch-hover-only-disclosure':
      '`group-hover:` で表示する操作要素には `focus-visible:`、`group-focus-within:`、または `max-md:` のフォールバックを併用し、タッチ・キーボード操作を可能にしてください。',
    'destructive-action-unguarded':
      '取り消せない破壊的操作ボタン（アカウント/プロジェクト削除、トークン失効など）は `AlertDialog`/`ConfirmDialog` または二段階確認で保護してください。',
    'accessible-chart-and-svg':
      'チャート規模の `<svg>` には `aria-label`、`aria-labelledby`、または `<title>` 要素を付与し、装飾用途の場合は `aria-hidden="true"` を指定してください。',
  },
  ko: {
    'no-ui-emoji':
      '이모지를 제거하고 선명한 Lucide 스트로크 아이콘(strokeWidth={1.75}) 또는 고정폭 상태 배지로 교체하세요.',
    'ios-input-zoom':
      'iOS Safari 자동 확대를 방지하려면 `<input>`, `<textarea>`, `<select>`에 `text-base md:text-sm`(또는 font-size >= 16px)을 추가하세요.',
    'touch-target-44':
      '상호작용 컨트롤(`button`, `a`, `[role="button"]`, `[role="tab"]`)에 `min-h-11 min-w-11`(>= 44x44px)을 포함하세요.',
    'dvh-viewport':
      '정적 vh / `h-screen`을 동적 뷰포트 단위(`min-h-[100dvh]` 또는 `max-h-[90dvh]`)로 교체하세요.',
    'reduced-motion-guard':
      'CSS 애니메이션/전환을 `@media (prefers-reduced-motion: reduce)`로 감싸고 `requestAnimationFrame` 실행 전 축소 모션 설정을 확인하세요.',
    'forbidden-surface-gradient':
      '테이블, 폼 입력, 사이드바에서 그라데이션을 제거하고 브랜드 그라데이션은 히어로 및 주요 CTA 표면에만 사용하세요.',
    'shadow-stacking':
      '중첩된 `shadow-*` 유틸리티나 다중 `box-shadow`를 1px 헤어라인 테두리(`border-[var(--border-hairline)]`)로 교체하세요.',
    'no-raw-template-leak':
      '렌더링되지 않은 템플릿 자리 표시자를 실제 바인딩 값으로 교체하거나 UI 문구에서 제거하세요.',
    'ime-safe-enter-submit':
      '한국어/CJK/베트남어 IME 조합 확정 시 오제출을 방지하려면 Enter 키 핸들러에 `if (e.nativeEvent.isComposing || e.keyCode === 229) return;`을 추가하세요.',
    'color-scheme-meta-sync':
      '`.dark` 또는 `data-theme` 전환 시 `document.documentElement.style.colorScheme`과 `meta[name="color-scheme"].content`를 모두 동기화하세요.',
    'overflow-risk-layout':
      '긴 텍스트나 테이블이 있는 flex/grid 자식에 `min-w-0`을 추가하고 넓은 테이블은 `overflow-x-auto max-w-full`로 감싸세요.',
    'content-visibility-trap':
      '`<footer>` 위 래퍼의 `content-visibility: auto`를 `contain: layout style`로 교체하여 화면 밖 하위 트리가 누락되지 않도록 하세요.',
    'missing-touch-action':
      '전역 CSS 진입점에서 `:where(a, button, [role="tab"], [role="button"], input, select, textarea)`에 `touch-action: manipulation`을 추가하세요.',
    'hardcoded-accent-foreground':
      '강조/그라데이션 표면의 고정 `text-white`, `text-black`, `text-[#fff]`, `text-[#000]`을 `text-[var(--on-brand-gradient)]` 또는 `text-[var(--brand-foreground)]`로 교체하세요.',
    'oklch-apca-palette-contrast':
      '저대비 고정 16진수 색상 쌍을 WCAG AA >= 4.5:1을 충족하는 검증된 OKLCH/APCA 토큰 쌍(`var(--brand-foreground)`, `var(--on-brand-gradient)`)으로 교체하세요.',
    'theme-inline-var':
      'Tailwind v4 `@theme` 블록에서 CSS 변수를 참조할 때는 `@theme inline { ... }`을 사용하세요.',
    'img-alt-required':
      '모든 `<img>` 요소에 설명적인 `alt` 속성(장식용 이미지는 `alt=""`)을 추가하세요.',
    'focus-visible-ring':
      '`outline-none`을 사용할 때는 키보드 포커스 링을 유지하도록 `focus-visible:ring-2` 등을 함께 지정하세요.',
    'tailwind-v4-color-wrap':
      'Tailwind v4에서 OKLCH/RGB 변수를 `hsl(var(--...))`로 감싸지 마세요. `var(--...)` 또는 `@theme inline`을 직접 사용하세요.',
    'tailwind-mixed-v3-v4':
      '동일 프로젝트에서 Tailwind v3(`@tailwind`, `tailwind.config.*`)와 Tailwind v4(`@import "tailwindcss"`, `@theme`) 문법을 혼용하지 마세요.',
    'raf-lifecycle-guard':
      '화면 밖(`IntersectionObserver`), 비활성 탭(`visibilitychange`), 또는 `prefers-reduced-motion` 활성화 시 `requestAnimationFrame` 루프를 일시 중지하세요.',
    'dialog-dismiss-guard':
      '`<dialog>` 오버레이에 `closedby="any"` 또는 배경 닫기와 `overscroll-behavior: contain`(`overscroll-contain`)을 추가하세요.',
    'icon-button-aria-label':
      '아이콘 전용 `<button>`에 `aria-label`, `aria-labelledby` 또는 `.sr-only` 텍스트를 제공하세요.',
    'flex-overflow-risk':
      '`<code>`/`<' + 'pre>`나 긴 텍스트가 포함된 flex 자식 요소에 `min-w-0`을 추가하세요.',
    'sticky-ancestor-overflow':
      '`position: sticky`가 깨지지 않도록 `html`, `body`, 레이아웃 래퍼의 `overflow-hidden` / `overflow-x-hidden`을 `overflow-x-clip`으로 교체하세요.',
    'non-semantic-click-handler':
      '클릭 가능한 `<div>`/`<span>`을 기본 `<button type="button">`으로 교체하거나 `role="button"`, `tabIndex={0}`, `onKeyDown`을 추가하세요.',
    'unlabeled-form-control':
      '`<input>`, `<select>`, `<textarea>`에 `<label htmlFor>`, 감싸는 `<label>`, `aria-label`, `aria-labelledby` 또는 `title`을 연결하세요.',
    'unguarded-mobile-backdrop-blur':
      '무거운 `backdrop-blur-*`(`md`/`lg`/`xl`/`2xl`/`3xl`)는 `md:` 브레이크포인트 뒤로 제한하고(예: `md:backdrop-blur-md`) 모바일에서는 단색/반투명 표면을 사용하세요.',
    'implicit-button-type':
      '의도치 않은 폼 제출을 방지하려면 `<button>`에 `type="button"`(또는 `submit`/`reset`)을 명시하세요.',
    'dead-interactive-link':
      '유효하지 않은 `href="#"` 또는 `javascript:` 링크는 동작용 `<button type="button">`이나 실제 경로/프래그먼트 `#section-id`로 교체하세요.',
    'z-index-arms-race':
      '임의의 `z-[999]` / `zIndex: 9999` 값을 시맨틱 레이어링 토큰이나 `z-10`–`z-50`으로 교체하세요.',
    'unsized-img-cls':
      '누적 레이아웃 이동(CLS)을 방지하려면 `<img>`에 명시적인 `width`/`height` 또는 `aspect-*`/`w-* h-*`/`size-*`/`fill`을 지정하세요.',
    'arbitrary-color-drift':
      '하드코딩된 임의의 16진수 Tailwind 색상 유틸리티(`bg-[#...]`, `text-[#...]`)를 시맨틱 CSS 변수(`var(--surface-*)`, `var(--text-*)`)로 교체하세요.',
    'unwrapped-wide-table':
      '모바일에서 가로 오버플로를 방지하려면 `<table>`을 `overflow-x-auto`(또는 `overflow-auto` / `overflow-x-scroll`) 컨테이너로 감싸세요.',
    'form-autocomplete-wiring':
      '`<form>` 내부의 email/password/tel `<input>`에 자동 완성 및 비밀번호 관리자를 위한 `autoComplete` 속성을 추가하세요.',
    'fixed-bottom-safe-area':
      '모바일 홈 인디케이터와 겹치지 않도록 `fixed bottom-0` 바에 `pb-[env(safe-area-inset-bottom)]` 또는 `pb-safe`를 추가하세요.',
    'react-hook-in-callback':
      '`.map()`, `.filter()`, `.forEach()` 콜백 내부에서 React 훅(`useState`, `useEffect`, `useMemo` 등)을 호출하지 마세요. 자식 컴포넌트로 분리한 뒤 최상위에서 훅을 호출하세요.',
    'ai-placeholder-copy-leak':
      '교체되지 않은 AI 자리 표시자 문구/데이터("Lorem ipsum", "m@example.com", "Acme Inc", "Elevate your workflow", "+20.1% from last month", "John Doe", "Oops! Something went wrong")를 실제 도메인 문구로 교체하세요.',
    'decorative-blur-orb-spam':
      '장식용 `blur-3xl` / `blur-[80px+]` `rounded-full` 발광 오브의 중복 배치를 제거하고 1px 헤어라인 테두리나 좌표 그리드로 교체하세요.',
    'gradient-heading-clip':
      '`<h1>`–`<h3>` 제목에는 `bg-clip-text text-transparent` 그라데이션 대신 선명한 단색 타이포그래피(`text-[var(--text-primary)]`)를 사용하세요.',
    'design-contract-drift':
      'DESIGN.md의 극성(`dark:` vs `bg-white`)과 팔레트 토큰(매핑되지 않은 `indigo`/`violet`/`purple` 유틸리티 지양)을 따르고, 원시 `<table>`/`<dialog>` 대신 `components/ui/`의 기존 프리미티브를 재사용하세요.',
    'rigid-desktop-grid':
      '접두사 없는 `grid-cols-4`..`grid-cols-12` 및 고정 트랙은 `grid-cols-1` + `md:`로 반응형 축소하고, `w-[380px+]` 요소에는 `max-w-full` 또는 `overflow-x-auto`를 적용하세요.',
    'unhandled-async-triad':
      '비동기 데이터 배열을 `.map()`으로 렌더링할 때 로딩(loading), 오류(error), 빈 상태(empty) 세 가지 분기를 모두 처리하세요.',
    'multi-route-layout-drift':
      '라우트 페이지의 `mx-auto max-w-*` 컨테이너 너비와 `<PageShell>` 래퍼를 DESIGN.md 및 형제 라우트와 일치시키세요.',
    'unpaired-polarity-surface':
      '하드코딩된 라이트 전용 유틸리티(`bg-white`, `bg-gray-50`, `text-slate-900`, `border-zinc-200`)에는 `dark:` 변형을 짝짓거나 시맨틱 CSS 변수를 사용하세요.',
    'ssr-hydration-hazard':
      '브라우저 전용 API(`localStorage`, `window`, `navigator`) 및 비결정적 값(`Date.now()`, `Math.random()`) 읽기는 `useEffect`로 지연하여 SSR 하이드레이션 불일치를 방지하세요.',
    'form-submit-hazard':
      '`<form>`에 `onSubmit`(또는 `action` / `method="dialog"`)을 연결하고, 비동기 제출 중에는 `type="submit"` 버튼에 `disabled` 또는 `aria-disabled`를 적용하세요.',
    'touch-hover-only-disclosure':
      '`group-hover:`로만 표시되는 컨트롤에는 `focus-visible:`, `group-focus-within:` 또는 `max-md:` 폴백을 함께 지정해 터치와 키보드 사용자도 접근할 수 있게 하세요.',
    'destructive-action-unguarded':
      '되돌릴 수 없는 파괴적 작업 버튼(계정/프로젝트 삭제, 토큰 폐기, 테이블 삭제 등)은 `AlertDialog`/`ConfirmDialog` 또는 2단계 확인 상태로 보호하세요.',
    'accessible-chart-and-svg':
      '차트 크기의 `<svg>`에는 `aria-label`, `aria-labelledby` 또는 `<title>` 요소를 추가하고, 장식용인 경우 `aria-hidden="true"`를 지정하세요.',
  },
  es: {
    'no-ui-emoji':
      'Elimina los emojis pictográficos y reemplázalos por iconos Lucide (strokeWidth={1.75}) o etiquetas de estado monoespaciadas.',
    'ios-input-zoom':
      'Agrega `text-base md:text-sm` (o CSS font-size >= 16px) en `<input>`, `<textarea>` y `<select>` para evitar el zoom automático en iOS Safari.',
    'touch-target-44':
      'Asegura que los controles interactivos (`button`, `a`, `[role="button"]`, `[role="tab"]`) incluyan `min-h-11 min-w-11` (>= 44x44px).',
    'dvh-viewport':
      'Reemplaza vh estático / `h-screen` por unidades dinámicas de viewport (`min-h-[100dvh]` o `max-h-[90dvh]`).',
    'reduced-motion-guard':
      'Envuelve animaciones/transiciones CSS en `@media (prefers-reduced-motion: reduce)` y verifica `prefers-reduced-motion` antes de ejecutar `requestAnimationFrame`.',
    'forbidden-surface-gradient':
      'Elimina degradados en tablas, campos de formulario y barras laterales. Reserva los degradados de marca para superficies hero/CTA.',
    'shadow-stacking':
      'Reemplaza utilidades `shadow-*` apiladas o `box-shadow` multicapa por bordes finos de 1px (`border-[var(--border-hairline)]`).',
    'no-raw-template-leak':
      'Reemplaza los marcadores de plantilla sin renderizar por valores reales enlazados o elimínalos del texto de la UI.',
    'ime-safe-enter-submit':
      'Protege los manejadores de Enter con `if (e.nativeEvent.isComposing || e.keyCode === 229) return;` para que la confirmación IME no envíe antes de tiempo.',
    'color-scheme-meta-sync':
      'Sincroniza tanto `document.documentElement.style.colorScheme` como `meta[name="color-scheme"].content` al alternar `.dark` o `data-theme`.',
    'overflow-risk-layout':
      'Agrega `min-w-0` en hijos flex/grid con texto largo o tablas, y envuelve tablas anchas en `overflow-x-auto max-w-full`.',
    'content-visibility-trap':
      'Reemplaza `content-visibility: auto` en contenedores sobre `<footer>` por `contain: layout style` para evitar omisiones de pintado.',
    'missing-touch-action':
      'Agrega `touch-action: manipulation` en `:where(a, button, [role="tab"], [role="button"], input, select, textarea)` en tu CSS global.',
    'hardcoded-accent-foreground':
      'Reemplaza `text-white`, `text-black`, `text-[#fff]` o `text-[#000]` fijos sobre superficies de acento/degradado por `text-[var(--on-brand-gradient)]` o `text-[var(--brand-foreground)]`.',
    'oklch-apca-palette-contrast':
      'Reemplaza pares hexadecimales de bajo contraste por pares de tokens OKLCH/APCA verificados (`var(--brand-foreground)`, `var(--on-brand-gradient)`) con WCAG AA >= 4.5:1.',
    'theme-inline-var':
      'Usa `@theme inline { ... }` al referenciar variables CSS personalizadas dentro de un bloque `@theme` de Tailwind v4.',
    'img-alt-required':
      'Agrega un atributo `alt` descriptivo (o `alt=""` si es decorativa) en cada elemento `<img>`.',
    'focus-visible-ring':
      'Combina `outline-none` con `focus-visible:ring-2` (o `:focus-visible`) para preservar el anillo de foco en teclado.',
    'tailwind-v4-color-wrap':
      'No envuelvas tokens OKLCH/RGB dentro de `hsl(var(--...))` en Tailwind v4; usa `var(--...)` directamente o `@theme inline`.',
    'tailwind-mixed-v3-v4':
      'No mezcles sintaxis de Tailwind v3 (`@tailwind`, `tailwind.config.*`) con Tailwind v4 (`@import "tailwindcss"`, `@theme`) en el mismo proyecto.',
    'raf-lifecycle-guard':
      'Pausa los bucles `requestAnimationFrame` cuando estén fuera de pantalla (`IntersectionObserver`), ocultos (`visibilitychange`) o con `prefers-reduced-motion`.',
    'dialog-dismiss-guard':
      'Agrega `closedby="any"` o cierre por fondo junto con `overscroll-behavior: contain` (`overscroll-contain`) en `<dialog>`.',
    'icon-button-aria-label':
      'Proporciona `aria-label`, `aria-labelledby` o texto `.sr-only` en `<button>` de solo icono.',
    'flex-overflow-risk':
      'Agrega `min-w-0` en hijos flex que contengan `<code>`/`<' + 'pre>` o texto largo sin saltos.',
    'sticky-ancestor-overflow':
      'Reemplaza `overflow-hidden` / `overflow-x-hidden` en `html`, `body` y contenedores de diseño por `overflow-x-clip` para mantener `position: sticky`.',
    'non-semantic-click-handler':
      'Reemplaza los elementos `<div>`/`<span>` clicables por un `<button type="button">` nativo o añade `role="button"`, `tabIndex={0}` y `onKeyDown`.',
    'unlabeled-form-control':
      'Asocia cada `<input>`, `<select>` y `<textarea>` con `<label htmlFor>`, un `<label>` envolvente, `aria-label`, `aria-labelledby` o `title`.',
    'unguarded-mobile-backdrop-blur':
      'Limita `backdrop-blur-*` pesado (`md`/`lg`/`xl`/`2xl`/`3xl`) detrás de `md:` (p. ej. `md:backdrop-blur-md`) o usa una superficie sólida/translúcida.',
    'implicit-button-type':
      'Agrega un atributo explícito `type="button"` (o `type="submit"`/`type="reset"`) en `<button>` para evitar envíos accidentales de formularios.',
    'dead-interactive-link':
      'Reemplaza enlaces muertos `href="#"` o `javascript:` por `<button type="button">` para acciones o una ruta/ancla real `#section-id`.',
    'z-index-arms-race':
      'Reemplaza valores arbitrarios `z-[999]` / `zIndex: 9999` por tokens semánticos de capas o `z-10`–`z-50`.',
    'unsized-img-cls':
      'Agrega atributos explícitos `width` y `height` (o `aspect-*`/`w-* h-*`/`size-*`/`fill`) en `<img>` para evitar Cumulative Layout Shift (CLS).',
    'arbitrary-color-drift':
      'Reemplaza las utilidades hexadecimales arbitrarias de Tailwind (`bg-[#...]`, `text-[#...]`) por variables CSS semánticas (`var(--surface-*)`, `var(--text-*)`).',
    'unwrapped-wide-table':
      'Envuelve `<table>` en un contenedor `overflow-x-auto` (o `overflow-auto` / `overflow-x-scroll`) para permitir desplazamiento horizontal en móviles.',
    'form-autocomplete-wiring':
      'Agrega `autoComplete` (`email`, `current-password`, `new-password`, `tel`) en los `<input>` de email/password/tel dentro de `<form>`.',
    'fixed-bottom-safe-area':
      'Agrega `pb-[env(safe-area-inset-bottom)]` o `pb-safe` en barras `fixed bottom-0` para respetar la zona segura inferior en móviles.',
    'react-hook-in-callback':
      'Nunca llames hooks de React (`useState`, `useEffect`, `useMemo`, etc.) dentro de callbacks `.map()`, `.filter()` o `.forEach()`; extrae un componente hijo y llama el hook en su nivel superior.',
    'ai-placeholder-copy-leak':
      'Reemplaza textos/datos genéricos de IA sin editar ("Lorem ipsum", "m@example.com", "Acme Inc", "Elevate your workflow", "+20.1% from last month", "John Doe", "Oops! Something went wrong") por contenido real del dominio.',
    'decorative-blur-orb-spam':
      'Elimina múltiples orbes decorativos con `blur-3xl` / `blur-[80px+]` y `rounded-full`; reemplázalos por bordes finos de 1px o cuadrículas sutiles.',
    'gradient-heading-clip':
      'Usa tipografía sólida de alto contraste (`text-[var(--text-primary)]`) en encabezados `<h1>`–`<h3>` en lugar de degradados `bg-clip-text text-transparent`.',
    'design-contract-drift':
      'Alinea la polaridad (`dark:` frente a `bg-white`), los tokens de paleta (evita utilidades `indigo`/`violet`/`purple` sin mapear) y reutiliza las primitivas existentes en `components/ui/` en lugar de `<table>`/`<dialog>` crudos.',
    'rigid-desktop-grid':
      'Colapsa `grid-cols-4`..`grid-cols-12` y pistas fijas con `grid-cols-1` + prefijos `md:`, y protege elementos `w-[380px+]` con `max-w-full` o `overflow-x-auto`.',
    'unhandled-async-triad':
      'Controla los tres estados del ciclo asíncrono (`loading`, `error` con `role="alert"` y `empty`) al renderizar listas con `.map()`.',
    'multi-route-layout-drift':
      'Alinea el contenedor `mx-auto max-w-*` y el wrapper `<PageShell>` de las rutas con DESIGN.md y las rutas hermanas.',
    'unpaired-polarity-surface':
      'Empareja las utilidades claras fijas (`bg-white`, `bg-gray-50`, `text-slate-900`, `border-zinc-200`) con variantes `dark:` o usa variables CSS semánticas.',
    'ssr-hydration-hazard':
      'Difiere las lecturas exclusivas del navegador (`localStorage`, `window`, `navigator`) y valores no deterministas (`Date.now()`, `Math.random()`) a `useEffect` para evitar desajustes de hidratación SSR.',
    'form-submit-hazard':
      'Asocia `<form>` con `onSubmit` (o `action` / `method="dialog"`) y protege los botones `type="submit"` con `disabled` o `aria-disabled` durante envíos asíncronos.',
    'touch-hover-only-disclosure':
      'Combina controles ocultos con `group-hover:` junto a `focus-visible:`, `group-focus-within:` o `max-md:` para que usuarios táctiles y de teclado puedan acceder a ellos.',
    'destructive-action-unguarded':
      'Protege botones destructivos irreversibles (eliminar cuenta/proyecto, revocar token/acceso, borrar tabla) con `AlertDialog`/`ConfirmDialog` o confirmación en dos pasos.',
    'accessible-chart-and-svg':
      'Añade `aria-label`, `aria-labelledby` o un elemento `<title>` a los `<svg>` de tamaño gráfico, o marca los decorativos con `aria-hidden="true"`.',
  },
};

export function getAuditCopy(locale: Locale): AuditCopy {
  return AUDIT_COPY[locale];
}

export function getRemediationHint(locale: Locale, rule: UxRuleId): string {
  return REMEDIATION_HINTS[locale]?.[rule] ?? REMEDIATION_HINTS.en[rule] ?? '';
}
