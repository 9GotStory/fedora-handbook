# Fedora Workstation Handbook

คู่มือภาษาไทยสำหรับใช้งานและบำรุงรักษา Fedora Development Workstation แบบ CLI-first ฉบับ Stable **v1.2.2** ครอบคลุม 13 บท และ 126 ตัวอย่างคำสั่ง โดยอ้างอิง Workstation Audit วันที่ 28 พฤศจิกายน 2569

- [เปิดคู่มือบน GitHub Pages](https://9gotstory.github.io/fedora-handbook/)
- [ไฟล์คู่มือสำหรับใช้งานแบบออฟไลน์](./fedora-handbook.html) — ดาวน์โหลดแล้วเปิดใน browser ได้โดยตรง

## การดูแลคู่มือ

`fedora-handbook.html` เป็นแหล่งข้อมูลหลัก เป็นไฟล์ HTML เดียวที่มี CSS และ JavaScript ในตัว เปิดใช้งานได้โดยไม่ต้องติดตั้ง dependencies หรือรัน build ในเครื่อง

เวอร์ชันและสถานะบริการที่ระบุเป็นข้อมูลตามวันที่ตรวจ ควรเช็ก version, path และ scope ปัจจุบันก่อนนำคำสั่งไปใช้ โดยเฉพาะคำสั่งที่อัปเดตแพ็กเกจ เปลี่ยน configuration หรือ restart service

GitHub Pages เผยแพร่ไฟล์ static จากโฟลเดอร์รากของ branch `main` โดย `index.html` เปิดหน้าคู่มือ และไฟล์ `.nojekyll` กำหนดให้เผยแพร่โดยตรง
