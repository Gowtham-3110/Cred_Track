'use client';

import { useState, useEffect } from 'react';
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { achievements as allAchievements, students } from '@/lib/data';
import type { Achievement } from '@/lib/data';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Check, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function VerifyPage() {
  const [achievements, setAchievements] = useState<Achievement[]>(allAchievements);
  const pendingAchievements = achievements.filter((a) => a.status === 'Pending');
  
  const { toast } = useToast();

  const handleVerification = (achievementId: string, newStatus: 'Verified' | 'Rejected') => {
    // In a real app, this would be an API call.
    const achievementIndex = allAchievements.findIndex(a => a.id === achievementId);
    if (achievementIndex !== -1) {
      allAchievements[achievementIndex].status = newStatus;
      if (newStatus === 'Verified') {
        allAchievements[achievementIndex].verifiedDate = new Date().toISOString();
        allAchievements[achievementIndex].verifiedBy = 'f1'; // Mock faculty user
      }
      setAchievements([...allAchievements]);
    }
    
    toast({
      title: `Achievement ${newStatus}`,
      description: `The submission has been marked as ${newStatus.toLowerCase()}.`,
    });
  };

  return (
    <div className="grid flex-1 items-start gap-4">
      <div className="grid gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Verification Queue</h1>
        <p className="text-muted-foreground">Review and verify student achievement submissions.</p>
      </div>
      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Achievement</TableHead>
                <TableHead className="hidden sm:table-cell">Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pendingAchievements.length > 0 ? (
                pendingAchievements.map((achievement) => {
                  const student = students.find((s) => s.id === achievement.studentId);
                  return (
                    <TableRow key={achievement.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="hidden h-9 w-9 sm:flex">
                            <AvatarImage src={student?.avatar.imageUrl} alt={student?.name} />
                            <AvatarFallback>{student?.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div className="font-medium">{student?.name}</div>
                        </div>
                      </TableCell>
                      <TableCell>{achievement.title}</TableCell>
                      <TableCell className="hidden sm:table-cell">
                        {new Date(achievement.date).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button size="icon" variant="outline" className="h-8 w-8 mr-2">
                              <Check className="h-4 w-4" />
                              <span className="sr-only">Approve</span>
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Approve this achievement?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will mark the achievement as verified and add it to the student's permanent record. This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleVerification(achievement.id, 'Verified')}>
                                Approve
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button size="icon" variant="destructive" className="h-8 w-8">
                                <X className="h-4 w-4" />
                                <span className="sr-only">Reject</span>
                            </Button>
                          </AlertDialogTrigger>
                           <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Reject this achievement?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will mark the achievement as rejected. The student will be notified. This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => handleVerification(achievement.id, 'Rejected')}>
                                Reject
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center">
                    No pending submissions. The queue is clear!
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
