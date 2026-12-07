# TWIN-4: Founder-operator / Growth-Ops analyst — Back office ขั้นต่ำสำหรับ Beta ของ Kampai

**ข้อสงวน:** นี่คือ "digital twin" role-play (ไม่ใช่หลักฐานปฏิบัติการจริง) ผลทั้งหมดเป็น hypothesis ที่ต้องยืนยันกับ Founder และ beta จริง ข้อมูลในต้นแบบเป็นข้อมูลจำลอง ไม่มี backend
**ขอบเขต:** อ่านอย่างเดียว ไม่ได้แก้ไฟล์ใน /home/user/kinnai · script `T4-run.js`, `T4-run2.js` · screenshot `T4-s0/s1/s2.png` ในโฟลเดอร์ uat
**Persona:** Founder คนเดียว, web beta 2–3 เครือข่ายที่ไม่ทับซ้อน (D-022), เพดานงบ THB 45,000 (D-009), gate: K ≥ 1.2, ≥ 80% ได้ผลภายใน 5 นาที (วัน 1–30), organizer repeat ≥ 30% ใน 30 วัน (วัน 31–60) (D-020)
**Evidence tag:** [UAT-xx] = จากรายงานรอบ 1 · [OBSERVED] = ผมสังเกตเองจาก prototype/โค้ดใน session นี้ · [HYPOTHESIS] = ข้อสันนิษฐานของ role-play · UNKNOWN = ไม่มีข้อมูล

---

## 1. สรุปสำหรับผู้บริหาร (Thai)

คำถามหลัก: "ถ้าเปิด beta พรุ่งนี้ Founder คนเดียวจะอ่านผลและควบคุมความเสี่ยงได้ไหม" คำตอบของ twin: **ยังไม่ได้ ถ้าใช้ instrumentation และ console แบบที่ prototype แสดง**
เหตุผลสามข้อ
1. ตัวเลข gate (K, completion, repeat) ที่ prototype คำนวณ ไม่ตรงนิยามใน ANALYTICS_PLAN §3 ในหลายจุด และบางจุดทำให้ K **สูงเกินจริง** ได้ ([UAT-07] D-01..D-04) ถ้านำนิยามเดียวกันไปใช้กับ backend จริง จะตัดสิน gate ผิด
2. ไม่มีเครื่องมือหลังบ้านใดเลยใน spec ที่ทำให้ Founder ตอบคำถามเดียวว่า "กลุ่มรหัสนี้เกิดอะไรขึ้น" หรือ "ลบข้อมูลคนนี้" หรือ "หยุดระบบตอนค่า Places พุ่ง" (NFR-07 ระบุ runbook 1 หน้า และ NFR-06/NFR-11 ระบุ cap แต่ยังไม่มี requirement/ticket ของ admin capability ใด ๆ)
3. ความเสี่ยงต้นทุนและการปล่อยเวอร์ชันมีช่องโหว่ที่เห็นแล้วใน prototype (timer รั่วทำให้ event ซ้ำ, service worker cache หน้า 404 ทับ shell)

ข้อเสนอ: ทำ 8 CR ด้านล่าง โดยเน้น "SQL + runbook + dashboard สำเร็จรูป" แทนการสร้าง admin UI (ดูหัวข้อ "ยังไม่ควรสร้าง")

---

## 2. การทดลองใช้ prototype และ event log (อย่างน้อย 2 session)

**Session A (organizer):** kcreate → รอเพื่อนเข้า (4.5 วินาที) → kstart → kvote → kclose → kconfirm  [OBSERVED]
**Session B (context ใหม่; participant → จัดนัดของตัวเอง):** povstart → pjoin → pcui → pvote → pcta → kcreate [OBSERVED]
**ไม่มี pageerror ทั้งสอง session** [OBSERVED]

### ผลที่ถอดได้ (ตรงกับ UAT-07 และยืนยันซ้ำด้วยตนเอง)

| สิ่งที่เห็น [OBSERVED] | ผลต่อการบริหาร beta |
|---|---|
| Session A: `group_link_opened`, `group_joined`, `group_preference_set` ของเพื่อน ไม่มี `group_id`; `group_vote_cast` ของเพื่อนใช้ key `member:"synthetic_1"` ไม่ใช่ `member_pseudo_id` | คำนวณ I/A ต่อกลุ่มจาก event ไม่ได้ ถ้า backend จริงทำแบบเดียวกัน (ANL-002 AC1) |
| Session B: participant ส่ง `group_decision_confirmed {group_id:"g_pov", viewer:"participant"}` | ถ้า North Star นับ group_id ไม่ซ้ำ จะนับกลุ่มปลอม และปน completion rate |
| Session B: K panel ขึ้น `2 กลุ่ม / 6 เปิดลิงก์ / 5 เข้าร่วม / 1 ผู้จัดใหม่` ทั้งที่เป็นผู้จัดจริงแค่กลุ่มเดียว (กลุ่ม `g_pov` ของคนอื่นถูกนับเป็น "กลุ่มที่เริ่ม") | K = newOrg ÷ groups ปนกลุ่มต้นทางกับกลุ่มลูก |
| Session A: หลัง reload → K panel เป็น 0 ทั้งหมด, log เหลือ 3 รายการ; localStorage เก็บแค่ prefs/ประวัติกลุ่ม ไม่เก็บ event | log ใน prototype อยู่ในหน่วยความจำเท่านั้น (ตั้งใจเป็นเครื่องมือรีวิว) ไม่มีทางส่งออก; ไม่ใช่ข้อบกพร่องของ prototype แต่แปลว่า **ยังไม่มีหลักฐานว่า pipeline จริงจะเก็บ/อ่านได้** |
| ไม่มีปุ่ม export/copy log; log จำกัด 60 รายการ (flow เดียวมี ~45–69 รายการ) | รีวิวหลายกลุ่มไม่ได้ ([UAT-07] T26) |
| ไม่มี property `session_id`, `app_version`, `client_ts`, `is_internal` ใน event ที่แสดง | แยกข้อมูลทดสอบ/ภายในออกจาก beta ไม่ได้, ผูก bug กับ release ไม่ได้ ([UAT-07] T22 = UNKNOWN เพราะ prototype แสดงแค่ "ชุดหลัก") |
| `is_existing_kinnai_user:false` ถูก hardcode ทุก event | saturation (R-011) คำนวณไม่ได้จาก prototype |
| มี event ความล้มเหลวเดียวคือ Solo `recommendation_failed {reason}`; Kampai ไม่มี event ล้มเหลว (เช่น shortlist ค้นหาไม่สำเร็จ, join ไม่สำเร็จ, realtime หลุด) | "error rate" ของ Kampai อ่านไม่ได้ |
| ไม่มี event/property เรื่องต้นทุน (จำนวนเรียก Places ต่อกลุ่ม/ต่อวัน) | cost per group (R-014, ANALYTICS §4) อ่านไม่ได้ |
| `group_cancelled` ไม่ถูกส่งเมื่อกลุ่มถูกทิ้งผ่าน `pcta` ([UAT-07] T16); ไม่มี `group_expired`/extend ([UAT-07] T18) | กลุ่มที่ค้างหายไปจากตัวหารของ completion |

