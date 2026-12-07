# UAT-09 Robustness, edge cases และ abuse (Kampai)

ผู้ทดสอบ: UAT agent 09 · เป้าหมาย `prototype/index.html` · Playwright chromium 1.63 · วันที่ 2026-12-07
ข้อจำกัดของวิธีทดสอบ: IIFE ปิดตัวแปรภายใน จึงใช้สำเนาอ่านอย่างเดียว `09-instr/index.html` ที่เพิ่มเฉพาะ `window.__T` getter สำหรับอ่าน state (ไม่แก้ไฟล์ใน /home/user/kinnai) พฤติกรรมอื่นเหมือนต้นฉบับ ทุก script อยู่ในโฟลเดอร์ `uat/` ขึ้นต้น `09-` (lib: `09-lib.js`)
Known limits (ไม่นับเป็น defect): เพื่อนจำลอง, ลิงก์ปลอม, ไม่มี backend/realtime/push

## ตารางผลทดสอบ

| ID | Test | Steps | Expected (spec) | Actual | Verdict | Severity | Evidence |
|---|---|---|---|---|---|---|---|
| R01 | แตะรัว 3 ครั้งที่ kcreate | mouse.click 3 ครั้งพิกัดเดียวกันบนปุ่ม | สร้างกลุ่มเดียว (GRP-002 edge: ผู้ใช้กดซ้ำเร็ว ๆ idempotent) | `group_created`=1, `group_joined`=4, M.groups=1, ไม่มี event แปลกปลอมจากการแตะครั้งที่ 2-3 (DOM เปลี่ยนทันที) | PASS | - | `09-a-rapid.js` A1 |
| R02 | แตะรัว kstart x3 | 3 คลิกที่ตำแหน่งเดียว | เริ่มโหวตครั้งเดียว ไม่เผลอโหวต | `group_decision_start`=1, organizer ไม่ได้โหวตโดยไม่ตั้งใจ | PASS | - | A2 |
| R03 | แตะรัว kvote ร้านเดียว x3 | 3 คลิกที่ปุ่มเดียวกัน | เสียงเดียว เปลี่ยนเสียงได้ (GRP-002 ข้อ 5, idempotent) | `K.mine` ถูกต้อง แต่มี event `group_vote_cast` 3 ชุด โดยชุดที่ 2-3 ถูกบันทึก `is_change:true` ทั้งที่ร้านเดิม | FAIL (analytics) | Low | A3 · ดู D-07 |
| R04 | แตะรัว kclose / kconfirm x3 | 3 คลิกพิกัดเดียวกัน | ปิดโหวตครั้งเดียว ยืนยันครั้งเดียว | `group_vote_closed`=1, `group_decision_confirmed`=1, P.groups=1 | PASS | - | A4, A5 |
| R05 | kpick x3 (tie) | แตะรัวที่ปุ่มเลือกร้านตอนเสมอ | ตัดสินครั้งเดียว | ไม่ได้ทดสอบแตะรัวโดยตรง (ปุ่มหายหลังคลิกแรก ตามโครงสร้างโค้ด `kpick` ตั้ง winner แล้ว render) | UNKNOWN | - | อ่านโค้ด `A.kpick` เท่านั้น |
| R06 | kreset กลางทาง แล้วสร้างกลุ่มใหม่ (join leak) | create → reset ที่ 1s → create ทันที รอ 6s | timer ของกลุ่มเก่าไม่รั่วเข้ากลุ่มใหม่ | กลุ่มใหม่ opened 5 / joined 4 / answered 3 ถูกต้อง (guard `K.run`) M.opened=6 มาจาก Mint ของกลุ่มเก่าที่เข้าก่อน reset จริง | PASS | - | `09-b-leak.js` B1 |
| R07 | kreset กลางโหวต แล้วกลุ่มใหม่ | start vote → reset ที่ 1.2s → กลุ่มใหม่ → start | โหวตจากกลุ่มเก่าไม่รั่ว | votes=3 ตรงกลุ่มใหม่ ไม่มี event ซ้ำ | PASS | - | B2 |
| R08 | kback แล้ว timer รอบเก่ารั่วเข้ารอบใหม่ | เริ่มโหวต โหวต ปิดที่ ~0.9s (เพื่อนโหวตแค่ 1 คน) แล้ว kback | รอบใหม่นับเฉพาะรอบใหม่ | `K.run` ไม่เปลี่ยนใน `kback` timer 1.8s/2.7s ของรอบเก่ายังยิงในรอบใหม่ ได้ `group_vote_cast` synthetic 10 ครั้ง (คาด 4) เพื่อนโหวตเร็วกว่ากำหนด | FAIL | Low-Medium | B3, D-07 |
| R09 | สร้าง/ยกเลิก 10 กลุ่มเร็ว ๆ | 10x (create, 150ms, reset) และ 10x (reset+create ไม่หน่วง) | ไม่ค้าง ไม่รั่ว | M.groups นับถูก (10, 21), กลุ่มสุดท้าย opened 5/joined 4, log ถูกตัดที่ 60, ไม่มี error | PASS | - | `09-g-many.js` |
| R10 | สลับภาษา TH/EN กลางโหวต | โหวตแล้ว lang=en | state คงเดิม ข้อความเปลี่ยน | step 2, mine คงเดิม, ข้อความเป็นอังกฤษ | PASS | - | `09-c-nav.js` C1 |
| R11 | สลับภาษากลางหน้าเสมอ | ทำเสมอแล้วเปลี่ยน EN | ตัวนับ 5 นาทีคงเดิม | ข้อความ reminder เป็นอังกฤษ ตัวนับต่อเนื่อง (4:59) | PASS | - | C4 |
| R12 | สลับแท็บ solo/me ระหว่างโหวต (รวมตัดสินใจ solo คั่น) แล้วกลับ | tab solo, go/pick, me, กลับ kampai | โหวตเดิมอยู่ | step 2, mine และ votes คงอยู่ | PASS | - | C2, C2b |
| R13 | เวลาปิดโหวต/หมดเวลา tie ตอนอยู่แท็บอื่น | skipvote/skiptie ขณะอยู่ solo | ระบบปิดตามเวลา (GRP-005) | กลับมาเจอผลปิดแล้ว / `noResult` ตามกติกา D-023 มี kback ให้เริ่มใหม่ | PASS | - | C3, C5 |
| R14 | เวลาจริง 5 นาที (fake clock) | clock.runFor 299s/301s | vote ปิดเองที่ 5:00 งดออกเสียงนับถูก; tie หมดเวลา 5:00 -> no result (D-023) | ผ่านทั้งคู่ abst=2 (Fah กับผู้จัด) | PASS | - | `09-k-stuck.js` K4, K5 |
| R15 | ปิดโหวต <2 เสียงเมื่อหมดเวลา (A-004) | start เร็ว + skipvote | ไม่ปิดอัตโนมัติ แจ้งผู้จัด (GRP-005 ข้อ 3) | ไม่ปิด แสดง notice, kclose disabled, มี kvote/kreset ไม่ติดตาย; ไม่มีปุ่ม "ขยายเวลา" (spec ข้อ 4 ระบุว่ายังไม่อยู่ในต้นแบบ) | PASS | - | K1 |
| R16 | โหลดหน้าใหม่กลางโหวต | reload ตอนโหวต | spec: "ผู้จัดกลับมาจัดการต่อได้ในเบราว์เซอร์เดิม" (GRP-002 Edge cases) | กลุ่มหายทั้งหมด กลับหน้าสร้างกลุ่ม step 0; มีแต่ prefs/ประวัติกลุ่มที่ยืนยันแล้วใน localStorage (`kinnai_proto_v3`) ไม่มีคำเตือนก่อนออก | FAIL (ต่อ spec; อาจเป็น known limit "ไม่มี backend") | Medium | `09-d-reload.js` D1, D2 · แยกเป็น UNKNOWN ว่าตั้งใจให้เป็น limit ของ prototype หรือไม่ |
| R17 | ปุ่ม Back ของเบราว์เซอร์ | สร้างกลุ่ม ไปแท็บ me แล้ว goBack | (spec ไม่ระบุ) | ไม่มี history entry ต่อแท็บ/ขั้น Back ออกจากแอปไป about:blank ทันที ไม่มี error | UNKNOWN | Low | D3 |
| R18 | ย่อ/ขยาย/หมุนหน้าจอระหว่างโหวต | 1280->390->844x390->320x568->1280 | state คงเดิม ไม่มี horizontal scroll | state/ตัวนับคงอยู่ ไม่มี overflowX ของ document (appmode สลับถูก) แต่ดู R30 เรื่อง scroll | PASS | - | `09-e-resize.js` |
| R19 | ชื่อนัดว่าง / ช่องว่างล้วน | ลบชื่อ แล้วสร้างกลุ่มจนจบ | ควรมีค่าเริ่มต้นหรือบล็อก (spec ไม่ระบุ) | อนุญาต: หัวข้อกลุ่มว่าง ข้อความแชร์ขึ้นต้นด้วยช่องว่าง/ว่าง | FAIL (validation) | Low | `09-f-names.js` empty, spaces |
| R20 | ชื่อยาว 40 ตัว (พิมพ์ 45) | keyboard.type 45 ตัว | ตัดที่ 40 | ตัดที่ 40; `fill` 80 ตัวก็ถูกตัดที่ 40 | PASS | - | F, `09-l-long.js` L2 |
| R21 | emoji / ZWJ / ไทยผสม | ชื่อ 🍜🥂👨‍👩‍👧‍👦 | แสดงถูก | แสดงถูกทุกที่ รวม Me tab และข้อความแชร์ | PASS | - | F emoji |
| R22 | HTML ใน ชื่อนัด: ทุกจุดแสดงผล | `<img src=x onerror=alert(1)>` ผ่านทั้ง flow, ข้อ 'หัวข้อกลุ่ม', Me tab, event log | escape ทุกจุด | หัวข้อกลุ่ม, Me tab, event log escape ถูก **แต่** หน้า done หลังกด "แชร์การ์ดสรุป" ถ้า clipboard เขียนไม่ได้ (http/LAN, LINE in-app, permission) จะแสดง `K.copy` ผ่าน innerHTML ไม่ escape -> `<img>` ถูกสร้างและ `onerror` ทำงาน (dialog "1") ; `"><b id=pwn>` แทรก DOM ได้ | FAIL | High | D-01 · `09-f-names.js` F html/quote · line 392 และ 541 |
| R23 | `<script>`, `&amp;`, RTL override (U+202E), คำยาว 40 ตัว | พิมพ์แล้วจนจบ | ปลอดภัย แสดงตามที่พิมพ์ | `<script>` ถูกสร้างเป็น node (ไม่ทำงานเพราะ innerHTML) ; `Tom &amp;` ถูกแสดงเป็น `Tom &` ที่ done screen (entity ถูกแปลผิด) ; U+202E ผ่านไปทุกที่ ไม่กรอง ; คำ 40 ตัวเกิน card ในหน้า invite (scrollWidth 619 > 412) ข้อความถูกตัดขอบ | FAIL | Low | D-01, D-08 · `09-l-long.js`, `09-l-longword.png` |
| R24 | กดค้างนิ้ว (CDP touchStart..touchEnd) บนปุ่มระหว่างเพื่อน join | hold kmy 2.4s ขณะ Mint/Ton/Best เข้า | แตะไม่หาย | ระหว่างกดค้าง DOM แสดง 1 คน (state 3 คน, render ถูกเลื่อน) ปล่อยแล้ว chip ถูก toggle (tap ไม่หาย) และ DOM sync ใน ~0.15s | PASS | - | `09-h-touch.js` H1 |
| R25 | กดค้างบน kvote ขณะเพื่อนโหวต 2s แล้วปล่อย | CDP touch | เสียงของผู้จัดถูกบันทึก | mine = ร้านที่แตะ (5), votes=3 | PASS | - | H3 |
| R26 | pointerup ไม่มาถึง (touchStart ไม่ touchEnd) ระหว่างรอบโหวต | touchStart บน body ที่ 0.1s หลัง kstart ถือ 5.2s | ไม่ freeze; UI เป็นปัจจุบัน | S.down ค้าง true, `S.pending` ค้าง true; เพื่อนโหวตครบ (state 3) ที่ 2.7s แต่ DOM ยังแสดง "โหวตแล้ว 0 จาก 5" ไปจนถึง touchCancel เพราะ guard 3 วิทำงานแต่ไม่มีใคร re-render หลังพ้น 3 วิ (tick ไม่ flush pending) ; การแตะครั้งต่อไปยังทำงานและ render ได้ จึงไม่ freeze ถาวร แต่แสดงข้อมูลเก่า | FAIL (partial) | Low | D-04 · H2 |
| R27 | แตะ 8 ครั้งคร่อมจังหวะเพื่อนโหวต (มือถือ) | p.tap วนโหวตร้านต่าง ๆ | ทุก tap ลงปุ่ม | ทดสอบไม่จบ: ปุ่มร้านที่ 3-4 ถูก sticky CTA/tabbar บัง tap ไม่ได้ (ดู R30) | BLOCKED | - | H4 timeout log |
| R28 | uncaught exception / console error | ทุก script ข้างต้น | ไม่มี | `pageerror` = 0 ทุก run; มีแค่ `ERR_FILE_NOT_FOUND` จาก `<img src=x>` ของ payload R22 | PASS | - | หัวท้ายแต่ละ script |
| R29 | สถานะที่ไม่มีปุ่มให้ทำ (stuck) | ตรวจ buttons ทุกขั้น: <2 เสียง, tie, no-result, done | มีทางไปต่อเสมอ | ทุกขั้นมี kvote/kclose/kback/kreset ตามเงื่อนไข ไม่พบ dead end ฝั่ง logic (แต่ดู R30 ที่ปุ่มมีอยู่ใน DOM แต่ผู้ใช้เอื้อมไม่ถึง) | PASS (logic) | - | K1, K2, K3, `09-j-reach.js` |
| R30 | เข้าถึงปุ่มบนมือถือ (viewport <=900, appmode) | Pixel 7 (412x839), iPhone 14 (390x664) ใช้ swipe จริง `Input.synthesizeScrollGesture` และตรวจ `elementFromPoint` | ทุกปุ่ม action เอื้อมถึง (ผู้จัดต้องโหวตร้านใดก็ได้, ยกเลิกนัดได้, ข้ามขอ login ได้ D-017) | หน้าเลื่อนไม่ได้: `@media(max-width:900px){.screen{overflow:visible}}` ขัดกับ `.phone{overflow:hidden;height:100dvh}` ใน appmode เนื้อหาเกินถูกตัด ปุ่มที่ไม่มีใครกดได้: Pixel 7: `kvote` ร้านที่ 4 (id 10), `kreset`, `kmy:healthy`, `offerauth:google`, `authlater` ; iPhone 14: `kvote` ร้านที่ 3 และ 4, `kreset`, `kmy` 5 chip ที่ step 1, `offerauth:apple/google`, `authlater`, `instlater` | FAIL | Critical | D-02 · `09-i2-scroll.js`, `09-j-reach.js`, `09-i2-iPhone14.png`, `09-l-longword.png` |
| R31 | เพื่อน join หลังเริ่มโหวต | start ที่ 1s (มีแค่ Mint ตอบ) | (spec ไม่ระบุ) | Ton/Best/Fah เข้าระหว่างโหวต จำนวนสมาชิกเพิ่มเป็น 5 แต่ไม่มีการโหวตและ shortlist ไม่คำนวณใหม่ ทำให้ abstain เพิ่ม | UNKNOWN | Low | K1 · ดู Spec gaps |
| R32 | pov เข้า/ออกระหว่างผู้จัดโหวต | povstart, pexit | state ผู้จัดไม่เสีย | step 2 คงเดิม ไม่ error (K ไม่ถูกแตะ) ; ระหว่าง pov tick ไม่ปิดโหวตตามเวลา (`!S.pov`) | PASS | Low (observation) | C6, อ่านโค้ด `tick` |

