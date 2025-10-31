'use client';

import { useState } from 'react';
import {
  File,
  PlusCircle,
} from 'lucide-react';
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
import { achievements as allAchievements, studentUser } from '@/lib/data';
import type { Achievement } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';

export default function AchievementsPage() {
  const [achievements, setAchievements] = useState<Achievement[]>(allAchievements);
  const userAchievements = achievements.filter((a) => a.studentId === studentUser.id);


  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const { toast } = useToast();

  const handleAddAchievement = (newAchievementData: Omit<Achievement, 'id' | 'studentId' | 'status'>) => {
    const newAchievement: Achievement = {
      id: `a${achievements.length + 1}`,
      studentId: studentUser.id,
      status: 'Pending',
      ...newAchievementData,
    };
    
    // In a real app, this would be an API call.
    // For now, we'll update the mock data source directly.
    allAchievements.unshift(newAchievement);
    setAchievements([...allAchievements]);

    setIsSheetOpen(false);
    toast({
      title: 'Achievement Uploaded',
      description: `"${newAchievement.title}" has been submitted for verification.`,
    });
  };
  
  const getStatusVariant = (status: Achievement['status']) => {
    switch (status) {
      case 'Verified':
        return 'default';
      case 'Pending':
        return 'secondary';
      case 'Rejected':
        return 'destructive';
      default:
        return 'outline';
    }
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
                  Upload Achievement
                </span>
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Upload Achievement</SheetTitle>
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
            <CardTitle>Submissions</CardTitle>
            <CardDescription>A list of all your achievement submissions.</CardDescription>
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
              {userAchievements.map((achievement) => (
                <TableRow key={achievement.id}>
                  <TableCell className="font-medium">{achievement.title}</TableCell>
                  <TableCell>{achievement.category}</TableCell>
                  <TableCell className="hidden md:table-cell">
                    {new Date(achievement.date).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusVariant(achievement.status)}>
                      {achievement.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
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
