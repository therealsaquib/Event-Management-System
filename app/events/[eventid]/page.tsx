"use client"

import { useQuery } from "@tanstack/react-query"
import { useParams, useRouter } from "next/navigation"
import { format } from "date-fns"
import { ArrowLeft, Calendar, MapPin, Users } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { getEventById } from "@/actions/events"
import { AttendeeList } from "@/components/attendee-list"
import { RegisterAttendeeDialog } from "@/components/register-attendee-dialog"

export default function EventPage() {
  const params = useParams()
  const router = useRouter()
  const eventId = params.eventid as string

  const { data: event, isLoading, isError } = useQuery({
    queryKey: ["event", eventId],
    queryFn: async () => {
      const res = await getEventById(eventId)
      if (!res.success) throw new Error(res.error as string)
      return res.data
    },
  })

  if (isLoading) {
    return (
      <main className="container mx-auto py-10 px-4">
        <div className="mb-6">
          <Skeleton className="h-4 w-20 mb-2" />
        </div>
        <div className="flex justify-between items-start mb-8">
          <div className="space-y-2">
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-4 w-48" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
        <Skeleton className="h-64 w-full" />
      </main>
    )
  }

  if (isError || !event) {
    return (
      <main className="container mx-auto py-10 px-4 text-center">
        <h1 className="text-2xl font-bold text-destructive">Event not found</h1>
        <Button variant="link" onClick={() => router.push("/")}>
          Return to Dashboard
        </Button>
      </main>
    )
  }

  const isFull = event.attendees.length >= event.capacity

  return (
    <main className="container mx-auto py-10 px-4">
      <Button 
        variant="ghost" 
        className="mb-6 pl-0 hover:pl-2 transition-all gap-2" 
        onClick={() => router.push("/")}
      >
        <ArrowLeft className="h-4 w-4" /> Back to Dashboard
      </Button>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 border-b pb-8">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">{event.title}</h1>
          <div className="flex flex-wrap gap-4 text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              <span>{format(new Date(event.date), "PPP p")}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4" />
              <span>{event.location}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Users className="h-4 w-4" />
              <span>{event.attendees.length} / {event.capacity} Capacity</span>
            </div>
          </div>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl leading-relaxed">
            {event.description}
          </p>
        </div>

        <div className="flex flex-col gap-2 min-w-[200px]">
          <RegisterAttendeeDialog eventId={event.id} eventTitle={event.title} />
          {isFull && (
             <p className="text-xs text-center text-destructive font-medium mt-1">
               Event is currently full
             </p>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold tracking-tight">Guest List</h2>
          <span className="text-sm text-muted-foreground">
            {event.attendees.length} registered
          </span>
        </div>
        
        <AttendeeList attendees={event.attendees} eventId={event.id} />
      </div>
    </main>
  )
}
