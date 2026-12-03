import type { CeAction } from "@/lib/continuing-education";
import {
  accountSecuritySchema,
  type AccountSecurityAction,
} from "@/lib/account-security";
import { changeContinuingEducation } from "@/server/continuing-education";
import { reviewCard, type ReviewGrade } from "@/lib/srs";
import {
  CORRECTION_QUEUE_LIMIT,
  type CorrectionCategory,
} from "@/lib/corrections";
import { FilePersistence } from "@/server/file-persistence";
import type {
  Database,
  StorePersistence,
  User,
  Subscription,
  Verification,
  Report,
  Note,
  Flashcard,
  Classroom,
  Assignment,
  Inquiry,
} from "@/server/store-model";
export { emptyDatabase } from "@/server/store-model";
export type {
  Database,
  StorePersistence,
  User,
  Role,
  Session,
  Subscription,
  Verification,
} from "@/server/store-model";
import {
  decryptBytes,
  dummyPasswordHash,
  encryptBytes,
  hashPassword,
  hashToken,
  newToken,
  randomSecret,
  redactSensitive,
  sniffUpload,
  verifyPassword,
  matchingTotpCounter,
  base32Encode,
} from "@/server/crypto";

export class Store {
  private readonly persistence: StorePersistence;

  constructor(source: string | StorePersistence) {
    this.persistence =
      typeof source === "string" ? new FilePersistence(source) : source;
  }

  private read() {
    return this.persistence.read();
  }
  private write(database: Database) {
    this.persistence.write(database);
  }

  private id() {
    return newToken().slice(0, 24);
  }

  private audit(
    db: Database,
    actorId: string | null,
    action: string,
    detail: string,
  ) {
    db.audits.push({
      id: this.id(),
      at: new Date().toISOString(),
      actorId,
      action,
      detail: redactSensitive(detail).slice(0, 500),
    });
  }

  consumeRate(key: string, max: number, windowMs: number, now = Date.now()) {
    const db = this.read();
    const allowed = this.limit(db, key, max, windowMs, now);
    this.write(db);
    return allowed;
  }

  private rateCount(db: Database, key: string, windowMs: number, now: number) {
    db.rates = db.rates.filter(
      (rate) => now - Date.parse(rate.at) < 24 * 60 * 60 * 1000,
    );
    return db.rates.filter(
      (rate) => rate.key === key && now - Date.parse(rate.at) < windowMs,
    ).length;
  }

  private markRate(db: Database, key: string, now: number) {
    db.rates.push({ key, at: new Date(now).toISOString() });
  }

  private limit(
    db: Database,
    key: string,
    max: number,
    windowMs: number,
    now: number,
  ) {
    if (this.rateCount(db, key, windowMs, now) >= max) return false;
    this.markRate(db, key, now);
    return true;
  }

