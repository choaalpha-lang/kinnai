# ติดตั้ง KinNai ลงมือถือ (PWA)

`prototype/index.html` เป็นเว็บแอปที่ติดตั้งลงหน้าจอหลักของมือถือได้ (PWA) ไม่ผ่าน App Store หรือ Google Play (D-024)
ข้อมูลในแอปเป็นข้อมูลจำลองทั้งหมด

## ต้องมีอะไรก่อนติดตั้งได้

เบราว์เซอร์ติดตั้งเว็บแอปได้เมื่อเปิดผ่าน **HTTPS** เท่านั้น (ยกเว้น `localhost`) ไฟล์ที่ต้องโฮสต์ด้วยกัน:

```
index.html
sw.js
manifest.webmanifest
icons/  (icon.svg, icon-192.png, icon-512.png, icon-maskable-512.png, apple-touch-icon.png)
fonts/  (Prompt woff2 ชุด thai และ latin รวม 8 ไฟล์ + OFL-Prompt.txt ต้องโฮสต์ด้วยกัน ถ้าขาด service worker จะติดตั้งไม่สำเร็จเพราะ precache ฟอนต์)
```

ใช้พาธแบบสัมพัทธ์ทั้งหมด จึงวางไว้ที่รากโดเมนหรือในโฟลเดอร์ย่อย (เช่น `https://ชื่อ.github.io/kinnai/`) ก็ได้

## ตัวเลือกการโฮสต์ (ยังไม่ได้เลือกโฮสต์ Q-020)

**A. GitHub Pages (มี workflow ให้แล้ว `.github/workflows/deploy-pwa.yml`)**
1. สร้างสาขา `main` ใน repo และรวมโค้ดเข้า `main` (workflow ทำงานเฉพาะเมื่อ push เข้า `main`)
2. Settings → Pages → Source เลือก **GitHub Actions**
3. push เข้า `main` หรือกด Run workflow ที่แท็บ Actions แล้วรอลิงก์ที่ขึ้นใน job
4. ข้อควรตรวจ: repo แบบ private ใช้ Pages ได้หรือไม่ขึ้นกับแผนของ GitHub (UNKNOWN ยังไม่ได้ตรวจ) workflow นี้ยังไม่เคยรันจริง

**B. host แบบ static อื่น** (Netlify, Cloudflare Pages, Vercel) อัปโหลดไฟล์ในรายการด้านบนทั้งชุด ยังไม่ได้ทดสอบ เงื่อนไขของแผนฟรีสำหรับการใช้งานเชิงพาณิชย์ยังไม่ได้ตรวจ (Q-011)

## ติดตั้งบนมือถือ

- **Android (Chrome):** เปิดลิงก์ → กดปุ่ม "ติดตั้งแอป" ในแอป หรือเมนู ⋮ → "ติดตั้งแอป" / "เพิ่มไปยังหน้าจอหลัก"
- **iPhone (Safari):** เปิดลิงก์ → แตะแชร์ ⬆︎ → "เพิ่มลงหน้าจอโฮม" → "เพิ่ม" (iOS ไม่มีปุ่มติดตั้งอัตโนมัติ)
- **ถ้าได้ลิงก์ใน LINE:** แอปแชตติดตั้งไม่ได้ ให้เปิดลิงก์ใน Safari หรือ Chrome ก่อน

## เมื่อแก้โค้ดต้นแบบ

1. แก้ `prototype/kinnai-prototype.html` (ต้นฉบับ ใช้ publish เป็น artifact ด้วย)
2. รัน `python3 prototype/build.py` เพื่อสร้าง `index.html` (PWA) และ `kinnai-artifact.html` (ไฟล์เดียว ฝังฟอนต์ ใช้ publish เป็น artifact)
3. เปลี่ยนค่า `CACHE` ใน `prototype/sw.js` (ตอนนี้ `kinnai-shell-v3` เช่นเปลี่ยนเป็น `kinnai-shell-v4`) เพื่อให้เครื่องที่ติดตั้งไว้ได้ไฟล์ใหม่
4. commit และ push

## ข้อจำกัดที่ต้องรู้

- ไอคอนเป็นตัวอย่างชั่วคราว (ตัว K สีส้ม) จนกว่าจะตัดสินเรื่องโลโก้ (Q-019)
- iPhone: แอปที่ติดตั้งเก็บข้อมูลแยกจาก Safari ข้อมูลที่ทำใน Safari จะไม่ตามไปในแอปที่ติดตั้ง
- ไม่มี push notification (iOS ต้องติดตั้งก่อนจึงรองรับ ยังไม่อยู่ใน MVP1)
- ออฟไลน์: เปิดแอปได้ แต่ปุ่มแผนที่และฟอนต์ที่ยังไม่เคยโหลดต้องใช้อินเทอร์เน็ต
- เวอร์ชันนี้เป็นต้นแบบ ไม่ใช่แอปที่เชื่อมระบบจริง (ไม่มี backend, Places, login จริง)

## ผลทดสอบที่ทำแล้ว

ทดสอบด้วย Chromium (Playwright) เสิร์ฟผ่าน localhost: manifest โหลดได้, service worker ลงทะเบียนและควบคุมหน้า, ไม่มีข้อผิดพลาดด้านเงื่อนไขติดตั้ง (CDP `Page.getInstallabilityErrors` ว่าง), เปิดซ้ำตอนออฟไลน์ได้, ปุ่มติดตั้งทำงานเมื่อมี `beforeinstallprompt` (จำลองด้วยโค้ด), คำแนะนำ iOS แสดง, โหมดเต็มจอซ่อนแผงทบทวน
**ยังไม่ได้ทดสอบบนมือถือจริงและยังไม่ได้ทดสอบบน HTTPS จริง**
