# UAT-02 Tie handling (D-023) — รายงานผลทดสอบ

ผู้ทดสอบ: UAT agent · เป้าหมาย: `prototype/index.html` · เครื่องมือ: Playwright (desktop 1280x1000, Pixel 7), ใช้ `page.clock` เร่งเวลาเพื่อทดสอบ timer 5 นาทีจริง ไม่ใช่เฉพาะ `skiptie`
สคริปต์: `02-lib.js`, `02-probe.js`, `02-main.js`, `02-b.js`, `02-m*.js` · ผลดิบ: `02-b-out.txt` · ภาพ: `02-t1-th.png`, `02-t1-en.png`, `02-t2-th.png`, `02-n5.png`, `02-m3-bottom.png`
หมายเหตุ: ตัวแปร `K` อยู่ใน IIFE ตรวจ state ไม่ได้โดยตรง จึงอนุมานจาก DOM และ event log เท่านั้น

## ตารางผลทดสอบ

| ID | Test | Steps | Expected (spec) | Actual | Verdict | Severity | Evidence |
|---|---|---|---|---|---|---|---|
| T1 | ข้อความ banner เตือนผู้จัด (TH/EN) | สร้างกลุ่ม > เริ่มโหวต > โหวตร้านสุดท้าย > kclose | เตือนผู้จัดบนหน้าจอพร้อมตัวนับ 5 นาที (GRP-002 ข้อ 7, D-023) | TH: "เตือนผู้จัด: คะแนนเท่ากัน ทุกคนกำลังรอคุณเลือก / เลือกภายใน 4:59 ถ้าไม่เลือก กลุ่มจะปิดโดยไม่มีผลและเริ่มโหวตใหม่ได้" EN: "Reminder: tied vote. Everyone is waiting for you to choose. Choose within 4:56 or the group closes with no result and you can vote again." แสดงร้านที่เสมอ (2 ร้าน) + ปุ่ม kpick + "เริ่มโหวตใหม่" | PASS | - | 02-t1-th.png, 02-t1-en.png, 02-main.js T1 |
| T2 | ตัวนับ 5:00 ลดลงจริง | อ่าน `#cdTie` ที่เวลาจริง 0s และ +3.1s; เร่งเวลา 298s | ลดลงทีละวินาที, ถึง 0:00 ที่ 5 นาที | 4:59 -> 4:56 (+3.1s); ที่ +298s = 0:02 | PASS | - | 02-main.js T1; 02-b-out N1 |
| T3 | หมดเวลาตามธรรมชาติ (ไม่ใช้ skiptie) | เร่งเวลา +300.5s | ปิดโดยไม่มีผล (D-023) | ที่ +300.5s แสดง "กลุ่มปิดโดยไม่มีผล" ปุ่มเหลือ kback + kreset; event `group_closed_no_result {"group_id":"g..","reason":"tie_unresolved"}` ยิง 1 ครั้ง ไม่ยิงซ้ำหลังผ่านไปอีก 10 นาที | PASS | - | 02-b-out N1 |
| T4 | skiptie -> หน้า no-result | กด skiptie | ข้อความปิดโดยไม่มีผล ทุกคนเห็น | TH: "กลุ่มปิดโดยไม่มีผล / คะแนนเท่ากันและผู้จัดไม่ได้เลือกภายใน 5 นาที ทุกคนในกลุ่มเห็นข้อความนี้" EN: "Group closed with no result / The vote was tied and the organizer did not choose within 5 minutes. Everyone in the group sees this." + ปุ่ม "เริ่มโหวตใหม่" | PASS (ผู้จัด) | - | 02-t2-th.png |
| T5 | kback: โหวต/ผู้ชนะ reset, Group TTY ไม่ reset | ปิดโดยไม่มีผล > kback; อ่าน `#grpT`, event | D-023: นาฬิกา TTY ไม่รีเซ็ต; ไม่เกิด group_decision_start ใหม่ | โหวตกลับเป็น 0 แล้วเพื่อนโหวตใหม่ (Voted 3 of 5), vote timer 4:59; `#grpT` 0:12 -> 0:12 หลัง kback (และ 15:03 หลังรอ 15 นาทีแล้ว restart แสดงว่านับต่อ); `group_decision_start` ยังมี 1 ครั้ง; `group_vote_restarted {"group_id"}` | PASS | - | 02-main.js T3; 02-b-out N2 |
| T6 | นาฬิกา TTY เดินระหว่างอยู่ในสถานะ no-result | อ่าน `#grpT` ขณะ no-result | ตาม D-023 ไม่รีเซ็ต (ไม่ได้ระบุว่าหยุด) | เดินต่อ 0:10 -> 0:12 | PASS | - | 02-main.js T16 |
| T7 | เลือกผู้ชนะก่อนหมดเวลา | tie > รอ 4:00 > kpick > เร่ง +70s | deadline ถูกล้าง ไม่มี no-result ตามมา | `#cdTie` หายไป, ปุ่มเหลือ kconfirm/kback/kreset, `group_closed_no_result`=0, `group_tie_broken {"group_id","by":"organizer"}` 1 ครั้ง; kconfirm ได้ `tie_broken_by_organizer:true` | PASS | - | 02-b-out P1; 02-main T4/T3b |
| T8 | สลับ Solo/Me แล้วกลับระหว่างนับถอยหลัง | tie > ไป Solo 3s > กลับ Kampai; ไป Me แล้วกลับ | state และ timer คงอยู่ | banner ยังอยู่ ตัวนับ 4:56 -> 4:53 (นับต่อระหว่างอยู่แท็บอื่น) ไม่ reset | PASS | - | 02-main.js T5 |
| T9 | tie ครั้งที่สองหลัง restart | kback > เพื่อนโหวตใหม่อัตโนมัติ > ผู้จัดโหวตร้านสุดท้าย > kclose | reminder + deadline ใหม่ 5:00 | banner เดิมกลับมา cd 4:59; `group_tie_reminder_shown` 2 ครั้ง, `group_vote_closed` 2 ครั้ง; หมดเวลารอบสอง `group_closed_no_result` ครั้งที่ 2 ปกติ; vote deadline 5 นาทีปิดอัตโนมัติ (`closed_by:deadline`) เข้า tie ได้ | PASS | - | 02-b-out N3/N4 |
| T10 | stale timer หลัง kreset | tie > 60s > kreset > สร้างกลุ่มใหม่ > รอ 400s; และ kreset หลังหมดเวลา +10 นาที | ไม่มี no-result ผี | `group_cancelled {at_step:3}` ยิงถูก, ไม่มี `group_closed_no_result` เพิ่ม (=0 กลุ่มใหม่, =2 เดิม) | PASS | - | 02-b-out S1, N5 |
| T11 | stale timer หลังกดเลือก (kpick) | ดู T7 | ไม่มี event ตกค้าง | ไม่พบ | PASS | - | T7 |
| T12 | stale timer ของเพื่อน (kSchedule) หลัง kback เร็ว | โหวต 0.95s หลังเริ่ม > kclose (เสมอ 1-1) > kback ทันที | แต่ละรอบเพื่อนโหวตครั้งเดียว | `group_vote_cast` ของ synthetic_2 และ synthetic_3 ซ้ำ 2 ครั้ง (timer รอบแรกยังยิงในรอบสอง เพราะ `K.run` ไม่เปลี่ยนตอน kback และเช็กเพียง `K.step===2`) | FAIL | Low | 02-b-out X1 |
| T13 | สมาชิกอื่นเห็นอะไรตอน tie / no-result | ดูมุมมองเพื่อน (`povstart`) ขณะผู้จัดอยู่ในสถานะ tie; ทำ flow pov ตั้งแต่ pjoin ถึง result | spec: แจ้งทุกคนว่ากำลังรอผู้จัด และเมื่อหมดเวลาทุกคนเห็นข้อความ (GRP-002 ข้อ 7, DESIGN_SPEC) | มุมมองเพื่อนเป็นกลุ่มสมมติ "ข้าวเที่ยงทีม Ops / ผู้จัด: พี่หมู / เหลือเวลา 4:30" ไม่เชื่อมกับกลุ่มของผู้จัด; ไม่มีข้อความ "รอผู้จัด" หรือ "ปิดโดยไม่มีผล" ฝั่งผู้ร่วมกลุ่มเลย (regex ไม่พบคำ tie/เสมอ/ไม่มีผล/รอผู้จัด) | FAIL (ส่วนที่เป็น UX ต้นแบบ) / UNKNOWN (ส่วนเรียลไทม์เพราะไม่มี backend) | Medium | 02-b-out V1, V2 |
| T14 | ผู้ร่วมกลุ่มเจอ tie ใน flow pov | pvote ร้านสุดท้าย รอ 2.5s | D-003/D-023: ผู้จัดเลือกเอง ผู้ร่วมกลุ่มรอ | หลัง 2.5s ขึ้น "กลุ่มได้ร้านแล้ว ... คะแนนเท่ากัน ผู้จัดเลือกให้" ทันที (เลือกด้วยคะแนนรีวิวสูงสุดในโค้ด) ไม่มีผู้จัดเลือกจริง | FAIL (ข้อความไม่ตรงพฤติกรรม) | Low-Medium | 02-b-out V2; code `pvote` |
| T15 | Event log: properties | ดู log ทุกชนิด | ANALYTICS_PLAN: tie_reminder `group_id`; no_result `group_id`, `reason:tie_unresolved`; restarted `group_id`; tie_broken `group_id`, `by:organizer` | ตรงทั้งสี่ event; `group_vote_cast` ของเพื่อนไม่มี `group_id` และใช้ `member` แทน `member_pseudo_id` (นอก scope แต่พบ) | PASS (4 event) | Low (vote_cast) | 02-b-out, 02-probe.js |
| T16 | tie หลัง reload หน้า | tie > reload | spec edge: ผู้จัดกลับมาเห็นคำเตือนและเวลาที่เหลือ | กลับไปหน้าแรก state หาย (ไม่มี backend) | UNKNOWN (ข้อจำกัดที่ทราบ) | - | 02-b-out RL |
| T17 | การกด "เริ่มโหวตใหม่" ระหว่างนับถอยหลัง (ก่อนหมดเวลา) | กด "Vote again" ใน banner | spec พูดถึง restart หลังปิดโดยไม่มีผล | ทำได้ทันที ยิงแค่ `group_vote_restarted` โดยไม่มี event บอกว่ายกเลิกการรอ/ไม่มีผลไม่ถูกบันทึก | PASS (พฤติกรรมใช้ได้) / ช่องว่าง spec | Low | 02-t1-th.png |
| T18 | มือถือ Pixel 7: ปุ่มโหวตร้านสุดท้าย (ใช้บังคับ tie) | เลื่อนสุดหน้าโหวต แล้ว hit-test ปุ่ม `kvote` ร้านที่ 4 | แตะได้ | ปุ่มร้านที่ 4 ถูก sticky CTA "ปิดโหวตและสรุปผล" ทับ (`elementFromPoint` = kclose 4 จาก 5 จุด); Playwright `tap` timeout เพราะ CTA/tabbar intercept เป็นรอบ ๆ ในหน้าที่เลื่อนจนสุด | FAIL (ต้องยืนยันซ้ำบนเครื่องจริง) | Medium | 02-m.js, 02-m3.js, 02-m3-bottom.png |
| T19 | ความชัดเจนถ้อยคำ | อ่าน TH/EN | อ่านเข้าใจ | ดู Observations ข้างล่าง | PASS (มีข้อเสนอ) | Low | - |
| T20 | Stepper ระหว่าง tie | ดู 02-t1-en.png | ขั้น "3 Vote" | ไฮไลต์ "4 Confirm" ระหว่างรอผู้จัดเลือก ทั้งที่ยังไม่ confirm | PASS/ข้อสังเกต | Low | 02-t1-en.png |

