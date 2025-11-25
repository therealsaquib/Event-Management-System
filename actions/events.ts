"use server"

import prisma from "@/lib/db"
import { eventSchema, EventFormValues } from "@/lib/schemas"
import { revalidatePath } from "next/cache"

export async function createEvent(data: EventFormValues) {
  const result = eventSchema.safeParse(data)

  if (!result.success) {
    return { success: false, error: result.error.flatten() }
  }

  try {
    const event = await prisma.event.create({
      data: result.data,
    })
    revalidatePath("/")
    return { success: true, data: event }
  } catch (error) {
    return { success: false, error: "Failed to create event" }
  }
}

export async function getEvents() {
  try {
    const events = await prisma.event.findMany({
      orderBy: { date: "asc" },
      include: {
        _count: {
          select: { attendees: true },
        },
      },
    })
    return { success: true, data: events }
  } catch (error) {
    return { success: false, error: "Failed to fetch events" }
  }
}

export async function deleteEvent(id: string) {
  try {
    await prisma.event.delete({ where: { id } })
    revalidatePath("/")
    return { success: true }
  } catch (error) {
    return { success: false, error: "Failed to delete event" }
  }
}

export async function getEventById(id: string) {
  try {
    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        attendees: {
          orderBy: { registeredAt: "desc" },
        },
      },
    })
    return { success: true, data: event }
  } catch (error) {
      return { success: false, error: "Failed to fetch event" }
  }
}
