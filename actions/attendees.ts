"use server"

import prisma from "@/lib/db"
import { attendeeSchema, AttendeeFormValues } from "@/lib/schemas"
import { revalidatePath } from "next/cache"
import { sendEmail } from "@/lib/email"

export async function registerAttendee(data: AttendeeFormValues) {
  const result = attendeeSchema.safeParse(data)

  if (!result.success) {
    return { success: false, error: result.error.flatten() }
  }

  try {
    // Check capacity
    const event = await prisma.event.findUnique({
      where: { id: data.eventId },
      include: {
        _count: {
          select: { attendees: true },
        },
      },
    })

    if (!event) return { success: false, error: "Event not found" }

    if (event._count.attendees >= event.capacity) {
      return { success: false, error: "Event is full" }
    }

    // Check if already registered
    const existing = await prisma.attendee.findUnique({
      where: {
        email_eventId: {
          email: data.email,
          eventId: data.eventId,
        },
      },
    })

    if (existing) {
      return { success: false, error: "This email is already registered for this event" }
    }

    const attendee = await prisma.attendee.create({
      data: result.data,
      include: { event: true }
    })

    // Send confirmation email
    await sendEmail(
      attendee.email,
      `Registration Confirmed: ${attendee.event.title}`,
      `<p>Hi ${attendee.name},</p><p>You have successfully registered for <strong>${attendee.event.title}</strong>.</p>`
    )

    revalidatePath(`/events/${data.eventId}`)
    revalidatePath("/")
    return { success: true, data: attendee }
  } catch (error) {
    return { success: false, error: "Failed to register attendee" }
  }
}

export async function removeAttendee(attendeeId: string, eventId: string) {
  try {
    const attendee = await prisma.attendee.findUnique({
      where: { id: attendeeId },
      include: { event: true } // Need event details for email
    })

    if (!attendee) {
      return { success: false, error: "Attendee not found" }
    }

    await prisma.attendee.delete({ where: { id: attendeeId } })

    // Send cancellation email
    await sendEmail(
      attendee.email,
      `Registration Cancelled: ${attendee.event.title}`,
      `<p>Hi ${attendee.name},</p><p>Your registration for <strong>${attendee.event.title}</strong> has been cancelled.</p>`
    )

    revalidatePath(`/events/${eventId}`)
    revalidatePath("/")
    return { success: true }
  } catch (error) {
    return { success: false, error: "Failed to remove attendee" }
  }
}
