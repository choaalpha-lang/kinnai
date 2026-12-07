# UAT-03 Deadline, quorum, abstain (Kampai prototype)

ผู้ทดสอบ: UAT agent · เป้าหมาย: `file:///home/user/kinnai/prototype/index.html` · Playwright chromium, desktop 1280x1000 (T13 ใช้ Pixel 7)
สคริปต์: `uat/03-run.js`, `uat/03-run2.js` (prefix 03-) · screenshot: `03-t2.png`, `03-t3a.png`, `03-t3b.png`, `03-t5.png`, `03-t10.png`, `03-t13.png`
ไม่ได้แก้ไฟล์ใด ๆ ใน /home/user/kinnai. เวลาใน log (+Ns) คือเวลาตั้งแต่เปิดหน้า ไม่ใช่เวลาตั้งแต่ event ก่อนหน้า

## ผลการทดสอบ

| ID | Test | Steps | Expected (spec) | Actual | Verdict | Severity | Evidence |
|---|---|---|---|---|---|---|---|
| T1 | kstart ปิดอยู่ก่อนมีเพื่อนตอบ | kcreate แล้วเช็ก `kstart` ที่ 0.1s และ 1.1s | ต้องมีผู้ตอบรวมผู้จัด >=2 (GRP-002 ข้อ 3, A-004) | 0.1s `disabled=true`; 1.1s (Mint ตอบแล้ว) `disabled=false` | PASS | - | 03-run.js T1 |
| T2 | kstart ปิดเมื่อผู้จัดเอา cuisine ออกหมด | รอ 4.2s, กด chip `kmy` ที่เลือกอยู่ (noodle) ออก | ปุ่มปิด (ผู้จัดต้องตอบความชอบ; โค้ดผูก `K.my.length`) | `aria-pressed` เลือก 0 ชิป, `kstart disabled=true`. (รอบแรกใน 03-run.js ผมตรวจ class ผิด จึงเห็น enabled: เป็น error ของสคริปต์ ไม่ใช่ defect, รอบ 03-run2.js ยืนยันแล้ว) ข้อสังเกต: ไม่มีข้อความบอกเหตุผลที่ปุ่มปิด | PASS | Low (UX) | 03-run2.js T2, 03-t2.png |
| T3 | kclose ปิดเมื่อเสียง <2 | kstart แล้วเช็ก `kclose`; ผู้จัดโหวต 1 เสียงแล้วเช็กอีกครั้ง | ปิดโหวตต้องมี >=2 เสียง (A-004) | disabled ทั้งตอน 0 เสียงและ 1 เสียง; enabled เมื่อเพื่อนโหวตจนครบ 2 (T6 @2s) | PASS | - | T3, T6, T11 |
| T4 | skipvote ทันทีหลัง kstart (0 เสียง) | kstart -> skipvote | ถึงเวลาแต่เสียง <2: ไม่ปิดอัตโนมัติ, แจ้งผู้จัดให้ขยายหรือยกเลิก, บันทึก `group_deadline_reached_below_quorum` (GRP-005 ข้อ 3, ANALYTICS) | แสดง notice "ถึงเวลาแล้วแต่มีเสียงน้อยกว่า 2 จึงไม่ปิดอัตโนมัติ ขยายเวลาหรือยกเลิกได้", ตัวนับค้างที่ 0:00, `kclose` ยัง disabled, event `{"voices":0}` ยิง 1 ครั้ง | PASS (ที่จุดนี้) | - | 03-t3a.png, log `+4.8s group_deadline_reached_below_quorum {"voices":0}` |
| T5 | หลัง warning แล้วเพื่อนโหวตตามมา | ต่อจาก T4 รอเพื่อนโหวต (0.9s/คน) | ตามคำว่า "ไม่ปิดอัตโนมัติ" ควรค้างรอผู้จัดตัดสินใจ (ขยาย/ยกเลิก) | พอเสียงถึง 2 (synthetic_2 ที่ +6.5s) ระบบ **ปิดโหวตเอง** ทันทีด้วย `closed_by:"deadline"` ผลเสมอ (tie=true) แล้วขึ้น tie reminder. ผู้จัดไม่มีโอกาสตัดสินใจ ไม่มีการขยาย. กรณี T11 (ผู้จัดโหวต 1 + synthetic_1 โหวตหลัง warning) ก็ปิดอัตโนมัติทันทีที่เสียงที่ 2 มา | FAIL (ขัดกับถ้อยคำ GRP-005 ข้อ 3 อย่างน้อยกรณีตีความแบบเคร่ง) / UNKNOWN ว่าตั้งใจหรือไม่ | Medium | 03-t3b.png; log `+6.5s group_vote_closed {... "closed_by":"deadline"}` หลัง `+4.8s ..._below_quorum`; โค้ด `tick()` ไม่มี guard หลัง `dlWarn` |
| T6 | skipvote หลังมีเสียงพอ | kstart รอ 3.5s (เพื่อนโหวต 3) -> skipvote | ปิดอัตโนมัติ `closed_by=deadline` (GRP-002 ข้อ 6) | ปิดทันที, `closed_by:"deadline"`, votes {5:2,10:1}, tie=false, abstained=2 (5 สมาชิก - 3 โหวต) | PASS | - | 03-t5.png; log `+8.2s group_vote_closed {...,"abstained":2,"closed_by":"deadline"}` |
| T7 | การนับ abstain / members | ครบ 5 คนในห้อง; ผู้จัดโหวต + เพื่อน 3 = 4 โหวต -> kclose | members = ผู้จัด + ผู้ที่ join (Mint, Ton, Best, Fah) = 5; Fah งดออกเสียง; Aom ไม่ join ไม่นับ (D-004) | หัวข้อ "5 คนเข้าร่วมแล้ว", "โหวตแล้ว 4 จาก 5 คน", `abstained:1` ตรง; Aom แสดง "เปิดลิงก์แล้ว ยังไม่เข้าร่วม" และไม่ถูกนับ; หน้าจบแสดง "งดออกเสียง N คน" ตรงกับ event | PASS | - | T8 log, T14 `group_decision_confirmed ... "abstained":1` |
| T8 | ผู้จัดไม่โหวตเลย แต่เพื่อนโหวต 2 คน แล้วปิดเอง | kstart, ไม่โหวต, รอ 2s, kclose | เสียงรวม >=2 ปิดได้ (A-004 นับเสียงรวม ไม่ได้บังคับว่าต้องเป็นผู้จัด) | `kclose` disabled ที่ 1s (1 เสียง), enabled ที่ 2s (2 เสียง); ปิดสำเร็จ `closed_by:"organizer"`, abstained 3, tie=true | PASS | - | 03-run.js T6 |
| T9 | สมาชิก join หลังเริ่มโหวต | kstart ที่ ~1.1s (Mint คนเดียว) แล้วรอให้ Ton/Best/Fah join, ผู้จัดโหวต, kclose | spec ไม่ระบุ (UNKNOWN) | `group_decision_start.members=2` แต่ `group_vote_closed.abstained=3` (denominator 5) เพราะสมาชิกที่ join ระหว่างโหวตถูกนับเป็น abstain และ **ไม่ได้โหวตเลย** (โหวตอัตโนมัติเฉพาะคนที่เปิดลิงก์ตอน kstart). ตัวเลข members(start) กับ abstained(close) ไม่สอดคล้องกัน และ Participation rate ตาม ANALYTICS_PLAN อาจเพี้ยนตามจุดอ้างอิง | UNKNOWN (spec gap) | Low | log T9 `+1.7s decision_start members:2` vs `+4.9s vote_closed abstained:3` |
| T10 | Event properties `group_vote_closed` | ดู T5/T6/T8/T14 | `group_id`, `votes`, `tie`, `abstained`, `closed_by` ตาม ANALYTICS_PLAN | ครบ 5 ฟิลด์; `votes` เป็น map ร้าน->คะแนน (ไม่ใช่ตัวเลขจำนวนเสียงรวม) | PASS (ตีความ) | Low | `votes:{"5":2,"6":0,"7":0,"10":1}` |
| T11 | Event properties `group_deadline_reached_below_quorum` | T4/T11 | `group_id`, `voices` | มีเฉพาะ `voices` **ไม่มี `group_id`**; `voices` ถูกต้อง (0 และ 1). ยิงครั้งเดียวต่อรอบโหวต (flag `dlWarn`) | FAIL | Low | `{"voices":0}`, `{"voices":1}` |
| T12 | `closed_by` ครบ 2 ค่า | ปิดด้วย kclose / skipvote | organizer / deadline | ได้ทั้งสองค่าถูกต้อง. ข้อสังเกต: กรณี T5 ที่ปิดเพราะเสียงมาครบหลัง deadline ผ่านไปแล้ว ถูกบันทึกเป็น `deadline` (สอดคล้องโค้ดแต่ไม่ได้ระบุใน spec) | PASS | - | log T5/T6 |
| T13 | Group TTY vs end-to-end time | รอ 4.2s หลัง create, kstart, โหวต, kconfirm | TTY = confirmed - decision_start; e2e = confirmed - created แยกกัน (A-012) | หน้าจบ: Group Time to Yes 0:04, รวมตั้งแต่สร้างกลุ่ม 0:11 (T10) / 0:05 vs 0:09 (T5): ค่าต่างกันตรงตามที่คาด. Event `time_to_yes_ms:3878`, `within_5min:true`. คอนโซลแสดง TTY 0:03 และ "นับจากสร้างกลุ่ม 0:08". **`group_decision_confirmed` ไม่มี e2e property** (spec ก็ไม่ได้กำหนด property นี้ จึงเป็นเพียงข้อสังเกต) | PASS | Low | 03-t10.png; T14 log |
| T14 | ตัวนับเวลาถอยหลัง | ดู `#cdVote` | แสดงเมื่อเหลือ <1 นาที (GRP-005 ข้อ 2) | แสดงตลอดเวลาตั้งแต่ 4:59 (superset ของ spec); ค้างที่ 0:00 เมื่อ warning; แสดงใน viewport Pixel 7 ด้วย | PASS (เกิน spec) | Low | T13 phone `4:59`, 03-t13.png. ไม่ได้รอจริง 5 นาทีเพื่อดูการปิดจากนาฬิกาจริง: UNKNOWN |
| T15 | ปุ่ม "ขยายเวลา" | หลัง warning ดูปุ่มที่กดได้ | spec: ขยายเวลายัง "ไม่อยู่ในต้นแบบ" (GRP-005 ข้อ 4) | ไม่มีปุ่มขยาย/ยกเลิกใน notice; ข้อความ TH บอกว่า "ขยายเวลาหรือยกเลิกได้" ทั้งที่ขยายไม่ได้ (ยกเลิกทำได้ผ่านลิงก์ "ยกเลิกนัดนี้" -> `group_cancelled at_step:2`) ข้อความ EN ไม่พูดถึงการขยาย ไม่สอดคล้องกับ TH | FAIL (ข้อความล้ำหน้าฟีเจอร์) | Low | log T12 `group_cancelled`; โค้ด `K.dlWarn` notice |
| T16 | skipvote นอก step โหวต | skipvote ที่ step 1 | ไม่มีผล | ไม่มีผล ไม่มี event | PASS | - | T16 |
| T17 | เวลา auto-close จริง 5 นาที, deadline เมื่อผู้จัดปิดหน้า | - | ปิดตามนาฬิกา 5 นาที | ไม่ได้รอจริง (ใช้ skipvote จำลอง) | UNKNOWN | - | - |
| T18 | `group_deadline_extended`, ปรับเวลา 2-15 นาที (GRP-005 ข้อ 1) | หา UI | ปรับ/ขยายได้ | ไม่มี UI (spec ระบุว่า extend ยังไม่อยู่ในต้นแบบ; การปรับ 2-15 นาทีไม่ได้ระบุ) | UNKNOWN (ไม่มีในต้นแบบ) | - | - |