### ตารางประเมิน: "อ่านตัวเลขของ beta ได้จริงไหม"

| ตัวชี้วัด | อ่านได้จาก prototype/console? | สิ่งที่ขาด (ระดับ MVP1 ขั้นต่ำ) |
|---|---|---|
| K = I×A×H | บางส่วน — สูตรพีชคณิตถูก แต่ตัวตั้ง/ตัวหารผิด ([UAT-07] D-01–D-03) | นับจาก set ของ `member_pseudo_id`, ตัวหารเฉพาะกลุ่มที่ผู้จัดสร้าง, ตรวจ "ผู้จัดใหม่" จริงตาม §3, หน้าต่าง 14 วัน, แสดง "ยังวัด H ไม่ครบ" |
| Saturation | ไม่ได้ ([UAT-07] D-06) | `is_existing_kinnai_user` จริง + `ref_code` ต่อเครือข่าย |
| ความเชื่อมั่น (CI) / จำนวนกลุ่มที่ใช้ | ไม่ได้ | CI และ N ที่ชัดเจน; **ขนาดตัวอย่างขั้นต่ำ = UNKNOWN** (ANALYTICS §3) |
| ≥ 80% ภายใน 5 นาที | บางส่วน — `within_5min` ถูกต้องใน flow ปกติ ([UAT-07] T06,T07) แต่ participant event ปน และกลุ่มที่ถูกทิ้งไม่มีใน ตัวหาร | เติม cancelled/expired ครบ; รายงาน funnel `created → decision_start` แยก (ดู CR-07) |
| Organizer repeat 30% ใน 30 วัน | **ไม่ได้เลย** — ต้องมี identity ข้าม session/ข้ามวัน | identity ฝั่ง server, ข้อจำกัด A-010 ทุกครั้งที่รายงาน, แยก login/ไม่ login (R-007) |
| Completion / abandonment | บางส่วน | `group_cancelled/expired` ครบ |
| Cost per group | ไม่ได้ | server log จำนวนเรียก provider ต่อ `group_id` + ตัวนับรายวัน |
| Error rate | Solo เท่านั้น | Sentry + event ล้มเหลวฝั่ง Kampai + นิยาม "error rate" ตัวเดียว |

---

## 3. ทบทวน UAT ในมุม operability / measurement / abuse / cost

| ประเด็นจาก UAT | มุมมอง Founder-operator | ผลต่อ beta |
|---|---|---|
| [UAT-07] D-01 participant ส่ง `group_decision_confirmed` ด้วย `g_pov` | ปนตัวเลข North Star ถ้านำไป implement ตรง ๆ | วัด gate ผิด |
| [UAT-07] D-02/D-03 newOrg นับซ้ำ, participant นับเป็นกลุ่ม | K ที่ prototype แสดงสูงกว่านิยาม §3 ได้ (เห็นด้วยตนเอง: groups=2 จาก 1 ผู้จัด) ความเสี่ยงคือ **ตัดสิน gate ผ่านเพราะตัวเลขพอง** | ตัดสินลงทุนต่อผิด (R-011) |
| [UAT-07] T16/T18 ไม่มี cancelled/expired/extend | ตัวหาร completion เอียง | ≥ 80% อาจดูดีเกินจริง |
| [UAT-09] R16/D-03 reload แล้วกลุ่มหาย ขัด GRP-002 edge | จะเป็น **ticket support อันดับต้น ๆ** ("กลุ่มหาย ลิงก์ใช้ไม่ได้") [HYPOTHESIS] | ภาระ support + abandonment พอง |
| [UAT-09] D-07 timer รั่วหลัง kback → `group_vote_cast` ซ้ำ (10 แทน 4) | ถ้ามี logic แบบเดียวกันฝั่งจริง จะทำให้ event ซ้ำและอาจเรียก provider ซ้ำ | เสี่ยงทั้งข้อมูลและต้นทุน [HYPOTHESIS ฝั่ง backend] |
| [UAT-09] D-01 XSS ผ่านชื่อนัด (แก้แล้วใน prototype), R23 U+202E/ชื่อยาว/ชื่อว่างผ่านได้ | ชื่อนัดและชื่อเล่นเป็น free text ถึงคนอื่นเมื่อมี backend; ต้อง sanitize ฝั่ง server ไม่ใช่แค่ client | abuse/brand risk, ภาระ moderation |
| [UAT-09] R30/D-02 (แก้แล้ว) มือถือเลื่อนไม่ได้ | ยืนยันว่ารอบก่อนมีบั๊กที่ block flow หลักบนมือถือ — ต้องมี regression ก่อน release ทุกครั้ง | release safety |
| [UAT-10] PWA-D1 SW cache 404 ทับ shell | **ยังอยู่ในโค้ดปัจจุบัน** (`sw.js` บรรทัด 36–39 ไม่ตรวจ `res.ok`) [OBSERVED] | ผู้ใช้เปิดแอปออฟไลน์เจอหน้า 404; ถ้า backend จริงมี path แบบ `/k/<token>` ที่ตอบ 404/410 (หมดอายุ 24 ชม., A-008) หน้านั้นอาจถูกเก็บเป็น shell [HYPOTHESIS] |
| [UAT-10] PWA-D2/PWA-18 ไม่มีแจ้งเวอร์ชันใหม่, ลืมเปลี่ยน CACHE = ไฟล์ stale 1 โหลด, ไม่มี CI check | Founder คนเดียว ลืมได้ง่าย | ผู้ใช้ค้างโค้ดเก่า, อ่านผลผิดเวอร์ชัน |
| [UAT-10] iPhone ติดตั้ง PWA แล้ว storage แยกจาก Safari (DEPLOY.md) | identity (`member_pseudo_id`) แตกเป็นสองตัวเมื่อผู้ใช้ติดตั้งแอป → I นับเกิน, H/repeat นับขาด | ข้อจำกัด A-010 มีน้ำหนักมากกว่าที่เขียน [HYPOTHESIS] |
| [UAT-10] SOLO-D2 `decision_confirmed` ไม่มี `rerolls`/`backgrounded` | ต้นทุน: reroll แต่ละครั้งอาจเป็นคำขอ Places (SPIKE-001 §6: ตัวคูณ 3 เท่า) แต่วัดไม่ได้ | cost per decision อ่านไม่ได้ |
| Consent (R-010): PostHog ไม่เริ่มจนกว่ายอมรับ | ผู้ที่ไม่กดยอมรับ/ปิด banner หายจากข้อมูลทั้งหมด → I/A/ completion เอียง และ**เอียงไม่เท่ากันในแต่ละเครือข่าย** [HYPOTHESIS; สัดส่วน = UNKNOWN] | วัดไม่ครบ (ดู CR-01) |

