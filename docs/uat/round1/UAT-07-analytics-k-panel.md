# UAT-07 Analytics events และ K panel (ANL-002)

ทดสอบ `prototype/index.html` บน desktop 1280x1000 ด้วย Playwright (ใช้ `page.clock` เพื่อเร่งเวลา 5 นาที) ไม่ได้แก้ไฟล์ใดใน /home/user/kinnai
สคริปต์: `07-lib.js`, `07-a.js` ถึง `07-f.js` (โฟลเดอร์ uat เดียวกัน) · screenshot: `07-a-result.png`, `07-b.png`, `07-c1.png`, `07-d.png`, `07-e.png`
ที่มาของตัวเลข: อ่านจาก `.console .log` และ `.console .ktab b` โดยตรง คำนวณซ้ำด้วยมือ

## สรุป

Event หลักของ Kampai ส่งครบตามตารางใน ANALYTICS_PLAN §1 ใน flow ปกติ ค่าของ `tie`, `abstained`, `closed_by`, `within_5min` ถูกต้อง และไม่มี PII รั่วเข้า log (ชื่อกลุ่ม, ชื่อเล่น) ตัวเลขใน K panel ตรงกับสูตร I×A×H เมื่อคำนวณมือ
แต่พบปัญหาเชิงโครงสร้างสองกลุ่ม
1. Event หลายตัวไม่มี `group_id`/`member_pseudo_id` ตาม ANL-002 AC1 และ participant session ส่ง `group_decision_confirmed` ด้วย `group_id` คงที่ `g_pov`
2. ตัวนับของ K panel ไม่ตรงนิยามใน §3 ในหลายจุด จึงให้ K ที่ทำให้เข้าใจผิดได้ (นับ participant เป็น "กลุ่มที่เริ่ม", opened ไม่ unique, ผู้จัดใหม่นับซ้ำ และไม่ตรวจว่าเคยเป็นผู้จัดมาก่อน)

## ตารางทดสอบ

