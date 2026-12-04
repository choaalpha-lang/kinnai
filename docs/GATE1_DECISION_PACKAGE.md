# KinNai — Gate 1 Decision Package (Product Specification Approval)

วันที่: 2026-11-11 · จัดทำโดย: Claude Code (Discover + Specify) · ผู้อนุมัติ: Founder
ขอบเขตงานที่ทำ: เอกสารและต้นแบบ HTML เท่านั้น ไม่มีการติดตั้ง dependency, สร้าง app code, เชื่อม credential, สร้าง Linear issue หรือ deploy

## 0d. Update: ติดตั้งลงมือถือ (D-024)

- Founder สั่งให้ทำ KinNai เป็นเว็บที่ติดตั้งลงมือถือได้ ต้นแบบถูกทำเป็น PWA แล้ว (manifest, service worker, ไอคอนชั่วคราว, การ์ดติดตั้ง, โหมดเต็มจอ) · เพิ่ม PWA-001, HOST-001, ความเสี่ยง R-015, คำถาม Q-020
- ทดสอบใน Chromium ผ่าน แต่ **ยังไม่ได้ทดสอบบนมือถือจริงและ HTTPS จริง** และ **ยังไม่มีที่โฮสต์** ผู้ใช้จึงยังติดตั้งไม่ได้จนกว่าจะโฮสต์ (ดู `prototype/DEPLOY.md`)

## 0c. Update รอบทบทวนหลัง strategy (Founder ตัดสิน Q-015, A-007 ถึง A-012, ชุดสี)

- **D-023:** เมื่อเสมอ เตือนผู้จัด และถ้าไม่เลือกใน 5 นาทีกลุ่มปิดโดยไม่มีผลและเริ่มโหวตใหม่ได้ · เงื่อนไข **C-6 ปิดแล้ว**
- A-007 ถึง A-012 ยืนยันแล้ว
- **D-019 แก้ไข:** ใช้ชุดสีเดิมของแอป ไม่ใช้ชุดสีของ strategy · โลโก้ยังไม่ตัดสิน (Q-019)
- Places provider (Q-001) รอ API key จาก Founder ก่อนทดสอบข้อมูลจริง
- ต้นแบบ HTML ปรับตาม D-016 ถึง D-023 แล้ว (Kampai เป็นแท็บแรก มุมมองผู้ร่วมกลุ่มไม่ต้อง login ขอ login หลังตัดสินใจ ตัวอย่างการคำนวณ K)
- เงื่อนไขที่เหลือ: C-1 (Places provider), C-3 (สร้าง `main`, Linear), C-4 (พื้นที่เปิดตัว, Supabase region)

## 0b. Update 2026-11-26 (ปรับตาม 10X Strategy v1.0)

- Founder ยอมรับข้อเสนอทั้งหมดใน `STRATEGY_ALIGNMENT.md` บันทึกเป็น D-016 ถึง D-022 ตัวเลขและข้อความใน §1–§3 ด้านล่างเป็นฉบับ 2026-11-11 อ่านร่วมกับ §0a–0b
- **ขอบเขต MVP1 เปลี่ยน:** Kampai บนเว็บเป็นงานแรก (D-016) ผู้ร่วมกลุ่มไม่ต้อง login (D-017 แทนที่ D-011) ถอดระบบรายได้ Plus, Kampai Premium, referral (D-018) ใช้ชุดแบรนด์ใหม่ (D-019) ใช้ gate 90 วันเป็นเกณฑ์หลัก (D-020) เป้า 10X เป็นเป้าทิศทาง (D-021) เริ่มทดสอบจาก 2–3 เครือข่ายที่ไม่ทับซ้อน (D-022)
- **Requirement ใหม่:** GRP-002 ถึง 005, ANL-002, INT-001, BRAND-001, WPL-001 · AUTH-001 และ SOLO-001/003 ปรับ · Backlog เป็น 25 รายการ
- **Finding ใหม่:** F-07 (วัด K จากกลุ่มคนรู้จักไม่น่าเชื่อถือ), F-08 (เป้าการเงินไม่ใช่เงื่อนไขที่ MVP พิสูจน์ได้), F-09 (PDPA กับ intent data และการนับผู้ใช้ไม่ซ้ำ) ดู `STRATEGY_ALIGNMENT.md` §8 ความเสี่ยงใหม่ R-011 ถึง R-014 · F-05 และ F-06 ถูกแทนที่โดย D-016 และ D-017
- **ข้อเสนอ: CONDITIONAL GO (ปรับขอบเขต)** เงื่อนไขที่เหลือ: C-1 (Places provider), C-3 (สร้าง `main`, Linear), C-4 (พื้นที่เปิดตัว, region) · เงื่อนไขใหม่ **C-6:** ตัดสิน Q-015 (กติกาเมื่อเสมอแล้วผู้จัดหาย) ก่อน Gate 2 · ต้องขยาย SPIKE-002 ตาม Q-018
- ต้นแบบ HTML ยังเป็นฉบับเดิม ยังไม่แสดงโฟลว์ผู้ร่วมกลุ่มที่ไม่ต้อง login และชุดสีใหม่