---

## 4. CHANGE REQUESTS (เรียงตามลำดับความสำคัญ)

### CR-01 ตรึงนิยามและ schema ของ event ให้ตรง §3 **ก่อน** เก็บข้อมูล beta วันแรก (Measurement validity)

- **Priority:** Must · **Effort:** M · **Evidence:** [UAT-07], [OBSERVED]
- **Related:** ANL-002 (AC1, AC3, AC4, AC5), GRP-002, GRP-003, D-020, R-011, A-010, R-010, SOLO-D2 [UAT-10]
- **Condition:** Prototype ส่ง event ของเพื่อนโดยไม่มี `group_id`/ใช้ key `member` (UAT-07 T02/T03), ส่ง `group_decision_confirmed` จาก participant ด้วย `g_pov` (T15), K panel นับ participant เป็นกลุ่มและนับผู้จัดใหม่ซ้ำ (T11–T14), ไม่ส่ง `group_cancelled` เมื่อกลุ่มถูกทิ้ง (T16), ไม่มี `app_version`/`session_id`/`is_internal`/`client_ts` ให้เห็น (T22 UNKNOWN) และผมยืนยันซ้ำด้วยตนเองใน Session A/B
- **Criteria:** ANL-002 AC1 (ทุก event Kampai มี `group_id` + `member_pseudo_id`), AC4 (`is_internal` ถูกตัดออก), AC5 (unit test สูตร K); ANALYTICS §3 (นิยามผู้จัดใหม่, North Star นับ `group_id` ไม่ซ้ำ), §6 (ข้อมูลต้นแบบห้ามรวมกับ beta)
- **Cause:** prototype เป็นเครื่องมือสาธิต ตัวนับเป็น counter ในหน่วยความจำ ไม่ใช่ set; spec ไม่ระบุ event ชื่อใดสำหรับ participant ที่ดูผล, ไม่ระบุ `member_pseudo_id` ของผู้จัดใน `group_created`, ไม่ระบุวิธีรวม A/H ข้ามกลุ่ม (pooled vs เฉลี่ยต่อกลุ่ม) และไม่ระบุการนับสมาชิกที่เข้าหลังเริ่มโหวต (UAT-07 spec gaps)
- **Effect:** ต่อการรัน beta: ต้องแก้ตัวเลขด้วยมือหลังเก็บ หรือเก็บใหม่ไม่ได้ (วัดย้อนหลังไม่ได้ ตาม ANL-002 "เหตุผล"). ต่อ gate: K อาจพองจากการนับซ้ำ (เห็นแล้วว่า 1 ผู้จัดได้ groups=2) และ ≥ 80% อาจพองเพราะกลุ่มที่ถูกทิ้งไม่อยู่ในตัวหาร → เสี่ยงตัดสิน "ผ่าน" เพราะตัวเลขผิด หรือ "ไม่ผ่าน" เพราะตัวหารปน ทั้งสองทิศทางทำให้เสียงบ THB 45,000 ไปกับการตัดสินผิด
- **Recommendation:**
  1. ออก "event contract" หน้าเดียว: ทุก event Kampai ต้องมี `group_id`, `member_pseudo_id`, `app_version`, `session_id`, `client_ts`, `is_internal` (key เดียวกันทุก view); ชื่อ event แยกสำหรับ participant ที่ดูผล (เช่น `group_result_viewed`) และ **ห้าม** ใช้ `group_decision_confirmed` นอกผู้จัด
  2. เพิ่ม `member_pseudo_id` ของผู้จัดใน `group_created`; ส่ง `group_cancelled`/`group_expired` ทุกทางที่กลุ่มจบโดยไม่ confirm (รวมการทิ้งผ่าน CTA)
  3. คำนวณ K/saturation/completion **ฝั่ง server จากตาราง event** (SQL ที่มี unit test ตาม AC5) ไม่ใช้ counter ฝั่ง client; ตัดสินและเขียนลง DECISION_LOG ว่า A และ H เป็น pooled หรือเฉลี่ยต่อกลุ่ม และสมาชิกที่เข้าหลัง `decision_start` นับเป็นผู้งดออกเสียงหรือไม่
  4. เก็บ "analytics consent rate" แยกต่อ `ref_code` เพื่อบอกได้ว่าข้อมูลหายเท่าไร; ตัดสินว่าจะนับเหตุการณ์ฝั่ง server (group state ใน Supabase) เป็นแหล่งความจริงของ count กลุ่ม/สมาชิก/การยืนยัน แทน PostHog ที่ขึ้นกับ consent [HYPOTHESIS: ลดอคติจาก consent]
  5. ใช้ข้อมูลจาก prototype เป็นเพียง test fixture เท่านั้น (§6)

### CR-02 Cost guardrails + kill switch + rate limit ตั้งแต่วันแรกที่มี API key (Cost / Abuse)

