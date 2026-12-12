import React, { useState, useEffect } from "react";
import { initializeApp, getApps, getApp } from "firebase/app";
import { initializeFirestore, persistentLocalCache, doc, onSnapshot, setDoc, getFirestore } from "firebase/firestore";

// ================= اتصال به دیتابیس ابری و مکانیزم آفلاین =================
const firebaseConfig = {
  apiKey: "AIzaSyCKkYhQoQY3kJKIUmjTdWd3Yi0XZWiJRGA",
  authDomain: "project96-d397f.firebaseapp.com",
  projectId: "project96-d397f",
  storageBucket: "project96-d397f.firebasestorage.app",
  messagingSenderId: "2324039877",
  appId: "1:2324039877:web:acaf7a76d115fe39cac8ac"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
let db;
try {
  db = initializeFirestore(app, { localCache: persistentLocalCache() });
} catch (e) {
  db = getFirestore(app);
}

const dbRef = doc(db, "Project96_Data", "main_sync_v2");

// جملات انگیزشی با رعایت نیم‌‌فاصله‌ها
const quotes = [
  "دیر نیست؛ عجله نداشته باش. به این زودی‌ها قرار نیست نتیجه رو ببینی، اما مطمئن باش که بالاخره لمسش می‌کنی.",
  "تو بی‌مصرف نیستی؛ تو داری تو سکوت یه نسخه شکست‌ناپذیر از خودت می‌سازی. به پروسه اعتماد کن.",
  "تو این مسیر قطعاً بارها خسته می‌شی، می‌بُری و کم میاری... اما هیچ‌وقت حق نداری جا بزنی.",
  "وقتی دو نفر تو یک مسیر رشد با هم هم‌قدم میشن، احتمال شکست به صفر می‌رسه. هوای همو داشته باشید.",
  "درد و فشاری که امروز تحمل می‌کنی، همون قدرتیه که فردا رو تشک مسابقه بهش نیاز داری.",
  "قهرمان‌ها تو تاریکی و وقتی هیچ‌کس حواسش بهشون نیست ساخته می‌‌شن. پاشو و انجامش بده."
];

const shoppingList = {
  "💊 مکمل‌های داروخانه (پروژه ۹۶)": [
    "ویتامین D3 دوز ۱۰۰۰ — یک بسته (مروارید/زهراوی)",
    "مولتی ویتامین اکتی‌من (Acti-Man) — یک جعبه",
    "قرص ب-کمپلکس (B-Complex) — یک ورق",
    "ویتامین E دوز ۴۰۰ — یک ورق (فقط برای شنبه‌ها)",
    "کراتین مونوهیدرات بادی اتک / پودری خالص — ۳۰۰ گرمی",
    "امگا ۳ بدون جیوه — یک قوطی"
  ],
  "🥩 پروتئین و عضله‌ساز": [
    "تخم‌مرغ — ۲ شانه (۶۰ عدد)",
    "ران مرغ (بدون پوست) — ۲.۵ کیلو",
    "گوشت چرخ‌‌کرده — ۲۵۰ گرم",
    "سویا درشت — ۵۰۰ گرم",
    "جگر مرغ — ۵۰۰ گرم"
  ],
  "🍚 کربوهیدرات حجم‌دهنده": [
    "برنج — ۳ کیلو",
    "نان سنگک/بربری — تازه",
    "ماکارونی — ۳ بسته",
    "سیب‌‌زمینی — ۳ کیلو",
    "جو دوسر پرک فله‌ای — ۱ کیلو",
    "عدس و لوبیا چیتی — ۱ کیلو"
  ],
  "🥛 لبنیات هوشمند": [
    "شیر نایلونی یا بطری — ۷ لیتر",
    "پودر شیر خشک بدون چربی (اسکیم) — ۵۰۰ گرم",
    "کشک مایع پاستوریزه — ۲ شیشه بزرگ",
    "ماست معمولی — ۱ سطل"
  ],
  "🍌 سایر (چربی سالم و انرژی)": [
    "موز — ۱۵ عدد",
    "خرما — ۱ جعبه بزرگ",
    "کره بادام‌زمینی — یک شیشه",
    "بادام‌زمینی فله"
  ]
};

// ================= تشخیص روز تمرین بدنسازی (۳ روز در هفته) =================
const getWorkoutDayFor = (user, dayName) => {
  if (user === "parham") {
    if (dayName === "شنبه") return "day1"; // سینه و جلوبازو
    if (dayName === "دوشنبه") return "day2"; // زیربغل و پشت‌بازو
    if (dayName === "چهارشنبه") return "day3"; // پا و سرشانه
    return "day1";
  } else {
    return ["شنبه", "دوشنبه", "چهارشنبه", "جمعه"].includes(dayName) ? "day1" : "day2";
  }
};

// ================= دیتابیس پرهام (با جایگزین‌های غذایی و تسک‌های مستقل ویتامین) =================
const allDaysParham = {
  "شنبه": [
    { id: "s1", time: "۰۵:۰۰", title: "بیداری", desc: "بیدارباش ساعت ۵:۰۰ صبح", icon: "☀️", cat: "routine" },
    { id: "s2", time: "۰۵:۱۵", title: "صبحانه", desc: "۱۰۰ گرم (۱۰ ق.غ) جو دوسر + ۲۵۰ سی‌سی (۱ لیوان) شیر + ۱۵ گرم (۱ ق.غ) کره بادام‌زمینی", icon: "🍳", cat: "routine", alts: ["شیک دست‌ساز و مصرف در مسیر", "املت (۳ تخم‌مرغ) + ۱.۵ کف دست نان"] },
    { id: "s2_sup", time: "۰۵:۲۵", title: "ویتامین صبح", desc: "۱ عدد ویتامین D3 (دوز ۱۰۰۰) + ۱ عدد قرص مولتی‌ویتامین اکتی‌من", icon: "💊", cat: "routine" },
    { id: "s3", time: "۰۵:۳۰", title: "حرکت به سمت دانشگاه", desc: "کلاس از ۷:۳۰ صبح تا ۱۲:۱۰ (رسیدن به خانه: ۱۴:۳۰)", icon: "🚌", cat: "study" },
    { id: "s4", time: "۱۴:۳۰", title: "ناهار", desc: "۲۵۰ گرم (۱ سینه کامل) مرغ + ۳۵۰ گرم (۱۵ ق.غ / ۳ کفگیر) کته + ۱ کاسه سالاد", icon: "🍛", cat: "routine", alts: ["۲۵۰ گرم ران مرغ + ۱۵ ق.غ برنج", "۱۵۰ گرم ترکیب سویا/گوشت + ۱۵ ق.غ برنج"] },
    { id: "s4_sup", time: "۱۵:۰۰", title: "ویتامین ناهار", desc: "۱ عدد قرص ب-کمپلکس + ۱ عدد ویتامین E (دوز ۴۰۰ - مخصوص شنبه‌ها)", icon: "💊", cat: "routine" },
    { id: "s5", time: "۱۵:۱۵", title: "تمرین پیانو", desc: "۴۵ دقیقه تمرین متمرکز پیانو (مستقل)", icon: "🎹", cat: "study" },
    { id: "s5_rest", time: "۱۶:۰۰", title: "☕ استراحت و ریکاوری ذهن", desc: "۱۵ دقیقه استراحت، قدم زدن در خانه و نوشیدن آب", icon: "🧘‍♂️", cat: "routine" },
    { id: "s6", time: "۱۶:۱۵", title: "دوره کتیا (CATIA)", desc: "۶۰ دقیقه آموزش و تمرین نرم‌افزار کتیا (مستقل)", icon: "🖥️", cat: "study" },
    { id: "s6_rest", time: "۱۷:۱۵", title: "☕ تنفس و استراحت", desc: "۱۵ دقیقه استراحت چشم و ذهن بین دو تسک", icon: "💧", cat: "routine" },
    { id: "s7", time: "۱۷:۳۰", title: "مطالعه دروس و زبان", desc: "مرور درس‌های دانشگاه + زبان انگلیسی + تولید محتوا در پیج پرایوت", icon: "📚", cat: "study" },
    { id: "s8", time: "۱۹:۰۰", title: "بوستر قبل تمرین", desc: "۲۰۰ گرم (۲ عدد متوسط) سیب‌زمینی + ۲ عدد سفیده + ۱ شات اسپرسو", icon: "⚡", cat: "routine", alts: ["۲ عدد موز + قهوه", "۱.۵ کف‌دست نان + ۱ ق.غ کره بادام‌زمینی"] },
    { id: "s9", time: "۱۹:۱۵", title: "حرکت و ورود به باشگاه", desc: "۱۹:۴۵ شروع گرم‌کردن انفرادی و هوازی؛ ۲۰:۳۰ شروع بدنسازی (سینه و جلوبازو) تا ۲۲:۰۰", icon: "💪", cat: "sport" },
    { id: "s10", time: "۲۲:۰۰", title: "شیک ریکاوری آنابولیک", desc: "۲۵۰ سی‌‌سی شیر + ۴۰ گرم (۴ ق.غ) شیرخشک پگاه + ۵ گرم کراتین + ۳ عدد خرما", icon: "🥤", cat: "routine", alts: ["۴ عدد سفیده تخم‌مرغ + ۱ سیب‌زمینی"] },
    { id: "s11", time: "۲۲:۱۵", title: "شام، حمام و کتاب", desc: "۲۰۰ گرم (۸ تکه) فیله مرغ + ۲۰۰ گرم (۱۰ ق.غ) برنج + مطالعه کتاب", icon: "📖", cat: "routine", alts: ["۲۰۰ گرم (۱.۵ سیخ) جگر مرغ + ۱۰ ق.غ برنج", "۱.۵ پیاله عدسی پرملات + ۲ عدد تخم‌مرغ"] },
    { id: "s12", time: "۲۲:۳۰", title: "روتین بدون دوپامین", desc: "۱ ساعت قبل خواب دوری از گوشی و تلویزیون + ۵ دقیقه خالی کردن ذهن روی کاغذ + ۵ دقیقه سکوت مطلق", icon: "🌙", cat: "routine" },
    { id: "s12_sup", time: "۲۳:۰۰", title: "امگا ۳", desc: "۱ عدد کپسول امگا ۳ همراه با آب", icon: "💊", cat: "routine" },
    { id: "s13", time: "۲۳:۳۰", title: "وعده قبل خواب و خواب", desc: "۲۵۰ سی‌سی (۱ لیوان) شیر + ۲۰ گرم (۴ عدد کامل) گردو (خواب شبانه)", icon: "😴", cat: "routine", alts: ["نصف لیوان کشک + ۱۵ عدد بادام‌زمینی", "۱ لیوان شیر + ۱ ق.غ شیر خشک"] }
  ],
  "یکشنبه": [
    { id: "su1", time: "۰۷:۰۰", title: "بیداری و روتین صبحگاهی", desc: "تیک زدن تک‌تک آیتم‌های روتین صبحگاهی در کادر زیر", icon: "☀️", cat: "routine", hasChecklist: true, checklist: ["بیداری سر ساعت ۷:۰۰ صبح", "خوردن یک لیوان بزرگ آب", "دوش آب سرد", "نرمش و آویزان شدن از بارفیکس (کانال دوم آزاد)", "پیاده‌روی صبحگاهی (۶۵۰۰ تا ۸۰۰۰ قدم)", "تولید محتوا در پیج پرایوت (Privet)"] },
    { id: "su2", time: "۰۸:۱۵", title: "صبحانه", desc: "۱۵۰ گرم (۱ پیاله پر) عدسی + ۲۰۰ گرم (۲ کف دست) بربری + ۲ تخم‌مرغ", icon: "🍳", cat: "routine", alts: ["۱ پیاله خوراک لوبیا + ۳ سفیده", "۱۰ ق.غ جو دوسر + ۱ لیوان شیر + ۱ ق.غ عسل"] },
    { id: "su2_sup", time: "۰۸:۳۰", title: "ویتامین صبح", desc: "۱ عدد ویتامین D3 (دوز ۱۰۰۰) + ۱ عدد قرص مولتی‌ویتامین اکتی‌من", icon: "💊", cat: "routine" },
    { id: "su3", time: "۰۸:۴۵", title: "مطالعه دروس دانشگاهی", desc: "۹۰ دقیقه مطالعه عمیق و حل تمرین دروس دانشگاه", icon: "📚", cat: "study" },
    { id: "su3_rest", time: "۱۰:۱۵", title: "☕ استراحت بین کارها", desc: "۱۵ دقیقه استراحت مغزی و کشش بدن", icon: "🧘‍♂️", cat: "routine" },
    { id: "su4", time: "۱۰:۳۰", title: "تمرین پیانو", desc: "۴۵ دقیقه تمرین پیانو (مستقل)", icon: "🎹", cat: "study" },
    { id: "su5", time: "۱۱:۱۵", title: "سوخت‌گیری میان‌وعده", desc: "۱۰۰ گرم (۱۰ ق.غ) جو دوسر + ۲۵۰ سی‌‌سی شیر + ۱ ق.غ عسل + ۱ ق.غ کشمش", icon: "🥣", cat: "routine", alts: ["۱ پیاله ماست + ۲ ق.غ شیر خشک + ۱ میوه", "۲ ورق تست + ۱ ق.غ کره بادام‌زمینی"] },
    { id: "su6", time: "۱۱:۳۰", title: "دوره کتیا (CATIA)", desc: "۹۰ دقیقه آموزش و مدل‌سازی در کتیا (مستقل)", icon: "🖥️", cat: "study" },
    { id: "su7", time: "۱۳:۰۰", title: "☕ استراحت ظهر", desc: "۳۰ دقیقه استراحت قبل از ناهار", icon: "🛋️", cat: "routine" },
    { id: "su8", time: "۱۳:۳۰", title: "ناهار", desc: "۲۰۰ گرم (۲ کف دست) گوشت گوساله + ۳۵۰ گرم (۱۵ ق.غ) برنج", icon: "🍛", cat: "routine", alts: ["۲۵۰ گرم ران مرغ + ۱۵ ق.غ برنج", "۳۰۰ گرم ماکارونی با سویا و گوشت"] },
    { id: "su8_sup", time: "۱۴:۰۰", title: "ویتامین ناهار", desc: "۱ عدد قرص ب-کمپلکس", icon: "💊", cat: "routine" },
    { id: "su9", time: "۱۴:۳۰", title: "زبان انگلیسی", desc: "۴۵ دقیقه مطالعه زبان انگلیسی", icon: "🇬🇧", cat: "study" },
    { id: "su9_rest", time: "۱۵:۱۵", title: "☕ استراحت کوتاه", desc: "۱۵ دقیقه تنفس و استراحت", icon: "💧", cat: "routine" },
    { id: "su10", time: "۱۵:۳۰", title: "آموزش کامپیوتر به مریم", desc: "۴۵ دقیقه منتورینگ و آموزش مریم", icon: "💻", cat: "study" },
    { id: "su11", time: "۱۶:۳۰", title: "بوستر قبل کشتی", desc: "۲ عدد موز + ۳ عدد خرما + آب نمک (۱۶:۴۵ حرکت به باشگاه)", icon: "⚡", cat: "routine", alts: ["۱ عدد سیب‌زمینی بزرگ پخته + قهوه", "۱ لیوان شربت آبلیمو عسل + ۱ سیب"] },
    { id: "su12", time: "۱۷:۳۰", title: "باشگاه کشتی", desc: "تمرین کشتی و مرور فن از ۱۷:۳۰ تا ۱۹:۳۰ (رسیدن به خانه: ۱۹:۴۵)", icon: "🤼", cat: "sport" },
    { id: "su13", time: "۱۹:۴۵", title: "شیک ریکاوری آنابولیک", desc: "۲۵۰ سی‌سی شیر + ۴۰ گرم شیرخشک پگاه + ۵ گرم کراتین + ۲۰۰ گرم سیب‌زمینی", icon: "🥤", cat: "routine", alts: ["۴ عدد سفیده + ۱ موز"] },
    { id: "su14", time: "۲۰:۰۰", title: "شام و حمام", desc: "۲۰۰ گرم (۱ سینه کوچک) مرغ + ۱۵۰ گرم سنگک", icon: "🍛", cat: "routine", alts: ["کوکو (۳ تخم‌مرغ و ۲ سیب‌زمینی) + ۱.۵ کف دست نان", "۱ قوطی تن ماهی بدون روغن + نان"] },
    { id: "su15", time: "۲۰:۳۰", title: "مطالعه کتاب و نظافت", desc: "مطالعه کتاب + نظافت شخصی", icon: "📖", cat: "study" },
    { id: "su16", time: "۲۱:۰۰", title: "روتین بدون دوپامین", desc: "۱ ساعت قبل خواب بدون گوشی + ۵ دقیقه خالی کردن ذهن روی کاغذ + ۵ دقیقه سکوت مطلق", icon: "🌙", cat: "routine" },
    { id: "su16_sup", time: "۲۱:۳۰", title: "امگا ۳", desc: "۱ عدد کپسول امگا ۳ همراه با آب", icon: "💊", cat: "routine" },
    { id: "su17", time: "۲۲:۰۰", title: "وعده قبل خواب و خواب", desc: "۱۵۰ گرم (۵ ق.غ پر) ماست یونانی + ۱۵ عدد بادام (خواب شبانه)", icon: "😴", cat: "routine", alts: ["نصف لیوان کشک", "۱ لیوان شیر + ۱ ق.غ شیر خشک"] }
  ],
  "دوشنبه": [
    { id: "m1", time: "۰۶:۰۰", title: "بیداری و روتین صبحگاهی", desc: "تیک زدن تک‌تک آیتم‌های روتین صبحگاهی در کادر زیر", icon: "☀️", cat: "routine", hasChecklist: true, checklist: ["بیداری سر ساعت ۶:۰۰ صبح", "خوردن یک لیوان بزرگ آب", "دوش آب سرد", "نرمش و آویزان شدن از بارفیکس (کانال دوم آزاد)", "پیاده‌روی صبحگاهی (۶۵۰۰ تا ۸۰۰۰ قدم)", "تولید محتوا در پیج پرایوت (Privet)"] },
    { id: "m2", time: "۰۷:۳۰", title: "صبحانه", desc: "املت (۳ تخم‌مرغ کامل) + ۱۵۰ گرم (۱.۵ کف دست) بربری", icon: "🍳", cat: "routine", alts: ["۴ تخم‌مرغ آب‌پز + ۱.۵ کف دست نان", "۱۰ ق.غ جو دوسر + شیر + ۱ موز"] },
    { id: "m2_sup", time: "۰۷:۵۰", title: "ویتامین صبح", desc: "۱ عدد ویتامین D3 (دوز ۱۰۰۰) + ۱ عدد قرص مولتی‌ویتامین اکتی‌من", icon: "💊", cat: "routine" },
    { id: "m3", time: "۰۸:۰۰", title: "مطالعه دروس دانشگاهی", desc: "۹۰ دقیقه مطالعه دروس تخصصی دانشگاه", icon: "📚", cat: "study" },
    { id: "m3_rest", time: "۰۹:۳۰", title: "☕ استراحت بین کارها", desc: "۱۵ دقیقه استراحت مغزی و نوشیدن آب", icon: "🧘‍♂️", cat: "routine" },
    { id: "m4", time: "۰۹:۴۵", title: "دوره کتیا (CATIA)", desc: "۹۰ دقیقه تمرین و آموزش کتیا (مستقل)", icon: "🖥️", cat: "study" },
    { id: "m5", time: "۱۱:۱۵", title: "سوخت‌گیری میان‌وعده", desc: "۲۰۰ گرم (۶ ق.غ) ماست ایسلندی + ۲ ورق تست + ۱ ق.غ کره بادام‌‌زمینی", icon: "🥣", cat: "routine", alts: ["شیک شیر و شیرخشک و موز", "نصف لیوان کشک + نان خشک"] },
    { id: "m6", time: "۱۱:۳۰", title: "تمرین پیانو", desc: "۵۰ دقیقه تمرین پیانو (مستقل)", icon: "🎹", cat: "study" },
    { id: "m6_rest", time: "۱۲:۲۰", title: "☕ استراحت ظهر", desc: "۴۰ دقیقه استراحت آزاد قبل از ناهار", icon: "🛋️", cat: "routine" },
    { id: "m7", time: "۱۳:۰۰", title: "ناهار", desc: "۳۰۰ گرم (۳ کفگیر) ماکارونی پخته + ۲۰۰ گرم (۱ لیوان) مایه گوشت چرخ‌‌کرده", icon: "🍛", cat: "routine", alts: ["۳ کفگیر ماکارونی با سویا و قارچ", "۱۵ ق.غ عدس‌پلو + ۱۰۰ گرم مرغ ریش‌ریش"] },
    { id: "m7_sup", time: "۱۳:۳۰", title: "ویتامین ناهار", desc: "۱ عدد قرص ب-کمپلکس", icon: "💊", cat: "routine" },
    { id: "m8", time: "۱۵:۰۰", title: "زبان انگلیسی", desc: "۶۰ دقیقه مطالعه و تمرین زبان انگلیسی", icon: "🇬🇧", cat: "study" },
    { id: "m8_rest", time: "۱۶:۰۰", title: "☕ استراحت عصر", desc: "۲۰ دقیقه استراحت بین کارها", icon: "💧", cat: "routine" },
    { id: "m9", time: "۱۶:۲۰", title: "مرور درس و نظافت", desc: "حل تمرین دانشگاه + نظافت اتاق و وسایل", icon: "🧹", cat: "routine" },
    { id: "m10", time: "۱۹:۰۰", title: "بوستر قبل تمرین", desc: "۲۰۰ گرم (۲ عدد) سیب‌زمینی + ۱ شات اسپرسو + ۱ عدد سیب", icon: "⚡", cat: "routine", alts: ["۲ عدد موز + قهوه", "۱ کف دست نان + پنیر + ۳ خرما"] },
    { id: "m11", time: "۱۹:۱۵", title: "حرکت و ورود به باشگاه", desc: "۱۹:۴۵ گرم‌کردن و هوازی؛ ۲۰:۳۰ شروع بدنسازی (زیربغل و پشت‌بازو) تا ۲۲:۰۰", icon: "💪", cat: "sport" },
    { id: "m12", time: "۲۲:۰۰", title: "شیک ریکاوری آنابولیک", desc: "۲۵۰ سی‌سی شیر + ۴۰ گرم شیرخشک پگاه + ۵ گرم کراتین + ۳ عدد خرما", icon: "🥤", cat: "routine", alts: ["۴ عدد سفیده تخم‌مرغ"] },
    { id: "m13", time: "۲۲:۱۵", title: "شام، حمام و کتاب", desc: "۲۵۰ گرم تن ماهی + ۲۵۰ گرم کته + مطالعه کتاب", icon: "📖", cat: "routine", alts: ["۲۵۰ گرم ران مرغ + ۱۲ ق.غ کته", "نرگسی (۳ تخم مرغ + اسفناج) + ۱.۵ کف دست نان"] },
    { id: "m14", time: "۲۲:۳۰", title: "روتین بدون دوپامین", desc: "۱ ساعت قبل خواب بدون گوشی + ۵ دقیقه خالی کردن ذهن روی کاغذ + ۵ دقیقه سکوت مطلق", icon: "🌙", cat: "routine" },
    { id: "m14_sup", time: "۲۳:۰۰", title: "امگا ۳", desc: "۱ عدد کپسول امگا ۳ همراه با آب", icon: "💊", cat: "routine" },
    { id: "m15", time: "۲۳:۳۰", title: "وعده قبل خواب و خواب", desc: "۲۵۰ سی‌سی (۱ لیوان) شیر + ۱۵ عدد بادام درختی (خواب شبانه)", icon: "😴", cat: "routine", alts: ["۱ پیاله ماست + ۱۵ عدد بادام‌زمینی", "نصف لیوان کشک"] }
  ],
  "سه‌شنبه": [
    { id: "t1", time: "۰۷:۰۰", title: "بیداری و روتین صبحگاهی", desc: "تیک زدن تک‌تک آیتم‌های روتین صبحگاهی در کادر زیر", icon: "☀️", cat: "routine", hasChecklist: true, checklist: ["بیداری سر ساعت ۷:۰۰ صبح", "خوردن یک لیوان بزرگ آب", "دوش آب سرد", "نرمش و آویزان شدن از بارفیکس (کانال دوم آزاد)", "پیاده‌روی صبحگاهی (۶۵۰۰ تا ۸۰۰۰ قدم)", "تولید محتوا در پیج پرایوت (Privet)"] },
    { id: "t2", time: "۰۸:۱۵", title: "صبحانه", desc: "۱۰۰ گرم (۱۰ ق.غ) جو دوسر + ۲۵۰ سی‌سی شیر + ۱ موز + ۱۵ گرم (۱ ق.غ) کره", icon: "🍳", cat: "routine", alts: ["املت (۳ تخم‌مرغ) + ۱.۵ کف دست سنگک", "۱.۵ کف دست نان + پنیر + ۴ گردو + ۱ لیوان شیر"] },
    { id: "t2_sup", time: "۰۸:۳۵", title: "ویتامین صبح", desc: "۱ عدد ویتامین D3 (دوز ۱۰۰۰) + ۱ عدد قرص مولتی‌ویتامین اکتی‌من", icon: "💊", cat: "routine" },
    { id: "t3", time: "۰۹:۰۰", title: "کلاس آنلاین زبان دانشگاه", desc: "کلاس زبان از ۹:۰۰ تا ۹:۵۰ صبح (آنلاین در خانه)", icon: "🇬🇧", cat: "study" },
    { id: "t3_rest", time: "۰۹:۵۰", title: "☕ استراحت کوتاه", desc: "۱۵ دقیقه استراحت بعد از کلاس آنلاین", icon: "🧘‍♂️", cat: "routine" },
    { id: "t4", time: "۱۰:۰۵", title: "دوره کتیا (CATIA)", desc: "۷۵ دقیقه آموزش و تمرین کتیا (مستقل)", icon: "🖥️", cat: "study" },
    { id: "t4_rest", time: "۱۱:۲۰", title: "☕ استراحت بین کارها", desc: "۱۰ دقیقه تنفس و استراحت", icon: "💧", cat: "routine" },
    { id: "t5", time: "۱۱:۳۰", title: "تمرین پیانو", desc: "۴۵ دقیقه تمرین پیانو (مستقل)", icon: "🎹", cat: "study" },
    { id: "t6", time: "۱۲:۱۵", title: "سوخت‌گیری میان‌وعده", desc: "۲۰۰ گرم (۶ ق.غ) ماست ایسلندی + ۱ عدد میوه + ۴ عدد گردو", icon: "🥣", cat: "routine", alts: ["۱ پیاله ماست + ۱ ق.غ شیر خشک + ۱۵ بادام‌زمینی", "شیک شیر و جو و عسل"] },
    { id: "t7", time: "۱۳:۳۰", title: "ناهار", desc: "۲۵۰ گرم (۱ سیخ پر) جوجه کباب + ۳۵۰ گرم (۱۵ ق.غ) کته", icon: "🍛", cat: "routine", alts: ["۲۵۰ گرم ران مرغ پخته + برنج", "۱ بشقاب خوراک لوبیا و سیب‌زمینی + ۲ کف دست نان"] },
    { id: "t7_sup", time: "۱۴:۰۰", title: "ویتامین ناهار", desc: "۱ عدد قرص ب-کمپلکس", icon: "💊", cat: "routine" },
    { id: "t8", time: "۱۴:۳۰", title: "مطالعه دروس دانشگاهی", desc: "۹۰ دقیقه مطالعه دروس دانشگاه", icon: "📚", cat: "study" },
    { id: "t9", time: "۱۶:۳۰", title: "بوستر قبل کشتی", desc: "۲ عدد موز + ۱ لیوان شربت آبلیمو عسل (۱۶:۴۵ حرکت به باشگاه)", icon: "⚡", cat: "routine", alts: ["۲ عدد سیب‌زمینی متوسط آب‌پز", "۱ شات قهوه + ۳ عدد خرما"] },
    { id: "t10", time: "۱۷:۳۰", title: "باشگاه کشتی", desc: "تمرین خاک و درگیری از ۱۷:۳۰ تا ۱۹:۳۰", icon: "🤼", cat: "sport" },
    { id: "t11", time: "۱۹:۴۵", title: "شیک ریکاوری آنابولیک", desc: "۲۵۰ سی‌سی شیر + ۴۰ گرم شیرخشک پگاه + ۵ گرم کراتین + ۱ عدد موز", icon: "🥤", cat: "routine", alts: ["۳ سفیده تخم مرغ + ۱ سیب‌زمینی"] },
    { id: "t12", time: "۲۰:۰۰", title: "شام و حمام", desc: "۲۵۰ گرم مرغ + ۱۲ ق.غ برنج + ماست", icon: "🍛", cat: "routine", alts: ["۲۰۰ گرم (۱.۵ سیخ) جگر مرغ + ۲ کف دست نان", "۱۵۰ گرم سویا/گوشت چرخ‌کرده + ۱۲ ق.غ برنج"] },
    { id: "t13", time: "۲۰:۳۰", title: "مطالعه کتاب", desc: "تایم مطالعه کتاب مشترک", icon: "📖", cat: "study" },
    { id: "t14", time: "۲۱:۰۰", title: "روتین بدون دوپامین", desc: "۱ ساعت قبل خواب بدون گوشی + ۵ دقیقه خالی کردن ذهن روی کاغذ + ۵ دقیقه سکوت مطلق", icon: "🌙", cat: "routine" },
    { id: "t14_sup", time: "۲۱:۳۰", title: "امگا ۳", desc: "۱ عدد کپسول امگا ۳ همراه با آب", icon: "💊", cat: "routine" },
    { id: "t15", time: "۲۲:۰۰", title: "وعده قبل خواب و خواب", desc: "۲۰۰ گرم (۶ ق.غ) ماست ایسلندی + ۱۵ عدد بادام (خواب شبانه)", icon: "😴", cat: "routine", alts: ["نصف لیوان کشک مایع", "۱ لیوان شیر + ۱ ق.غ پودر شیر خشک"] }
  ],
  "چهارشنبه": [
    { id: "w1", time: "۰۶:۰۰", title: "بیداری و روتین صبحگاهی (بدون پیاده‌روی)", desc: "تیک زدن آیتم‌های روتین صبحگاهی در کادر زیر", icon: "☀️", cat: "routine", hasChecklist: true, checklist: ["بیداری سر ساعت ۶:۰۰ صبح", "خوردن یک لیوان بزرگ آب", "دوش آب سرد", "نرمش و آویزان شدن از بارفیکس (کانال دوم آزاد)", "تولید محتوا در پیج پرایوت (Privet)"] },
    { id: "w2", time: "۰۶:۴۵", title: "صبحانه", desc: "۴ تخم‌مرغ کامل + ۱۵۰ گرم (۱.۵ کف دست) سنگک", icon: "🍳", cat: "routine", alts: ["۱۰ ق.غ جو دوسر + ۱ لیوان شیر + ۱ ق.غ عسل", "۱ پیاله عدسی + ۱.۵ کف دست نان"] },
    { id: "w2_sup", time: "۰۷:۰۵", title: "ویتامین صبح", desc: "۱ عدد ویتامین D3 (دوز ۱۰۰۰) + ۱ عدد قرص مولتی‌ویتامین اکتی‌من", icon: "💊", cat: "routine" },
    { id: "w3", time: "۰۷:۳۰", title: "حرکت به سمت دانشگاه", desc: "کلاس‌های مقاومت مصالح ۱، اندیشه اسلامی و دینامیک از ۹:۵۰ تا ۱۷:۱۵", icon: "🏛️", cat: "study" },
    { id: "w4", time: "۱۲:۱۰", title: "سوخت‌گیری در دانشگاه", desc: "۲۵۰ سی‌سی شیر پروتئینه + ۲ ورق تست جو + ۱ ق.غ عسل", icon: "🥣", cat: "routine", alts: ["۱ لیوان شیر + ۲ ق.غ شیر خشک", "۱ پیاله ماست + ۱۵ بادام‌زمینی"] },
    { id: "w5", time: "۱۲:۳۰", title: "مرور کتیا / پیانو (تئوری)", desc: "۳۰ دقیقه مرور نکات آموزشی بین دو کلاس", icon: "🖥️", cat: "study" },
    { id: "w6", time: "۱۴:۴۵", title: "ناهار ظرفی در دانشگاه", desc: "۲۵۰ گرم (۱ سینه کامل) مرغ + ۳۵۰ گرم (۱۵ ق.غ) برنج", icon: "🍛", cat: "routine", alts: ["۲۵۰ گرم ران مرغ کباب تابه‌ای + برنج", "۳ کفگیر ماکارونی با سویا و گوشت"] },
    { id: "w6_sup", time: "۱۵:۱۵", title: "ویتامین ناهار", desc: "۱ عدد قرص ب-کمپلکس", icon: "💊", cat: "routine" },
    { id: "w7", time: "۱۷:۱۵", title: "ترانزیت برگشت و زبان", desc: "مسیر برگشت + تمرین مکالمه زبان با مریم (رسیدن: ۱۹:۳۰)", icon: "🚌", cat: "study" },
    { id: "w8", time: "۱۹:۳۰", title: "بوستر قبل تمرین", desc: "۲۰۰ گرم (۲ عدد متوسط) سیب‌زمینی + ۱ شات اسپرسو", icon: "⚡", cat: "routine", alts: ["۲ عدد موز", "۱ لیوان شربت خانگی آبلیمو عسل"] },
    { id: "w9", time: "۱۹:۴۵", title: "ورود به باشگاه بدنسازی", desc: "گرم‌کردن انفرادی و شروع بدنسازی (پا و سرشانه) تا ۲۲:۰۰", icon: "💪", cat: "sport" },
    { id: "w10", time: "۲۲:۰۰", title: "شیک ریکاوری آنابولیک", desc: "۲۵۰ سی‌سی شیر + ۴۰ گرم شیرخشک پگاه + ۵ گرم کراتین + ۳ عدد خرما", icon: "🥤", cat: "routine", alts: ["۴ عدد سفیده تخم‌مرغ"] },
    { id: "w11", time: "۲۲:۱۵", title: "شام، حمام و کتاب", desc: "۲۰۰ گرم جگر گوساله + ۲۰۰ گرم نان + مطالعه کتاب", icon: "📖", cat: "routine", alts: ["۲۰۰ گرم جگر مرغ + نان", "۱.۵ پیاله خوراک عدسی پرملات"] },
    { id: "w12", time: "۲۲:۳۰", title: "روتین بدون دوپامین", desc: "۱ ساعت قبل خواب بدون گوشی + ۵ دقیقه خالی کردن ذهن روی کاغذ + ۵ دقیقه سکوت مطلق", icon: "🌙", cat: "routine" },
    { id: "w12_sup", time: "۲۳:۰۰", title: "امگا ۳", desc: "۱ عدد کپسول امگا ۳ همراه با آب", icon: "💊", cat: "routine" },
    { id: "w13", time: "۲۳:۳۰", title: "وعده قبل خواب و خواب", desc: "۱ لیوان شیر + ۴ عدد گردو (خواب شبانه)", icon: "😴", cat: "routine", alts: ["نصف لیوان کشک", "۱ پیاله ماست"] }
  ],
  "پنجشنبه": [
    { id: "th1", time: "۰۵:۰۰", title: "بیداری", desc: "بیدارباش ساعت ۵:۰۰ صبح", icon: "☀️", cat: "routine" },
    { id: "th2", time: "۰۵:۱۵", title: "صبحانه", desc: "۱۰۰ گرم (۱۰ ق.غ) جو دوسر + ۲۵۰ سی‌سی شیر + ۱ موز + ۱ ق.غ کشمش", icon: "🍳", cat: "routine", alts: ["املت (۳ تخم‌‌مرغ) + ۱.۵ کف دست نان", "۱.۵ کف دست نان + پنیر + ۴ گردو"] },
    { id: "th2_sup", time: "۰۵:۲۵", title: "ویتامین صبح", desc: "۱ عدد ویتامین D3 (دوز ۱۰۰۰) + ۱ عدد قرص مولتی‌ویتامین اکتی‌من", icon: "💊", cat: "routine" },
    { id: "th3", time: "۰۵:۳۰", title: "حرکت به سمت دانشگاه", desc: "کلاس از ۷:۳۰ تا ۱۲:۴۰ (رسیدن به خانه: ۱۵:۰۰)", icon: "🏛️", cat: "study" },
    { id: "th4", time: "۱۲:۴۰", title: "سوخت‌گیری و منتورینگ در مسیر", desc: "۴۰۰ گرم ماست و بادام + آموزش تلفنی کامپیوتر به مریم", icon: "🚌", cat: "study", alts: ["۱ لیوان کشک", "۱ لیوان شیر + ۲ ق.غ شیر خشک"] },
    { id: "th5", time: "۱۵:۰۰", title: "ناهار", desc: "۲۵۰ گرم گوشت گوساله + ۳۵۰ گرم ماکارونی", icon: "🍛", cat: "routine", alts: ["۲۵۰ گرم ران مرغ + ۳.۵ کفگیر ماکارونی", "۲۰۰ گرم ترکیب سویا/گوشت + ۳.۵ کفگیر ماکارونی"] },
    { id: "th5_sup", time: "۱۵:۳۰", title: "ویتامین ناهار", desc: "۱ عدد قرص ب-کمپلکس", icon: "💊", cat: "routine" },
    { id: "th6", time: "۱۵:۴۵", title: "تمرین پیانو", desc: "۴۰ دقیقه تمرین پیانو در تایم خالی عصر (مستقل)", icon: "🎹", cat: "study" },
    { id: "th7", time: "۱۶:۳۰", title: "بوستر قبل کشتی", desc: "۲ عدد موز + ۱ بطری آب و نمک دریا (۱۶:۴۵ حرکت به باشگاه)", icon: "⚡", cat: "routine", alts: ["۲ عدد سیب‌‌زمینی پخته", "۱ شات قهوه + ۳ عدد خرما"] },
    { id: "th8", time: "۱۷:۳۰", title: "باشگاه کشتی", desc: "تمرین کشتی از ۱۷:۳۰ تا ۱۹:۳۰", icon: "🤼", cat: "sport" },
    { id: "th9", time: "۱۹:۴۵", title: "شیک ریکاوری آنابولیک", desc: "۲۵۰ سی‌سی شیر + ۴۰ گرم شیرخشک پگاه + ۵ گرم کراتین + ۱۰۰ گرم سیب‌زمینی", icon: "🥤", cat: "routine", alts: ["۴ عدد سفیده تخم‌مرغ"] },
    { id: "th10", time: "۲۰:۰۰", title: "شام و حمام", desc: "۴ تخم‌مرغ کامل + ۲۰۰ گرم (۲ کف دست) سنگک", icon: "🍛", cat: "routine", alts: ["کوکو (۳ تخم‌مرغ + ۲ سیب‌زمینی)", "۱.۵ پیاله عدسی"] },
    { id: "th10_rest", time: "۲۰:۳۰", title: "☕ استراحت شبانه", desc: "۳۰ دقیقه استراحت بعد از شام", icon: "🛋️", cat: "routine" },
    { id: "th11", time: "۲۱:۰۰", title: "دوره کتیا (CATIA)", desc: "۶۰ دقیقه تمرین نرم‌افزار کتیا (مستقل)", icon: "🖥️", cat: "study" },
    { id: "th12", time: "۲۲:۰۰", title: "مطالعه کتاب و پیج پرایوت", desc: "مطالعه کتاب مشترک + ثبت گزارش در پیج پرایوت", icon: "📖", cat: "study" },
    { id: "th12_sup", time: "۲۳:۳۰", title: "امگا ۳", desc: "۱ عدد کپسول امگا ۳ همراه با آب", icon: "💊", cat: "routine" },
    { id: "th13", time: "۰۰:۰۰", title: "روتین بدون دوپامین", desc: "۱ ساعت قبل خواب بدون گوشی + ۵ دقیقه خالی کردن ذهن روی کاغذ + ۵ دقیقه سکوت مطلق", icon: "🌙", cat: "routine" },
    { id: "th14", time: "۰۱:۰۰", title: "وعده قبل خواب و خواب", desc: "۲۵۰ سی‌سی شیر + بادام (خواب شبانه تا ۹ صبح جمعه)", icon: "😴", cat: "routine", alts: ["نصف لیوان کشک", "۱ پیاله ماست"] }
  ],
  "جمعه": [
    { id: "f1", time: "۰۹:۰۰", title: "بیداری و روتین صبحگاهی", desc: "تیک زدن تک‌تک آیتم‌های روتین صبحگاهی در کادر زیر", icon: "☀️", cat: "routine", hasChecklist: true, checklist: ["بیداری سر ساعت ۹:۰۰ صبح", "خوردن یک لیوان بزرگ آب", "دوش آب سرد", "نرمش و آویزان شدن از بارفیکس (کانال دوم آزاد)", "پیاده‌روی در هوای آزاد (۶۵۰۰ تا ۸۰۰۰ قدم)", "تولید محتوا در پیج پرایوت (Privet)"] },
    { id: "f2", time: "۱۰:۱۵", title: "صبحانه", desc: "املت (۴ تخم‌مرغ) + ۲۰۰ گرم (۲ کف دست) بربری", icon: "🍳", cat: "routine", alts: ["۲ کف دست نان + پنیر و ۶ گردو", "۱۰ ق.غ جو دوسر + ۱ لیوان شیر + ۱ موز"] },
    { id: "f2_sup", time: "۱۰:۴۵", title: "ویتامین صبح", desc: "۱ عدد ویتامین D3 (دوز ۱۰۰۰) + ۱ عدد قرص مولتی‌ویتامین اکتی‌‌من", icon: "💊", cat: "routine" },
    { id: "f3", time: "۱۱:۰۰", title: "زبان انگلیسی", desc: "۶۰ دقیقه مطالعه زبان مشترک با مریم", icon: "🇬🇧", cat: "study" },
    { id: "f3_rest", time: "۱۲:۰۰", title: "☕ استراحت بین کارها", desc: "۱۵ دقیقه استراحت", icon: "🧘‍♂️", cat: "routine" },
    { id: "f4", time: "۱۲:۱۵", title: "تمرین پیانو", desc: "۶۰ دقیقه تمرین آزاد و بی‌فشار پیانو (مستقل)", icon: "🎹", cat: "study" },
    { id: "f5", time: "۱۳:۳۰", title: "ناهار آزاد", desc: "۲ سیخ کوبیده + ۳۰۰ گرم (۱۴ ق.غ) برنج", icon: "🍛", cat: "routine", alts: ["۲۵۰ گرم ران مرغ کباب شده", "۳ کفگیر ماکارونی پرملات"] },
    { id: "f5_sup", time: "۱۴:۰۰", title: "کراتین و ویتامین ناهار", desc: "۵ گرم (۱ پیمانه پر) کراتین همراه ۱ لیوان آب ولرم + ۱ عدد قرص ب-کمپلکس", icon: "💊", cat: "sport" },
    { id: "f5_rest", time: "۱۴:۱۵", title: "☕ استراحت عصر جمعه", desc: "۴۵ دقیقه استراحت و ریکاوری", icon: "🛋️", cat: "routine" },
    { id: "f6", time: "۱۵:۰۰", title: "دوره کتیا (CATIA)", desc: "۹۰ دقیقه تمرین پروژه‌های کتیا (مستقل)", icon: "🖥️", cat: "study" },
    { id: "f6_rest", time: "۱۶:۳۰", title: "☕ استراحت کوتاه", desc: "۱۵ دقیقه تنفس و استراحت", icon: "💧", cat: "routine" },
    { id: "f7", time: "۱۶:۴۵", title: "مرور دروس دانشگاه", desc: "۷۵ دقیقه مرور کلی دروس هفته", icon: "📚", cat: "study" },
    { id: "f8", time: "۱۸:۰۰", title: "سوخت‌‌گیری و Meal Prep", desc: "آماده‌سازی غذاها و پروتئین‌های هفته آینده + نظافت", icon: "🥣", cat: "routine", alts: ["شیک ۲ ق.غ شیر خشک و ۱۰ ق.غ جو", "۱ لیوان کشک + ۱ کف دست نان"] },
    { id: "f9", time: "۲۰:۳۰", title: "شام و کتاب", desc: "۲۵۰ گرم (۱ سینه کامل) مرغ + ۳۰۰ گرم سیب‌زمینی تنوری + مطالعه مشترک", icon: "📖", cat: "routine", alts: ["۱.۵ پیاله عدسی با آبلیمو", "۱ قوطی تن ماهی بدون روغن"] },
    { id: "f10", time: "۲۱:۰۰", title: "روتین بدون دوپامین", desc: "۱ ساعت قبل خواب بدون گوشی + ۵ دقیقه خالی کردن ذهن روی کاغذ + ۵ دقیقه سکوت مطلق", icon: "🌙", cat: "routine" },
    { id: "f10_sup", time: "۲۱:۳۰", title: "امگا ۳", desc: "۱ عدد کپسول امگا ۳ همراه با آب", icon: "💊", cat: "routine" },
    { id: "f11", time: "۲۲:۰۰", title: "وعده قبل خواب و خواب", desc: "۲۵۰ سی‌‌سی (۱ لیوان) شیر (خواب شبانه برای بیداری ۵ صبح شنبه)", icon: "😴", cat: "routine", alts: ["نصف لیوان کشک", "۱ پیاله ماست معمولی"] }
  ]
};

// ================= دیتابیس مریم =================
const allDaysMaryam = {
  "شنبه": [
    { id: "m_s1", time: "۰۸:۰۰", title: "بیداری", desc: "شروع روز پرانرژی", icon: "☀️", cat: "routine" },
    { id: "m_s2", time: "", title: "ورزش در خانه", desc: "تمرین فرم‌دهی پایین‌تنه (برنامه روز اول)", icon: "🏃‍♀️", cat: "sport" },
    { id: "m_s3", time: "", title: "زبان انگلیسی", desc: "تمرین مکالمه و مطالعه زبان", icon: "🇬🇧", cat: "study" },
    { id: "m_s4", time: "", title: "یادگیری کامپیوتر", desc: "آموزش مبانی کامپیوتر (کمک پرهام)", icon: "💻", cat: "study" },
    { id: "m_s5", time: "۲۱:۳۰", title: "مطالعه کتاب", desc: "تایم مشترک کتاب‌خوانی با پرهام", icon: "📖", cat: "study" },
    { id: "m_s6", time: "۲۳:۰۰", title: "خواب", desc: "ساعت خواب هماهنگ", icon: "😴", cat: "routine" }
  ],
  "یکشنبه": [
    { id: "m_su1", time: "۰۸:۰۰", title: "بیداری", desc: "استارت روز", icon: "☀️", cat: "routine" },
    { id: "m_su2", time: "", title: "ورزش در خانه", desc: "تمرین بالاتنه و شکم (برنامه روز دوم)", icon: "🏃‍♀️", cat: "sport" },
    { id: "m_su3", time: "", title: "زبان انگلیسی", desc: "تمرین مکالمه و مطالعه زبان", icon: "🇬🇧", cat: "study" },
    { id: "m_su4", time: "", title: "یادگیری کامپیوتر", desc: "آموزش مبانی کامپیوتر (کمک پرهام)", icon: "💻", cat: "study" },
    { id: "m_su5", time: "۲۱:۰۰", title: "مطالعه کتاب", desc: "تایم مشترک کتاب‌خوانی با پرهام", icon: "📖", cat: "study" },
    { id: "m_su6", time: "۲۳:۰۰", title: "خواب", desc: "ساعت خواب هماهنگ", icon: "😴", cat: "routine" }
  ],
  "دوشنبه": [
    { id: "m_m1", time: "۰۸:۰۰", title: "بیداری", desc: "استارت روز", icon: "☀️", cat: "routine" },
    { id: "m_m2", time: "", title: "ورزش در خانه", desc: "تمرین فرم‌دهی پایین‌تنه (برنامه روز اول)", icon: "🏃‍♀️", cat: "sport" },
    { id: "m_m3", time: "", title: "زبان انگلیسی", desc: "تمرین مکالمه و مطالعه زبان", icon: "🇬🇧", cat: "study" },
    { id: "m_m4", time: "", title: "یادگیری کامپیوتر", desc: "آموزش مبانی کامپیوتر (کمک پرهام)", icon: "💻", cat: "study" },
    { id: "m_m5", time: "۲۱:۳۰", title: "مطالعه کتاب", desc: "تایم مشترک کتاب‌خوانی با پرهام", icon: "📖", cat: "study" },
    { id: "m_m6", time: "۲۳:۰۰", title: "خواب", desc: "ساعت خواب هماهنگ", icon: "😴", cat: "routine" }
  ],
  "سه‌شنبه": [
    { id: "m_t1", time: "۰۸:۰۰", title: "بیداری", desc: "استارت روز", icon: "☀️", cat: "routine" },
    { id: "m_t2", time: "", title: "ورزش در خانه", desc: "تمرین بالاتنه و شکم (برنامه روز دوم)", icon: "🏃‍♀️", cat: "sport" },
    { id: "m_t3", time: "", title: "زبان انگلیسی", desc: "مطالعه زبان (تمرین مشترک با پرهام)", icon: "🇬🇧", cat: "study" },
    { id: "m_t4", time: "", title: "یادگیری کامپیوتر", desc: "آموزش مبانی کامپیوتر (کمک پرهام)", icon: "💻", cat: "study" },
    { id: "m_t5", time: "۲۱:۰۰", title: "مطالعه کتاب", desc: "تایم مشترک کتاب‌خوانی با پرهام", icon: "📖", cat: "study" },
    { id: "m_t6", time: "۲۳:۰۰", title: "خواب", desc: "ساعت خواب هماهنگ", icon: "😴", cat: "routine" }
  ],
  "چهارشنبه": [
    { id: "m_w1", time: "۰۸:۰۰", title: "بیداری", desc: "استارت روز", icon: "☀️", cat: "routine" },
    { id: "m_w2", time: "", title: "ورزش در خانه", desc: "تمرین فرم‌دهی پایین‌تنه (برنامه روز اول)", icon: "🏃‍♀️", cat: "sport" },
    { id: "m_w3", time: "", title: "زبان انگلیسی", desc: "تمرین مکالمه زبان (تلفنی با پرهام)", icon: "🇬🇧", cat: "study" },
    { id: "m_w4", time: "", title: "یادگیری کامپیوتر", desc: "آموزش مبانی کامپیوتر (کمک پرهام)", icon: "💻", cat: "study" },
    { id: "m_w5", time: "۲۳:۰۰", title: "مطالعه کتاب", desc: "تایم مشترک کتاب‌خوانی با پرهام", icon: "📖", cat: "study" },
    { id: "m_w6", time: "۲۳:۴۵", title: "خواب", desc: "ساعت خواب هماهنگ", icon: "😴", cat: "routine" }
  ],
  "پنجشنبه": [
    { id: "m_th1", time: "۰۸:۰۰", title: "بیداری", desc: "استارت روز", icon: "☀️", cat: "routine" },
    { id: "m_th2", time: "", title: "ورزش در خانه", desc: "تمرین بالاتنه و شکم (برنامه روز دوم)", icon: "🏃‍♀️", cat: "sport" },
    { id: "m_th3", time: "", title: "زبان انگلیسی", desc: "تمرین مکالمه و مطالعه زبان", icon: "🇬🇧", cat: "study" },
    { id: "m_th4", time: "", title: "یادگیری کامپیوتر", desc: "آموزش کامپیوتر (تلفنی با پرهام)", icon: "💻", cat: "study" },
    { id: "m_th5", time: "۲۱:۳۰", title: "مطالعه کتاب", desc: "تایم مشترک کتاب‌خوانی با پرهام", icon: "📖", cat: "study" },
    { id: "m_th6", time: "۲۳:۰۰", title: "خواب", desc: "ساعت خواب هماهنگ", icon: "😴", cat: "routine" }
  ],
  "جمعه": [
    { id: "m_f1", time: "۰۸:۰۰", title: "بیداری", desc: "استارت روز تعطیل", icon: "☀️", cat: "routine" },
    { id: "m_f2", time: "", title: "ورزش در خانه", desc: "تمرین فرم‌دهی پایین‌تنه (برنامه روز اول)", icon: "🏃‍♀️", cat: "sport" },
    { id: "m_f3", time: "", title: "زبان انگلیسی", desc: "مطالعه زبان (تمرین مشترک با پرهام)", icon: "🇬🇧", cat: "study" },
    { id: "m_f4", time: "", title: "یادگیری کامپیوتر", desc: "آموزش مبانی کامپیوتر (کمک پرهام)", icon: "💻", cat: "study" },
    { id: "m_f5", time: "۲۱:۳۰", title: "مطالعه کتاب", desc: "تایم مشترک کتاب‌خوانی با پرهام", icon: "📖", cat: "study" },
    { id: "m_f6", time: "۲۳:۰۰", title: "خواب", desc: "ساعت خواب هماهنگ", icon: "😴", cat: "routine" }
  ]
};

// ================= برنامه بدنسازی ۳ روزه پرهام (فقط نام عضلات با یک تیک) =================
const workoutParham = [
  {
    dayId: "day1",
    dayName: "شنبه (سینه و جلوبازو)",
    warmup: [
      { id: "w1_w1", name: "گرم‌کردن انفرادی و هوازی", sets: ["تیک"] }
    ],
    groups: [
      {
        title: "عضلات هدف امروز",
        exercises: [
          { id: "w1_g1_1", name: "سینه", sets: ["تیک"] },
          { id: "w1_g1_2", name: "جلوبازو", sets: ["تیک"] }
        ]
      }
    ],
    cooldown: [
      { id: "w1_c1", name: "تقویت ساعد و مچ", sets: ["تیک"] },
      { id: "w1_c2", name: "فیله کمر", sets: ["تیک"] }
    ]
  },
  {
    dayId: "day2",
    dayName: "دوشنبه (زیربغل و پشت‌بازو)",
    warmup: [
      { id: "w2_w1", name: "گرم‌کردن انفرادی و هوازی", sets: ["تیک"] }
    ],
    groups: [
      {
        title: "عضلات هدف امروز",
        exercises: [
          { id: "w2_g1_1", name: "زیربغل", sets: ["تیک"] },
          { id: "w2_g1_2", name: "پشت‌بازو", sets: ["تیک"] }
        ]
      }
    ],
    cooldown: [
      { id: "w2_c1", name: "تقویت ساعد و مچ", sets: ["تیک"] },
      { id: "w2_c2", name: "فیله کمر", sets: ["تیک"] }
    ]
  },
  {
    dayId: "day3",
    dayName: "چهارشنبه (پا و سرشانه)",
    warmup: [
      { id: "w3_w1", name: "گرم‌کردن انفرادی و هوازی", sets: ["تیک"] }
    ],
    groups: [
      {
        title: "عضلات هدف امروز",
        exercises: [
          { id: "w3_g1_1", name: "پا", sets: ["تیک"] },
          { id: "w3_g1_2", name: "سرشانه", sets: ["تیک"] }
        ]
      }
    ],
    cooldown: [
      { id: "w3_c1", name: "ساق پا", sets: ["تیک"] },
      { id: "w3_c2", name: "تقویت ساعد و مچ", sets: ["تیک"] },
      { id: "w3_c3", name: "فیله کمر", sets: ["تیک"] }
    ]
  }
];

// ================= برنامه تمرین در منزل مریم =================
const workoutMaryam = [
  {
    dayId: "day1", dayName: "روز اول (فرم‌دهی پایین‌تنه)",
    warmup: [
      { id: "mw1_1", name: "پروانه", en: "Jumping Jacks", sets: ["۱ دقیقه"] },
      { id: "mw1_2", name: "درجا زدن زانو بالا", en: "High Knees", sets: ["۱ دقیقه"] }
    ],
    groups: [
      {
        title: "حجم‌‌دهی و فرم‌دهی پایین‌تنه",
        exercises: [
          { id: "mg1_1", name: "اسکوات با وزن بدن", en: "Bodyweight Squat", sets: [20, 15, 15, 15] },
          { id: "mg1_2", name: "پل باسن (بالا نگه داشتن ۳ ثانیه)", en: "Glute Bridge", sets: [15, 15, 15, 15] },
          { id: "mg1_3", name: "لانگز معکوس تناوبی", en: "Reverse Lunges", sets: [12, 12, 12, 12] },
          { id: "mg1_4", name: "کیک‌بک باسن", en: "Donkey Kicks", sets: [20, 20, 15, 15] },
          { id: "mg1_5", name: "کشش پهلو باسن", en: "Fire Hydrants", sets: [15, 15, 15, 15] }
        ]
      }
    ],
    cooldown: [
      { id: "mc1_1", name: "کشش سجده", en: "Childs Pose Stretch", sets: ["۱ دقیقه"] },
      { id: "mc1_2", name: "کشش همسترینگ", en: "Seated Hamstring Stretch", sets: ["۱ دقیقه"] }
    ]
  },
  {
    dayId: "day2", dayName: "روز دوم (بالاتنه، سینه و شکم)",
    warmup: [
      { id: "mw2_1", name: "چرخش دست‌ها", en: "Arm Circles", sets: ["۱ دقیقه"] },
      { id: "mw2_2", name: "چرخش کمر", en: "Torso Twists", sets: ["۱ دقیقه"] }
    ],
    groups: [
      {
        title: "فرم‌دهی بالاتنه و میان‌تنه",
        exercises: [
          { id: "mg2_1", name: "شنا روی زانو", en: "Knee Push Ups", sets: [12, 10, 10, 8] },
          { id: "mg2_2", name: "شنا دیواری", en: "Wall Push Ups", sets: [15, 15, 15, 15] },
          { id: "mg2_3", name: "دیپ پشت بازو روی مبل", en: "Chair Tricep Dips", sets: [12, 12, 10, 10] },
          { id: "mg2_4", name: "پلانک ثابت", en: "Plank Hold", sets: ["۳۰ ثانیه", "۳۰ ثانیه", "۴۰ ثانیه", "۴۵ ثانیه"] },
          { id: "mg2_5", name: "سوپرمن", en: "Superman Exercise", sets: [15, 15, 12, 12] }
        ]
      }
    ],
    cooldown: [
      { id: "mc2_1", name: "کشش مارکبری", en: "Cobra Stretch", sets: ["۱ دقیقه"] },
      { id: "mc2_2", name: "کشش گربه-گاو", en: "Cat Cow Stretch", sets: ["۱ دقیقه"] }
    ]
  }
];

const daysOrder = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];
const monthDays = Array.from({length: 31}, (_, i) => (i + 1).toString());