| ID | Test | Steps | Expected (spec) | Actual | Verdict | Severity | Evidence |
|---|---|---|---|---|---|---|---|
| T01 | Event ครบใน organizer flow ปกติ | สร้างกลุ่ม > รอเพื่อนเข้า > kcopy > kstart > โหวต (เปลี่ยนเสียง 1 ครั้ง) > kclose > kconfirm > kmap > kcopy2 | ตารางใน §1: group_created, invite_shared, link_opened, joined, preference_set, decision_start, shortlist_shown, vote_cast, vote_closed, decision_confirmed, result_shared | มีครบทุกตัว, `is_change:true` ขึ้นเมื่อเปลี่ยนเสียง, `map_opened` มี group_id, `auth_screen_shown trigger=post_decision_group` ขึ้นหลัง confirm | PASS | - | `07-a.js` log group g5584 |
| T02 | `group_id` อยู่ในทุก event ของกลุ่ม | ดู log ของ T01 | ANL-002 AC1: ทุก event Kampai มี `group_id` และ `member_pseudo_id` | `group_link_opened`, `group_joined`, `group_preference_set` ของเพื่อน และ `group_vote_cast` ของเพื่อน (`member:"synthetic_N"`) ไม่มี `group_id` (ใน flow ผู้จัด) ส่วนของ participant (g_pov) มี | FAIL | High | `07-a.js`: `+7.7s group_joined {"member_pseudo_id":"m1"}`; `+18.4s group_vote_cast {"member":"synthetic_1",...}` ทำให้คำนวณ I/A ต่อกลุ่มจาก event ไม่ได้ (join กับ group ไม่ได้) |
| T03 | `member_pseudo_id` ใน event โหวต/ผู้จัด | ดู `group_vote_cast`, `group_created`, `group_decision_confirmed` | §1: `group_vote_cast` มี `member_pseudo_id`; ข้อความร่วม: event ของกลุ่มมี `member_pseudo_id` | vote_cast ใช้ key `member` (`organizer`, `synthetic_N`) ไม่ใช่ `member_pseudo_id` (ฝั่ง participant ใช้ถูก) `group_created` และ `group_decision_confirmed` ไม่มี member_pseudo_id ผู้จัด | FAIL | Medium | `07-a.js` log; ชื่อ key ไม่สม่ำเสมอระหว่าง organizer view (`member`) กับ participant view (`member_pseudo_id`) |
| T04 | `group_id` คงที่ตลอดกลุ่ม | เทียบ group_id ของ event ที่มี id ใน flow เดียวกัน รวมหลัง tie/restart | ค่าเดียวกันทุก event | คงที่ (g9310, g4992, g5147) กลุ่มใหม่ได้ id ใหม่ทุกครั้ง (5 กลุ่มใน `07-c.js` ไม่ซ้ำ) | PASS | Low (หมายเหตุ) | id = `'g'+ท้าย 4 หลักของ ms` จึงวนซ้ำทุก 10 วินาที โอกาสชน 1/10000 ต่อคู่ ใน prototype ไม่เป็นปัญหา |
| T05 | ไม่มี PII/free text | กรอกชื่อกลุ่ม `#kname` = "ทริปเพื่อนสนิท_SECRETNAME" และชื่อเล่น participant `#pnick` = "นางสาวสมหญิง_NICK" แล้วค้นใน log | §1: ห้ามชื่อ เบอร์ พิกัด free-text | ไม่พบทั้งสองข้อความ `group_joined` ส่ง `has_nickname` เป็น boolean, `group_created` ไม่มีชื่อกลุ่ม | PASS | - | `07-d.js` "PII in log? false", `07-e.js` "PII nick? false" |
| T06 | ค่า `tie`, `abstained`, `closed_by`, `within_5min` | โหวตปกติ (Fah ไม่โหวต, Aom ไม่เข้าร่วม) | abstained = สมาชิกที่เข้ากลุ่ม − ผู้โหวต (D-004) | members=5 (ผู้จัด+4 ที่ join), voted 4, `abstained:1` ถูกต้อง Aom ไม่ถูกนับเป็นสมาชิก `closed_by` = organizer/deadline ถูกต้อง | PASS | - | `07-a.js`, `07-c.js` (skipvote ให้ `closed_by:"deadline"`) |
| T07 | Flow เสมอตาม D-023 | โหวตร้านสุดท้าย > kclose (เสมอ) > รอ 5 นาที > kback > โหวต > kclose > kconfirm | tie_reminder_shown, closed_no_result `tie_unresolved` ที่ 5 นาที, vote_restarted, TTY ไม่รีเซ็ต | ครบตามลำดับ: reminder +8.9s, no_result +308.9s (พอดี 300s), restarted +310.4s, confirmed `time_to_yes_ms:310106`, `within_5min:false` | PASS | - | `07-d.js` |
| T08 | `group_tie_broken` | เสมอ > kpick > kconfirm | `group_tie_broken {by:organizer}` และ `tie_broken_by_organizer:true` | ถูกต้อง | PASS | - | `07-f.js` |
| T09 | Group TTY เริ่มที่ decision_start และ guardrail end-to-end | ดูเวลา meter และ property | TTY = confirmed − decision_start; e2e = confirmed − group_created (§3, A-012) | TTY 5:10 นับจาก kstart (ตรงกับ property 310106 ms), meter "นับจากสร้างกลุ่ม" 5:14 นับจาก kcreate ตรง e2e แต่ e2e ไม่ใช่ property ใน event คำนวณได้จาก ts ของ group_created ถึง confirmed เท่านั้น (log แสดง ts เป็นวินาทีสัมพัทธ์ ไม่มี `client_ts`) | PASS | Low (หมายเหตุ) | `07-d.js` meter 5:10 / 5:14 |
| T10 | K panel (a): ผู้จัดกลุ่มเดียว | สร้างกลุ่ม รอ 4 วินาที | groups=1, opened=5 (m1..m5), joined=4 (Aom ไม่ join), I=5.00, A=4/5=0.80, H=0/4=0, K=0 | ตรงทุกค่า: `groups=1 opened=5 joined=4 newOrg=0 I=5.00 A=0.80 H=0.00 K=0.00` | PASS | - | `07-a.js`, `07-c.js` |
| T11 | K panel (b): participant > จัดนัดของคุณเอง > สร้างกลุ่ม | povstart > pjoin > pvote > pcta > kcreate รอ 4.5s | ตัวเลขตรงสูตร และนับเฉพาะกลุ่มที่ผู้จัดสร้าง (§3 "ต่อกลุ่มที่ผู้จัดคนหนึ่งสร้าง") | ก่อนสร้างกลุ่ม: groups=1 opened=1 joined=1 (participant ถูกนับเป็น "กลุ่มที่เริ่ม") หลังสร้าง: groups=2 opened=6 joined=5 newOrg=1 I=3.00 A=0.83 H=0.20 K=0.50 สูตรถูก (6/2, 5/6, 1/5, ผลคูณ = 1/2) แต่ตัวตั้งปนกัน (ดู D-01, D-02) | FAIL | High | `07-b.js` |
| T12 | Participant อย่างเดียวถูกนับเป็นกลุ่ม | povstart > pexit (ไม่ join) | ไม่มีกลุ่มของผู้จัดเกิดขึ้น groups ควร 0 | `groups=1 opened=1 joined=0` I=1.00 (ไม่มีผู้จัดเลย) | FAIL | Medium | `07-e.js` ผลบรรทัดแรก: `M.groups++` ใน `povstart` (index.html บรรทัด 546) |
| T13 | "เปิดลิงก์ (ไม่ซ้ำ)" ไม่ซ้ำจริงไหม | pov รอบสอง ด้วย pseudo id เดิม `me` | §3: I นับ `member_pseudo_id` ไม่ซ้ำ | M.opened เป็น counter ธรรมดา: pov สองรอบ ได้ opened=2 ทั้งที่เป็น `me` คนเดียว (`is_new_pseudo_id:true` ทั้งสองครั้ง) ใน `07-c.js` เปิดกลุ่ม 3 กลุ่ม m1..m5 เดิม รวม opened=10 (ไม่ซ้ำข้ามกลุ่ม ซึ่งอาจถูกต้องถ้านับต่อกลุ่ม แต่ป้ายเขียนว่า "ไม่ซ้ำ") | FAIL | Medium | `07-e.js` "2nd pov: opened=2"; `07-c.js` |
| T14 | ผู้จัดใหม่นับซ้ำ / ไม่ตรวจว่าเคยเป็นผู้จัด | ใน session เดียว: เป็นผู้จัดกลุ่ม A,B,C ก่อน แล้ว pov > pcta > kcreate และทำซ้ำอีกรอบ | §3: ผู้จัดใหม่ = เคยไม่เป็นผู้จัดและไม่เคยเป็นสมาชิกกลุ่มอื่น และนับครั้งแรกเท่านั้น | นับ newOrg=1 ทั้งที่ browser นี้เคยเป็นผู้จัด A/B/C มาก่อน และรอบสองเป็น `me` คนเดิมแต่ newOrg=2 (H=0.11) เพราะ `kcreate` ทำ `if(K.src) M.newOrg++` โดยไม่ตรวจอะไร | FAIL | High | `07-c.js`: `after group from pov newOrg=1`, `after SECOND pov->create newOrg=2` ทำให้ H และ K สูงเกินจริง |
| T15 | Participant ส่ง `group_decision_confirmed` | pov จบโหวต (2.5 วินาที) | `group_decision_confirmed` = ผู้จัดยืนยัน (§1) North Star นับ group_id ไม่ซ้ำ (§3) | participant view ส่ง `group_decision_confirmed {group_id:"g_pov",viewer:"participant"}` เองหลังโหวต ไม่มี time_to_yes_ms/within_5min และ `group_id` เป็น `g_pov` ค่าคงที่เสมอ ถ้านำไปคำนวณ North Star / completion จะนับผิด (และ g_pov ไม่มี decision_start ใน log เลย) | FAIL | High | `07-b.js` `+4.0s group_decision_confirmed {"group_id":"g_pov","viewer":"participant"}`; ควรเป็น event ชื่อต่างหาก (เช่น `group_result_viewed`) |
| T16 | กลุ่มที่ถูกทิ้งเงียบ ๆ | สร้างกลุ่ม C (ยังไม่เริ่มโหวต) > povstart > pcta | §1: `group_cancelled/expired` เมื่อกลุ่มไม่จบ (ตัวหาร completion อ้างถึง) | `pcta` ทำ `K=newK()` ทิ้งกลุ่ม C โดยไม่มี event ปิดกลุ่ม; `07-c.js` log ไม่มี `group_cancelled` สำหรับ g5485 | FAIL | Medium | `07-c.js` |
| T17 | `group_cancelled.elapsed_ms` | สร้างกลุ่ม > kreset ขณะ step 1 | §1: `elapsed_ms` | = 0 เสมอเมื่อยังไม่กด kstart (วัดจาก `K.t0` ไม่ใช่เวลาสร้างกลุ่ม) | FAIL | Low | `07-c.js` `group_cancelled {"at_step":1,"elapsed_ms":0}` |
| T18 | Deadline ต่ำกว่า quorum / extend / expire | เริ่มโหวตเมื่อมี 1 เพื่อน skipvote โดยไม่โหวต รอ 6 นาที | `group_deadline_reached_below_quorum {voices}`, `group_deadline_extended`, `group_expired` ตาม §1 | ส่ง `below_quorum {voices:1}` ครั้งเดียว ไม่มีปุ่ม/ event ขยายเวลา หลัง 6 นาทีไม่มี event ใดเพิ่ม กลุ่มค้างในสถานะโหวตเดียวกัน | FAIL | Medium | `07-e.js` (UI ไม่มี `[data-act]` สำหรับ extend) ถ้า "ขยายเวลา" ไม่ได้ทำใน prototype ให้ถือเป็น spec gap |
| T19 | ตัวชี้วัดใน panel ครบตาม ANL-002 AC2/ §3 | อ่านเนื้อหา K panel | I, A, H, K + CI + จำนวนกลุ่ม + saturation + แยก `ref_code` + หมายเหตุข้ามอุปกรณ์ (A-010) | มีเฉพาะ counts + I, A, H, K และ hint ว่า "ต้องมี CI และ saturation" ไม่มี saturation, CI, ref_code, `is_existing_kinnai_user` ถูก hardcode `false` (pov ไม่ส่งเลย), ไม่ระบุข้อจำกัด A-010 | FAIL | Medium | `index.html` บรรทัด 278, 451 (หมายเหตุ: prototype ระบุเองว่าเป็นตัวอย่างคำนวณ จึงเป็น gap ของ scope มากกว่า bug) |
| T20 | Zero-denominator | ดูค่าเริ่มต้นและสถานะ groups=1 opened=0 | ไม่หารศูนย์ ไม่แสดงเลขหลอก | ค่าเริ่ม `-` ทุกตัว; groups=1 opened=0 แสดง I=0.00, A=`-`, K=`-`; joined=0 แสดง H=`-` ไม่มี NaN/Infinity | PASS | - | `07-a.js` INIT, `07-b.js`, `07-e.js` |
| T21 | `group_closed`/ลำดับ event หลัง kreset ที่ done screen | kconfirm > kreset | ไม่ส่ง cancelled หลังสำเร็จ | ไม่ส่ง (ถูกต้อง); กลุ่มที่เริ่มแล้วแต่ไม่จบ ส่ง cancelled ที่ step ที่ค้าง | PASS | - | `07-f.js`, code 542 |
| T22 | Property ร่วม (user_id, session_id, app_version, platform, lang, client_ts) | ดู log | §1 ข้อความร่วมบังคับทุก event | log แสดงเฉพาะ property เฉพาะ event และเวลาสัมพัทธ์ ไม่มี property ร่วม §1 ระบุว่าต้นแบบแสดง "ชุดหลัก" และบาง property มีเฉพาะใน spec จึงยืนยันไม่ได้ | UNKNOWN | Low | log ทั้งหมด |
| T23 | ชื่อค่า `channel` และจังหวะส่ง `group_invite_shared` | kcopy, kcopy2; อ่าน code kshare | §1: invite channel = web_share/copy_link | invite ใช้ `copy_link` ถูก; `group_result_shared` ใช้ `channel:"copy"` (spec ไม่ระบุค่า จึงไม่สม่ำเสมอกับ invite); `kshare` ส่ง event ก่อนผลการแชร์ (ยกเลิกก็นับ) ตรวจจริงไม่ได้เพราะ headless ไม่มี navigator.share | UNKNOWN | Low | code บรรทัด 532, 541 |
| T24 | `group_preference_set` | ดูค่า | ส่งเมื่อ participant เลือกประเภทอาหาร (`cuisine_count`) | participant ที่ไม่เลือกอะไรเลยก็ส่ง `cuisine_count:0`; ผู้จัดเลือก kmy ไม่ส่ง event ใด | FAIL | Low | `07-b.js`/`07-c.js` `cuisine_count:0` |
| T25 | สมาชิกที่เข้าหลัง decision_start | เริ่มโหวตขณะเพื่อนยังเข้าอยู่ | `members` และ abstained ต้องสะท้อนผู้ที่มีสิทธิ์โหวต | `decision_start {members:2}` แต่ m3, m4 join ต่อหลังเริ่มโหวต; `abstained` คำนวณจาก `kMembers()` ตอนปิด จึงอาจรวมคนที่เข้าหลังเริ่มโหวตและไม่มีโอกาสโหวต (ผลต่อ participation rate) | UNKNOWN | Low | `07-e.js`; spec ไม่ระบุว่าเข้ากลุ่มหลังเริ่มโหวตได้หรือไม่ |
| T26 | Console log ครบทุก event | flow ยาว/หลายกลุ่ม | ตรวจ event ได้ครบ | `ev()` เก็บ 60 รายการล่าสุด (`log.pop()` เมื่อเกิน) flow หนึ่งกลุ่มมี ~45 event หลายกลุ่มจึงเก่าสุดหาย (เป็นข้อจำกัดของเครื่องมือรีวิว ไม่ใช่ของผลิตภัณฑ์) | PASS (ข้อสังเกต) | Low | code บรรทัด 236 |