สรุป: PASS 13 · FAIL 4 (T12, T13, T14, T18) · UNKNOWN 1 (T16) (T13 มีส่วน UNKNOWN เรื่องเรียลไทม์)

## Defects (เรียงลำดับ)

1. **[Medium] ผู้ร่วมกลุ่มไม่เห็นสถานะ tie / รอผู้จัด / ปิดโดยไม่มีผล** (T13) — GRP-002 ข้อ 7 และ DESIGN_SPEC บรรทัด 51 ระบุว่า "ทุกคนเห็นข้อความ" มุมมองเพื่อนในต้นแบบเป็นกลุ่มสมมติแยกต่างหากและไม่มี state นี้ ขณะที่ข้อความฝั่งผู้จัดอ้างว่า "ทุกคนในกลุ่มเห็นข้อความนี้" ซึ่งต้นแบบพิสูจน์ไม่ได้ ผู้ทดสอบ/ผู้บริหารที่ดูต้นแบบอาจเข้าใจว่าทำแล้ว
2. **[Medium] ปุ่มโหวตร้านสุดท้ายถูก sticky CTA ทับบน Pixel 7** (T18) — ทำให้ขั้นตอน "โหวตร้านสุดท้ายเพื่อให้เสมอ" ที่ต้นแบบแนะนำบนหน้าจอทำไม่ได้บนมือถือ (พบ hit-test ที่ปุ่มร้านที่ 4 ตกอยู่ใต้ปุ่ม kclose) ควรยืนยันบนเครื่องจริงและทดสอบ iPhone 14 เพิ่ม ซึ่งผมไม่ได้ครบ
3. **[Low-Medium] มุมมองเพื่อนตัดสิน tie เองทันทีและข้อความว่า "ผู้จัดเลือกให้"** (T14) — ขัดกับ D-003/D-023 ในเชิงข้อความ แม้เป็นการจำลอง
4. **[Low] timer โหวตของเพื่อนรอบก่อนยิงซ้ำหลัง kback เร็ว** (T12) — event `group_vote_cast` ซ้ำเกินจริง ผลต่อ analytics (participation / vote counts) ถ้า logic นี้ถูกยกไปใช้จริง