## Defects (เรียงตามความรุนแรง)

**D-02 (Critical) หน้าจอมือถือเลื่อนไม่ได้ ปุ่มสำคัญหลุดเอื้อม** (R30)
สังเกต: ที่ viewport <=900px `.screen{overflow:visible}` (บรรทัด 149) แต่ appmode ให้ `.phone` สูง `100dvh` และ `overflow:hidden` (บรรทัด 62/164) ผลคือเนื้อหาที่สูงเกินจอถูกตัดและเลื่อนไม่ได้ (scrollTop ทุก container = 0 หลัง swipe จริง) บน iPhone 14 (390x664) ผู้ใช้โหวตร้านที่ 3-4 ไม่ได้ เลือกประเภทอาหารที่ step 1 ไม่ครบ ยกเลิกนัดไม่ได้ และกด "ไว้ทีหลัง" ของ login offer ไม่ได้ (ขัด D-017 "skippable") ผลข้างเคียง: บนมือถือไม่สามารถทำให้คะแนนเสมอผ่านร้านสุดท้ายตามคำแนะนำ prototype ได้ และผู้ใช้ iOS จริงมีแถบ Safari ทำให้จอเตี้ยกว่านี้
Repro: `node 09-j-reach.js` (พิมพ์รายการ `[UNREACHABLE]`) หรือ `node 09-i2-scroll.js` (swipe แล้ว hit-test `kvote:10` เจอ `kclose`)
วิธีสั้น: playwright device `iPhone 14`, tab kampai, kcreate, รอ 4.2s, kstart, รอ 3.5s, swipe ขึ้น; ปุ่ม `kvote[data-v=10]` ไม่เคยเข้ามาในจอ