- **Priority:** Must · **Effort:** M · **Evidence:** [HYPOTHESIS] (ต้นทุนจริง = UNKNOWN), [UAT-09] D-07 (ตัวอย่าง event/timer ซ้ำ)
- **Related:** R-014, NFR-06, NFR-11, NFR-07, D-009, GRP-002 (Security), SPIKE-001 §6, SETUP_CHECKLIST §2 (Places), ANALYTICS §4 (Cost per group)
- **Condition:** ไม่มีกลไกใดใน prototype ที่แสดงจำนวนคำขอ provider ต่อกลุ่ม/ต่อวัน (ไม่มี cap, kill switch หรือ cost counter); spec ระบุ rate limit ต่อ anonymous user/IP, daily cap, kill switch เป็นข้อความแต่ยังไม่มี ticket/ค่าที่ตัดสินแล้ว (ค่า cap ทุกตัว UNKNOWN)
- **Criteria:** R-014 (จำกัดกลุ่มต่อวัน, หนึ่งการค้นหาต่อกลุ่ม, daily cap, kill switch), NFR-06 (แจ้งเตือนที่ 50%/80% ของงบเดือน), NFR-11, NFR-07 (runbook 1 หน้า), D-009 (เพดาน THB 45,000)
- **Cause:** ลิงก์กลุ่มสร้างได้โดยไม่ต้อง login (GRP-002) และ Places คิดเงินต่อคำขอ ระดับ Enterprise USD 35/1,000 คำขอ ฟรี 1,000 คำขอ/เดือน (SPIKE-001 §6 สมมติฐาน ราคาประกาศช่วงแรก) และผู้ทดสอบอยู่ใน 2–3 เครือข่ายที่แชร์ลิงก์ต่อได้ (edge case "ลิงก์ถูกแชร์ต่อนอกกลุ่ม")
- **Effect:** ต่อ beta: Founder คนเดียวไม่มีทางรู้ว่าบิลพุ่งจนกว่าจะเห็นบิลจริง. ตัวอย่างประกอบการคิด (สมมติ ไม่ใช่ข้อมูลวัด): 1 กลุ่ม = 1 คำขอ ≈ USD 0.035 ต่อกลุ่มหลังโควตาฟรี; หากบั๊กหรือ abuse ทำให้เรียกซ้ำ 100,000 คำขอ ≈ USD 3,500 (อัตรา THB/USD = UNKNOWN; ที่ 35 บาทต่อดอลลาร์ ≈ THB 122,500 เกินเพดานรวม THB 45,000 เกือบ 3 เท่า) ต่อ gate: ถ้าบิลพุ่ง Founder ต้องปิดระบบกลางช่วงวัดวัน 1–30 ทำให้ข้อมูล K/ 5 นาที ขาดตอน
- **Recommendation:**
  1. ตั้ง quota/budget alert ฝั่ง Google Cloud (hard cap ต่อวัน) **และ** ตัวนับเองใน Supabase (ตาราง `provider_calls` ต่อ `group_id`/วัน) เพราะ cap ของ provider อาจไม่ตัดจริงทันที [HYPOTHESIS]
  2. ฝั่ง server: หนึ่งคำขอ Places ต่อกลุ่ม (ผลเก็บกับกลุ่ม ใช้ตอน restart/kback ซ้ำ ไม่ยิงใหม่), จำกัดกลุ่มต่อ anonymous user/ต่อ IP/ต่อวัน, จำกัด reroll ของ Solo ต่อ session
  3. Kill switch = ค่า config ตัวเดียว (feature flag/env/แถวในตาราง) ที่ทำให้ "สร้างกลุ่มใหม่" ตอบข้อความบำรุงรักษา แต่ **กลุ่มที่กำลังโหวตอยู่ยังเสร็จได้** ตัดสินพฤติกรรมนี้ล่วงหน้า (ดูรายการ Founder ต้องตัดสิน)
  4. แจ้งเตือนที่ 50%/80% ของงบเดือนส่งเข้าช่องทางที่ Founder เห็นทันที (LINE/อีเมล/โทรศัพท์) และส่ง daily cost digest (คำขอวันนี้, ต่อกลุ่ม, ต่อ decision)
  5. ทดสอบ kill switch และ cap จริง 1 ครั้งก่อนเปิด beta (Gate 4) เพราะ runbook ที่ไม่เคยซ้อมไม่มีค่า

### CR-03 ชุด back-office ขั้นต่ำ: ค้นกลุ่มตามรหัส, หมดอายุ/ลบกลุ่ม, ลบสมาชิก/ชื่อเล่น (Admin / Support burden)

- **Priority:** Must (เป็น SQL + RPC + runbook ไม่ใช่ UI) · **Effort:** M · **Evidence:** [HYPOTHESIS], [UAT-09] D-03, D-08
- **Related:** NFR-07, GRP-002 (Edge/ข้อ 9–10), GRP-003 (AC5, Edge "ชื่อเล่นไม่เหมาะสม"), A-008, A-011, PRIV-001
- **Condition:** spec ให้ผู้จัดลบสมาชิกได้ และสมาชิกลบการเข้าร่วมของตน แต่ **ไม่มีเครื่องมือฝั่ง Founder** สำหรับ: ค้นกลุ่มจากรหัส/ลิงก์ที่ผู้ใช้ส่งมาแจ้ง, ดูสถานะ (created/voting/closed/cancelled/expired, จำนวนสมาชิก, เวลา), บังคับหมดอายุหรือลบกลุ่ม, ลบชื่อเล่นที่ไม่เหมาะสม ไม่มี admin role/สิทธิ์ใน spec (RLS ผูกกับสมาชิก ตาม GRP-002 Security)
- **Criteria:** NFR-07 (Founder ดูแลได้คนเดียว), GRP-003 AC5 และ Edge, A-011 (ลบหลัง 30 วัน), GRP-002 ข้อ 10 (ลิงก์หมดอายุ/ปิดแล้ว)
- **Cause:** spec มุ่ง flow ผู้ใช้ ไม่ใช่การปฏิบัติการ; ใน beta ใช้ anonymous session ไม่มีบัญชีจึงไม่มีทางระบุตัวผู้ติดต่อ นอกจาก "รหัสกลุ่ม" ที่ผู้ใช้ส่งมา
- **Effect:** ทุกคำถามต้องเปิด database ด้วยมือ (ช้า เสี่ยงผิดพลาด และเสี่ยงเห็นข้อมูลเกินจำเป็น); ทุกคำร้อง "ช่วยลบชื่อ/กลุ่มนี้" กลายเป็นงานเร่งด่วน; ต่อ gate: ถ้า Founder ลบ/แก้ข้อมูลด้วยมือโดยไม่มี audit trail จะปนข้อมูล beta โดยไม่ตั้งใจ
- **Recommendation:** สร้างเฉพาะนี้ (ทุกอย่างผ่าน Supabase SQL editor/service role + สคริปต์ที่ตรวจแล้ว ไม่ต้องมีหน้า admin):
  1. `find_group(code)` → สถานะ, timestamps, จำนวนสมาชิก/เสียงโหวต, `ref_code`, `is_internal`, ผลล่าสุด, จำนวนคำขอ provider (ไม่แสดงชื่อเล่นเว้นแต่จำเป็น)
  2. `expire_group(code)` และ `delete_group(code)` (cascade ไป members/votes; บันทึก `admin_action` พร้อมเหตุผลและเวลา; ส่ง `group_expired`/`group_cancelled` ที่มี `closed_by=admin` เพื่อไม่ให้ตัวหาร completion เอียง)
  3. `remove_member(code, member_pseudo_id)` และ `clear_nickname(...)` สำหรับกรณีชื่อเล่นไม่เหมาะสม (คืนค่าเริ่มต้น "เพื่อน #n")
  4. ตาราง `admin_audit` 1 ตารางสำหรับทุกการกระทำข้างต้น
  5. หน้าผู้ใช้ "ติดต่อ/แจ้งปัญหา" (อีเมลหรือลิงก์ LINE OA ของ Founder) ที่ขอให้แนบ **รหัสกลุ่ม** — เป็นช่องทางเดียวที่ระบุกลุ่มได้

