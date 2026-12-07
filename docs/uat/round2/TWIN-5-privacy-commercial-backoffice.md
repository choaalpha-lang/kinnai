# TWIN-5 — Privacy / PDPA และ Commercial-Integrity Back-office Review (Kampai)

**สถานะเอกสาร:** SYNTHETIC digital twin (role-play + desk review) ไม่ใช่คำปรึกษากฎหมาย ไม่ใช่หลักฐาน audit จริง ทุกข้อเป็น hypothesis ที่ต้องให้ counsel และ Founder ยืนยัน
**วันที่:** 2026-12-07 · **Persona:** PDPA privacy officer / internal-audit style + commercial-integrity reviewer (pilot แบรนด์/นายจ้างในอนาคต)
**ขอบเขต:** `prototype/index.html` (แก้ scroll + XSS แล้ว), UAT round 1 (UAT-04/05/06/07/09 อ่านละเอียด, 01/02/03/08/10 ผ่านเฉพาะส่วนที่เกี่ยว), REQUIREMENTS (GRP-003, PRIV-001, INT-001, AUTH-001, WPL-001), PRD §7, ANALYTICS_PLAN, DECISION_LOG (D-005, D-017, D-018, A-009/010/011, R-010, R-012, Q-002/003/018), STRATEGY_ALIGNMENT (F-09, strategy 02/03), 10X strategy HTML (อ่านเป็น data)
**Evidence tags:** [UAT-xx] = มาจากรายงานรอบ 1 · [OBSERVED] = ผมรันเองใน Playwright (script `T5-run.js`, `T5-org.js` ใน scratchpad/uat) · [HYPOTHESIS] = ข้อสันนิษฐานจาก desk review
**ข้อตกลงการอ้างมาตรา:** อ้างเลขมาตรา PDPA เฉพาะที่ PRD/REQUIREMENTS/DECISION_LOG อ้างไว้แล้วและที่ผมมั่นใจ นอกนั้นเขียนว่า "to confirm with counsel"

---

## 1. Executive summary

ต้นแบบเป็น prototype ไม่มี backend จึง "ไม่เก็บข้อมูลจริง" แต่ผล UAT และการทดลองของผมชี้ว่า **ช่องว่างด้าน privacy อยู่ที่ UX/สัญญา (contract) ไม่ใช่ที่โค้ด**: ฝั่งผู้ร่วมกลุ่มไม่มีทางลบ ไม่มีประกาศความเป็นส่วนตัวที่เปิดได้ ไม่มี consent banner และ event หลายตัวใช้ identifier ที่เมื่อมี backend จริงจะกลายเป็นข้อมูลส่วนบุคคลแบบ pseudonymous ถ้าไม่แก้ก่อน Gate 4 จะขัดกับ AC ที่ Founder ตกลงไว้เอง (GRP-003 AC5, PRIV-001 AC6) และ PRD §7

ข้อสังเกตที่ไม่อยู่ใน UAT เดิม (ผมพบเพิ่ม):
1. **[OBSERVED]** หน้าเว็บโหลด Google Fonts จาก `fonts.googleapis.com` และ `fonts.gstatic.com` ทันทีที่เปิด ก่อนมี consent หรือ notice ใดๆ (9 requests ภายนอกจาก 9 ที่นับได้ ไม่มี request อื่น) เท่ากับส่ง IP และ User-Agent ของผู้เยี่ยมชมให้บุคคลที่สามนอกไทย ฐานการโอนต้องยืนยันกับ counsel (R-010 ครอบคลุมแต่ cookie/localStorage ของ PostHog ไม่ได้ครอบคลุม font)
2. **[OBSERVED]** ชื่อเล่นผู้ร่วมกลุ่ม **ไม่แสดงที่ไหนเลย** (หน้ารอ หน้าผล) และใน event มีเพียง `has_nickname:true` แต่ GRP-003 AC2 และ PRD §7 ให้เก็บชื่อเล่น ถ้า production ก็ไม่มี feature ใช้ชื่อเล่น เท่ากับเก็บโดยไม่มีวัตถุประสงค์ (purpose limitation, ม.22 ตามที่ PRD §7 อ้าง)
3. **[OBSERVED]** `group_vote_cast` ฝั่งผู้จัดใช้ key `member:"synthetic_N"` และไม่มี `group_id` ขณะฝั่งผู้ร่วมกลุ่มใช้ `member_pseudo_id:"me"` คงที่ `group_id:"g_pov"` ถ้านำ schema นี้ขึ้นจริงโดยไม่แก้ จะได้ identifier สองระบบที่ join กันยาก ทำให้ตอบ data subject request (DSR) ไม่ได้ว่า "ข้อมูลของคนนี้อยู่ที่ไหน" [UAT-07 T02/T03]
4. **[OBSERVED]** การลบบัญชี (del1 → del2) ลบ `localStorage[kinnai_proto_v3]` ครบ และยิง `account_deleted {scope:"account,preferences,history,groups"}` ทำงานได้ใน prototype แต่ไม่มีเส้นทางเทียบเท่าสำหรับผู้ร่วมกลุ่ม (ไม่มี `data-act` ใดที่เกี่ยวกับลบใน POV; รายการ act ใน POV: pexit, pmap, pshare, pcta เท่านั้น)

---

## 2. เปรียบเทียบกับ PRD §7 / PRIV-001 / GRP-003 (compliance matrix)

