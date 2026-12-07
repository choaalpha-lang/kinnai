# UAT-05 การ์ดสรุปและการแชร์ (GRP-004)

ทดสอบกับ `prototype/index.html` ด้วย Playwright (Pixel 7, iPhone 14, desktop 1280x1000) ไม่ได้แก้ไฟล์ใดใน repo
สคริปต์: `05-a.js` (organizer, fallback และ stub share), `05-b.js` (participant, EN, ชื่อยาว, offer), `05-c.js` (event log, พื้นที่สีลม, LINE)
Screenshot: `05-org-nosharefallback.png`, `05-org-stub.png`, `05-pov-result.png`, `05-en-long.png`, `05-en-offer.png` (โฟลเดอร์เดียวกัน)

## ผลการทดสอบ

| ID | Test | Steps | Expected (spec) | Actual | Verdict | Severity | Evidence |
|---|---|---|---|---|---|---|---|
| T1 | AC1 organizer: ข้อมูลบนหน้าผลสรุป | สร้างกลุ่ม > ชวน > เริ่มโหวต > โหวต > ปิด > ยืนยัน | ชื่อร้าน ย่าน ราคา เวลาที่ใช้ตัดสิน ปุ่มแผนที่ ปุ่มแชร์ (GRP-004 AC1) | มีครบ: "ดงบุริคิทเช่น", "นั่งรถ ~13 นาที · อโศก", "฿190/คน", Group Time to Yes 0:07, ปุ่ม "เปิดแผนที่", "แชร์การ์ดสรุปเข้ากลุ่ม". ชื่อนัดไม่แสดงบนหน้าผลสรุป (แสดงเฉพาะในข้อความที่คัดลอก) | PASS (ชื่อนัดไม่ปรากฏ ดู D5) | Low | 05-a.js, 05-org-*.png |
| T2 | AC1 participant: ข้อมูลบนหน้าผล | povstart > pjoin > pcui > pvote รอ 3s | เหมือน T1 | มีชื่อร้าน ราคา ระยะทาง ย่าน ปุ่ม pmap/pshare แต่ไม่มีเวลาที่ใช้ตัดสิน ไม่มีชื่อนัด (ย่านถูก hardcode เป็น 'asok' ในโค้ด: `nm(by(AREAS,'asok'))`) | FAIL | Medium | 05-b.js, 05-pov-result.png |
| T3 | Map link target | อ่าน href ของ kmap / pmap | ปลายทางเป็นร้านนั้น (SOLO-004 AC1, universal URL; ไม่มีพิกัดให้ใช้ชื่อ+ย่าน) | `https://www.google.com/maps/search/?api=1&query=Japanese%20restaurant%20near%20Asok%20Bangkok` คือชื่อประเภทอาหาร + ย่าน ไม่มีชื่อร้าน จึงเป็นการค้นหาทั่วไปในย่าน (ย่านสีลม: `...near%20Silom%20Bangkok`). ที่ pov ย่านเป็น Asok เสมอ. URL ไม่มี user id (ผ่าน SOLO-004 Security). ไม่พบข้อความในหน้าที่บอกว่าเป็นข้อจำกัดของต้นแบบ | FAIL | High | 05-a.js, 05-c.js |
| T4 | AC2 Web Share ใช้ได้ (stub navigator.share) | addInitScript stub แล้วกด kcopy2 | เปิดเมนูแชร์ของเครื่อง | ไม่เรียก navigator.share เลย (`shareCalls=[]`) ข้อความถูกคัดลอกแทน. (ปุ่ม kshare ของ "เชิญ" ใช้ navigator.share ในโค้ด แต่ปุ่มการ์ดผลไม่ใช้) | FAIL | High | 05-a.js (stub), โค้ด `kcopy2:` |
| T5 | AC2 fallback: ไม่มี navigator.share | ไม่ stub, กด kcopy2, อ่าน clipboard | คัดลอกข้อความสรุป พร้อมลิงก์ | clipboard = `ข้าวเที่ยงทีม Ops → ดงบุริคิทเช่น (อโศก) ฿190/คน`. คัดลอกได้ แต่ไม่มีลิงก์ (ไม่มีลิงก์กลุ่ม ไม่มีลิงก์แผนที่) | FAIL | High | 05-a.js |
| T6 | ข้อความที่คัดลอก: ความเป็นส่วนตัว | ตรวจ clipboard ทั้ง T5 และพื้นที่สีลม | ไม่เปิดเผยชื่อเล่น/ชื่อสมาชิก (AC3, Security) | มีเฉพาะชื่อนัด ร้าน ย่าน ราคา ไม่มีชื่อสมาชิก. ข้อสังเกต: ชื่อนัดเป็นข้อความอิสระที่ผู้จัดพิมพ์ จึงอาจมีชื่อคนได้ ซึ่งเป็นพฤติกรรมที่ผู้จัดควบคุมเอง | PASS | Low | 05-a.js, 05-c.js |
| T7 | kcopy2 feedback | กด kcopy2 (มีสิทธิ์ clipboard) และไม่มีสิทธิ์ | แจ้งผู้ใช้ชัดเจน | มีสิทธิ์: "คัดลอกแล้ว" (ข้อความเล็กใต้ปุ่ม ไม่หายเอง). ไม่มีสิทธิ์: "คัดลอกอัตโนมัติไม่ได้: <ข้อความ>" แสดงข้อความให้คัดลอกเอง (ดี). แต่ event `group_result_shared` ถูกบันทึกก่อนรู้ผลคัดลอก จึงนับเป็น shared แม้ล้มเหลว | PASS (feedback) / ดู D7 | Low | 05-a.js, 05-b.js, 05-c.js |
| T8 | pshare (participant) | กด pshare หลังเห็นผล, อ่าน clipboard | แชร์ผลสรุป (GRP-004 AC2) | คัดลอก `kinnai.example/k/7QF2` (ลิงก์เชิญกลุ่ม ไม่ใช่ผลสรุป) ไม่มีข้อความร้าน ไม่เรียก navigator.share ไม่มี feedback ใดๆ (callback ว่าง) | FAIL | High | 05-b.js, โค้ด `pshare:` |
| T9 | AC3 link preview / Open Graph | - | ชื่อนัด สถานะ "ได้ร้านแล้ว" ภาพแบรนด์ ไม่มีชื่อเล่น | ทดสอบไม่ได้ในต้นแบบ (ลิงก์ `kinnai.example` ปลอม ไม่มี backend) ไม่ได้ตรวจ meta og:* ของหน้าจริง ต้องการ: URL จริงที่โฮสต์ + server-rendered meta og:title/og:description/og:image ต่อ group token, ทดสอบด้วย LINE/Facebook debugger และ unfurl จริง | UNKNOWN | - | - |
| T10 | AC4 ปุ่ม "จัดนัดของคุณเอง" (participant) | ดูท้ายหน้าผลใน pov, กด pcta | อยู่ท้ายหน้า ไม่บังผล บันทึก group_cta_create_clicked พร้อม source_group_id | มี card "จัดนัดของคุณเอง" ท้ายหน้า (ปกติ ไม่ sticky ไม่บังปุ่มแผนที่; pmap top 326, pcta 529 ใน viewport 839). กดแล้วไป Kampai step 1 พร้อมแบนเนอร์ "คุณมาจากกลุ่มของพี่หมู". event: `group_cta_create_clicked {"group_id":"g_pov","source_group_id":"g_pov"}` | PASS | Low | 05-b.js, 05-c.js |
| T11 | AC4 ฝั่ง organizer | ดูหน้าผลของ organizer | spec AC4 ระบุผู้ร่วมกลุ่มเท่านั้น | organizer ไม่มีปุ่ม "จัดนัดของคุณเอง" (มีเพียงลิงก์ "สร้างนัดใหม่") ตรงตามเจตนา spec | PASS | Low | 05-a.js (hasCTA 0) |
| T12 | AC5 ข้อเสนอ login ใต้ปุ่มหลัก (organizer) | ดูตำแหน่งหน้าผล | อยู่ใต้ปุ่มหลัก ไม่บล็อกผล/แผนที่ (AUTH-001 AC3) | การ์ด "บันทึกไว้จัดครั้งหน้า" อยู่ใต้ kmap (top 472-520) และ kcopy2 (534) ที่ top 696 มี Apple/Google และ "ไว้ทีหลัง". เมื่อขยายหน้าจอจำลอง Apple, `elementFromPoint` ตรงกลางปุ่มแผนที่ = kmap (ไม่ถูกบัง). กด "ไว้ทีหลัง" แล้วข้อเสนอหายและไม่ขึ้นอีก (ภายใน session) | PASS | Low | 05-a.js, 05-b.js, 05-en-offer.png |
| T13 | AC5 ใน participant view | ตรวจ offerauth ใน pov | ผู้ร่วมกลุ่มไม่ถูกขอ login (AUTH-001 AC2) | ไม่มี offerauth ใน pov (0 ปุ่ม) | PASS | Low | 05-b.js |
| T14 | LINE in-app (simulate) | desktop คลิก app=line บนหน้าผล | ไม่บล็อกแผนที่ และอธิบายเรื่อง Google sign-in | ขึ้นข้อความให้ "เปิดใน Safari/Chrome" ปุ่ม kmap ยังอยู่ | PASS | Low | 05-c.js |
| T15 | ภาษา EN | สลับ EN แล้วทำ flow จนจบ | แปลครบ | UI แปลครบ ("Group decided", "Open in Maps", "Share result card", "฿190/person"). พบ "1 people" (ไวยากรณ์), ข้อความที่คัดลอกเป็นภาษา EN แต่ชื่อนัดไม่แปล (ปกติ) ชื่อร้านใช้ชื่ออังกฤษ | PASS (มีข้อบกพร่องเล็ก D8) | Low | 05-b.js, 05-en-long.png |
| T16 | ชื่อนัดยาว (maxLength 40) | ตั้งชื่อนัด 40 อักษรไทย | layout ไม่แตก | ไม่มี horizontal overflow (iPhone 14). ชื่อนัดไม่แสดงบนหน้าผล. ข้อความที่คัดลอกมีชื่อเต็ม ไม่ตัดทอน (ตรวจใน fallback message) ชื่อร้านยาวยังไม่ได้ทดสอบ เพราะข้อมูลจำลองไม่มีชื่อร้านยาว | PASS (ชื่อนัด) / UNKNOWN (ชื่อร้านยาว) | Low | 05-b.js, 05-en-long.png |
| T17 | Edge: ร้านถูกลบจาก provider / attribution | - | แสดงข้อมูลที่บันทึกไว้ และ attribution ตาม provider | ไม่มีข้อมูล provider ในต้นแบบ ไม่ได้ทดสอบ | UNKNOWN | - | - |
| T18 | ปุ่มแผนที่เปิดแอป/เบราว์เซอร์ (SOLO-004 AC2/3) | trial click บน kmap | target=_blank rel=noopener, ลิงก์ https universal | เป็น `<a target=_blank rel=noopener>` https ตามเจตนา. ไม่ได้ทดสอบเปิดแอปแผนที่จริง และ SOLO-004 AC3 (แสดงชื่อ/ที่อยู่ให้คัดลอกเมื่อเปิดไม่ได้) ไม่มีในหน้าผล | UNKNOWN (AC3 ไม่มี) | Low | 05-c.js |