**D-01 (High) XSS ผ่านชื่อนัดในข้อความ "คัดลอกไม่ได้"** (R22, R23)
สังเกต: `kcopy2` ตั้ง `K.copy = 'คัดลอกอัตโนมัติไม่ได้: ' + K.name + ...` เมื่อ `navigator.clipboard.writeText` ถูกปฏิเสธ แล้วหน้า done (บรรทัด 392) ต่อ `K.copy` เข้า innerHTML โดยไม่ผ่าน `esc()` ชื่อ `<img src=x onerror=alert(1)>` ทำให้ alert ทำงานจริง (dialog "1") ผลกระทบใน prototype เป็น self-XSS แต่ฟิลด์เดียวกันจะถึงสมาชิกคนอื่นเมื่อมี backend จริง และ clipboard ล้มเหลวเกิดบ่อยใน http/LAN, in-app browser (LINE) และเมื่อ permission ถูกปฏิเสธ
Repro: `node 09-f-names.js` (กรณี html และ quote) หรือย่อ: addInitScript ให้ `navigator.clipboard.writeText` reject, ตั้งชื่อ `<img src=x onerror=alert(1)>`, ไปจนถึง done, กด kcopy2, ดัก `page.on('dialog')`

**D-03 (Medium) กลุ่มหายเมื่อ reload** (R16): ขัดข้อความ edge case ของ GRP-002 ("ผู้จัดกลับมาจัดการต่อได้ในเบราว์เซอร์เดิม") และไม่มีคำเตือนก่อนปิด/รีโหลด อาจเป็น known limit "no backend" แต่ prototype มี localStorage อยู่แล้ว (UNKNOWN ว่าตั้งใจ) Repro: `node 09-d-reload.js`