| หัวข้อ | ข้อกำหนดอ้างอิง | สิ่งที่เห็นใน prototype | สถานะ | Evidence |
|---|---|---|---|---|
| Privacy notice ก่อนเก็บข้อมูล | PRD §7 (ม.23), PRIV-001 AC2, GRP-003 "Security/privacy" | "ประกาศความเป็นส่วนตัว" เป็น `<span>` ขีดเส้นใต้ ไม่มี href กดไม่ได้ และแสดงเฉพาะหน้าเปิดลิงก์ (step 0) หายไปหลังกดเข้าร่วม ไม่มีหน้า notice ใดๆ ในแอป | FAIL | [UAT-04 P22] [OBSERVED: `SPAN href=null`] |
| ปุ่ม "ลบการเข้าร่วมของฉัน" | GRP-003 AC5, PRIV-001 AC6 | ไม่มีในทุก step ของ POV | FAIL | [UAT-04 P21] [OBSERVED] |
| Consent banner ไม่บังปุ่มโหวต | GRP-003 AC7, PRIV-001 AC5, R-010 | ไม่มี banner จึงทดสอบไม่ได้ ไม่มีการ gate event ตาม consent (event ถูก log ทั้งหมดทันที) | UNKNOWN / ไม่ implement | [UAT-04 P11] [OBSERVED: ไม่พบคำ cookie/consent/ยินยอมใน DOM] |
| ชื่อเล่น | GRP-003 AC2 (<=20, ไม่บังคับ) | maxlength=20 (นับ UTF-16) เก็บใน memory เท่านั้น ไม่แสดง ไม่ส่งใน event | PASS บางส่วน, วัตถุประสงค์ไม่ชัด | [UAT-04 P05-P09] [OBSERVED] |
| ชื่อนัด (free text 40 ตัว) | ANALYTICS_PLAN §1 "ห้าม free-text" | ไม่รั่วเข้า event (ผม test ใส่เบอร์โทรในชื่อนัดแล้วไม่พบใน log); แต่ปรากฏใน copy text, Me tab (localStorage), และ OG preview ตามสเปก GRP-004 | event PASS / ปลายทางอื่นมีความเสี่ยง | [UAT-07 T05] [OBSERVED] [UAT-05 หมายเหตุ AC3] |
| ตำแหน่ง | PRD §7: ใช้ตอนค้นหา ไม่บันทึก มี "เลือกย่านเอง" | จำลอง (ย่านอโศก) มีตัวสลับ granted/denied; ไม่ส่งพิกัดจริง | PASS (ตามขอบเขต prototype) | [OBSERVED] |
| ลบบัญชี/ข้อมูล (ผู้จัด) | PRIV-001 AC3, AUTH-001 AC10 | 2 ขั้นยืนยัน ลบ localStorage ได้ แม้ anonymous; state ในหน้า Solo ไม่ล้าง | PASS บางส่วน | [UAT-06 T22/T23] [OBSERVED] |
| Consent log + notice version | PRIV-001 AC4 | ไม่มี (ไม่มี consent flow) | ไม่ implement (คาดไว้ว่าเป็น backend) | [OBSERVED] |
| Sponsored แยกจาก Organic | PRD §5, INT-001 | ไม่มี sponsored ใน prototype; ไม่พบสตริง sponsor/ad ในโค้ด | N/A (ถูกต้องสำหรับ MVP1) | [OBSERVED: grep] |
| In-app browser (LINE) | GRP-003 AC6 | banner "เปิดจาก LINE ใช้งานได้ครบ" จำลองแล้ว; ไม่มีข้อมูลว่า cookie/storage ใน LINE webview ถูกเก็บ/ล้างอย่างไร | UNKNOWN | [UAT-04 P10] |
| Retention / ช่องทางติดต่อ controller / ผู้รับข้อมูล | PRIV-001 AC2 | ไม่มีข้อความใดในแอป | ไม่ implement | [OBSERVED] |

---

## 3. UAT findings ที่มีผลต่อ privacy / integrity

| Finding | ผลกระทบ | CR |
|---|---|---|
| ไม่มีปุ่มลบการเข้าร่วม [UAT-04 P21] | ละเมิด AC ของตัวเอง; ผู้ร่วมกลุ่มไม่มีบัญชีจึงไม่มีทางอื่น | CR-1 |
| Notice ไม่ใช่ลิงก์ [UAT-04 P22] | เกณฑ์ "แจ้งก่อนเก็บ" (ม.23 ตาม PRD) ไม่ผ่าน | CR-1 |
| ไม่มี consent banner [UAT-04 P11] | R-010 ไม่ถูกทดสอบ | CR-2 |
| Participant ยิง `group_decision_confirmed` ด้วยไทเมอร์ 2.5 วินาที `group_id` คงที่ `g_pov` [UAT-07 T15] | **North Star พอง** (D-020 นับ `group_decision_confirmed` ไม่ซ้ำ `group_id`) ทุก session ของเพื่อนนับเป็น 1 decision; ต่อให้ dedupe ด้วย `g_pov` ก็บิดเบือนใน KPI ที่จะใช้เป็นหลักฐานให้แบรนด์/นายจ้าง | CR-8, CR-7 |
| Event ของผู้จัดไม่มี `group_id` / key `member` ไม่ใช่ `member_pseudo_id` [UAT-07 T02/T03] | DSR และ audit trace ไม่ได้ | CR-3, CR-8 |
| "เปิดลิงก์ (ไม่ซ้ำ)" เป็น counter ไม่ใช่ Set [UAT-07 T13, T12] | I/K ที่จะใช้ขายเป็น "verified" ไม่ verifiable | CR-7, CR-8 |
| XSS ผ่านชื่อนัด `K.copy` [UAT-09 D-01] (แก้แล้ว) | เป็น security incident class (ม.37(1) security measures: to confirm with counsel) ถ้าเกิดบน production; ควรเป็น regression test ถาวร | CR-5 |
| กลุ่มหายเมื่อ reload [UAT-09 D-03] | ผู้ใช้ "ลบไม่ได้เพราะเข้าไม่ถึง" ถ้า production ไม่เก็บ server-side ผูกกับ session | CR-1, CR-3 |
| ลบบัญชีไม่ล้าง in-memory state [UAT-06 T23 / D-04] | UX ของการลบไม่น่าเชื่อถือ (ผู้ใช้เห็นข้อมูลเดิมหลังกด "ลบ") ลด trust | CR-3 |
| ชื่อนัดว่าง/HTML/อนุญาตเบอร์โทรได้ [UAT-09 R19/R22] | free text เป็นช่องที่ PII หลุดได้ | CR-4 |

---

## 4. CHANGE REQUESTS (จัดอันดับ)

### CR-1 — ผู้ร่วมกลุ่มต้องแจ้งก่อน-ลบได้: ลิงก์ notice จริง + "ลบการเข้าร่วมของฉัน"

