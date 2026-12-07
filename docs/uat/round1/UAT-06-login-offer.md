# UAT-06 Login offer หลังตัดสินใจ (AUTH-001 / D-017)

ผู้ทดสอบ: Claude (UAT) · เป้าหมาย `prototype/index.html` · เครื่องมือ Playwright (desktop 1280x1000 และ Pixel 7)
สคริปต์/หลักฐาน: `scratchpad/uat/06-a.js` ถึง `06-f.js`, `06-lib.js`, `06-lib2.js`; ภาพ `06-solo-offer.png`, `06-group-offer.png`, `06-line-offer.png`, `06-participant.png`, `06-tie.png`, `06-noresult.png`, `06-mobile-saved.png`
หมายเหตุวิธีทดสอบ: การ seed localStorage ใช้ `addInitScript` (ตั้ง `kinnai_proto_v3`) การเสมอ (tie) บังคับโดยเลือกชิป kmy ตัวที่ 3 แล้วโหวตการ์ดที่มี 1 เสียง ผมไม่แก้ไฟล์ใน /home/user/kinnai

## ตารางผลการทดสอบ

| ID | Test | Steps | Expected (spec) | Actual | Verdict | Severity | Evidence |
|---|---|---|---|---|---|---|---|
| T01 | ไม่มี offer ก่อนตัดสินใจ | เปิดแอปใหม่, ดูหน้า Kampai, Solo home, Solo results | AUTH-001 AC1: ใช้งานจนตัดสินใจโดยไม่เห็นหน้า login | ไม่มี `offerauth` ทั้ง 3 หน้า, ไม่มี event `auth_screen_shown` ใน log | PASS | - | 06-a.js (T1) |
| T02 | Offer หลัง Solo done | pick ร้านแรก | AC3: เห็น "บันทึกไว้จัดครั้งหน้า", ปุ่ม Apple/Google, "ไว้ทีหลัง" ไม่บล็อกแผนที่ | มีครบ 3 ปุ่ม, ปุ่ม `map` อยู่ก่อน offer ใน DOM และกดได้, ข้อความ "ข้ามได้ ไม่กระทบผลที่ได้" | PASS | - | 06-solo-offer.png |
| T03 | Offer หลัง Group done | สร้างกลุ่ม > โหวต > kclose > kconfirm | AC3 + GRP-004 AC5: offer ใต้ปุ่มหลักในหน้าผลสรุป | เห็น offer ที่ step 4 (หลัง kconfirm) ใต้ `kmap`/`kcopy2`; trigger = post_decision_group | PASS | - | 06-group-offer.png |
| T04 | Offer ไม่ขึ้นก่อนยืนยันกลุ่ม | ดู step 2 (ชวน), 3 (โหวต), หน้าผู้ชนะก่อน kconfirm, หน้าเสมอ, หน้าปิดไม่มีผล | AC3 "ตัดสินใจสำเร็จแล้ว" | ไม่มี offer จนกด kconfirm; หลัง kpick (ก่อน kconfirm) ก็ไม่มี | PASS | - | 06-f.js, 06-tie.png, 06-noresult.png |
| T05 | ผู้ร่วมกลุ่มไม่เห็น login | povstart > pjoin > pcui > pvote > ผลลัพธ์ | AC2 / D-017 / GRP-003 | ไม่มี offerauth, ไม่มีข้อความ Apple/Google/เข้าสู่ระบบ, ไม่มี auth event; มี pmap/pcta ครบ | PASS | - | 06-participant.png |
| T06 | Apple confirm flow | offerauth apple > authok | AC4: ไม่เกิน 2 แตะ ไม่มีฟอร์ม | 2 แตะ, auth.ids=['apple'], event auth_completed taps:2 | PASS | - | 06-a.js (T4) |
| T07 | Google confirm + บันทึกแล้ว | offerauth google > authok (desktop และ Pixel 7 tap) | success note 'บันทึกแล้ว' | แสดง "บันทึกแล้ว ครั้งหน้าข้อมูลของคุณจะตามไปทุกเครื่อง" ปุ่ม offer หาย; mobile ไม่มี horizontal scroll | PASS | - | 06-mobile-saved.png |
| T08 | Cancel flow | offerauth apple > authno | AC6: อยู่หน้าผลเดิม มีข้อความสาเหตุ เลือกช่องทางอื่นหรือข้ามได้ | แสดง "ยังไม่ได้เข้าสู่ระบบ ลองอีกครั้งหรือข้ามได้ ผลที่ได้ไม่เปลี่ยน"; ผลและ map ยังอยู่; ปุ่ม Apple/Google กลับมา; event auth_cancelled | PASS (ดูข้อสังเกต D-05 เรื่อง auth_failed) | - | 06-a.js (T3) |
| T09 | ไว้ทีหลัง + event | กด authlater (group และ solo) | AC5 + ANALYTICS: auth_dismissed {trigger}; บันทึก authDismissedAt | offer หาย, `authDismissedAt` = timestamp ใน localStorage, event `auth_dismissed {"trigger":"post_decision_group"}` | PASS | - | 06-b.js (G2) |
| T10 | ไม่ขอซ้ำใน 7 วัน | ตั้ง authDismissedAt = now-6d, -6.99d, -7.01d, -8d แล้วทำ Solo | A-007: ไม่ขอซ้ำใน 7 วัน | 6d และ 6.99d: ไม่แสดง (และไม่ log auth_screen_shown); 7.01d และ 8d: แสดง | PASS | - | 06-b.js (7D) |
| T11 | Dismiss ข้าม trigger + reload | ไว้ทีหลังใน group แล้ว solo, reload แล้ว solo อีก | dismiss ใช้ร่วมกัน คงอยู่หลัง reload | solo ไม่เห็น offer ทั้งก่อนและหลัง reload, authDismissedAt เท่าเดิม | PASS | - | 06-b.js |
| T12 | ไว้ทีหลังแล้วเข้าได้จากเมนู ฉัน | dismissed 1 วัน > Me > signin | AC5: login ได้ตลอดจากเมนู "ฉัน" | การ์ด "ยังไม่ได้เข้าสู่ระบบ" ข้อความอธิบายว่าข้อมูลอยู่ในเบราว์เซอร์นี้และหายถ้าล้าง, ปุ่มเข้าสู่ระบบ > offer inline (trigger me_tab) ไม่มีปุ่ม "ไว้ทีหลัง" (ตั้งใจ) | PASS | - | 06-b.js (ME) |
| T13 | Reload persistence | login แล้ว reload | session คงอยู่ | `auth.ids` ยังอยู่หลัง reload, Me แสดง Google "เชื่อมแล้ว" | PASS | - | 06-a.js (T5) |
| T14 | LINE in-app (จำลอง app/line) | `app=line` > solo done และ group done | R-008 / AUTH-001 ข้อจำกัดบนเว็บ: ข้อความ + ปุ่ม "เปิดใน Safari/Chrome" + เตือนข้อมูลไม่ตามไป | แสดง notice ตรงตามสเปก + ปุ่ม `openext`; ซ่อน Apple/Google ทั้งคู่ (ไม่ใช่เฉพาะ Google); map ยังกดได้; "ไว้ทีหลัง" ยังมี; event auth_screen_shown in_app_browser:true | PASS | - | 06-line-offer.png |
| T15 | openext | กด openext | แจ้ง session ใหม่ | แสดง "เปิดในเบราว์เซอร์ใหม่แล้ว (จำลอง) เบราว์เซอร์ใหม่เป็น session ใหม่ ข้อมูลที่ทำไว้ในหน้าเดิมไม่ตามไป" แล้วแสดงปุ่ม Apple/Google; event auth_open_external (ไม่อยู่ใน ANALYTICS_PLAN) | PASS (ดู S-04) | Low | 06-c.js (L2) |
| T16 | ตรวจ LINE จริงจาก User-Agent | UA ขึ้นต้น `... Line/13.0.0` (ไม่กด app/line) | AUTH-001: "ถ้าตรวจพบ in-app browser" | offer แสดงปุ่ม Apple/Google ปกติ, `in_app_browser:false` ใน log ขณะที่ `vInstall` ใช้ `realInApp()` ตรวจ UA ได้ (ไม่สอดคล้องกัน) | FAIL | Medium | 06-c.js (L4); โค้ด `vOffer` ใช้เฉพาะ `S.inApp` |
| T17 | Platform order (iOS Apple ก่อน / Android Google ก่อน) | UA iPhone และ Android | AC3: iOS แสดง Apple ก่อน, Android แสดง Google ก่อน | ทั้งสอง UA แสดง Apple แล้ว Google เหมือนกัน | FAIL | Low | 06-b.js (ORDER) |
| T18 | Me tab: sign-in, link, unlink | login Google > link Apple > unlink Google | AC7, AC9: ปุ่ม unlink ไม่แสดงเมื่อเหลือช่องทางเดียว | หลัง link เห็น unlink 2 ปุ่ม; หลัง unlink เหลือ Apple ไม่มีปุ่ม unlink และมีข้อความ "ต้องเหลืออย่างน้อย 1 ช่องทาง"; events identity_linked / identity_unlinked | PASS | - | 06-d.js (D2) |
| T19 | Link ช่องทางที่ผูกบัญชีอื่น | - | AC8: แจ้งและไม่รวมอัตโนมัติ | ไม่มีสถานการณ์/โค้ดรองรับ (link สำเร็จเสมอ) | UNKNOWN (ไม่ได้ทำใน prototype) | Low | อ่านโค้ด `link:` |
| T20 | Signout / signin ใหม่ | signout > ดู Me > signin ช่องทางเดิม | AC11: ความชอบและประวัติยังอยู่ | auth=null แต่ prefs/hist/groups อยู่ใน localStorage; login ใหม่เห็น "ทีมทดสอบ" ครบ; event signed_out (ไม่มี `scope`) | PASS (ข้อจำกัด: จำลองในเบราว์เซอร์เดียว ไม่พิสูจน์ cross-device) | - | 06-d.js (D3) |
| T21 | ข้อมูลก่อน login คงอยู่หลัง login | seed liked/disliked/hist/groups/bud/cui/rad แล้ว login | AC4: ไม่หาย | ทุก field เหมือนเดิม | PASS | - | 06-d.js (D1) |
| T22 | ลบบัญชี 2 ขั้น | del1 > del0 (ยกเลิก) > del1 > del2 | AC10: ยืนยัน, ลบข้อมูลทั้งหมด, กลับสถานะใหม่ | del1 แสดงข้อความ "ลบบัญชี ความชอบ และประวัติทั้งหมด กู้คืนไม่ได้" + ลบเลย/ยกเลิก; ยกเลิกแล้ว auth ยังอยู่; del2: `localStorage[kinnai_proto_v3]` = null (รวม authDismissedAt, installDismissed, prefs, hist, groups, auth) ภาษาคงไว้; reload ยัง null; ทำได้ทั้งขณะ anonymous; event account_deleted | PASS | - | 06-d.js (D4,D5), 06-e.js |
| T23 | State ในหน้าหลังลบบัญชี | Solo done > login/dismiss > Me > ลบ > กลับ Solo | กลับสู่สถานะใหม่ (AC10) | หน้า Solo ยังแสดงผลการตัดสินใจเดิม (S.decision ในหน่วยความจำไม่ถูกล้าง) และ offer แสดงซ้ำ; ถ้าเป็นผู้ที่ login อยู่ ยังเห็นหน้า done เดิม | FAIL | Low | 06-d.js (D6, D7) |
| T24 | Offer ขึ้นซ้ำในกลุ่มที่สองของ session | กลุ่มที่ 1 ยืนยัน > kreset > กลุ่มที่ 2 ยืนยัน (ไม่ dismiss) | offer ต่อ decision | แสดงอีกครั้ง, auth_screen_shown 2 ครั้ง | PASS | - | 06-f.js |
| T25 | ผู้จัดที่ login แล้ว | login > สร้างกลุ่ม > จบ | ไม่แสดง offer | ไม่มี offer, `group_created.organizer_logged_in:true`; ไม่มี note "บันทึกแล้ว" (แสดงเฉพาะทันทีหลังสำเร็จ) | PASS | - | 06-f.js |
| T26 | Events vs ANALYTICS_PLAN | ดู log ทุก flow | auth_screen_shown {platform, trigger}; auth_completed {method,is_new_user,duration_ms}; auth_cancelled/auth_failed {method,reason}; signed_out/account_deleted {scope} | ดูรายการ D-03 ถึง D-06 ด้านล่าง: ขาด `platform`, `duration_ms`, `reason`, `auth_failed`, scope ของ signed_out | FAIL | Medium | log ใน 06-a.js, 06-d.js |
| T27 | Offer ไม่บล็อกผลและแผนที่ | ดู DOM order + กด map หลัง offer ขึ้น/ระหว่าง prompt | AC3 | ปุ่ม map/kmap อยู่เหนือ offer เสมอ ทุก state (prompt, cancel msg, LINE) และยังอยู่ใน DOM | PASS | - | 06-b.js, 06-c.js |
| T28 | EN text | สลับ EN แล้ว solo done | สองภาษา | "Save this for next time / Continue with Apple / Not now" ครบ | PASS | - | 06-d.js (E1) |
| T29 | Apple token revoke, Supabase linkIdentity จริง, Apple "hide email", offline login, refresh token หมดอายุ | - | AC4, AC10, Edge cases | prototype เป็น simulation ทดสอบไม่ได้ | UNKNOWN | - | - |

