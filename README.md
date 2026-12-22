# Fedora Workstation Handbook

คู่มือภาษาไทยสำหรับใช้งานและบำรุงรักษา Fedora Development Workstation แบบ CLI-first ฉบับ **v1.3.3** ครอบคลุม 13 บท และ 133 ชุดคำสั่ง โดยอ้างอิง Canonical Starter Template Baselines (`react-cf-d1-starter-template` และ `react-gas-starter-template`) วันที่ 10 ธันวาคม 2569 ควบคู่กับผลตรวจจริงของ Global Frontend Design Baseline (Gates 1–5) วันที่ 6 ธันวาคม 2569 และ Workstation Audit วันที่ 28 พฤศจิกายน 2569

- [เปิดคู่มือบน GitHub Pages](https://9gotstory.github.io/fedora-handbook/)
- [ไฟล์คู่มือสำหรับใช้งานแบบออฟไลน์](./fedora-handbook.html) — ดาวน์โหลดแล้วเปิดใน browser ได้โดยตรง

## สำหรับผู้เริ่มต้น

ก่อนคัดลอก ให้ดูคำอธิบายภาษาไทยเหนือกล่องคำสั่งเพื่อเลือกชุดที่เหมาะกับงาน เมื่อรันแล้ว ให้เทียบผลกับค่าที่ระบุไว้ในคำอธิบาย สำหรับคำสั่งที่แก้ไขข้อมูลหรือเริ่มบริการใหม่ ให้อ่านคำเตือนในกล่องก่อน ฉบับ **v1.3.3** (22 ธันวาคม 2569) บันทึกผลตรวจแบบ read-only บนเครื่อง Fedora (`--no-track` บน Git 2.56.1, pnpm 12.9.1 / npm 12.2.3 ใน shell ปัจจุบัน และจำนวน tracked skills ใน lock) โดยไม่เปลี่ยนชุดคำสั่ง ฉบับ **v1.3.2** (22 ธันวาคม 2569) เป็นรอบแก้ไขจาก review: บล็อกเริ่มโปรเจกต์จาก Starter Template หยุดทันทีเมื่อขั้นใดล้มเหลวและระบุ prerequisite ของ pnpm/npm, สคริปต์สร้าง branch ไม่ตั้ง upstream เป็น branch ฐาน, และปรับ accessibility การค้นหา และธีมของหน้าคู่มือ โดยไม่เปลี่ยนจำนวนชุดคำสั่ง ฉบับ **v1.3.1** เพิ่มหัวข้อ **Canonical Starter Templates** ในบทที่ 07 ครอบคลุม `9GotStory/react-cf-d1-starter-template` (`bd288a5` / Governance `3dea671` / Spec `#7` / `ADR-0003`) และ `9GotStory/react-gas-starter-template` (`b7697c3` / Spec `#20` / `ADR-0008`) พร้อมอธิบาย Global-First / Zero-Bundled Skills, 3-Layer Governance Separation, การอ้างอิง Matt Pocock Proportional Workflow และ Impeccable 3-Tier UI Overlay, แนวทางเริ่มโปรเจกต์ใหม่, ตารางเปรียบเทียบ Verification Gate และผล Final Acceptance พร้อมข้อจำกัดที่ได้รับอนุมัติ ต่อยอดจากฐาน **v1.3.0** (4-Tool Matrix, Global Skills `34/34/34`, Open `DESIGN.md` Spec, Global Design Hooks + Impeccable Engine `0.1.35`, และ `dev-update` V2)

## การดูแลคู่มือ

`fedora-handbook.html` เป็นแหล่งข้อมูลหลัก เป็นไฟล์ HTML เดียวที่มี CSS และ JavaScript ในตัว เปิดใช้งานได้โดยไม่ต้องติดตั้ง dependencies หรือรัน build ในเครื่อง

เวอร์ชันและสถานะบริการที่ระบุเป็นข้อมูลตามวันที่ตรวจ ควรเช็ก version, path และ scope ปัจจุบันก่อนนำคำสั่งไปใช้ โดยเฉพาะคำสั่งที่อัปเดตแพ็กเกจ เปลี่ยน configuration หรือ restart service

GitHub Pages เผยแพร่ไฟล์ static จากโฟลเดอร์รากของ branch `main` โดย `index.html` เปิดหน้าคู่มือ (ส่งต่อ `#anchor` ไปด้วยเมื่อเปิด JavaScript) และไฟล์ `.nojekyll` กำหนดให้เผยแพร่โดยตรง

## การตรวจอัตโนมัติ

ทุก push จะรัน GitHub Actions workflow `Handbook checks` สองชุด โดยเครื่องมือทั้งหมดอยู่ใต้ `.github/scripts` และใช้เฉพาะตอนตรวจ ตัวคู่มือยังไม่ต้องติดตั้งอะไร

- **Structure, versions, links, bash -n** — จำนวนบทและชุดคำสั่งตรงกับที่คู่มือและ README อ้าง, เลขเวอร์ชันตรงกันทุกจุด, ลิงก์ภายในและ id ไม่เสีย, รายชื่อ skills ตรงกับสคริปต์ตรวจ และทุกชุดคำสั่งผ่าน `bash -n` รันเองได้ด้วย `python3 .github/scripts/check_handbook.py` (ใช้แค่ Python 3 และ Bash)
- **Browser and accessibility** — เปิดคู่มือใน Chromium แล้วตรวจว่าไม่มี console error หรือ request ออกภายนอก, ปุ่มคัดลอกได้ข้อความตรงทุกชุด, การค้นหาและ deep link ทำงาน, ไม่มี horizontal overflow ที่ 320–1440px และ axe-core ไม่พบ violation ทั้งธีม light และ dark รันเองได้ด้วย `cd .github/scripts && npm ci && npx playwright install chromium && node browser-check.mjs`

เมื่อปรับเวอร์ชัน ให้แก้เลขเวอร์ชันให้ครบทุกจุดและเพิ่มแถวใน changelog ของบท 13 มิฉะนั้นชุดแรกจะไม่ผ่าน