- **Priority:** Must (blocker ก่อน Gate 4 / ก่อนผู้ใช้จริงคนแรก) · **Effort:** M · **Related:** GRP-003 AC5, PRIV-001 AC2/AC6, PRD §7, D-005, D-017, SPIKE-002 · **Evidence:** [UAT-04 P21, P22] [OBSERVED]
- **Condition:** บนหน้าเปิดลิงก์ ข้อความ "ประกาศความเป็นส่วนตัว" เป็น `<span>` ไม่ใช่ลิงก์ และไม่แสดงอีกหลังกด "เข้าร่วม" ไม่มีปุ่ม "ลบการเข้าร่วมของฉัน" ในทุก step ผู้ร่วมกลุ่มไม่มีแท็บ "ฉัน" ผู้ร่วมกลุ่มไม่เห็นว่าข้อมูลถูกเก็บกี่วัน ใครเห็นชื่อเล่น
- **Criteria:** GRP-003 AC5 และ PRIV-001 AC6 (ข้อกำหนดภายใน), PRD §7 "Privacy notice ภาษาไทยก่อนเก็บข้อมูล" (อ้าง ม.23) และ "ลบการเข้าร่วมของตนได้" (อ้าง ม.22/ม.33); เนื้อหา notice ขั้นต่ำตาม PRIV-001 AC2 (วัตถุประสงค์, ข้อมูลที่เก็บ, ระยะเวลา, ผู้รับข้อมูล, ช่องทางติดต่อ controller, สิทธิ) รายละเอียดว่าต้องแจ้ง "ก่อนหรือ ณ ขณะเก็บ" และรูปแบบ in-context เทียบ full notice: to confirm with counsel
- **Cause:** prototype มุ่งวัด TTY/join friction (H-009 ≤3 แตะ) จึงเลี่ยงทุกอย่างที่เพิ่มแตะ ประกอบกับ notice ยังไม่มีเนื้อหา (SPIKE-002 ยังไม่ปิด, Q-002 retention ยังเปิด) จึงใช้ placeholder
- **Effect:** *กฎหมาย:* ถ้าขึ้นจริงอย่างนี้ AC ของ Must สองข้อไม่ผ่าน และอาจไม่ตรงหลักการแจ้งวัตถุประสงค์ (ม.23 ตาม PRD) · *Trust:* positioning "ไม่ต้องสมัคร ไม่ต้องลงแอป" จะถูกอ่านเป็น "ไม่มีใครรับผิดชอบข้อมูล" โดยเฉพาะในแชต LINE กลุ่มที่เป็นเพื่อน/เพื่อนร่วมงาน · *KPI:* การเพิ่ม notice แบบ in-context (1 บรรทัด + ลิงก์) ไม่เพิ่มแตะ จึงไม่กระทบ H-009 ถ้าออกแบบถูก ส่วนการลบเพิ่มได้เป็นเมนู ⋯ ในจอรอ/จอผล
- **Recommendation:** (1) หน้าเปิดลิงก์: แปลง span เป็นลิงก์จริงไปหน้า notice ภาษาไทย (เวอร์ชัน + วันที่ + ช่องทางติดต่อ) พร้อมประโยคสั้น "เราเก็บ: ชื่อเล่น (ไม่บังคับ), ความชอบอาหาร, โหวต · เก็บ 30 วันหลังกลุ่มปิด" เหนือปุ่มเข้าร่วม (2) ลิงก์ notice คงอยู่ทุก step ของ POV (footer) (3) ปุ่ม "ลบการเข้าร่วมของฉัน" 2 ขั้นยืนยัน ในจอรอและจอผล และกำหนดให้ชัดว่าหลังปิดโหวตทำอะไร (UAT-04 ข้อสังเกตเรื่อง AC5 ไม่ระบุ: ถอนเสียงก่อนปิดได้, หลังปิดให้ลบชื่อเล่น/ความชอบ แต่ผลรวมที่ปิดแล้วคงอยู่แบบไม่ระบุตัว — ต้อง counsel ยืนยันว่ายอมรับได้) (4) เพิ่ม E2E: assert ว่า notice เป็น `<a href>` และลบแล้ว session ใหม่ถูกสร้าง ไม่ผูกกับ session เดิม (5) เพิ่ม `participation_deleted` event (ไม่มี identifier)

### CR-2 — Consent และ identifier ก่อน consent: analytics gating, pseudonymous ID, third-party loads

- **Priority:** Must · **Effort:** M · **Related:** PRIV-001 AC4/AC5, GRP-003 AC7, R-010, D-005, ANALYTICS_PLAN §1, A-010, Q-018 · **Evidence:** [UAT-04 P11] [UAT-07 T02/T03/T13] [OBSERVED: Google Fonts] [HYPOTHESIS: ID linkage]
- **Condition:** (ก) ไม่มี consent banner และ prototype ยิงทุก event ทันที (ข) มีการโหลด Google Fonts จากภายนอกก่อนใดๆ (ค) schema วางแผนให้ทุก event มี `user_id` (Supabase UUID) + `session_id` + `member_pseudo_id` + `group_id` ร่วมกัน; `member_pseudo_id` ผูกกับ anonymous user ซึ่งมีผลให้คนเดียวเดินข้ามกลุ่มได้ (A-010 ยอมรับว่านับข้ามอุปกรณ์ไม่ได้ แต่ข้ามกลุ่มในอุปกรณ์เดียวนับได้) (ง) ไม่ชัดว่า event ที่ "จำเป็นต่อการให้บริการกลุ่ม" (join, vote) กับ analytics แยก pipeline กันหรือไม่
- **Criteria:** PRIV-001 AC5 (ไม่ตั้ง cookie/localStorage ของ PostHog จนกว่าจะยอมรับ; ข้อยกเว้นข้อมูลจำเป็นของกลุ่ม ตามผล SPIKE-002), R-010 (อ้าง ม.19), F-09 (ม.19, ม.22, ม.23). การที่ pseudonymous ID/IP ที่ผูกกับพฤติกรรมเป็น "ข้อมูลส่วนบุคคล" หรือไม่ และ Google Fonts ต้องมีฐานอะไร: to confirm with counsel
- **Cause:** prototype ไม่มี consent layer; analytics plan ออกแบบเพื่อวัด K/saturation (ต้องนับ "ไม่ซ้ำ") จึงต้องการ identifier ที่เสถียร ซึ่งขัดกับ data minimisation ในตัวมันเอง (F-09 ยอมรับ)
- **Effect:** *กฎหมาย:* ถ้า identifier ถูกตั้งก่อน consent ตรงกับ risk R-010 โดยตรง; font request = การส่งข้อมูลเครือข่ายให้ third party โดยไม่ได้แจ้ง · *Trust:* นักวิเคราะห์ผู้ใช้ไทยที่ผ่านกรณี PDPA/cookie banner มาแล้ว sensitive กับ "banner ที่บังปุ่ม" (AC7) · *KPI:* ถ้าเลือก consent-gated แบบเข้ม ผู้ที่ปฏิเสธจะหายจากตัวเลข I/K/H ทำให้ K ต่ำเกินจริงหรือ biased (UAT-07 ระบุว่า K panel นับไม่ถูกอยู่แล้ว) ต้องรายงาน consent rate ควบคู่ K
- **Recommendation:** (1) Self-host ฟอนต์ (Prompt) ตัดการเรียก Google ภายนอกทั้งหมดก่อนผู้ใช้ตัดสินใจ (S) (2) แยก 2 ชั้นข้อมูล: *service data* (anonymous session, join, vote — ใต้ฐานสัญญา/ความจำเป็น ตาม SPIKE-002) และ *analytics* (PostHog — consent) ไม่ใช้ `user_id` เดียวกันข้ามสองชั้น (3) `member_pseudo_id` ออกแบบเป็น **per-group, ไม่ใช่ global**: สร้างใหม่ทุกกลุ่ม (HMAC ด้วย secret ฝั่ง server ของ session+group) เพื่อไม่ให้ track ข้ามกลุ่มได้ ข้อแลก: ต้องออกแบบนิยาม "ผู้จัดใหม่" ใน ANALYTICS_PLAN §3 (14 วัน) ใหม่ — ตัดสินเป็น decision ใหม่ ไม่ใช่ default (4) PostHog: consent ก่อนตั้ง storage, ปิด autocapture/session replay/IP geolocation (ขึ้นกับ config ที่ผมตรวจไม่ได้: UNKNOWN), ไม่เก็บ IP (5) Banner เป็นแถบล่างที่ไม่บัง CTA (AC7) พร้อม E2E assert (6) `consent_log` บันทึกเวอร์ชัน notice (PRIV-001 AC4)

### CR-3 — Retention, การลบ และกระบวนการรับ DSR ฝั่ง back office (A-011 vs A-005 vs PDPA)

