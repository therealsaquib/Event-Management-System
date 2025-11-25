import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"

export function EventCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="gap-2">
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-4 w-1/3" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-20 w-full" />
      </CardContent>
      <CardFooter className="justify-between">
        <Skeleton className="h-4 w-1/4" />
        <Skeleton className="h-9 w-24" />
      </CardFooter>
    </Card>
  )
}