นับ: PASS 10 (T01, T04–T10, T21, T26 และ T20), FAIL 13, UNKNOWN 3 (นับ T20 และ T26 รวมใน PASS)

## Defects (เรียงตามความรุนแรง)

**D-01 (High) Participant ส่ง `group_decision_confirmed` ด้วย `group_id` คงที่ `g_pov`** (T15)
Observation: event ถูกยิงโดยไทเมอร์ 2.5 วินาทีใน participant view ไม่ใช่การยืนยันของผู้จัด ไม่มี `time_to_yes_ms`/`within_5min` และ g_pov ถูกใช้ร่วมกันทุกครั้ง ถ้า dedupe ตาม `group_id` (North Star §3) จะเหลือกลุ่มเดียวหรือนับกลุ่มที่ผู้จัดไม่ได้ยืนยัน

**D-02 (High) ผู้จัดใหม่ (`newOrg`) นับโดยไม่ตรวจเงื่อนไข "ผู้จัดใหม่" ของ §3** (T14)
Observation: `kcreate` เพิ่ม newOrg ทุกครั้งที่ `K.src` ถูกตั้ง ไม่ตรวจว่า pseudo id นี้เคยเป็นผู้จัด/สมาชิกกลุ่มอื่นแล้ว และไม่ dedupe `me` คนเดิม ผลคือ H และ K เพิ่มขึ้นจากการกด pov > สร้างกลุ่ม ซ้ำ ๆ ใน session เดียว (newOrg=2, H=0.11 จาก `me` คนเดียว)

