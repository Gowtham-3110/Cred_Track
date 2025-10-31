import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, BarChart2, FileText, Bot, Layers } from 'lucide-react';
import { Logo } from '@/components/logo';

const features = [
  {
    title: 'Dashboard',
    description: 'Centralized overview of all student achievement data.',
    icon: <BarChart2 className="h-8 w-8 text-primary" />,
  },
  {
    title: 'Activity Upload',
    description: 'Students can easily upload certificates and evidence.',
    icon: <FileText className="h-8 w-8 text-primary" />,
  },
  {
    title: 'Approval System',
    description: 'Faculty can securely verify and approve submissions.',
    icon: <CheckCircle className="h-8 w-8 text-primary" />,
  },
  {
    title: 'Portfolio Generation',
    description: 'Automatically create verified digital portfolios for students.',
    icon: <Bot className="h-8 w-8 text-primary" />,
  },
  {
    title: 'Analytics Module',
    description: 'Visualize trends and simplify accreditation reporting.',
    icon: <Layers className="h-8 w-8 text-primary" />,
  },
];

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <Logo />
      </header>
      <main className="flex-1">
        <section className="relative py-20 md:py-32">
          <div
            aria-hidden="true"
            className="absolute inset-0 top-0 h-full w-full bg-background [mask-image:radial-gradient(35%_100%_at_top,white,transparent)]"
          ></div>
           <div
            aria-hidden="true"
            className="absolute inset-0 h-full w-full"
            style={{
              background: 'radial-gradient(circle at top, rgba(103, 58, 183, 0.1), transparent 60%)',
            }}
          ></div>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-foreground">
              Verified Student Achievement Tracker
            </h1>
            <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
              A centralized digital platform that helps colleges track, verify, and showcase all student achievements in one place.
            </p>
            <div className="mt-10 flex justify-center gap-4">
              <Button asChild size="lg">
                <Link href="/dashboard">Go to Dashboard</Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="py-16 bg-white/50 dark:bg-card/50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold tracking-tight text-foreground">
                The Core Idea
              </h2>
              <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
                In today's competitive world, a simple transcript is not enough. 'Achieve Verified' addresses the challenge of scattered and unverified student accomplishments by creating a unified, trustworthy system.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <h3 className="text-2xl font-semibold text-foreground">Proposed Solution</h3>
                <p className="mt-4 text-muted-foreground">
                  Our platform enables students to upload their certificates and proofs of achievement. Faculty members can then review and digitally sign off on these submissions. The system then aggregates these verified records into a comprehensive, shareable digital portfolio, complete with analytics dashboards for institutional insights.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {features.map((feature) => (
                  <Card key={feature.title} className="text-center">
                    <CardHeader>
                      <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit">
                        {feature.icon}
                      </div>
                      <CardTitle className="mt-4">{feature.title}</CardTitle>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold tracking-tight text-foreground">
                Impact and Benefits
              </h2>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              <Card>
                <CardHeader>
                  <CardTitle>Reduced Faculty Workload</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">Streamlines the verification process, saving valuable faculty time.</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Simplified Accreditation</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">Provides instant, verifiable data for accreditation bodies.</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Enhanced Transparency</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">Creates a single source of truth for all student achievements.</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Improved Employability</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">Students can easily share a verified, professional portfolio with employers.</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-6 border-t">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Achieve Verified. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
