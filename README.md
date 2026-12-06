# Fedora Workstation Handbook

คู่มือภาษาไทยสำหรับใช้งานและบำรุงรักษา Fedora Development Workstation แบบ CLI-first ฉบับ **v1.3.0** ครอบคลุม 13 บท และ 131 ชุดคำสั่ง โดยอ้างอิงผลตรวจจริงของ Global Frontend Design Baseline (Gates 1–5) วันที่ 6 ธันวาคม 2569 ควบคู่กับ Workstation Audit วันที่ 28 พฤศจิกายน 2569

- [เปิดคู่มือบน GitHub Pages](https://9gotstory.github.io/fedora-handbook/)
- [ไฟล์คู่มือสำหรับใช้งานแบบออฟไลน์](./fedora-handbook.html) — ดาวน์โหลดแล้วเปิดใน browser ได้โดยตรง

## สำหรับผู้เริ่มต้น

ก่อนคัดลอก ให้ดูคำอธิบายภาษาไทยเหนือกล่องคำสั่งเพื่อเลือกชุดที่เหมาะกับงาน เมื่อรันแล้ว ให้เทียบผลกับค่าที่ระบุไว้ในคำอธิบาย สำหรับคำสั่งที่แก้ไขข้อมูลหรือเริ่มบริการใหม่ ให้อ่านคำเตือนในกล่องก่อน ฉบับ **v1.3.0** อัปเกรด Global Frontend Design Baseline ของทั้ง 3 Agents (Claude Code, Codex CLI, Antigravity) เป็น 4-Tool Matrix (`impeccable`, `frontend-design`, `web-design-guidelines`, `playwright-cli`), ปรับฐาน Global Skills เป็น `34/34/34`, เพิ่มแนวทาง Open `DESIGN.md` Spec, Global Design Hooks พร้อม Impeccable Engine `0.1.35`, และคำสั่ง `dev-update` V2 (`check | upgrade | rollback`) พร้อมข้อจำกัดจริงแยกตาม Agent

## การดูแลคู่มือ

`fedora-handbook.html` เป็นแหล่งข้อมูลหลัก เป็นไฟล์ HTML เดียวที่มี CSS และ JavaScript ในตัว เปิดใช้งานได้โดยไม่ต้องติดตั้ง dependencies หรือรัน build ในเครื่อง

เวอร์ชันและสถานะบริการที่ระบุเป็นข้อมูลตามวันที่ตรวจ ควรเช็ก version, path และ scope ปัจจุบันก่อนนำคำสั่งไปใช้ โดยเฉพาะคำสั่งที่อัปเดตแพ็กเกจ เปลี่ยน configuration หรือ restart service

GitHub Pages เผยแพร่ไฟล์ static จากโฟลเดอร์รากของ branch `main` โดย `index.html` เปิดหน้าคู่มือ และไฟล์ `.nojekyll` กำหนดให้เผยแพร่โดยตรง
