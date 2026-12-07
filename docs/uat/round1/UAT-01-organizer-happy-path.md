# UAT-01 Organizer happy path (Pixel 7 touch)

ทดสอบ `prototype/index.html` ด้วย Playwright (Pixel 7, p.tap) รอบ (a) ค่าเริ่มต้น (b) เปลี่ยนชื่อนัด=ปาร์ตี้ทีม QA, budget=฿201–400, area=สีลม, cuisine เอา noodle ออกแล้วเลือก jp+isan, (c) budget ≤฿100 รวมทั้ง edge/cancel/EN และ desktop console รวม 6 script runs. ไม่มี pageerror หรือ console error ทุกรอบ.
Scripts: `01-flow.js` (a/b/c), `01-rules.js`, `01-desktop.js`; output `01-out-{a,b,c}.json`; screenshots `01-*.png` ใน scratchpad/uat/.
ข้อจำกัด: คลิปบอร์ดและ Web Share ในโหมด Pixel 7 headless ใช้ไม่ได้ จึงทดสอบสองเส้นทางนี้บน desktop โดย grant permission และ stub `navigator.share`.

| ID | Test | Steps | Expected (spec) | Actual | Verdict | Severity | Evidence |
|---|---|---|---|---|---|---|---|
| T01 | Form ขั้น 1 | เปิดแท็บ Kampai ที่ 412px | มีชื่อนัด, budget เป็นเพดาน, ย่าน (GRP-002 ข้อ 1) ไม่ต้อง login | มีครบ, default ชื่อ/b2/อโศก, ไม่มี horizontal scroll, label "งบต่อคน (เพดาน)" | PASS | - | `01-out-a.json` step0, chipsStep0 |
| T02 | Invite card | กด kcreate | ลิงก์ + คัดลอก/แชร์ + หมดอายุ 24 ชม. (ข้อ 1-2) | การ์ดมี `kinnai.example/k/7QF2` พร้อมข้อความ "ตัวอย่าง ไม่ใช่ลิงก์จริง หมดอายุใน 24 ชั่วโมง" และปุ่ม kcopy/kshare/povstart | PASS | - | `01-a-default-1.png` |
| T03 | kcopy / kshare | tap บน phone; desktop + stub share | คัดลอกหรือเปิด Web Share, log `group_invite_shared` (ข้อ 2) | desktop: copy ได้ "คัดลอกแล้ว" และ clipboard = ลิงก์, share เรียก navigator.share ด้วย title+url "แชร์แล้ว". phone headless: fallback "คัดลอกอัตโนมัติไม่ได้" แต่ event ยังถูก log เป็น copy_link ทั้งที่ copy ไม่สำเร็จ | PASS (event ตอน copy ล้มเหลวเป็น Low) | Low | `01-desktop.js` out.copyMsg/clip/shared; `01-rules.js` |
| T04 | Members list + counter | รอ ~4s | Mint/Ton/Best/Fah เข้าร่วม, Aom แค่เปิดลิงก์ | ตัวนับ "5 คนเข้าร่วมแล้ว" (ผู้จัด+4 รวม Fah) 6 แถว; Fah="เข้าร่วมแล้ว ยังไม่ตอบ", Aom="เปิดลิงก์แล้ว ยังไม่เข้าร่วม" ตัวนับไม่รวม Aom ตรงกับสถานะ | PASS | - | out-a members, step1 |
| T05 | Start-voting enable | ตรวจที่ t=0, ~0.7s, ลบ cuisine ทั้งหมด, เลือกใหม่ | enabled เมื่อผู้จัดเลือก cuisine และมีผู้ตอบ >=1 (A-004) | disabled ที่ 0-362ms (ก่อน Mint ตอบ), enabled ที่ ~725ms, ลบ noodle จนไม่มี cuisine -> disabled, เลือก rice -> enabled. ไม่มีข้อความอธิบายว่าทำไมปุ่ม disabled (มีแค่ข้อความ sub) | PASS | - | `01-rules.js` timeline, disabledNoCui, enabledWithRice |
| T06 | Shortlist 3-5 ร้าน | kstart ทุกรอบ | 3-5 ร้าน (ข้อ 4) | 4 ร้านทุกรอบ | PASS | - | places ใน out-a/b/c |
| T07 | Budget cap | ตรวจราคาทุกร้านเทียบ cap | ราคา <= cap (D-002) | a cap200: 55/120/90/190; b cap400: 190/260/55/60; c cap100: 55/90/60/85 ทั้งหมดไม่เกิน cap และร้านถูกกว่าก็แสดง | PASS | - | out-a/b/c places |
| T08 | Budget chip label | อ่าน chip | สอดคล้อง "เพดาน" | chip เขียน "฿101–200" แต่ผลมีร้าน ฿55 (ตามเพดาน ถูกต้อง) ป้ายเหมือนช่วงราคาขั้นต่ำ 101 อาจสับสน | PASS (ข้อสังเกต UX) | Low | chipsStep0, places |
| T09 | Area filter | เทียบ area asok กับ silom | shortlist อยู่ในย่านที่ผู้จัดเลือก (ข้อ 4) | `kShort()` ไม่ใช้ K.area (index.html:268) ย่านมีผลแค่ป้ายชื่อและ query แผนที่ ระยะ/ร้านชุดเดียวกัน (รอบ b สีลมยังเป็น 2.6 กม./ร้านชุดเดิมของข้อมูล) ไม่ได้ A/B budget เดียวกันตรง ๆ ใช้ source ประกอบ | FAIL | Low (ข้อมูลจำลองไม่มีย่านของร้าน จึงเป็นข้อจำกัดต้นแบบ แต่ UI ทำเหมือนกรองแล้ว) | index.html:268; out-b result "ย่าน สีลม" |
| T10 | Countdown | ดูหน้าโหวต | ตัวนับถอยหลัง (GRP-005 ข้อ 2) | "ปิดใน 4:59" แล้ว 4:55 ลดลงจริง (แสดงตลอด ไม่ใช่แค่ <1 นาที) | PASS | - | out-a cd, vote1 |
| T11 | เปลี่ยนโหวต | โหวตร้านแรกแล้วร้านสอง (+รอบ b สามครั้ง) | เปลี่ยนเสียงได้, 1 เสียงต่อคน (ข้อ 5) | ปุ่ม "คุณโหวตร้านนี้" ย้ายตาม, ยอดรวมย้ายเสียง, log `is_change:true` | PASS | - | out-a afterChange, tallyAfterChange |
| T12 | Close rules | close ก่อนโหวต, หลังโหวต 1 เสียง, หลัง >=2 | ต้อง >=2 เสียง (A-004) | disabled ที่ 0 เสียง และที่ 1 เสียง (ผู้จัดโหวตก่อนเพื่อน); enabled เมื่อ >=2 | PASS | - | closeDisabled0, close1voice |
| T13 | Result card | ปิดโหวต | ชื่อร้าน ย่าน ราคา (GRP-004 ข้อ 1), ชนะด้วยคะแนนสูงสุด | การ์ดร้าน + "ตรงที่สุด" + ราคา + เวลาเดิน/นั่งรถ + ย่าน, ผู้ชนะ=ร้านที่ได้เสียงสูงสุด (a: ก๋วยเตี๋ยวเรือ 2 เสียง; b: ดงบุริ 4) | PASS | - | `01-a-default-3.png` |
| T14 | Confirm + TTY + e2e | kconfirm | แสดง Group TTY, `group_decision_confirmed` (ข้อ 8, A-012, ANL-002) | TTY 0:06 (event 6799ms ใกล้ค่าวัดภายนอก 6.98s), e2e 0:11 (วัด 11.5s) ตรงกัน, event มี time_to_yes_ms/within_5min/abstained/tie_broken | PASS | - | out-a done, log |
| T15 | Abstain | ดูหน้า done + event | Fah = 1 (D-004) | "งดออกเสียง 1 คน" ทุกรอบ, event abstained:1; Aom ไม่นับเป็นสมาชิก (5 คน) | PASS | - | done, log |
| T16 | Map link | ตรวจ href/target | เปิดร้านนั้น (SOLO-004 ข้อ 1, GRP-004 ข้อ 1) | href = `google.com/maps/search/?api=1&query=Noodles restaurant near Asok Bangkok` target=_blank rel=noopener. query เป็นชนิดอาหาร ไม่ใช่ชื่อร้าน แม้ร้านเป็น "ก๋วยเตี๋ยวเรือท่าน้ำ"; log `map_opened` ไม่มี decision_id/ชื่อร้าน | FAIL | Medium | out-a/b mapHref (b: "Japanese restaurant near Silom") |
| T17 | Me tab กลุ่มที่เคยจัด | ไป tab ฉัน | กลุ่มที่ตัดสินแล้วปรากฏ | แสดง "ชื่อนัด → ร้าน + TTY" และ localStorage เก็บ (สูงสุด 10 / แสดง 5); ผ่านทั้งสองกลุ่มใน context เดียว เรียงใหม่สุดก่อน | PASS | - | out-a me; desktop meGroups, ls |
| T18 | Share result card | kcopy2 | คัดลอกสรุปพร้อมลิงก์, Web Share ถ้าทำได้ (GRP-004 ข้อ 2) | คัดลอกได้ "ชื่อนัด -> ร้าน (ย่าน) ฿55/คน" ไม่มีลิงก์ ไม่มีเส้นทาง Web Share (มีแค่ copy) | FAIL | Low | clip2 ใน 01-desktop |
| T19 | Login offer | ดูหน้า done | หลังตัดสินใจ ข้ามได้ (D-017) | แสดง Apple/Google + "ไว้ทีหลัง", log `auth_screen_shown`. ไม่ได้ทดสอบ 7 วันซ้ำ (นอก scenario) | PASS (ส่วนที่ทดสอบ) | - | `01-a-default-4.png` |
| T20 | Budget <=฿100 | c และ f2 | 3-5 ร้านภายใต้เพดาน; <3 ร้าน แจ้งผู้จัด (edge GRP-002) | ได้ 4 ร้านทุกราคา <=90. กรณี <3 เข้าถึงไม่ได้ในโหมด Kampai (ข้อมูลมี 5 ร้านใต้ ฿100) และไม่มี scenario "few" ฝั่ง Kampai จึงตรวจข้อความแจ้งเตือนไม่ได้ | UNKNOWN (กรณี <3), PASS (cap) | - | out-c |
| T21 | Cancel flow | kreset ที่ step 1 และกลางโหวต | ยืนยันก่อนยกเลิก, log `group_cancelled` (ข้อ 9) | ยกเลิกทันทีไม่มี confirm dialog; event ถูก log (at_step 1 elapsed 0, at_step 2 elapsed 5235ms) กลับ step 0 และรีเซ็ตฟอร์ม. ที่ step 4 "สร้างนัดใหม่" ไม่ log (ถูกต้อง) | FAIL (ไม่มี confirm) | Medium | `01-rules.js` log/logAfter; index.html:542 |
| T22 | Auto close | skipvote หลังมีเสียง | ปิดตามเวลา `closed_by:deadline` | ปิดอัตโนมัติ, log closed_by deadline | PASS | - | log1 |
| T23 | ชื่อนัดว่าง | ลบชื่อแล้วสร้าง | (spec ไม่ระบุ) | รับได้, header "· 1 คนเข้าร่วมแล้ว", Me tab บันทึก name "" แสดง "-> ร้าน" | UNKNOWN (spec ไม่ระบุ) / ข้อสังเกต | Low | emptyNameHeader, ls |
| T24 | XSS ชื่อนัด | ใส่ `<img onerror>` | escape | แสดงเป็นข้อความ ไม่ execute | PASS | - | nameRendered 0 |
| T25 | EN | สลับ EN ทั้ง flow | ข้อความครบสองภาษา (DESIGN_SPEC) | แปลครบ แต่ "1 votes" (พหูพจน์) และ avatar ผู้จัด EN = "M" ซ้ำกับ Mint | PASS (Low บกพร่อง) | Low | out en2 |
| T26 | Touch target | วัดขนาดปุ่ม | >=44x44 (DESIGN_SPEC บรรทัด 70) | chip kmy 37px สูง, kcopy/kshare/povstart 39px, kstart 48px | FAIL | Low | btnSizes |
| T27 | Analytics params | ดู log | พารามิเตอร์ตาม ANALYTICS_PLAN | `group_vote_cast` ของเพื่อนไม่มี group_id/member_pseudo_id (organizer ใช้ field `member` ไม่ใช่ member_pseudo_id); ที่เหลือครบ | FAIL | Low | log |
| T28 | K panel | เปิด desktop หลังจบ flow | I/A/H คำนวณ | กลุ่ม 1, เปิดลิงก์ 5, เข้าร่วม 4 (Aom ไม่นับ), I=5.00 A=0.80 H=0.00; TTY panel 0:06/0:10 | PASS | - | kpanel |

