"use client"

import { format } from "date-fns"
import { Calendar, Loader2, MapPin, Trash2, Users } from "lucide-react"
import Link from "next/link"
import { motion } from "framer-motion"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Prisma } from "@prisma/client"
import { deleteEvent } from "@/actions/events"

type EventWithCount = Prisma.EventGetPayload<{
  include: { _count: { select: { attendees: true } } }
}>

interface EventCardProps {
  event: EventWithCount
  index: number
}

export function EventCard({ event, index }: EventCardProps) {
  const queryClient = useQueryClient()
  
  const { mutate: deleteEv, isPending: isDeleting } = useMutation({
    mutationFn: async (id: string) => {
      const res = await deleteEvent(id)
      if (!res.success) throw new Error(res.error as string)
      return id
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["events"] })
      const previousEvents = queryClient.getQueryData<EventWithCount[]>(["events"])
      
      queryClient.setQueryData<EventWithCount[]>(["events"], (old) => {
        return old?.filter((e) => e.id !== id)
      })

      return { previousEvents }
    },
    onError: (err, id, context) => {
       toast.error("Failed to delete event")
       queryClient.setQueryData(["events"], context?.previousEvents)
    },
    onSuccess: () => {
      toast.success("Event deleted")
      queryClient.invalidateQueries({ queryKey: ["events"] })
    }
  })

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
    >
      <Card className="h-full flex flex-col hover:shadow-lg transition-shadow duration-300 group">
        <CardHeader>
          <div className="flex justify-between items-start gap-2">
            <div>
              <CardTitle className="line-clamp-1 text-xl">{event.title}</CardTitle>
              <CardDescription className="flex items-center gap-1 mt-1">
                <Calendar className="h-3.5 w-3.5" />
                {format(new Date(event.date), "PPP p")}
              </CardDescription>
            </div>
            {event._count.attendees >= event.capacity ? (
              <Badge variant="destructive">Full</Badge>
            ) : (
              <Badge variant="secondary">Open</Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="flex-1">
          <p className="text-muted-foreground text-sm line-clamp-3 mb-4">
            {event.description}
          </p>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span className="truncate">{event.location}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
            <Users className="h-4 w-4" />
            <span>
              {event._count.attendees} / {event.capacity} Registered
            </span>
          </div>
        </CardContent>
        <CardFooter className="pt-2 gap-2">
          <Button asChild className="flex-1" variant="outline">
            <Link href={`/events/${event.id}`}>Manage</Link>
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            className="text-destructive hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={() => deleteEv(event.id)}
            disabled={isDeleting}
          >
             {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  )
}