### CR-04 คำขอลบข้อมูลรายบุคคลและงานลบตามกำหนด (Privacy ops / DSR)

- **Priority:** Must · **Effort:** S–M · **Evidence:** [HYPOTHESIS], spec อ้างอิงชัดเจน
- **Related:** A-011 (30 วัน), GRP-003 AC5, SETUP_CHECKLIST §3 (ลบบัญชีและลบ PostHog person), NFR-05, PRIV-001, A-010, R-010, INT-001
- **Condition:** สมาชิกลบการเข้าร่วมของตนได้ใน UI แต่ผู้ที่ **ไม่มีบัญชีและส่งคำขอลบทางข้อความหา Founder** (หรือบอกว่าลบแล้วแต่ยังเห็นชื่อ) ไม่มีเส้นทาง: ใครเป็น `member_pseudo_id` นี้, ลบจาก Supabase และ PostHog อย่างไร, ยืนยันกลับอย่างไร; งานลบ 30 วันหลังกลุ่มปิด (A-011) ยังไม่มี owner/ตัวตรวจว่ารันสำเร็จ (Q-002 ยังเปิด)
- **Criteria:** A-011 (เก็บ 30 วันแล้วลบ ยกเว้น intent record รวม), GRP-003 AC5, SETUP_CHECKLIST §3, NFR-05 (PDPA)
- **Cause:** identity ของผู้ร่วมกลุ่มเป็น anonymous (A-010) → ผู้ขอลบพิสูจน์ตัวเองด้วย "เบราว์เซอร์/รหัสกลุ่ม" ได้อย่างเดียว; PostHog เก็บ event แยกจาก Supabase
- **Effect:** ต่อ beta: คำขอลบ 1 ครั้งอาจกินเวลา Founder ครึ่งวันถ้าไม่มีสคริปต์; ถ้างานลบ 30 วันล้มเงียบ ๆ จะเก็บเกินที่ประกาศ (ความเสี่ยงตามกฎหมาย: ระดับ = UNKNOWN รอ SPIKE-002); ต่อ gate: การลบข้อมูลย้อนหลังกระทบตัวเลข K/repeat ที่รายงานไปแล้ว ต้องกำหนดว่าตัวเลข "ที่รายงานแล้ว" ใช้ aggregate snapshot
- **Recommendation:**
  1. สคริปต์ `delete_participant(group_code, member_pseudo_id | nickname)` ที่ลบ Supabase + เรียก PostHog delete person; Runbook ระบุ SLA ที่ Founder ตัดสิน, เทมเพลตตอบกลับ
  2. Scheduled job ลบกลุ่ม/ชื่อเล่น 30 วันหลังปิด + แจ้งเตือนถ้าล้มเหลว + บันทึกจำนวนที่ลบรายวัน (ใช้ตรวจว่า job ยังทำงาน)
  3. ก่อนลบ ให้ snapshot aggregate ของ K/completion รายสัปดาห์ (ไม่มีตัวบุคคล) เพื่อให้รายงาน gate ไม่เปลี่ยนเมื่อมีการลบ
  4. ร่างขั้นตอนแจ้งเหตุละเมิด 72 ชั่วโมง (SETUP_CHECKLIST §3) ลงใน runbook เดียวกัน

### CR-05 แจ้งเตือนข้อผิดพลาดและ "สัญญาณชีพ" ที่ Founder คนเดียวต้องเห็น (Error alerts / health)

