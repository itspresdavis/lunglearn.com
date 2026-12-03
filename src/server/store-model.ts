import type { CeEntry, CePlan } from "@/lib/continuing-education";
import type { CorrectionCategory } from "@/lib/corrections";
export type Role = "learner" | "admin" | "editor" | "reviewer" | "support";

export type User = {
  id: string;
  email: string;
  passwordHash: string;
  role: Role;
  mfaSecret: string | null;
  mfaPendingSecret: string | null;
  mfaEnabled: boolean;
  authVersion?: number;
  mfaLastCounter?: number;
  createdAt: string;
};

export type Session = {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: string;
  mfaUntil: string | null;
  mfaPending?: boolean;
  authVersion?: number;
};

export type Subscription = {
  id: string;
  userId: string;
  plan:
    | "student_plus"
    | "professional_plus"
    | "student"
    | "standard"
    | "institutional";
  billingInterval?: "year" | "month";
  stripeEventCreated?: number;
  cancelAtPeriodEnd?: boolean;
  billingMode?: "test" | "live";
  status: "active" | "past_due" | "canceled" | "incomplete";
  priceCents: number;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  periodEndsAt: string | null;
  standardPriceConsentAt: string | null;
  verificationStatus: "none" | "pending" | "approved" | "expired" | "rejected";
};

export type Verification = {
  id: string;
  userId: string;
  method: "document" | "attestation";
  status: "pending" | "approved" | "rejected";
  enrollmentStart: string | null;
  enrollmentEnd: string | null;
  evidenceHasDates: boolean;
  reviewerId: string | null;
  decidedAt: string | null;
  deleteAfter: string | null;
  ciphertextRemoved: boolean;
  fileKind: "jpeg" | "png" | "pdf" | null;
  note: string;
  createdAt: string;
};

export type Audit = {
  id: string;
  at: string;
  actorId: string | null;
  action: string;
  detail: string;
};
export type Report = {
  id: string;
  at: string;
  href: string;
  message: string;
  category?: CorrectionCategory;
  userId: string | null;
  status: "open" | "resolved";
  resolvedAt?: string;
};
export type Note = {
  id: string;
  userId: string;
  title: string;
  body: string;
  updatedAt: string;
};
export type Bookmark = {
  id: string;
  userId: string;
  href: string;
  title: string;
};
export type Flashcard = {
  revision?: number;
  id: string;
  userId: string;
  front: string;
  back: string;
  sourceHref: string | null;
  ease: number;
  intervalDays: number;
  repetitions: number;
  dueOn: string;
};
export type Progress = {
  userId: string;
  lessonSlug: string;
  completedAt: string;
};
export type PracticeMark = {
  /** Absent on historical records. Deduplication lasts while marks are retained. */
  attemptId?: string;
  questionVersion?: number;
  selectedIndex?: number | null;
  userId: string;
  at: string;
  questionId: string;
  topic: string;
  missed: boolean;
};
export type Classroom = {
  id: string;
  ownerId: string;
  name: string;
  code: string;
};
export type Enrollment = { classroomId: string; userId: string };
export type Assignment = {
  id: string;
  classroomId: string;
  title: string;
  href: string;
  dueOn: string | null;
};
export type Inquiry = {
  id: string;
  organization: string;
  email: string;
  seats: number;
  note: string;
  at: string;
};
export type Expense = {
  id: string;
  category: string;
  cents: number;
  note: string;
  actual: boolean;
};
export type Rate = { key: string; at: string };

export type Database = {
  ceEntries: CeEntry[];
  cePlans: CePlan[];
  users: User[];
  sessions: Session[];
  subscriptions: Subscription[];
  verifications: Verification[];
  audits: Audit[];
  reports: Report[];
  notes: Note[];
  bookmarks: Bookmark[];
  flashcards: Flashcard[];
  progress: Progress[];
  practice: PracticeMark[];
  classrooms: Classroom[];
  enrollments: Enrollment[];
  assignments: Assignment[];
  inquiries: Inquiry[];
  expenses: Expense[];
  stripeEvents: string[];
  rates: Rate[];
  fileTokens: {
    tokenHash: string;
    verificationId: string;
    expiresAt: string;
  }[];
};

export function emptyDatabase(): Database {
  return {
    ceEntries: [],
    cePlans: [],
    users: [],
    sessions: [],
    subscriptions: [],
    verifications: [],
    audits: [],
    reports: [],
    notes: [],
    bookmarks: [],
    flashcards: [],
    progress: [],
    practice: [],
    classrooms: [],
    enrollments: [],
    assignments: [],
    inquiries: [],
    expenses: [],
    stripeEvents: [],
    rates: [],
    fileTokens: [],
  };
}

export interface StorePersistence {
  read(): Database;
  write(database: Database): void;
  readFile(id: string): Buffer | null;
  writeFile(id: string, bytes: Buffer): void;
  removeFile(id: string): void;
}
