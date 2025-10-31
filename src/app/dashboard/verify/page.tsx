'use client';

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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useCollection, updateDocumentNonBlocking, useMemoFirebase, useDoc } from '@/firebase';
import type { Achievement, Student } from '@/lib/data';
import { collectionGroup, query, where, doc, getDoc, DocumentReference } from 'firebase/firestore';
import { Check, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';


function StudentAvatar({ studentId }: { studentId: string }) {
  const firestore = useFirestore();
  const studentRef = useMemoFirebase(() => doc(firestore, 'users', studentId), [firestore, studentId]);
  const { data: student, isLoading } = useDoc<Student>(studentRef);

  if (isLoading) return <Skeleton className="h-9 w-9 rounded-full" />;

  return (
    <div className="flex items-center gap-3">
      <Avatar className="hidden h-9 w-9 sm:flex">
        {/* Assuming student data has avatar URL and name */}
        <AvatarImage src={student?.avatar?.imageUrl} alt={student?.name} />
        <AvatarFallback>{student?.name?.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="font-medium">{student?.name}</div>
    </div>
  );
}


export default function VerifyPage() {
  const firestore = useFirestore();
  const { toast } = useToast();

  const pendingQuery = useMemoFirebase(() => 
    query(collectionGroup(firestore, 'achievements'), where('verificationStatus', '==', 'pending'))
  , [firestore]);
  const { data: pendingAchievements, isLoading } = useCollection<Achievement>(pendingQuery);


  const handleVerification = (achievement: Achievement, newStatus: 'verified' | 'rejected') => {
    if (!achievement.studentId) {
      toast({ variant: 'destructive', title: 'Error', description: 'Student ID is missing.' });
      return;
    }
    
    const achievementRef = doc(firestore, 'users', achievement.studentId, 'achievements', achievement.id);
    
    updateDocumentNonBlocking(achievementRef, {
      verificationStatus: newStatus,
    });
    
    toast({
      title: `Achievement ${newStatus}`,
      description: `The submission has been marked as ${newStatus}.`,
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
              {isLoading && (
                  <>
                    <TableRow>
                      <TableCell colSpan={4}><Skeleton className="h-8 w-full" /></TableCell>
                    </TableRow>
                     <TableRow>
                      <TableCell colSpan={4}><Skeleton className="h-8 w-full" /></TableCell>
                    </TableRow>
                  </>
              )}
              {!isLoading && pendingAchievements && pendingAchievements.length > 0 ? (
                pendingAchievements.map((achievement) => (
                  <TableRow key={achievement.id}>
                    <TableCell>
                      <StudentAvatar studentId={achievement.studentId} />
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
                            <AlertDialogAction onClick={() => handleVerification(achievement, 'verified')}>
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
                            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => handleVerification(achievement, 'rejected')}>
                              Reject
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))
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
