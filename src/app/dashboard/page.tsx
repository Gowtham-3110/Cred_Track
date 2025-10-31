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
  BookUser,
  CheckCircle2,
  FileClock,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart as RechartsBarChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { useCollection, useFirestore, useMemoFirebase, useUser, useDoc } from '@/firebase';
import { collection, collectionGroup, query, where, limit, orderBy, doc } from 'firebase/firestore';
import type { Achievement, Student } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
  const firestore = useFirestore();
  const { user } = useUser();

  const facultyRoleRef = useMemoFirebase(() => 
    user ? doc(firestore, 'roles_faculty', user.uid) : null
  , [firestore, user]);
  
  const { data: facultyRole, isLoading: isRoleLoading } = useDoc(facultyRoleRef);
  const isFaculty = facultyRole && !isRoleLoading;

  // Queries for achievements - Only for faculty
  const allAchievementsQuery = useMemoFirebase(() => isFaculty ? query(collectionGroup(firestore, 'achievements')) : null, [firestore, isFaculty]);
  const verifiedAchievementsQuery = useMemoFirebase(() => isFaculty ? query(collectionGroup(firestore, 'achievements'), where('verificationStatus', '==', 'verified')) : null, [firestore, isFaculty]);
  const pendingAchievementsQuery = useMemoFirebase(() => isFaculty ? query(collectionGroup(firestore, 'achievements'), where('verificationStatus', '==', 'pending')) : null, [firestore, isFaculty]);
  
  // Query for all users (for student count) - Only for faculty
  const usersQuery = useMemoFirebase(() => isFaculty ? collection(firestore, 'users') : null, [firestore, isFaculty]);

  // Student-specific queries
  const studentAchievementsQuery = useMemoFirebase(() => user ? collection(firestore, 'users', user.uid, 'achievements') : null, [firestore, user]);

  // Fetching data
  const { data: allAchievements, isLoading: loadingAll } = useCollection<Achievement>(allAchievementsQuery);
  const { data: verifiedAchievements, isLoading: loadingVerified } = useCollection<Achievement>(verifiedAchievementsQuery);
  const { data: pendingAchievements, isLoading: loadingPending } = useCollection<Achievement>(pendingAchievementsQuery);
  const { data: students, isLoading: loadingStudents } = useCollection<Student>(usersQuery);
  const { data: studentAchievements, isLoading: loadingStudentAchievements } = useCollection<Achievement>(studentAchievementsQuery);

  // Data processing for Faculty
  const verifiedCount = verifiedAchievements?.length ?? 0;
  const pendingCount = pendingAchievements?.length ?? 0;
  const studentCount = students?.length ?? 0;
  const totalAchievements = allAchievements?.length ?? 0;

  const categoryCounts = allAchievements?.reduce((acc, achievement) => {
    acc[achievement.category] = (acc[achievement.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>) ?? {};

  const chartData = Object.entries(categoryCounts).map(([name, count]) => ({
    name,
    count,
  }));
  
  const recentVerifiedQuery = useMemoFirebase(() => 
    isFaculty ? query(
      collectionGroup(firestore, 'achievements'), 
      where('verificationStatus', '==', 'verified'),
      orderBy('uploadDate', 'desc'),
      limit(5)
    ) : null, 
  [firestore, isFaculty]);
  const { data: recentVerified, isLoading: loadingRecent } = useCollection<Achievement>(recentVerifiedQuery);

  // Data processing for Students
  const studentTotal = studentAchievements?.length ?? 0;
  const studentVerified = studentAchievements?.filter(a => a.verificationStatus === 'verified').length ?? 0;
  const studentPending = studentAchievements?.filter(a => a.verificationStatus === 'pending').length ?? 0;
  const studentCategoryCounts = studentAchievements?.reduce((acc, achievement) => {
    acc[achievement.category] = (acc[achievement.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>) ?? {};
  const studentChartData = Object.entries(studentCategoryCounts).map(([name, count]) => ({
    name,
    count,
  }));


  const chartConfig = {
    count: {
      label: "Count",
      color: "hsl(var(--primary))",
    },
  };

  const isLoading = isRoleLoading || (isFaculty && (loadingAll || loadingVerified || loadingPending || loadingStudents || loadingRecent)) || (!isFaculty && loadingStudentAchievements);

  if (isFaculty) {
    return (
      <>
        <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Achievements</CardTitle>
              <BookUser className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? <Skeleton className="h-8 w-16" /> : <div className="text-2xl font-bold">{totalAchievements}</div>}
              <p className="text-xs text-muted-foreground">Across all students</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Verified</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? <Skeleton className="h-8 w-12" /> : <div className="text-2xl font-bold">{verifiedCount}</div>}
              <p className="text-xs text-muted-foreground">Authentic and approved</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Verification</CardTitle>
              <FileClock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? <Skeleton className="h-8 w-10" /> : <div className="text-2xl font-bold">{pendingCount}</div>}
              <p className="text-xs text-muted-foreground">Submissions to review</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Students</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
               {isLoading ? <Skeleton className="h-8 w-12" /> : <div className="text-2xl font-bold">{studentCount}</div>}
              <p className="text-xs text-muted-foreground">Actively tracked</p>
            </CardContent>
          </Card>
        </div>
        <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <CardHeader className="flex flex-row items-center">
              <div className="grid gap-2">
                  <CardTitle>Achievements by Category</CardTitle>
                  <CardDescription>
                  Distribution of achievements across all students.
                  </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? <Skeleton className="h-[350px] w-full" /> : (
              <ChartContainer config={chartConfig} className="min-h-[350px] w-full">
                <RechartsBarChart data={chartData} accessibilityLayer>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="name"
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `${value}`}
                  />
                   <Tooltip
                      cursor={{ fill: 'hsl(var(--muted))' }}
                      content={<ChartTooltipContent />}
                    />
                  <Bar dataKey="count" fill="var(--color-count)" radius={[4, 4, 0, 0]} />
                </RechartsBarChart>
              </ChartContainer>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Recent Verifications</CardTitle>
              <CardDescription>
                A log of the most recently verified achievements.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-8">
              <Table>
                  <TableHeader>
                      <TableRow>
                          <TableHead>Student</TableHead>
                          <TableHead>Achievement</TableHead>
                      </TableRow>
                  </TableHeader>
                  <TableBody>
                      {isLoading && <TableRow><TableCell colSpan={2}><Skeleton className="h-6 w-full"/></TableCell></TableRow>}
                      {recentVerified?.map((achievement) => {
                        const studentName = students?.find(s => s.id === achievement.studentId)?.name ?? 'Unknown';
                        return (
                          <TableRow key={achievement.id}>
                              <TableCell>
                                  <div className="font-medium">{studentName}</div>
                              </TableCell>
                              <TableCell>{achievement.title}</TableCell>
                          </TableRow>
                        )
                      })}
                  </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </>
    );
  }

  // Student View
  return (
     <>
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">My Total Achievements</CardTitle>
            <BookUser className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-8 w-16" /> : <div className="text-2xl font-bold">{studentTotal}</div>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">My Verified</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-8 w-12" /> : <div className="text-2xl font-bold">{studentVerified}</div>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">My Pending</CardTitle>
            <FileClock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-8 w-10" /> : <div className="text-2xl font-bold">{studentPending}</div>}
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4">
        <Card>
          <CardHeader>
            <CardTitle>My Achievements by Category</CardTitle>
            <CardDescription>
              Distribution of your achievements across different categories.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-[350px] w-full" /> : (
            <ChartContainer config={chartConfig} className="min-h-[350px] w-full">
              <RechartsBarChart data={studentChartData} accessibilityLayer>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="name"
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${value}`}
                />
                 <Tooltip
                    cursor={{ fill: 'hsl(var(--muted))' }}
                    content={<ChartTooltipContent />}
                  />
                <Bar dataKey="count" fill="var(--color-count)" radius={[4, 4, 0, 0]} />
              </RechartsBarChart>
            </ChartContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  )
}
