export type Lang = 'bn' | 'en';

/** বাংলা লেখা → ইংরেজি অনুবাদ। কী হিসেবে বাংলা বাক্যটাই ব্যবহার করা হয়েছে। */
export const DICT: Record<string, string> = {
  // brand / nav
  'মেস মিল হিসাব': 'Mess Meal',
  'Mess Meal Manager': 'Meal · Bazar · Deposit',
  'ড্যাশবোর্ড': 'Dashboard',
  'মিল': 'Meals',
  'বাজার': 'Bazar',
  'জমা': 'Deposit',
  'সদস্য': 'Member',
  'সেটিংস': 'Settings',

  // common
  'তারিখ': 'Date',
  'বিবরণ': 'Description',
  'টাকা': 'Amount',
  'মোট': 'Total',
  'সেভ': 'Save',
  'মুছুন': 'Delete',
  'যোগ': 'Add',
  'যোগ করো': 'Add',
  'বাতিল': 'Cancel',
  'লগআউট': 'Log out',
  'অপেক্ষা করুন…': 'Please wait…',
  'সেভ হচ্ছে…': 'Saving…',
  'সব সেভ আছে': 'All saved',
  'কোনো তথ্য নেই': 'No data yet',
  'হিসাব সমান': 'Settled',
  'পাবে': 'Gets',
  'দিতে হবে': 'Owes',

  // dashboard
  'মোট বাজার খরচ': 'Total bazar',
  'মোট মিল': 'Total meals',
  'মিল রেট': 'Meal rate',
  'মোট জমা': 'Total deposit',
  'মাসে': 'this month',
  'সবার মিল যোগফল': 'All members combined',
  'প্রতি মিলের খরচ': 'Cost per meal',
  'সদস্যদের জমা': 'Deposits collected',
  'সদস্যদের হিসাব': 'Member summary',
  'মিল লিখুন': 'Enter meals',
  'মিল খরচ': 'Meal cost',
  'ব্যালেন্স': 'Balance',
  'সর্বমোট': 'Grand total',
  'মেস তহবিল': 'Mess fund',
  'হাতে আছে': 'Available',
  'ঘাটতি': 'Shortfall',
  'কে কত মিল খেয়েছে': 'Meals per member',
  'এখনো কোনো সদস্য নেই।': 'No members yet.',
  'সেটিংস থেকে সদস্য যোগ করুন': 'Add members from Settings',
  'মোট জমা − মোট খরচ': 'Deposits − expenses',
  'মিল রেট কীভাবে হলো': 'How the meal rate is calculated',

  // meals
  'দৈনিক মিল': 'Daily meals',
  'দিন হিসাবে': 'Day view',
  'মাসের টেবিল': 'Month table',
  'দুপুর': 'Lunch',
  'রাত': 'Dinner',
  'সবাই দুপুর ১': 'All lunch 1',
  'সবাই রাত ১': 'All dinner 1',
  'দুপুর ০': 'Lunch 0',
  'রাত ০': 'Dinner 0',
  'আগে সেটিংস থেকে সদস্য যোগ করুন।': 'Add members in Settings first.',
  'এই মাসে এখন পর্যন্ত মোট মিল': 'Total meals this month',
  'টিপস: দুপুর/রাত ঘরে ০, ১, ১.৫ বা ২ লিখতে পারবে।': 'Tip: enter 0, 1, 1.5 or 2 per meal.',

  // bazar
  'বাজার খরচ': 'Bazar expenses',
  'নতুন বাজার যোগ করো': 'Add a bazar entry',
  'কে বাজার করেছে': 'Bought by',
  'টাকার পরিমাণ': 'Amount',
  'বাজারের তালিকা': 'Bazar list',
  'মোট বাজার খরচ ': 'Total bazar',
  'এই মাসে এখনো কোনো বাজার খরচ যোগ করা হয়নি।': 'No bazar entries this month yet.',
  '— বেছে নাও —': '— select —',
  'যেমন: চাল, ডাল, মাছ': 'e.g. rice, lentils, fish',

  // deposit
  'জমার হিসাব': 'Deposits',
  'নতুন জমা': 'Add a deposit',
  'জমা যোগ করো': 'Add deposit',
  'জমার তালিকা': 'Deposit list',
  'এই মাসে কোনো জমা নেই।': 'No deposits this month.',
  'মোট জমা ': 'Total deposit',

  // settings
  'সদস্য তালিকা': 'Member list',
  'নতুন সদস্যের নাম': 'New member name',
  'ব্যাকআপ ও রিস্টোর': 'Backup & restore',
  'ব্যাকআপ ডাউনলোড (JSON)': 'Download backup (JSON)',
  'ব্যাকআপ থেকে রিস্টোর': 'Restore from backup',
  'ডাটা ক্লিয়ার': 'Clear data',
  'সব ডাটা মুছুন': 'Delete all data',
  'পিন ও লগআউট': 'PIN & sign out',
  'সব ডাটা ডাটাবেসে সেভ থাকে। তবু মাঝে মাঝে ব্যাকআপ নামিয়ে রাখলে নিরাপদ।':
    'Everything is saved in the database. Still, a backup now and then is safe.',
  'সদস্য যোগ হয়েছে': 'Member added',
  'নাম বদলানো হয়েছে': 'Name updated',
  'সদস্য মুছে ফেলা হয়েছে': 'Member deleted',
  'রিস্টোর সম্পন্ন হয়েছে': 'Restore complete',
  'ডাটা ক্লিয়ার হয়েছে': 'Data cleared',
  'ফাইলটি পড়া যায়নি — সঠিক JSON ব্যাকআপ ফাইল দাও': 'Could not read the file — use a valid JSON backup',

  // login
  'পিন দিয়ে ঢুকুন': 'Enter your PIN',
  'পিন (PIN)': 'PIN',
  'ঢুকুন': 'Sign in',
  'মেসের সবাই একই পিন ব্যবহার করবে। পিন না জানলে মেস ম্যানেজারের কাছে জিজ্ঞেস করুন।':
    'Everyone in the mess shares one PIN. Ask the mess manager if you do not know it.',
  'ভুল পিন, আবার চেষ্টা করুন': 'Wrong PIN, try again',
  'কিছু একটা সমস্যা হয়েছে, আবার চেষ্টা করুন': 'Something went wrong, please try again',

  // errors
  'ডাটা লোড হচ্ছে না:': 'Could not load data:',
  'ডাটাবেস কানেক্ট করা নেই (DATABASE_URL missing)। README-র ৩ নম্বর ধাপ দেখুন।':
    'Database not connected (DATABASE_URL missing). See step 3 of the README.',
  'এই মাস': 'This month',
  'জন সদস্য': 'members',
  'টি বাজার': 'bazar entries',
  'টি জমা': 'deposits',
  'পিন বদলাতে Vercel → Settings → Environment Variables-এ APP_PIN বদলাও, তারপর Redeploy করো।': 'To change the PIN, edit APP_PIN in Vercel → Settings → Environment Variables, then redeploy.',
  'পাবলিক ভিউ — শুধু দেখা যাবে':
    'Public view — read only',
  'পাবলিক ভিউ':
    'Public view',
  'এটি পাবলিক ভিউ। কেউ লগইন ছাড়াই হিসাব দেখতে পারবে, কিন্তু কিছু বদলাতে পারবে না।':
    'This is a public view. Anyone can see the accounts without logging in, but nobody can change anything.',
  'লগইন করে এডিট করুন':
    'Log in to edit',
  'লিংক কপি':
    'Copy link',
  'লিংক কপি হয়েছে':
    'Link copied',
  'বাজার তালিকা':
    'Bazar list',
  'কে দিয়েছে':
    'Paid by',
  'কোড':
    'Code',
  'খুলুন':
    'Unlock',
  'লক করুন':
    'Lock',
  'ভুল কোড, আবার চেষ্টা করুন':
    'Wrong code, try again',
  'ভুল কোড':
    'Wrong code',
};

export function tr(lang: Lang, text: string): string {
  if (lang === 'bn') return text;
  return DICT[text] ?? text;
}

export function makeT(lang: Lang) {
  return (text: string) => tr(lang, text);
}