**D-03 (High) K panel นับ participant session เป็นกลุ่ม** (T11, T12, T13)
Observation: `povstart` ทำ `M.groups++` และ `M.opened++` ผลคือ session ที่เป็น participant อย่างเดียวขึ้น groups=1, I=1.00 และเมื่อผู้ใช้ไปสร้างกลุ่มของตัวเอง ตัวหาร K (groups) รวมกลุ่มต้นทางที่ผู้จัดคือคนอื่นปนกับกลุ่มลูก ผลคือ K = newOrg ÷ (ทุกกลุ่มทุกรุ่น) ซึ่งไม่ใช่ "ผู้จัดใหม่ต่อกลุ่มหนึ่งกลุ่ม" ตาม §3 นอกจากนี้ opened ไม่ unique ตามที่ป้ายเขียน

**D-04 (High) ไม่มี `group_id` ใน event ของเพื่อน และ key ของโหวตไม่ตรง spec** (T02, T03)
`group_link_opened`, `group_joined`, `group_preference_set`, `group_vote_cast` ของเพื่อนใน organizer flow ไม่มี `group_id` ทั้งที่ ANL-002 AC1 และตาราง §1 ระบุ ส่วน `group_vote_cast` ใช้ key `member` แทน `member_pseudo_id` และ `group_created`/`group_decision_confirmed` ไม่มี pseudo id ของผู้จัด ทำให้เชื่อม "ผู้จัดใหม่ = member_pseudo_id ที่ group_created" (§3) ไม่ได้จาก event

