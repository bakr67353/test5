export interface I18nDict {
  common: {
    appName: string
    dashboard: string
    logout: string
    settings: string
    profile: string
  }
  auth: {
    login: string
    signup: string
    email: string
    password: string
    confirmPassword: string
    firstName: string
    lastName: string
    loginError: string
    signupError: string
    alreadyHaveAccount: string
    dontHaveAccount: string
  }
  dashboard: {
    welcome: string
    totalIncome: string
    totalExpenses: string
    balance: string
    recentTransactions: string
  }
  transactions: {
    income: string
    expense: string
    recurring: string
    addIncome: string
    addExpense: string
    description: string
    amount: string
    date: string
    category: string
    delete: string
    edit: string
  }
}
