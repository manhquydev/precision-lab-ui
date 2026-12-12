import type { Locale } from '@/lib/i18n';

export type GlossaryCategory =
  | 'all'
  | 'navigation'
  | 'feedback'
  | 'overlays'
  | 'actions'
  | 'inputs'
  | 'layout'
  | 'disclosure'
  | 'data-display';

export interface GlossaryCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  searchPlaceholder: string;
  searchLabel: string;
  clearSearch: string;
  quickQueriesLabel: string;
  quickQueries: Array<{ label: string; query: string }>;
  allCategories: string;
  categories: Record<Exclude<GlossaryCategory, 'all'>, string>;
  resultsCount: string;
  disciplineHeading: string;
  disciplineSubtitle: string;
  principlesLabel: string;
  touchpointsLabel: string;
  specimensHeading: string;
  specimensSubtitle: string;
  disambiguationHeading: string;
  disambiguationSubtitle: string;
  termsHeading: string;
  termsSubtitle: string;
  casualAliasesLabel: string;
  whenToUseLabel: string;
  avoidWhenLabel: string;
  a11yNotesLabel: string;
  confusedWithLabel: string;
  copyPrompt: string;
  copiedPrompt: string;
  viewRecipe: string;
  emptyTitle: string;
  emptySubtitle: string;
  resetFilters: string;
  specimenLabels: {
    statusPillTitle: string;
    statusOperational: string;
    statusDegraded: string;
    statusChecking: string;
    toastVsBannerTitle: string;
    triggerToast: string;
    toastMessage: string;
    bannerMessage: string;
    tooltipVsPopoverTitle: string;
    tooltipTrigger: string;
    tooltipContent: string;
    popoverTrigger: string;
    popoverTitle: string;
    popoverBody: string;
    breadcrumbsTitle: string;
    backToTopTitle: string;
    backToTopButton: string;
    backToTopFeedback: string;
    segmentedVsTabsTitle: string;
    segmentedLabel: string;
    tabsLabel: string;
    skeletonTitle: string;
    skeletonToggle: string;
    skeletonLoadedTitle: string;
    skeletonLoadedBody: string;
  };
}

