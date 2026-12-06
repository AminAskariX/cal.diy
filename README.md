<p align="center">
  <a href="https://github.com/calcom/cal.diy"><img width="220" src="https://user-images.githubusercontent.com/8019099/210054112-5955e812-a76e-4160-9ddd-58f2c72f1cce.png" alt="Cal.diy"></a>
</p>

<h1 align="center">📅 Cal.diy | نسخه فارسی</h1>
<p align="center" dir="rtl"><strong>زمان خودت را مدیریت کن؛ قرارهای کاری را ساده‌تر هماهنگ کن.</strong></p>
<p align="center">Persian Edition (FA/RTL) — Open-source scheduling &amp; booking</p>
<p align="center" dir="rtl">سامانه متن‌باز نوبت‌دهی و مدیریت جلسات با رابط فارسی و تقویم هجری شمسی.</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-6f42c1?style=flat-square" alt="MIT"></a>
  <img src="https://img.shields.io/badge/locale-fa--IR-168c70?style=flat-square" alt="Persian">
  <img src="https://img.shields.io/badge/calendar-Solar%20Hijri-168c70?style=flat-square" alt="Solar Hijri">
  <a href="https://github.com/AminAskariX/cal.diy/actions/workflows/persian-smoke.yml"><img src="https://github.com/AminAskariX/cal.diy/actions/workflows/persian-smoke.yml/badge.svg?branch=feature%2Fpersian-jalali" alt="Persian smoke checks"></a>
  <a href="https://github.com/AminAskariX/cal.diy/stargazers"><img src="https://img.shields.io/github/stars/AminAskariX/cal.diy?style=flat-square" alt="Stars"></a>
</p>

<p align="center"><a href="#فارسی">فارسی</a> · <a href="README_EN.md">English</a> · <a href="https://github.com/calcom/cal.diy">پروژه اصلی</a> · <a href="docs/fa/INSTALL.md">نصب و راه‌اندازی</a> · <a href="docs/fa/CONTRIBUTING.md">مشارکت</a> · <a href="docs/fa/ROADMAP.md">نقشه راه</a></p>

<div dir="rtl">

> [!WARNING]
> این شاخه، نسخه مستقل جامعه فارسی‌زبان است؛ پوشش کلیدهای فارسی کامل شده است، اما بازبینی نگارشی بخش ماشینی و آزمون تقویم رزرو شمسی هنوز کامل نیست. Cal.diy اصلی نیز برای استفاده شخصی و غیرعملیاتی توصیه می‌شود. از این نسخه بدون ارزیابی امنیت و آزمون صحت رزرو در محیط عملیاتی استفاده نکنید.

<a id="فارسی"></a>

## 👋 معرفی

Cal.diy یک سامانه متن‌باز و خودمیزبان برای زمان‌بندی جلسات و نوبت‌دهی است. به‌جای رفت‌وبرگشت‌های مکرر برای یافتن زمان مناسب، ساعات آزاد خود را مشخص کنید، پیوند رزرو را به اشتراک بگذارید و به دیگران امکان انتخاب زمان مناسب بدهید.

این فورک با هدف بومی‌سازی تجربه کاربری برای فارسی‌زبانان، به‌ویژه استفاده از تقویم هجری شمسی، توسعه داده می‌شود. تمام حقوق و مجوز پروژه اصلی محفوظ است و این نسخه وابستگی رسمی به تیم Cal.diy ندارد.

## ✨ امکانات

| قابلیت | توضیح |
| :--- | :--- |
| مدیریت رویداد | تعریف انواع جلسه، مدت زمان و مکان |
| نوبت‌دهی | انتشار پیوند رزرو و انتخاب زمان آزاد |
| مدیریت تقویم | اتصال تقویم‌های سازگار و جلوگیری از تداخل زمان |
| تغییر زمان و لغو | مدیریت درخواست‌ها و اطلاع‌رسانی به شرکت‌کنندگان |
| رابط فارسی | پوشش کامل ۴۷۰۸ کلید مرجع (۴۷۴۶ عبارت با کلیدهای تودرتو)، با بخش تکمیل‌شده ماشینی نیازمند بازبینی |
| تاریخ شمسی | انتخابگر بازه تاریخ با ماه واقعی هجری شمسی، هفته از شنبه و اعداد فارسی |
| نمایش دوگانه | نمایش تاریخ شمسی در کنار تاریخ میلادی در تقویم اصلی رزرو |
| تقویم رزرو شمسی | ماه واقعی شمسی و واکشی زمان‌های آزاد در نمای ماهانه و موبایل، همراه انتخاب نوع تقویم |
| ایمیل و نماهای تقویم | نمایش تاریخ شمسی در متن و HTML ایمیل تأیید میزبان و مهمان و سربرگ نمای هفتگی/ستونی |
| تایپوگرافی | وزیرمتن، راست‌چین و جداسازی جهت نمایش داده‌های فنی |
| داده‌های سازگار | تاریخ ISO و ساختار اصلی رزرو بدون تغییر |