## Spec gaps / ambiguities

- Tie rate = กลุ่มที่ tie ÷ กลุ่มที่ปิดโหวต: restart แล้วปิดโหวตซ้ำจะนับ `group_vote_closed` หลายรอบต่อ group_id ไม่ระบุว่านับต่อกลุ่มหรือต่อรอบ และ `group_vote_restarted` ไม่มี property บอกรอบที่ (round) หรือเหตุผล (no_result vs ก่อนหมดเวลา)
- spec ไม่ระบุว่าผู้จัดกด "เริ่มโหวตใหม่" ได้ก่อนหมดเวลา 5 นาทีหรือไม่ (ต้นแบบอนุญาต) และไม่มี event แยกว่าผู้จัดทิ้งการรอ
- หลัง restart เพื่อนจำลองโหวตเหมือนเดิม จึงเกิด tie ซ้ำง่าย spec ไม่บอกว่าควรให้เปลี่ยนเสียงหรือรูปแบบการแก้ tie (เช่น ตัดร้านที่ไม่ได้เสมอออก)
- จำนวนครั้งที่ restart ได้ไม่จำกัด (ทดสอบ 2 รอบ ไม่มี cap) และ vote deadline ใหม่ 5 นาทีทุกรอบ ไม่ได้ระบุเพดาน
- Group TTY ที่เกิน 5 นาทีจากการรอ tie จะทำให้ `within_5min:false` (พบ 6:17) ควรชัดว่าต้องการให้เป็นแบบนี้ (ตาม D-023 ใช่) แต่ผู้บริหารควรรู้ว่า tie ลด KPI โดยธรรมชาติ
- พฤติกรรมเมื่อผู้จัดปิดหน้า/กลับมาไม่มีให้ทดสอบ (ไม่มี backend)