- **Priority:** Must (alert ขั้นต่ำ) / Should (digest) · **Effort:** S–M · **Evidence:** [OBSERVED] (ไม่มี event ล้มเหลวฝั่ง Kampai), [UAT-10]
- **Related:** NFR-02, NFR-07, NFR-10 (realtime P90 5 วินาที), ANALYTICS §4 (Failure rate, Crash-free), SETUP_CHECKLIST §2 (Sentry)
- **Condition:** นิยาม "error rate" มีสองที่เท่านั้น: Sentry crash-free ≥ 99% (NFR-02) และ Solo `recommendation_failed ÷ recommendation_requested` ไม่มีนิยามสำหรับ Kampai (ค้นหา shortlist ล้ม, realtime หลุด, join ไม่ได้, ลิงก์หมดอายุ/404, เปิดใน LINE in-app ไม่ได้); ไม่มีช่องทางแจ้งเตือนที่ตัดสินแล้ว
- **Criteria:** NFR-02, NFR-07, NFR-10, ANALYTICS §4
- **Cause:** ยังไม่เลือก host (Q-020), PostHog/Sentry free-tier limit = UNKNOWN (SETUP_CHECKLIST §5)
- **Effect:** ต่อ beta: Founder จะรู้ปัญหาจากเพื่อนทักมา (ช้า และเสียหน้าเครือข่ายเดียวกับที่ใช้วัด K); ต่อ gate: เครือข่ายที่เจอบั๊ก (เช่น LINE in-app) ไม่ลองซ้ำ → K ต่ำเพราะบั๊กไม่ใช่เพราะ product ([HYPOTHESIS])
- **Recommendation:**
  1. Sentry alert สำหรับ error ใหม่ และ error rate ต่อ release (`app_version` จาก CR-01) ส่งเข้าช่องทางเดียวที่ Founder ตอบสนองเร็ว
  2. เพิ่ม event ล้มเหลวฝั่ง Kampai ที่ไม่มี PII: `group_shortlist_failed`, `group_join_failed {reason}`, `group_link_invalid {reason: expired|not_found|full}`; นิยาม "Kampai error rate" ตัวเดียวและตั้งเกณฑ์แจ้งเตือน (ค่าเกณฑ์ = Founder ตัดสิน)
  3. อีเมล/LINE digest รายวัน 1 ฉบับ: กลุ่มที่สร้าง/ยืนยัน, error, ต้นทุน, กลุ่มที่ค้าง > X นาที (Founder ใช้ 5 นาทีอ่านทุกเช้า)
  4. ตรวจ quota ของ PostHog/Sentry (UNKNOWN) ก่อนเปิด beta และตั้ง alert ที่ 80% เพราะ event ที่ถูกตัดทำให้ตัวเลข gate เงียบ ๆ ผิด

### CR-06 ความปลอดภัยในการปล่อยเวอร์ชัน (Release / update safety)

- **Priority:** Must (แก้ SW 404) / Should (ที่เหลือ) · **Effort:** S · **Evidence:** [UAT-10], [OBSERVED] (โค้ด `sw.js` ปัจจุบันยังไม่ตรวจ `res.ok` ที่ navigate handler)
- **Related:** PWA-001 (AC5, AC6), D-024, NFR-07, NFR-02, ANL-002 (app_version), `prototype/DEPLOY.md`
- **Condition:** `sw.js` navigate handler เรียก `c.put('index.html', copy)` ทุก response รวม 404 (PWA-D1, ยืนยันที่ `sw.js` บรรทัด 36–39); ไม่มีแจ้งผู้ใช้เมื่อมีเวอร์ชันใหม่ (PWA-D2); การเปลี่ยน `CACHE` ทำด้วยมือ ลืมแล้วไฟล์ไม่ใช่ HTML stale 1 โหลด (PWA-18); ไม่มี CI check; ยังไม่ทดสอบบน HTTPS/มือถือจริง (PWA-04, PWA-11)
- **Criteria:** PWA-001 AC5 (ออฟไลน์เปิดจาก shell ได้), AC6 (เปิดครั้งถัดไปได้ไฟล์ใหม่), NFR-07
- **Cause:** SW เขียนสำหรับ static prototype; เมื่อมี backend และ path ลิงก์กลุ่ม (24 ชั่วโมงหมดอายุ, A-008) การตอบ 404/410 จะเกิดเป็นปกติ [HYPOTHESIS]
- **Effect:** ต่อ beta: ผู้ใช้ที่ติดตั้ง PWA แล้วเปิดลิงก์หมดอายุ อาจเห็นหน้า error แทนแอปตอนออฟไลน์; Founder แก้แล้วต้องรอผู้ใช้ reload; ปล่อยแล้ว bug แก้ไม่ถึงผู้ใช้ทันที (ยิ่งรุนแรงถ้า bug อยู่ใน SW เอง); ต่อ gate: ผู้ใช้ค้างเวอร์ชันเก่า → event ที่ schema ต่างกันปนใน dataset
- **Recommendation:**
  1. แก้ SW: แคชเฉพาะ `res.ok && !res.redirected` และเก็บ shell ที่ดีล่าสุดแยกจาก response ที่ได้รับ; ไม่แคชลิงก์กลุ่ม (path ที่มี token) เป็น shell
  2. ใส่ hash ของไฟล์ shell ใน `CACHE` อัตโนมัติ (build.py) หรือ CI ตรวจว่า `CACHE` เปลี่ยนเมื่อไฟล์เปลี่ยน
  3. ใส่ `app_version` ใน event ทุกตัว (CR-01) และแสดง "มีเวอร์ชันใหม่ กดโหลดซ้ำ" เมื่อ `controllerchange`
  4. Release checklist 1 หน้า: regression มือถือจริง 390x664 (บั๊กเลื่อนไม่ได้ [UAT-09] D-02 เคยหลุด), ทดสอบ 404→ออฟไลน์, ทดสอบเปิดจาก LINE, วิธี rollback (revert + bump CACHE) และ "SW kill" (ปล่อย sw.js ที่ unregister ตัวเอง) ในกรณีฉุกเฉิน
  5. อย่าปล่อยแก้ logic โหวตระหว่างที่กลุ่มกำลังโหวตเปิดอยู่มาก (ดูจำนวนกลุ่ม active ใน digest ก่อนปล่อย) [HYPOTHESIS]

### CR-07 Gate readout: dashboard/คิวรีเดียวที่อ่านค่า K, saturation, repeat, completion พร้อมความเชื่อมั่นและกติกา "ยังสรุปไม่ได้" (Measurement / decision rules)

