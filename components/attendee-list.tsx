"use client"

import { format } from "date-fns"
import { Trash2, User } from "lucide-react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { motion, AnimatePresence } from "framer-motion"

import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { removeAttendee } from "@/actions/attendees"
import { Prisma } from "@prisma/client"

interface AttendeeListProps {
  attendees: Prisma.AttendeeGetPayload<object>[]
  eventId: string
}

export function AttendeeList({ attendees, eventId }: AttendeeListProps) {
  const queryClient = useQueryClient()

  const { mutate: remove, isPending } = useMutation({
    mutationFn: async (attendeeId: string) => {
      const res = await removeAttendee(attendeeId, eventId)
      if (!res.success) throw new Error(res.error as string)
      return attendeeId
    },
    onMutate: async (attendeeId) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["event", eventId] })

      // Optimistically update
      const previousData = queryClient.getQueryData(["event", eventId])

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      queryClient.setQueryData(["event", eventId], (old: any) => {
        if (!old) return old
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return {
          ...old,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          attendees: old.attendees.filter((a: any) => a.id !== attendeeId),
          _count: {
            ...old._count,
            attendees: old._count.attendees - 1 // simplistic count update
          }
        }
      })

      return { previousData }
    },
    onError: (err, newTodo, context) => {
      queryClient.setQueryData(["event", eventId], context?.previousData)
      toast.error("Failed to remove attendee")
    },
    onSuccess: () => {
      toast.success("Attendee removed")
      queryClient.invalidateQueries({ queryKey: ["event", eventId] })
    },
  })

  if (attendees.length === 0) {
    return (
      <div className="text-center py-10 text-muted-foreground border rounded-lg bg-slate-50 dark:bg-slate-900/50">
        No attendees registered yet.
      </div>
    )
  }

  return (
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[50px]"></TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Registered At</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <AnimatePresence>
            {attendees.map((attendee) => (
              <motion.tr
                key={attendee.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, height: 0 }}
                layout
                className="group border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted"
              // Adding HTML table row requirement manually since motion.tr renders a 'tr'
              >
                <TableCell>
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    <User className="h-4 w-4" />
                  </div>
                </TableCell>
                <TableCell className="font-medium">{attendee.name}</TableCell>
                <TableCell>{attendee.email}</TableCell>
                <TableCell>{format(new Date(attendee.registeredAt), "PPP")}</TableCell>
                <TableCell className="text-right">
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        disabled={isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will permanently remove <strong>{attendee.name}</strong> from the guest list. A cancellation email will be sent.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => remove(attendee.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          {isPending ? "Removing..." : "Remove"}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </TableCell>
              </motion.tr>
            ))}
          </AnimatePresence>
        </TableBody>
      </Table>
    </div>
  )
}
