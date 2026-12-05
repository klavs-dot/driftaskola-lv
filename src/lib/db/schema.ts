import {
  pgTable,
  pgEnum,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  date,
} from 'drizzle-orm/pg-core';

/* ------------------------------------------------------------------ */
/* Enums                                                              */
/* ------------------------------------------------------------------ */

export const registrationTypeEnum = pgEnum('registration_type', ['car', 'visitor']);
export const registrationStatusEnum = pgEnum('registration_status', [
  'pending',
  'paid',
  'cancelled',
]);
export const memberTypeEnum = pgEnum('member_type', ['fiziska', 'juridiska']);
export const memberStatusEnum = pgEnum('member_status', [
  'pending',
  'active',
  'supporter',
  'rejected',
]);
export const paymentStatusEnum = pgEnum('payment_status', [
  'pending',
  'paid',
  'failed',
  'cancelled',
]);
export const invoiceStatusEnum = pgEnum('invoice_status', [
  'draft',
  'issued',
  'paid',
  'cancelled',
]);

/* ------------------------------------------------------------------ */
/* Treniņu datumi (training events)                                  */
/* ------------------------------------------------------------------ */

export const trainingEvents = pgTable('training_events', {
  id: uuid('id').primaryKey().defaultRandom(),
  label: text('label').notNull(),
  eventDate: date('event_date'),
  timeText: text('time_text'),
  location: text('location'),
  capacity: integer('capacity'),
  published: boolean('published').default(true).notNull(),
  // When the training ends. After this moment the date disappears from the
  // public signup form ("Nākošais treniņš tiks izziņots drīzumā").
  endsAt: timestamp('ends_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

/* ------------------------------------------------------------------ */
/* Biedri / biedru pieteikumi (members)                              */
/* ------------------------------------------------------------------ */

export const members = pgTable('members', {
  id: uuid('id').primaryKey().defaultRandom(),
  type: memberTypeEnum('type').default('fiziska').notNull(),
  fullName: text('full_name').notNull(),
  email: text('email'),
  phone: text('phone'),
  personalCode: text('personal_code'),
  declaredAddress: text('declared_address'),
  orgName: text('org_name'),
  regNumber: text('reg_number'),
  legalAddress: text('legal_address'),
  repName: text('rep_name'),
  repPersonalCode: text('rep_personal_code'),
  status: memberStatusEnum('status').default('pending').notNull(),
  publicityConsent: boolean('publicity_consent').default(false).notNull(),
  // How the member's name is shown in the public "Atbalsta biedri" list once
  // approved/paid: 'publicet' = full name, 'cenzet' = censored (first 2 letters
  // + asterisks). Defaults to the privacy-preserving option.
  publicityMode: text('publicity_mode').default('cenzet').notNull(),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

/* ------------------------------------------------------------------ */
/* Treniņu pieteikumi (registrations)                                */
/* ------------------------------------------------------------------ */

export const registrations = pgTable('registrations', {
  id: uuid('id').primaryKey().defaultRandom(),
  type: registrationTypeEnum('type').notNull(),
  eventId: uuid('event_id').references(() => trainingEvents.id),
  eventLabel: text('event_label'),
  driverName: text('driver_name'),
  carModel: text('car_model'),
  email: text('email').notNull(),
  phone: text('phone'),
  isMemberClaimed: boolean('is_member_claimed').default(false).notNull(),
  basePriceCents: integer('base_price_cents').default(0).notNull(),
  visitorCount: integer('visitor_count').default(0).notNull(),
  totalCents: integer('total_cents').default(0).notNull(),
  status: registrationStatusEnum('status').default('pending').notNull(),
  consentRules: boolean('consent_rules').default(false).notNull(),
  consentData: boolean('consent_data').default(false).notNull(),
  // QR ticket: unguessable token (encoded in the QR) + event-day check-in stamp.
  ticketToken: text('ticket_token').unique(),
  checkedInAt: timestamp('checked_in_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

/* ------------------------------------------------------------------ */
/* Līdzbraucēji, kas piesaistīti pieteikumam (participants)          */
/* ------------------------------------------------------------------ */

export const participants = pgTable('participants', {
  id: uuid('id').primaryKey().defaultRandom(),
  registrationId: uuid('registration_id')
    .notNull()
    .references(() => registrations.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

/* ------------------------------------------------------------------ */
/* Ziedojumi (donations)                                              */
/* ------------------------------------------------------------------ */

export const donations = pgTable('donations', {
  id: uuid('id').primaryKey().defaultRandom(),
  amountCents: integer('amount_cents').notNull(),
  donorName: text('donor_name'),
  email: text('email'),
  // Optional free-text message / dedication / wishes from the donor.
  message: text('message'),
  status: paymentStatusEnum('status').default('pending').notNull(),
  provider: text('provider').default('seb').notNull(),
  providerPurchaseId: text('provider_purchase_id'),
  checkoutUrl: text('checkout_url'),
  paidAt: timestamp('paid_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

/* ------------------------------------------------------------------ */
/* Maksājumi (payments — SEB / EveryPay)                              */
/* ------------------------------------------------------------------ */

export const payments = pgTable('payments', {
  id: uuid('id').primaryKey().defaultRandom(),
  registrationId: uuid('registration_id').references(() => registrations.id),
  memberId: uuid('member_id').references(() => members.id),
  donationId: uuid('donation_id').references(() => donations.id),
  provider: text('provider').default('seb').notNull(),
  providerPurchaseId: text('provider_purchase_id'),
  amountCents: integer('amount_cents').notNull(),
  currency: text('currency').default('EUR').notNull(),
  status: paymentStatusEnum('status').default('pending').notNull(),
  reference: text('reference'),
  checkoutUrl: text('checkout_url'),
  paidAt: timestamp('paid_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

/* ------------------------------------------------------------------ */
/* Rēķini (invoices)                                                  */
/* ------------------------------------------------------------------ */

export const invoices = pgTable('invoices', {
  id: uuid('id').primaryKey().defaultRandom(),
  number: text('number').notNull().unique(),
  registrationId: uuid('registration_id').references(() => registrations.id),
  memberId: uuid('member_id').references(() => members.id),
  donationId: uuid('donation_id').references(() => donations.id),
  paymentId: uuid('payment_id').references(() => payments.id),
  recipientName: text('recipient_name'),
  recipientEmail: text('recipient_email'),
  amountCents: integer('amount_cents').notNull(),
  currency: text('currency').default('EUR').notNull(),
  status: invoiceStatusEnum('status').default('draft').notNull(),
  pdfUrl: text('pdf_url'),
  issuedAt: timestamp('issued_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

/* ------------------------------------------------------------------ */
/* Inferred types                                                     */
/* ------------------------------------------------------------------ */

export type TrainingEvent = typeof trainingEvents.$inferSelect;
export type NewTrainingEvent = typeof trainingEvents.$inferInsert;
export type Member = typeof members.$inferSelect;
export type NewMember = typeof members.$inferInsert;
export type Registration = typeof registrations.$inferSelect;
export type NewRegistration = typeof registrations.$inferInsert;
export type Participant = typeof participants.$inferSelect;
export type NewParticipant = typeof participants.$inferInsert;
export type Payment = typeof payments.$inferSelect;
export type NewPayment = typeof payments.$inferInsert;
export type Invoice = typeof invoices.$inferSelect;
export type NewInvoice = typeof invoices.$inferInsert;
export type Donation = typeof donations.$inferSelect;
export type NewDonation = typeof donations.$inferInsert;