- **Priority:** Should (Must ก่อนวัน 30) · **Effort:** M · **Evidence:** [UAT-07] D-06, [OBSERVED], UNKNOWN (ขนาดตัวอย่างขั้นต่ำ)
- **Related:** ANL-002 AC2–AC3, D-020, D-022, R-011, A-010, ANALYTICS §3 (หมายเหตุวัน 16, `ref_code`), R-007
- **Condition:** panel ใน prototype แสดงเฉพาะ counts และ I/A/H/K พร้อม hint ไม่มี saturation, CI, `ref_code`, หมายเหตุ A-010 ([UAT-07] T19); เกณฑ์ขนาดตัวอย่างขั้นต่ำ = UNKNOWN; ไม่มีกติกาล่วงหน้าว่า "ผ่าน/ไม่ผ่าน/ยังสรุปไม่ได้" ขึ้นกับอะไร
- **Criteria:** ANL-002 AC2 (K พร้อม CI และจำนวนกลุ่ม, saturation, completion, 5 นาที, repeat แยก login, participation), R-011 (ไม่สรุป gate จากข้อมูลน้อยเกินไป), D-022 (รายงานแยกเครือข่าย)
- **Cause:** prototype เป็นตัวอย่างสูตร; backend จริงยังไม่มี dashboard; 2–3 เครือข่ายอาจให้กลุ่มจำนวนน้อย และกลุ่มที่เริ่มหลังวันที่ 16 วัด H ไม่ครบภายในวัน 30 (§3)
- **Effect:** ต่อ beta: Founder ต้องคำนวณมือจาก event ดิบ หรือสรุปเร็วเกินไปด้วยตัวอย่างน้อย; เครือข่ายเดียวอาจผลักค่า K โดยไม่รู้ ต่อ gate: ตัดสินผ่าน/ไม่ผ่านด้วยตัวเลขที่ CI กว้างจนไม่มีความหมาย
- **Recommendation:**
  1. ใช้ PostHog insight หรือ SQL บันทึกไว้ 1 ชุด (ไม่ต้องสร้าง dashboard ในแอป): K (+CI + N กลุ่ม) · I/A/H · saturation · แยก `ref_code` · completion · within 5 นาที · funnel `created → decision_start → confirmed` (ดู "กลุ่มที่สร้างแล้วผู้จัดไม่เคยกดเริ่มโหวต" ซึ่งอยู่นอกตัวหารของ 5 นาที แต่เป็นสัญญาณ friction) · participation · organizer repeat (login/ไม่ login) · guardrail ตาม §4
  2. ทุกตัวเลขมีป้าย "ใช้ N กลุ่ม / H ยังไม่ครบ (cohort ที่อายุ < 14 วัน)" และบรรทัดคงที่ว่า "บุคคลเดียวกันข้ามอุปกรณ์/PWA/หลังล้างเบราว์เซอร์รวมกันไม่ได้ (A-010)"
  3. Founder ลงนามกติกา gate ล่วงหน้า: N ขั้นต่ำ, ผลอย่างไรเรียกว่า "ไม่พอสรุป", ทำอย่างไรเมื่อมีเครือข่ายเดียวที่สูงกว่า (D-022); บันทึกใน DECISION_LOG ก่อนเริ่มนับ
  4. ปุ่ม/คำสั่ง export CSV ของ event ดิบรายสัปดาห์ (ผ่าน PostHog export หรือ SQL) เป็น backup สำหรับ Founder และสำหรับตรวจสอบ ไม่มีข้อมูลระบุตัวตน

### CR-08 ลดภาระ support และ abuse ด้วยการ validate/moderate ฝั่ง server และข้อความช่วยตัวเอง (Support burden / Abuse)

- **Priority:** Should · **Effort:** S–M · **Evidence:** [UAT-09] R19, R22, R23, R16, [HYPOTHESIS]
- **Related:** GRP-002 (Security, Edge, ข้อ 9), GRP-003 (Edge ชื่อเล่น, AC2), NFR-11, NFR-04, A-008
- **Condition:** prototype ปล่อยชื่อนัดว่าง/ช่องว่างล้วน, U+202E, ชื่อ 40 ตัวไม่มีช่องว่างล้นการ์ด, `&amp;` ถูกตีความ ([UAT-09] R19, R23); XSS ผ่านชื่อนัดเคยเกิด (แก้แล้ว); กลุ่มหายเมื่อ reload (R16, GRP-002 Edge ขัด); ยกเลิกนัดไม่มีหน้ายืนยัน ([UAT-01], [UAT-09]); ไม่มีจุดแจ้ง abuse/รายงานชื่อเล่น
- **Criteria:** GRP-003 (ชื่อเล่น ≤ 20 ตัว, ผู้จัดลบสมาชิกได้), NFR-04, NFR-11, GRP-002 ข้อ 9 (ยืนยันก่อนยกเลิก)
- **Cause:** prototype ไม่มี validation ฝั่ง server; spec ไม่ระบุ validation ชื่อนัด (UAT-09 spec gap)
- **Effect:** ต่อ beta: ทุกกรณีเหล่านี้กลายเป็น ticket ถึง Founder คนเดียว (กลุ่มหาย, ชื่อไม่เหมาะสม, กดยกเลิกพลาด, ชื่อล้นจอ) และเป็นพื้นที่ abuse ที่มองเห็นได้ในเครือข่ายเดียวกับที่ใช้วัด K
- **Recommendation:**
  1. Validation ฝั่ง server: trim, ความยาว, ตัด control/bidi characters, ค่าเริ่มต้นเมื่อชื่อว่าง, escape ตอน render และตอนสร้างข้อความแชร์, แยกชื่อกรณี `&amp;`
  2. บล็อก blocklist คำหยาบแบบเล็กมาก (รายการสั้นที่ Founder ดูแลเอง) สำหรับชื่อนัด/ชื่อเล่น ไม่ใช้ระบบ moderation อัตโนมัติ (ดู "ยังไม่ควรสร้าง"); ผู้จัดลบสมาชิกได้อยู่แล้ว (GRP-003) ส่วน Founder ใช้ CR-03
  3. กู้กลุ่มที่เปิดอยู่เมื่อ reload ในเบราว์เซอร์เดิม (GRP-002 Edge เดิมระบุไว้แล้ว) และใส่หน้ายืนยันก่อน "ยกเลิกนัด" — ลด ticket ที่คาดว่าจะเป็นอันดับต้น [HYPOTHESIS]
  4. หน้า FAQ สั้น 5–6 ข้อ (กลุ่มหาย? ลิงก์หมดอายุ? ลบชื่อได้ไหม? ใช้ใน LINE ไม่ได้?) + ข้อความ canned reply ใน runbook; จัดชั่วโมงตอบ support ที่ Founder ทำได้จริง (ดูรายการตัดสินใจ) เพื่อให้ผู้ทดสอบตั้งความคาดหวังถูก
  5. rate limit การสร้างกลุ่มต่อ anonymous user/IP ที่ client-facing error ชัดเจน ("สร้างได้ X กลุ่มต่อวัน") เพื่อไม่ให้ผู้ใช้จริงเข้าใจว่าระบบเสีย

