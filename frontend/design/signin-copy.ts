export function copy(ar: boolean) {
  return {
    titles: ar
      ? [
          "تسجيل دخول الموظفين",
          "التحقق التجريبي",
          "انتهت صلاحية التحقق",
          "تعذر الاتصال",
          "تم التحقق",
          "لا توجد صلاحية دخول",
          "جارٍ التحقق من الجلسة",
          "تعذر تأكيد تسجيل الخروج",
        ]
      : [
          "Staff sign-in",
          "Simulated verification",
          "Verification expired",
          "Service unavailable",
          "Verification complete",
          "Access unavailable",
          "Checking session…",
          "Sign-out unconfirmed",
        ],
    messages: ar
      ? [
          "اختر مؤسستك للمتابعة.",
          "هذه محاكاة فقط. لا تدخل أي بيانات شخصية.",
          "ابدأ محاولة جديدة للمتابعة.",
          "تعذر التحقق من الجلسة. أعد المحاولة.",
          "الخطوة التالية هي اختيار مساحة العمل (UI02). تنتهي المعاينة هنا.",
          "تواصل مع مسؤول النظام لطلب المساعدة.",
          "يرجى الانتظار.",
          "تم إخفاء البيانات. أعد المحاولة لتأكيد تسجيل الخروج.",
        ]
      : [
          "Select your organization to continue.",
          "This demo simulates the dealership identity provider. No credentials are needed.",
          "Start a new verification to continue.",
          "The session check failed. Try again.",
          "Next step: select a workspace (UI02). This preview ends here.",
          "Contact your administrator for help.",
          "Please wait while the session is checked.",
          "Private content is hidden. Retry to confirm sign-out.",
        ],
  };
}