  async register(input: {
    email: string;
    password: string;
    now?: string;
    ip?: string;
    startSession?: boolean;
  }): Promise<
    | { user: ReturnType<typeof publicUser>; token?: string }
    | { error: string; status?: number; user?: never }
  > {
    const email = input.email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return { error: "Enter a valid email address." as const };
    if (input.password.length < 10)
      return { error: "Use at least 10 characters." as const };
    const db = this.read();
    const now = input.now ? Date.parse(input.now) : Date.now();
    if (
      input.ip &&
      !this.limit(db, `register:${input.ip}`, 5, 60 * 60 * 1000, now)
    ) {
      this.write(db);
      return {
        error:
          "Too many new accounts from this network. Wait and try again." as const,
        status: 429 as const,
      };
    }
    if (db.users.some((user) => user.email === email)) {
      if (input.ip) this.write(db);
      return { error: "An account with that email already exists." as const };
    }
    const admins = (process.env.ADMIN_EMAILS ?? "")
      .split(",")
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);
    const user: User = {
      id: this.id(),
      email,
      passwordHash: await hashPassword(input.password),
      role:
        process.env.NODE_ENV !== "production" && admins.includes(email)
          ? "admin"
          : "learner",
      mfaSecret: null,
      mfaPendingSecret: null,
      mfaEnabled: false,
      createdAt: input.now ?? new Date().toISOString(),
    };
    db.users.push(user);
    db.subscriptions.push({
      id: this.id(),
      userId: user.id,
      plan: "student_plus",
      billingInterval: "year",
      status: "canceled",
      priceCents: 0,
      stripeCustomerId: null,
      stripeSubscriptionId: null,
      periodEndsAt: null,
      standardPriceConsentAt: null,
      verificationStatus: "none",
    });
    this.audit(db, user.id, "register", `account ${user.id}`);
    // Creating the account and its first session is one persistence operation.
    const token = input.startSession
      ? this.createSession(db, user, now)
      : undefined;
    this.write(db);
    return { user: publicUser(user), ...(token ? { token } : {}) };
  }

  async login(input: {
    email: string;
    password: string;
    ip: string;
    now?: number;
  }) {
    const now = input.now ?? Date.now();
    const db = this.read();
    if (this.rateCount(db, `login:${input.ip}`, 15 * 60 * 1000, now) >= 10) {
      this.write(db);
      return {
        error: "Too many sign-in attempts. Wait and try again." as const,
        status: 429 as const,
      };
    }
    const user = db.users.find(
      (candidate) => candidate.email === input.email.trim().toLowerCase(),
    );
    const passwordOk = await verifyPassword(
      input.password,
      user?.passwordHash ?? dummyPasswordHash(),
    );
    if (!user || !passwordOk) {
      this.markRate(db, `login:${input.ip}`, now);
      this.audit(db, null, "login_failed", "rejected credentials");
      this.write(db);
      return { error: "Email or password is incorrect." as const };
    }
    if (user.mfaEnabled && user.mfaSecret) {
      const challenge = newToken();
      db.sessions.push({
        id: this.id(),
        userId: user.id,
        tokenHash: hashToken(challenge),
        expiresAt: new Date(now + 5 * 60 * 1000).toISOString(),
        mfaUntil: null,
        mfaPending: true,
        authVersion: user.authVersion ?? 0,
      });
      this.audit(db, user.id, "login_mfa_challenge", `user ${user.id}`);
      this.write(db);
      return { mfaRequired: true as const, challenge };
    }
    const token = this.createSession(db, user, now);
    this.write(db);
    return { token, user: publicUser(user) };
  }

  private createSession(db: Database, user: User, now: number) {
    const token = newToken();
    db.sessions.push({
      id: this.id(),
      userId: user.id,
      tokenHash: hashToken(token),
      expiresAt: new Date(now + 14 * 24 * 60 * 60 * 1000).toISOString(),
      mfaUntil: null,
      authVersion: user.authVersion ?? 0,
    });
    this.audit(db, user.id, "login", `session for ${user.id}`);
    return token;
  }

  logout(token: string) {
    const db = this.read();
    const hash = hashToken(token);
    db.sessions = db.sessions.filter((session) => session.tokenHash !== hash);
    this.write(db);
  }

  /** Re-check ownership and credentials inside the locked persistence operation. */
  async secureAccount(
    token: string,
    input: AccountSecurityAction,
    now = Date.now(),
  ) {
    const parsed = accountSecuritySchema.safeParse(input);
    if (!parsed.success)
      return { error: "Check the submitted fields.", status: 400 as const };
    const action = parsed.data;
    const db = this.read();
    const session = db.sessions.find(
      (item) => item.tokenHash === hashToken(token),
    );
    const user = session && db.users.find((item) => item.id === session.userId);
    if (
      !session ||
      !user ||
      session.mfaPending ||
      !(Date.parse(session.expiresAt) > now) ||
      (session.authVersion ?? 0) !== (user.authVersion ?? 0)
    )
      return {
        error: "Sign in again before changing account security.",
        status: 401 as const,
      };
    if (!this.limit(db, `security:${user.id}`, 5, 15 * 60 * 1000, now)) {
      this.write(db);
      return {
        error: "Too many security attempts. Wait 15 minutes and try again.",
        status: 429 as const,
      };
    }
    if (!(await verifyPassword(action.currentPassword, user.passwordHash))) {
      this.audit(db, user.id, "security_rejected", "current password rejected");
      this.write(db);
      return {
        error: "The current password was not accepted.",
        status: 403 as const,
      };
    }
    if (
      action.action === "password" &&
      action.newPassword === action.currentPassword
    ) {
      this.write(db);
      return {
        error: "Choose a different new password.",
        status: 400 as const,
      };
    }
    let counter: number | null = null;
    if (user.mfaEnabled) {
      counter = user.mfaSecret
        ? matchingTotpCounter(
            decryptBytes(Buffer.from(user.mfaSecret, "base64")),
            action.code ?? "",
            now,
          )
        : null;
      if (counter === null || counter <= (user.mfaLastCounter ?? -1)) {
        this.audit(
          db,
          user.id,
          "security_rejected",
          "authenticator code rejected",
        );
        this.write(db);
        return {
          error:
            "Enter a new code from your current authenticator. A code already used to sign in cannot be reused.",
          status: 403 as const,
        };
      }
    }
    if (action.action === "password")
      user.passwordHash = await hashPassword(action.newPassword);
    if (counter !== null) user.mfaLastCounter = counter;
    // Existing version checks invalidate every browser and pending login challenge,
    // without loading or scanning the user's whole session collection.
    user.authVersion = (user.authVersion ?? 0) + 1;
    user.mfaPendingSecret = null;
    db.sessions = db.sessions.filter(
      (item) => item.tokenHash !== session.tokenHash,
    );
    this.audit(
      db,
      user.id,
      action.action === "password" ? "password_changed" : "sessions_revoked",
      "all existing sessions invalidated",
    );
    this.write(db);
    return { ok: true as const };
  }

  userForToken(token: string, now = Date.now()) {
    const db = this.read();
    const sessionsBefore = db.sessions.length;
    const tokensBefore = db.fileTokens.length;
    db.sessions = db.sessions.filter(
      (session) => Date.parse(session.expiresAt) > now,
    );
    db.fileTokens = db.fileTokens.filter(
      (item) => Date.parse(item.expiresAt) >= now,
    );
    if (
      db.sessions.length !== sessionsBefore ||
      db.fileTokens.length !== tokensBefore
    )
      this.write(db);
    const session = db.sessions.find(
      (candidate) => candidate.tokenHash === hashToken(token),
    );
    if (!session || session.mfaPending) return null;
    const user = db.users.find((candidate) => candidate.id === session.userId);
    if (!user || (session.authVersion ?? 0) !== (user.authVersion ?? 0))
      return null;
    return {
      user: publicUser(user),
      mfa: session.mfaUntil !== null && Date.parse(session.mfaUntil) > now,
    };
  }

  completeMfaLogin(input: {
    challenge: string;
    code: string;
    ip: string;
    now?: number;
  }) {
    const now = input.now ?? Date.now();
    const db = this.read();
    if (this.rateCount(db, `login:${input.ip}`, 15 * 60 * 1000, now) >= 10) {
      this.write(db);
      return {
        error: "Too many sign-in attempts. Wait and try again." as const,
        status: 429 as const,
      };
    }
    const session = db.sessions.find(
      (candidate) => candidate.tokenHash === hashToken(input.challenge),
    );
    const user = session
      ? db.users.find((candidate) => candidate.id === session.userId)
      : undefined;
    if (
      !session?.mfaPending ||
      Date.parse(session.expiresAt) < now ||
      !user?.mfaSecret ||
      (session.authVersion ?? 0) !== (user.authVersion ?? 0)
    ) {
      this.markRate(db, `login:${input.ip}`, now);
      this.write(db);
      return {
        error: "That sign-in challenge expired. Sign in again." as const,
      };
    }
    if (!this.limit(db, `mfa-login:${user.id}`, 6, 5 * 60 * 1000, now)) {
      this.write(db);
      return {
        error: "Too many authenticator attempts. Wait five minutes." as const,
        status: 429 as const,
      };
    }
    const secret = decryptBytes(Buffer.from(user.mfaSecret, "base64"));
    const counter = matchingTotpCounter(secret, input.code, now);
    if (counter === null || counter <= (user.mfaLastCounter ?? -1)) {
      this.markRate(db, `login:${input.ip}`, now);
      this.audit(db, user.id, "login_failed", "rejected authenticator code");
      this.write(db);
      return { error: "That code is not valid." as const };
    }
    const token = newToken();
    user.mfaLastCounter = counter;
    session.tokenHash = hashToken(token);
    session.mfaPending = false;
    session.mfaUntil = new Date(now + 12 * 60 * 60 * 1000).toISOString();
    session.expiresAt = new Date(now + 14 * 24 * 60 * 60 * 1000).toISOString();
    this.audit(db, user.id, "login", `session for ${user.id}`);
    this.write(db);
    return { token, user: publicUser(user) };
  }

  beginMfa(userId: string) {
    const db = this.read();
    const user = db.users.find((candidate) => candidate.id === userId);
    if (!user) return { error: "Account not found." as const };
    const secret = randomSecret(20);
    user.mfaPendingSecret = encryptBytes(secret).toString("base64");
    this.write(db);
    const label = encodeURIComponent(user.email);
    return {
      otpauth: `otpauth://totp/Lung%20Learn:${label}?secret=${base32Encode(secret)}&issuer=Lung%20Learn&digits=6&period=30`,
    };
  }

  confirmMfa(
    userId: string,
    token: string,
    sessionToken: string,
    now = Date.now(),
  ) {
    const db = this.read();
    if (!this.limit(db, `mfa:${userId}`, 6, 5 * 60 * 1000, now)) {
      this.write(db);
      return {
        error: "Too many authenticator attempts. Wait five minutes." as const,
      };
    }
    this.write(db);
    const user = db.users.find((candidate) => candidate.id === userId);
    if (!user?.mfaPendingSecret)
      return { error: "Set up an authenticator before confirming." as const };
    const secret = decryptBytes(Buffer.from(user.mfaPendingSecret, "base64"));
    const counter = matchingTotpCounter(secret, token, now);
    if (counter === null) return { error: "That code is not valid." as const };
    const session = db.sessions.find(
      (candidate) =>
        candidate.tokenHash === hashToken(sessionToken) &&
        candidate.userId === userId &&
        !candidate.mfaPending &&
        Date.parse(candidate.expiresAt) > now &&
        (candidate.authVersion ?? 0) === (user.authVersion ?? 0),
    );
    if (
      !session ||
      (user.mfaEnabled &&
        (!session.mfaUntil || Date.parse(session.mfaUntil) <= now))
    )
      return {
        error: "Sign in again before changing your authenticator." as const,
      };
    user.mfaSecret = user.mfaPendingSecret;
    user.mfaPendingSecret = null;
    user.mfaEnabled = true;
    // Invalidate every older session and outstanding challenge without scanning them.
    user.authVersion = (user.authVersion ?? 0) + 1;
    user.mfaLastCounter = counter;
    session.authVersion = user.authVersion;
    session.mfaUntil = new Date(now + 12 * 60 * 60 * 1000).toISOString();
    this.audit(db, userId, "mfa_enabled", `user ${userId}`);
    this.write(db);
    return { ok: true as const };
  }

  subscriptionFor(userId: string) {
    return (
      this.read().subscriptions.find(
        (subscription) => subscription.userId === userId,
      ) ?? null
    );
  }

  consentToStandardPrice(userId: string, at: string) {
    const db = this.read();
    const subscription = db.subscriptions.find(
      (candidate) => candidate.userId === userId,
    );
    if (!subscription) return { error: "No subscription record." as const };
    subscription.standardPriceConsentAt = at;
    this.audit(
      db,
      userId,
      "standard_price_consent",
      `user ${userId} consented at ${at}`,
    );
    this.write(db);
    return { ok: true as const };
  }

  applyStripeEvent(event: {
    id: string;
    type: string;
    userId?: string;
    plan?: "student_plus" | "professional_plus" | "student" | "standard";
    created?: number;
    billingInterval?: "year" | "month";
    cancelAtPeriodEnd?: boolean;
    billingMode?: "test" | "live";
    status?: Subscription["status"];
    priceCents?: number;
    customerId?: string;
    subscriptionId?: string;
    periodEndsAt?: string | null;
  }) {
    const db = this.read();
    if (db.stripeEvents.includes(event.id)) return { duplicate: true as const };
    db.stripeEvents.push(event.id);
    if (event.userId) {
      const subscription = db.subscriptions.find(
        (candidate) => candidate.userId === event.userId,
      );
      if (subscription) {
        if (
          (event.created !== undefined &&
            event.created < (subscription.stripeEventCreated ?? 0)) ||
          (event.subscriptionId &&
            subscription.stripeSubscriptionId &&
            event.subscriptionId !== subscription.stripeSubscriptionId &&
            (!event.periodEndsAt ||
              !Number.isFinite(Date.parse(event.periodEndsAt)) ||
              Date.parse(event.periodEndsAt) <=
                Date.parse(subscription.periodEndsAt ?? "1970-01-01"))) ||
          (event.customerId &&
            subscription.stripeCustomerId &&
            event.customerId !== subscription.stripeCustomerId) ||
          (event.billingMode === "test" &&
            subscription.stripeSubscriptionId &&
            subscription.billingMode !== "test")
        ) {
          this.write(db);
          return { ignored: true as const };
        }
        if (event.created !== undefined)
          subscription.stripeEventCreated = event.created;
        if (event.billingInterval)
          subscription.billingInterval = event.billingInterval;
        if (event.cancelAtPeriodEnd !== undefined)
          subscription.cancelAtPeriodEnd = event.cancelAtPeriodEnd;
        if (event.billingMode) subscription.billingMode = event.billingMode;
        if (event.plan) subscription.plan = event.plan;
        if (event.status) subscription.status = event.status;
        if (event.priceCents !== undefined)
          subscription.priceCents = event.priceCents;
        if (event.customerId) subscription.stripeCustomerId = event.customerId;
        if (event.subscriptionId)
          subscription.stripeSubscriptionId = event.subscriptionId;
        if (event.periodEndsAt !== undefined)
          subscription.periodEndsAt = event.periodEndsAt;
      }
    }
    this.audit(db, event.userId ?? null, "stripe_event", event.type);
    this.write(db);
    return { duplicate: false as const };
  }

  submitDocument(input: {
    userId: string;
    bytes: Uint8Array;
    ip: string;
    now?: number;
  }) {
    const now = input.now ?? Date.now();
    const kind = sniffUpload(input.bytes);
    if (!kind)
      return {
        error: "Upload a JPEG, PNG, or PDF no larger than 5 MB." as const,
      };
    const db = this.read();
    if (!this.limit(db, `upload:${input.userId}`, 5, 60 * 60 * 1000, now)) {
      this.write(db);
      return { error: "Upload limit reached. Try again later." as const };
    }
    const record: Verification = {
      id: this.id(),
      userId: input.userId,
      method: "document",
      status: "pending",
      enrollmentStart: null,
      enrollmentEnd: null,
      evidenceHasDates: false,
      reviewerId: null,
      decidedAt: null,
      deleteAfter: new Date(now + 30 * 86400000).toISOString(),
      ciphertextRemoved: false,
      fileKind: kind,
      note: "",
      createdAt: new Date(now).toISOString(),
    };
    this.persistence.writeFile(
      record.id,
      encryptBytes(Buffer.from(input.bytes)),
    );
    db.verifications.push(record);
    const subscription = db.subscriptions.find(
      (candidate) => candidate.userId === input.userId,
    );
    if (subscription) subscription.verificationStatus = "pending";
    this.audit(
      db,
      input.userId,
      "verification_uploaded",
      `record ${record.id}`,
    );
    this.write(db);
    return { id: record.id };
  }

  submitAttestation(input: {
    userId: string;
    institution: string;
    email: string;
    start: string;
    end: string;
  }) {
    if (
      !input.institution.trim() ||
      !input.email.includes("@") ||
      input.end <= input.start
    ) {
      return {
        error:
          "Institution, an email address, and a real enrollment term are required." as const,
      };
    }
    const db = this.read();
    const record: Verification = {
      id: this.id(),
      userId: input.userId,
      method: "attestation",
      status: "pending",
      enrollmentStart: input.start,
      enrollmentEnd: input.end,
      evidenceHasDates: true,
      reviewerId: null,
      decidedAt: null,
      deleteAfter: null,
      ciphertextRemoved: true,
      fileKind: null,
      note: `${input.institution.trim()} · ${input.email.trim().toLowerCase()}`,
      createdAt: new Date().toISOString(),
    };
    db.verifications.push(record);
    const subscription = db.subscriptions.find(
      (candidate) => candidate.userId === input.userId,
    );
    if (subscription) subscription.verificationStatus = "pending";
    this.audit(
      db,
      input.userId,
      "verification_attestation",
      `record ${record.id}`,
    );
    this.write(db);
    return { id: record.id };
  }

  decideVerification(input: {
    reviewerId: string;
    verificationId: string;
    decision: "approved" | "rejected";
    enrollmentStart?: string;
    enrollmentEnd?: string;
    evidenceHasDates: boolean;
    now?: string;
  }) {
    const db = this.read();
    const reviewer = db.users.find((user) => user.id === input.reviewerId);
    if (
      !reviewer ||
      (reviewer.role !== "admin" && reviewer.role !== "reviewer")
    ) {
      return { error: "Only a reviewer can make this decision." as const };
    }
    const record = db.verifications.find(
      (candidate) => candidate.id === input.verificationId,
    );
    if (!record) return { error: "Verification record not found." as const };
    if (input.decision === "approved") {
      if (
        !input.evidenceHasDates ||
        !input.enrollmentStart ||
        !input.enrollmentEnd ||
        input.enrollmentEnd <= input.enrollmentStart
      ) {
        return {
          error:
            "Approval requires enrollment dates that appear on the evidence. An ID card without dates is not enough." as const,
        };
      }
      record.enrollmentStart = input.enrollmentStart;
      record.enrollmentEnd = input.enrollmentEnd;
      record.evidenceHasDates = true;
    }
    record.status = input.decision;
    record.reviewerId = reviewer.id;
    record.decidedAt = input.now ?? new Date().toISOString();
    record.deleteAfter = new Date(
      Date.parse(record.decidedAt) + 14 * 24 * 60 * 60 * 1000,
    ).toISOString();
    const subscription = db.subscriptions.find(
      (candidate) => candidate.userId === record.userId,
    );
    if (subscription)
      subscription.verificationStatus =
        input.decision === "approved" ? "approved" : "rejected";
    this.audit(
      db,
      reviewer.id,
      "verification_decision",
      `${input.decision} ${record.id}`,
    );
    this.write(db);
    return { ok: true as const };
  }

  issueFileToken(input: {
    reviewerId: string;
    verificationId: string;
    mfa: boolean;
    now?: number;
  }) {
    const now = input.now ?? Date.now();
    const db = this.read();
    const reviewer = db.users.find((user) => user.id === input.reviewerId);
    if (
      !reviewer ||
      (reviewer.role !== "admin" && reviewer.role !== "reviewer") ||
      !reviewer.mfaEnabled ||
      !input.mfa
    ) {
      return {
        error:
          "A reviewer with a current authenticator check can open a file." as const,
      };
    }
    const record = db.verifications.find(
      (candidate) => candidate.id === input.verificationId,
    );
    if (!record || record.ciphertextRemoved || !record.fileKind)
      return { error: "No file is available." as const };
    const token = newToken();
    db.fileTokens.push({
      tokenHash: hashToken(token),
      verificationId: record.id,
      expiresAt: new Date(now + 60_000).toISOString(),
    });
    this.audit(db, reviewer.id, "verification_token", `token for ${record.id}`);
    this.write(db);
    return { token, expiresAt: new Date(now + 60_000).toISOString() };
  }

  readVerificationFile(token: string, now = Date.now()) {
    const db = this.read();
    const match = db.fileTokens.find(
      (candidate) => candidate.tokenHash === hashToken(token),
    );
    if (!match || Date.parse(match.expiresAt) < now)
      return { error: "This link has expired." as const };
    const encrypted = this.persistence.readFile(match.verificationId);
    if (!encrypted)
      return { error: "The file has already been deleted." as const };
    const bytes = decryptBytes(encrypted);
    db.fileTokens = db.fileTokens.filter((candidate) => candidate !== match);
    this.audit(
      db,
      null,
      "verification_file_read",
      `record ${match.verificationId}`,
    );
    this.write(db);
    return { bytes, verificationId: match.verificationId };
  }

  purgeVerificationFiles(now = Date.now()) {
    const db = this.read();
    let removed = 0;
    for (const record of db.verifications) {
      if (record.ciphertextRemoved) continue;
      const deadline = record.deleteAfter
        ? Date.parse(record.deleteAfter)
        : Date.parse(record.createdAt) + 30 * 86400000;
      if (!Number.isFinite(deadline) || deadline > now) continue;
      this.persistence.removeFile(record.id);
      record.ciphertextRemoved = true;
      record.fileKind = null;
      removed += 1;
    }
    if (removed)
      this.audit(db, null, "verification_purged", `removed ${removed}`);
    this.write(db);
    return { removed };
  }

  submitReport(
    input: {
      id: string;
      href: string;
      message: string;
      category: CorrectionCategory;
      rateKey: string;
    },
    now = Date.now(),
  ) {
    const db = this.read();
    const existing = db.reports.find((report) => report.id === input.id);
    if (existing) {
      if (
        existing.href === input.href &&
        existing.message === input.message &&
        existing.category === input.category
      )
        return { receipt: existing.id };
      return {
        error: "This receipt is already associated with a report.",
        status: 409,
      };
    }
    if (!this.limit(db, input.rateKey, 8, 60 * 60 * 1000, now))
      return {
        error: "Too many reports from this network. Wait and try again.",
        status: 429,
      };
    const report: Report = {
      id: input.id,
      at: new Date(now).toISOString(),
      href: input.href,
      message: input.message,
      category: input.category,
      userId: null,
      status: "open",
    };
    db.reports.push(report);
    this.audit(db, null, "content_report", report.id);
    this.write(db);
    return { receipt: report.id };
  }

  listReports(status: Report["status"]) {
    return this.read()
      .reports.filter((report) => report.status === status)
      .sort((first, second) =>
        status === "open"
          ? first.at.localeCompare(second.at)
          : (second.resolvedAt ?? second.at).localeCompare(
              first.resolvedAt ?? first.at,
            ),
      )
      .slice(0, CORRECTION_QUEUE_LIMIT);
  }

  resolveReport(id: string, actorId: string | null) {
    const db = this.read();
    const report = db.reports.find((candidate) => candidate.id === id);
    if (!report) return { error: "Report not found." as const };
    if (report.status === "resolved") return { ok: true as const };
    report.status = "resolved";
    report.resolvedAt = new Date().toISOString();
    this.audit(db, actorId, "report_resolved", id);
    this.write(db);
    return { ok: true as const };
  }

  addNote(userId: string, title: string, body: string) {
    const db = this.read();
    const note: Note = {
      id: this.id(),
      userId,
      title: title.slice(0, 160),
      body: body.slice(0, 20000),
      updatedAt: new Date().toISOString(),
    };
    db.notes.push(note);
    this.write(db);
    return note;
  }

  continuingEducationFor(userId: string) {
    const db = this.read();
    return {
      entries: db.ceEntries
        .filter((entry) => entry.userId === userId)
        .sort(
          (a, b) =>
            b.completedOn.localeCompare(a.completedOn) ||
            a.id.localeCompare(b.id),
        ),
      plan: db.cePlans.find((plan) => plan.userId === userId) ?? null,
    };
  }

  changeContinuingEducation(
    userId: string,
    action: CeAction,
    now = new Date().toISOString(),
  ) {
    const db = this.read();
    const result = changeContinuingEducation(db, userId, action, now);
    if ("ok" in result) this.write(db);
    return result;
  }

  notesFor(userId: string) {
    return this.read().notes.filter((note) => note.userId === userId);
  }

  addBookmark(userId: string, href: string, title: string) {
    const db = this.read();
    db.bookmarks.push({ id: this.id(), userId, href, title });
    this.write(db);
  }

  bookmarksFor(userId: string) {
    return this.read().bookmarks.filter(
      (bookmark) => bookmark.userId === userId,
    );
  }

  addFlashcards(
    userId: string,
    inputs: { front: string; back: string; sourceHref: string | null }[],
    today: string,
  ) {
    const db = this.read();
    let added = 0;
    let skipped = 0;
    for (const input of inputs.slice(0, 40)) {
      const front = input.front.trim().slice(0, 500);
      const back = input.back.trim().slice(0, 2000);
      if (!front || !back) {
        skipped += 1;
        continue;
      }
      const sourceHref = input.sourceHref?.startsWith("/")
        ? input.sourceHref.slice(0, 300)
        : null;
      const duplicate = db.flashcards.some(
        (card) =>
          card.userId === userId &&
          card.front === front &&
          card.sourceHref === sourceHref,
      );
      if (duplicate) {
        skipped += 1;
        continue;
      }
      const card: Flashcard = {
        id: this.id(),
        userId,
        front,
        back,
        sourceHref,
        ease: 2.5,
        intervalDays: 0,
        repetitions: 0,
        dueOn: today,
      };
      db.flashcards.push(card);
      added += 1;
    }
    if (added) this.write(db);
    return { added, skipped };
  }

  flashcardsFor(userId: string) {
    return this.read().flashcards.filter((card) => card.userId === userId);
  }

  reviewFlashcard(
    userId: string,
    cardId: string,
    grade: ReviewGrade,
    today: string,
    expectedRevision: number,
  ) {
    const db = this.read();
    const card = db.flashcards.find(
      (candidate) => candidate.id === cardId && candidate.userId === userId,
    );
    if (!card)
      return { error: "Card not found." as const, status: 404 as const };
    if ((card.revision ?? 0) !== expectedRevision)
      return {
        error:
          "This card was already reviewed. Close this review and reload your study desk." as const,
        status: 409 as const,
      };
    Object.assign(card, reviewCard(card, grade, today), {
      revision: expectedRevision + 1,
    });
    this.write(db);
    return { ok: true as const, card };
  }

  completeLesson(userId: string, lessonSlug: string) {
    const db = this.read();
    if (
      !db.progress.some(
        (row) => row.userId === userId && row.lessonSlug === lessonSlug,
      )
    ) {
      db.progress.push({
        userId,
        lessonSlug,
        completedAt: new Date().toISOString(),
      });
      this.write(db);
    }
  }

  progressFor(userId: string) {
    return this.read().progress.filter((row) => row.userId === userId);
  }

  recordPractice(
    userId: string,
    items: {
      questionId: string;
      topic: string;
      missed: boolean;
      questionVersion?: number;
      selectedIndex?: number | null;
    }[],
    at = new Date().toISOString(),
    attemptId?: string,
  ) {
    const db = this.read();
    // The owner lock in loadOperation serializes retries across app instances.
    // Receipts share the existing bounded retention of the last 80 item marks.
    if (attemptId) {
      const previous = db.practice.filter(
        (mark) => mark.userId === userId && mark.attemptId === attemptId,
      );
      if (previous.length) {
        const same =
          previous.length === items.length &&
          previous.every((mark) =>
            items.some(
              (item) =>
                item.questionId === mark.questionId &&
                item.questionVersion === mark.questionVersion &&
                item.selectedIndex === mark.selectedIndex &&
                item.missed === mark.missed &&
                item.topic === mark.topic,
            ),
          );
        return same
          ? { ok: true, duplicate: true }
          : {
              error:
                "This attempt was already saved with different answers. Start a new practice set.",
              status: 409,
            };
      }
    }
    for (const item of items.slice(0, 40)) {
      const questionId = item.questionId.trim().slice(0, 40);
      const topic = item.topic.trim().slice(0, 80);
      if (!questionId || !topic) continue;
      db.practice.push({
        userId,
        at,
        ...(attemptId ? { attemptId } : {}),
        ...(item.questionVersion !== undefined
          ? { questionVersion: item.questionVersion }
          : {}),
        ...(item.selectedIndex !== undefined
          ? { selectedIndex: item.selectedIndex }
          : {}),
        questionId,
        topic,
        missed: item.missed === true,
      });
    }
    const mine = db.practice.filter((mark) => mark.userId === userId);
    const extras = mine.length - 80;
    if (extras > 0) {
      const drop = new Set(mine.slice(0, extras).map((mark) => mark));
      db.practice = db.practice.filter(
        (mark) => mark.userId !== userId || !drop.has(mark),
      );
    }
    this.write(db);
    return { ok: true, duplicate: false };
  }

  latestMiss(userId: string) {
    const missed = this.read().practice.filter(
      (mark) => mark.userId === userId && mark.missed,
    );
    const latestAt = missed
      .map((mark) => mark.at)
      .sort()
      .at(-1);
    if (!latestAt) return null;
    const counts = new Map<string, number>();
    for (const mark of missed.filter((item) => item.at === latestAt)) {
      counts.set(mark.topic, (counts.get(mark.topic) ?? 0) + 1);
    }
    const topic = [...counts.entries()].sort(
      (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
    )[0]?.[0];
    return topic ? { topic, at: latestAt } : null;
  }

  createClassroom(ownerId: string, name: string) {
    const db = this.read();
    const classroom: Classroom = {
      id: this.id(),
      ownerId,
      name: name.slice(0, 120),
      code: newToken().slice(0, 8),
    };
    db.classrooms.push(classroom);
    this.write(db);
    return classroom;
  }

  joinClassroom(userId: string, code: string) {
    const db = this.read();
    const classroom = db.classrooms.find(
      (candidate) => candidate.code === code,
    );
    if (!classroom) return { error: "That class code was not found." as const };
    if (
      !db.enrollments.some(
        (row) => row.classroomId === classroom.id && row.userId === userId,
      )
    ) {
      db.enrollments.push({ classroomId: classroom.id, userId });
    }
    this.write(db);
    return { classroom };
  }

  createAssignment(
    ownerId: string,
    classroomId: string,
    title: string,
    href: string,
    dueOn: string | null,
  ) {
    const db = this.read();
    const classroom = db.classrooms.find(
      (candidate) =>
        candidate.id === classroomId && candidate.ownerId === ownerId,
    );
    if (!classroom) return { error: "You do not teach that class." as const };
    const assignment: Assignment = {
      id: this.id(),
      classroomId,
      title,
      href,
      dueOn,
    };
    db.assignments.push(assignment);
    this.write(db);
    return { assignment };
  }

  classroomsFor(userId: string) {
    const db = this.read();
    return db.classrooms.filter(
      (classroom) =>
        classroom.ownerId === userId ||
        db.enrollments.some(
          (row) => row.classroomId === classroom.id && row.userId === userId,
        ),
    );
  }

  assignmentsForClassroom(classroomId: string) {
    return this.read().assignments.filter(
      (assignment) => assignment.classroomId === classroomId,
    );
  }

  enrollmentsFor(classroomId: string) {
    return this.read().enrollments.filter(
      (row) => row.classroomId === classroomId,
    );
  }

  addInquiry(input: {
    organization: string;
    email: string;
    seats: number;
    note: string;
  }) {
    const db = this.read();
    const inquiry: Inquiry = {
      id: this.id(),
      ...input,
      at: new Date().toISOString(),
    };
    db.inquiries.push(inquiry);
    this.audit(db, null, "institution_inquiry", inquiry.id);
    this.write(db);
    return inquiry;
  }

  listInquiries() {
    return this.read().inquiries;
  }

  setExpense(category: string, cents: number, note: string, actual: boolean) {
    const db = this.read();
    db.expenses.push({ id: this.id(), category, cents, note, actual });
    this.write(db);
  }

  expenses() {
    return this.read().expenses;
  }

  audits() {
    return this.read().audits;
  }

  users() {
    return this.read().users.map(publicUser);
  }

  verifications() {
    return this.read().verifications.map((record) => ({
      id: record.id,
      userId: record.userId,
      method: record.method,
      status: record.status,
      enrollmentStart: record.enrollmentStart,
      enrollmentEnd: record.enrollmentEnd,
      evidenceHasDates: record.evidenceHasDates,
      reviewerId: record.reviewerId,
      decidedAt: record.decidedAt,
      deleteAfter: record.deleteAfter,
      ciphertextRemoved: record.ciphertextRemoved,
      fileKind: record.fileKind,
      createdAt: record.createdAt,
    }));
  }

  subscriptions() {
    return this.read().subscriptions;
  }
}

function publicUser(user: User) {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    mfaEnabled: user.mfaEnabled,
    createdAt: user.createdAt,
  };
}

export function encryptionReady() {
  return Boolean(process.env.APP_ENCRYPTION_KEY);
}