---

## 5. ยังไม่ควรสร้างใน MVP1 (Not now)

| รายการ | เหตุผล |
|---|---|
| หน้า admin UI เต็มรูปแบบ / role management | SQL + สคริปต์พอสำหรับ beta 2–3 เครือข่าย (NFR-07: ไม่มีระบบที่ต้อง patch เพิ่ม) [HYPOTHESIS] |
| ระบบ moderation อัตโนมัติ/ML, รายงานผู้ใช้, appeal flow | beta ขนาดเล็ก เครือข่ายคนรู้จัก (D-015/D-022); blocklist เล็ก + ลบมือ (CR-03/CR-08) |
| ระบบ support ในแอป, ticketing, live chat, chatbot | ไม่มีผู้ดูแล; ใช้ช่องทางเดียว + FAQ + เทมเพลต |
| Dashboard ในแอป (build เอง) | ใช้ PostHog/SQL (CR-07) |
| Push notification, referral ในแอป (REF-001), LINE Login/LINE share จริง | อยู่นอก MVP1 (D-018, SETUP_CHECKLIST §4) แต่ **ต้องใช้ `ref_code` ในลิงก์ที่วัดได้** |
| Multi-region/HA, A/B testing infra, feature-flag platform | ใช้ flag 1–2 ตัว (kill switch, cap) พอ |
| Identity resolution ข้ามอุปกรณ์ | เกินขอบเขต A-010; รายงานข้อจำกัดแทน |
| Intent Exchange/Workplace admin tools, ส่งออกให้บุคคลที่สาม | INT-001/WPL-001 อยู่หลัง gate (R-005, D-018) |
| อัตโนมัติ CI/CD เต็มรูปแบบ | checklist + CACHE hash (CR-06) เพียงพอ |

---

## 6. ตัวเลขและการตัดสินใจที่ Founder ต้องให้ (ก่อนเริ่ม beta)

**งบและต้นทุน**
1. อัตราแลกเปลี่ยน THB/USD ที่ใช้วางงบ (SPIKE-001 ระบุ UNKNOWN)
2. งบ Places API ต่อเดือนจากเพดาน THB 45,000 (D-009) เท่าไร และส่วนที่กันไว้เป็น contingency
3. ค่า daily cap (จำนวนคำขอ/วัน) และเกณฑ์แจ้งเตือน 50%/80% (NFR-06) เป็นบาทหรือเป็นจำนวนคำขอ
4. จำนวนกลุ่มสูงสุดต่อวันรวม, ต่อ anonymous user, ต่อ IP; จำนวน reroll สูงสุดของ Solo ต่อ session (R-014)
5. แผน/โควตา PostHog และ Sentry ที่จะใช้ (เพดาน event = UNKNOWN) และค่าโฮสต์ (Q-011, Q-020)

**Kill switch และการปฏิบัติการ**
6. เมื่อกด kill switch: ปิดเฉพาะ "สร้างกลุ่มใหม่" ใช่ไหม? กลุ่มที่กำลังโหวตต้องเสร็จ? ข้อความที่แสดงคืออะไร? ใครเป็นผู้ตัดสิน (Founder คนเดียว) และเวลาตอบสนองที่ยอมรับได้
7. ช่องทางแจ้งเตือน (LINE/อีเมล/โทร) และเวลาที่ Founder พร้อมรับ; ชั่วโมงให้ support; SLA ตอบคำขอลบข้อมูล
8. ใครเป็น "internal tester" และวิธีติด `is_internal` (เช่น ref_code พิเศษ, allowlist อุปกรณ์/ลิงก์)

**Gate และข้อมูล**
9. จำนวนเครือข่ายเป้าหมาย (2 หรือ 3), จำนวนกลุ่มที่คาดต่อเครือข่าย (Q-013) และ **ขนาดตัวอย่างขั้นต่ำก่อนสรุป gate** (ANALYTICS §3 = UNKNOWN)
10. ยืนยันค่าที่เป็น "ข้อเสนอ": หน้าต่างผู้จัดใหม่ 14 วัน, A และ H เป็น pooled หรือเฉลี่ยต่อกลุ่ม, ขั้นตอนนับสมาชิกที่เข้าหลัง `decision_start`
11. นโยบาย consent: ยอมรับให้ข้อมูลที่ไม่ผ่าน consent หายจาก PostHog หรือจะใช้ server-side state นับกลุ่ม/สมาชิกเป็นแหล่งความจริง (เกี่ยวกับ R-010, CR-01)
12. กติกา gate ล่วงหน้า (ผ่าน / ไม่ผ่าน / ยังสรุปไม่ได้) เมื่อเครือข่ายเดียวผลักค่า K หรือ saturation สูง (ค่าตัดตัวเลข = Founder ตัดสิน)

**ข้อมูลและกฎหมาย**
13. ยืนยัน retention 30 วัน (A-011, Q-002) และวิธีจัดการ snapshot aggregate ที่เก็บต่อ
14. ผู้รับผิดชอบการแจ้งเหตุละเมิด 72 ชั่วโมง และช่องทางติดต่อบนหน้า privacy/ติดต่อเรา

**การปล่อย**
15. Host ที่เลือก (Q-020) และรอบปล่อย (วัน/เวลา) ที่หลีกเลี่ยงช่วงที่กลุ่มโหวตหนาแน่น; ใครทดสอบบนเครื่องจริง iOS/Android/LINE ก่อนทุก release

---

## 7. ข้อจำกัดของรายงานนี้

- Role-play ของ twin ไม่ใช่หลักฐานการปฏิบัติการจริง ตัวเลขต้นทุนเป็นตัวอย่างประกอบการคิดจาก SPIKE-001 (ราคาประกาศ ไม่ได้ยืนยัน) และไม่ได้แปลงเป็นบาทด้วยอัตราจริง
- ไม่ได้ทดสอบ backend จริง (ไม่มี), HTTPS/มือถือจริง, Web Share, LINE in-app browser จริง
- สิ่งที่ UNKNOWN: อัตรา consent, quota ของ PostHog/Sentry, ขนาดตัวอย่างขั้นต่ำของ K, ต้นทุนต่อคำขอจริงในพื้นที่ไทย, ผลของ iOS storage ที่ถูกล้างต่อ A-010, พฤติกรรม 404 ของ host จริง