const getLiveDates = () => {
  const dateObj = new Date();
  const mapDay = { 6: "شنبه", 0: "یکشنبه", 1: "دوشنبه", 2: "سه‌شنبه", 3: "چهارشنبه", 4: "پنجشنبه", 5: "جمعه" };
  return {
    realToday: mapDay[dateObj.getDay()],
    faDate: dateObj.toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' }),
    monthYear: dateObj.toLocaleDateString('fa-IR', { year: 'numeric', month: 'long' })
  };
};

const getWeekDates = () => {
  const mapDay = { 6: "شنبه", 0: "یکشنبه", 1: "دوشنبه", 2: "سه‌شنبه", 3: "چهارشنبه", 4: "پنجشنبه", 5: "جمعه" };
  const dates = {};
  const today = new Date();
  const todayDay = today.getDay();
  const diffToSaturday = todayDay === 6 ? 0 : todayDay + 1;
  
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - diffToSaturday + i);
    dates[mapDay[d.getDay()]] = d.toLocaleDateString('fa-IR', { month: 'long', day: 'numeric' });
  }
  return dates;
};

// تابع جداکننده اعداد با نقطه
const formatNumber = (num) => {
  if (!num && num !== 0) return "";
  return num.toString().replace(/\./g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export default function App() {
  const liveDates = getLiveDates();

  const [activeUser, setActiveUser] = useState("parham");
  const [activeDay, setActiveDay] = useState(liveDates.realToday);
  const [activeTab, setActiveTab] = useState("tasks"); 
  
  const [financeSubTab, setFinanceSubTab] = useState("plan"); 
  const [archiveView, setArchiveView] = useState("performance");

  const [activeWorkoutDay, setActiveWorkoutDay] = useState("day1");

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [weeklyReport, setWeeklyReport] = useState(null);
  
  const [expandedArchiveMonth, setExpandedArchiveMonth] = useState(null);
  const [expandedArchiveWeek, setExpandedArchiveWeek] = useState(null);
  const [expandedArchiveDay, setExpandedArchiveDay] = useState(null);

  const [expandedAlt, setExpandedAlt] = useState(null);
  const [dailyQuote] = useState(() => quotes[Math.floor(Math.random() * quotes.length)]);

  const journeyStartDate = "۸ مهر ۱۴۰۵";

  // استیت‌های اصلی ابری
  const [tasksParham, setTasksParham] = useState([]);
  const [tasksMaryam, setTasksMaryam] = useState([]);
  const [setsParham, setSetsParham] = useState({});
  const [setsMaryam, setSetsMaryam] = useState({});
  const [checklistParham, setChecklistParham] = useState({});
  const [journalsParham, setJournalsParham] = useState({});
  const [journalsMaryam, setJournalsMaryam] = useState({});
  const [archiveParham, setArchiveParham] = useState([]);
  const [archiveMaryam, setArchiveMaryam] = useState([]);

  // استیت‌های مدیریت مالی
  const [incomeParham, setIncomeParham] = useState("");
  const [expenseCatsParham, setExpenseCatsParham] = useState(["سوپرمارکت و تغذیه", "مکمل ورزشی", "حمل و نقل (مترو/اسنپ)", "دانشگاه و شهریه", "کافه و تفریح"]);
  const [financePlanParham, setFinancePlanParham] = useState([]);
  const [financeReportParham, setFinanceReportParham] = useState([]);
  const [archiveFinanceParham, setArchiveFinanceParham] = useState([]);

  // استیت‌های ورودی فرم مالی
  const [planCat, setPlanCat] = useState("");
  const [planAmount, setPlanAmount] = useState("");
  const [reportDay, setReportDay] = useState("۱");
  const [reportTitle, setReportTitle] = useState("");
  const [reportAmount, setReportAmount] = useState("");
  
  const [isAddingCat, setIsAddingCat] = useState(false);
  const [newCatInput, setNewCatInput] = useState("");

  const [tempJournal, setTempJournal] = useState("");

  useEffect(() => {
    setActiveWorkoutDay(getWorkoutDayFor(activeUser, activeDay));
  }, [activeDay, activeUser]);

  // دریافت اطلاعات زنده از فایربیس
  useEffect(() => {
    const unsub = onSnapshot(dbRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.tasksParham) setTasksParham(data.tasksParham);
        if (data.tasksMaryam) setTasksMaryam(data.tasksMaryam);
        if (data.setsParham) setSetsParham(Array.isArray(data.setsParham) ? {} : data.setsParham);
        if (data.setsMaryam) setSetsMaryam(Array.isArray(data.setsMaryam) ? {} : data.setsMaryam);
        if (data.checklistParham) setChecklistParham(data.checklistParham);
        if (data.journalsParham) setJournalsParham(data.journalsParham);
        if (data.journalsMaryam) setJournalsMaryam(data.journalsMaryam);
        if (data.archiveParham) setArchiveParham(data.archiveParham);
        if (data.archiveMaryam) setArchiveMaryam(data.archiveMaryam);
        
        if (data.incomeParham) setIncomeParham(data.incomeParham);
        if (data.expenseCatsParham) setExpenseCatsParham(data.expenseCatsParham);
        if (data.financePlanParham) setFinancePlanParham(data.financePlanParham);
        if (data.financeReportParham) setFinanceReportParham(data.financeReportParham);
        if (data.archiveFinanceParham) setArchiveFinanceParham(data.archiveFinanceParham);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const dailyJournals = activeUser === "parham" ? journalsParham : journalsMaryam;
    setTempJournal(dailyJournals[activeDay] || "");
  }, [activeDay, activeUser, journalsParham, journalsMaryam]);

  useEffect(() => {
    if (expenseCatsParham.length > 0 && !planCat && !expenseCatsParham.includes(planCat)) {
      setPlanCat(expenseCatsParham[0]);
    }
  }, [expenseCatsParham, planCat]);

  const updateCloud = (key, data) => {
    setDoc(dbRef, { [key]: data }, { merge: true }).catch(e => {
      console.error(e);
      alert("⚠️ خطای فایربیس: لطفاً قوانین فایربیس را بررسی کنید.");
    });
  };

  const allDays = activeUser === "parham" ? allDaysParham : allDaysMaryam;
  const currentTasks = allDays[activeDay] || [];
  const completedTasks = activeUser === "parham" ? tasksParham : tasksMaryam;
  
  const workoutDB = activeUser === "parham" ? workoutParham : workoutMaryam;
  const currentWorkout = workoutDB.find(d => d.dayId === activeWorkoutDay) || workoutDB[0];
  
  const userSets = activeUser === "parham" ? setsParham : setsMaryam;
  const completedSets = userSets[activeDay] || [];
  
  const archiveData = activeUser === "parham" ? archiveParham : archiveMaryam;
  const themeColor = activeUser === "parham" ? "#3b82f6" : "#ec4899";

  useEffect(() => {
    if (activeUser === "maryam" && (activeTab === "shopping" || activeTab === "tips" || activeTab === "finance")) {
      setActiveTab("tasks");
    }
  }, [activeUser, activeTab]);

  const toggleTask = (id) => {
    if (activeUser === "parham") {
      const updated = tasksParham.includes(id) ? tasksParham.filter(t => t !== id) : [...tasksParham, id];
      setTasksParham(updated); updateCloud("tasksParham", updated);
    } else {
      const updated = tasksMaryam.includes(id) ? tasksMaryam.filter(t => t !== id) : [...tasksMaryam, id];
      setTasksMaryam(updated); updateCloud("tasksMaryam", updated);
    }
  };

  // مدیریت چک‌لیست درون تسک‌ها (و تیک زدن خودکار تسک مادر در صورت تکمیل همه آیتم‌ها)
  const toggleChecklistItem = (task, itemIdx) => {
    const key = `${activeDay}_${task.id}_${itemIdx}`;
    const currentChecked = checklistParham[activeDay] || [];
    const updatedDayChecklist = currentChecked.includes(key)
      ? currentChecked.filter(k => k !== key)
      : [...currentChecked, key];
    
    const updated = { ...checklistParham, [activeDay]: updatedDayChecklist };
    setChecklistParham(updated);
    updateCloud("checklistParham", updated);

    if (task.checklist && task.checklist.length > 0) {
      const allChecked = task.checklist.every((_, idx) => updatedDayChecklist.includes(`${activeDay}_${task.id}_${idx}`));
      if (allChecked && !tasksParham.includes(task.id)) {
        const updatedTasks = [...tasksParham, task.id];
        setTasksParham(updatedTasks);
        updateCloud("tasksParham", updatedTasks);
      } else if (!allChecked && tasksParham.includes(task.id)) {
        const updatedTasks = tasksParham.filter(t => t !== task.id);
        setTasksParham(updatedTasks);
        updateCloud("tasksParham", updatedTasks);
      }
    }
  };

  const toggleSet = (setId) => {
    if (activeUser === "parham") {
      const daySets = setsParham[activeDay] || [];
      const updatedDaySets = daySets.includes(setId) ? daySets.filter(id => id !== setId) : [...daySets, setId];
      const updated = { ...setsParham, [activeDay]: updatedDaySets };
      setSetsParham(updated); updateCloud("setsParham", updated);
    } else {
      const daySets = setsMaryam[activeDay] || [];
      const updatedDaySets = daySets.includes(setId) ? daySets.filter(id => id !== setId) : [...daySets, setId];
      const updated = { ...setsMaryam, [activeDay]: updatedDaySets };
      setSetsMaryam(updated); updateCloud("setsMaryam", updated);
    }
  };

  const resetWorkoutSets = () => {
    if (window.confirm(`آیا مطمئنید که می‌خواهید تمام تیک‌های تمرین روز ${activeDay} را پاک کنید؟`)) {
      if (activeUser === "parham") {
        const updated = { ...setsParham, [activeDay]: [] };
        setSetsParham(updated); updateCloud("setsParham", updated);
      } else {
        const updated = { ...setsMaryam, [activeDay]: [] };
        setSetsMaryam(updated); updateCloud("setsMaryam", updated);
      }
    }
  };

  const handleJournalChange = (e) => setTempJournal(e.target.value);

  const saveJournalToCloud = () => {
    if (activeUser === "parham") {
      const updated = { ...journalsParham, [activeDay]: tempJournal };
      setJournalsParham(updated); updateCloud("journalsParham", updated);
    } else {
      const updated = { ...journalsMaryam, [activeDay]: tempJournal };
      setJournalsMaryam(updated); updateCloud("journalsMaryam", updated);
    }
    alert("یادداشت با موفقیت در فضای ابری ذخیره شد ☁️");
  };

  const getDayProgress = (dayKey) => {
    const tasks = allDays[dayKey] || [];
    if (tasks.length === 0) return 0;
    const done = tasks.filter(t => completedTasks.includes(t.id)).length;
    return Math.round((done / tasks.length) * 100);
  };

  const weekData = daysOrder.map(day => getDayProgress(day));
  const currentWeekAvg = Math.round(weekData.reduce((a, b) => a + b, 0) / 7) || 0;
  
  // ================= توابع مالی =================
  const handleCategorySelect = (e) => {
    const val = e.target.value;
    if (val === "ADD_NEW") {
      const newCat = window.prompt("نام موضوع جدید را وارد کن:");
      if (newCat && newCat.trim() !== "") {
        if (expenseCatsParham.includes(newCat.trim())) {
          alert("این دسته‌بندی از قبل وجود دارد!");
          setPlanCat(expenseCatsParham[0]);
        } else {
          const updated = [...expenseCatsParham, newCat.trim()];
          setExpenseCatsParham(updated);
          updateCloud("expenseCatsParham", updated);
          setPlanCat(newCat.trim());
        }
      } else {
        setPlanCat(expenseCatsParham[0]);
      }
    } else {
      setPlanCat(val);
    }
  };

  const removeCategory = (cat) => {
    if (window.confirm(`مطمئنی می‌خوای موضوع "${cat}" رو حذف کنی؟`)) {
      const updated = expenseCatsParham.filter(c => c !== cat);
      setExpenseCatsParham(updated);
      updateCloud("expenseCatsParham", updated);
      if (planCat === cat) setPlanCat(updated[0] || "");
    }
  };

  const addPlanItem = () => {
    if (!planAmount) return alert("مبلغ را وارد کن!");
    const newItem = { id: Date.now().toString(), category: planCat, amount: planAmount };
    const updated = [...financePlanParham, newItem];
    setFinancePlanParham(updated);
    updateCloud("financePlanParham", updated);
    setPlanAmount("");
  };

  const removePlanItem = (id) => {
    const updated = financePlanParham.filter(item => item.id !== id);
    setFinancePlanParham(updated);
    updateCloud("financePlanParham", updated);
  };

  const addReportItem = () => {
    if (!reportTitle.trim() || !reportAmount) return alert("موضوع و مبلغ را کامل وارد کن!");
    const newItem = { id: Date.now().toString(), day: reportDay, title: reportTitle.trim(), amount: reportAmount };
    const updated = [...financeReportParham, newItem].sort((a, b) => Number(a.day) - Number(b.day));
    setFinanceReportParham(updated);
    updateCloud("financeReportParham", updated);
    setReportTitle("");
    setReportAmount("");
  };

  const removeReportItem = (id) => {
    const updated = financeReportParham.filter(item => item.id !== id);
    setFinanceReportParham(updated);
    updateCloud("financeReportParham", updated);
  };

  const totalPlanAmount = financePlanParham.reduce((acc, curr) => acc + Number(curr.amount), 0);
  const totalReportAmount = financeReportParham.reduce((acc, curr) => acc + Number(curr.amount), 0);
  const remainingMoney = Number(incomeParham || 0) - totalReportAmount;

  const saveFinancialMonthToArchive = () => {
    if (window.confirm("آیا مطمئن هستی؟ با این کار دخل و خرج این ماه در بایگانی مالی ذخیره شده و فرم‌ها صفر می‌شوند.")) {
      const newFinMonth = {
        id: "fin_" + Date.now(),
        monthName: liveDates.monthYear,
        income: Number(incomeParham || 0),
        plannedTotal: totalPlanAmount,
        reportedTotal: totalReportAmount,
        remaining: remainingMoney,
        planItems: financePlanParham,
        reportItems: financeReportParham
      };
      const updatedArchive = [newFinMonth, ...archiveFinanceParham];
      setArchiveFinanceParham(updatedArchive); updateCloud("archiveFinanceParham", updatedArchive);
      
      setIncomeParham(""); updateCloud("incomeParham", "");
      setFinancePlanParham([]); updateCloud("financePlanParham", []);
      setFinanceReportParham([]); updateCloud("financeReportParham", []);
      
      alert("✅ اطلاعات مالی این ماه با موفقیت بایگانی شد.");
    }
  };

  // ================= توابع بایگانی ابری =================
  const runWeeklyAnalysis = () => {
    if (isAnalyzing) return;
    setIsAnalyzing(true);
    setWeeklyReport(null);
    setTimeout(() => {
      let missedTasks = [];
      daysOrder.forEach(day => {
        (allDays[day] || []).forEach(task => { if (!completedTasks.includes(task.id)) missedTasks.push({ ...task, dayName: day }); });
      });
      if (missedTasks.length === 0) {
        setWeeklyReport({ status: "perfect", title: "یک هفته‌ی بی‌نقص و پادشاهانه! 🏆", message: "تمام تسک‌های هفته بدون کم‌وکاست انجام شده‌اند. تمرکز و استمرار فوق‌العاده‌ای داشتی؛ همین روند را با قدرت ادامه بده!" });
      } else {
        const counts = { sport: 0, study: 0, routine: 0 };
        missedTasks.forEach(t => { if (counts[t.cat] !== undefined) counts[t.cat]++; });
        let insights = [];
        if (counts.sport > 0) insights.push({ cat: "ورزش و فیزیک", icon: "🫀", missedList: missedTasks.filter(t => t.cat === "sport").map(t => `${t.title} (${t.dayName})`).slice(0, 3), reason: "ریکاوری ناکافی یا تنظیم نبودن تایم وعده قبل تمرین.", solution: "روزهای خستگی، بار تمرین را سبک کن اما جلسه را حذف نکن." });
        if (counts.study > 0) insights.push({ cat: "ذهن و مهارت", icon: "🧠", missedList: missedTasks.filter(t => t.cat === "study").map(t => `${t.title} (${t.dayName})`).slice(0, 3), reason: "کاهش تمرکز یا مشغله ذهنی.", solution: "از قانون ۵ دقیقه استفاده کن تا موتور مطالعه روشن شود." });
        if (counts.routine > 0) insights.push({ cat: "تغذیه و روتین زیستی", icon: "⚙️", missedList: missedTasks.filter(t => t.cat === "routine").map(t => `${t.title} (${t.dayName})`).slice(0, 3), reason: "عدم Meal Prep و آماده نبودن غذاها.", solution: "جمعه‌ها برای حداقل ۳ روز آینده پروتئین خود را آماده کن." });
        setWeeklyReport({ status: "needs_work", title: "آسیب‌شناسی و دیباگ هوشمند هفته", insights, totalMissed: missedTasks.length });
      }
      setIsAnalyzing(false);
    }, 1200);
  };

  const saveToArchive = () => {
    const currentMonthName = liveDates.monthYear;
    const derivedInsight = currentWeekAvg === 100 ? "هفته بی‌نقص و عالی!" : currentWeekAvg >= 75 ? "عملکرد خوب و رو به رشد." : "نیاز به برنامه‌ریزی و نظم بیشتر.";
    
    const weekDates = getWeekDates();
    const dailyJournals = activeUser === "parham" ? journalsParham : journalsMaryam;
    const currentSetsObj = activeUser === "parham" ? setsParham : setsMaryam;
    const refWorkoutDB = activeUser === "parham" ? workoutParham : workoutMaryam;

    const newWeek = {
      id: Date.now().toString(), label: `هفته منتهی به ${liveDates.faDate}`, score: currentWeekAvg, insight: derivedInsight,
      days: daysOrder.map(day => {
        const dScore = getDayProgress(day);
        const daySets = currentSetsObj[day] || [];
        
        const wDayId = getWorkoutDayFor(activeUser, day);
        const wDayPlan = refWorkoutDB.find(d => d.dayId === wDayId);
        let wDetails = [];
        
        if (wDayPlan) {
          const allGroups = [
            ...(wDayPlan.warmup ? wDayPlan.warmup : []),
            ...(wDayPlan.groups ? wDayPlan.groups.flatMap(g => g.exercises) : []),
            ...(wDayPlan.cooldown ? wDayPlan.cooldown : [])
          ];
          allGroups.forEach(ex => {
            const isDone = daySets.includes(ex.id);
            wDetails.push({ title: ex.name, done: isDone ? 1 : 0, total: 1 });
          });
        }

        return {
          name: day, date: weekDates[day], score: dScore, log: dScore === 100 ? "عملیات کامل انجام شد 🏆" : dScore > 50 ? "نیاز به تمرکز بیشتر ⚠️" : "روز از دست رفته ❌",
          workoutDetails: wDetails,
          tasks: (allDays[day] || []).map(t => ({ title: t.title, icon: t.icon, time: t.time || "شناور", isDone: completedTasks.includes(t.id) })), journalText: dailyJournals[day] || ""
        };
      })
    };

    if (activeUser === "parham") {
      let updatedArchive = [...archiveParham];
      const existingIndex = updatedArchive.findIndex(m => m.monthName === currentMonthName);
      if (existingIndex >= 0) {
        const updatedMonth = { ...updatedArchive[existingIndex] };
        updatedMonth.weeks = [newWeek, ...updatedMonth.weeks];
        updatedMonth.score = Math.round(updatedMonth.weeks.reduce((acc, w) => acc + w.score, 0) / updatedMonth.weeks.length);
        updatedArchive[existingIndex] = updatedMonth;
      } else {
        updatedArchive.unshift({ id: "m_" + Date.now(), monthName: currentMonthName, score: newWeek.score, weeks: [newWeek] });
      }
      setArchiveParham(updatedArchive); updateCloud("archiveParham", updatedArchive);
      setTasksParham([]); updateCloud("tasksParham", []); setSetsParham({}); updateCloud("setsParham", {}); setChecklistParham({}); updateCloud("checklistParham", {}); setJournalsParham({}); updateCloud("journalsParham", {});
    } else {
      let updatedArchive = [...archiveMaryam];
      const existingIndex = updatedArchive.findIndex(m => m.monthName === currentMonthName);
      if (existingIndex >= 0) {
        const updatedMonth = { ...updatedArchive[existingIndex] };
        updatedMonth.weeks = [newWeek, ...updatedMonth.weeks];
        updatedMonth.score = Math.round(updatedMonth.weeks.reduce((acc, w) => acc + w.score, 0) / updatedMonth.weeks.length);
        updatedArchive[existingIndex] = updatedMonth;
      } else {
        updatedArchive.unshift({ id: "m_" + Date.now(), monthName: currentMonthName, score: newWeek.score, weeks: [newWeek] });
      }
      setArchiveMaryam(updatedArchive); updateCloud("archiveMaryam", updatedArchive);
      setTasksMaryam([]); updateCloud("tasksMaryam", []); setSetsMaryam({}); updateCloud("setsMaryam", {}); setJournalsMaryam({}); updateCloud("journalsMaryam", {});
    }
    setTempJournal(""); alert("✅ اطلاعات این هفته در فضای ابری بایگانی شد و تسک‌ها ریست شدند."); setWeeklyReport(null);
  };

  const generateLinePathRTL = (data) => {
    const w = 100, h = 50, stepX = w / (data.length - 1);
    let path = `M ${w} ${h - (data[0] / 100) * h}`;
    for (let i = 1; i < data.length; i++) path += ` L ${w - i * stepX} ${h - (data[i] / 100) * h}`;
    return path;
  };

  return (
    <>
      <style>{`
        body { margin: 0; background: #030303; color: #e5e5e5; font-family: system-ui, "Vazirmatn", Tahoma, sans-serif; word-wrap: break-word; }
        * { box-sizing: border-box; }
        .app-container { display: flex; flex-direction: column; max-width: 1400px; margin: 0 auto; padding: 20px 16px; }
        .dashboard-panels { display: flex; flex-direction: column; gap: 24px; }
        .panel-left, .panel-right { display: flex; flex-direction: column; gap: 20px; }
        @media (min-width: 1000px) { .app-container { padding: 40px; } .dashboard-panels { flex-direction: row; align-items: flex-start; } .panel-left { flex: 1.2; position: sticky; top: 40px; } .panel-right { flex: 1.5; } }
        .glass-card { background: #0a0a0a; border: 1px solid #1a1a1a; border-radius: 20px; padding: 24px; box-shadow: 0 10px 40px rgba(0,0,0,0.6); }
        @media (max-width: 600px) { .glass-card { padding: 16px; } }
        .neon-checkbox { transition: all 0.25s ease; cursor: pointer; user-select: none; }
        .neon-checkbox.checked { background: ${themeColor}; border-color: ${themeColor}; box-shadow: 0 0 15px ${themeColor}60; transform: scale(1.08); }
        .set-btn { background: #111; border: 1px solid #333; color: #888; border-radius: 10px; padding: 14px 18px; cursor: pointer; transition: 0.2s; font-weight: bold; width: 100%; text-align: right; display: flex; justify-content: space-between; align-items: center; font-size: 15px; }
        .set-btn.done { background: ${themeColor}; border-color: ${themeColor}; color: #fff; box-shadow: 0 0 12px ${themeColor}80; }
        .journal-textarea { width: 100%; min-height: 120px; background: #050505; border: 1px solid #222; color: #fff; border-radius: 12px; padding: 16px; font-family: inherit; font-size: 14px; line-height: 1.6; resize: vertical; transition: 0.3s; margin-bottom: 12px; }
        .journal-textarea:focus { outline: none; border-color: ${themeColor}; box-shadow: 0 0 10px ${themeColor}40; }
        .alt-btn { background: rgba(16, 185, 129, 0.1); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.3); padding: 6px 14px; border-radius: 8px; font-size: 11px; font-weight: bold; cursor: pointer; transition: all 0.2s; width: fit-content; }
        .alt-btn:hover { background: rgba(16, 185, 129, 0.2); }
        .save-btn { background: ${themeColor}; color: #fff; border: none; padding: 10px 20px; border-radius: 8px; font-weight: bold; cursor: pointer; font-family: inherit; width: 100%; transition: 0.2s; }
        .save-btn:hover { opacity: 0.9; }
        .scanner-line { width: 100%; height: 2px; background: ${themeColor}; box-shadow: 0 0 10px ${themeColor}; position: absolute; top: 0; left: 0; animation: scan 1.2s infinite; }
        @keyframes scan { 0% { top: 0; opacity: 0; } 50% { opacity: 1; } 100% { top: 100%; opacity: 0; } }
        .fin-input { background: #111; border: 1px solid #333; color: #fff; padding: 12px; border-radius: 8px; font-family: inherit; width: 100%; outline: none; transition: 0.3s; font-size: 14px; min-width: 0; }
        .fin-input:focus { border-color: ${themeColor}; box-shadow: 0 0 8px ${themeColor}40; }
        .fin-row { display: flex; flex-wrap: wrap; gap: 10px; justify-content: space-between; align-items: center; background: #0c0c0c; border: 1px solid #1a1a1a; padding: 12px; border-radius: 12px; margin-bottom: 8px; }
      `}</style>

      <div dir="rtl" className="app-container">

        <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
          <button onClick={() => setActiveUser("parham")} style={{ flex: 1, padding: "16px", borderRadius: "16px", border: `2px solid ${activeUser === "parham" ? "#3b82f6" : "#222"}`, background: activeUser === "parham" ? "rgba(59, 130, 246, 0.1)" : "#0a0a0a", color: activeUser === "parham" ? "#fff" : "#666", fontWeight: "900", cursor: "pointer", transition: "0.3s", fontSize: "16px" }}>پایگاه پرهام 🦍</button>
          <button onClick={() => setActiveUser("maryam")} style={{ flex: 1, padding: "16px", borderRadius: "16px", border: `2px solid ${activeUser === "maryam" ? "#ec4899" : "#222"}`, background: activeUser === "maryam" ? "rgba(236, 72, 153, 0.1)" : "#0a0a0a", color: activeUser === "maryam" ? "#fff" : "#666", fontWeight: "900", cursor: "pointer", transition: "0.3s", fontSize: "16px" }}>پایگاه مریم 👑</button>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "linear-gradient(135deg, #0a0a0a 0%, #050505 100%)", border: "1px solid #1a1a1a", borderBottom: `3px solid ${themeColor}`, borderRadius: "20px", padding: "24px", marginBottom: "20px", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: "-50px", right: "-50px", width: "150px", height: "150px", background: themeColor, filter: "blur(80px)", opacity: "0.2" }}></div>
          <div style={{ zIndex: 1 }}>
            <div style={{ fontSize: "32px", fontWeight: "900", color: "#fff", textShadow: `0 0 20px ${themeColor}80`, wordBreak: "break-word", lineHeight: "1.2" }}>{activeUser === "parham" ? "PROJECT 96" : "MARYAM'S ERA"}</div>
            <div style={{ fontSize: "13px", color: "#888", marginTop: "6px" }}>پایگاه فرماندهی، رشد فردی و مدیریت قهرمانی</div>
          </div>
          <div style={{ zIndex: 1, display: "flex", alignItems: "center", background: `${themeColor}20`, border: `1px solid ${themeColor}40`, padding: "8px 16px", borderRadius: "12px", gap: "12px" }}>
            <span style={{ fontSize: "20px" }}>🕒</span>
            <div>
              <div style={{ fontSize: "14px", color: themeColor, fontWeight: "900" }}>{liveDates.realToday}</div>
              <div style={{ fontSize: "12px", color: "#aaa" }}>{liveDates.faDate}</div>
            </div>
          </div>
        </div>

        {activeUser === "parham" && (
          <div style={{ display: "flex", gap: "16px", marginBottom: "20px", width: "100%", flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: "250px", background: "linear-gradient(135deg, rgba(59, 130, 246, 0.08) 0%, transparent 100%)", border: "1px solid rgba(59, 130, 246, 0.2)", borderRadius: "16px", padding: "16px", display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ fontSize: "28px" }}>🦍</div>
              <div>
                <div style={{ fontSize: "11px", color: "#888", marginBottom: "2px" }}>هدف فیزیکی ۳ ساله</div>
                <div style={{ fontSize: "15px", fontWeight: "900", color: "#3b82f6" }}>۹۶ کیلوگرم عضله خالص</div>
              </div>
            </div>
            <div style={{ flex: 1, minWidth: "250px", background: "linear-gradient(135deg, rgba(139, 92, 246, 0.08) 0%, transparent 100%)", border: "1px solid rgba(139, 92, 246, 0.2)", borderRadius: "16px", padding: "16px", display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ fontSize: "28px" }}>🧠</div>
              <div>
                <div style={{ fontSize: "11px", color: "#888", marginBottom: "2px" }}>هدف تحصیلی و مهندسی</div>
                <div style={{ fontSize: "15px", fontWeight: "900", color: "#8b5cf6" }}>معدل کل بالای ۱۸</div>
              </div>
            </div>
          </div>
        )}

        <div style={{ display: "flex", gap: "8px", background: "#111", borderRadius: "16px", padding: "8px", marginBottom: "24px", overflowX: "auto" }}>
          <button onClick={() => setActiveTab("tasks")} style={{ flex: 1, minWidth: "110px", padding: "14px", borderRadius: "12px", border: "none", background: activeTab === "tasks" ? themeColor : "transparent", color: activeTab === "tasks" ? "#fff" : "#666", fontWeight: "900", cursor: "pointer" }}>تسک‌های روزانه</button>
          <button onClick={() => setActiveTab("workout")} style={{ flex: 1, minWidth: "110px", padding: "14px", borderRadius: "12px", border: "none", background: activeTab === "workout" ? themeColor : "transparent", color: activeTab === "workout" ? "#fff" : "#666", fontWeight: "900", cursor: "pointer" }}>🏋️‍♂️ تمرینات</button>
          <button onClick={() => setActiveTab("archive")} style={{ flex: 1, minWidth: "130px", padding: "14px", borderRadius: "12px", border: "none", background: activeTab === "archive" ? themeColor : "transparent", color: activeTab === "archive" ? "#fff" : "#666", fontWeight: "900", cursor: "pointer" }}>🗄️ بایگانی {activeUser === "parham" ? "پرهام" : "مریم"}</button>
          
          {activeUser === "parham" && (
            <>
              <button onClick={() => setActiveTab("shopping")} style={{ flex: 1, minWidth: "110px", padding: "14px", borderRadius: "12px", border: "none", background: activeTab === "shopping" ? "#10b981" : "transparent", color: activeTab === "shopping" ? "#fff" : "#666", fontWeight: "900", cursor: "pointer" }}>لیست خرید</button>
              <button onClick={() => setActiveTab("finance")} style={{ flex: 1, minWidth: "130px", padding: "14px", borderRadius: "12px", border: "none", background: activeTab === "finance" ? "#f59e0b" : "transparent", color: activeTab === "finance" ? "#fff" : "#666", fontWeight: "900", cursor: "pointer" }}>مدیریت مخارج 💰</button>
              <button onClick={() => setActiveTab("tips")} style={{ flex: 1, minWidth: "110px", padding: "14px", borderRadius: "12px", border: "none", background: activeTab === "tips" ? "#8b5cf6" : "transparent", color: activeTab === "tips" ? "#fff" : "#666", fontWeight: "900", cursor: "pointer" }}>ترفندهای ارزان</button>
            </>
          )}
        </div>

        {/* ================= تب مدیریت مخارج (مخصوص پرهام) ================= */}
        {activeUser === "parham" && activeTab === "finance" && (
          <div className="glass-card" style={{ borderTop: "4px solid #f59e0b" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <div style={{ fontSize: "22px", fontWeight: "900", color: "#fff" }}>مدیریت مخارج و بودجه‌بندی 💰</div>
            </div>

            <div style={{ background: "linear-gradient(90deg, #111, #0a0a0a)", border: "1px solid #222", borderRadius: "16px", padding: "20px", marginBottom: "24px", display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
              <div style={{ flex: 1, minWidth: "200px" }}>
                <div style={{ fontSize: "14px", color: "#aaa", marginBottom: "6px", fontWeight: "bold" }}>پولِ ورودی این ماه من (تومان):</div>
                <input 
                  type="text" 
                  inputMode="numeric"
                  className="fin-input" 
                  placeholder="مثلاً: 5.000.000" 
                  value={formatNumber(incomeParham)} 
                  onChange={(e) => {
                    const rawVal = e.target.value.replace(/\./g, "");
                    if (!isNaN(rawVal)) {
                      setIncomeParham(rawVal);
                      updateCloud("incomeParham", rawVal);
                    }
                  }} 
                  style={{ fontSize: "20px", fontWeight: "900", color: "#10b981", borderColor: "#10b981" }} 
                />
              </div>
              <button onClick={saveFinancialMonthToArchive} style={{ flexShrink: 0, padding: "14px 20px", background: "rgba(16, 185, 129, 0.1)", color: "#10b981", border: "1px solid rgba(16, 185, 129, 0.4)", borderRadius: "12px", fontWeight: "bold", cursor: "pointer", alignSelf: "flex-end" }}>
                💾 بایگانی این ماه
              </button>
            </div>

            <div style={{ display: "flex", gap: "8px", background: "#111", padding: "6px", borderRadius: "12px", marginBottom: "20px" }}>
              <button onClick={() => setFinanceSubTab("plan")} style={{ flex: 1, padding: "10px", borderRadius: "8px", border: "none", background: financeSubTab === "plan" ? "#3b82f6" : "transparent", color: financeSubTab === "plan" ? "#fff" : "#888", fontWeight: "bold", cursor: "pointer" }}>📋 برنامه ماهانه</button>
              <button onClick={() => setFinanceSubTab("report")} style={{ flex: 1, padding: "10px", borderRadius: "8px", border: "none", background: financeSubTab === "report" ? "#ef4444" : "transparent", color: financeSubTab === "report" ? "#fff" : "#888", fontWeight: "bold", cursor: "pointer" }}>📉 گزارش ماهانه</button>
            </div>

            {financeSubTab === "plan" && (
              <div style={{ background: "#050505", border: "1px solid #1a1a1a", borderRadius: "16px", padding: "20px", marginBottom: "24px" }}>
                
                <div style={{ background: "#0c0c0c", padding: "12px", borderRadius: "12px", marginBottom: "16px", border: "1px dashed #333" }}>
                  <div style={{ fontSize: "12px", color: "#888", marginBottom: "8px" }}>موضوعات فعال شما (جهت حذف روی × کلیک کن):</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                    {expenseCatsParham.map(cat => (
                      <span key={cat} style={{ background: "#111", padding: "4px 8px", borderRadius: "6px", fontSize: "11px", display: "flex", alignItems: "center", gap: "6px", border: "1px solid #222", color: "#ccc" }}>
                        {cat} <span onClick={() => removeCategory(cat)} style={{ color: "#ef4444", cursor: "pointer", fontWeight: "bold" }}>×</span>
                      </span>
                    ))}
                  </div>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginBottom: "20px" }}>
                  {isAddingCat ? (
                    <div style={{ flex: 2, minWidth: "150px", display: "flex", gap: "4px" }}>
                      <input type="text" className="fin-input" style={{ flex: 1 }} placeholder="نام موضوع جدید..." value={newCatInput} onChange={e => setNewCatInput(e.target.value)} />
                      <button onClick={() => {
                         if (newCatInput.trim()) {
                           if (!expenseCatsParham.includes(newCatInput.trim())) {
                             const updated = [...expenseCatsParham, newCatInput.trim()];
                             setExpenseCatsParham(updated);
                             updateCloud("expenseCatsParham", updated);
                           }
                           setPlanCat(newCatInput.trim());
                         }
                         setNewCatInput("");
                         setIsAddingCat(false);
                      }} className="save-btn" style={{ flexShrink: 0, width: "44px", background: "#10b981", padding: 0, display: "flex", justifyContent: "center", alignItems: "center" }}>✓</button>
                    </div>
                  ) : (
                    <div style={{ flex: 2, minWidth: "150px", display: "flex", gap: "4px" }}>
                      <select className="fin-input" style={{ flex: 1 }} value={planCat} onChange={handleCategorySelect}>
                        {expenseCatsParham.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                        <option value="ADD_NEW" style={{ fontWeight: "bold", color: "#3b82f6" }}>+ افزودن موضوع جدید...</option>
                      </select>
                    </div>
                  )}
                  
                  <input 
                    type="text" 
                    inputMode="numeric"
                    className="fin-input" 
                    style={{ flex: 2, minWidth: "100px" }} 
                    placeholder="مبلغ (تومان)" 
                    value={formatNumber(planAmount)} 
                    onChange={e => {
                      const val = e.target.value.replace(/\./g, "");
                      if (!isNaN(val)) setPlanAmount(val);
                    }} 
                  />
                  
                  <button onClick={addPlanItem} className="save-btn" style={{ flex: 1, minWidth: "80px", background: "#3b82f6", height: "46px" }}>ثبت</button>
                </div>

                <div>
                  {financePlanParham.map(item => (
                    <div key={item.id} className="fin-row" style={{ borderLeft: "3px solid #3b82f6" }}>
                      <span style={{ fontSize: "14px", fontWeight: "bold", color: "#fff", flex: 1, minWidth: 0, wordBreak: "break-word" }}>{item.category}</span>
                      <div style={{ display: "flex", alignItems: "center", gap: "12px", flexShrink: 0 }}>
                        <span style={{ color: "#ccc", fontWeight: "bold", whiteSpace: "nowrap" }}>{formatNumber(item.amount)} تومان</span>
                        <button onClick={() => removePlanItem(item.id)} style={{ background: "transparent", border: "none", color: "#ef4444", cursor: "pointer", fontSize: "18px" }}>×</button>
                      </div>
                    </div>
                  ))}
                  {financePlanParham.length === 0 && <div style={{ textAlign: "center", color: "#555", fontSize: "13px", padding: "10px" }}>برنامه‌ای ثبت نشده.</div>}
                </div>
                
                {financePlanParham.length > 0 && (
                  <div style={{ marginTop: "16px", padding: "12px", background: "rgba(59, 130, 246, 0.1)", borderRadius: "12px", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px", fontWeight: "900", color: "#3b82f6" }}>
                    <span>جمع کل بودجه‌بندی:</span>
                    <span>{formatNumber(totalPlanAmount)} تومان</span>
                  </div>
                )}
              </div>
            )}

            {financeSubTab === "report" && (
              <div style={{ background: "#050505", border: "1px solid #1a1a1a", borderRadius: "16px", padding: "20px", marginBottom: "24px" }}>
                
                <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginBottom: "20px" }}>
                  <select className="fin-input" style={{ flex: 1, minWidth: "70px" }} value={reportDay} onChange={e => setReportDay(e.target.value)}>
                    {monthDays.map(d => <option key={d} value={d}>روز {d}</option>)}
                  </select>
                  <input type="text" className="fin-input" style={{ flex: 2, minWidth: "120px" }} placeholder="خرج چی شد؟ (تایپ کن)" value={reportTitle} onChange={e => setReportTitle(e.target.value)} />
                  
                  <input 
                    type="text" 
                    inputMode="numeric"
                    className="fin-input" 
                    style={{ flex: 2, minWidth: "100px" }} 
                    placeholder="مبلغ (تومان)" 
                    value={formatNumber(reportAmount)} 
                    onChange={e => {
                      const val = e.target.value.replace(/\./g, "");
                      if (!isNaN(val)) setReportAmount(val);
                    }} 
                  />
                  
                  <button onClick={addReportItem} className="save-btn" style={{ flex: 1, minWidth: "80px", background: "#ef4444", height: "46px" }}>ثبت</button>
                </div>

                <div>
                  {financeReportParham.map(item => (
                    <div key={item.id} className="fin-row" style={{ borderLeft: "3px solid #ef4444" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "12px", flex: 1, minWidth: 0 }}>
                        <span style={{ background: "#222", padding: "4px 8px", borderRadius: "6px", fontSize: "12px", color: "#aaa", whiteSpace: "nowrap" }}>روز {item.day}</span>
                        <span style={{ fontSize: "14px", fontWeight: "bold", color: "#fff", wordBreak: "break-word" }}>{item.title}</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "12px", flexShrink: 0 }}>
                        <span style={{ color: "#ef4444", fontWeight: "bold", whiteSpace: "nowrap" }}>{formatNumber(item.amount)} تومان</span>
                        <button onClick={() => removeReportItem(item.id)} style={{ background: "transparent", border: "none", color: "#ef4444", cursor: "pointer", fontSize: "18px" }}>×</button>
                      </div>
                    </div>
                  ))}
                  {financeReportParham.length === 0 && <div style={{ textAlign: "center", color: "#555", fontSize: "13px", padding: "10px" }}>هیچ خرجی ثبت نشده.</div>}
                </div>
                
                {financeReportParham.length > 0 && (
                  <div style={{ marginTop: "16px", padding: "12px", background: "rgba(239, 68, 68, 0.1)", borderRadius: "12px", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px", fontWeight: "900", color: "#ef4444" }}>
                    <span>جمع کل خرج‌شده:</span>
                    <span>{formatNumber(totalReportAmount)} تومان</span>
                  </div>
                )}
              </div>
            )}

            <div style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)", borderRadius: "16px", padding: "24px", color: "#000", textAlign: "center" }}>
              <div style={{ fontSize: "16px", fontWeight: "bold", marginBottom: "8px", opacity: 0.9 }}>مانده حساب واقعی شما:</div>
              <div style={{ fontSize: "32px", fontWeight: "900", direction: "ltr", wordBreak: "break-word" }}>
                {formatNumber(remainingMoney)} <span style={{ fontSize: "16px", fontWeight: "bold" }}>Toman</span>
              </div>
              {remainingMoney < 0 && <div style={{ marginTop: "8px", fontSize: "14px", fontWeight: "bold", background: "rgba(0,0,0,0.2)", padding: "4px 12px", borderRadius: "8px", display: "inline-block" }}>⚠️ از بودجه اصلی بیشتر خرج کردی!</div>}
            </div>

          </div>
        )}

        {completedTasks.length > 0 && activeTab !== "finance" && (
          <div style={{ background: `linear-gradient(90deg, ${themeColor}20 0%, transparent 100%)`, border: `1px solid ${themeColor}40`, padding: "12px 20px", borderRadius: "16px", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={{ fontSize: "20px" }}>🔥</span>
              <span style={{ fontSize: "14px", fontWeight: "800", color: themeColor }}>آغاز امپراطوری:</span>
            </div>
            <span style={{ fontSize: "14px", fontWeight: "900", color: "#fff", background: "#111", padding: "4px 12px", borderRadius: "8px" }}>{journeyStartDate}</span>
          </div>
        )}

        {/* ================= تب تسک‌های روزانه ================= */}
        {activeTab === "tasks" && (
          <div className="dashboard-panels">
            <div className="panel-left">
              <div className="glass-card" style={{ borderTop: `3px solid ${themeColor}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontSize: "18px", fontWeight: "900", color: "#fff" }}>پایداری این هفته</div>
                    <div style={{ fontSize: "12px", color: "#888" }}>عملکرد سیستماتیک</div>
                  </div>
                  <div style={{ fontSize: "24px", fontWeight: "900", color: themeColor }}>{currentWeekAvg}%</div>
                </div>
              </div>

              <div className="glass-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                  <div style={{ fontSize: "16px", fontWeight: "800", color: "#fff" }}>روند هفته</div>
                  <div style={{ fontSize: "14px", fontWeight: "800", color: themeColor, background: `${themeColor}20`, padding: "4px 12px", borderRadius: "8px" }}>میانگین: {currentWeekAvg}%</div>
                </div>
                
                <div style={{ display: "flex", alignItems: "stretch", height: "150px", width: "100%" }}>
                  <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", paddingBottom: "25px", paddingLeft: "10px", fontSize: "11px", color: "#666", fontWeight: "bold" }}>
                    <span>۱۰۰٪</span>
                    <span>۵۰٪</span>
                    <span>۰٪</span>
                  </div>

                  <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
                    <div style={{ flex: 1, position: "relative" }}>
                      <svg viewBox="0 -5 100 60" preserveAspectRatio="none" style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", overflow: "visible" }}>
                        <line x1="0" y1="0" x2="100" y2="0" stroke="#222" strokeWidth="0.5" strokeDasharray="2" />
                        <line x1="0" y1="25" x2="100" y2="25" stroke="#222" strokeWidth="0.5" strokeDasharray="2" />
                        <line x1="0" y1="50" x2="100" y2="50" stroke="#222" strokeWidth="0.5" strokeDasharray="2" />
                        <defs>
                          <linearGradient id={`grad-${activeUser}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={themeColor} stopOpacity="0.4" />
                            <stop offset="100%" stopColor={themeColor} stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <path d={`${generateLinePathRTL(weekData)} L 0 50 L 100 50 Z`} fill={`url(#grad-${activeUser})`} style={{ transition: "all 0.5s ease" }} />
                        <path d={generateLinePathRTL(weekData)} fill="none" stroke={themeColor} strokeWidth="2.5" style={{ transition: "all 0.5s ease" }} />
                        {weekData.map((d, i) => {
                          const cx = 100 - (i * 100) / 6;
                          const cy = 50 - (d / 100) * 50;
                          const isToday = daysOrder[i] === activeDay;
                          return (
                            <circle key={i} cx={cx} cy={cy} r={isToday ? "3" : "1.5"} fill={isToday ? "#fff" : "#111"} stroke={themeColor} strokeWidth="1.5" style={{ transition: "all 0.5s ease" }} />
                          );
                        })}
                      </svg>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: "10px", height: "15px" }}>
                      {daysOrder.map(day => (
                        <div key={day} style={{ fontSize: "11px", color: day === activeDay ? "#fff" : "#666", background: day === activeDay ? themeColor : "transparent", width: "22px", height: "22px", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "6px", fontWeight: "bold", zIndex: 1, transition: "0.3s" }}>
                          {day[0]}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="panel-right">
              <div className="glass-card" style={{ padding: "16px" }}>
                <div style={{ display: "flex", gap: "10px", overflowX: "auto", paddingBottom: "4px" }}>
                  {daysOrder.map(day => {
                    const dayScore = getDayProgress(day);
                    const isCurrent = activeDay === day;
                    return (
                      <button key={day} onClick={() => setActiveDay(day)} style={{ background: isCurrent ? "#fff" : "#111", color: isCurrent ? "#000" : "#888", border: `1px solid ${isCurrent ? themeColor : "#222"}`, padding: "12px 24px", borderRadius: "14px", fontWeight: "800", cursor: "pointer", flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
                        <span>{day}</span>
                        <div style={{ width: "100%", height: "4px", background: "#222", borderRadius: "3px", overflow: "hidden" }}>
                          <div style={{ width: `${dayScore}%`, height: "100%", background: themeColor, transition: "width 0.4s ease" }}></div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ background: `${themeColor}10`, borderRight: `4px solid ${themeColor}`, padding: "16px", borderRadius: "12px", fontSize: "14px", color: "#ddd", wordBreak: "break-word" }}>
                <strong style={{ color: themeColor, marginLeft: "6px" }}>زمزمه ذهن:</strong> {dailyQuote}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                {currentTasks.map(task => {
                  const isDone = completedTasks.includes(task.id);
                  return (
                    <div key={task.id} style={{ background: isDone ? "#080808" : "#0c0c0c", border: `1px solid ${isDone ? "#111" : "#222"}`, borderRadius: "20px", padding: "20px", display: "flex", flexDirection: "column", gap: "12px", opacity: isDone ? 0.6 : 1, transition: "all 0.25s" }}>
                      <div style={{ display: "flex", alignItems: "flex-start", gap: "16px", cursor: "pointer" }} onClick={() => toggleTask(task.id)}>
                        <div className={`neon-checkbox ${isDone ? 'checked' : ''}`} style={{ width: "30px", height: "30px", borderRadius: "10px", border: `2px solid ${isDone ? themeColor : "#444"}`, display: "flex", justifyContent: "center", alignItems: "center", flexShrink: 0, marginTop: "2px" }}>
                          {isDone && <span style={{ color: "#fff", fontWeight: "900" }}>✓</span>}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "6px", flexWrap: "wrap", gap: "8px" }}>
                            <div style={{ fontSize: "16px", fontWeight: "800", color: "#fff", textDecoration: isDone ? "line-through" : "none", lineHeight: "1.4", wordBreak: "break-word" }}>{task.icon} {task.title}</div>
                            {task.time && <div style={{ fontSize: "12px", color: themeColor, fontWeight: "800", whiteSpace: "nowrap" }}>{task.time}</div>}
                          </div>
                          <div style={{ fontSize: "13px", color: "#777", textDecoration: isDone ? "line-through" : "none", lineHeight: "1.6", wordBreak: "break-word" }}>{task.desc}</div>
                        </div>
                      </div>

                      {/* رندر چک‌لیست داخلی برای روتین صبحگاهی */}
                      {task.hasChecklist && task.checklist && (
                        <div style={{ background: "#111", padding: "14px", borderRadius: "12px", border: "1px dashed #333", marginTop: "4px" }}>
                          <div style={{ fontSize: "12px", color: themeColor, marginBottom: "10px", fontWeight: "bold" }}>چک‌لیست روتین صبحگاهی (دونه‌دونه تیک بزن):</div>
                          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                            {task.checklist.map((item, idx) => {
                              const checkKey = `${activeDay}_${task.id}_${idx}`;
                              const isItemDone = (checklistParham[activeDay] || []).includes(checkKey);
                              return (
                                <div key={idx} onClick={() => toggleChecklistItem(task, idx)} style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", fontSize: "13px", color: isItemDone ? "#10b981" : "#ddd", background: "#080808", padding: "8px 12px", borderRadius: "8px", border: `1px solid ${isItemDone ? "#10b98140" : "#1a1a1a"}` }}>
                                  <div style={{ width: "22px", height: "22px", borderRadius: "6px", border: `2px solid ${isItemDone ? "#10b981" : "#555"}`, background: isItemDone ? "#10b981" : "transparent", display: "flex", justifyContent: "center", alignItems: "center", color: "#fff", fontSize: "12px", fontWeight: "bold", flexShrink: 0 }}>
                                    {isItemDone && "✓"}
                                  </div>
                                  <span style={{ textDecoration: isItemDone ? "line-through" : "none", wordBreak: "break-word" }}>{item}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {task.alts && task.alts.length > 0 && !isDone && (
                        <div style={{ marginTop: "4px" }}>
                          <button onClick={(e) => { e.stopPropagation(); setExpandedAlt(expandedAlt === task.id ? null : task.id); }} className="alt-btn">
                            {expandedAlt === task.id ? "بستن جایگزین ▲" : "جایگزین اقتصادی ▼"}
                          </button>
                          {expandedAlt === task.id && (
                            <div style={{ marginTop: "10px", padding: "12px", background: "rgba(16, 185, 129, 0.05)", borderRadius: "8px", borderRight: "3px solid #10b981" }}>
                              {task.alts.map((alt, k) => <div key={k} style={{ fontSize: "12px", color: "#ccc", marginBottom: "4px", wordBreak: "break-word" }}><span style={{ color: "#10b981" }}>•</span> {alt}</div>)}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
                
                <div style={{ marginTop: "10px", background: "#0a0a0a", padding: "20px", borderRadius: "20px", border: "1px solid #1a1a1a" }}>
                  <div style={{ fontSize: "16px", fontWeight: "900", color: "#fff", marginBottom: "12px" }}>📝 ژورنال روزانه ({activeDay})</div>
                  <textarea className="journal-textarea" placeholder="گزارش امروزت رو اینجا بنویس..." value={tempJournal} onChange={handleJournalChange}></textarea>
                  <button onClick={saveJournalToCloud} className="save-btn">ذخیره در فضای ابری ☁️</button>
                </div>

                {activeDay === "جمعه" && !weeklyReport && (
                  <div onClick={runWeeklyAnalysis} style={{ background: `linear-gradient(90deg, #111, ${themeColor}40)`, borderRadius: "20px", padding: "24px", cursor: isAnalyzing ? "wait" : "pointer", textAlign: "center", position: "relative", overflow: "hidden", border: `1px solid ${themeColor}80` }}>
                    {isAnalyzing && <div className="scanner-line"></div>}
                    <div style={{ fontSize: "28px", marginBottom: "10px" }}>🧠</div>
                    <div style={{ fontSize: "18px", fontWeight: "900", color: "#fff" }}>
                      {isAnalyzing ? "در حال اسکن و پردازش عملکرد هفتگی..." : "اسکن و دیباگ هوشمند کل هفته"}
                    </div>
                  </div>
                )}

                {weeklyReport && (
                  <div className="glass-card" style={{ border: `1px solid ${weeklyReport.status === 'perfect' ? '#10b981' : themeColor}`, background: "#0a0a0a", marginTop: "10px" }}>
                    <div style={{ fontSize: "20px", fontWeight: "900", color: weeklyReport.status === 'perfect' ? '#10b981' : '#fff', marginBottom: "16px", borderBottom: "1px solid #222", paddingBottom: "16px", wordBreak: "break-word" }}>
                      {weeklyReport.title}
                    </div>
                    {weeklyReport.status === "perfect" ? (
                      <div style={{ color: "#aaa", lineHeight: "1.8", fontSize: "14px" }}>{weeklyReport.message}</div>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                        <div style={{ color: "#ef4444", fontSize: "14px", fontWeight: "700" }}>
                          ⚠️ {weeklyReport.totalMissed} تسک در این هفته جا افتاده است.
                        </div>
                        {weeklyReport.insights.map((insight, idx) => (
                          <div key={idx} style={{ background: "#111", padding: "16px", borderRadius: "12px", borderRight: `4px solid ${themeColor}` }}>
                            <div style={{ fontSize: "16px", fontWeight: "800", color: "#fff", marginBottom: "10px" }}>{insight.icon} بخش {insight.cat}</div>
                            <div style={{ color: "#aaa", fontSize: "13px", marginBottom: "10px", background: "#050505", padding: "8px 12px", borderRadius: "8px", wordBreak: "break-word" }}>
                              {insight.missedList.join(" | ")}
                            </div>
                            <div style={{ fontSize: "13px", color: "#aaa", lineHeight: "1.7", marginBottom: "8px" }}>
                              <span style={{ color: "#ef4444", fontWeight: "bold" }}>علت‌یابی: </span> {insight.reason}
                            </div>
                            <div style={{ fontSize: "13px", color: "#10b981", lineHeight: "1.7", fontWeight: "600", background: "rgba(16, 185, 129, 0.1)", padding: "12px", borderRadius: "8px" }}>
                              🔥 {insight.solution}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    <div style={{ display: "flex", gap: "10px", marginTop: "24px", flexWrap: "wrap" }}>
                      <button onClick={() => setWeeklyReport(null)} style={{ flex: 1, minWidth: "120px", padding: "14px", background: "#222", color: "#fff", border: "none", borderRadius: "12px", cursor: "pointer", fontWeight: "bold" }}>بستن گزارش</button>
                      <button onClick={saveToArchive} style={{ flex: 2, minWidth: "200px", padding: "14px", background: "#f59e0b", color: "#000", border: "none", borderRadius: "12px", cursor: "pointer", fontWeight: "900", fontSize: "15px" }}>💾 ثبت دائم در بایگانی ابری و ریست تسک‌ها</button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================= تب تمرینات باشگاه ================= */}
        {activeTab === "workout" && (
          <div className="glass-card">
            
            <div style={{ background: `linear-gradient(90deg, ${themeColor}15 0%, transparent 100%)`, borderRight: `4px solid ${themeColor}`, padding: "12px 16px", borderRadius: "12px", marginBottom: "20px", display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ background: `${themeColor}30`, width: "32px", height: "32px", borderRadius: "8px", display: "flex", justifyContent: "center", alignItems: "center", fontSize: "16px", flexShrink: 0 }}>📅</div>
              <div style={{ fontSize: "13px", color: "#ccc", lineHeight: "1.6" }}>
                تیک‌های این جلسه تمرینی مستقیماً در پرونده‌ی روز <strong style={{ color: themeColor, fontSize: "14px", padding: "0 4px" }}>{activeDay}</strong> ثبت می‌شوند.
              </div>
            </div>

            {/* اسکرول افقی و کامل برای روزهای تمرین در اندروید */}
            <div style={{ display: "flex", gap: "8px", background: "#111", padding: "6px", borderRadius: "12px", marginBottom: "20px", overflowX: "auto", whiteSpace: "nowrap", width: "100%" }}>
              <button onClick={() => setActiveWorkoutDay("day1")} style={{ flex: 1, padding: "10px 14px", borderRadius: "8px", border: "none", background: activeWorkoutDay === "day1" ? themeColor : "transparent", color: activeWorkoutDay === "day1" ? "#fff" : "#888", fontWeight: "bold", cursor: "pointer", flexShrink: 0, fontSize: "13px" }}>شنبه (سینه و جلوبازو)</button>
              <button onClick={() => setActiveWorkoutDay("day2")} style={{ flex: 1, padding: "10px 14px", borderRadius: "8px", border: "none", background: activeWorkoutDay === "day2" ? themeColor : "transparent", color: activeWorkoutDay === "day2" ? "#fff" : "#888", fontWeight: "bold", cursor: "pointer", flexShrink: 0, fontSize: "13px" }}>دوشنبه (زیربغل و پشت‌بازو)</button>
              {activeUser === "parham" && (
                <button onClick={() => setActiveWorkoutDay("day3")} style={{ flex: 1, padding: "10px 14px", borderRadius: "8px", border: "none", background: activeWorkoutDay === "day3" ? themeColor : "transparent", color: activeWorkoutDay === "day3" ? "#fff" : "#888", fontWeight: "bold", cursor: "pointer", flexShrink: 0, fontSize: "13px" }}>چهارشنبه (پا و سرشانه)</button>
              )}
            </div>
            
            <div style={{ marginBottom: "20px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
              <div style={{ fontSize: "18px", fontWeight: "900", color: themeColor }}>{currentWorkout.dayName}</div>
              <button onClick={resetWorkoutSets} style={{ background: "rgba(239, 68, 68, 0.1)", color: "#ef4444", border: "1px solid rgba(239, 68, 68, 0.3)", padding: "8px 16px", borderRadius: "8px", fontSize: "12px", fontWeight: "bold", cursor: "pointer" }}>
                🔄 پاکسازی تیک‌های {activeDay}
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              {currentWorkout.warmup && (
                <div style={{ background: "#111", border: "1px solid #1a1a1a", borderRadius: "12px", padding: "16px", borderRight: `4px solid ${themeColor}` }}>
                  <div style={{ fontSize: "14px", color: "#aaa", marginBottom: "12px", fontWeight: "bold" }}>🔥 شروع تمرین</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    {currentWorkout.warmup.map(ex => {
                      const isDone = completedSets.includes(ex.id);
                      return (
                        <button key={ex.id} onClick={() => toggleSet(ex.id)} className={`set-btn ${isDone ? 'done' : ''}`}>
                          <span>{ex.name}</span>
                          <span style={{ fontSize: "13px", padding: "4px 10px", borderRadius: "6px", background: isDone ? "rgba(255,255,255,0.2)" : "#222" }}>{isDone ? "✓ انجام شد" : "⬜ تیک"}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {currentWorkout.groups && currentWorkout.groups.map((group, gidx) => (
                <div key={gidx} style={{ background: "#050505", border: "1px solid #1a1a1a", borderRadius: "12px", padding: "16px" }}>
                  <div style={{ fontSize: "14px", color: "#aaa", marginBottom: "12px", fontWeight: "bold" }}>{group.title}</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    {group.exercises.map(ex => {
                      const isDone = completedSets.includes(ex.id);
                      return (
                        <button key={ex.id} onClick={() => toggleSet(ex.id)} className={`set-btn ${isDone ? 'done' : ''}`}>
                          <span style={{ wordBreak: "break-word", flex: 1, paddingLeft: "8px" }}>{ex.name}</span>
                          <span style={{ fontSize: "13px", padding: "4px 10px", borderRadius: "6px", background: isDone ? "rgba(255,255,255,0.2)" : "#222", flexShrink: 0 }}>{isDone ? "✓ انجام شد" : "⬜ تیک"}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              {currentWorkout.cooldown && (
                <div style={{ background: "#111", border: "1px solid #1a1a1a", borderRadius: "12px", padding: "16px", borderRight: `4px solid ${themeColor}` }}>
                  <div style={{ fontSize: "14px", color: "#aaa", marginBottom: "12px", fontWeight: "bold" }}>🧊 بخش پایانی تمرین</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    {currentWorkout.cooldown.map(ex => {
                      const isDone = completedSets.includes(ex.id);
                      return (
                        <button key={ex.id} onClick={() => toggleSet(ex.id)} className={`set-btn ${isDone ? 'done' : ''}`}>
                          <span>{ex.name}</span>
                          <span style={{ fontSize: "13px", padding: "4px 10px", borderRadius: "6px", background: isDone ? "rgba(255,255,255,0.2)" : "#222" }}>{isDone ? "✓ انجام شد" : "⬜ تیک"}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= تب بایگانی ================= */}
        {activeTab === "archive" && (
          <div className="glass-card">
            
            <div style={{ display: "flex", gap: "8px", background: "#111", padding: "6px", borderRadius: "12px", marginBottom: "20px", flexWrap: "wrap" }}>
              <button onClick={() => setArchiveView("performance")} style={{ flex: 1, padding: "10px", borderRadius: "8px", border: "none", background: archiveView === "performance" ? themeColor : "transparent", color: archiveView === "performance" ? "#fff" : "#888", fontWeight: "bold", cursor: "pointer", whiteSpace: "nowrap" }}>📊 عملکرد هفتگی</button>
              {activeUser === "parham" && (
                <button onClick={() => setArchiveView("finance")} style={{ flex: 1, padding: "10px", borderRadius: "8px", border: "none", background: archiveView === "finance" ? "#f59e0b" : "transparent", color: archiveView === "finance" ? "#fff" : "#888", fontWeight: "bold", cursor: "pointer", whiteSpace: "nowrap" }}>💰 اسناد مالی</button>
              )}
            </div>

            {archiveView === "performance" && (
              <div>
                <div style={{ fontSize: "14px", color: "#aaa", marginBottom: "30px", lineHeight: "1.6" }}>
                  آرشیو تاریخچه عملکرد؛ با انتخاب ماه و سپس هفته، می‌توانید وضعیت تسک‌ها، تمرینات و یادداشت‌های هر روز را دقیق بررسی کنید.
                </div>
                {archiveData.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "40px 20px", background: "#111", borderRadius: "16px", border: "1px dashed #333" }}>
                    <div style={{ fontSize: "40px", opacity: 0.5, marginBottom: "16px" }}>🕸️</div>
                    <div style={{ color: "#777", fontSize: "14px", wordBreak: "break-word" }}>بایگانی عملکرد فعلاً خالی است. در پایان هفته (جمعه) با دکمه ثبت گزارش، داده‌های کل هفته در اینجا ذخیره می‌شوند.</div>
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                    {archiveData.map((month) => (
                      <div key={month.id} style={{ background: "#0a0a0a", borderRadius: "16px", border: "1px solid #222", overflow: "hidden" }}>
                        <div onClick={() => setExpandedArchiveMonth(expandedArchiveMonth === month.id ? null : month.id)} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px", background: "linear-gradient(90deg, #111 0%, #0a0a0a 100%)", borderRight: `4px solid ${themeColor}`, cursor: "pointer" }}>
                          <div style={{ fontSize: "18px", fontWeight: "900", color: "#fff", wordBreak: "break-word" }}>{month.monthName}</div>
                          <div style={{ display: "flex", gap: "12px", alignItems: "center", flexShrink: 0 }}>
                            <div style={{ fontSize: "14px", fontWeight: "900", color: themeColor, background: `${themeColor}20`, padding: "4px 10px", borderRadius: "8px" }}>میانگین: {month.score}%</div>
                            <div style={{ color: "#666" }}>{expandedArchiveMonth === month.id ? "▼" : "◀"}</div>
                          </div>
                        </div>
                        {expandedArchiveMonth === month.id && (
                          <div style={{ padding: "16px", display: "flex", flexDirection: "column", gap: "12px", background: "#050505" }}>
                            {month.weeks.map(week => (
                              <div key={week.id} style={{ borderRadius: "12px", border: "1px solid #1a1a1a", overflow: "hidden" }}>
                                <div onClick={() => setExpandedArchiveWeek(expandedArchiveWeek === week.id ? null : week.id)} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px", background: "#0c0c0c", borderRight: "3px solid #666", cursor: "pointer", flexWrap: "wrap", gap: "8px" }}>
                                  <div style={{ flex: 1, minWidth: "150px" }}>
                                    <div style={{ fontSize: "15px", fontWeight: "bold", color: "#e5e5e5", marginBottom: "4px", wordBreak: "break-word" }}>{week.label}</div>
                                    <div style={{ fontSize: "12px", color: "#888", wordBreak: "break-word" }}>💡 {week.insight}</div>
                                  </div>
                                  <div style={{ display: "flex", gap: "10px", alignItems: "center", flexShrink: 0 }}>
                                    <div style={{ fontSize: "13px", fontWeight: "bold", color: themeColor }}>{week.score}%</div>
                                    <div style={{ color: "#444", fontSize: "10px" }}>{expandedArchiveWeek === week.id ? "▼" : "◀"}</div>
                                  </div>
                                </div>
                                {expandedArchiveWeek === week.id && (
                                  <div style={{ padding: "12px", display: "flex", flexDirection: "column", gap: "8px", background: "#080808" }}>
                                    {week.days.map((day, idx) => {
                                      const dayKey = `${week.id}_${idx}`;
                                      const isDayExpanded = expandedArchiveDay === dayKey;
                                      const dayColor = day.score === 100 ? "#10b981" : day.score > 50 ? "#f59e0b" : "#ef4444";
                                      return (
                                        <div key={dayKey} style={{ background: "#111", borderRadius: "8px", borderRight: `3px solid ${dayColor}`, overflow: "hidden" }}>
                                          <div onClick={() => setExpandedArchiveDay(isDayExpanded ? null : dayKey)} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px", cursor: "pointer", flexWrap: "wrap", gap: "8px" }}>
                                            <div style={{ flex: 1, minWidth: "120px" }}>
                                              <div style={{ fontSize: "14px", fontWeight: "bold", color: "#ccc", marginBottom: "4px", display: "flex", alignItems: "center", flexWrap: "wrap", gap: "4px" }}>
                                                {day.name}
                                                {day.date && <span style={{ fontSize: "11px", color: themeColor, opacity: 0.8, fontWeight: "normal" }}>({day.date})</span>}
                                              </div>
                                              <div style={{ fontSize: "11px", color: "#666" }}>{day.log}</div>
                                            </div>
                                            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexShrink: 0 }}>
                                              <div style={{ fontSize: "14px", fontWeight: "900", color: dayColor }}>{day.score}%</div>
                                              <div style={{ color: "#444", fontSize: "10px" }}>{isDayExpanded ? "▼" : "◀"}</div>
                                            </div>
                                          </div>
                                          {isDayExpanded && (
                                            <div style={{ padding: "16px", background: "#050505", borderTop: "1px solid #1a1a1a", display: "flex", flexDirection: "column", gap: "16px" }}>
                                              
                                              {day.workoutDetails && day.workoutDetails.length > 0 && (
                                                <div style={{ background: `${themeColor}10`, borderRight: `3px solid ${themeColor}`, padding: "12px", borderRadius: "8px" }}>
                                                  <div style={{ fontSize: "12px", color: themeColor, fontWeight: "bold", marginBottom: "10px" }}>🏋️‍♂️ وضعیت تمرینات امروز:</div>
                                                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                                                    {day.workoutDetails.map((ex, exIdx) => {
                                                      const isChecked = ex.done > 0;
                                                      return (
                                                        <div key={exIdx} style={{ background: "rgba(0,0,0,0.3)", padding: "8px 12px", borderRadius: "6px", display: "flex", justifyContent: "space-between", alignItems: "center", border: `1px solid ${isChecked ? "#10b98140" : "#ef444440"}` }}>
                                                          <span style={{ fontSize: "13px", color: "#ddd" }}>{ex.title}</span>
                                                          <span style={{ fontSize: "12px", fontWeight: "bold", color: isChecked ? "#10b981" : "#ef4444" }}>
                                                            {isChecked ? "✓ انجام شد" : "✗ انجام نشد"}
                                                          </span>
                                                        </div>
                                                      );
                                                    })}
                                                  </div>
                                                </div>
                                              )}

                                              {day.journalText && (
                                                <div style={{ background: `${themeColor}10`, borderRight: `3px solid ${themeColor}`, padding: "12px", borderRadius: "8px" }}>
                                                  <div style={{ fontSize: "11px", color: themeColor, fontWeight: "bold", marginBottom: "6px" }}>📝 ژورنال روز:</div>
                                                  <div style={{ fontSize: "13px", color: "#ddd", lineHeight: "1.6", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{day.journalText}</div>
                                                </div>
                                              )}
                                              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                                                {day.tasks.map((t, tidx) => (
                                                  <div key={tidx} style={{ display: "flex", alignItems: "center", gap: "12px", background: t.isDone ? "rgba(16, 185, 129, 0.08)" : "rgba(239, 68, 68, 0.08)", padding: "10px 14px", borderRadius: "10px", border: `1px solid ${t.isDone ? "rgba(16, 185, 129, 0.2)" : "rgba(239, 68, 68, 0.2)"}` }}>
                                                    <div style={{ width: "24px", height: "24px", borderRadius: "6px", background: t.isDone ? "#10b981" : "#ef4444", display: "flex", justifyContent: "center", alignItems: "center", fontSize: "14px", color: "#fff", flexShrink: 0 }}>
                                                      {t.isDone ? "✓" : "✗"}
                                                    </div>
                                                    <div style={{ flex: 1, display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap", minWidth: 0 }}>
                                                      <span style={{ color: t.isDone ? "#ccc" : "#fff", textDecoration: t.isDone ? "line-through" : "none", fontWeight: "bold", wordBreak: "break-word" }}>{t.icon} {t.title}</span>
                                                      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "4px", flexShrink: 0 }}>
                                                        <span style={{ color: t.isDone ? "#10b981" : "#ef4444", fontSize: "11px", fontWeight: "900" }}>{t.isDone ? "انجام شد" : "از دست رفت"}</span>
                                                        <span style={{ color: "#666", fontSize: "10px", whiteSpace: "nowrap" }}>{t.time}</span>
                                                      </div>
                                                    </div>
                                                  </div>
                                                ))}
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {archiveView === "finance" && activeUser === "parham" && (
              <div>
                <div style={{ fontSize: "14px", color: "#aaa", marginBottom: "30px", lineHeight: "1.6" }}>
                  گزارشات ماهانه مالی؛ این بخش شامل بودجه‌بندیِ اولیه، مخارجِ واقعی و مانده حساب نهایی در ماه‌های گذشته است.
                </div>
                {archiveFinanceParham.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "40px 20px", background: "#111", borderRadius: "16px", border: "1px dashed #333" }}>
                    <div style={{ fontSize: "40px", opacity: 0.5, marginBottom: "16px" }}>🗃️</div>
                    <div style={{ color: "#777", fontSize: "14px", wordBreak: "break-word" }}>هیچ سند مالی ذخیره نشده است. با زدن دکمه بایگانی در بخش مدیریت مخارج، اسناد در اینجا ذخیره می‌شوند.</div>
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                    {archiveFinanceParham.map((finMonth) => (
                      <div key={finMonth.id} style={{ background: "#0a0a0a", borderRadius: "16px", border: "1px solid #222", overflow: "hidden" }}>
                        <div onClick={() => setExpandedArchiveMonth(expandedArchiveMonth === finMonth.id ? null : finMonth.id)} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px", background: "linear-gradient(90deg, #111 0%, #0a0a0a 100%)", borderRight: "4px solid #f59e0b", cursor: "pointer", flexWrap: "wrap", gap: "8px" }}>
                          <div style={{ fontSize: "18px", fontWeight: "900", color: "#fff", wordBreak: "break-word" }}>{finMonth.monthName}</div>
                          <div style={{ display: "flex", gap: "12px", alignItems: "center", flexShrink: 0 }}>
                            <div style={{ fontSize: "14px", fontWeight: "900", color: finMonth.remaining < 0 ? "#ef4444" : "#10b981", background: finMonth.remaining < 0 ? "rgba(239,68,68,0.1)" : "rgba(16,185,129,0.1)", padding: "4px 10px", borderRadius: "8px" }}>
                              {finMonth.remaining < 0 ? "کسری بودجه" : "مثبت"}
                            </div>
                            <div style={{ color: "#666" }}>{expandedArchiveMonth === finMonth.id ? "▼" : "◀"}</div>
                          </div>
                        </div>

                        {expandedArchiveMonth === finMonth.id && (
                          <div style={{ padding: "16px", display: "flex", flexDirection: "column", gap: "20px", background: "#050505" }}>
                            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                              <div style={{ flex: 1, minWidth: "100px", background: "#111", padding: "12px", borderRadius: "12px", border: "1px solid #222", textAlign: "center" }}>
                                <div style={{ fontSize: "11px", color: "#888", marginBottom: "4px" }}>درآمد ثبت شده</div>
                                <div style={{ fontSize: "15px", fontWeight: "bold", color: "#3b82f6", wordBreak: "break-all" }}>{formatNumber(finMonth.income)}</div>
                              </div>
                              <div style={{ flex: 1, minWidth: "100px", background: "#111", padding: "12px", borderRadius: "12px", border: "1px solid #222", textAlign: "center" }}>
                                <div style={{ fontSize: "11px", color: "#888", marginBottom: "4px" }}>مجموع مخارج واقعی</div>
                                <div style={{ fontSize: "15px", fontWeight: "bold", color: "#ef4444", wordBreak: "break-all" }}>{formatNumber(finMonth.reportedTotal)}</div>
                              </div>
                              <div style={{ flex: 1, minWidth: "100px", background: "#111", padding: "12px", borderRadius: "12px", border: "1px solid #222", textAlign: "center" }}>
                                <div style={{ fontSize: "11px", color: "#888", marginBottom: "4px" }}>مانده نهایی</div>
                                <div style={{ fontSize: "15px", fontWeight: "bold", color: finMonth.remaining < 0 ? "#ef4444" : "#10b981", wordBreak: "break-all" }}>{formatNumber(finMonth.remaining)}</div>
                              </div>
                            </div>
                            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                              <div style={{ fontSize: "14px", fontWeight: "bold", color: "#ccc", borderBottom: "1px solid #222", paddingBottom: "6px" }}>ریز مخارج ثبت شده:</div>
                              {finMonth.reportItems.length === 0 ? (
                                <div style={{ fontSize: "12px", color: "#666" }}>هیچ خرده‌خرجی ثبت نشده بود.</div>
                              ) : (
                                finMonth.reportItems.map(item => (
                                  <div key={item.id} style={{ display: "flex", justifyContent: "space-between", background: "#0c0c0c", padding: "10px", borderRadius: "8px", borderLeft: "3px solid #ef4444", flexWrap: "wrap", gap: "8px" }}>
                                    <div style={{ display: "flex", gap: "8px", alignItems: "center", flex: 1, minWidth: 0 }}>
                                      <span style={{ fontSize: "10px", color: "#888", background: "#1a1a1a", padding: "2px 6px", borderRadius: "4px", whiteSpace: "nowrap" }}>روز {item.day}</span>
                                      <span style={{ fontSize: "13px", color: "#ddd", wordBreak: "break-word" }}>{item.title}</span>
                                    </div>
                                    <span style={{ fontSize: "13px", fontWeight: "bold", color: "#ef4444", whiteSpace: "nowrap" }}>{formatNumber(item.amount)} تومان</span>
                                  </div>
                                ))
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>
        )}

        {/* ================= تب‌های اختصاصی پرهام (خرید و تغذیه) ================= */}
        {activeUser === "parham" && activeTab === "shopping" && (
          <div className="glass-card">
            <div style={{ fontSize: "20px", fontWeight: "900", color: "#fff", marginBottom: "24px" }}>لیست خرید اقتصادی 🛒</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              {Object.entries(shoppingList).map(([cat, items]) => (
                <div key={cat} style={{ background: "#111", padding: "20px", borderRadius: "16px", border: "1px solid #222" }}>
                  <div style={{ fontSize: "16px", fontWeight: "900", color: "#10b981", marginBottom: "16px", borderBottom: "1px solid #222", paddingBottom: "10px" }}>{cat}</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    {items.map((item, ii) => (
                      <div key={ii} style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
                        <span style={{ color: "#10b981", flexShrink: 0 }}>✔</span>
                        <span style={{ fontSize: "14px", color: "#ccc", wordBreak: "break-word" }}>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeUser === "parham" && activeTab === "tips" && (
          <div className="glass-card">
            <div style={{ fontSize: "20px", fontWeight: "900", color: "#fff", marginBottom: "24px" }}>راهکارهای تغذیه هوشمند 🛡️</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              <div style={{ background: "#111", padding: "20px", borderRadius: "16px", borderRight: "4px solid #3b82f6" }}>
                <div style={{ fontSize: "16px", fontWeight: "900", color: "#3b82f6", marginBottom: "12px" }}>🥛 پودر شیر خشک بدون چربی (اسکیم)</div>
                <div style={{ fontSize: "14px", color: "#aaa", lineHeight: "1.7", wordBreak: "break-word" }}>
                  برای تأمین پروتئین غلیظ و باکیفیت بدون پرداخت هزینه‌های گزاف شیرهای فرآوری‌شده، تهیه پودر شیر خشک بدون چربی به صورت فله‌ای از فروشگاه‌های معتبر قنادی گزینه‌ای اقتصادی است. افزودن دو قاشق غذاخوری از آن به یک لیوان شیر ساده، میزان پروتئین را بدون افزایش چربی به حد قابل توجهی می‌رساند.
                </div>
              </div>
              <div style={{ background: "#111", padding: "20px", borderRadius: "16px", borderRight: "4px solid #10b981" }}>
                <div style={{ fontSize: "16px", fontWeight: "900", color: "#10b981", marginBottom: "12px" }}>🍲 کشک پاستوریزه؛ منبع پروتئین شبانه</div>
                <div style={{ fontSize: "14px", color: "#aaa", lineHeight: "1.7", wordBreak: "break-word" }}>
                  کشک پاستوریزه یکی از اقتصادی‌ترین و در دسترس‌ترین منابع پروتئین لبنی است. مصرف متعادل آن همراه با آب یا بادام قبل از خواب، آمینواسیدهای پایدار جهت ریکاوری عضلانی در طول شب را فراهم می‌کند.
                </div>
              </div>
              <div style={{ background: "#111", padding: "20px", borderRadius: "16px", borderRight: "4px solid #f59e0b" }}>
                <div style={{ fontSize: "16px", fontWeight: "900", color: "#f59e0b", marginBottom: "12px" }}>🥩 ارتقای پروفایل اسیدهای آمینه سویا</div>
                <div style={{ fontSize: "14px", color: "#aaa", lineHeight: "1.7", wordBreak: "break-word" }}>
                  سویا پروتئین ارزان‌قیمتی دارد اما ترکیب اسیدهای آمینه آن ناقص است. ترکیب سویا با نسبت اندک (حدود ۲۰٪) گوشت چرخ‌کرده یا مصرف آن همراه با غلات، ارزش بیولوژیکی پروتئین دریافتی را به طور محسوس بالا می‌برد.
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </>
  );
}