สรุปการนับ: PASS 23 · FAIL 4 (T16, T17, T23, T26) · UNKNOWN 2 (T19, T29) รวม 29 รายการ

## Defects (เรียงตามความสำคัญ)

**D-01 (Medium) Events ของ login ไม่ครบตาม ANALYTICS_PLAN** (T26)
- ข้อเท็จจริง: `auth_screen_shown` มี `trigger` และ `in_app_browser` แต่ไม่มี `platform`; `auth_completed` ไม่มี `duration_ms` (มี `taps` ซึ่งไม่อยู่ในแผน); `auth_cancelled` ไม่มี `reason`; ไม่มี `auth_failed` เลย (ไม่มีทางจำลองผิดพลาด/ไม่มีเครือข่าย); `signed_out` ไม่มี `scope`; `account_deleted.scope` เป็นรายการข้อมูล ("account,preferences,history,groups") ไม่ใช่ค่า scope; ตัวชี้วัด login conversion ที่แยกตาม platform (ANALYTICS_PLAN §4) คำนวณจาก prototype ไม่ได้
- อ้างอิง: ANALYTICS_PLAN ตาราง event auth_* และ KPI "Login prompt conversion"

**D-02 (Medium) ตรวจ in-app browser จริงจาก User-Agent ไม่ได้ใน login offer** (T16)
- ข้อเท็จจริง: `vOffer` ใช้ `S.inApp` (ปุ่มจำลอง) เท่านั้น ขณะที่การ์ดติดตั้ง PWA ใช้ `S.inApp||realInApp()` ผู้ใช้ LINE จริงจะเห็นปุ่ม Apple/Google ปกติ ซึ่งตรงกับเหตุผลของ R-008 ว่า Google จะปฏิเสธ
- อ้างอิง: AUTH-001 "ข้อจำกัดบนเว็บ: ถ้าตรวจพบ in-app browser"