สรุปนับ: PASS 11 · FAIL 3 (T5, T11, T15) · UNKNOWN 4 (T9, T17, T18 รวมส่วนของ T14)

## Defects (เรียงตามความสำคัญ)

1. **D1 (Medium) หลังขึ้น below-quorum warning ระบบยังปิดอัตโนมัติเมื่อเสียงครบ 2** (T5). สังเกตจาก log: `group_deadline_reached_below_quorum` ที่ +4.8s ตามด้วย `group_vote_closed closed_by:deadline` ที่ +5.6s/+6.5s โดยผู้จัดไม่ได้ทำอะไร. GRP-005 ข้อ 3 เขียนว่า "ไม่ปิดอัตโนมัติ แจ้งผู้จัด" และ notice ในแอปก็พูดว่า "ไม่ปิดอัตโนมัติ" แต่เส้นทางจริงคือปิดทันทีที่เสียงที่ 2 มาถึงและอาจได้ผลเสมอโดยผู้จัดไม่ทันตั้งตัว. ผลข้างเคียง: `closed_by=deadline` ติดกับเหตุการณ์ที่เกิดหลัง deadline นาน ๆ. (สาเหตุในโค้ด: `tick()` ตรวจ `now>=K.deadline` ทุกรอบ และ `kVoted()>=2` ผ่านเมื่อมีเสียงใหม่; ผมไม่ได้แก้ไฟล์ แค่ระบุ)
2. **D2 (Low) event `group_deadline_reached_below_quorum` ขาด `group_id`** ตามตาราง ANALYTICS_PLAN §1 (T11). event `group_vote_cast` ของเพื่อนจำลองก็ไม่มี group_id (สังเกตจาก log; อยู่นอก scope หลัก).
3. **D3 (Low) notice บอกว่า "ขยายเวลาหรือยกเลิกได้" แต่ไม่มีปุ่มขยาย/ยกเลิกใน notice** และ TH/EN ไม่ตรงกัน (T15).

