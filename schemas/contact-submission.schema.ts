import { z } from 'zod'

export const baseContactSchema = z.object({
  name:      z.string().min(2, 'Name must be at least 2 characters').max(80),
  email:     z.string().email('Invalid email address'),
  phone:     z.string().optional(),
  packageId: z.string().optional(),
})

export const messageSchema = baseContactSchema.extend({
  mode:        z.literal('message'),
  messageBody: z.string().min(10, 'Message must be at least 10 characters').max(2000),
})

export const callSchema = baseContactSchema.extend({
  mode:          z.literal('call'),
  phone:         z.string().min(1, 'Phone is required').max(30),
  preferredDate: z.string().min(1, 'Please select a date'),
  preferredTime: z.string().min(1, 'Please select a time'),
  timezone:      z.string().optional(),
})

export const contactSubmissionSchema = z.discriminatedUnion('mode', [
  messageSchema,
  callSchema,
])

export type ContactSubmissionInput = z.infer<typeof contactSubmissionSchema>

export type ContactStatus =
  | 'new'
  | 'contacted'
  | 'converted'
  | 'rejected'
  | 'no_answer'
  | 'rescheduled'

export const contactUpdateSchema = z.object({
  status:          z.enum(['new', 'contacted', 'converted', 'rejected', 'no_answer', 'rescheduled']),
  adminNotes:      z.string().max(1000).optional(),
  rescheduledDate: z.string().optional(),
  rescheduledTime: z.string().optional(),
}).refine(
  (d) => d.status !== 'rescheduled' || !!d.rescheduledDate,
  { message: 'Rescheduled date required', path: ['rescheduledDate'] }
)

export interface ContactSubmission {
  id:               string
  mode:             'message' | 'call'
  name:             string
  email:            string
  phone?:           string
  messageBody?:     string
  packageId?:       string
  preferredDate?:   string
  preferredTime?:   string
  timezone?:        string
  status:           ContactStatus
  rescheduledDate?: string
  rescheduledTime?: string
  adminNotes?:      string
  assignedTo?:      string
  locale:           string
  submittedAt:      string
  updatedAt:        string
  updatedBy?:       string
}
