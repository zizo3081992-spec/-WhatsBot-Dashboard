# WhatsBot Dashboard

منصة لإدارة بوت واتساب والردود التلقائية عبر الويب.

ملخص التشغيل محليًا:
1. ملء متغيرات البيئة لكل من `server/.env` و `frontend/.env` (انظر .env.example).
2. تشغيل الخادم:
   cd server
   npm install
   npm run dev
3. تشغيل الواجهة:
   cd frontend
   npm install
   npm run dev

بيانات بيئة مطلوبة (server/.env):
MONGO_URI=your_mongo_uri
JWT_SECRET=your_jwt_secret
PORT=5000
VENOM_SESSION=whatsapp_session_name

نشر على Render:
- إعداد Service من نوع Web Service لكل من server و frontend.
- في server: build command: npm install && npm run build, start: node index.js أو استخدام `npm start`.
- استخدم متغيرات البيئة في إعدادات Render.