## 🚀 شروع سریع

ابتدا پیش‌نیازهای نسخه اصلی، شامل Node.js نسخه ۲۲ (نسخه پیشنهادی برای این شاخه)، Yarn مطابق `package.json`، PostgreSQL و برای شروع سریع Docker را آماده کنید.

</div>

```bash
git clone --branch feature/persian-jalali https://github.com/AminAskariX/cal.diy.git
cd cal.diy
nvm install 22
nvm use 22
corepack enable
yarn install
```

<div dir="rtl">

فایل محیط را مطابق [مستندات نصب فارسی](docs/fa/INSTALL.md) و [راهنمای اصلی انگلیسی](README_EN.md) تنظیم کنید و سپس در محیط محلی اجرا کنید:

</div>

```bash
yarn dx
```

<div dir="rtl">

پس از راه‌اندازی، فارسی را در تنظیمات زبان انتخاب کنید. برای انتخاب تقویم ماه‌محور شمسی در صفحه رزرو، گزینه شمسی را انتخاب کنید یا پارامتر `?cal.calendar=persian` را به نشانی اضافه کنید (در صورت وجود پارامتر دیگر، از `&` استفاده کنید). نام سرویس‌ها، نمونه نشانی‌ها و مقادیر فنی عمداً به شکل اصلی باقی مانده‌اند. ترجمه‌های ماشینی نیازمند بازبینی در بافت رابط کاربری هستند.

## 🛠️ مستندات

| سند | محتوا |
| :--- | :--- |
| [راهنمای نصب](docs/fa/INSTALL.md) | پیش‌نیاز، تنظیمات، اجرا و رفع خطا |
| [راهنمای تقویم](docs/fa/CALENDAR.md) | رفتار تاریخ شمسی، منطقه زمانی و محدودیت‌ها |
| [راهنمای مشارکت](docs/fa/CONTRIBUTING.md) | استاندارد ترجمه، تست، گزارش اشکال و PR |
| [نقشه راه](docs/fa/ROADMAP.md) | وضعیت فعلی و معیارهای پذیرش |
| [فهرست بازبینی ترجمه](docs/fa/translation-review.json) | تفکیک کلیدهای ماشینی و مقادیر فنی |
| [راهنمای اصلی انگلیسی](README_EN.md) | نسخه اصلی و بدون حذف اطلاعات فنی |

## ✅ آزمون‌های مستقل

گردش کار آزمون زبان و تقویم در پنج منطقه زمانی و آزمون‌های متمرکز Vitest و TypeScript موتور تقویم موفق بوده‌اند. این آزمون‌ها جایگزین Build یا E2E کامل رزرو نیستند. [آزمون‌های یکپارچگی](https://github.com/AminAskariX/cal.diy/actions/workflows/persian-validation.yml) برای اجرا با Node.js 22:

</div>

```bash
node --experimental-strip-types scripts/check-persian.mjs
```

<div dir="rtl">

[نتایج GitHub Actions](https://github.com/AminAskariX/cal.diy/actions/workflows/persian-smoke.yml) · [گفت‌وگو در مخزن اصلی](https://github.com/calcom/cal.diy/issues/29510#issuecomment-7459161763)

## 🤝 مشارکت در جامعه متن‌باز

اگر باگ، عبارت نامناسب یا نقص راست‌چین پیدا کردید، با ذکر نسخه، زبان و مراحل بازتولید در [Issues](https://github.com/AminAskariX/cal.diy/issues) گزارش کنید. از انتشار اطلاعات شخصی افراد، توکن‌ها و رمزهای عبور خودداری کنید.

اگر پروژه برایتان مفید است، یک ⭐ به فورک بدهید یا با مشارکت در ترجمه و توسعه به بهتر شدن آن کمک کنید.

## 📄 مجوز و اعتبار

این فورک مطابق [مجوز MIT](LICENSE) منتشر می‌شود. Cal.diy و حقوق مؤلفان اصلی متعلق به توسعه‌دهندگان پروژه [calcom/cal.diy](https://github.com/calcom/cal.diy) است.

**توسعه و بومی‌سازی فارسی:** م. امین عسکری | [AminAskariX.ir](https://aminaskarix.ir)

</div>

<p align="center"><sub>Made for the Persian-speaking open-source community.</sub></p>