**D-05 (Medium) กลุ่มที่ถูกทิ้งไม่มี event ปิด; ไม่มี extend/expire** (T16, T18, T17)
`pcta` ทิ้งกลุ่มที่กำลังเปิดอยู่โดยไม่ส่ง `group_cancelled`; ไม่มี UI/event `group_deadline_extended`, `group_expired`; `elapsed_ms` ของ cancelled เป็น 0 เมื่อยังไม่เริ่มโหวต ตัวหาร group completion (§3) จึงเอียงถ้าอิงจาก event เหล่านี้

**D-06 (Medium) Panel ไม่มี saturation, CI, ref_code และ `is_existing_kinnai_user` ถูก hardcode** (T19)
ถ้านำค่า K จาก panel ไปตีความ gate (K ≥ 1.2) จะขาด guardrail ที่ §3 กำหนด (R-011) ข้อนี้อาจถือเป็นขอบเขตของ prototype

**D-07 (Low)** `group_preference_set` ส่ง `cuisine_count:0`, ผู้จัดไม่ส่งเมื่อเลือกประเภท (T24); `group_result_shared channel:"copy"` ไม่สอดคล้องกับ invite (T23); group_id มาจากท้าย 4 หลักของ ms (T04)

## การเทียบนิยาม K panel กับ ANALYTICS_PLAN §3