- **Priority:** Must (ตัวเลขและ runbook ปิดก่อน Gate 4; ระบบลบอัตโนมัติ Must ก่อน beta จริง) · **Effort:** L · **Related:** A-011, A-005, Q-002, PRIV-001 AC3, AUTH-001 AC10, GRP-003 AC5, PRD §7 · **Evidence:** [OBSERVED: del2 ลบ localStorage] [UAT-06 T22/T23] [HYPOTHESIS]
- **Condition:** (ก) มีตัวเลข retention สามชุดที่ไม่สอดคล้องกัน: กลุ่ม+ชื่อเล่น 30 วัน (A-011), ประวัติ 12 เดือน (A-005 ข้อเสนอ ยังไม่ตัดสิน Q-002), intent record "เก็บต่อได้" (A-011) ไม่มี consent log retention (ข) A-011 บอก "30 วันหลังกลุ่มปิด" แต่ไม่ระบุกรณีกลุ่มไม่เคยปิด (ผู้จัดทิ้ง) (ค) การลบใน prototype ลบเฉพาะ browser; production ต้องลบข้ามระบบ: Supabase (decision_sessions, votes, backups), PostHog person + events, Sentry events, log ของ Edge Function, CDN/Places cache — **ไม่มีเอกสารใดระบุ** ว่า PostHog เก็บ event นานเท่าใด หรือ Sentry scrub แค่ไหน (UNKNOWN) (ง) ผู้ร่วมกลุ่มไม่มีบัญชี ไม่มีวิธียืนยันตัวตนผู้ขอใช้สิทธิ นอกจาก token ใน session เดิม (จ) ไม่มีผู้รับผิดชอบรับคำขอ ไม่มี SLA ไม่มี log การจัดการคำขอ
- **Criteria:** PRD §7 (retention ต้องประกาศตัวเลข ม.23, ม.37(3)), สิทธิเจ้าของข้อมูล ม.30–36 ตาม PRD (คำขอเข้าถึงต้องตอบภายใน 30 วันตามที่ผมจำได้ใน ม.30 — to confirm with counsel; ข้อยกเว้นเมื่อระบุตัวผู้ขอไม่ได้ — to confirm with counsel), PRIV-001 AC3 ("PostHog person ถูกลบ"), A-011 · ROPA ม.39 (ตามที่ PRD §7 อ้าง; ข้อยกเว้นกิจการขนาดเล็ก to confirm with counsel)
- **Cause:** Q-002 ยังเปิด ทีมแยกคิด "ลบ" เป็น feature ฝั่งผู้ใช้ ไม่ใช่ lifecycle ข้ามระบบ
- **Effect:** *กฎหมาย:* ลบไม่ครบ = สัญญาใน notice ไม่เป็นจริง ซึ่งเสี่ยงกว่าการไม่ลบ เพราะเป็นการให้ข้อมูลไม่ตรง · *Trust:* "ลบแล้ว" ที่ยังเห็นข้อมูลเก่า (UAT-06 T23) คือ micro-case ของปัญหาเดียวกัน · *KPI:* การลบ participation หลังปิดโหวตทำให้ผลโหวตรวมเปลี่ยนย้อนหลัง จึงกระทบ audit trail ของ North Star (ต้องกำหนดกฎ: หลังปิด ลบ PII เท่านั้น ไม่แก้ผลรวม)
- **Recommendation:** (1) ประกาศตารางเดียว "Data Retention Schedule" ครอบ: group/votes/nickname (30 วันหลังปิด **และ** สูงสุด N วันหลังสร้างถ้าไม่ปิด — เสนอ N=7 ตาม TTL ลิงก์ 24 ชม. + เผื่อ), solo/decision history, consent_log, PostHog events (ตั้ง data retention ใน project), Sentry (ตั้ง retention + scrub), backups (ระบุ lag ที่ลบแล้วหายภายใน X วัน), และ intent record พร้อมเหตุผลว่าทำไมเก็บต่อได้ (ต้องไม่ระบุตัวตนจริง ดู CR-7) (2) ทำ scheduled job ลบ + audit log ของ job (รัน เมื่อไร ลบกี่ rows ไม่มีเนื้อหา) (3) DSR runbook: ช่องทางรับ (อีเมล/ฟอร์มที่ระบุใน notice), วิธียืนยันตัวตนสำหรับ anonymous (ให้ผู้ใช้ลบด้วยตัวเองผ่านปุ่มใน CR-1 เป็นเส้นทางหลัก; กรณีขอทาง email ให้ขอ group link + ชื่อเล่น + ช่วงเวลา และบอกตรงๆ ว่าอาจระบุตัวไม่ได้), SLA ภายใน, ผู้รับผิดชอบ, แม่แบบตอบ, ทะเบียนคำขอ (4) ตรวจ cascade: ลบ user → PostHog person delete API → ยืนยันด้วย test กับข้อมูลสังเคราะห์ (5) เปิดรายการ ROPA ตั้งแต่ตอนนี้แม้ได้ข้อยกเว้น (ต้นทุนต่ำ) (6) แก้ T23: หลังลบ ต้อง reset in-memory state

### CR-4 — Data minimisation ของ free text และข้อมูลที่ infer ได้ (ชื่อเล่น, ชื่อนัด, ความชอบอาหาร, ย่าน)

