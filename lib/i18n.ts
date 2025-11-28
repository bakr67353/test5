import type { I18nDict } from "@/types/i18n"

const enDict: I18nDict = {
  common: {
    appName: "Finance Manager",
    dashboard: "Dashboard",
    logout: "Logout",
    settings: "Settings",
    profile: "Profile",
  },
  auth: {
    login: "Login",
    signup: "Sign Up",
    email: "Email",
    password: "Password",
    confirmPassword: "Confirm Password",
    firstName: "First Name",
    lastName: "Last Name",
    loginError: "Invalid email or password",
    signupError: "Failed to create account",
    alreadyHaveAccount: "Already have an account?",
    dontHaveAccount: "Don't have an account?",
  },
  dashboard: {
    welcome: "Welcome",
    totalIncome: "Total Income",
    totalExpenses: "Total Expenses",
    balance: "Balance",
    recentTransactions: "Recent Transactions",
  },
  transactions: {
    income: "Income",
    expense: "Expense",
    recurring: "Recurring",
    addIncome: "Add Income",
    addExpense: "Add Expense",
    description: "Description",
    amount: "Amount",
    date: "Date",
    category: "Category",
    delete: "Delete",
    edit: "Edit",
  },
}

const arDict: I18nDict = {
  common: {
    appName: "مدير المالية",
    dashboard: "لوحة التحكم",
    logout: "تسجيل الخروج",
    settings: "الإعدادات",
    profile: "الملف الشخصي",
  },
  auth: {
    login: "تسجيل الدخول",
    signup: "إنشاء حساب",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    confirmPassword: "تأكيد كلمة المرور",
    firstName: "الاسم الأول",
    lastName: "اسم العائلة",
    loginError: "بريد إلكتروني أو كلمة مرور غير صحيحة",
    signupError: "فشل في إنشاء الحساب",
    alreadyHaveAccount: "هل لديك حساب بالفعل؟",
    dontHaveAccount: "ليس لديك حساب؟",
  },
  dashboard: {
    welcome: "مرحبا",
    totalIncome: "إجمالي الدخل",
    totalExpenses: "إجمالي النفقات",
    balance: "الرصيد",
    recentTransactions: "المعاملات الأخيرة",
  },
  transactions: {
    income: "دخل",
    expense: "نفقة",
    recurring: "متكرر",
    addIncome: "إضافة دخل",
    addExpense: "إضافة نفقة",
    description: "الوصف",
    amount: "المبلغ",
    date: "التاريخ",
    category: "الفئة",
    delete: "حذف",
    edit: "تعديل",
  },
}

export function getDictionary(locale: string): I18nDict {
  return locale === "ar" ? arDict : enDict
}

export function t(dict: I18nDict, key: string): string {
  const keys = key.split(".")
  let value: any = dict
  for (const k of keys) {
    value = value[k]
    if (!value) return key
  }
  return value
}