## Spec gaps / ambiguities

- GRP-005 ข้อ 3 ไม่บอกว่าหลังแจ้ง below-quorum แล้ว ถ้าเสียงมาครบภายหลัง ให้ปิดอัตโนมัติ, รอผู้จัดกดปิด, หรือเริ่มนับ deadline ใหม่. ผู้เขียน spec ควรตัดสิน และระบุค่า `closed_by` สำหรับกรณีนี้.
- "ไม่ปิดอัตโนมัติ" กับ "เปิดให้ผู้จัดขยายเวลา" แต่ extend ไม่อยู่ในต้นแบบ: ผู้จัดไม่มีทางเลือกอื่นนอกจากรอหรือยกเลิกทั้งนัด.
- สมาชิกที่ join หลัง `group_decision_start` นับเป็นสมาชิก (abstained denominator) หรือไม่? `members` ใน decision_start ไม่ถูกอัปเดต. spec ไม่ได้กำหนดว่าปิดการรับสมาชิกเมื่อเริ่มโหวต (T9).
- ANALYTICS `votes` ใน `group_vote_closed` ไม่ได้ระบุชนิด (จำนวนรวม หรือ map รายร้าน). ต้นแบบส่ง map.
- ไม่ชัดว่า "เสียงรวม" ใน GRP-005 นับเฉพาะโหวต (ต้นแบบนับโหวตจริง) หรือนับผู้ตอบความชอบด้วย (GRP-002 ข้อ 3 นับ "ผู้ตอบ"). สองข้อใช้คำต่างกันแต่ A-004 ใช้ "เสียง".
- spec ไม่ระบุว่าเวลาเริ่มต้นของ deadline ใน `kback` (เริ่มโหวตใหม่) นับ 5 นาทีใหม่ ซึ่งต้นแบบทำ (reset deadline = now + 5 นาที) ขณะที่ TTY ไม่ reset (สอดคล้อง D-023) - ไม่ขัดแย้ง แต่ spec ควรระบุ.
- `group_decision_confirmed` ไม่มี property e2e แม้ A-012 ให้เก็บ e2e เป็น guardrail (คำนวณได้จาก created แต่ต้อง join ด้วย group_id).

## Suggestions (ความเห็น แยกจากข้อสังเกตด้านบน)

- เมื่อ `dlWarn` เป็นจริง ควรหยุด auto-close และให้ผู้จัดกด "ปิดโหวต" เอง (ปุ่ม kclose จะ enable เมื่อ >=2) หรือตัดสินใจให้ชัดใน spec แล้วปรับข้อความให้ตรง.
- เพิ่ม group_id ใน event below-quorum; เพิ่ม property เช่น `members` ใน `group_vote_closed` เพื่อให้ participation rate คำนวณได้โดยไม่ต้อง join.
- เมื่อ kstart ปิดอยู่ ให้มี helper text บอกเหตุผล (ยังไม่มีเพื่อนตอบ / ยังไม่ได้เลือกแนวอาหาร).
- ข้อความ notice ในโหมด TH ควรไม่พูดถึงฟีเจอร์ขยายเวลาจนกว่าจะมี.
- ควรเพิ่มการทดสอบที่รอจริง 5 นาที (หรือ mock clock) เพื่อยืนยัน deadline จริงที่ไม่ใช่ skipvote.