| รายการ | §3 | Prototype | ตรง? |
|---|---|---|---|
| I | จำนวน `member_pseudo_id` ไม่ซ้ำที่เปิดลิงก์ต่อกลุ่ม | `opened ÷ groups` โดย opened = counter ของ event (รวม participant `me`, ไม่ dedupe) | บางส่วน |
| A | joined ÷ I | `joined ÷ opened` (Aom เปิดแต่ไม่ join ทำให้ A=0.80 ถูก) | ตรง (ในกลุ่มของผู้จัด) |
| H | ผู้ร่วมกลุ่มที่ภายหลังเป็นผู้จัดใหม่ ÷ joined | `newOrg ÷ joined` โดย newOrg = จำนวนครั้งที่ kcreate มาจาก pcta (ไม่ตรวจเงื่อนไข ไม่มีหน้าต่าง 14 วัน) | ไม่ตรง |
| K | I×A×H ต่อกลุ่ม | I×A×H คำนวณจาก total ซึ่งลดรูปเหลือ `newOrg ÷ groups` เสมอ | ตรงเชิงพีชคณิต แต่ groups ปนกลุ่มต้นทาง/กลุ่มลูก |
| Group TTY | confirmed − decision_start | ตรง และไม่รีเซ็ตเมื่อ restart (D-023) | ตรง |
| E2E guardrail | confirmed − group_created | แสดงใน meter ตรง; ไม่เป็น property | ตรง |