## 0a. Update 2026-11-24 (MVP1 เป็น web app)

- D-013: MVP1 ส่งมอบเป็น web app แบบ mobile-first เพื่อทดสอบกับผู้ใช้จริง ไม่มีแอปบน App Store / Google Play จนกว่าจะมีผลทดสอบ
- Stack เปลี่ยนจาก Expo + React Native เป็น Next.js + TypeScript บน Vercel ส่วน Supabase, PostHog, Sentry คงเดิม
- ความเสี่ยง R-006 และข้อกำหนด App Store ใน F-06 ยังไม่เกิด แต่ผลของ login gate ต่อ TTY และ drop-off (R-007) ยังอยู่
- ความเสี่ยงใหม่: R-008 (OAuth ใน in-app browser ของ LINE) และ R-010 (consent ของ analytics บนเว็บ)
- ค่าใช้จ่าย: Google Play (USD 25) เลื่อนออกไป Apple Developer (USD 99 ต่อปี) ยังต้องใช้ถ้าคง Sign in with Apple (Q-010) Hosting UNKNOWN (Q-011)
- งานใหม่: UXR-001 แผนทดสอบกับผู้ใช้จริง · เงื่อนไขใหม่ C-5 (ตัดสิน Q-010) **ปิดแล้ว:** คง Apple และ Google (D-014) และแจกแบบ referral กลุ่มคนรู้จัก (D-015) งานที่ตามมา: ตอบ Q-013 และทดสอบ login ใน in-app browser ก่อนแจกคนแรก

## 0. Update 2026-11-11 (หลังรอบทบทวนกับ Founder)

- A-001 ถึง A-005 ยืนยันแล้ว เงื่อนไข C-2 ปิด
- A-006 ถูกยกเลิก: Founder เลือกบังคับ login ด้วย Apple และ Google ตอนกดยืนยันร้านครั้งแรก (D-011 แบบ ค2 แก้จาก ค1 ในวันเดียวกัน) และให้เชื่อมบัญชีได้ (D-012) เพิ่ม requirement AUTH-001 และ finding F-06
- Backlog เป็น 16 รายการ
- ข้อเสนอยังเป็น CONDITIONAL GO เงื่อนไขที่เหลือ: C-1, C-3, C-4

## 1. Executive Summary

- **ข้อเสนอ: CONDITIONAL GO** สู่ Gate 2 (Architecture & Plan) โดยมีเงื่อนไข 4 ข้อใน §6
- Spec ของ MVP1 พร้อม: 6 requirement ตาม blueprint + 5 requirement สนับสนุน มี AC แบบ Given/When/Then, edge case, analytics และ test ครบ
- Founder ตัดสินแล้ว 5 เรื่อง (D-001 ถึง D-005) และต้นแบบปรับตามแล้ว
- ยังเปิดอยู่ 1 เรื่องที่กระทบ scope และต้นทุนโดยตรง: **Places provider (Q-001)** ซึ่งกำหนดว่าตัวกรองงบทำได้จริงแค่ไหน
- เป้า TTY ≤ 30 วินาทียังเป็นสมมติฐาน ต้นแบบพิสูจน์ได้แค่ว่า flow ใช้งานได้ ไม่ได้พิสูจน์ตัวเลข

## 2. สิ่งที่ตรวจพบใน Discover