**D-03 (Low) ลำดับปุ่มตามแพลตฟอร์มไม่ทำงาน** (T17) iOS และ Android ได้ Apple ก่อนเสมอ (AC3 ต้องการ iOS Apple ก่อน, Android Google ก่อน)

**D-04 (Low) ลบบัญชีไม่ล้าง state ในหน้า** (T23) หน้า Solo done / กลุ่มที่ยืนยันแล้วในหน่วยความจำคงอยู่หลังลบ จึงดูไม่ "กลับสู่สถานะใหม่" (AC10) ข้อมูลใน localStorage ถูกล้างจริง

**D-05 (Low) ไม่มีเส้นทาง auth_failed / กรณีผิดพลาด** ปุ่มยกเลิกเป็นทางเดียวที่ได้ข้อความ AC6; ข้อความไม่ระบุสาเหตุเฉพาะ (ยกเลิก vs ผิดพลาด vs ไม่มีเครือข่าย) AC6 ระบุ "ข้อความบอกสาเหตุ"

## Spec gaps / ambiguities

- S-01 AC3 "หน้าผลสรุปแสดง": prototype แสดง offer ที่หน้ายืนยันสุดท้าย (หลัง kconfirm) ไม่ใช่หน้าผู้ชนะที่ยังรอ "ยืนยันให้ทั้งกลุ่ม" สเปกควรระบุว่า "decision สำเร็จ" นับที่ `group_decision_confirmed`
- S-02 AC8 (ช่องทางผูกบัญชีอื่น) ไม่มีกรณีใน prototype จึงยังไม่ได้เห็นข้อความที่ต้องใช้
- S-03 A-007 ไม่ระบุว่า dismiss ใช้ร่วมกันทุก trigger หรือแยก (prototype ใช้ร่วม key เดียว `authDismissedAt`) และไม่ระบุว่า sign out/ลบบัญชีรีเซ็ตตัวนับหรือไม่ (ลบบัญชีรีเซ็ต, sign out ไม่รีเซ็ต)
- S-04 `auth_open_external` และ `sim_open_from` ไม่อยู่ใน ANALYTICS_PLAN; ANALYTICS_PLAN ไม่มี `identity_unlinked` ใน KPI แต่อยู่ในตาราง (ตรงกับ prototype)
- S-05 ในโหมด LINE prototype ซ่อน Apple ด้วย สเปกพูดเฉพาะ Google ไม่อนุญาต ไม่ชัดว่า Apple ใน webview ควรซ่อนหรือไม่
- S-06 Me tab ไม่มี success note "บันทึกแล้ว" หลัง login (เห็นแค่การ์ดบัญชีที่เชื่อม) สเปกไม่ได้ระบุ
- S-07 "Sign out แล้ว login ใหม่ข้อมูลยังอยู่" (AC11) ใน prototype ผ่านเพราะข้อมูลอยู่ใน localStorage เดียวกัน ไม่พิสูจน์พฤติกรรมข้ามเครื่อง/ข้ามเบราว์เซอร์ (ต้องทดสอบกับ backend จริง)
- ไม่ implement ใน prototype (รายการ): การจัดลำดับตามแพลตฟอร์ม (AC3), conflict ของช่องทางที่ผูกบัญชีอื่น (AC8), revoke token Apple (AC10), เส้นทาง auth_failed/ไม่มีเครือข่าย/ไม่มีบัญชี Google, ตรวจ in-app จาก UA ใน offer, `platform` และ `duration_ms`, ข้อความเมื่อล้างข้อมูลเบราว์เซอร์ในหน้าผลสรุป (Edge case: "หน้าผลสรุปต้องบอกเหตุผลที่ควรบันทึก" มีเพียงข้อความทั่วไป "ข้ามได้ ไม่กระทบผล" และคำว่า "ตามไปทุกเครื่อง" ซึ่งไม่ได้พูดถึงความเสี่ยงข้อมูลหาย; ข้อความนั้นอยู่เฉพาะการ์ดใน Me)

## Suggestions (ความเห็น แยกจากข้อเท็จจริง)

- เพิ่ม `platform` (ios/android/desktop) ลงใน `auth_screen_shown` และใช้ค่าเดียวกันจัดลำดับปุ่ม เพื่อปิด D-01/D-03 ในครั้งเดียว
- ให้ `vOffer` ใช้ `S.inApp||realInApp()` เหมือน `vInstall`
- เพิ่มปุ่มจำลอง "login ล้มเหลว/ไม่มีเครือข่าย" ในคอนโซลเพื่อทดสอบ AC6 และ `auth_failed`
- เพิ่มบรรทัดในข้อเสนอที่หน้าผลสรุปว่า "ถ้าล้างข้อมูลเบราว์เซอร์ ประวัติจะหาย" ตาม Edge case ของ AUTH-001
- ล้าง S.decision/K เมื่อ del2 เพื่อให้ "กลับสู่สถานะใหม่" สมบูรณ์