**D-04 (Low) UI แสดงข้อมูลเก่าเมื่อ pointerup ไม่มา** (R26): หลัง 3 วิ guard ปล่อย แต่ไม่มีตัว flush `S.pending` ใน `tick` ผู้ใช้เห็นยอดโหวตไม่ตรง state จนกว่าจะมี render ถัดไป Repro: `node 09-h-touch.js` (ส่วน H2) ต้นเหตุ: `render()` บรรทัด 481 และ listener pointerup บรรทัด 482

**D-07 (Low-Medium) Timer ของรอบเก่ารั่วหลัง kback + event ซ้ำ** (R03, R08): `kback` ไม่เปลี่ยน `K.run` และ `kSchedule()` ซ้ำ timer เก่ายังอยู่ ทำให้ `group_vote_cast` ซ้ำ (10 แทน 4) กระทบ ANL (ข้อมูลโหวต) และเพื่อนโหวตเร็วกว่ากำหนดในรอบใหม่; ส่วน R03 บันทึก `is_change:true` ทั้งที่เลือกร้านเดิม Repro: `node 09-b-leak.js` (B3)

**D-05 (Low) ชื่อนัดว่าง/ช่องว่างล้วนผ่านได้** (R19)
**D-08 (Low) ชื่อยาวไม่มีช่องว่างล้นการ์ด + `&amp;` ถูกตีความ + U+202E ผ่าน** (R23) Repro: `node 09-l-long.js`, `node 09-f-names.js`