| รายการ | ผล | หลักฐาน |
|---|---|---|
| Repository | ว่างเปล่าก่อนงานนี้ ไม่มี default branch | `git ls-remote` พบเฉพาะ `ccr-4db9404f-j4j6ny` |
| Linear tools | ไม่มีใน session นี้ | จึงจัดทำ `LINEAR_BACKLOG.md` และ `LINEAR_IMPORT.csv` ไม่มีการสร้างหรืออ้าง Linear ID |
| App code | ไม่มี | มีเฉพาะ `prototype/` (HTML เดี่ยว) |
| ราคา/โควตา Places provider | UNKNOWN | ยังไม่ได้ตรวจกับเอกสารของผู้ให้บริการ (SPIKE-001) |
| ความเห็นทางกฎหมาย PDPA | UNKNOWN | ยังไม่มีการทบทวนโดยผู้เชี่ยวชาญ (SPIKE-002) |

## 3. พร้อมแล้ว

| เอกสาร | เนื้อหา |
|---|---|
| `PRODUCT_VISION.md`, `BMC.md`, `PRODUCT_ROADMAP.md` | สรุปจาก blueprint V1.2 แยกสิ่งที่ยืนยันแล้วกับสมมติฐาน |
| `PRD.md` | ขอบเขต, flow, ตรรกะแนะนำ, สถาปัตยกรรมระดับสูง, PDPA |
| `REQUIREMENTS.md` | AC รายข้อ, NFR, Definition of Done |
| `DESIGN_SPEC.md` | Tokens, หน้าจอ, สถานะ, accessibility |
| `ANALYTICS_PLAN.md` | Event schema, สูตร KPI, guardrails |
| `LINEAR_WORKFLOW.md`, `LINEAR_BACKLOG.md`, `LINEAR_IMPORT.csv` | โครงสร้างและ backlog 15 รายการพร้อม import |
| `DECISION_LOG.md` | 10 decisions, 6 assumptions, 6 hypotheses, 8 open questions, 5 risks |
| `prototype/` | ต้นแบบคลิกได้ ปรับตาม D-001 ถึง D-004 |

## 4. Independent challenge (5C)

### F-01 — ตัวกรองงบอาจทำไม่ได้ตามที่ออกแบบ (สูง)

- **Condition:** SOLO-001 ให้เลือกงบเป็นช่วงบาทต่อคน และ SOLO-002 แสดง "ประมาณ ฿X ต่อคน" ต้นแบบทำได้เพราะใช้ราคาสมมติ
- **Criteria:** Blueprint กำหนด "relevant shortlist" และ value proposition "คำนึงถึงงบ"; D-002 กำหนดงบเป็นเพดาน
- **Cause:** ยังไม่ได้เลือก provider (Q-001) ผู้ให้บริการ Places ทั่วไปมักให้ระดับราคาแบบหยาบ ไม่ใช่ราคาต่อหัวเป็นบาท ความครอบคลุมของข้อมูลนี้สำหรับร้านข้างทางในกรุงเทพฯ: UNKNOWN
- **Effect:** ร้านเกินงบหลุดเข้ามา หรือร้านราคาถูกที่ไม่มีข้อมูลถูกตัดออก กระทบ H-004 และความเชื่อมั่นตั้งแต่ครั้งแรกที่ใช้
- **Recommendation:** ทำ SPIKE-001 ก่อน Gate 2: ดึงข้อมูลจริง 3 ย่านเปิดตัว วัดสัดส่วนร้านที่มีข้อมูลราคา แล้วเลือกระหว่าง (ก) map ระดับราคาเป็นช่วงบาท (ข) ลดตัวกรองเป็น 3 ระดับ ถูก/กลาง/แพง (ค) เก็บราคาเองในย่านนำร่อง

### F-02 — นิยาม TTY ตาม D-001 ไม่ตรงกับคำสัญญาที่ผู้ใช้รับรู้ (กลาง)

- **Condition:** TTY เริ่มนับหลังกำหนด criteria เสร็จ เวลาที่ใช้เลือกงบ แนว ระยะ ไม่ถูกนับ
- **Criteria:** คำสัญญาใน blueprint คือ "Solo: ตัดสินใจภายใน 30 วินาที"; blueprint เตือนเรื่อง KPI ที่ "ดูดีเกินจริง"
- **Cause:** นิยามเลือกวัดคุณภาพของการแนะนำ ไม่ใช่ทั้งประสบการณ์
- **Effect:** รายงานว่าเข้าเป้าได้ทั้งที่ผู้ใช้ใช้เวลารวมเกิน 30 วินาที การออกแบบอาจย้ายความซับซ้อนไปไว้หน้าแรกโดย KPI ไม่สะท้อน
- **Recommendation:** คง D-001 เป็น KPI หลัก และเก็บ `time_to_criteria` กับ end-to-end time เป็น guardrail (A-002) รายงานสามตัวคู่กัน ขอ Founder ยืนยัน A-001 และ A-002

