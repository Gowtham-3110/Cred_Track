'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { Achievement } from '@/lib/data';
import { Share2, Award, Calendar, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { collection, query, where } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';

export default function PortfolioPage() {
  const { user } = useUser();
  const firestore = useFirestore();

  const achievementsQuery = useMemoFirebase(() => 
    user
      ? query(
          collection(firestore, 'users', user.uid, 'achievements'),
          where('verificationStatus', '==', 'verified')
        )
      : null
  , [firestore, user]);
  const { data: verifiedAchievements, isLoading } = useCollection<Achievement>(achievementsQuery);
  
  const allAchievementsQuery = useMemoFirebase(() => 
    user
      ? collection(firestore, 'users', user.uid, 'achievements')
      : null
  , [firestore, user]);
  const { data: allUserAchievements } = useCollection<Achievement>(allAchievementsQuery);
  const pendingCount = allUserAchievements?.filter(a => a.verificationStatus === 'pending').length ?? 0;


  const categoryIcon = (category: string) => {
    switch (category) {
      case 'Academic': return <Award className="h-6 w-6 text-accent" />;
      case 'Arts': return <Award className="h-6 w-6 text-accent" />;
      case 'Sports': return <Award className="h-6 w-6 text-accent" />;
      case 'Community Service': return <Award className="h-6 w-6 text-accent" />;
      case 'Leadership': return <Award className="h-6 w-6 text-accent" />;
      default: return <Award className="h-6 w-6 text-accent" />;
    }
  }

  if (isLoading || !user) {
    return (
        <div className="w-full max-w-4xl mx-auto">
            <Card className="overflow-hidden">
                 <Skeleton className="h-32 w-full" />
                 <CardContent className="p-6">
                    <div className="flex items-start gap-4 -mt-20">
                         <Skeleton className="h-24 w-24 rounded-full border-4 border-background" />
                         <div className="grid gap-1 pt-20">
                            <Skeleton className="h-8 w-48" />
                            <Skeleton className="h-4 w-64" />
                        </div>
                    </div>
                </CardContent>
            </Card>
            <div className="mt-6">
                <Skeleton className="h-8 w-64 mb-4" />
                <div className="grid gap-6">
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-32 w-full" />
                </div>
            </div>
        </div>
    )
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      <Card className="overflow-hidden">
        <div className="bg-card-foreground/5 h-32" />
        <CardContent className="p-6">
          <div className="flex items-start gap-4 -mt-20">
            <Avatar className="h-24 w-24 border-4 border-background">
              <AvatarImage src={user.photoURL || ''} />
              <AvatarFallback>{user.email?.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="grid gap-1 pt-20">
              <h1 className="text-3xl font-bold">{user.displayName || 'Student'}</h1>
              <p className="text-muted-foreground">{user.email}</p>
            </div>
            <Button variant="outline" size="icon" className="ml-auto">
              <Share2 className="h-4 w-4" />
              <span className="sr-only">Share</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="mt-6">
        <h2 className="text-2xl font-semibold mb-4">Verified Achievements</h2>
        <div className="grid gap-6">
          {verifiedAchievements && verifiedAchievements.length > 0 ? (
            verifiedAchievements.map((achievement) => (
              <Card key={achievement.id} className="transition-all hover:shadow-md">
                <CardHeader className="grid grid-cols-[1fr_auto] items-start gap-4 space-y-0">
                  <div className="space-y-1">
                    <CardTitle>{achievement.title}</CardTitle>
                    <CardDescription>{achievement.description}</CardDescription>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-1 rounded-md bg-secondary text-secondary-foreground p-2">
                      {categoryIcon(achievement.category)}
                      <span className="font-semibold">{achievement.category}</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                        <div className="flex items-center">
                            <Calendar className="mr-1 h-3 w-3" />
                            {new Date(achievement.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </div>
                         <div className="flex items-center">
                            <CheckCircle className="mr-1 h-3 w-3 text-primary" />
                            Verified
                        </div>
                         <Badge variant="default">{achievement.verificationStatus}</Badge>
                    </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="flex flex-col items-center justify-center p-12 text-center">
              <CardTitle>No Verified Achievements Yet</CardTitle>
              <CardDescription className="mt-2 max-w-prose">
                Your verified achievements will appear here once approved by faculty.
                {pendingCount > 0 && (
                  <>
                    <br />
                    You have {pendingCount} achievement{pendingCount > 1 ? 's' : ''} pending verification.
                  </>
                )}
              </CardDescription>
              {pendingCount === 0 && (
                <Button asChild className='mt-4'>
                    <Link href="/dashboard/achievements">Upload an Achievement</Link>
                </Button>
              )}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
