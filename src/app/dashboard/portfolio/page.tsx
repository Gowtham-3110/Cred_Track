'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { studentUser, achievements } from '@/lib/data';
import { Share2, Award, Calendar, CheckCircle, Clock } from 'lucide-react';
import Link from 'next/link';

export default function PortfolioPage() {
  const allUserAchievements = achievements.filter((a) => a.studentId === studentUser.id);
  const verifiedAchievements = allUserAchievements.filter((a) => a.status === 'Verified');
  const pendingCount = allUserAchievements.filter(a => a.status === 'Pending').length;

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

  return (
    <div className="w-full max-w-4xl mx-auto">
      <Card className="overflow-hidden">
        <div className="bg-card-foreground/5 h-32" />
        <CardContent className="p-6">
          <div className="flex items-start gap-4 -mt-20">
            <Avatar className="h-24 w-24 border-4 border-background">
              <AvatarImage src={studentUser.avatar.imageUrl} />
              <AvatarFallback>{studentUser.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="grid gap-1 pt-20">
              <h1 className="text-3xl font-bold">{studentUser.name}</h1>
              <p className="text-muted-foreground">{studentUser.email}</p>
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
          {verifiedAchievements.length > 0 ? (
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
                            Verified on {new Date(achievement.verifiedDate!).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </div>
                         <Badge variant="default">{achievement.status}</Badge>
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
