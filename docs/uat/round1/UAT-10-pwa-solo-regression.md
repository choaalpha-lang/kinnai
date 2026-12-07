# UAT-10: PWA / Offline และ Solo regression

ผู้ทดสอบ: Claude (UAT) | วันที่: 2026-12-07 | เป้าหมาย: `prototype/index.html` (PWA ทดสอบผ่าน `python3 -m http.server 8130` จากโฟลเดอร์ prototype, Solo ทดสอบผ่าน file://) | เครื่องมือ: Playwright + Chromium, CDP
หมายเหตุ: ไม่ได้แก้ไฟล์ใดใน /home/user/kinnai ตอนทดสอบ update path ใช้สำเนาใน `uat/10-site/` เท่านั้น เซิร์ฟเวอร์ปิดแล้ว
สคริปต์: `uat/10-pwa1..8.js`, `uat/10-solo1..3.js` | ภาพ: `uat/10-*.png`

## สรุปผล
PWA shell ใช้งานได้ตามที่ DEPLOY.md อ้างเกือบทั้งหมด (manifest, SW, installability ว่าง, offline reload, การ์ดติดตั้งทั้ง Android/iOS/LINE, dismissal persistence, update path) พบ 1 defect จริงใน service worker (ข้อ PWA-D1: cache 404 เป็น app shell ทำให้เปิดออฟไลน์เจอหน้า 404) ส่วน Solo ผ่าน regression เกือบทั้งหมด พบเพียงความคลาดเคลื่อนเล็กน้อย ไม่มี defect ระดับ High

ข้อจำกัดของการทดสอบ: ไม่ได้ทดสอบบน HTTPS จริง, ไม่ได้ทดสอบบนมือถือจริง, ไม่เห็นหน้าติดตั้งของระบบจริง (ใช้ `beforeinstallprompt` สังเคราะห์), CDP `Emulation.setEmulatedMedia display-mode` ไม่มีผลใน Chromium รุ่นนี้ (matchMedia ยังเป็น false) จึงใช้ `addInitScript` ทับ `matchMedia` แทน และค่า `env(safe-area-inset-*)` จริงตรวจไม่ได้

## ตารางผลทดสอบ: PWA

| ID | Test | Steps | Expected (spec) | Actual | Verdict | Severity | Evidence |
|---|---|---|---|---|---|---|---|
| PWA-01 | Manifest fields | โหลด `manifest.webmanifest`, `Page.getAppManifest` | name, short_name, start_url, scope, display standalone, theme/background color, ไอคอน 192/512/maskable (PWA-001 AC7) | ครบทุกฟิลด์, parse ไม่มี error, ไอคอนจริงตรงขนาดที่ประกาศ (192, 512, 512 maskable), apple-touch-icon และ icon.svg ตอบ 200, content-type `application/manifest+json` | PASS | - | 10-pwa1.js |
| PWA-02 | SW registration / control | เปิดหน้า, รอ, reload | SW ลงทะเบียน scope จำกัดโฟลเดอร์แอป (PWA-001 Security) | scope `http://127.0.0.1:8130/`, state activated, `navigator.serviceWorker.controller` มีค่า | PASS | - | 10-pwa1.js |
| PWA-03 | Installability | CDP `Page.getInstallabilityErrors` | ต้องว่าง (PWA-001 Tests) | `installabilityErrors: []` (บน localhost เท่านั้น) | PASS (localhost) | - | 10-pwa1.js |
| PWA-04 | Installability บน HTTPS จริง | - | PWA-001 AC1, HOST-001 | ไม่ได้ทดสอบ ไม่มีโฮสต์ HTTPS (Q-020) | UNKNOWN | - | - |
| PWA-05 | Cache contents + ไม่มีข้อมูลผู้ใช้ | ตัดสินใจ Solo, สร้างกลุ่ม Kampai ชื่อ SECRET-GROUP-NAME-XYZ, เปิด URL ที่มี query นั้น แล้ว hash ทุก entry เทียบไฟล์ต้นทาง | เก็บเฉพาะไฟล์ shell ห้ามเก็บ API response/ข้อมูลผู้ใช้ (PWA-001 Security) | cache `kinnai-shell-v2` มี 17 entry: 8 ไฟล์ shell (hash ตรงต้นฉบับ ไม่มี mismatch) + 9 รายการ Google Fonts ข้ามโดเมน ไม่พบข้อความ SECRET ทั้งใน URL และ body ไม่มี IndexedDB ข้อมูลผู้ใช้อยู่ใน localStorage `kinnai_proto_v3` เท่านั้น | PASS | - | 10-pwa1.js, 10-pwa8.js |
| PWA-06 | Offline reload (cold open) | โหลดออนไลน์ 2 ครั้ง, `context.setOffline(true)`, reload; อีกรอบหยุดเซิร์ฟเวอร์จริง แล้ว reload และเปิด `/` กับ `/?source=pwa` | เปิดได้จาก shell และแสดงข้อความออฟไลน์ (AC5) | เปิดได้ทุกกรณี (reload, `/`, `/?source=pwa`, เซิร์ฟเวอร์ตายจริง) ใช้ Solo ต่อได้ และแสดง notice "ออฟไลน์อยู่ ใช้ต้นแบบต่อได้ แต่ปุ่มแผนที่ต้องใช้อินเทอร์เน็ต" (สลับออฟไลน์ขณะเปิดอยู่ก็ขึ้น notice) | PASS | - | 10-pwa2.js, 10-pwa3.js, 10-offline.png |
| PWA-07 | `went_offline` event | เปิดแอปตอนออฟไลน์ vs สลับออฟไลน์ขณะเปิดอยู่ | event `went_offline` (PWA-001 Analytics) | ยิงเฉพาะตอนเกิด `offline` event ขณะเปิดอยู่ (`+1.2s went_offline`) เปิดแอปตอนออฟไลน์อยู่แล้ว (cold open) ไม่มี event นี้ (spec ไม่ได้ระบุว่าต้องมี) | PASS (ตามตัวอักษร) / ดู Gap G4 | Low | 10-pwa2.js, 10-pwa3.js |
| PWA-08 | Offline หลังเจอ 404 ในขอบเขต SW | ออนไลน์: เปิด `/typo.html` (404) ขณะ SW คุมอยู่ แล้วออฟไลน์ เปิด `/?source=pwa` | เปิดแอปจาก shell ได้ (AC5) | หน้าที่เปิดคือ "Error response / Error code: 404" ไม่ใช่แอป เพราะ navigate handler `put('index.html', copy)` โดยไม่ตรวจ `res.ok` ทำให้ 404 ทับ shell ใน cache (ยืนยันด้วย `cache.match('index.html').status === 404`, 335 bytes) | FAIL | Medium | 10-pwa3.js, 10-pwa4.js, 10-poison.png |
| PWA-09 | App/standalone mode | `Emulation.setEmulatedMedia display-mode standalone` (desktop 1280, Pixel 7, iPhone กว้าง 700) | console ซ่อน, safe areas (AC1, AC4) | CDP override ไม่มีผล (`matchMedia` ยัง false) วิธีที่กำหนดจึงตรวจไม่ได้; ใช้ stub `matchMedia` แทน (ดู PWA-10) | BLOCKED | - | 10-pwa5.js, 10-pwa6.js |
| PWA-10 | Standalone ผ่าน stub | `addInitScript` ทับ matchMedia (Pixel 7) | ไม่แสดงการ์ดติดตั้งอีก (AC4) ซ่อน console | การ์ดไม่ขึ้นทั้งหน้า Kampai และ Me, `appmode` เปิด, console `display:none` (ที่ viewport <=600 ก็ซ่อนอยู่แล้ว จึงแยกผลของ standalone ออกจากความกว้างไม่ได้) CSS มี `env(safe-area-inset-top/bottom/left/right)` บน appbar/tabbar/screen/wrap และ `viewport-fit=cover` | PASS (พร้อมเงื่อนไข) | - | 10-pwa6.js, 10-standalone-stub.png |
| PWA-11 | Safe area บนอุปกรณ์จริง | - | ไม่ถูก notch/home indicator บัง | ตรวจได้เฉพาะว่ามี CSS; ค่า inset จริงไม่ทราบ | UNKNOWN | - | - |
| PWA-12 | Install card Android (synthetic) | UA Pixel 7, ยิง `beforeinstallprompt` (cancelable), กดปุ่ม | AC1: ปุ่ม "ติดตั้งแอป" เรียก prompt | ก่อน event การ์ดแสดงขั้นตอนเมนู Chrome; หลัง event เปลี่ยนเป็นปุ่ม "ติดตั้งแอป"; กดแล้ว `prompt()` ถูกเรียก, event `install_prompt_result {accepted}`, `install_card_shown` มี `can_prompt` ถูกต้อง; ผล `dismissed` ก็จัดการได้ (กลับเป็นขั้นตอนเมนู) หน้าต่างติดตั้งของระบบจริงตรวจไม่ได้ | PASS (synthetic) / UNKNOWN (ของจริง) | - | 10-pwa5.js |
| PWA-13 | หลัง prompt "accepted" | ดูการ์ดหลังผลลัพธ์ accepted | (spec ไม่ระบุ) | การ์ดยังอยู่ และกลับไปแสดงขั้นตอนเมนู จนกว่าจะมี `appinstalled` (ซึ่งทดสอบแล้ว: ยิง `appinstalled` การ์ดหาย) | PASS | Low (observation) | 10-pwa5.js, 10-pwa6.js |
| PWA-14 | Install card iPhone | UA iPhone 14, tap | AC2: ขั้นตอน แชร์ → เพิ่มลงหน้าจอโฮม | แสดง 3 ขั้นตอน (แชร์ ⬆︎, "เพิ่มลงหน้าจอโฮม", "เพิ่ม") ไม่มีปุ่มติดตั้ง `ios:true` ใน event | PASS | - | 10-pwa5.js, 10-iphone-card.png |
| PWA-15 | Install card ใน LINE UA | UA Pixel 7 และ iPhone + `Line/13.0.0`; รวมกรณีมี `beforeinstallprompt` | AC3: แจ้งให้เปิดใน Safari/Chrome | แสดง notice "เปิดลิงก์นี้ใน Safari หรือ Chrome ก่อน..." ไม่แสดงปุ่มติดตั้งหรือขั้นตอน iOS แม้มี prompt event; `in_app_browser:true` | PASS | - | 10-pwa5.js, 10-line-card.png |
| PWA-16 | การ์ดไม่ขึ้นซ้ำหลัง "ไว้ทีหลัง" | กดไว้ทีหลัง, reload, เปิดแท็บ ฉัน (ทั้ง iPhone และ desktop) | AC8: ไม่ขึ้นซ้ำ และอยู่ในเมนู "ฉัน" เสมอ | การ์ดหายหลัง reload (เก็บใน localStorage `installDismissed`), หน้า Me ยังแสดงการ์ด (ไม่มีปุ่มไว้ทีหลัง), event `install_card_dismissed` | PASS | - | 10-pwa5.js |
| PWA-17 | Update path: เปลี่ยน CACHE (v2→v3) | ใน `10-site/` แก้ CACHE, title, ไอคอน; `registration.update()`; reload | AC6: เปิดครั้งถัดไปได้ไฟล์ใหม่ | cache v3 สร้าง และ v2 ถูกลบ (skipWaiting + clients.claim); หน้าที่เปิดค้างยังเป็นโค้ดเก่าจนกว่าจะ reload; reload แล้วได้ title และไอคอนใหม่ทันที ไม่มี UI แจ้งว่ามีเวอร์ชันใหม่ | PASS | - | 10-pwa7.js |
| PWA-18 | Update path: ลืมเปลี่ยน CACHE | แก้ไอคอนโดยไม่เปลี่ยน CACHE | (spec: ต้องเปลี่ยน CACHE ทุกครั้ง) | HTML ใหม่ถึงเสมอ (network-first) แต่ไฟล์อื่นเป็น stale-while-revalidate: reload ครั้งที่ 1 ยังได้ไฟล์เก่า (4762 bytes) ครั้งที่ 2 จึงได้ใหม่ (4765) ขึ้นกับวินัยคนปล่อยเวอร์ชัน ไม่มี CI check | PASS (ตามพฤติกรรมที่ออกแบบ) | Low | 10-pwa7.js |
| PWA-19 | Source/build sync | build.py ใน scratch เทียบ index.html | index.html ตรง kinnai-prototype.html | `cmp` เท่ากัน (IN_SYNC) | PASS | - | shell |

## ตารางผลทดสอบ: Solo regression (ใช้ engine ร่วมกับ Kampai)

| ID | Test | Steps | Expected (spec) | Actual | Verdict | Severity | Evidence |
|---|---|---|---|---|---|---|---|
| SOLO-01 | Defaults + แตะน้อย | เปิดแท็บ Solo ครั้งแรก | SOLO-001 AC1: งบ 4 ระดับ, แนว, ระยะ 500ม./1/2/5 พร้อมค่าเริ่มต้น; E2E <=3 แตะ | ค่าเริ่มต้น ฿101–200 / อะไรก็ได้ / 2 กม.; 1 แตะ (go) ก็ได้ผล, 2 แตะจนยืนยัน (go, pick) | PASS | - | 10-solo1.js |
| SOLO-02 | Shortlist | กด go | SOLO-002 AC1: 3 ร้าน, ร้านแรก "ตรงที่สุด", เหตุผล >=2 | 3 ร้าน, ป้ายตรงที่สุดที่ร้านแรก, เหตุผล 3 ข้อต่อร้าน, แสดงราคา ระยะ คะแนน | PASS | - | 10-solo1.js |
| SOLO-03 | Reroll ไม่ซ้ำ + วนกลับ | reroll 4 ครั้ง (candidate 9 ร้าน) | SOLO-002 AC4 | 3 ชุดแรกไม่ซ้ำกัน (6,14,2 / 11,5,1 / 12,3,7); ชุดที่ 4 วนกลับชุดแรกพร้อมข้อความ "ดูครบทุกร้านแล้ว วนกลับมาชุดแรก"; event `shortlist_rerolled` | PASS | - | 10-solo1.js |
| SOLO-04 | Budget cap (D-002) | ทุกระดับงบ ไล่ reroll ครบ | ราคาไม่เกินเพดาน (SOLO-001 AC3) | b1 สูงสุด 90, b2 180, b3 290, b4 550; เกินเพดาน 0 ร้านทุกระดับ | PASS | - | 10-solo2.js |
| SOLO-05 | ยืนยัน + TTY + ไม่ขอ login ก่อนยืนยัน | ดู log ก่อน/หลัง pick | SOLO-003, D-017: login เสนอหลังตัดสินใจเท่านั้น | `auth_screen_shown` ขึ้นพร้อม `decision_confirmed` (หลังยืนยัน) ไม่มี auth ก่อน pick; TTY แสดง 4.8 วินาที; ใน phone viewport ได้ตัดสินด้วย 2 แตะ | PASS | - | 10-solo1.js, 10-solo-done.png |
| SOLO-06 | Login offer ข้ามได้ ไม่ขึ้นซ้ำ 7 วัน | authlater แล้วตัดสินใจอีกมื้อ | AUTH-001, D-017, A-007 | ไม่ขึ้นซ้ำ (`offerauth` count 0) | PASS | - | 10-solo3.js |
| SOLO-07 | Duplicate confirm | กด "จำลองการกดยืนยันซ้ำ" 2 ครั้ง | SOLO-003 AC3: มี decision เดียว | log `decision_confirmed {ignored:duplicate}` ประวัติใน Me มี 1 รายการ | PASS | - | 10-solo1.js |
| SOLO-08 | Map + feedback | กด map, 👎 + เหตุผล, 👍 | SOLO-004/005 | map เปิด Google Maps `target=_blank rel=noopener` URL ถูกต้อง (ใช้ชื่อย่านที่เลือก); 👎 ตัดร้านออกจากผลถัด ๆ ไป (ทดสอบ 5 ชุด ไม่กลับมา); 👍 ดันร้านขึ้นอันดับ 1 พร้อมเหตุผล "คุณเคยกดถูกใจร้านนี้" | PASS | - | 10-solo1.js, 10-solo2.js |
| SOLO-09 | Scenario: slow | เลือกจำลอง slow แล้ว go | SOLO-002 AC7: skeleton และ "หลัง 2 วินาที" แสดงข้อความช้า | skeleton แสดง; ข้อความ "เน็ตช้ากว่าปกติ" ขึ้นที่ 0.5 วินาที (ทันที ไม่รอ 2 วินาที) ผลมาที่ ~2.8 วินาที | FAIL (เล็กน้อย) | Low | 10-solo2.js (slow_500=1) |
| SOLO-10 | Scenario: few (1 ร้าน) | few → relax | SOLO-002 AC2 | "เจอแค่ 1 ร้านที่ตรงเงื่อนไข" + ปุ่มขยาย; relax ได้ 3 ร้าน, event `filters_relaxed` | PASS | - | 10-solo2.js |
| SOLO-11 | Scenario: none | none → relax | SOLO-002 AC3 | empty state พร้อมคำแนะนำ + "ขยายเงื่อนไขแล้วหาใหม่" ได้ 3 ร้าน (หมายเหตุ: สถานการณ์จำลองถูกรีเซ็ตเป็น normal เมื่อกดขยาย) ไม่ได้ทดสอบกรณีระยะสูงสุด 5 กม. → เปลี่ยนเป็น "อะไรก็ได้" ด้วยข้อมูลจริง | PASS / UNKNOWN (ขั้นสุดท้ายของ relax) | - | 10-solo2.js |
| SOLO-12 | Scenario: error | error → retry | SOLO-002 AC5: เงื่อนไขไม่หาย | error state + "ลองอีกครั้ง"/"กลับไปแก้เงื่อนไข", เงื่อนไข (฿201–400, ญี่ปุ่น) ยังอยู่, retry ได้ผล, event `recommendation_failed` | PASS | - | 10-solo2.js, 10-solo-error.png |
| SOLO-13 | Location denied + area pick | loc=denied; ปุ่ม go, เลือกย่านทั้ง 4 | SOLO-001 AC5: go ปิดจนเลือกย่าน | go disabled จนเลือกย่าน, มี 4 ย่าน, events `location_permission`, `area_selected`; กลับเป็น granted แล้วล้างย่าน | PASS | - | 10-solo2.js |
| SOLO-14 | ย่านมีผลต่อผลลัพธ์ | เลือก 4 ย่าน, เทียบผล | (spec ไม่ชัด) | รายการร้านและระยะเหมือนกันทุกย่าน (ข้อมูลจำลองอิงอโศก); ย่านมีผลเฉพาะ query ของลิงก์แผนที่ ขณะที่หน้าผลลัพธ์ยังบอกเดิน "500 ม." เหมือนกัน | UNKNOWN (ข้อจำกัดข้อมูลจำลอง?) | Low | 10-solo2.js (byArea) |
| SOLO-15 | จำค่าที่เลือก | เปลี่ยนงบ/แนว/ระยะ แล้ว reload | SOLO-001 AC2 | คืนค่า ฿201–400 / ข้าว / 5 กม. | PASS | - | 10-solo2.js |
| SOLO-16 | Thai/English parity | EN ตลอด home, loading, results, done, fb, none/few/error, denied, slow, Me, ยืนยันลบ | SOLO-001 AC6: ข้อความทั้งหมดเป็นอังกฤษ | ไม่เหลืออักษรไทยนอกปุ่มสลับภาษา "ไทย" และสัญลักษณ์ ฿; ชื่อร้านแปลครบ; ภาษาคงอยู่หลัง reload | PASS | - | 10-solo3.js |
| SOLO-17 | Me tab | ดู Me หลังตัดสินใจ, ลบข้อมูล | ประวัติ ความชอบ privacy (AUTH-001, PRIV) | แสดงความชอบ (งบ/แนว/ระยะ/ที่ชอบ/ที่ซ่อน), กลุ่มที่เคยจัด, มื้อล่าสุด Solo (ชื่อ + เวลา), ข้อความความเป็นส่วนตัว, ลบ 2 ขั้น (ยืนยัน/ยกเลิก) หลังลบ localStorage ว่าง ประวัติและร้านที่ซ่อนถูกล้าง | PASS | - | 10-solo3.js, 10-solo-me-en.png |
| SOLO-18 | กด go รัว + สลับแท็บกลางโหลด | dblclick go; ออกแท็บตอนโหลดแล้วกลับ | SOLO-001 edge: ไม่ยิงคำขอซ้อน | ไม่ซ้อน (คลิกที่ 2 ตกบน skeleton), กลับมาเห็นผลปกติ ไม่มี pageerror ในทุกสคริปต์ | PASS | - | 10-solo3.js |
| SOLO-19 | Analytics fields ของ decision_confirmed | ดู event | SOLO-003 Analytics: `rerolls`, `backgrounded` | event มี decision_id, restaurant, time_to_yes_ms, within_target แต่ไม่มี `rerolls` และ `backgrounded` | FAIL (เล็กน้อย) | Low | 10-solo1.js (log1) |

## Defects (เรียงตามความสำคัญ)

### PWA
1. **PWA-D1 (Medium): service worker แคช response 404/error ทับ app shell** (`sw.js` navigate handler: `caches.open(CACHE).then(c => c.put('index.html', copy))` ไม่ตรวจ `res.ok`) ผลที่สังเกตได้: ออนไลน์ เปิด URL ใดก็ได้ใต้ scope ที่ 404 (เช่นลิงก์พิมพ์ผิด) แล้วออฟไลน์ เปิดแอปจะเห็นหน้า Error 404 จนกว่าจะได้ออนไลน์และโหลดหน้าจริงอีกครั้ง ขัดกับ PWA-001 AC5 (ออฟไลน์เปิดได้จาก shell) ข้อสังเกต: ผลกระทบจริงขึ้นกับว่า host (เช่น GitHub Pages) ตอบ 404 อย่างไรสำหรับ path ที่ไม่มี และผู้ใช้เปิด path แบบนั้นหรือไม่ ยังไม่ได้ทดสอบกับโฮสต์จริง
2. **PWA-D2 (Low, observation): ไม่มีกลไกแจ้งว่ามีเวอร์ชันใหม่** หน้าที่เปิดค้างอยู่ใช้โค้ดเก่าต่อหลัง SW ใหม่ activate (skipWaiting+claim) และจะได้ใหม่เมื่อ reload เท่านั้น สอดคล้อง AC6 ("เปิดแอปครั้งถัดไป") แต่ผู้ใช้ที่เปิดแอปค้างไว้นานจะเห็นโค้ดเก่า และการ cache ไฟล์ที่ไม่ใช่ HTML แบบ stale-while-revalidate ทำให้ถ้าลืมเปลี่ยน `CACHE` ไอคอน/manifest ใหม่ช้าไป 1 โหลด ตรวจ CI ยังไม่มี

### Solo
3. **SOLO-D1 (Low):** ข้อความ "เน็ตช้ากว่าปกติ" ขึ้นทันทีเมื่อเลือกสถานการณ์ slow (0.5 วินาที) ไม่ใช่หลัง 2 วินาทีตาม SOLO-002 AC7 (โค้ด `vLoading` เช็คเฉพาะ `scenario==='slow'` ไม่มีตัวจับเวลา)
4. **SOLO-D2 (Low):** event `decision_confirmed` ไม่มี `rerolls` และ `backgrounded` ตาม SOLO-003 Analytics (ผลต่อ ANL-001: วัดผล reroll ต่อการตัดสินใจไม่ได้)

ไม่พบ defect ใน Solo ที่เกี่ยวกับ engine ร่วมกับ Kampai (budget cap, reroll, 👎, 👍, relax)

## Spec gaps / ambiguities
- G1: PWA-001 AC4 ("เปิดจากแอปที่ติดตั้งแล้วไม่แสดงการ์ดอีก") กับ AC8 ("การ์ดอยู่ในเมนู ฉันเสมอ") ขัดกัน ถ้าอ่านตรงตัว prototype เลือกซ่อนการ์ดทุกที่ใน standalone รวมหน้า Me ควรระบุให้ชัด
- G2: AC5 ไม่ได้กำหนดว่าเมื่อออฟไลน์ ฟีเจอร์ใดต้องแสดง error state (ใน prototype ทุกอย่างทำงานต่อได้ ยกเว้นลิงก์แผนที่) และไม่ได้กำหนดว่าต้องมีข้อความนั้นเมื่อเปิดแอปตอนออฟไลน์อยู่แล้วหรือเมื่อตกออฟไลน์ระหว่างใช้ (prototype ทำทั้งสองอย่าง)
- G3: AC6 ไม่ได้ระบุกลไกแจ้งผู้ใช้เมื่อมีเวอร์ชันใหม่ระหว่างที่แอปเปิดค้าง และไม่ได้ระบุว่า non-HTML ไฟล์ต้อง fresh ทันทีหรือไม่
- G4: Analytics `went_offline` ไม่ระบุว่านับเมื่อเปิดแอปตอนออฟไลน์ด้วยหรือไม่; `app_opened_standalone` ก็ไม่ได้ทดสอบจริง (standalone ตรวจได้เฉพาะ stub)
- G5: SOLO-001 ไม่ระบุว่า "ย่านที่เลือก" ต้องเปลี่ยนผลลัพธ์/ระยะอย่างไร ในต้นแบบไม่มีผลต่อรายการร้าน
- G6: SOLO-002 relax ขั้นสุดท้าย (ระยะ 5 กม. แล้วเปลี่ยนเป็น "อะไรก็ได้") ไม่มี fixture ที่ทำให้เกิดสถานการณ์นี้ได้โดยธรรมชาติ ทดสอบผ่านโค้ดไม่ได้ด้วยข้อมูลปัจจุบัน
- G7: งบ "฿400+" รวมร้านราคาต่ำด้วยตามหลัก cap (D-002) แต่ป้ายอ่านเหมือน "400 ขึ้นไป" อาจทำให้ผู้ใช้เข้าใจผิด ต้องดูว่าตั้งใจหรือไม่

## Suggestions (ความเห็น แยกจากข้อสังเกตข้างต้น)
- แก้ PWA-D1: ใน navigate handler แคชเฉพาะเมื่อ `res.ok` (และไม่ใช่ redirect) และให้ fallback ออฟไลน์ใช้ cache entry ที่รู้ว่าดี; อาจเพิ่ม E2E "404 แล้วออฟไลน์" ในชุดทดสอบ PWA
- เพิ่มการตรวจใน CI/ build.py ว่า `sw.js` CACHE เปลี่ยนเมื่อไฟล์ใน SHELL เปลี่ยน (เช่น ใส่ hash ของไฟล์ใน CACHE อัตโนมัติ)
- พิจารณาแจ้งผู้ใช้ "มีเวอร์ชันใหม่ กดเพื่อโหลดใหม่" เมื่อ SW ใหม่ controllerchange
- ใช้ตัวจับเวลา 2 วินาทีสำหรับข้อความ slow และเพิ่ม `rerolls`, `backgrounded` ใน `decision_confirmed`
- ทดสอบจริงบน HTTPS + Chrome Android + iPhone Safari + เปิดจาก LINE ก่อนสรุปว่า PWA-001 ผ่าน (ตามที่ DEPLOY.md ระบุไว้เองว่ายังไม่ได้ทำ)
- สำหรับ standalone ในชุด E2E ควรใช้ `addInitScript` หรือ Chromium ที่รองรับ override display-mode เพราะ `Emulation.setEmulatedMedia` ใช้ไม่ได้ใน Playwright รุ่นนี้

## สรุปจำนวน
PASS 28 (รวม PASS แบบมีเงื่อนไข), FAIL 3 (PWA-08, SOLO-09, SOLO-19), BLOCKED 1 (PWA-09), UNKNOWN 4 (PWA-04, PWA-11, SOLO-14, และส่วน relax ขั้นสุดท้ายใน SOLO-11) นับ PWA-12 เป็น PASS (synthetic) ส่วนที่เป็นของจริงยัง UNKNOWN
