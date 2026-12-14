# Sales API

## ติดตั้ง
1. `npm install`
2. คัดลอก `.env.example` เป็น `.env` แล้วใส่ค่าจริง
3. `npm run db:migrate` (สร้างตาราง)
4. `npm run db:seed` (ข้อมูลตัวอย่าง **คำเตือน: ลบข้อมูลเดิมทั้งหมด** ใช้เฉพาะตอนพัฒนา)

## รัน
- ตอนพัฒนา: `npm run dev`
- ใช้งานจริง: `npm run build` แล้ว `npm start`
- port ปกติคือ 3000 เปลี่ยนได้ด้วย `PORT=4000 npm start` (ใส่ `PORT` ใน `.env` ไม่ได้ผล)

## ลิงก์
- Swagger: `/api/docs`
- Health Check: `/api/health`
- แผนภาพฐานข้อมูล: `ER.md`