K ที่ทำให้เข้าใจผิดได้: (1) participant อย่างเดียวหรือ pov ซ้ำ ทำให้ groups/opened/joined เพิ่มโดยไม่มีผู้จัด; (2) กด pcta > kcreate ซ้ำ ทำให้ newOrg เพิ่มโดยไม่มีผู้จัดใหม่จริง; (3) กลุ่มที่เพิ่งสร้างและยังไม่มีเวลาให้ H เกิด (14 วัน, §3) ถูกรวมในตัวหารทันที ทำให้ K ต่ำกว่าจริง (hint ไม่เตือนข้อนี้); (4) เพื่อนจำลอง m1..m5 ใช้ id เดียวกันทุกกลุ่ม จึงนับ "ไม่ซ้ำ" ข้ามกลุ่มไม่ได้ (ในโลกจริงเป็นคนละคน)

## Spec gaps / ambiguities

- ANALYTICS_PLAN §1 ไม่ระบุว่า participant view ควรส่ง event ผลลัพธ์ชื่ออะไร (`group_decision_confirmed` ถูกกำหนดให้เป็นของผู้จัด)
- `group_created` ไม่ระบุ `member_pseudo_id` ของผู้จัด ทั้งที่ §3 นิยาม "ผู้จัดใหม่" ด้วย pseudo id นี้ (ข้อความร่วมบอกว่า event กลุ่มมี `member_pseudo_id` แต่ตารางไม่ระบุ)
- `group_vote_closed.votes` ไม่ระบุรูปแบบ (prototype ส่งเป็น tally ต่อร้าน), `group_result_shared.channel` ไม่ระบุค่า
- I นับ unique ต่อกลุ่ม แต่ A และ H ใน §3 ไม่ระบุว่ารวมข้ามกลุ่มอย่างไร (pooled หรือเฉลี่ยต่อกลุ่ม) ผลต่างกันเมื่อขนาดกลุ่มไม่เท่ากัน
- ไม่ระบุว่าสมาชิกเข้ากลุ่มหลัง `group_decision_start` ได้หรือไม่ และนับใน abstained หรือไม่ (T25)
- ไม่ระบุว่าผู้จัดเลือกประเภทอาหารของตนเองต้องส่ง `group_preference_set` หรือไม่
- ไม่ระบุวิธีนับ "กลุ่มต้นทางที่ผู้จัดเป็นคนนอก" เมื่อ participant เริ่มจัดเอง (ตัวหาร K) และ group_id ของต้นทาง

## Suggestions (ความเห็น แยกจากข้อสังเกต)

1. เปลี่ยน event ใน participant view เป็นชื่ออื่น (เช่น `group_result_viewed`) และใช้ id ของกลุ่มจำลองที่ไม่ซ้ำ แทน `g_pov`
2. เก็บ Set ของ `member_pseudo_id` ที่เปิดลิงก์/เป็นผู้จัด แล้วคำนวณ opened และ newOrg จาก Set (dedupe และตรวจ "เคยเป็นผู้จัด/สมาชิกมาก่อน")
3. ไม่นับ participant session ใน `M.groups`; ตัวหารของ K ควรเป็นเฉพาะกลุ่มที่ผู้จัดสร้าง (group_created) และแยกกลุ่มต้นทาง/กลุ่มลูกชัดเจน
4. ใส่ `group_id` และ `member_pseudo_id` ในทุก event Kampai (ใช้ key เดียว) และเพิ่ม `member_pseudo_id` ใน `group_created`/`group_decision_confirmed`
5. ส่ง `group_cancelled` เมื่อ `pcta` หรือการนำทางทิ้งกลุ่ม; เพิ่ม `group_expired`/ปุ่มขยายเวลาถ้าต้องการสาธิตตาม §1
6. แสดง saturation, จำนวนกลุ่มที่ใช้, หมายเหตุ "ยังวัด H ไม่ครบ (14 วัน)" และข้อจำกัด A-010 ใน K panel หรือใส่ป้ายว่าเป็นตัวอย่างโครงสูตรเท่านั้น (hint มีส่วนนี้อยู่บางส่วนแล้ว)
7. ขยาย cap ของ log หรือเพิ่มปุ่ม export เพื่อให้รีวิวครบทั้ง flow
