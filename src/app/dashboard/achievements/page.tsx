'use client';

import { useState } from 'react';
import { PlusCircle, CheckCircle, Clock, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useCollection, useUser, useFirestore, addDocumentNonBlocking, useMemoFirebase } from '@/firebase';
import { collection, orderBy, query } from 'firebase/firestore';
import type { Achievement } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

const StatusBadge = ({ status }: { status: Achievement['status'] }) => {
    switch (status) {
        case 'Approved':
            return (
                <Badge variant="default" className="bg-green-500 hover:bg-green-600">
                    <CheckCircle className="mr-1 h-3 w-3" />
                    Approved
                </Badge>
            );
        case 'Pending':
            return (
                <Badge variant="secondary">
                    <Clock className="mr-1 h-3 w-3" />
                    Pending
                </Badge>
            );
        case 'Rejected':
            return (
                <Badge variant="destructive">
                    <XCircle className="mr-1 h-3 w-3" />
                    Rejected
                </Badge>
            );
        default:
            return <Badge variant="outline">Unknown</Badge>;
    }
};

export default function AchievementsPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const { toast } = useToast();

  const achievementsQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, 'users', user.uid, 'achievements'), orderBy('uploadDate', 'desc')) : null
  , [firestore, user]);

  const { data: achievements, isLoading } = useCollection<Achievement>(achievementsQuery);

  const handleAddAchievement = async (newAchievementData: Omit<Achievement, 'id' | 'studentId' | 'uploadDate' | 'status'>) => {
    if (!user) return;

    const newAchievement: Omit<Achievement, 'id'> = {
      studentId: user.uid,
      uploadDate: new Date().toISOString(),
      status: 'Pending',
      ...newAchievementData,
    };
    
    const achievementsCollection = collection(firestore, 'users', user.uid, 'achievements');
    addDocumentNonBlocking(achievementsCollection, newAchievement);

    setIsSheetOpen(false);
    toast({
      title: 'Achievement Submitted',
      description: `"${newAchievement.title}" has been submitted for verification.`,
    });
  };

  return (
    <div className="grid flex-1 items-start gap-4">
      <div className="flex items-center justify-between">
          <div className="grid gap-2">
            <h1 className="text-3xl font-bold tracking-tight">My Achievements</h1>
            <p className="text-muted-foreground">View and manage your submitted achievements.</p>
          </div>
        <div className="ml-auto flex items-center gap-2">
          <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
            <SheetTrigger asChild>
              <Button size="sm" className="h-8 gap-1">
                <PlusCircle className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                  Add Achievement
                </span>
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Add Achievement</SheetTitle>
                <SheetDescription>
                  Fill in the details of your achievement and upload any supporting evidence.
                </SheetDescription>
              </SheetHeader>
              <AchievementForm onSubmit={handleAddAchievement} />
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <Card>
        <CardHeader>
            <CardTitle>My Submissions</CardTitle>
            <CardDescription>A list of all your achievements and their verification status.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Achievement</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="hidden md:table-cell">Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && (
                <>
                  <TableRow>
                    <TableCell colSpan={4}><Skeleton className="h-6 w-full" /></TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell colSpan={4}><Skeleton className="h-6 w-full" /></TableCell>
                  </TableRow>
                </>
              )}
              {!isLoading && achievements?.map((achievement) => (
                <TableRow key={achievement.id}>
                  <TableCell className="font-medium">{achievement.title}</TableCell>
                  <TableCell>{achievement.category}</TableCell>
                  <TableCell className="hidden md:table-cell">
                    {new Date(achievement.date).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={achievement.status} />
                  </TableCell>
                </TableRow>
              ))}
              {!isLoading && achievements?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center">
                    You haven't added any achievements yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function AchievementForm({ onSubmit }: { onSubmit: (data: any) => void }) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());
    onSubmit({
        title: data.title,
        category: data.category,
        date: data.date,
        description: data.description,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 py-4">
      <div className="grid gap-3">
        <Label htmlFor="title">Title</Label>
        <Input id="title" name="title" type="text" className="w-full" placeholder="e.g., Dean's List Fall 2023" required />
      </div>
      <div className="grid gap-3">
        <Label htmlFor="category">Category</Label>
        <Select name="category" required defaultValue="Academic">
          <SelectTrigger>
            <SelectValue placeholder="Select a category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Academic">Academic</SelectItem>
            <SelectItem value="Arts">Arts</SelectItem>
            <SelectItem value="Sports">Sports</SelectItem>
            <SelectItem value="Community Service">Community Service</SelectItem>
            <SelectItem value="Leadership">Leadership</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-3">
        <Label htmlFor="date">Date of Achievement</Label>
        <Input id="date" name="date" type="date" required />
      </div>
      <div className="grid gap-3">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          name="description"
          placeholder="Briefly describe the achievement."
          className="min-h-32"
          required
        />
      </div>
      <div className="grid gap-3">
        <Label htmlFor="evidence">Evidence (PDF, JPG, PNG)</Label>
        <Input id="evidence" name="evidence" type="file" />
      </div>
      <Button type="submit" className="mt-4">Submit for Verification</Button>
    </form>
  );
}
