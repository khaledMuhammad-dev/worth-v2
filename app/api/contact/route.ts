import { type NextRequest, NextResponse } from 'next/server'
import { FieldValue } from 'firebase-admin/firestore'
import { adminDb } from '@/lib/firebase/admin'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { sanitizeObject } from '@/lib/utils/sanitize'
import { contactSubmissionSchema } from '@/schemas/contact-submission.schema'

function omitUndefined<T extends Record<string, unknown>>(obj: T): T {
  return Object.fromEntries(
    Object.entries(obj).filter(([, value]) => value !== undefined)
  ) as T
}

function buildSubmissionFields(data: ReturnType<typeof contactSubmissionSchema.parse>) {
  const email = data.email.toLowerCase().trim()
  const base = {
    mode:  data.mode,
    name:  data.name.trim(),
    email,
    ...(data.packageId?.trim() ? { packageId: data.packageId.trim() } : {}),
    ...(data.phone?.trim() ? { phone: data.phone.trim() } : {}),
  }

  if (data.mode === 'message') {
    return {
      ...base,
      messageBody: data.messageBody.trim(),
    }
  }

  return {
    ...base,
    phone:         data.phone.trim(),
    preferredDate: data.preferredDate,
    preferredTime: data.preferredTime,
    ...(data.timezone?.trim() ? { timezone: data.timezone.trim() } : {}),
  }
}

function buildUpdateFields(data: ReturnType<typeof contactSubmissionSchema.parse>) {
  const email = data.email.toLowerCase().trim()
  const base = {
    mode:      data.mode,
    name:      data.name.trim(),
    email,
    packageId: data.packageId?.trim() || FieldValue.delete(),
    phone:     data.phone?.trim() || FieldValue.delete(),
  }

  if (data.mode === 'message') {
    return {
      ...base,
      messageBody:   data.messageBody.trim(),
      preferredDate: FieldValue.delete(),
      preferredTime: FieldValue.delete(),
      timezone:      FieldValue.delete(),
    }
  }

  return {
    ...base,
    phone:         data.phone.trim(),
    preferredDate: data.preferredDate,
    preferredTime: data.preferredTime,
    timezone:      data.timezone?.trim() || FieldValue.delete(),
    messageBody:   FieldValue.delete(),
  }
}

import { sendAdminNotification } from '@/lib/fcm/admin'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const locale = (body.locale as string) ?? 'en'
    const parsed = contactSubmissionSchema.safeParse(sanitizeObject(body))
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 })
    }

    const now = new Date().toISOString()
    const email = parsed.data.email.toLowerCase().trim()

    const existing = await adminDb
      .collection(COLLECTIONS.CONTACTS)
      .where('email', '==', email)
      .limit(1)
      .get()

    const isCall = parsed.data.mode === 'call'
    let contactId: string

    if (!existing.empty) {
      const doc = existing.docs[0]
      contactId = doc.id
      await doc.ref.update({
        ...buildUpdateFields(parsed.data),
        locale,
        updatedAt: now,
      })
    } else {
      const createData = omitUndefined({
        ...buildSubmissionFields(parsed.data),
        status:      'new' as const,
        locale,
        submittedAt: now,
        updatedAt:   now,
      })

      const ref = await adminDb.collection(COLLECTIONS.CONTACTS).add(createData)
      contactId = ref.id
    }

    await sendAdminNotification({
      type:       isCall ? 'booking' : 'contact',
      resourceId: contactId,
      title:      isCall ? '📞 New Call Booking' : '📧 New Message Received',
      body: isCall
        ? `${parsed.data.name} booked a call for ${parsed.data.mode === 'call' ? parsed.data.preferredDate : ''} at ${parsed.data.mode === 'call' ? parsed.data.preferredTime : ''}`
        : `${parsed.data.name} sent a message${parsed.data.packageId ? ` about ${parsed.data.packageId}` : ''}`,
      data: {
        contactId,
        name:  parsed.data.name,
        email: parsed.data.email,
        mode:  parsed.data.mode,
      },
    })

    return NextResponse.json({
      success: true,
      id:      contactId,
      updated: !existing.empty,
    })
  } catch {
    return NextResponse.json({ error: 'Failed to submit contact form' }, { status: 500 })
  }
}
