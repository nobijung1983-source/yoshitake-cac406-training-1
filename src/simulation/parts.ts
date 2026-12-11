export type PartId = 'gd30' | 'al150' | 'af5b1';

export interface ValvePartSpec {
  id: PartId;
  code: string;
  drawingNo: string;
  dimensionsLabel: string;
  nameTh: string;
  nameJp: string;
  wallNoteTh: string;
  wallNoteJp: string;
  coreNoteTh: string;
  coreNoteJp: string;
  /** Part-specific defect sensitivity multipliers */
  sensitivity: {
    dross: number;
    gas: number;
    coldShut: number;
    erosion: number;
  };
}

export const YOSHITAKE_PARTS: Record<PartId, ValvePartSpec> = {
  gd30: {
    id: 'gd30',
    code: 'GD-30 (25A)',
    drawingNo: '1054 / CAC406',
    dimensionsLabel: '95 × 80.5 mm (2-Rc1, Ø22.5 Seat)',
    nameTh: 'ตัวเรือนวาล์วลดแรงดัน GD-30 Body',
    nameJp: '減圧弁本体 GD-30 Body',
    wallNoteTh: 'ผนังกั้นกลางรูปตัว S มีจุดเปลี่ยนความหนา เสี่ยงดักฟองแก๊สและตะกรัน',
    wallNoteJp: '内部S字隔壁と肉厚変化部があり、ガスやノロが溜まりやすい構造',
    coreNoteTh: 'ไส้แบบเรซิ่นผสมรูปตัว S (พอร์ตซ้าย-ขวา + ช่องบ่าวาล์ว Ø22.5)',
    coreNoteJp: 'S字型レジン砂中子（左右ポート＋Ø22.5弁座通路）',
    sensitivity: { dross: 1.3, gas: 1.35, coldShut: 1.1, erosion: 1.0 },
  },
  al150: {
    id: 'al150',
    code: 'AL-150 (20A)',
    drawingNo: '107371-3 / CAC406',
    dimensionsLabel: 'H 87.5 × Ø45 mm (Wall 2.5–3 mm)',
    nameTh: 'เรือนสปริง AL-150 Spring Case',
    nameJp: 'ばね箱 AL-150 Spring Case',
    wallNoteTh: 'ผนังบางมาก (2.5–3 mm) เย็นตัวไวมาก! เสี่ยงหล่อไม่เต็มหากอุณหภูมิต่ำหรือเทช้า',
    wallNoteJp: '薄肉部（2.5〜3 mm）が多く急冷しやすいため、低温・中断で湯回り不良リスク大',
    coreNoteTh: 'ไส้แบบเรซิ่นผสมทรงตัว L (ห้องสปริง Ø26/Ø32.5 + พอร์ตข้าง Ø21)',
    coreNoteJp: 'L字型レジン砂中子（ばね室Ø26/Ø32.5＋横ポートØ21）',
    sensitivity: { dross: 1.15, gas: 1.1, coldShut: 1.55, erosion: 1.1 },
  },
  af5b1: {
    id: 'af5b1',
    code: 'AF-5B-1 (40A)',
    drawingNo: '107707-3 / CAC406',
    dimensionsLabel: 'H 69 × Ø72 mm (Bore Ø27→Ø37)',
    nameTh: 'บ่าวาล์ว AF-5B-1 Valve Seat',
    nameJp: 'ディスク用弁座 AF-5B-1 Valve Seat',
    wallNoteTh: 'บ่าขั้นบันไดหนา-บางต่างกัน (Ø72→Ø47) เสี่ยงทรายพังเมื่อเทแรงและรูพรุนเมื่อร้อนเกิน',
    wallNoteJp: '段付き肉厚差（Ø72→Ø47）があり、高速注湯での砂噛み・過熱での巣に注意',
    coreNoteTh: 'ไส้แบบเรซิ่นผสมทรงกรวยกลวง (รูใน Ø27 ขยายเป็น Ø37)',
    coreNoteJp: 'テーパー円筒レジン砂中子（内径Ø27→Ø37）',
    sensitivity: { dross: 1.1, gas: 1.25, coldShut: 0.9, erosion: 1.35 },
  },
};

export const PART_LIST: ValvePartSpec[] = [
  YOSHITAKE_PARTS.gd30,
  YOSHITAKE_PARTS.al150,
  YOSHITAKE_PARTS.af5b1,
];