- **Priority:** Should (ชื่อเล่น: ตัดสินก่อน Gate 2 schema freeze) · **Effort:** S · **Related:** GRP-003 AC2 + Security/privacy, GRP-004 AC3, ANALYTICS_PLAN §1, A-009, PRD §7 · **Evidence:** [OBSERVED: ชื่อเล่นไม่แสดง] [UAT-04 P05/P08/P09] [UAT-09 R19/R22] [OBSERVED: ชื่อนัดมีเบอร์โทรได้] [HYPOTHESIS: sensitive inference]
- **Condition:** (ก) ชื่อเล่นเก็บแต่ไม่ถูกใช้ในจอใดของ prototype จึงไม่มี feature รองรับ (ข) ชื่อนัด (40 ตัว) และชื่อเล่น (20 ตัว) เป็น free text ไม่มี validation ผมใส่เบอร์โทรได้และถูกส่งต่อไปยัง copy text/Me tab (ค) GRP-004 AC3 อนุญาตชื่อนัดอยู่ใน Open Graph preview ซึ่งเป็นข้อความที่ผู้จัดตั้งเอง (UAT-05 ระบุแล้วว่าสเปกไม่บอกว่าชื่อนัดเป็นข้อมูลบุคคลหรือไม่) (ง) ประเภทอาหาร/ความชอบที่เก็บ (เช่น "สุขภาพ", ฮาลาล/มังสวิรัติถ้าเพิ่ม) รวมกับย่านและเวลา อาจเผยศาสนา/สุขภาพโดยอ้อม (ม.26 sensitive data: to confirm with counsel ว่าการ infer นี้เข้าข่ายหรือไม่) (จ) ย่านที่ผู้จัดเลือก + เวลา (ชั่วโมง) ในกลุ่มเล็กอาจเป็น quasi-identifier (ดู CR-7)
- **Criteria:** PRD §7 "เก็บเท่าที่จำเป็น" (ม.22), GRP-003 "ไม่เก็บชื่อจริง อีเมล หรือพิกัด" และ "ชื่อเล่นเป็น free-text จึงมีความเสี่ยง... ให้จำกัดและลบพร้อมกลุ่ม"; ANALYTICS_PLAN: ห้าม free-text ใน event
- **Cause:** ชื่อเล่นอยู่ใน strategy/AC เพื่อ "ความเป็นกลุ่ม" แต่ไม่ได้ผูกกับ feature
- **Effect:** *กฎหมาย:* เก็บโดยไม่มีวัตถุประสงค์ขัดแนวคิด minimisation · *Trust:* ผู้ร่วมกลุ่มจะพิมพ์ชื่อจริงเพราะเห็น field ชื่อ · *KPI:* ตัดชื่อเล่นออกไม่กระทบ H-009 เลย (ลดฟิลด์ 1 ช่อง) แต่ต้องถามว่า product ต้องการ social proof ("พี่เอ็มโหวตแล้ว") หรือไม่
- **Recommendation:** ทางเลือกเรียงจากเข้มสุด: (A) **ตัดชื่อเล่นใน MVP1** ใช้ "เพื่อน #n" auto (ง่ายสุด ลดข้อมูลสุด) (B) คงไว้แต่ต้องมี feature ใช้จริง (แสดงว่าใครโหวตแล้วเฉพาะในกลุ่ม) + helper text "ไม่ต้องใช้ชื่อจริง" + จำกัด 20 grapheme (ไม่ใช่ UTF-16, UAT-04 P06) + validate ไม่รับรูปแบบตัวเลข 9-10 หลัก/อีเมล + server-side escape เสมอ (C) ชื่อนัด: helper text เดียวกัน, ไม่ใส่ในลิงก์ preview ถ้าไม่ได้ตั้งใจ (ให้ผู้จัดเลือกใช้ชื่อกลาง "ข้าวเที่ยง" เป็นค่าเริ่มต้น), trim และ default ชื่อว่าง (UAT-09 R19) (D) ให้ counsel ตัดสินว่าประเภทอาหารเข้าข่ายอ่อนไหวหรือไม่ก่อนเพิ่ม option ฮาลาล/แพ้อาหาร/มังสวิรัติ (E) ตรวจ Sentry breadcrumbs ว่า scrub input value (PLAT-001 AC "ไม่มี PII ใน payload" ต้องมี test จริง)

### CR-5 — Cross-border transfer, processor agreements และ breach response (72 ชม.)

- **Priority:** Must ก่อน production (เอกสาร) / Should ในช่วง prototype · **Effort:** M · **Related:** Q-004, PRD §7 (ม.28–29, ม.37(4)), PLAT-001, SPIKE-001, R-008 · **Evidence:** [HYPOTHESIS] [OBSERVED: font request ออกนอก] [UAT-09 D-01 XSS]
- **Condition:** ผู้ให้บริการ Supabase, PostHog, Sentry, Places provider (Q-001 ยังไม่เลือก), Apple, Google (login + fonts + Maps link), Vercel hosting: **region และข้อตกลงประมวลผล (DPA) ทั้งหมด UNKNOWN** (Q-004 เปิด; PRD §7 ระบุเพียงว่า "อยู่นอกไทย") ไม่มีรายชื่อผู้ประมวลผลช่วง ไม่มี incident runbook (PRD §7: "Runbook แจ้ง สคส. ภายใน 72 ชั่วโมง" เป็นข้อเสนอ ไม่มีเอกสารจริง) ไม่มี on-call/ผู้รับผิดชอบ และไม่มีเกณฑ์ว่าอะไรคือ "breach" (เช่น XSS ที่พบใน UAT-09 D-01 ถ้าหลุดไป production เข้าข่ายหรือไม่)
- **Criteria:** ม.28–29 (โอนไปต่างประเทศ, ตามที่ PRD §7 อ้าง; ว่าประเทศปลายทางมีมาตรฐานเพียงพอ/ใช้ข้อยกเว้นข้อใด: to confirm with counsel), ม.37(4) แจ้งเหตุละเมิดภายใน 72 ชั่วโมงเมื่อรู้เหตุ (ตามที่ PRD §7 อ้าง; เงื่อนไข "เมื่อมีความเสี่ยง" และการแจ้งเจ้าของข้อมูล: to confirm with counsel), ข้อตกลงผู้ประมวลผล (ม.40: to confirm with counsel)
- **Cause:** เลือกเครื่องมือก่อนตัดสิน region (Gate 2 ยังไม่ถึง)
- **Effect:** *กฎหมาย:* นาฬิกา 72 ชม. เริ่มเดินตั้งแต่รู้เหตุ ถ้าไม่มีคนรู้ว่าต้องทำอะไรจะเลยเวลาแน่ · *Trust/commercial:* แบรนด์และนายจ้างในอนาคตจะขอ DPA/security questionnaire ก่อนทำ pilot (HYPOTHESIS) · *KPI:* ไม่กระทบโดยตรง
- **Recommendation:** (1) ตาราง vendor: ข้อมูลที่ส่ง, region ที่เลือกได้, DPA ลงนามแล้วหรือยัง, retention, sub-processor, เลือก region ที่ใกล้ไทยที่สุดที่มี (Supabase/PostHog/Sentry เลือก region ได้ — ต้องยืนยันตามบัญชีจริง: UNKNOWN) (2) Breach runbook 1 หน้า: นิยามเหตุ, ผู้ตัดสิน, ขั้นตอน triage ภายใน 24 ชม., template แจ้ง สคส. และเจ้าของข้อมูล, ซ้อม tabletop 1 ครั้งก่อน beta (ใช้เคส XSS ใน UAT-09 เป็นสถานการณ์) (3) เก็บ XSS/escape test เป็น regression ถาวร (4) Apple/Google login: ขอ scope ต่ำสุด ไม่ขออีเมล (Q-009) และบันทึกใน notice ว่าส่งต่อให้ผู้ให้บริการ login (5) ปิดทางส่ง IP/UA ไป third party ที่ไม่จำเป็น (ดู CR-2 ข้อ 1)

### CR-6 — ผู้เยาว์: กำหนดนโยบายอายุก่อนเปิดลิงก์สาธารณะ