## Defects (เรียงลำดับ)
1. **Medium** ลิงก์แผนที่ไม่ชี้ไปที่ร้านที่ชนะ (T16) query ใช้ชนิดอาหาร+ย่าน ขัด SOLO-004 ข้อ 1 และ map_opened ไม่มี decision_id.
2. **Medium** ยกเลิกนัดไม่มีขั้นยืนยัน (T21) ขัด GRP-002 ข้อ 9 ("เมื่อยืนยัน") กดพลาดครั้งเดียวสูญเสียกลุ่มและ vote.
3. **Low** shortlist ไม่กรองตามย่าน (T09), card แชร์ผลไม่มีลิงก์/Web Share (T18), touch target 37-39px (T26), event param ไม่ครบ (T27), EN "1 votes" และ avatar ซ้ำ (T25), group_invite_shared log แม้ copy ล้มเหลว (T03), group_cancelled ที่ step 1 elapsed_ms=0 เพราะนาฬิกา TTY เริ่มที่ kstart.

## Spec gaps / ambiguities
- ไม่ระบุว่าชื่อนัดว่างได้หรือไม่ (T23).
- "ตรงใจ x/5 คน" ใช้ตัวหารรวม Fah ที่ไม่ตอบ ไม่ระบุใน spec ว่าควรนับเฉพาะคนที่ตอบ.
- Edge "ร้านน้อยกว่า 3 แจ้งผู้จัด" ไม่มีเงื่อนไข/ข้อความใน UI ที่ทดสอบได้ (T20).
- Group TTY เริ่มที่ kstart (A-012) ขณะ `group_cancelled.elapsed_ms` ก่อนเริ่มโหวตไม่ระบุว่าควรนับจาก group_created.
- GRP-005 ข้อ 2 ให้แสดงนับถอยหลังเมื่อ <1 นาที ต้นแบบแสดงตลอด (superset ไม่ขัด).
- ไม่ระบุ spec ของ chip งบที่ป้ายเป็นช่วงแต่ความหมายเป็นเพดาน (D-002).

## Suggestions (ความเห็น แยกจากข้อสังเกตด้านบน)
- ใช้ชื่อร้านเป็น query ของแผนที่ (SOLO-004 edge: ชื่อ+ย่าน).
- เพิ่ม confirm sheet ก่อน kreset ขณะ step >=2.
- เปลี่ยนป้าย chip งบเป็น "ไม่เกิน ฿200" เพื่อสอดคล้อง D-002.
- เพิ่ม scenario "few" ของ Kampai เพื่อทดสอบเคสร้านน้อยกว่า 3.
- ปรับ chip/ปุ่มให้สูง >=44px และเติม group_id/member_pseudo_id ให้ event เพื่อนที่จำลอง.
