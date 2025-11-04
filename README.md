# WhatsBot Dashboard

تعليمات سريعة:
1. ضع متغيرات البيئة الحقيقية في `server/.env` (انسخ من `.env.example`).
2. لتشغيل محلي:
   - الخادم:
     cd server
     npm install
     npm run dev
   - الواجهة:
     cd frontend
     npm install
     npm run dev
3. للرفع على Render: استخدم `render.yaml` الموجود أو أنشئ Service لكل من server و frontend.

## نشر (Deploy)

خيارات نشر مقترحة:

1) رفع على Render (موصى به):
- اربط المستودع بـ Render.
- استخدم `render.yaml` الموجود أو أنشئ خدمتين: server (env: docker, dockerfilePath: server/Dockerfile) و frontend (env: docker, dockerfilePath: frontend/Dockerfile).
- في إعدادات كل خدمة أضف متغيرات البيئة (Server):
  - MONGO_URI, JWT_SECRET, VENOM_SESSION (أو اسم الجلسة)
- لا تقم بدفع ملفات .env إلى الريبو، استخدم واجهة Render لإعداد المتغيرات السرية.

2) Docker Compose (تشغيل محلي / VPS):
- تأكد من وجود ملف `server/.env` (انسخ من server/.env.example).
- شغّل:
  docker compose up --build -d
- الواجهة ستكون عادة على http://<HOST>:8080 والخادم على http://<HOST>:5000

3) CI: GitHub Actions
- يوجد workflow في `.github/workflows/ci.yml` لبناء ودفع الصور إلى Docker Hub.
- إعداد أسرار GitHub المطلوبة:
  - DOCKERHUB_USERNAME
  - DOCKERHUB_TOKEN
  - (اختياري) IMAGE_NAMESPACE

## نشر سريع — الواجهة على Netlify و الباك‑إند على Fly.io

1) نشر الواجهة إلى Netlify (موقع ثابت)
- ادفع الفرع إلى GitHub.
- في Netlify أنشئ موقعًا جديدًا واربِطه بالمستودع.
- إعدادات البناء:
  - Base directory: frontend
  - Build command: npm ci && npm run build
  - Publish directory: frontend/dist
- في Site settings > Environment variables أضف:
  - VITE_API_URL=https://<your-backend-url>
- بعد الربط اضغط Deploy.

2) نشر الباك‑إند على Fly.io (مجاني/تجريبي)
- تثبيت flyctl: https://fly.io/docs/hands-on/install-flyctl/
- تسجيل الدخول: flyctl auth login
- إنشاء التطبيق (داخل جذر المشروع):
  flyctl launch --name whatsbot-server --region ams --dockerfile server/Dockerfile
  (أجب على الأسئلة; سيولد fly.toml إن لم يكن موجودًا)
- ضبط متغيرات البيئة السرية:
  flyctl secrets set MONGO_URI="your_mongo_uri" JWT_SECRET="your_jwt" VENOM_SESSION="whatsbot"
- نشر:
  flyctl deploy

ملاحظات هامة:
- لا تضف `.wwebjs_auth` أو ملفات الجلسة إلى المستودع.
- بعد النشر ستحتاج لضبط VITE_API_URL في Netlify ليشير إلى عنوان Fly.io الناتج.
- Fly.io قد يوفر حصة مجانية محدودة؛ تحقق من حدود الاستخدام.

نصائح أمنية:
- خزّن المتغيرات الحساسة (MONGO_URI, JWT_SECRET) في إعدادات الخدمة بالاستضافة أو كـ GitHub Secrets.
- لا تدفع مجلد الجلسات `.wwebjs_auth` أو ملفات .env إلى الريبو.