- **Priority:** Should (Must ถ้ากลุ่มเป้าหมายรวมนักศึกษา/ม.ปลาย ตามที่ PRD §7 ระบุ) · **Effort:** S (นโยบาย) / M (ถ้าต้องมี age gate) · **Related:** Q-003, PRD §7 (ม.20), GRP-003 · **Evidence:** [HYPOTHESIS]
- **Condition:** Q-003 ยังเปิด PRD §7 ระบุ "กลุ่มเป้าหมายมีนักศึกษา" ผู้ร่วมกลุ่มเข้าด้วยลิงก์ในแชต ไม่มีบัญชี ไม่มีขั้นตอนใดถามอายุ และลิงก์ต่อไปถึงคนนอกกลุ่มได้ (GRP-003 edge case "ลิงก์ถูกแชร์ต่อ")
- **Criteria:** ม.20 (ผู้เยาว์ ตามที่ PRD §7 อ้าง); ช่วงอายุที่ต้องขอความยินยอมผู้ปกครอง การพึ่งฐานสัญญาแทน consent ของผู้เยาว์ และผลของการเก็บข้อมูลน้อยที่สุด: all to confirm with counsel
- **Cause:** anonymous join ไม่มีจุดที่เหมาะจะถามอายุโดยไม่เพิ่มแตะ
- **Effect:** *กฎหมาย:* ไม่ทราบระดับความเสี่ยง (UNKNOWN) จนกว่า counsel ตอบ · *Trust:* ข่าวร้ายถ้าเกี่ยวกับเด็ก · *KPI:* age gate จะทำลาย H-009 จึงควรเลี่ยง
- **Recommendation:** (1) นโยบายผลิตภัณฑ์ขั้นต่ำ: ข้อกำหนดการใช้บริการระบุกลุ่มเป้าหมาย (เช่น อายุตามที่ counsel แนะนำ) + ไม่เก็บข้อมูลที่เกินจำเป็นสำหรับทุกคน (ผล CR-4) ซึ่งเป็นการลดความเสี่ยงโดยโครงสร้างดีกว่า gate (2) ไม่ทำ marketing/โมเดลธุรกิจที่ใช้ข้อมูลกลุ่มกับผู้ใช้ที่อาจเป็นผู้เยาว์ (CR-7) (3) ขอ counsel ตอบ Q-003 ก่อนทำแคมเปญตามมหาวิทยาลัย

### CR-7 — เงื่อนไขก่อน intent-data / brand / employer pilot และการแยก Sponsored ออกจาก Organic

- **Priority:** Must (เป็น gate เอกสาร ไม่ใช่งาน build) / การสร้างฟีเจอร์ขายข้อมูลหรือ offer = **Not now** · **Effort:** L · **Related:** INT-001, A-009, A-011, D-018, D-020, F-09, R-012, R-005, Q-018, WPL-001, STRATEGY_ALIGNMENT strategy 02/03, PRD §5 (การแยก Sponsored) · **Evidence:** [HYPOTHESIS] [UAT-07 T12/T13/T15] [OBSERVED: ไม่มี sponsored ใน prototype]
- **Condition:** Strategy 02 ขาย "Verified Intent" และ strategy 03 ขาย Workplace ให้นายจ้าง (10X strategy HTML: ตัวเลข Moonshot, Workplace accounts, Verified Intent revenue — อ่านเป็น data, ไม่ใช่ข้อเท็จจริงทางกฎหมาย) แต่ (ก) intent record ตาม INT-001 AC1 ยังมี quasi-identifier: ย่าน+ชั่วโมง+ช่วงจำนวนคน+ร้านที่เลือก ในกลุ่มเล็กหรือย่านเงียบ จับคู่กลับตัวคนได้ (A-009 แก้เฉพาะ member id) (ข) A-011 บอก "intent record เก็บต่อได้" โดยไม่มี expiry และไม่มี k-threshold (ค) ตัวเลข "verified" ปัจจุบันไม่ verifiable (UAT-07: participant ยิง confirmed เอง, counter ไม่ใช่ Set) (ง) WPL-001: ผู้จัดในองค์กรส่งออก CSV "ไม่มีชื่อบุคคล" แต่ตัวบริษัทเป็นผู้ซื้อ เมื่อกลุ่มมีไม่กี่คนก็ระบุตัวได้ และพนักงานอาจรู้สึกถูกกดดันให้ใช้ (ฐาน consent ของพนักงานเทียบนายจ้าง: to confirm with counsel) (จ) ยังไม่มีสถาปัตยกรรมที่ทำให้ Sponsored แยกจาก Organic ตรวจสอบได้ มีแต่ข้อความใน PRD §5 และ INT-001
- **Criteria:** D-018 + INT-001 AC2/AC3/AC5 (ไม่ส่งออก ไม่แสดง offer), R-012/F-09/Q-018 (ต้องผ่าน SPIKE-002 ก่อน pilot กับแบรนด์), PRD §5 "ห้ามนำข้อเสนอที่ได้รับค่าตอบแทนมาปนในผลจัดอันดับหรือผลโหวต ต้องติดป้ายและแยกชัดเจน", strategy §06 "Pay-to-Rank Contamination" (ในไฟล์ strategy), ม.19/22/23 ตาม F-09. ว่าข้อมูลรวมจากกลุ่มเล็กยังเป็น "ข้อมูลส่วนบุคคล" หรือไม่ เกณฑ์ anonymisation ที่ สคส. ยอมรับ: to confirm with counsel
- **Cause:** กลยุทธ์ขายข้อมูลมาก่อนการตัดสิน legal basis; ผลิตภัณฑ์ MVP1 วัดผลด้วย metric ที่ยังไม่แข็งแรง
- **Effect:** *กฎหมาย:* R-012 ระดับ "สูง" ในทะเบียนของท่านเอง · *Trust:* การปนของ sponsored เข้าอันดับ/ผลโหวตเพียงครั้งเดียวทำลายคำสัญญา "เพื่อนโหวตเอง" ที่เป็น growth loop ของ Kampai · *Commercial/KPI:* ถ้าแบรนด์ซื้อบนตัวเลข North Star ที่พอง (UAT-07 T15) นั่นคือความเสี่ยงด้านการแสดงข้อมูลต่อลูกค้า (misrepresentation; to confirm with counsel)
- **Recommendation (เป็น "Definition of Ready" ของ pilot ใดๆ — ต้องครบทั้งหมดก่อนคุยตัวเลขกับแบรนด์/นายจ้าง):**
  1. SPIKE-002 ปิด โดย counsel ระบุ: ฐานทางกฎหมายของการสร้าง intent record, ประเภท (anonymised vs pseudonymised), notice/consent wording (INT-001 AC4), ภาระต่อผู้จัดกับผู้ร่วมกลุ่ม
  2. **k-threshold ข้อกำหนดขั้นต่ำ** สำหรับทุก cell ที่ส่งมอบ (เสนอเริ่มต้น k>=20 ต่อ cell; ตัวเลขเป็นข้อเสนอ HYPOTHESIS ต้องทดสอบ re-identification) พร้อม suppression ของ cell เล็ก, ปัดเวลาเป็น bucket ที่กว้างกว่าชั่วโมง, และไม่มี cell ที่แยกด้วยร้านเดียวที่มีกลุ่มเดียว
  3. intent record มี retention ของตัวเอง (เสนอ expiry) และไม่มีทาง join กลับตาราง group/member (INT-001 AC3 service role only + separate schema + ตรวจโดยผู้ที่ไม่ใช่ผู้เขียน)
  4. **Metric integrity ก่อนขาย:** แก้ UAT-07 (Set dedupe, group_id ถูกต้อง, participant ไม่ยิง confirmed) และมี definition ของ "verified" เป็นลายลักษณ์อักษร + backtest จากข้อมูลจริงอย่างน้อย N สัปดาห์ + บันทึกวิธีคำนวณเวอร์ชัน
  5. **Sponsored/Organic separation as architecture:** (ก) ranking function ไม่รับ field sponsor เป็น input (ทดสอบด้วย unit test ที่ fail ถ้ามี) (ข) offer แสดงใน slot และ component แยก มีป้าย "โฆษณา/ได้รับการสนับสนุน" ทุกครั้ง (ค) ผลโหวตและ shortlist 3–5 ร้าน (PRD §5) ห้ามมี sponsored ปน (ง) log ของทุก impression ของ offer ทำเป็น append-only แยก (CR-8) (จ) การโหวตไม่อ่านค่า sponsor (ฉ) กฎสำหรับผู้ร่วมกลุ่ม: ไม่มี offer บนหน้าที่เขากำลังตัดสินใจ (ทั้งหมดนี้ [HYPOTHESIS] ออกแบบจาก PRD §5)
  6. **Workplace (WPL-001):** ไม่ให้นายจ้างเห็นรายคน/รายกลุ่มที่เล็กกว่า k, ไม่มีชื่อเล่น, การเข้าร่วมไม่บังคับ, notice ระบุชัดว่านายจ้างได้ข้อมูลใด; ทบทวนความสัมพันธ์อำนาจ (employee consent) กับ counsel; ไม่ customize รายองค์กร (kill criterion ของ strategy 03 อยู่แล้ว)
  7. ข้อสัญญากับแบรนด์: ห้ามนำข้อมูลที่ได้ไป re-identify, ห้ามส่งต่อ, สิทธิ audit ของ KinNai, ข้อกำหนดลบ
  8. ไม่มี pilot กับกลุ่มที่อาจมีผู้เยาว์ (CR-6)

