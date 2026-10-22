import type { ko } from "./ko";

export const en: typeof ko = {
  back: "← Back",
  title: (brand: string) => `Welcome to ${brand}`,
  lead1: "Sign in with one tap and start in seconds.",
  lead2: "New here? Your account is created automatically.",
  error: {
    oauth: "Sign-in failed. Please try again.",
    email1: "You need to share your email to sign up.",
    email2: "We use it to send your payment receipts.",
    review: "The ID (email) or password doesn't match.",
    throttled: "Too many attempts. Please try again in 10 minutes.",
  },
  provider: {
    kakao: "Continue with Kakao",
    google: "Continue with Google",
    line: "Continue with LINE",
    apple: "Continue with Apple",
  },
  recent: "Last used",
  review: {
    or: "or",
    id: "ID or email",
    password: "Password",
    submit: "Sign in",
  },
  notice: {
    before: (brand: string) => `By continuing, you agree to ${brand}'s `,
    terms: "Terms of Service",
    between: " and ",
    privacy: "Privacy Policy",
    after: ".",
  },
  secure: "🔒 Your birth details are stored securely",
};