สรุป: PASS 10 (T1, T6, T7, T10, T11, T12, T13, T14, T15, T16), FAIL 5 (T2, T3, T4, T5, T8), UNKNOWN 3 (T9, T17, T18).

## Defects (เรียงลำดับความรุนแรง)

1. D1 (High) ปุ่มแชร์การ์ดผลฝั่ง organizer (`kcopy2`) ไม่ใช้ Web Share แม้ navigator.share มีอยู่ ขัด GRP-004 AC2. Observation: stub ถูกเรียก 0 ครั้ง ปุ่มคัดลอกอย่างเดียว.
2. D2 (High) ข้อความที่คัดลอกไม่มีลิงก์ ขัด AC2 ("คัดลอกข้อความสรุปพร้อมลิงก์") และ AC1 (ลิงก์แผนที่). Observation: `ข้าวเที่ยงทีม Ops → ดงบุริคิทเช่น (อโศก) ฿190/คน` ผู้รับในแชตจะไม่มีทางเปิดแผนที่หรือดูผลบนหน้าเว็บ ไม่มีสถานะ "ได้ร้านแล้ว".
3. D3 (High) ลิงก์แผนที่เป็นการค้นหาทั่วไป `<ประเภทอาหาร> restaurant near <ย่าน> Bangkok` ไม่มีชื่อร้าน ขัด SOLO-004 AC1/GRP-004 AC1 ("ปลายทางเป็นร้านนั้น") และขัดกับ edge case ที่ระบุให้ใช้ "ชื่อ + ย่าน". ไม่พบข้อความในต้นแบบที่ประกาศเป็นข้อจำกัด. ผู้ใช้ที่กดจะเห็นผลค้นหาร้านหลายร้านแทนร้านที่กลุ่มเลือก.
4. D4 (High) `pshare` ของผู้ร่วมกลุ่มคัดลอกลิงก์เชิญ (`kinnai.example/k/7QF2`) แทนผลสรุป ไม่เรียก Web Share และไม่มี feedback เลย (callback ว่าง) ผู้ใช้ไม่รู้ว่าเกิดอะไรขึ้น.
5. D5 (Medium) หน้าผลฝั่ง participant ขาดเวลาที่ใช้ตัดสินและชื่อนัด ย่านถูก hardcode เป็น Asok ไม่ตามกลุ่ม (ทดสอบ organizer เลือกสีลม แต่ pov ยังแสดง Asok. ข้อมูลของ pov เป็นค่าคงที่ PVG อาจเป็นข้อจำกัดของ mock แต่ไม่ได้ระบุ). ชื่อนัดไม่ปรากฏบนหน้าผล organizer ด้วย.
6. D6 (Low) event `group_result_shared` ถูกบันทึกก่อนรู้ว่าคัดลอกสำเร็จหรือไม่ และไม่แยก channel เป็น `web_share` (มีแค่ `copy`) ทำให้ ANL ตีความการแชร์เกินจริง.
7. D7 (Low) feedback "คัดลอกแล้ว" ค้างถาวรจนกว่าจะ render ใหม่ ไม่มี timeout.
8. D8 (Low) EN: "1 people" ("Abstained 1 people").