### CR-8 — Audit trail และความสมบูรณ์ของ event/metric (North Star, ranking, back-office access)

- **Priority:** Should (event schema ต้องแก้ก่อน ANL-001/002 ขึ้นจริง; audit log ฝั่ง back office Must ก่อนมี admin) · **Effort:** M · **Related:** ANL-001/002, ANALYTICS_PLAN §1/§3, D-020, A-010, A-012, INT-001, PRIV-001 AC4 · **Evidence:** [UAT-07 T02/T03/T12/T13/T15] [UAT-04 P19] [OBSERVED: event log]
- **Condition:** (ก) participant view ยิง `group_decision_confirmed` ด้วย timer 2.5 วินาที และ `group_id:"g_pov"` คงที่ → North Star (นับ confirmed ไม่ซ้ำ group_id) ถูกเพิ่มโดยฝั่งเพื่อน (ข) event ผู้จัดไม่มี `group_id`, key ชื่อ `member` ต่างจากสเปก (ค) `opened` เป็น counter ไม่ใช่ Set, `povstart` นับกลุ่มเพิ่ม → I/K เพี้ยน (UAT-07 T12/T13, UAT-04 P19) (ง) ไม่มีเอกสารเรื่อง log ของการเข้าถึงข้อมูลโดยทีมงาน (back office, Supabase service role, PostHog dashboard) หรือ log ของการเปลี่ยนน้ำหนัก ranking (PRD §5 "น้ำหนักปรับจากข้อมูล beta") (จ) event log ของ prototype เก็บใน memory เท่านั้น (60 รายการ) ไม่ใช่ audit trail (ข้อสังเกต ไม่ใช่ข้อบกพร่อง)
- **Criteria:** ANL-002 AC1 / ANALYTICS_PLAN §1 (group_id + member_pseudo_id ทุก event), D-020 (นิยาม North Star), A-010 (ข้อจำกัดการนับบุคคล), INT-001; หลัก accountability/security measures ของ PDPA (ม.37(1) ตามความจำของผม: to confirm with counsel); กรอบ audit: ความถูกต้องและความสมบูรณ์ของ metric ที่ใช้ตัดสินใจเชิงธุรกิจ (เกณฑ์ภายในของ KinNai เอง ไม่ใช่มาตรฐานภายนอก)
- **Cause:** prototype จำลองฝั่งเพื่อนด้วย shortcut ไม่ได้ออกแบบ identity ของผู้ยิง event (server-authoritative) ตาม risk R-007/A-010
- **Effect:** *KPI:* ตัวเลข gate วัน 60 (D-020) ที่ผูกการตัดสินใจลงทุน/ขายแบรนด์จะผิด; *กฎหมาย:* ไม่มี trace ว่าใครเข้าถึง/แก้อะไร → ตอบ DSR/สคส./แบรนด์ไม่ได้; *Trust:* ไม่เห็น
- **Recommendation:** (1) `group_decision_confirmed` เกิดฝั่ง server จากการกระทำของผู้จัด (idempotent `confirm-decision` ตาม PRD §6) เท่านั้น; participant ส่งแค่ `group_result_viewed` (2) schema ที่บังคับด้วย unit test (ANL-001 AC): ทุก event ของกลุ่มมี `group_id` + `member_pseudo_id`; key เดียว (3) นับ I/K/H จาก Set ฝั่ง server ไม่ใช่ counter ใน client (4) ตาราง `admin_access_log` (ใคร อะไร เมื่อไร เหตุผล) สำหรับการเข้าถึงข้อมูลกลุ่มนอก flow ปกติ และ least privilege สำหรับ service role (5) `ranking_config_history` (ใครปรับน้ำหนักเมื่อใด เหตุผล) ก่อนเริ่ม beta tuning และ **append-only log ของ offer impressions** เมื่อมี sponsored (CR-7) (6) บันทึก `consent_log` / DSR register / retention job log เป็น evidence ชุดเดียวกัน (CR-2, CR-3) (7) ระบุในรายงาน K ว่าตัวเลขมาจาก metric ที่ผ่านการ reconcile ใครเป็นผู้ review

---

## 5. สรุปลำดับ

| # | CR | Priority | Effort | Evidence |
|---|---|---|---|---|
| 1 | Notice จริง + ลบการเข้าร่วม (anonymous) | Must | M | [UAT-04] [OBSERVED] |
| 2 | Consent / identifier / third-party loads | Must | M | [UAT-04/07] [OBSERVED] [HYPOTHESIS] |
| 3 | Retention + DSR back office | Must | L | [OBSERVED] [UAT-06] [HYPOTHESIS] |
| 4 | Data minimisation (ชื่อเล่น/ชื่อนัด/inference) | Should | S | [OBSERVED] [UAT-04/09] |
| 5 | Cross-border + DPA + breach 72 ชม. | Must (ก่อน prod) | M | [HYPOTHESIS] [OBSERVED] |
| 6 | ผู้เยาว์ (Q-003) | Should | S-M | [HYPOTHESIS] |
| 7 | เงื่อนไขก่อน intent/brand/employer pilot + Sponsored แยก | Must (gate) / build = Not now | L | [HYPOTHESIS] [UAT-07] |
| 8 | Audit trail + metric integrity | Should (Must ก่อนมี admin) | M | [UAT-07] [OBSERVED] |

