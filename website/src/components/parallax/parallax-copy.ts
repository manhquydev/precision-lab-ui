import type { Locale } from '@/lib/i18n';

export type CameraPreset =
  | 'figure8_loop'
  | 'dolly_zoom'
  | 'push_in'
  | 'pull_out'
  | 'pan_drift'
  | 'aerial_roll';

export type DepthIntensity = 'low' | 'medium' | 'high';

export type ParallaxLayerId = 'l1' | 'l2' | 'l3' | 'l4';

export interface ParallaxPresetCopy {
  label: string;
  caption: string;
}

export interface ParallaxLayerCopy {
  name: string;
  role: string;
}

export interface ParallaxCopy {
  showcase: {
    eyebrow: string;
    title: string;
    subtitle: string;
    ctaRecipes: string;
    ctaSource: string;
  };
  controls: {
    cameraLabel: string;
    depthLabel: string;
    playLabel: string;
    pauseLabel: string;
    progressLabel: string;
    resetLabel: string;
    layersLabel: string;
    reducedOn: string;
    reducedOff: string;
    inspectorTitle: string;
  };
  presets: Record<CameraPreset, ParallaxPresetCopy>;
  intensity: Record<DepthIntensity, string>;
  layers: Record<ParallaxLayerId, ParallaxLayerCopy>;
  telemetry: {
    focalLabel: string;
    zoomLabel: string;
    offsetLabel: string;
    modeLabel: string;
    modeReduced: string;
    modeFull: string;
  };
}

