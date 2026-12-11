export type Language = 'th' | 'jp';

export interface LessonChapter {
  id: string;
  scene: 'intro' | 'prep' | 'temp' | 'pouring' | 'defects';
  durationSec: number;
  title: string;
  subtitle: string;
  keyPoints: string[];
  narrationScript: string;
  /** Optional: place recorded MP3 in public/audio/{lang}/{id}.mp3 to override Web Speech TTS */
  audioUrl?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TranslationContent {
  brand: {
    company: string;
    lineBadge: string;
    title: string;
    subtitle: string;
  };
  nav: {
    lesson: string;
    simulator: string;
    quiz: string;
  };
  lesson: {
    headerTitle: string;
    headerDesc: string;
    play: string;
    pause: string;
    restart: string;
    prevChapter: string;
    nextChapter: string;
    speed: string;
    voiceOn: string;
    voiceOff: string;
    subtitlesOn: string;
    subtitlesOff: string;
    ttsNote: string;
    chaptersLabel: string;
    keyTakeaways: string;
    goToSimulator: string;
    chapters: LessonChapter[];
  };
  sim: {
    headerTitle: string;
    headerDesc: string;
    partSelectLabel: string;
    resinCoreLegend: string;
    ceramicFilterLegend: string;
    moltenLegend: string;
    greenSandLegend: string;
    phase1Title: string;
    phase2Title: string;
    phase3Title: string;
    preheatLabel: string;
    preheatDone: string;
    preheatBtn: string;
    preheatWarn: string;
    skimLabel: string;
    skimInstruction: string;
    skimRemaining: string;
    skimDone: string;
    tempLabel: string;
    tempTarget: string;
    tempStatusHigh: string;
    tempStatusIdeal: string;
    tempStatusLow: string;
    tempCoolBtn: string;
    tempHeatBtn: string;
    startPourBtn: string;
    resetBtn: string;
    controlsTitle: string;
    ladleHeightLabel: string;
    heightLow: string;
    heightIdeal: string;
    heightHigh: string;
    tiltAngleLabel: string;
    tiltHint: string;
    hudTemp: string;
    hudFill: string;
    hudBasin: string;
    hudTurbulence: string;
    hudSlag: string;
    alerts: {
      readyToPour: string;
      goodPour: string;
      tooHigh: string;
      basinEmpty: string;
      tooFast: string;
      interrupted: string;
      slagEntering: string;
      noPreheat: string;
      tempTooHigh: string;
      tempTooLow: string;
      complete: string;
    };
    inspection: {
      title: string;
      scoreLabel: string;
      passBadge: string;
      failBadge: string;
      defectsTitle: string;
      noDefects: string;
      retryBtn: string;
      autoDemoBtn: string;
      stopDemoBtn: string;
      demoRunning: string;
      goToQuizBtn: string;
      defectNames: {
        dross: string;
        gas: string;
        coldShut: string;
        erosion: string;
        overflow: string;
      };
      defectDetails: {
        dross: string;
        gas: string;
        coldShut: string;
        erosion: string;
        overflow: string;
      };
    };
  };
  quiz: {
    headerTitle: string;
    headerDesc: string;
    questionOf: string;
    nextBtn: string;
    finishBtn: string;
    retryBtn: string;
    scoreTitle: string;
    passMsg: string;
    failMsg: string;
    correctLabel: string;
    wrongLabel: string;
    questions: QuizQuestion[];
  };
}

export const TRANSLATIONS: Record<Language, TranslationContent> = {
  th: {
    brand: {
      company: 'บริษัท โยชิทาเคะ เวิร์ค (ประเทศไทย) จำกัด',
      lineBadge: 'LINE: ทองเหลือง / บรอนซ์ CAC406 (BC6)',
      title: 'สื่อการเรียนการสอนและเกมจำลองการเทน้ำโลหะ CAC406',
      subtitle: 'หลักสูตรอบรมพนักงานโรงหล่อ (พนักงานใหม่ & พนักงานปัจจุบัน)',
    },
    nav: {
      lesson: '1. วิดีโอบทเรียน',
      simulator: '2. เกมจำลองการเท',
      quiz: '3. แบบทดสอบ',
    },
    lesson: {
      headerTitle: 'บทเรียนแอนิเมชัน: วิธีการเทน้ำโลหะ CAC406 อย่างถูกวิธี',
      headerDesc: 'รับชมขั้นตอนการเตรียมทัพพี การคุมอุณหภูมิ และเทคนิคการเทลงแบบทราย พร้อมเสียงบรรยาย',
      play: 'เล่น',
      pause: 'หยุดชั่วคราว',
      restart: 'เริ่มบทนี้ใหม่',
      prevChapter: 'บทก่อนหน้า',
      nextChapter: 'บทถัดไป',
      speed: 'ความเร็ว',
      voiceOn: 'เปิดเสียงบรรยาย',
      voiceOff: 'ปิดเสียงบรรยาย',
      subtitlesOn: 'แสดงซับไตเติล',
      subtitlesOff: 'ซ่อนซับไตเติล',
      ttsNote: 'ระบบเสียงบรรยายอัตโนมัติ (Web Speech TH) — สามารถสลับเป็นภาษาญี่ปุ่นได้ที่มุมขวาบน',
      chaptersLabel: 'สารบัญบทเรียน (5 บท)',
      keyTakeaways: 'จุดสำคัญที่ต้องจำ',
      goToSimulator: 'ไปฝึกในเกมจำลองการเท →',
      chapters: [
        {
          id: 'ch1',
          scene: 'intro',
          durationSec: 18,
          title: 'บทที่ 1: ความสำคัญของการเทงาน CAC406',
          subtitle: 'ทำไมการเทน้ำโลหะที่ถูกวิธีจึงสำคัญต่องานวาล์วและข้อต่อของโยชิทาเคะ',
          keyPoints: [
            'โลหะ CAC406 (BC6) ใช้ผลิตตัวเรือนวาล์วและข้อต่อรับแรงดัน',
            'ชิ้นงานต้องแน่นทึบ ไม่รั่วซึม (Pressure Tightness) และผิวเรียบ',
            '90% ของของเสียในขั้นเทเกิดจากความชื้น ตะกรัน อุณหภูมิ และการเทที่ไม่นิ่ง',
          ],
          narrationScript:
            'สวัสดีครับพี่น้องชาวโรงหล่อโยชิทาเคะ! วันนี้เรามาลุยภารกิจสำคัญของไลน์ทองเหลือง CAC406 กันนะครับ! รู้ไหมครับว่างานวาล์วอย่าง GD-30 หรือ AL-150 ของเรา ต้องรับแรงดันสูงมาก ห้ามรั่วซึมแม้แต่หยดเดียว! เพราะฉะนั้น การเทน้ำโลหะให้สะอาด นิ่ง และได้อุณหภูมิเป๊ะๆ คือหัวใจที่จะทำให้ชิ้นงานของเราผ่านฉลุยครับ!',
        },
        {
          id: 'ch2',
          scene: 'prep',
          durationSec: 20,
          title: 'บทที่ 2: การเตรียมทัพพีและการกวาดขี้ตะกรัน',
          subtitle: 'อุ่นทัพพีไล่ความชื้น + กวาดตะกรัน (Slag Skimming) ก่อนเททุกครั้ง',
          keyPoints: [
            'อุ่นทัพพีให้แห้งสนิทก่อนรับน้ำโลหะ ป้องกันไอน้ำระเบิดและรูพรุนแก๊ส',
            'กวาดขี้ตะกรัน (Slag/Dross) ออกจากผิวน้ำโลหะให้หมดจดก่อนเดินไปเท',
            'ห้ามปล่อยให้ตะกรันหลุดเข้าไปในรูเท (Sprue) เด็ดขาด',
          ],
          narrationScript:
            'ก่อนจะยกทัพพีไปเท อย่าเพิ่งใจร้อนนะครับ! ขั้นตอนแรกต้องอุ่นทัพพีให้ร้อนจนแห้งสนิทก่อน เพื่อไล่ความชื้นออกให้หมด! เพราะถ้ามีความชื้นเหลืออยู่แม้แต่นิดเดียว น้ำโลหะร้อนพันกว่าองศาจะทำปฏิกิริยากลายเป็นไอน้ำกระเด็นอันตราย และทิ้งรูพรุนแก๊สไว้ในเนื้อวาล์ว! จากนั้น อย่าลืมกวาดขี้ตะกรันบนผิวน้ำโลหะออกให้เกลี้ยงเหมือนตักฟองออกจากซุปเลยนะครับ!',
        },
        {
          id: 'ch3',
          scene: 'temp',
          durationSec: 20,
          title: 'บทที่ 3: การควบคุมอุณหภูมิเท CAC406',
          subtitle: 'ช่วงมาตรฐาน 1,120 – 1,200 °C วัดจริงก่อนเททุกเบ้า',
          keyPoints: [
            'ช่วงอุณหภูมิเทมาตรฐาน CAC406: 1,120 – 1,200 °C',
            'ร้อนเกิน 1,220 °C: สังกะสีระเหยเป็นควัน เกิดออกไซด์และรูพรุนแก๊สสูง',
            'ต่ำกว่า 1,100 °C: น้ำโลหะหนืด ไหลไม่เต็มแบบ เกิดรอยต่อเย็น (Cold Shut)',
          ],
          narrationScript:
            'มาถึงเรื่องอุณหภูมิกันบ้างครับ! สำหรับ CAC406 เลขทองคำของเราคือ 1,120 ถึง 1,200 องศาเซลเซียสครับ! ถ้าร้อนเกิน 1,220 องศาเมื่อไหร่ สังกะสีจะระเหยเป็นควันขาว แถมดูดแก๊สเข้าไปเต็มชิ้นงาน! แต่ถ้าเย็นกว่า 1,100 องศา น้ำโลหะจะหนืดจนวิ่งเข้าผนังบางๆ อย่างรุ่น AL-150 ไม่ทัน เกิดงานหล่อไม่เต็มทันทีครับ!',
        },
        {
          id: 'ch4',
          scene: 'pouring',
          durationSec: 22,
          title: 'บทที่ 4: เทคนิคการเทน้ำโลหะที่ถูกต้อง',
          subtitle: 'ปากเบ้าชิดรูเท • เทต่อเนื่องไม่ขาดตอน • เลี้ยงอ่างเทให้เต็ม',
          keyPoints: [
            'ลดปากเบ้าให้อยู่ใกล้ปากอ่างเท (Sprue Basin) ให้มากที่สุด เพื่อลดการกระแทก',
            'เริ่มเทนุ่มนวลแล้วเร่งให้เต็มอ่างเท จากนั้นรักษาสายน้ำให้นิ่งสม่ำเสมอ',
            'ห้ามเทขาดตอนกลางคัน และหยุดเททันทีเมื่อเห็นน้ำโลหะเต็มหรือมีตะกรันท้ายเบ้า',
          ],
          narrationScript:
            'พร้อมเทหรือยังครับ? เทคนิคระดับโปรมีแค่ 3 ข้อจำง่ายๆ! ข้อหนึ่ง ลดปากทัพพีให้ชิดปากอ่างเทมากที่สุด อย่ายกสูงเด็ดขาด! ข้อสอง เอียงเทนุ่มๆ แล้วเลี้ยงน้ำโลหะให้เต็มอ่างเทตลอดเวลา เพื่อกันอากาศถูกดูดลงไปรอบไส้แบบเรซิ่น! ข้อสาม เทต่อเนื่องห้ามหยุดกลางคัน แล้วรีบคืนทัพพีก่อนตะกรันก้นเบ้าจะไหลตามลงไปครับ!',
        },
        {
          id: 'ch5',
          scene: 'defects',
          durationSec: 20,
          title: 'บทที่ 5: ปัญหาที่เกิดจากการเทไม่ถูกวิธี',
          subtitle: 'รู้จัก 4 จุดบกพร่องหลักเมื่อเทผิดพลาด',
          keyPoints: [
            'เทสูง/กระแทกแรง → ตะกรันและฟิล์มออกไซด์ฝังใน (Dross Inclusion)',
            'อุณหภูมิสูงเกิน/ทัพพีชื้น → รูพรุนแก๊ส (Gas Porosity) รั่วซึมตอนเทสต์น้ำ',
            'เทช้า/ขาดตอน/เย็นเกิน → หล่อไม่เต็มหรือรอยต่อเย็น (Cold Shut / Misrun)',
            'เทแรงเกินไป → ทรายแบบพัง (Sand Erosion) และน้ำโลหะล้นอันตราย',
          ],
          narrationScript:
            'ลองมาดูกันครับว่าถ้าเผลอเทพลาด จะเกิดอะไรขึ้นกับชิ้นงานสุดรักของเราบ้าง? ถ้ายกเบ้าสูงเกินไป ตะกรันและฟองอากาศจะถูกตีเข้าไปฝังในเนื้อวาล์ว! ถ้าเทช้าหรือหยุดกลางคัน ผนังบางๆ จะแข็งตัวก่อนเชื่อมกัน เกิดรอยต่อเย็น! และถ้าเทแรงจนล้น ทรายแบบก็จะพังเสียหาย! ต่อไปเราไปลองเทของจริงกับชิ้นงานโยชิทาเคะในเกมจำลองกันเลยครับ!',
        },
      ],
    },
    sim: {
      headerTitle: 'เกมจำลองการเทน้ำโลหะ CAC406 ชิ้นงานจริงของโยชิทาเคะ (2D X-Ray)',
      headerDesc: 'เลือกรุ่นชิ้นงาน ตั้งอุณหภูมิ เตรียมทัพพี-กวาดตะกรัน แล้วเอียงทัพพีเทลงแบบที่มีไส้แบบเรซิ่นได้ต่อเนื่องในหน้าเดียว',
      partSelectLabel: 'เลือกรุ่นชิ้นงาน CAC406 (ตามแบบวิศวกรรม)',
      resinCoreLegend: 'ไส้แบบเรซิ่นผสม (Resin Core)',
      ceramicFilterLegend: 'ฟิลเตอร์เซรามิก (Ceramic Filter)',
      moltenLegend: 'น้ำโลหะ CAC406',
      greenSandLegend: 'แบบทรายเขียว (Sand Mold)',
      phase1Title: '1. เตรียมทัพพี & เทลงแบบทราย (Continuous)',
      phase2Title: '2. ควบคุมความสูง & มุมเอียงขณะเท',
      phase3Title: '3. ผลตรวจเอกซเรย์ชิ้นงาน (X-Ray)',
      preheatLabel: '1. อุ่นทัพพีไล่ความชื้น',
      preheatDone: 'อุ่นทัพพีแห้งสนิทแล้ว ✓',
      preheatBtn: 'กดเพื่ออุ่นทัพพี (Preheat)',
      preheatWarn: '⚠️ ยังไม่ได้อุ่นทัพพี (เสี่ยงไอน้ำและแก๊ส)',
      skimLabel: '2. กวาดขี้ตะกรัน (Slag Skimming)',
      skimInstruction: 'ลากเมาส์/นิ้ว หรือกดปุ่มด้านล่างเพื่อกวาดตะกรันบนผิวน้ำโลหะออกให้หมด',
      skimRemaining: 'ตะกรันคงเหลือ',
      skimDone: 'กวาดตะกรันสะอาดแล้ว ✓',
      tempLabel: '3. ตรวจสอบอุณหภูมิ CAC406',
      tempTarget: 'เป้าหมาย: 1,120 – 1,200 °C',
      tempStatusHigh: 'ร้อนเกินไป! เสี่ยงแก๊สและควันสังกะสี',
      tempStatusIdeal: 'อุณหภูมิเหมาะสม ✓',
      tempStatusLow: 'เย็นเกินไป! เสี่ยงหล่อไม่เต็ม',
      tempCoolBtn: 'รอให้เย็นลง (-25°C)',
      tempHeatBtn: 'อุ่นเพิ่ม (+25°C)',
      startPourBtn: 'เริ่มเดินไปเทที่แบบทราย →',
      resetBtn: 'เริ่มจำลองใหม่',
      controlsTitle: 'แผงควบคุมผู้เท (Operator Controls)',
      ladleHeightLabel: 'ความสูงปากเบ้า (Ladle Height)',
      heightLow: 'ชิดรูเท (ดีเยี่ยม)',
      heightIdeal: 'พอดี',
      heightHigh: 'สูงเกินไป! (กระเด็น/ดูดอากาศ)',
      tiltAngleLabel: 'มุมเอียงทัพพี / อัตราการเท (Tilt & Flow)',
      tiltHint: 'ค่อยๆ เอียงเพื่อเลี้ยงอ่างเทให้เต็มสม่ำเสมอ แล้วคืนกลับเมื่อเต็ม (รองรับปุ่มลูกศร ↑↓←→)',
      hudTemp: 'อุณหภูมิ',
      hudFill: 'ปริมาณเข้าแบบ',
      hudBasin: 'ระดับอ่างเท',
      hudTurbulence: 'ความปั่นป่วน',
      hudSlag: 'ตะกรันค้าง',
      alerts: {
        readyToPour: 'พร้อมเท: เตรียมทัพพี กวาดตะกรัน และปรับอุณหภูมิ จากนั้นเอียงทัพพี (Tilt > 12°) เพื่อเริ่มเทได้ทันที',
        goodPour: '✓ สายน้ำโลหะนิ่งสม่ำเสมอ อ่างเทเต็มดีมาก!',
        tooHigh: '⚠️ ยกทัพพีสูงเกินไป! น้ำโลหะตกกระแทกและดูดอากาศ',
        basinEmpty: '⚠️ อ่างเทพร่อง! เสี่ยงดูดอากาศและตะกรันลงรูเท',
        tooFast: '⚠️ เทแรงเกินไป! น้ำโลหะล้นและกัดเซาะทรายแบบ',
        interrupted: '⚠️ หยุดเทกลางคัน! น้ำโลหะเริ่มเย็นตัวเสี่ยงรอยต่อเย็น',
        slagEntering: '⚠️ มีขี้ตะกรันไหลปนลงไปในรูเท!',
        noPreheat: '⚠️ ทัพพีมีความชื้น! เกิดฟองแก๊สในน้ำโลหะ',
        tempTooHigh: '⚠️ อุณหภูมิสูงเกิน 1,220°C! เกิดแก๊สและออกซิเดชัน',
        tempTooLow: '⚠️ อุณหภูมิต่ำกว่า 1,100°C! น้ำโลหะหนืดไหลไม่เต็ม',
        complete: 'เทเสร็จสมบูรณ์! กำลังวิเคราะห์ผล X-Ray...',
      },
      inspection: {
        title: 'รายงานผลการเทและเอกซเรย์ภายในชิ้นงานวาล์ว CAC406',
        scoreLabel: 'คะแนนคุณภาพ',
        passBadge: 'ผ่านเกณฑ์คุณภาพ (PASS)',
        failBadge: 'ไม่ผ่านเกณฑ์ — พบของเสีย (NG)',
        defectsTitle: 'จุดบกพร่องที่ตรวจพบ',
        noDefects: 'ยอดเยี่ยม! เนื้อโลหะแน่นสม่ำเสมอ ไร้ฟองแก๊สและตะกรันฝังใน พร้อมผ่านเทสต์แรงดัน',
        retryBtn: 'ฝึกเทใหม่อีกครั้ง',
        autoDemoBtn: '▶ ดูตัวอย่างการเทที่ถูกต้อง (Auto-Demo)',
        stopDemoBtn: 'หยุดดูตัวอย่าง',
        demoRunning: 'กำลังสาธิตวิธีการเทที่ถูกต้องทีละขั้นตอน...',
        goToQuizBtn: 'ทำแบบทดสอบหลังเรียน →',
        defectNames: {
          dross: 'ตะกรัน / ออกไซด์ฝังใน (Dross Inclusion)',
          gas: 'รูพรุนจากแก๊ส (Gas Porosity)',
          coldShut: 'รอยต่อเย็น / หล่อไม่เต็ม (Cold Shut / Misrun)',
          erosion: 'ทรายแบบพัง (Sand Erosion)',
          overflow: 'น้ำโลหะล้นแบบ (Spillage / Overflow)',
        },
        defectDetails: {
          dross: 'เกิดจากไม่ได้กวาดตะกรันให้หมด หรือยกทัพพีสูงจนน้ำโลหะกระแทกเกิดออกไซด์',
          gas: 'เกิดจากไม่ได้อุ่นทัพพีไล่ความชื้น อุณหภูมิสูงเกิน 1,220°C หรืออ่างเทพร่องจนดูดอากาศ',
          coldShut: 'เกิดจากอุณหภูมิต่ำกว่า 1,100°C หรือเทช้า/หยุดเทกลางคันทำให้น้ำโลหะแข็งตัวก่อนเชื่อมกัน',
          erosion: 'เกิดจากการเทแรงเกินไปจนกระแสน้ำโลหะกัดเซาะผนังแบบทราย',
          overflow: 'เกิดจากเอียงทัพพีมากเกินไปจนน้ำโลหะล้นอ่างเท ซึ่งเป็นอันตรายต่อความปลอดภัย',
        },
      },
    },
    quiz: {
      headerTitle: 'แบบทดสอบความรู้: การเทน้ำโลหะ CAC406',
      headerDesc: 'ตอบคำถาม 6 ข้อเพื่อประเมินความเข้าใจก่อนปฏิบัติงานจริง',
      questionOf: 'ข้อที่',
      nextBtn: 'ข้อถัดไป →',
      finishBtn: 'ดูผลคะแนน',
      retryBtn: 'ทำแบบทดสอบอีกครั้ง',
      scoreTitle: 'สรุปผลการทดสอบ',
      passMsg: 'ยินดีด้วย! คุณผ่านเกณฑ์ความเข้าใจการเทงาน CAC406 ของโยชิทาเคะเรียบร้อยแล้ว',
      failMsg: 'ยังไม่ผ่านเกณฑ์ (ต้องได้ 5/6 ขึ้นไป) แนะนำให้ทบทวนบทเรียนและลองฝึกในเกมจำลองอีกครั้งครับ',
      correctLabel: 'ถูกต้อง!',
      wrongLabel: 'ยังไม่ถูกต้อง',
      questions: [
        {
          id: 'q1',
          question: 'ช่วงอุณหภูมิการเทน้ำโลหะ CAC406 (BC6) ที่เหมาะสมสำหรับงานหล่อแบบทรายคือเท่าใด?',
          options: [
            '950 – 1,020 °C',
            '1,120 – 1,200 °C',
            '1,280 – 1,350 °C',
            'อุณหภูมิเท่าใดก็ได้ ขอแค่เป็นของเหลว',
          ],
          correctIndex: 1,
          explanation: 'ช่วงมาตรฐานของ CAC406 อยู่ที่ 1,120 – 1,200 °C เพื่อให้น้ำโลหะไหลเต็มแบบโดยไม่เกิดแก๊สหรือควันสังกะสีมากเกินไป',
        },
        {
          id: 'q2',
          question: 'เหตุใดจึงต้องอุ่นทัพพี (Preheat) ให้แห้งสนิทก่อนตักน้ำโลหะทุกครั้ง?',
          options: [
            'เพื่อให้ทัพพีเปลี่ยนสีสวยงาม',
            'เพื่อไล่ความชื้น ป้องกันน้ำโลหะกระเด็นและเกิดรูพรุนแก๊สในชิ้นงาน',
            'เพื่อลดน้ำหนักของทัพพี',
            'เพื่อให้น้ำโลหะเย็นตัวเร็วขึ้น',
          ],
          correctIndex: 1,
          explanation: 'ความชื้นที่สัมผัสกับน้ำโลหะร้อน >1,100°C จะกลายเป็นไอน้ำขยายตัวทันที ทำให้เกิดอันตรายและรูพรุนแก๊ส (Gas Porosity)',
        },
        {
          id: 'q3',
          question: 'หากเทน้ำโลหะที่อุณหภูมิสูงเกิน 1,220 °C จะเกิดปัญหาใดมากที่สุด?',
          options: [
            'น้ำโลหะแข็งตัวในทัพพีก่อนเท',
            'สังกะสีระเหย เกิดออกไซด์และรูพรุนแก๊สสูง ชิ้นงานรั่วซึมตอนทดสอบแรงดัน',
            'แบบทรายกลายเป็นแก้ว',
            'ไม่มีผลเสียใดๆ',
          ],
          correctIndex: 1,
          explanation: 'ความร้อนสูงเกินไปทำให้น้ำโลหะดูดซับแก๊สได้ดีขึ้นและสังกะสีระเหย ทำให้เกิดรูพรุนจำนวนมากในเนื้อวาล์ว',
        },
        {
          id: 'q4',
          question: 'ระดับความสูงของปากทัพพีเทียบกับปากอ่างเท (Sprue Basin) ควรเป็นอย่างไร?',
          options: [
            'ยกสูงประมาณ 50 ซม. เพื่อให้น้ำโลหะพุ่งแรง',
            'ลดปากทัพพีให้ใกล้ปากอ่างเทมากที่สุดเท่าที่ทำได้',
            'เปลี่ยนความสูงขึ้นลงตลอดเวลา',
            'ความสูงไม่มีผลต่อคุณภาพงานหล่อ',
          ],
          correctIndex: 1,
          explanation: 'การลดปากเบ้าให้ชิดปากอ่างเทช่วยลดความเร็วตกกระแทก ลดการเกิดฟองอากาศและฟิล์มออกไซด์ (Dross)',
        },
        {
          id: 'q5',
          question: 'ระหว่างเทลงรูเท เหตุใดจึงต้องรักษาให้น้ำโลหะเต็มอ่างเท (Sprue Basin) อย่างต่อเนื่อง?',
          options: [
            'เพื่อป้องกันอากาศและขี้ตะกรันถูกดูดหมุนวนลงไปในแบบหล่อ',
            'เพื่อให้เทช้าลง',
            'เพื่อประหยัดน้ำโลหะ',
            'เพื่อให้ทรายแบบแห้งเร็วขึ้น',
          ],
          correctIndex: 0,
          explanation: 'หากอ่างเทพร่อง จะเกิดกระแสน้ำวน (Vortex) ดูดอากาศและตะกรันที่ลอยอยู่ด้านบนลงไปในตัวชิ้นงาน',
        },
        {
          id: 'q6',
          question: 'ข้อใดคือสาเหตุหลักของตำหนิ "รอยต่อเย็น / หล่อไม่เต็ม (Cold Shut / Misrun)"?',
          options: [
            'กวาดขี้ตะกรันสะอาดเกินไป',
            'อุ่นทัพพีนานเกินไป',
            'อุณหภูมิเทต่ำเกิน (<1,100 °C) หรือหยุดเทขาดตอนกลางคัน',
            'ลดปากเบ้าชิดรูเทเกินไป',
          ],
          correctIndex: 2,
          explanation: 'เมื่อน้ำโลหะเย็นเกินไปหรือการเทขาดตอน ผิวหน้าโลหะที่ไหลมาบรรจบกันจะแข็งตัวก่อนเชื่อมสนิท เกิดรอยต่อเย็นหรือหล่อไม่เต็ม',
        },
      ],
    },
  },
  jp: {
    brand: {
      company: '株式会社ヨシタケ ワークス タイランド',
      lineBadge: 'ライン: 青銅鋳物 CAC406 (BC6)',
      title: 'CAC406 注湯作業トレーニング＆シミュレーション教材',
      subtitle: '鋳造ライン作業員向け教育プログラム（新入社員・現職作業員対象）',
    },
    nav: {
      lesson: '1. 解説動画',
      simulator: '2. 注湯ゲーム',
      quiz: '3. 確認テスト',
    },
    lesson: {
      headerTitle: 'アニメーション教材：CAC406 正しい注湯方法と品質管理',
      headerDesc: '取鍋の予熱・除滓・温度管理・砂型への注湯テクニックを音声解説付きで学びます',
      play: '再生',
      pause: '一時停止',
      restart: 'この章を最初から',
      prevChapter: '前の章',
      nextChapter: '次の章',
      speed: '再生速度',
      voiceOn: '音声ガイド ON',
      voiceOff: '音声ガイド OFF',
      subtitlesOn: '字幕 ON',
      subtitlesOff: '字幕 OFF',
      ttsNote: '自動音声ガイド（Web Speech JP）— 右上のボタンでタイ語に切り替え可能です',
      chaptersLabel: 'チャプター一覧（全5章）',
      keyTakeaways: '重要ポイント',
      goToSimulator: '注湯シミュレーションへ進む →',
      chapters: [
        {
          id: 'ch1',
          scene: 'intro',
          durationSec: 18,
          title: '第1章：CAC406 鋳造における注湯の重要性',
          subtitle: 'なぜ適切な注湯がヨシタケのバルブ品質に直結するのか',
          keyPoints: [
            'CAC406（BC6）は耐圧・耐食性が求められるバルブ本体に使用',
            '耐圧検査で漏れ（リーク）のない緻密な鋳肌と内部品質が必須',
            '注湯不良の多くは水分・スラグ・温度不適・注湯の乱れが原因',
          ],
          narrationScript:
            'ヨシタケワークス・タイランドの皆さん、こんにちは！今日は青銅鋳物CAC406の注湯マスターを目指しましょう！GD-30やAL-150などのバルブ部品は、高い耐圧性能が求められるため、一滴の漏れも許されません。だからこそ、綺麗で安定した注湯が品質を守る最大のカギになるんです！',
        },
        {
          id: 'ch2',
          scene: 'prep',
          durationSec: 20,
          title: '第2章：取鍋の予熱と除滓（ノロ取り）',
          subtitle: '水分の完全除去とスラグ（酸化物）の徹底除去',
          keyPoints: [
            '受湯前に取鍋を十分に予熱・乾燥させ、水蒸気爆発やガス欠陥を防止',
            '注湯前に溶湯表面のスラグ（ノロ）を専用治具で確実に除去する',
            '湯口（スプルー）へスラグを絶対に流し込まない',
          ],
          narrationScript:
            'さあ、注ぐ前に焦りは禁物ですよ！最初のステップは取鍋の予熱です。水分が少しでも残っていると、1,100度以上の溶湯に触れた瞬間、危険な水蒸気飛散やブローホールの原因になります！しっかり乾燥させたら、次は湯面に浮いたスラグを、スープのアクを取るように丁寧にかき取りましょう！',
        },
        {
          id: 'ch3',
          scene: 'temp',
          durationSec: 20,
          title: '第3章：CAC406 注湯温度の管理',
          subtitle: '適正範囲 1,120 ～ 1,200 °C を必ず確認',
          keyPoints: [
            'CAC406の標準注湯温度：1,120 ～ 1,200 °C',
            '1,220 °C超（高温過多）：亜鉛の揮発・酸化・ガス吸収によるブローホール増加',
            '1,100 °C未満（低温）：湯回り不良・湯境（コールドシャット）の発生',
          ],
          narrationScript:
            '続いては温度管理です！CAC406のゴールデンゾーンは1,120度から1,200度！1,220度を超えると亜鉛の白煙が出て、ガスをどんどん吸い込んでしまいます！逆に1,100度を下回ると、AL-150のような薄肉部に湯が回りきらず、湯回り不良になってしまいます。しっかり確認しましょうね！',
        },
        {
          id: 'ch4',
          scene: 'pouring',
          durationSec: 22,
          title: '第4章：正しい注湯テクニック',
          subtitle: '口元を低く • 途切れなく連続注湯 • 湯口を満たし続ける',
          keyPoints: [
            '取鍋の口元を湯口（注湯盆）に可能な限り近づけ、落下衝撃を抑える',
            '最初は静かに注ぎ始め、湯口を素早く満たしてから一定速度で維持する',
            '途中で絶対に止めない。満杯になったらスラグが入る前に素早く戻す',
          ],
          narrationScript:
            'いよいよ注湯本番です！プロのコツはたった3つ！1つ目、取鍋の口元を湯口にグッと近づけて、高くから落とさないこと！2つ目、湯口を常に満杯に保ち、レジン中子周りの空気巻き込みを防ぐこと！3つ目、途中で絶対に止めず、最後はスラグが入る前に素早く戻すことです！',
        },
        {
          id: 'ch5',
          scene: 'defects',
          durationSec: 20,
          title: '第5章：誤った注湯による主な鋳造欠陥',
          subtitle: '4つの代表的な不良と発生メカニズム',
          keyPoints: [
            '高い位置からの注湯・乱流 → ノロ噛み・酸化物巻き込み（Dross）',
            '高温過多・取鍋の湿気 → ガス欠陥・ブローホール（漏れ不良）',
            '低温・注湯中断 → 湯境（コールドシャット）・湯回り不良',
            '過大な注湯速度 → 砂噛み（Sand Erosion）・湯溢れによる火傷リスク',
          ],
          narrationScript:
            'もし間違った注湯をすると、どうなるでしょうか？高い位置から落とせばノロ噛みと気泡が発生！途中で止めれば薄肉部が固まって湯境に！勢いが強すぎれば砂型が崩れてしまいます！それでは次のシミュレーションゲームで、実際のヨシタケ製品を使って体験してみましょう！',
        },
      ],
    },
    sim: {
      headerTitle: 'CAC406 実製品 注湯シミュレーション（2D X線断面）',
      headerDesc: '製品モデルの選択、温度設定、取鍋の予熱・除滓から、レジン中子入り砂型への注湯までを1画面で連続練習できます',
      partSelectLabel: 'CAC406 製品モデル選択（図面準拠）',
      resinCoreLegend: 'レジン砂中子 (Resin Core)',
      ceramicFilterLegend: 'セラミックフィルター (Ceramic Filter)',
      moltenLegend: 'CAC406 溶湯',
      greenSandLegend: '生砂型 (Sand Mold)',
      phase1Title: '1. 準備・注湯ワークベンチ (連続工程)',
      phase2Title: '2. 高さ・傾き操作中',
      phase3Title: '3. X線内部検査レポート',
      preheatLabel: '1. 取鍋の予熱（水分除去）',
      preheatDone: '予熱完了・乾燥確認 ✓',
      preheatBtn: '取鍋を予熱する (Preheat)',
      preheatWarn: '⚠️ 取鍋が未予熱です（水分によるガス欠陥リスク）',
      skimLabel: '2. 除滓作業（スラグ除去）',
      skimInstruction: '溶湯表面をドラッグ、または下のボタンでスラグを除去してください',
      skimRemaining: '残留スラグ',
      skimDone: '除滓完了 ✓',
      tempLabel: '3. CAC406 溶湯温度の確認',
      tempTarget: '適正範囲: 1,120 – 1,200 °C',
      tempStatusHigh: '高温注意！ガス・亜鉛揮発リスク',
      tempStatusIdeal: '適正温度 ✓',
      tempStatusLow: '低温注意！湯回り不良リスク',
      tempCoolBtn: '鎮静・冷却 (-25°C)',
      tempHeatBtn: '昇温 (+25°C)',
      startPourBtn: '砂型へ移動して注湯開始 →',
      resetBtn: 'リセットしてやり直す',
      controlsTitle: '作業員操作パネル (Operator Controls)',
      ladleHeightLabel: '取鍋の高さ (Ladle Height)',
      heightLow: '湯口に近接（最適）',
      heightIdeal: '適正',
      heightHigh: '高すぎます！（飛散・空気巻込）',
      tiltAngleLabel: '取鍋の傾き / 注湯量 (Tilt & Flow)',
      tiltHint: '湯口を満たした状態を保ちながら一定に注ぎ、完了時に戻します（矢印キー操作可）',
      hudTemp: '溶湯温度',
      hudFill: '鋳型充填率',
      hudBasin: '湯口レベル',
      hudTurbulence: '湯の乱れ',
      hudSlag: '残留スラグ',
      alerts: {
        readyToPour: '注湯準備OK：予熱・除滓・温度を設定し、取鍋を傾ける（12°以上）と注湯が始まります',
        goodPour: '✓ 安定した層流で湯口が満たされています！',
        tooHigh: '⚠️ 取鍋が高すぎます！落下衝撃で空気と酸化物を巻き込んでいます',
        basinEmpty: '⚠️ 湯口が空になっています！空気とスラグを吸い込みます',
        tooFast: '⚠️ 注湯が速すぎます！砂型崩壊と湯溢れの危険',
        interrupted: '⚠️ 注湯が途切れました！冷却による湯境リスク',
        slagEntering: '⚠️ スラグが湯口へ流入しています！',
        noPreheat: '⚠️ 取鍋の湿気によりガス気泡が発生しています！',
        tempTooHigh: '⚠️ 1,220°C超過！ガス吸収・酸化が進行中',
        tempTooLow: '⚠️ 1,100°C未満！流動性が低下し充填不良の恐れ',
        complete: '注湯完了！X線内部検査を実行中...',
      },
      inspection: {
        title: 'CAC406 バルブ鋳物 X線内部品質検査レポート',
        scoreLabel: '品質スコア',
        passBadge: '合格 (PASS)',
        failBadge: '不合格 — 欠陥検出 (NG)',
        defectsTitle: '検出された鋳造欠陥',
        noDefects: '素晴らしい！内部に気泡やスラグ噛み込みのない健全な鋳物です（耐圧検査合格レベル）',
        retryBtn: 'もう一度練習する',
        autoDemoBtn: '▶ 正しい注湯のお手本を見る (Auto-Demo)',
        stopDemoBtn: 'お手本を停止',
        demoRunning: '正しい注湯手順を自動で実演中...',
        goToQuizBtn: '確認テストへ進む →',
        defectNames: {
          dross: 'ノロ噛み / 酸化物巻込 (Dross Inclusion)',
          gas: 'ガス欠陥 / ブローホール (Gas Porosity)',
          coldShut: '湯境 / 湯回り不良 (Cold Shut / Misrun)',
          erosion: '砂噛み / 鋳型崩壊 (Sand Erosion)',
          overflow: '湯溢れ (Spillage / Overflow)',
        },
        defectDetails: {
          dross: '除滓不足、または高い位置からの注湯による乱流で酸化物が混入しました。',
          gas: '取鍋の予熱不足、1,220°C超の過熱、または湯口切れによる空気巻込が原因です。',
          coldShut: '1,100°C未満の低温注湯、または注湯の途中停止により溶湯が途中で凝固しました。',
          erosion: '注湯速度が過大で、砂型壁面が溶湯流に削られました。',
          overflow: '取鍋を傾けすぎて湯口から溶湯が溢れ、安全上の危険が生じました。',
        },
      },
    },
    quiz: {
      headerTitle: '理解度確認テスト：CAC406 注湯作業',
      headerDesc: '全6問のテストで作業基準の理解度を確認しましょう',
      questionOf: '第',
      nextBtn: '次の問題 →',
      finishBtn: '結果を見る',
      retryBtn: 'テストをやり直す',
      scoreTitle: 'テスト結果',
      passMsg: '合格です！CAC406注湯作業の基準を正しく理解しています。',
      failMsg: '不合格です（合格基準: 5/6以上）。解説動画とシミュレーションで再確認しましょう。',
      correctLabel: '正解！',
      wrongLabel: '不正解',
      questions: [
        {
          id: 'q1',
          question: '砂型鋳造における CAC406（BC6）の適正な注湯温度範囲はどれですか？',
          options: [
            '950 ～ 1,020 °C',
            '1,120 ～ 1,200 °C',
            '1,280 ～ 1,350 °C',
            '溶けていれば温度は問わない',
          ],
          correctIndex: 1,
          explanation: 'CAC406の標準注湯温度は1,120～1,200 °Cです。これによりガス吸収を抑えつつ十分な湯回り性を確保できます。',
        },
        {
          id: 'q2',
          question: '受湯前に取鍋を十分に予熱・乾燥させる主な理由は何ですか？',
          options: [
            '取鍋の見た目を良くするため',
            '水分を除去し、水蒸気爆発やガス欠陥（ブローホール）を防ぐため',
            '取鍋を軽くするため',
            '溶湯を早く冷やすため',
          ],
          correctIndex: 1,
          explanation: '1,100°C以上の溶湯に水分が触れると急激な水蒸気発生による飛散や鋳物内部のガス欠陥を引き起こします。',
        },
        {
          id: 'q3',
          question: '注湯温度が 1,220 °C を超える高温で注湯した場合、最も起こりやすい不良は？',
          options: [
            '取鍋内で溶湯が固まる',
            '亜鉛の揮発・酸化・ガス吸収が増え、耐圧漏れの原因となるガス欠陥が多発する',
            '砂型がガラス化する',
            '特に問題は起きない',
          ],
          correctIndex: 1,
          explanation: '過熱状態では溶湯のガス吸収量が増え、凝固時にブローホールとなってバルブのリーク不良につながります。',
        },
        {
          id: 'q4',
          question: '注湯時の取鍋の口元と湯口（注湯盆）の高さ関係として正しいものは？',
          options: [
            '約50cm上から勢いよく落とす',
            '可能な限り湯口に近づけて低く保つ',
            '注ぎながら上下に大きく動かす',
            '高さは品質に影響しない',
          ],
          correctIndex: 1,
          explanation: '口元を低く保つことで落下エネルギーを抑え、空気の巻き込みや酸化皮膜の生成を防ぎます。',
        },
        {
          id: 'q5',
          question: '注湯中に湯口（注湯盆）を溶湯で満たし続ける理由は何ですか？',
          options: [
            '渦流による空気やスラグの吸い込みを防ぐため',
            '注湯速度を遅くするため',
            '溶湯を節約するため',
            '砂型を早く乾燥させるため',
          ],
          correctIndex: 0,
          explanation: '湯口が空になると空気や表面に浮いたスラグが湯道へ引き込まれ、内部欠陥の原因になります。',
        },
        {
          id: 'q6',
          question: '「湯境（コールドシャット） / 湯回り不良」の主な原因はどれですか？',
          options: [
            '除滓を丁寧に行いすぎた',
            '取鍋の予熱時間が長すぎた',
            '注湯温度が低すぎる（1,100°C未満）、または注湯を途中で中断した',
            '口元を湯口に近づけすぎた',
          ],
          correctIndex: 2,
          explanation: '低温や注湯の中断により流動性が失われると、溶湯同士が融合する前に凝固して湯境となります。',
        },
      ],
    },
  },
};
