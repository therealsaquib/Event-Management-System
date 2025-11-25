"use client"

import { useQuery } from "@tanstack/react-query"
import { getEvents } from "@/actions/events"
import { CreateEventDialog } from "@/components/create-event-dialog"
import { EventCard } from "@/components/event-card"
import { EventCardSkeleton } from "@/components/event-card-skeleton"
import { CalendarDays } from "lucide-react"

export default function Home() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["events"],
    queryFn: async () => {
      const res = await getEvents()
      if (!res.success) throw new Error(res.error as string)
      return res.data
    },
  })

  return (
    <main className="container mx-auto py-10 px-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <CalendarDays className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Event Dashboard</h1>
            <p className="text-muted-foreground">Manage your events and registrations.</p>
          </div>
        </div>
        <CreateEventDialog />
      </div>

      {isError && (
        <div className="p-8 text-center text-red-500 bg-red-50 rounded-lg border border-red-200">
          Failed to load events. Please try again.
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <EventCardSkeleton key={i} />
          ))}
        </div>
      ) : data && data.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.map((event, index) => (
            <EventCard key={event.id} event={event} index={index} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed rounded-xl bg-slate-50 dark:bg-slate-900/50">
          <CalendarDays className="h-10 w-10 text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold">No events found</h2>
          <p className="text-muted-foreground max-w-sm mt-2 mb-6">
            Get started by creating your first event to manage attendees.
          </p>
          <CreateEventDialog />
        </div>
      )}
    </main>
  );
}