## Spec gaps / ambiguities

- GRP-004 AC1 ไม่ระบุว่า "ราคาโดยประมาณ" ต้องเป็นต่อคนหรือเพดานงบ และ "เวลาที่ใช้ตัดสิน" หมายถึง Group TTY (duration) หรือเวลานาฬิกาที่ตัดสิน. ต้นแบบแสดงเป็น duration.
- AC2 ไม่ระบุรูปแบบข้อความสรุปที่คัดลอก (เนื้อหา ภาษา ลำดับ) และลิงก์ที่แนบคือลิงก์กลุ่มหรือลิงก์แผนที่หรือทั้งคู่.
- AC4 "ผู้ร่วมกลุ่ม" ไม่ชัดว่ารวม organizer หรือไม่ (ต้นแบบ: ไม่รวม) และ `source_group_id` ต่างจาก `group_id` อย่างไรในหน้าเดียวกัน (ต้นแบบส่งค่าเดียวกัน `g_pov`).
- AC3 ไม่ระบุว่าชื่อนัด (ข้อความอิสระ) ถือเป็นข้อมูลบุคคลหรือไม่ ถ้าผู้จัดตั้งชื่อด้วยชื่อคน จะปรากฏใน preview.
- SOLO-004 AC3 (fallback ชื่อ/ที่อยู่ให้คัดลอก) ไม่มีในหน้าผล Kampai และไม่ชัดว่า GRP-004 ต้องมีด้วยหรือไม่.
- ไม่มีข้อกำหนดชัดเรื่องความยาวชื่อร้าน/ชื่อนัดสูงสุดและการตัดข้อความใน preview.

