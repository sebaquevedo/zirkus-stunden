import type { Lang } from "../domain/types";

export interface AuthMessages {
  brandTitle: string;
  brandLede: string;
  brandPoint1: string;
  brandPoint2: string;
  brandPoint3: string;
  signInTitle: string;
  signInLede: string;
  signUpTitle: string;
  signUpLede: string;
  email: string;
  password: string;
  signIn: string;
  signUp: string;
  noAccount: string;
  createAccount: string;
  haveAccount: string;
  forgot: string;
  keepSession: string;
  orEmail: string;
  magicTitle: string;
  magicBody: string;
  magicSend: string;
  magicSent: string;
  usePassword: string;
  confirmEmail: string;
  continueWith: (provider: string) => string;
  soon: string;
  signOut: string;
  signedInAs: string;
  resetSent: string;
  legal: string;
  callbackTitle: string;
  callbackBody: string;
  errors: Record<string, string>;
}

export interface Messages {
  settings: (org: string) => string;
  auth: AuthMessages;
  settingsAccount: string;
  language: string;
  themeDark: string;
  themeLight: string;
  covers: string;
  coversBadge: (count: number) => string;

  prevPeriod: string;
  nextPeriod: string;
  hours: string;
  toReceive: string;
  noRate: string;
  perHour: string;

  views: { day: string; week: string; month: string };
  viewLabel: string;

  orgTitle: string;
  orgName: string;
  orgPlace: string;
  create: string;
  addOrg: string;
  noSchool: string;

  logToday: string;
  todayTag: string;
  noClass: string;
  noHours: string;
  clear: string;
  chipsLabel: string;
  customHoursLabel: string;
  customHoursHint: string;
  customHoursEmpty: string;
  customHoursNotNumber: string;
  customHoursOutOfRange: string;
  customHoursStep: string;
  classOne: string;
  classMany: string;
  deadline: (day: number, month: string) => string;

  absentTitle: string;
  absentHint: string;
  teachers: string;
  noTeachers: string;
  waSendLabel: string;
  waTo: string;
  send: string;
  remove: string;
  waiting: (teacher: string) => string;
  msg: (first: string, when: string) => string;
  msgNone: string;

  replTitle: string;
  replCount: (count: number) => string;
  replHint: string;
  pending: string;
  confirmed: string;
  original: string;
  replacer: string;
  viewAs: (first: string) => string;
  backOwner: string;
  acceptCover: string;
  withdrawCover: string;
  asksCover: (owner: string) => string;
  youCover: string;
  confirmedBy: string;
  replNone: string;
  replNoneHint: string;
  tagPending: (teacher: string) => string;
  tagConfirmed: (teacher: string) => string;
  absDay: (teacher: string) => string;
  absDayCovered: (teacher: string, owner: string) => string;

  recent: string;
  emptyRecent: (month: string) => string;

  cfgTitle: string;
  place: string;
  person: string;
  phone: string;
  rate: string;
  deadlineLabel: string;
  deadlineHint: string;
  cancel: string;
  save: string;
  year: string;
  noRateHint: string;
  wa: string;
  waChat: (teacher: string) => string;
  chatHint: (teacher: string) => string;
  preparedHint: (message: string) => string;
  close: string;
  credit: string;
  outputTitle: string;
  outputHint: string;
  outputDownload: string;
  outputSend: string;
  outputShared: string;
  outputMailed: string;
  outputCancelled: string;
  outputReady: (name: string) => string;
}

export type { Lang };