export const PARALLAX_COPY: Record<Locale, ParallaxCopy> = {
  en: {
    showcase: {
      eyebrow: '2.5D Optical Stage',
      title: 'Multi-Plane Perspective Engine',
      subtitle:
        'Four independent depth planes driven by pinhole projection, optical DOF blur, and six deterministic camera rigs with strict motion gating.',
      ctaRecipes: 'Explore Recipes',
      ctaSource: 'View Source',
    },
    controls: {
      cameraLabel: 'Camera preset',
      depthLabel: 'Depth intensity',
      playLabel: 'Play',
      pauseLabel: 'Pause',
      progressLabel: 'Timeline progress',
      resetLabel: 'Reset',
      layersLabel: 'Layer stack',
      reducedOn: 'Reduced motion on',
      reducedOff: 'Reduced motion off',
      inspectorTitle: 'Exploded layer inspector',
    },
    presets: {
      figure8_loop: {
        label: 'Figure-8 Loop',
        caption: 'Continuous dual-axis sway with gentle Z breathing.',
      },
      dolly_zoom: {
        label: 'Dolly Zoom',
        caption: 'Hero plane locked at Z=960 while the background expands.',
      },
      push_in: {
        label: 'Push In',
        caption: 'Steady Steadicam advance along the optical Z axis.',
      },
      pull_out: {
        label: 'Pull Out',
        caption: 'Controlled reveal retreating along Z for spatial context.',
      },
      pan_drift: {
        label: 'Pan Drift',
        caption: 'Wide lateral 3D track with subtle counter-yaw.',
      },
      aerial_roll: {
        label: 'Aerial Roll',
        caption: 'Banking roll around the hero with extra safe overscan.',
      },
    },
    intensity: {
      low: 'Low',
      medium: 'Medium',
      high: 'High',
    },
    layers: {
      l1: {
        name: 'Background',
        role: 'Far horizon plane with optical blur',
      },
      l2: {
        name: 'Midground',
        role: 'Architectural depth anchor',
      },
      l3: {
        name: 'Hero',
        role: 'Primary focus and Vertigo lock plane',
      },
      l4: {
        name: 'Foreground',
        role: 'Near-field parallax framing',
      },
    },
    telemetry: {
      focalLabel: 'Focal',
      zoomLabel: 'Zoom',
      offsetLabel: 'Offset Z',
      modeLabel: 'Motion',
      modeReduced: 'reduced',
      modeFull: 'full',
    },
  },
  vi: {
    showcase: {
      eyebrow: 'Sân khấu Quang học 2.5D',
      title: 'Bộ dựng Phối cảnh Đa mặt phẳng',
      subtitle:
        'Bốn lớp chiều sâu độc lập vận hành bằng phép chiếu lỗ kim, làm mờ trường ảnh và sáu quỹ đạo máy quay có kiểm soát chuyển động chặt chẽ.',
      ctaRecipes: 'Khám phá Công thức',
      ctaSource: 'Xem Mã nguồn',
    },
    controls: {
      cameraLabel: 'Chế độ máy quay',
      depthLabel: 'Cường độ chiều sâu',
      playLabel: 'Phát',
      pauseLabel: 'Tạm dừng',
      progressLabel: 'Tiến độ dòng thời gian',
      resetLabel: 'Đặt lại',
      layersLabel: 'Ngăn xếp lớp',
      reducedOn: 'Đã bật giảm chuyển động',
      reducedOff: 'Đã tắt giảm chuyển động',
      inspectorTitle: 'Kiểm tra tách lớp',
    },
    presets: {
      figure8_loop: {
        label: 'Vòng số 8',
        caption: 'Dao động hai trục mượt mà kết hợp nhịp đẩy Z nhẹ.',
      },
      dolly_zoom: {
        label: 'Dolly Zoom',
        caption: 'Khóa chủ thể tại Z=960 trong khi hậu cảnh giãn nở.',
      },
      push_in: {
        label: 'Đẩy vào',
        caption: 'Tiến đều theo trục quang học Z kiểu Steadicam.',
      },
      pull_out: {
        label: 'Lùi ra',
        caption: 'Lùi dần theo trục Z để mở rộng toàn cảnh không gian.',
      },
      pan_drift: {
        label: 'Lia trôi',
        caption: 'Di chuyển ngang 3D rộng kèm góc xoay bù tinh tế.',
      },
      aerial_roll: {
        label: 'Nghiêng trên không',
        caption: 'Xoay nghiêng quanh chủ thể với biên độ phóng to an toàn.',
      },
    },
    intensity: {
      low: 'Thấp',
      medium: 'Trung bình',
      high: 'Cao',
    },
    layers: {
      l1: {
        name: 'Hậu cảnh',
        role: 'Mặt phẳng chân trời xa có làm mờ DOF',
      },
      l2: {
        name: 'Trung cảnh',
        role: 'Điểm neo chiều sâu kiến trúc',
      },
      l3: {
        name: 'Chủ thể',
        role: 'Mặt phẳng lấy nét và khóa Vertigo',
      },
      l4: {
        name: 'Tiền cảnh',
        role: 'Khung thị sai cự ly gần',
      },
    },
    telemetry: {
      focalLabel: 'Tiêu cự',
      zoomLabel: 'Thu phóng',
      offsetLabel: 'Dịch Z',
      modeLabel: 'Chuyển động',
      modeReduced: 'giảm',
      modeFull: 'đầy đủ',
    },
  },
  zh: {
    showcase: {
      eyebrow: '2.5D 光学舞台',
      title: '多平面透视引擎',
      subtitle:
        '四个独立深度平面由针孔投影、光学景深模糊与六种确定性摄影机轨迹驱动，并严格遵循动态减弱规范。',
      ctaRecipes: '浏览配方',
      ctaSource: '查看源码',
    },
    controls: {
      cameraLabel: '机位预设',
      depthLabel: '景深强度',
      playLabel: '播放',
      pauseLabel: '暂停',
      progressLabel: '时间轴进度',
      resetLabel: '重置',
      layersLabel: '图层堆栈',
      reducedOn: '已开启减少动态',
      reducedOff: '已关闭减少动态',
      inspectorTitle: '分层检视器',
    },
    presets: {
      figure8_loop: {
        label: '八字循环',
        caption: '双轴连续摆动配合轻柔的 Z 轴呼吸。',
      },
      dolly_zoom: {
        label: '滑动变焦',
        caption: '主体锁定在 Z=960，背景产生显著拉伸。',
      },
      push_in: {
        label: '推进',
        caption: '沿光学 Z 轴平稳向前移动。',
      },
      pull_out: {
        label: '拉远',
        caption: '沿 Z 轴受控后撤以展现空间全貌。',
      },
      pan_drift: {
        label: '横移漂移',
        caption: '宽幅 3D 横向轨迹配合细微反向偏航。',
      },
      aerial_roll: {
        label: '航拍横滚',
        caption: '围绕主体倾斜横滚并保留安全过扫边距。',
      },
    },
    intensity: {
      low: '低',
      medium: '中',
      high: '高',
    },
    layers: {
      l1: {
        name: '背景层',
        role: '带光学模糊的远景平面',
      },
      l2: {
        name: '中景层',
        role: '结构景深锚点平面',
      },
      l3: {
        name: '主体层',
        role: '主焦点与眩晕变焦锁定平面',
      },
      l4: {
        name: '前景层',
        role: '近场视差框架平面',
      },
    },
    telemetry: {
      focalLabel: '焦距',
      zoomLabel: '缩放',
      offsetLabel: 'Z 偏移',
      modeLabel: '动态',
      modeReduced: '减弱',
      modeFull: '完整',
    },
  },
  ja: {
    showcase: {
      eyebrow: '2.5D 光学ステージ',
      title: 'マルチプレーン透視エンジン',
      subtitle:
        'ピンホール投影、光学DOFブラー、6種のカメラリグで4枚の深度レイヤーを制御し、モーション軽減設定に厳密に準拠します。',
      ctaRecipes: 'レシピを見る',
      ctaSource: 'ソースを見る',
    },
    controls: {
      cameraLabel: 'カメラプリセット',
      depthLabel: '奥行き強度',
      playLabel: '再生',
      pauseLabel: '一時停止',
      progressLabel: 'タイムライン進捗',
      resetLabel: 'リセット',
      layersLabel: 'レイヤースタック',
      reducedOn: '視差効果を減らす: オン',
      reducedOff: '視差効果を減らす: オフ',
      inspectorTitle: 'レイヤー分解インスペクター',
    },
    presets: {
      figure8_loop: {
        label: '8の字ループ',
        caption: '2軸の滑らかな揺れと緩やかなZ軸の往復。',
      },
      dolly_zoom: {
        label: 'ドリーズーム',
        caption: '被写体をZ=960に固定し背景を光学的に拡大。',
      },
      push_in: {
        label: 'プッシュイン',
        caption: '光軸Zに沿って安定して前進するドリー。',
      },
      pull_out: {
        label: 'プルアウト',
        caption: '空間全体を映すためにZ軸方向へ後退。',
      },
      pan_drift: {
        label: 'パンドリフト',
        caption: '広い横移動3Dトラックと繊細な逆ヨー回転。',
      },
      aerial_roll: {
        label: 'エアリアルロール',
        caption: '安全余白を確保しつつ被写体を中心に傾くロール。',
      },
    },
    intensity: {
      low: '低',
      medium: '中',
      high: '高',
    },
    layers: {
      l1: {
        name: '背景',
        role: '光学ブラーを適用する遠景面',
      },
      l2: {
        name: '中景',
        role: '構造的な奥行きの基準面',
      },
      l3: {
        name: 'ヒーロー',
        role: '主焦点およびドリーズーム固定面',
      },
      l4: {
        name: '前景',
        role: '近距離の視差フレーミング面',
      },
    },
    telemetry: {
      focalLabel: '焦点距離',
      zoomLabel: 'ズーム',
      offsetLabel: 'Zオフセット',
      modeLabel: 'モーション',
      modeReduced: '低減',
      modeFull: 'フル',
    },
  },
  ko: {
    showcase: {
      eyebrow: '2.5D 광학 스테이지',
      title: '다중 평면 원근 엔진',
      subtitle:
        '핀홀 투영, 광학 피사계 심도 흐림, 여섯 가지 카메라 리그로 네 개의 깊이 평면을 구동하며 모션 감소 설정을 엄격히 준수합니다.',
      ctaRecipes: '레시피 살펴보기',
      ctaSource: '소스 보기',
    },
    controls: {
      cameraLabel: '카메라 프리셋',
      depthLabel: '깊이 강도',
      playLabel: '재생',
      pauseLabel: '일시 정지',
      progressLabel: '타임라인 진행률',
      resetLabel: '초기화',
      layersLabel: '레이어 스택',
      reducedOn: '모션 감소 켜짐',
      reducedOff: '모션 감소 꺼짐',
      inspectorTitle: '레이어 분해 인스펙터',
    },
    presets: {
      figure8_loop: {
        label: '8자 루프',
        caption: '부드러운 Z 호흡과 함께 이어지는 양축 스웨이.',
      },
      dolly_zoom: {
        label: '돌리 줌',
        caption: '주인공을 Z=960에 고정하고 배경을 확장.',
      },
      push_in: {
        label: '푸시 인',
        caption: '광학 Z축을 따라 안정적으로 전진하는 돌리.',
      },
      pull_out: {
        label: '풀 아웃',
        caption: '공간 맥락을 드러내며 Z축으로 후퇴.',
      },
      pan_drift: {
        label: '팬 드리프트',
        caption: '미세한 역요 회전이 결합된 넓은 측면 3D 트랙.',
      },
      aerial_roll: {
        label: '에어리얼 롤',
        caption: '여유 줌을 확보한 채 중심을 유지하는 뱅킹 롤.',
      },
    },
    intensity: {
      low: '낮음',
      medium: '보통',
      high: '높음',
    },
    layers: {
      l1: {
        name: '배경',
        role: '광학 블러가 적용된 원경 평면',
      },
      l2: {
        name: '중경',
        role: '구조적 깊이 기준 평면',
      },
      l3: {
        name: '히어로',
        role: '주요 초점 및 버티고 고정 평면',
      },
      l4: {
        name: '전경',
        role: '근거리 시차 프레이밍 평면',
      },
    },
    telemetry: {
      focalLabel: '초점',
      zoomLabel: '줌',
      offsetLabel: 'Z 오프셋',
      modeLabel: '모션',
      modeReduced: '축소',
      modeFull: '전체',
    },
  },
  es: {
    showcase: {
      eyebrow: 'Escenario Óptico 2.5D',
      title: 'Motor de Perspectiva Multiplano',
      subtitle:
        'Cuatro planos de profundidad independientes impulsados por proyección estenopeica, desenfoque óptico y seis trayectorias de cámara con control estricto de movimiento.',
      ctaRecipes: 'Explorar Recetas',
      ctaSource: 'Ver Código',
    },
    controls: {
      cameraLabel: 'Preajuste de cámara',
      depthLabel: 'Intensidad de profundidad',
      playLabel: 'Reproducir',
      pauseLabel: 'Pausar',
      progressLabel: 'Progreso de línea temporal',
      resetLabel: 'Restablecer',
      layersLabel: 'Pila de capas',
      reducedOn: 'Movimiento reducido activo',
      reducedOff: 'Movimiento reducido desactivado',
      inspectorTitle: 'Inspector de capas separadas',
    },
    presets: {
      figure8_loop: {
        label: 'Bucle en 8',
        caption: 'Balanceo continuo en dos ejes con suave respiración en Z.',
      },
      dolly_zoom: {
        label: 'Dolly Zoom',
        caption: 'Plano principal fijado en Z=960 mientras el fondo se expande.',
      },
      push_in: {
        label: 'Acercamiento',
        caption: 'Avance estable tipo Steadicam sobre el eje óptico Z.',
      },
      pull_out: {
        label: 'Alejamiento',
        caption: 'Retroceso controlado en Z para revelar contexto espacial.',
      },
      pan_drift: {
        label: 'Deriva Lateral',
        caption: 'Desplazamiento 3D amplio con sutil contragiro.',
      },
      aerial_roll: {
        label: 'Alabeo Aéreo',
        caption: 'Inclinación en torno al sujeto con margen de zoom seguro.',
      },
    },
    intensity: {
      low: 'Baja',
      medium: 'Media',
      high: 'Alta',
    },
    layers: {
      l1: {
        name: 'Fondo',
        role: 'Plano lejano con desenfoque óptico',
      },
      l2: {
        name: 'Plano medio',
        role: 'Anclaje arquitectónico de profundidad',
      },
      l3: {
        name: 'Principal',
        role: 'Foco primario y plano de bloqueo Vertigo',
      },
      l4: {
        name: 'Primer plano',
        role: 'Encuadre de paralaje cercano',
      },
    },
    telemetry: {
      focalLabel: 'Focal',
      zoomLabel: 'Zoom',
      offsetLabel: 'Desfase Z',
      modeLabel: 'Movimiento',
      modeReduced: 'reducido',
      modeFull: 'completo',
    },
  },
};