## Spec gaps / ambiguities
- GRP-002 ข้อ 9 ระบุ "กดยกเลิกนัด When ยืนยัน": prototype ใช้ลิงก์ `kreset` เดียว ไม่มีหน้ายืนยัน (การแตะผิดทำให้กลุ่มหายทันที ประกอบกับ R16)
- ไม่มีข้อกำหนดว่าสมาชิกที่เข้ามาหลังเริ่มโหวตมีสิทธิ์โหวตหรือนับเป็น abstain (R31)
- ไม่มี validation ชื่อนัด (ว่าง, อักขระควบคุม/RTL override) ใน spec
- ไม่ระบุพฤติกรรมปุ่ม Back/deep link `#/k/...` (ทดสอบแล้ว hash ถูกเพิกเฉย)
- GRP-002 edge "โหวตซ้ำเร็ว ๆ (idempotent)" ไม่ระบุว่า event analytics ของการเลือกซ้ำร้านเดิมควรนับหรือไม่

## Suggestions (ความเห็น แยกจากข้อสังเกต)
- แก้ D-02 ด้วยให้ `.screen{overflow-y:auto}` ใน appmode (หรือ `min-height:0` บน flex) และตรวจด้วย hit-test ทุกขั้นบน viewport 390x664 เป็น regression
- Escape `K.copy` หรือใช้ `textContent`; หลีกเลี่ยงการต่อ string ผู้ใช้เข้า innerHTML ทั่วไป
- เพิ่ม `if(S.pending&&!S.down...)` flush ใน `tick` และเปลี่ยน `K.run` ใน `kback` (หรือเก็บ id timer แล้ว clear)
- เก็บ state กลุ่มปัจจุบันใน localStorage (prototype) หรือเตือนก่อนออก; ใส่ `trim()` ชื่อนัดและ fallback ชื่อค่าเริ่มต้น; `overflow-wrap:anywhere` ที่หัวการ์ด

## หมายเหตุวิธีทดสอบ
Scripts: `09-lib.js`, `09-a-rapid.js`, `09-b-leak.js`, `09-c-nav.js`, `09-d-reload.js`, `09-e-resize.js`, `09-f-names.js`, `09-g-many.js`, `09-h-touch.js`, `09-i-cover.js`, `09-i2-scroll.js`, `09-j-reach.js`, `09-k-stuck.js`, `09-l-long.js` · screenshots `09-*.png` ในโฟลเดอร์เดียวกัน
สิ่งที่ไม่ได้ตรวจ: kpick แตะรัว (R05), Back ในแอปติดตั้ง PWA, ปุ่ม Web Share จริง, อุปกรณ์จริง/แถบ browser จริงของ iOS