export const GLOSSARY_COPY: Record<Locale, GlossaryCopy> = {
  en: {
    eyebrow: 'UI TERMINOLOGY & DISCIPLINES',
    title: 'Precision UI Glossary & Reverse Lookup',
    subtitle:
      'Describe what a UI element looks like or does in plain English or Vietnamese to find its canonical name, accessibility contract, disambiguation, and copy-ready AI prompt.',
    searchPlaceholder: 'Describe a UI element (e.g. "pill badge", "back to top button", "toast vs banner")...',
    searchLabel: 'Reverse-lookup UI terminology',
    clearSearch: 'Clear search',
    quickQueriesLabel: 'Try:',
    quickQueries: [
      { label: 'Skip link', query: 'jump past navbar' },
      { label: 'Toast vs Banner', query: 'toast' },
      { label: 'Segmented control', query: 'pill toggle' },
      { label: 'Skeleton', query: 'shimmer' },
    ],
    allCategories: 'All Categories',
    categories: {
      navigation: 'Navigation',
      feedback: 'Feedback',
      overlays: 'Overlays',
      actions: 'Actions',
      inputs: 'Inputs',
      layout: 'Layout',
      disclosure: 'Disclosure',
      'data-display': 'Data Display',
    },
    resultsCount: '{count} canonical terms',
    disciplineHeading: '01 / Beyond UI/UX — 13 Discipline Atlas',
    disciplineSubtitle:
      'Modern interface engineering spans 13 distinct disciplines from Information Architecture and Interaction Design to Agent Experience (AX) and Performance UX.',
    principlesLabel: 'Key Principles',
    touchpointsLabel: 'Precision Lab Touchpoints',
    specimensHeading: '02 / Interactive Mini-Specimens',
    specimensSubtitle:
      'Live dual-polarity specimens demonstrating subtle behavioral differences between commonly confused UI elements.',
    disambiguationHeading: '03 / Disambiguation Matrix ("vs.")',
    disambiguationSubtitle:
      'Side-by-side decision rules for lookalike components that serve different persistence, focus, or semantic roles.',
    termsHeading: '04 / Canonical Component & Pattern Dictionary',
    termsSubtitle:
      'Every entry maps casual descriptions to canonical terminology, WCAG 2.2 AA notes, and a deterministic AI prompt.',
    casualAliasesLabel: 'People also say',
    whenToUseLabel: 'When to use',
    avoidWhenLabel: 'Avoid when',
    a11yNotesLabel: 'A11y & IME contract',
    confusedWithLabel: 'Often confused with',
    copyPrompt: 'Copy AI Prompt',
    copiedPrompt: 'Copied',
    viewRecipe: 'Open Recipe',
    emptyTitle: 'No matching UI terms found',
    emptySubtitle: 'Try clearing your search query or resetting the category filter.',
    resetFilters: 'Reset Filters',
    specimenLabels: {
      statusPillTitle: 'StatusPill',
      statusOperational: 'Operational',
      statusDegraded: 'Degraded',
      statusChecking: 'Checking',
      toastVsBannerTitle: 'Toast vs Banner',
      triggerToast: 'Trigger Toast',
      toastMessage: 'Tokens exported to clipboard (auto-dismisses).',
      bannerMessage: 'Persistent Banner: Edge probe latency elevated.',
      tooltipVsPopoverTitle: 'Tooltip vs Popover',
      tooltipTrigger: 'Hover/Focus Tooltip',
      tooltipContent: 'Short non-interactive label only.',
      popoverTrigger: 'Toggle Popover',
      popoverTitle: 'Interactive Popover',
      popoverBody: 'Holds controls, links, or forms.',
      breadcrumbsTitle: 'Breadcrumbs',
      backToTopTitle: 'BackToTop',
      backToTopButton: 'Back to top',
      backToTopFeedback: 'Scroll position reset to #top.',
      segmentedVsTabsTitle: 'Segmented Control vs Tabs',
      segmentedLabel: 'Segmented (View Mode)',
      tabsLabel: 'Tabs (Panel Switch)',
      skeletonTitle: 'Skeleton (CLS = 0)',
      skeletonToggle: 'Toggle Loaded State',
      skeletonLoadedTitle: 'Edge Health: 18ms',
      skeletonLoadedBody: 'Reserved dimensions prevent layout shift.',
    },
  },
  vi: {
    eyebrow: 'THUẬT NGỮ & BỘ MÔN GIAO DIỆN',
    title: 'Từ điển Thuật ngữ UI & Tra cứu Ngược',
    subtitle:
      'Mô tả một thành phần giao diện bằng tiếng Việt hoặc tiếng Anh để tìm đúng tên chuẩn, quy tắc tiếp cận, bảng phân biệt và prompt AI sẵn sàng sao chép.',
    searchPlaceholder: 'Mô tả thành phần UI (vd: "nút lên đầu trang", "thanh báo lỗi", "segmented")...',
    searchLabel: 'Tra cứu ngược thuật ngữ UI',
    clearSearch: 'Xóa tìm kiếm',
    quickQueriesLabel: 'Thử:',
    quickQueries: [
      { label: 'Bỏ qua menu', query: 'nhay thang toi noi dung' },
      { label: 'Toast vs Banner', query: 'toast' },
      { label: 'Segmented control', query: 'nut chuyen che do' },
      { label: 'Skeleton', query: 'khung xuong' },
    ],
    allCategories: 'Tất cả danh mục',
    categories: {
      navigation: 'Điều hướng',
      feedback: 'Phản hồi',
      overlays: 'Lớp phủ',
      actions: 'Hành động',
      inputs: 'Nhập liệu',
      layout: 'Bố cục',
      disclosure: 'Đóng mở',
      'data-display': 'Hiển thị dữ liệu',
    },
    resultsCount: '{count} thuật ngữ chuẩn',
    disciplineHeading: '01 / Vượt ra ngoài UI/UX — Bản đồ 13 Bộ môn',
    disciplineSubtitle:
      'Kỹ thuật giao diện hiện đại bao gồm 13 bộ môn chuyên biệt từ Kiến trúc Thông tin (IA), Thiết kế Tương tác (IxD) đến Trải nghiệm Tác tử (AX) và Performance UX.',
    principlesLabel: 'Nguyên tắc cốt lõi',
    touchpointsLabel: 'Điểm chạm Precision Lab',
    specimensHeading: '02 / Mẫu thử Tương tác Trực quan',
    specimensSubtitle:
      'Các mẫu thử hai cực sáng/tối minh họa sự khác biệt hành vi giữa những thành phần UI dễ bị nhầm lẫn.',
    disambiguationHeading: '03 / Ma trận Phân biệt ("vs.")',
    disambiguationSubtitle:
      'Quy tắc lựa chọn song song cho các thành phần có ngoại hình giống nhau nhưng khác vai trò ngữ nghĩa và vòng đời.',
    termsHeading: '04 / Từ điển Thành phần & Mẫu chuẩn',
    termsSubtitle:
      'Mỗi mục ánh xạ cách gọi thông thường sang tên chuẩn, ghi chú WCAG 2.2 AA và prompt cho AI Agent.',
    casualAliasesLabel: 'Cách gọi thông thường',
    whenToUseLabel: 'Khi nào dùng',
    avoidWhenLabel: 'Tránh dùng khi',
    a11yNotesLabel: 'Hợp đồng A11y & IME',
    confusedWithLabel: 'Hay nhầm với',
    copyPrompt: 'Chép AI Prompt',
    copiedPrompt: 'Đã chép',
    viewRecipe: 'Mở mẫu UI',
    emptyTitle: 'Không tìm thấy thuật ngữ phù hợp',
    emptySubtitle: 'Hãy thử xóa từ khóa tìm kiếm hoặc đặt lại bộ lọc danh mục.',
    resetFilters: 'Đặt lại bộ lọc',
    specimenLabels: {
      statusPillTitle: 'StatusPill (Nhãn trạng thái)',
      statusOperational: 'Hoạt động',
      statusDegraded: 'Suy giảm',
      statusChecking: 'Đang kiểm tra',
      toastVsBannerTitle: 'Toast vs Banner',
      triggerToast: 'Hiện Toast',
      toastMessage: 'Đã sao chép token (tự đóng sau vài giây).',
      bannerMessage: 'Banner cố định: Độ trễ Edge đang tăng cao.',
      tooltipVsPopoverTitle: 'Tooltip vs Popover',
      tooltipTrigger: 'Di chuột / Focus Tooltip',
      tooltipContent: 'Chỉ chứa nhãn ngắn không tương tác.',
      popoverTrigger: 'Mở Popover',
      popoverTitle: 'Popover Tương tác',
      popoverBody: 'Chứa nút bấm, liên kết hoặc biểu mẫu.',
      breadcrumbsTitle: 'Breadcrumbs (Đường dẫn)',
      backToTopTitle: 'BackToTop (Lên đầu trang)',
      backToTopButton: 'Lên đầu trang',
      backToTopFeedback: 'Đã cuộn về vị trí #top.',
      segmentedVsTabsTitle: 'Segmented Control vs Tabs',
      segmentedLabel: 'Segmented (Chế độ xem)',
      tabsLabel: 'Tabs (Chuyển bảng nội dung)',
      skeletonTitle: 'Skeleton (CLS = 0)',
      skeletonToggle: 'Đổi trạng thái đã tải',
      skeletonLoadedTitle: 'Edge Health: 18ms',
      skeletonLoadedBody: 'Kích thước cố định giúp không nhảy bố cục.',
    },
  },
  es: {
    eyebrow: 'TERMINOLOGÍA UI Y DISCIPLINAS',
    title: 'Glosario UI y Búsqueda Inversa',
    subtitle:
      'Describe cómo se ve o qué hace un elemento UI para encontrar su nombre canónico, contrato de accesibilidad, matriz de desambiguación y prompt para IA.',
    searchPlaceholder: 'Describe un elemento UI (ej. "pill badge", "toast vs banner")...',
    searchLabel: 'Búsqueda inversa de terminología UI',
    clearSearch: 'Limpiar búsqueda',
    quickQueriesLabel: 'Probar:',
    quickQueries: [
      { label: 'Skip link', query: 'jump past navbar' },
      { label: 'Toast vs Banner', query: 'toast' },
      { label: 'Segmented control', query: 'pill toggle' },
      { label: 'Skeleton', query: 'shimmer' },
    ],
    allCategories: 'Todas las categorías',
    categories: {
      navigation: 'Navegación',
      feedback: 'Retroalimentación',
      overlays: 'Capas superpuestas',
      actions: 'Acciones',
      inputs: 'Entradas',
      layout: 'Maquetación',
      disclosure: 'Despliegue',
      'data-display': 'Visualización de datos',
    },
    resultsCount: '{count} términos canónicos',
    disciplineHeading: '01 / Más allá de UI/UX — Atlas de 13 Disciplinas',
    disciplineSubtitle:
      'La ingeniería de interfaces moderna abarca 13 disciplinas desde Arquitectura de Información (IA) e IxD hasta Agent Experience (AX) y Performance UX.',
    principlesLabel: 'Principios clave',
    touchpointsLabel: 'Puntos de contacto Precision Lab',
    specimensHeading: '02 / Especímenes Interactivos',
    specimensSubtitle:
      'Demostraciones en vivo de polaridad dual que ilustran diferencias sutiles entre componentes UI similares.',
    disambiguationHeading: '03 / Matriz de Desambiguación ("vs.")',
    disambiguationSubtitle:
      'Reglas comparativas para componentes parecidos con distinta persistencia, foco o semántica.',
    termsHeading: '04 / Diccionario Canónico de Patrones',
    termsSubtitle:
      'Cada entrada mapea descripciones coloquiales a términos canónicos, notas WCAG 2.2 AA y un prompt listo para IA.',
    casualAliasesLabel: 'También llamado',
    whenToUseLabel: 'Cuándo usar',
    avoidWhenLabel: 'Evitar cuando',
    a11yNotesLabel: 'Contrato A11y e IME',
    confusedWithLabel: 'Suele confundirse con',
    copyPrompt: 'Copiar Prompt IA',
    copiedPrompt: 'Copiado',
    viewRecipe: 'Ver receta',
    emptyTitle: 'No se encontraron términos UI',
    emptySubtitle: 'Prueba limpiar la búsqueda o restablecer el filtro de categoría.',
    resetFilters: 'Restablecer filtros',
    specimenLabels: {
      statusPillTitle: 'StatusPill',
      statusOperational: 'Operativo',
      statusDegraded: 'Degradado',
      statusChecking: 'Comprobando',
      toastVsBannerTitle: 'Toast vs Banner',
      triggerToast: 'Mostrar Toast',
      toastMessage: 'Tokens copiados (se oculta automáticamente).',
      bannerMessage: 'Banner persistente: Latencia Edge elevada.',
      tooltipVsPopoverTitle: 'Tooltip vs Popover',
      tooltipTrigger: 'Tooltip al enfocar',
      tooltipContent: 'Solo etiqueta breve no interactiva.',
      popoverTrigger: 'Abrir Popover',
      popoverTitle: 'Popover Interactivo',
      popoverBody: 'Contiene controles, enlaces o formularios.',
      breadcrumbsTitle: 'Breadcrumbs',
      backToTopTitle: 'BackToTop',
      backToTopButton: 'Volver arriba',
      backToTopFeedback: 'Desplazamiento restablecido a #top.',
      segmentedVsTabsTitle: 'Segmented Control vs Tabs',
      segmentedLabel: 'Segmented (Modo de vista)',
      tabsLabel: 'Tabs (Cambio de panel)',
      skeletonTitle: 'Skeleton (CLS = 0)',
      skeletonToggle: 'Alternar estado cargado',
      skeletonLoadedTitle: 'Edge Health: 18ms',
      skeletonLoadedBody: 'Las dimensiones reservadas evitan saltos.',
    },
  },
  ja: {
    eyebrow: 'UI 用語・専門領域アトラス',
    title: 'Precision UI 用語集・逆引き検索',
    subtitle:
      'UI 要素の見た目や振る舞いを自然な言葉で入力すると、正規名称、アクセシビリティ要件、類似コンポーネント比較、AI プロンプトを即座に確認できます。',
    searchPlaceholder: 'UI 要素の特徴を入力（例: "pill badge", "toast vs banner"）...',
    searchLabel: 'UI 用語の逆引き検索',
    clearSearch: '検索をクリア',
    quickQueriesLabel: '例:',
    quickQueries: [
      { label: 'Skip link', query: 'jump past navbar' },
      { label: 'Toast vs Banner', query: 'toast' },
      { label: 'Segmented control', query: 'pill toggle' },
      { label: 'Skeleton', query: 'shimmer' },
    ],
    allCategories: 'すべてのカテゴリ',
    categories: {
      navigation: 'ナビゲーション',
      feedback: 'フィードバック',
      overlays: 'オーバーレイ',
      actions: 'アクション',
      inputs: '入力',
      layout: 'レイアウト',
      disclosure: '開閉・開示',
      'data-display': 'データ表示',
    },
    resultsCount: '{count} 件の正規用語',
    disciplineHeading: '01 / UI/UX を超えて — 13 の専門領域アトラス',
    disciplineSubtitle:
      '現代のインターフェース設計は、情報設計（IA）や IxD から Agent Experience（AX）、Performance UX まで 13 の領域を網羅します。',
    principlesLabel: '主要原則',
    touchpointsLabel: 'Precision Lab 実装箇所',
    specimensHeading: '02 / インタラクティブ・ミニ標本',
    specimensSubtitle:
      '混同しやすい UI 要素の挙動の違いを、ダーク／ライト両極性で体感できるライブ標本です。',
    disambiguationHeading: '03 / 類似コンポーネント比較マトリクス ("vs.")',
    disambiguationSubtitle:
      '見た目が似ている要素について、持続性・フォーカス管理・意味役割の違いを整理します。',
    termsHeading: '04 / 正規コンポーネント・パターン辞典',
    termsSubtitle:
      '口語表現を正規用語、WCAG 2.2 AA 注記、AI エージェント用プロンプトへ対応付けます。',
    casualAliasesLabel: '別名・口語表現',
    whenToUseLabel: '使用すべき場面',
    avoidWhenLabel: '避けるべき場面',
    a11yNotesLabel: 'A11y・IME 要件',
    confusedWithLabel: '混同されやすい用語',
    copyPrompt: 'AI プロンプトをコピー',
    copiedPrompt: 'コピー済み',
    viewRecipe: 'レシピを開く',
    emptyTitle: '一致する UI 用語が見つかりません',
    emptySubtitle: '検索語をクリアするか、カテゴリフィルターをリセットしてください。',
    resetFilters: 'フィルターをリセット',
    specimenLabels: {
      statusPillTitle: 'StatusPill',
      statusOperational: '正常稼働',
      statusDegraded: '低下中',
      statusChecking: '確認中',
      toastVsBannerTitle: 'Toast vs Banner',
      triggerToast: 'Toast を表示',
      toastMessage: 'トークンをコピーしました（自動で閉じます）。',
      bannerMessage: '常時表示 Banner: エッジ遅延が上昇しています。',
      tooltipVsPopoverTitle: 'Tooltip vs Popover',
      tooltipTrigger: 'フォーカスで Tooltip',
      tooltipContent: '操作不可の短いラベルのみ表示。',
      popoverTrigger: 'Popover を切替',
      popoverTitle: 'インタラクティブ Popover',
      popoverBody: '操作ボタンやリンクを配置可能。',
      breadcrumbsTitle: 'Breadcrumbs',
      backToTopTitle: 'BackToTop',
      backToTopButton: '先頭へ戻る',
      backToTopFeedback: '#top 位置へリセットしました。',
      segmentedVsTabsTitle: 'Segmented Control vs Tabs',
      segmentedLabel: 'Segmented（表示切替）',
      tabsLabel: 'Tabs（パネル切替）',
      skeletonTitle: 'Skeleton (CLS = 0)',
      skeletonToggle: '読み込み状態を切替',
      skeletonLoadedTitle: 'Edge Health: 18ms',
      skeletonLoadedBody: '寸法予約によりレイアウトずれを防止。',
    },
  },
  ko: {
    eyebrow: 'UI 용어 및 전문 영역 아틀라스',
    title: 'Precision UI 용어집 및 역방향 검색',
    subtitle:
      'UI 요소의 모양이나 동작을 일상 언어로 입력하면 표준 명칭, 접근성 계약, 유사 컴포넌트 비교, AI 프롬프트를 바로 찾을 수 있습니다.',
    searchPlaceholder: 'UI 요소 설명 입력 (예: "pill badge", "toast vs banner")...',
    searchLabel: 'UI 용어 역방향 검색',
    clearSearch: '검색 지우기',
    quickQueriesLabel: '예시:',
    quickQueries: [
      { label: 'Skip link', query: 'jump past navbar' },
      { label: 'Toast vs Banner', query: 'toast' },
      { label: 'Segmented control', query: 'pill toggle' },
      { label: 'Skeleton', query: 'shimmer' },
    ],
    allCategories: '전체 카테고리',
    categories: {
      navigation: '탐색',
      feedback: '피드백',
      overlays: '오버레이',
      actions: '액션',
      inputs: '입력',
      layout: '레이아웃',
      disclosure: '열기/닫기',
      'data-display': '데이터 표시',
    },
    resultsCount: '{count}개 표준 용어',
    disciplineHeading: '01 / UI/UX를 넘어 — 13개 전문 영역 아틀라스',
    disciplineSubtitle:
      '현대 인터페이스 엔지니어링은 정보 구조(IA), IxD부터 에이전트 경험(AX), 성능 UX까지 13개 영역을 포괄합니다.',
    principlesLabel: '핵심 원칙',
    touchpointsLabel: 'Precision Lab 적용 지점',
    specimensHeading: '02 / 인터랙티브 미니 표본',
    specimensSubtitle:
      '혼동하기 쉬운 UI 요소의 동작 차이를 다크/라이트 양극성으로 직접 확인하는 라이브 표본입니다.',
    disambiguationHeading: '03 / 유사 컴포넌트 구분 매트릭스 ("vs.")',
    disambiguationSubtitle:
      '비슷해 보이지만 지속성, 포커스, 의미 역할이 다른 컴포넌트의 선택 기준입니다.',
    termsHeading: '04 / 표준 컴포넌트 및 패턴 사전',
    termsSubtitle:
      '일상적 표현을 표준 용어, WCAG 2.2 AA 지침, AI 프롬프트에 매핑합니다.',
    casualAliasesLabel: '유사 표현',
    whenToUseLabel: '사용 시기',
    avoidWhenLabel: '피해야 할 경우',
    a11yNotesLabel: 'A11y 및 IME 계약',
    confusedWithLabel: '자주 혼동되는 용어',
    copyPrompt: 'AI 프롬프트 복사',
    copiedPrompt: '복사됨',
    viewRecipe: '레시피 열기',
    emptyTitle: '일치하는 UI 용어가 없습니다',
    emptySubtitle: '검색어를 지우거나 카테고리 필터를 초기화해 보세요.',
    resetFilters: '필터 초기화',
    specimenLabels: {
      statusPillTitle: 'StatusPill',
      statusOperational: '정상 작동',
      statusDegraded: '성능 저하',
      statusChecking: '확인 중',
      toastVsBannerTitle: 'Toast vs Banner',
      triggerToast: 'Toast 표시',
      toastMessage: '토큰이 복사되었습니다 (자동으로 닫힘).',
      bannerMessage: '고정 Banner: 엣지 지연 시간이 증가했습니다.',
      tooltipVsPopoverTitle: 'Tooltip vs Popover',
      tooltipTrigger: '포커스 Tooltip',
      tooltipContent: '비대화형 짧은 라벨만 표시.',
      popoverTrigger: 'Popover 전환',
      popoverTitle: '대화형 Popover',
      popoverBody: '버튼, 링크, 폼을 포함합니다.',
      breadcrumbsTitle: 'Breadcrumbs',
      backToTopTitle: 'BackToTop',
      backToTopButton: '맨 위로',
      backToTopFeedback: '스크롤 위치가 #top으로 초기화되었습니다.',
      segmentedVsTabsTitle: 'Segmented Control vs Tabs',
      segmentedLabel: 'Segmented (보기 전환)',
      tabsLabel: 'Tabs (패널 전환)',
      skeletonTitle: 'Skeleton (CLS = 0)',
      skeletonToggle: '로딩 상태 전환',
      skeletonLoadedTitle: 'Edge Health: 18ms',
      skeletonLoadedBody: '예약된 크기로 레이아웃 이동을 방지합니다.',
    },
  },
  zh: {
    eyebrow: 'UI 术语与学科图谱',
    title: 'Precision UI 术语表与反向检索',
    subtitle:
      '用日常语言描述 UI 元素的外观或功能，即可查找其规范名称、无障碍契约、易混淆对比及可复制的 AI 提示词。',
    searchPlaceholder: '描述 UI 元素（如 "pill badge"、"toast vs banner"）...',
    searchLabel: '反向检索 UI 术语',
    clearSearch: '清除搜索',
    quickQueriesLabel: '试试：',
    quickQueries: [
      { label: 'Skip link', query: 'jump past navbar' },
      { label: 'Toast vs Banner', query: 'toast' },
      { label: 'Segmented control', query: 'pill toggle' },
      { label: 'Skeleton', query: 'shimmer' },
    ],
    allCategories: '全部分类',
    categories: {
      navigation: '导航',
      feedback: '反馈',
      overlays: '浮层',
      actions: '操作',
      inputs: '输入',
      layout: '布局',
      disclosure: '展开收起',
      'data-display': '数据展示',
    },
    resultsCount: '{count} 个规范术语',
    disciplineHeading: '01 / 超越 UI/UX — 13 门学科图谱',
    disciplineSubtitle:
      '现代界面工程涵盖从信息架构 (IA)、交互设计 (IxD) 到智能体体验 (AX) 与性能 UX 的 13 个专业领域。',
    principlesLabel: '核心原则',
    touchpointsLabel: 'Precision Lab 落地点',
    specimensHeading: '02 / 交互式迷你标本',
    specimensSubtitle:
      '在深浅双极主题下实时演示易混淆 UI 元素之间的细微行为差异。',
    disambiguationHeading: '03 / 易混淆辨析矩阵 ("vs.")',
    disambiguationSubtitle:
      '针对外观相似但持久性、焦点管理或语义角色不同的组件提供并排决策规则。',
    termsHeading: '04 / 规范组件与模式词典',
    termsSubtitle:
      '每条词目都将日常描述映射到规范术语、WCAG 2.2 AA 要求以及确定性 AI 提示词。',
    casualAliasesLabel: '常见俗称',
    whenToUseLabel: '适用场景',
    avoidWhenLabel: '避免使用',
    a11yNotesLabel: 'A11y 与输入法契约',
    confusedWithLabel: '常被混淆',
    copyPrompt: '复制 AI 提示词',
    copiedPrompt: '已复制',
    viewRecipe: '打开配方',
    emptyTitle: '未找到匹配的 UI 术语',
    emptySubtitle: '请尝试清除搜索关键词或重置分类筛选。',
    resetFilters: '重置筛选',
    specimenLabels: {
      statusPillTitle: 'StatusPill',
      statusOperational: '运行正常',
      statusDegraded: '性能降级',
      statusChecking: '检查中',
      toastVsBannerTitle: 'Toast vs Banner',
      triggerToast: '触发 Toast',
      toastMessage: '令牌已复制到剪贴板（自动关闭）。',
      bannerMessage: '持久 Banner：边缘探针延迟升高。',
      tooltipVsPopoverTitle: 'Tooltip vs Popover',
      tooltipTrigger: '聚焦 Tooltip',
      tooltipContent: '仅显示简短非交互标签。',
      popoverTrigger: '切换 Popover',
      popoverTitle: '交互式 Popover',
      popoverBody: '可承载按钮、链接或表单。',
      breadcrumbsTitle: 'Breadcrumbs',
      backToTopTitle: 'BackToTop',
      backToTopButton: '返回顶部',
      backToTopFeedback: '滚动位置已重置至 #top。',
      segmentedVsTabsTitle: 'Segmented Control vs Tabs',
      segmentedLabel: 'Segmented（视图模式）',
      tabsLabel: 'Tabs（面板切换）',
      skeletonTitle: 'Skeleton (CLS = 0)',
      skeletonToggle: '切换加载状态',
      skeletonLoadedTitle: 'Edge Health: 18ms',
      skeletonLoadedBody: '预留尺寸可防止布局偏移。',
    },
  },
};