## Observations (ข้อเท็จจริง) แยกจาก Suggestions (ความเห็น)

Observations
- ข้อความ TH/EN อ่านเข้าใจ แต่ no-result บอกว่า "ผู้จัดไม่ได้เลือกภายใน 5 นาที" ในมุมมองของผู้จัดเอง (บุรุษที่สามกับคนที่กำลังอ่านอยู่), และหน้า no-result มีเพียงปุ่ม "เริ่มโหวตใหม่" กับ "ยกเลิกนัดนี้"
- หน้า tie ไม่แสดงจำนวนเสียงของร้านที่เสมอ และ stepper ไฮไลต์ขั้น "4 ยืนยัน"
- Timer ใช้ timestamp (`Date.now`) ไม่ใช่ interval ที่สะสม จึงเดินต่อแม้สลับแท็บ

Suggestions (ความเห็น)
- เพิ่มข้อความฝั่งเพื่อนใน pov mode: "กำลังรอผู้จัดเลือก (4:30)" และ "กลุ่มปิดโดยไม่มีผล ผู้จัดกำลังเริ่มโหวตใหม่" เพื่อสาธิตกฎ D-023
- ในหน้า tie แสดงคะแนน "2-2" ของร้านที่เสมอ และตั้ง stepper เป็นขั้น 3
- แยก event restart ตามสาเหตุ (`after_no_result` / `before_timeout`) และเพิ่ม `round`
- เปลี่ยนค่า `K.run` (หรือ token ต่อรอบ) ตอน kback เพื่อยกเลิก timer รอบเก่า
- เปลี่ยนข้อความ no-result สำหรับผู้จัดให้เป็นบุรุษที่สอง เช่น "คุณยังไม่ได้เลือกภายใน 5 นาที"
- ทำให้ปุ่มสุดท้ายของลิสต์ไม่ถูก sticky CTA ทับ (padding-bottom ของเนื้อหาให้เท่าความสูง CTA)