## Suggestions (ความเห็น แยกจาก observation)

- ให้ `kcopy2` และ `pshare` ใช้ logic เดียวกับ `kshare`: ถ้ามี `navigator.share` ให้เรียกพร้อม text + url, ไม่มีก็ copy ข้อความที่มีลิงก์.
- ข้อความแชร์ควรมี: ชื่อนัด, ชื่อร้าน, ย่าน, ราคา, ลิงก์กลุ่ม (ให้ OG preview ทำงาน) และลิงก์แผนที่.
- ใช้ชื่อร้านใน `mapUrl` (query=ชื่อร้าน + ย่าน) หรือเพิ่มข้อความป้ายในต้นแบบว่าเป็นข้อจำกัดของ mock.
- ให้ pshare แสดง feedback ("คัดลอกแล้ว") และให้หน้า participant ใช้ข้อมูลจากกลุ่ม (ชื่อนัด ย่าน เวลา).
- บันทึก `group_result_shared` หลัง promise สำเร็จ และระบุ channel `web_share` เมื่อใช้ Web Share.
- เมื่อทำ OG จริง ให้ตั้ง server-side meta ต่อ group token และตรวจ unfurl ใน LINE; พิจารณา sanitize/เตือนผู้จัดเรื่องชื่อนัดที่เป็นชื่อบุคคล.
