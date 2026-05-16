# Smart Borg Builds — Self-hosted

تم استنساخ هذا المشروع من https://github.com/tadkeera/smart-borg-builds وإعداده للعمل **بدون Lovable Cloud**. ستقوم بربط Supabase الخاص بك ونشر التطبيق على Vercel بنفسك.

## 1) إعداد Supabase الخاص بك

1. أنشئ مشروعًا جديدًا على https://supabase.com
2. ثبّت Supabase CLI: https://supabase.com/docs/guides/cli
3. اربط المشروع المحلي بمشروعك على Supabase:
   ```bash
   supabase link --project-ref <your-project-ref>
   ```
4. ادفع الـ migrations لقاعدة بياناتك:
   ```bash
   supabase db push
   ```
5. انشر الـ Edge Functions:
   ```bash
   supabase functions deploy whatsapp-webhook
   supabase functions deploy admin-action
   ```

## 2) متغيرات البيئة

انسخ `.env.example` إلى `.env` للتطوير المحلي، واملأ القيم من
**Supabase → Project Settings → API**:

- `VITE_SUPABASE_URL` و `VITE_SUPABASE_PUBLISHABLE_KEY` للمتصفح
- `SUPABASE_URL` و `SUPABASE_SERVICE_ROLE_KEY` للسيرفر (Edge / SSR)

> ⚠️ `SUPABASE_SERVICE_ROLE_KEY` سرّي — لا تضعه في أي ملف `VITE_*` ولا في كود يعمل في المتصفح.

## 3) النشر على Vercel

1. ارفع المستودع إلى GitHub واربطه بـ Vercel.
2. في **Vercel → Project → Settings → Environment Variables** أضف نفس المتغيرات السابقة.
3. سيستعمل Vercel ملف `vercel.json` الموجود تلقائيًا.

## التشغيل محليًا

```bash
bun install
bun run dev
```