### F-03 — เงื่อนไข license ของ provider กำหนดต้นทุนต่อการตัดสินใจ (สูง)

- **Condition:** ยังไม่มีการเลือก provider และไม่มีตัวเลขต้นทุนต่อคำขอ
- **Criteria:** Blueprint: "select provider after pricing, coverage and licensing evaluation", guardrail "API cost per successful decision", งบ MVP THB 45,000 (D-009)
- **Cause:** Q-001 ยังไม่ถูกตัดสินในรอบนี้
- **Effect:** ถ้า license ห้าม cache ผลค้นหา ทุกครั้งที่กด "ขอชุดใหม่" คือค่าใช้จ่ายใหม่ ต้นทุนโตตามการใช้งานโดยตรง และ H-006 พิสูจน์ไม่ได้
- **Recommendation:** SPIKE-001 เปรียบเทียบอย่างน้อย 3 ทางเลือกด้วยเกณฑ์ใน §5 และออกแบบ PLAT-003 ให้เปลี่ยน provider ได้ พร้อม daily cap และ kill switch ตั้งแต่วันแรก

### F-04 — ภาระ data controller ตกที่ Founder คนเดียว (กลาง)

- **Condition:** แอปประมวลผลตำแหน่งและพฤติกรรมการกิน ส่งข้อมูลไปผู้ให้บริการต่างประเทศอย่างน้อย 4 ราย
- **Criteria:** PDPA พ.ศ. 2562 ม.19, 23, 28–29, 33, 37 (รวมการแจ้งเหตุละเมิดภายใน 72 ชั่วโมง); D-005
- **Cause:** One-person company ไม่มีฝ่ายกฎหมายหรือ DPO
- **Effect:** ความเสี่ยงด้านกฎหมายและการถูกปฏิเสธจาก App Store / Google Play หาก privacy disclosure ไม่ครบ
- **Recommendation:** ลดข้อมูลตั้งแต่ออกแบบ (anonymous auth, ไม่เก็บพิกัดดิบ, ไม่มี free-text) ทำ SPIKE-002 ให้ผู้เชี่ยวชาญทบทวน notice, ฐานทางกฎหมาย, retention (Q-002), ผู้เยาว์ (Q-003) และการโอนข้ามประเทศ (Q-004) ก่อน Gate 4

### F-05 — ความซับซ้อนก่อนเวลา (ต่ำ) [ถูกแทนที่โดย D-016: Kampai ใช้งานจริงใน MVP1]

- **Condition:** Blueprint ให้มี Kampai prototype ใน MVP1 และ roadmap มี 5 ระยะ
- **Criteria:** หลักการ stage gate ของ blueprint
- **Cause:** แรงดึงให้ port Kampai เข้าแอปจริง
- **Effect:** เวลา Founder ถูกแบ่งจากการพิสูจน์ Solo
- **Recommendation:** ถือว่า GRP-001 เสร็จแล้วด้วย HTML prototype ไม่ port เข้าแอปใน MVP1 (Q-008)

### F-06 — Login gate ก่อนการยืนยันร้านครั้งแรก (กลาง) [ถูกแทนที่โดย D-017: ขอ login หลังตัดสินใจและผู้ร่วมกลุ่มไม่ต้อง login]

