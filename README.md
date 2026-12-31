# Fedora Workstation Handbook

[![Handbook checks](https://github.com/9GotStory/fedora-handbook/actions/workflows/checks.yml/badge.svg?branch=main)](https://github.com/9GotStory/fedora-handbook/actions/workflows/checks.yml)

คู่มือภาษาไทยสำหรับใช้งานและบำรุงรักษา Fedora Development Workstation แบบ CLI-first ฉบับ **v1.3.3** ครอบคลุม 13 บท และ 133 ชุดคำสั่ง โดยอ้างอิง Canonical Starter Template Baselines (`react-cf-d1-starter-template` และ `react-gas-starter-template`) วันที่ 10 ธันวาคม 2569 ควบคู่กับผลตรวจจริงของ Global Frontend Design Baseline (Gates 1–5) วันที่ 6 ธันวาคม 2569 และ Workstation Audit วันที่ 28 พฤศจิกายน 2569

- [เปิดคู่มือบน GitHub Pages](https://9gotstory.github.io/fedora-handbook/)
- [ไฟล์คู่มือสำหรับใช้งานแบบออฟไลน์](./fedora-handbook.html) — ดาวน์โหลดแล้วเปิดใน browser ได้โดยตรง

## สำหรับผู้เริ่มต้น

ก่อนคัดลอก ให้ดูคำอธิบายภาษาไทยเหนือกล่องคำสั่งเพื่อเลือกชุดที่เหมาะกับงาน เมื่อรันแล้ว ให้เทียบผลกับค่าที่ระบุไว้ในคำอธิบาย สำหรับคำสั่งที่แก้ไขข้อมูลหรือเริ่มบริการใหม่ ให้อ่านคำเตือนในกล่องก่อน ฉบับ **v1.3.3** (22 ธันวาคม 2569) บันทึกผลตรวจแบบ read-only บนเครื่อง Fedora (`--no-track` บน Git 2.56.1, pnpm 12.9.1 / npm 12.2.3 ใน shell ปัจจุบัน และจำนวน tracked skills ใน lock) โดยไม่เปลี่ยนชุดคำสั่ง ฉบับ **v1.3.2** (22 ธันวาคม 2569) เป็นรอบแก้ไขจาก review: บล็อกเริ่มโปรเจกต์จาก Starter Template หยุดทันทีเมื่อขั้นใดล้มเหลวและระบุ prerequisite ของ pnpm/npm, สคริปต์สร้าง branch ไม่ตั้ง upstream เป็น branch ฐาน, และปรับ accessibility การค้นหา และธีมของหน้าคู่มือ โดยไม่เปลี่ยนจำนวนชุดคำสั่ง ฉบับ **v1.3.1** เพิ่มหัวข้อ **Canonical Starter Templates** ในบทที่ 07 ครอบคลุม `9GotStory/react-cf-d1-starter-template` (`bd288a5` / Governance `3dea671` / Spec `#7` / `ADR-0003`) และ `9GotStory/react-gas-starter-template` (`b7697c3` / Spec `#20` / `ADR-0008`) พร้อมอธิบาย Global-First / Zero-Bundled Skills, 3-Layer Governance Separation, การอ้างอิง Matt Pocock Proportional Workflow และ Impeccable 3-Tier UI Overlay, แนวทางเริ่มโปรเจกต์ใหม่, ตารางเปรียบเทียบ Verification Gate และผล Final Acceptance พร้อมข้อจำกัดที่ได้รับอนุมัติ ต่อยอดจากฐาน **v1.3.0** (4-Tool Matrix, Global Skills `34/34/34`, Open `DESIGN.md` Spec, Global Design Hooks + Impeccable Engine `0.1.35`, และ `dev-update` V2)

## การดูแลคู่มือ

`fedora-handbook.html` เป็นแหล่งข้อมูลหลัก เป็นไฟล์ HTML เดียวที่มี CSS และ JavaScript ในตัว เปิดใช้งานได้โดยไม่ต้องติดตั้ง dependencies หรือรัน build ในเครื่อง

เวอร์ชันและสถานะบริการที่ระบุเป็นข้อมูลตามวันที่ตรวจ ควรเช็ก version, path และ scope ปัจจุบันก่อนนำคำสั่งไปใช้ โดยเฉพาะคำสั่งที่อัปเดตแพ็กเกจ เปลี่ยน configuration หรือ restart service

GitHub Pages ใช้ GitHub Actions เผยแพร่เฉพาะ `index.html` และ `fedora-handbook.html` จาก commit ล่าสุดบน `main` เมื่อ E2E ผ่านครบ 8 งานและงานตรวจเดิมผ่านทั้ง 2 งาน หากงานใดล้มเหลวหรือถูกยกเลิก เว็บไซต์จะคงรุ่นเดิมไว้ ตั้งค่า Settings → Pages → Source เป็น GitHub Actions เพื่อให้ทุกการเผยแพร่ผ่านขั้นตอนนี้

## การตรวจอัตโนมัติ

ทุก push จะรัน [Handbook checks](https://github.com/9GotStory/fedora-handbook/actions/workflows/checks.yml) บนทุกสาขา เลือก Run workflow บน `main` เพื่อทดสอบและเผยแพร่อีกครั้งได้

- **End-to-End** ตรวจ Chrome, Edge, Firefox และ WebKit บน Desktop และ Mobile จำลอง รวม 8 งาน ตรวจลิงก์เข้าหัวข้อ สารบัญ เมนู การค้นหา การพับและขยาย ธีม การพิมพ์ ความกว้าง 320–1440 พิกเซล และการคัดลอกคำสั่งทั้ง 133 ชุดโดยไม่รันคำสั่ง ภาพหน้าจอที่บันทึกเมื่อทดสอบไม่ผ่านจะอยู่ใน Artifacts นาน 7 วัน
- **Structure, versions, links, bash -n** — จำนวนบทและชุดคำสั่งตรงกับที่คู่มือและ README อ้าง, เลขเวอร์ชันตรงกันทุกจุด, ลิงก์ภายในและ id ไม่เสีย, รายชื่อ skills ตรงกับสคริปต์ตรวจ และทุกชุดคำสั่งผ่าน `bash -n` รันเองได้ด้วย `python3 .github/scripts/check_handbook.py` (ใช้แค่ Python 3 และ Bash)
- **Browser and accessibility** — เปิดคู่มือใน Chromium แล้วตรวจว่าไม่มี console error หรือ request ออกภายนอก, ปุ่มคัดลอกได้ข้อความตรงทุกชุด, การค้นหาและ deep link ทำงาน, ไม่มี horizontal overflow ที่ 320–1440px และ axe-core ไม่พบ violation ทั้งธีม light และ dark รันเองได้ด้วย `cd .github/scripts && npm ci && npx playwright install chromium && node browser-check.mjs`

เมื่อปรับเวอร์ชัน ให้แก้เลขเวอร์ชันให้ครบทุกจุดและเพิ่มแถวใน changelog ของบท 13 มิฉะนั้นชุดแรกจะไม่ผ่าน


### รัน E2E ในเครื่อง

ใช้ Node.js 24, Python 3, Chrome และ Edge บน Windows เปิด PowerShell ที่ราก repo แล้วรันคำสั่งด้านล่าง เก็บข้อความสำคัญในคลิปบอร์ดก่อนทดสอบ เพราะชุดตรวจจะเขียนทับคลิปบอร์ด

```powershell
Set-Location -LiteralPath .github/scripts
npm.cmd ci --ignore-scripts
npx.cmd --no-install playwright install firefox webkit
npm.cmd test
```

ใช้ `npm.cmd test -- --project=webkit-mobile` เพื่อทดสอบเฉพาะ WebKit ขนาดมือถือ Firefox จำลองหน้าจอแคบและการสัมผัสโดยไม่ใช้ `isMobile` ส่วน WebKit ตรวจข้อความด้วย Clipboard API การทดสอบนี้ไม่ครอบคลุมโทรศัพท์จริง Safari บน macOS หรือ iOS และการวางด้วยคีย์ลัดใน WebKit
