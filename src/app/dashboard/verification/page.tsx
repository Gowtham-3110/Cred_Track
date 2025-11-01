'use client';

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
  useCollection,
  useFirestore,
  useMemoFirebase,
  updateDocumentNonBlocking,
  useUser,
  useDoc,
} from '@/firebase';
import {
  collectionGroup,
  query,
  where,
  doc,
  collection,
} from 'firebase/firestore';
import type { Achievement, Student } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function VerificationPage() {
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();

  const facultyRoleRef = useMemoFirebase(
    () => (user ? doc(firestore, 'roles_faculty', user.uid) : null),
    [firestore, user]
  );
  const { data: facultyRole, isLoading: isRoleLoading } = useDoc(facultyRoleRef);
  const isFaculty = !!facultyRole;
  const areRolesLoading = isUserLoading || isRoleLoading;

  // Redirect if not a faculty member once loading is complete
  useEffect(() => {
    if (!areRolesLoading && !isFaculty) {
      router.push('/dashboard');
    }
  }, [areRolesLoading, isFaculty, router]);

  // Query for pending achievements - CRITICAL: waits for faculty role confirmation
  const pendingAchievementsQuery = useMemoFirebase(() => {
    if (areRolesLoading || !isFaculty) return null; // Do not query until role is confirmed
    return query(
      collectionGroup(firestore, 'achievements'),
      where('status', '==', 'Pending')
    );
  }, [firestore, areRolesLoading, isFaculty]);

  // Query for all users to get student names - CRITICAL: waits for faculty role confirmation
  const usersQuery = useMemoFirebase(() => {
    if (areRolesLoading || !isFaculty) return null; // Do not query until role is confirmed
    return collection(firestore, 'users');
  }, [firestore, areRolesLoading, isFaculty]);

  const { data: achievements, isLoading: loadingAchievements } =
    useCollection<Achievement>(pendingAchievementsQuery);
  const { data: students, isLoading: loadingStudents } =
    useCollection<Student>(usersQuery);

  const isLoading = areRolesLoading || loadingAchievements || loadingStudents;

  const handleUpdateStatus = (
    achievement: Achievement,
    status: 'Approved' | 'Rejected'
  ) => {
    if (!user) return;
    const achievementRef = doc(
      firestore,
      'users',
      achievement.studentId,
      'achievements',
      achievement.id
    );
    updateDocumentNonBlocking(achievementRef, { status });

    toast({
      title: `Achievement ${status}`,
      description: `"${achievement.title}" has been ${status.toLowerCase()}.`,
    });
  };
  
  if (areRolesLoading) {
      return (
          <>
            <div className="grid flex-1 items-start gap-4">
                <Skeleton className="h-10 w-1/3" />
                <Skeleton className="h-6 w-2/3" />
            </div>
            <Card>
                <CardHeader>
                    <Skeleton className="h-8 w-1/4" />
                    <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-48 w-full" />
                </CardContent>
            </Card>
        </>
      )
  }

  if (!isFaculty && !areRolesLoading) {
    return (
        <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm h-full">
            <div className="flex flex-col items-center gap-1 text-center">
                <h3 className="text-2xl font-bold tracking-tight">Access Denied</h3>
                <p className="text-sm text-muted-foreground">
                You must be a faculty member to view this page.
                </p>
                <Button className="mt-4" onClick={() => router.push('/dashboard')}>Go to Dashboard</Button>
            </div>
      </div>
    )
  }

  return (
    <>
      <div className="grid flex-1 items-start gap-4">
        <div className="grid gap-2">
          <h1 className="text-3xl font-bold tracking-tight">
            Verification Queue
          </h1>
          <p className="text-muted-foreground">
            Review and verify student-submitted achievements.
          </p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Pending Achievements</CardTitle>
          <CardDescription>
            These achievements are awaiting your review.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Achievement</TableHead>
                <TableHead className="hidden md:table-cell">Category</TableHead>
                <TableHead className="hidden md:table-cell">Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && (
                <>
                  <TableRow>
                    <TableCell colSpan={5}>
                      <Skeleton className="h-6 w-full" />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell colSpan={5}>
                      <Skeleton className="h-6 w-full" />
                    </TableCell>
                  </TableRow>
                </>
              )}
              {!isLoading &&
                achievements?.map((achievement) => {
                  const student = students?.find(
                    (s) => s.id === achievement.studentId
                  );
                  return (
                    <TableRow key={achievement.id}>
                      <TableCell className="font-medium">
                        {student?.name ?? 'Unknown Student'}
                      </TableCell>
                      <TableCell>{achievement.title}</TableCell>
                      <TableCell className="hidden md:table-cell">
                        {achievement.category}
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {new Date(achievement.uploadDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-green-500 hover:text-green-600"
                          onClick={() =>
                            handleUpdateStatus(achievement, 'Approved')
                          }
                        >
                          <CheckCircle className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-red-500 hover:text-red-600"
                          onClick={() =>
                            handleUpdateStatus(achievement, 'Rejected')
                          }
                        >
                          <XCircle className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              {!isLoading && achievements?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">
                    The verification queue is empty.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