- **Condition:** D-011 (ค2) ให้ดูผลแนะนำได้โดยไม่มีบัญชี แต่ต้อง login ก่อนยืนยันร้านครั้งแรก ขั้นตอน login จึงอยู่ในช่วงที่ TTY จับเวลา
- **Criteria:** App Store Review Guideline 5.1.1(v): แอปไม่ควรบังคับ login ถ้าฟังก์ชันหลักไม่จำเป็นต้องใช้บัญชี; blueprint: "few taps"; PDPA ม.22
- **Cause:** Founder ต้องการให้ทุกการตัดสินใจผูกกับบัญชีตั้งแต่ MVP1
- **Effect:** (1) TTY ของการตัดสินใจครั้งแรกยาวขึ้น อาจเกิน 30 วินาที (2) ผู้ที่เลิกที่หน้า login ถูกนับเป็น abandonment ขนาด UNKNOWN (3) ความเสี่ยง App Review ลดลงจาก ค1 แต่ผลจริงยัง UNKNOWN (4) เก็บ identifier เพิ่ม
- **Recommendation:** ออกแบบ login ให้จบใน 2 แตะ (AUTH-001), ขอ scope ต่ำสุด, ยืนยันร้านที่ค้างไว้ให้อัตโนมัติหลัง login, รายงาน TTY แยกตาม `included_auth`, วัด `auth_completion_rate` และ first-decision conversion ตั้งแต่ beta วันแรก และเตรียมเหตุผลต่อ App Review ว่าบัญชีใช้บันทึกการตัดสินใจและ sync ความชอบ

## 5. หลักฐานที่ต้องมีก่อน Gate 2

**SPIKE-001 Places provider** เกณฑ์เปรียบเทียบ: (1) ความครอบคลุมร้านในย่านเปิดตัว รวมร้านข้างทาง (2) มีข้อมูลราคา เวลาเปิด ประเภทอาหารหรือไม่ (3) เงื่อนไขการ cache และการแสดงผล/attribution (4) ราคาต่อคำขอและ free tier (5) อนุญาตให้ใช้คู่กับแผนที่ของผู้ให้บริการอื่นหรือไม่
ทางเลือกที่ควรประเมิน: Google Places API, Foursquare Places, HERE, OpenStreetMap (ODbL) และข้อมูลร้านอาหารในไทยที่เปิด API (ถ้ามี) ตัวเลขราคาและเงื่อนไขปัจจุบันของทุกราย: UNKNOWN ต้องอ่านจากเอกสารทางการ ณ วันประเมิน

**ประมาณการงบ** โครงรายการ (ตัวเลขต้องยืนยันจากหน้าราคาปัจจุบัน): Apple Developer Program, Google Play Console, Supabase, Expo EAS, PostHog, Sentry, Places API, โดเมน, ค่าทบทวนกฎหมาย เทียบกับเพดาน THB 45,000

## 6. เงื่อนไขของ CONDITIONAL GO

| # | เงื่อนไข | เจ้าของ | ปิดเมื่อ |
|---|---|---|---|
| C-1 | ตัดสิน Q-001 ด้วยผล SPIKE-001 และเลือกแนวทางตัวกรองงบ (F-01) | Founder | ก่อนอนุมัติ Gate 2 |
| C-2 | ~~ยืนยันหรือแก้ A-001 ถึง A-006~~ | Founder | **ปิดแล้ว 2026-11-11** |
| C-3 | สร้าง default branch และเชื่อม Linear (หรือยืนยันใช้ CSV) | Founder | ก่อนเริ่ม Build |
| C-4 | กำหนดพื้นที่เปิดตัว (Q-005) และ Supabase region (Q-004) | Founder | ก่อนอนุมัติ Gate 2 |

## 7. ทางเลือกของ Founder

| ทางเลือก | ความหมาย |
|---|---|
| **GO** | ยอมรับ spec ตามที่เป็น และรับความเสี่ยง F-01, F-03 ไปแก้ใน Gate 2 |
| **CONDITIONAL GO** (เสนอ) | อนุมัติ spec และให้ทำ SPIKE-001, SPIKE-002 กับแผนสถาปัตยกรรมของ Gate 2 โดยยังไม่เขียน app code |
| **REVISE** | แก้ scope ก่อน เช่น ลดตัวกรองงบ หรือเปลี่ยนนิยาม KPI |
| **STOP** | หยุดโครงการ |

## 8. Next Steps

1. Founder เลือก GO / CONDITIONAL GO / REVISE / STOP และตอบ C-2 (A-001 ถึง A-006)
2. เมื่ออนุมัติ: Claude Code ทำ SPIKE-001 (เปรียบเทียบ provider จากเอกสารทางการ) และร่าง privacy notice สำหรับ SPIKE-002
3. Founder สร้าง `main` ใน repo และเชื่อม Linear หรือ import `LINEAR_IMPORT.csv`
4. จัดทำ Gate 2 package: schema, dependency, ประมาณการต้นทุน, test plan

**หยุดที่ Gate 1 รอการอนุมัติจาก Founder**