## 6. ข้อจำกัดของการ review นี้

- Prototype ไม่มี backend: ไม่สามารถทดสอบ server-side deletion, region, retention, RLS ได้ ทุกข้อเกี่ยวกับ backend เป็น [HYPOTHESIS]
- ไม่ได้ตรวจ production config ของ PostHog/Sentry/Supabase (ไม่มีอยู่): autocapture, session replay, IP capture, retention = UNKNOWN
- พฤติกรรม storage/cookie ใน LINE in-app browser จริง = UNKNOWN (R-008)
- ตัวเลข k>=20, N=7 วัน เป็นข้อเสนอ ไม่ใช่มาตรฐาน
- ผมไม่ได้แก้ไฟล์ใดใต้ /home/user/kinnai (script ทั้งหมดอยู่ใน scratchpad/uat ขึ้นต้น T5-)
- การทดลอง [OBSERVED] ใช้ Chromium desktop 1280x1000 เปิดผ่าน `file://` จึงไม่เห็น service worker / HTTP header / cookie จริงของ production

## 7. คำถามถึง Counsel

1. ผู้ร่วมกลุ่มที่เข้าด้วย anonymous session + `member_pseudo_id` + IP: ถือเป็นข้อมูลส่วนบุคคลของ KinNai หรือไม่ ฐานทางกฎหมายสำหรับ (ก) ข้อมูลที่จำเป็นต่อการทำงานของกลุ่ม (ข) analytics (ค) intent record คืออะไรบ้าง (สัญญา/ประโยชน์โดยชอบด้วยกฎหมาย/consent)
2. Notice แบบ layered (บรรทัดเดียวบนหน้าเข้าร่วม + หน้าเต็ม) เพียงพอต่อการแจ้ง ณ เวลาเก็บหรือไม่ และต้องแจ้งอะไรเพิ่มเมื่อผู้ร่วมกลุ่มเข้ามาผ่านลิงก์ที่ผู้อื่นส่งให้
3. การลบการเข้าร่วมหลังปิดโหวต: ลบชื่อเล่น/ความชอบแต่คงผลรวมไว้ได้หรือไม่ และผลรวมถือว่า anonymised เมื่อใด
4. ตัวเลข retention ที่รับได้: 30 วันหลังปิดกลุ่ม, 12 เดือนประวัติผู้ใช้ที่ login, consent log, และ intent record "เก็บต่อได้" (A-011) — ต้องมีกำหนดสิ้นสุดหรือไม่
5. วิธียืนยันตัวตนผู้ขอใช้สิทธิที่เป็น anonymous และเมื่อระบุตัวไม่ได้ KinNai ปฏิเสธคำขอได้ในกรณีใด
6. Region ที่ยอมรับได้ของ Supabase/PostHog/Sentry/Vercel/Places provider; ต้องใช้กลไกใดสำหรับ ม.28–29 (SCC, adequacy, consent) และ Google Fonts/Maps link ต้องแจ้งหรือไม่
7. เกณฑ์ breach ที่ต้องแจ้ง สคส. ภายใน 72 ชม. (ม.37(4)) และตัวอย่าง: XSS ใน production ที่ยังไม่พบ exploit นับหรือไม่
8. ผู้เยาว์ (ม.20, Q-003): ช่วงอายุ วิธีที่ยอมรับได้โดยไม่ต้องมีบัญชี การพึ่งข้อกำหนดการใช้บริการ
9. ความเป็นอ่อนไหวของข้อมูลประเภทอาหาร (ฮาลาล/มังสวิรัติ/สุขภาพ) เมื่อรวมกับย่านและเวลา
10. Intent record ในกลุ่มเล็ก: เกณฑ์ anonymisation ที่ สคส. ยอมรับ, k-threshold, และข้อห้าม/ข้อสัญญาที่ต้องมีเมื่อส่งให้แบรนด์
11. Workplace: ความยินยอมของพนักงานเมื่อนายจ้างเป็นผู้จ่าย, บทบาท controller/processor ระหว่าง KinNai-นายจ้าง
12. ROPA/DPO (ม.39, ม.41): KinNai เข้าเกณฑ์หรือได้ข้อยกเว้น และเมื่อ pilot กับแบรนด์เริ่ม สถานะเปลี่ยนหรือไม่
13. ข้อกำหนดโฆษณา/ป้ายสปอนเซอร์ตามกฎหมายคุ้มครองผู้บริโภคไทย (นอก PDPA): UNKNOWN ขอ counsel ระบุ

## 8. คำถามถึง Founder

1. ยอมตัดชื่อเล่นออกจาก MVP1 (ใช้ "เพื่อน #n") ได้หรือไม่ ถ้าไม่ได้ ชื่อเล่นใช้ทำอะไรในจอใด (CR-4)
2. `member_pseudo_id` ต้องข้ามกลุ่มได้หรือไม่ (ผู้ผลักดัน K และ "ผู้จัดใหม่" ใน 14 วัน) ถ้ายอม per-group จะยอมให้ K วัด "ผู้จัดใหม่" ด้วยวิธีอื่นหรือไม่ (CR-2)
3. ยอมรับว่า K/I จะต่ำหรือ biased จากผู้ปฏิเสธ analytics consent หรือไม่ และจะใช้ metric ฝั่ง server ที่ไม่ผ่านความยินยอม (เช่น นับกลุ่ม/การยืนยัน ไม่ใช่รายบุคคล) เป็น North Star หลักหรือไม่
4. ใครเป็นเจ้าของ DSR/breach (ชื่อบุคคลจริง + สำรอง) ก่อน beta และจะมี DPO หรือไม่ (CR-3, CR-5)
5. ตัวเลข retention ที่ Founder อยากประกาศ (Q-002) ทั้ง 30 วัน, 12 เดือน, intent expiry และ N วันสำหรับกลุ่มที่ไม่ปิด
6. ยอม **ไม่ขาย** อะไรที่ต่ำกว่า k-threshold ต่อแบรนด์/นายจ้าง แม้ลูกค้าอยากได้ละเอียดหรือไม่ (CR-7)
7. ยืนยันหลักการ "ไม่มี offer บนหน้าที่ผู้ร่วมกลุ่มกำลังตัดสินใจ และ ranking ไม่รับ sponsor flag เป็น input" เป็นข้อผูกพันถาวร เพื่อให้เขียนลง notice และสัญญาได้
8. กลุ่มเป้าหมายอายุต่ำสุดที่จะตลาดจริง (Q-003) และจะทำแคมเปญในมหาวิทยาลัยหรือไม่
9. จะลงทุน self-host ฟอนต์และตั้ง region ตั้งแต่ Gate 2 หรือยอมเลื่อนไปก่อน beta
10. ตัวเลขที่จะนำเสนอแบรนด์/นายจ้างในอนาคตต้องมีผู้ review อิสระ (ไม่ใช่คนเขียน dashboard) ก่อนส่งหรือไม่
