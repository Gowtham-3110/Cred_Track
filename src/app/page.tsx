'use client';

import { useState } from 'react';
import { useAuth, useFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { Logo } from '@/components/logo';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { getFirestore, doc, setDoc } from 'firebase/firestore';
import { Auth, signInWithEmailAndPassword, createUserWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, getAdditionalUserInfo } from 'firebase/auth';
import { Separator } from '@/components/ui/separator';
import { Chrome } from 'lucide-react';

export default function LoginPage() {
  const { auth, firestore } = useFirebase();
  const router = useRouter();
  const { toast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast({ title: 'Sign in successful', description: 'Redirecting to your dashboard...' });
      router.push('/dashboard');
    } catch (error: any) {
      console.error("Sign-in failed:", error);
      toast({
        variant: 'destructive',
        title: 'Sign in failed',
        description: error.code === 'auth/invalid-credential' 
            ? 'Invalid email or password. Please try again.'
            : 'An unexpected error occurred. Please try again.',
      });
    } finally {
        setIsSubmitting(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const isFaculty = email.endsWith('@faculty.com');

      if (isFaculty) {
        // Create a faculty role document
        await setDoc(doc(firestore, "roles_faculty", user.uid), {
          id: user.uid,
          name: `${firstName} ${lastName}`,
          email: user.email,
        });
      } else {
         // Create a user document in Firestore
        await setDoc(doc(firestore, "users", user.uid), {
            id: user.uid,
            name: `${firstName} ${lastName}`,
            email: user.email
        });
      }

      toast({ title: 'Sign up successful', description: 'Redirecting to your dashboard...' });
      router.push('/dashboard');
    } catch (error: any) {
      console.error("Sign-up failed:", error);
      toast({
        variant: 'destructive',
        title: 'Sign up failed',
        description: error.code === 'auth/email-already-in-use'
            ? 'This email is already registered. Please sign in.'
            : 'An unexpected error occurred. Please try again.',
      });
    } finally {
        setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsSubmitting(true);
    const provider = new GoogleAuthProvider();
    try {
        const result = await signInWithPopup(auth, provider);
        const user = result.user;
        const additionalUserInfo = getAdditionalUserInfo(result);

        // Check if it's a new user and create a database entry if so.
        if (additionalUserInfo?.isNewUser) {
            try {
                // For Google sign-in, we assume they are students.
                // Faculty accounts are expected to be provisioned separately or via email signup.
                await setDoc(doc(firestore, "users", user.uid), {
                    id: user.uid,
                    name: user.displayName || 'New User',
                    email: user.email,
                });
                toast({ title: 'Account created!', description: 'Welcome! Redirecting to your dashboard...' });
            } catch (dbError: any) {
                // This is the critical new error handling block.
                console.error("Firestore document creation failed:", dbError);
                toast({
                    variant: 'destructive',
                    title: 'Account setup failed',
                    description: `Your account was created, but we failed to save your profile. Please contact support. Error: ${dbError.message}`,
                    duration: 9000,
                });
                 // We don't redirect here because the app state might be inconsistent.
                setIsSubmitting(false);
                return;
            }
        } else {
            toast({ title: 'Sign in successful', description: 'Welcome back! Redirecting...' });
        }
        router.push('/dashboard');
    } catch (error: any) {
        console.error("Google Sign-in failed:", error);
        toast({
            variant: 'destructive',
            title: 'Google Sign-in failed',
            description: `Could not sign in with Google. Error: ${error.message}`,
        });
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen items-center justify-center bg-background/60 p-4">
      <div className="absolute top-8 left-8">
        <Logo />
      </div>
      <Tabs defaultValue="student-signin" className="w-full max-w-md">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="student-signin">Student</TabsTrigger>
          <TabsTrigger value="faculty-signin">Faculty</TabsTrigger>
        </TabsList>
        {/* Student Tabs */}
        <TabsContent value="student-signin">
          <Card>
            <CardHeader>
              <CardTitle>Student Login</CardTitle>
              <CardDescription>
                Enter your credentials or use Google to access your dashboard.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="signin">
                <TabsList className="grid w-full grid-cols-2 mb-4">
                  <TabsTrigger value="signin">Sign In</TabsTrigger>
                  <TabsTrigger value="signup">Sign Up</TabsTrigger>
                </TabsList>
                <TabsContent value="signin">
                  <div className="space-y-4">
                    <Button variant="outline" className="w-full" onClick={handleGoogleSignIn} disabled={isSubmitting}>
                      <Chrome className="mr-2 h-4 w-4" />
                      Sign In with Google
                    </Button>
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t" />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-background px-2 text-muted-foreground">
                          Or continue with
                        </span>
                      </div>
                    </div>
                    <form onSubmit={handleSignIn} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="email-student-in">Email</Label>
                        <Input
                          id="email-student-in"
                          type="email"
                          placeholder="m@example.com"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          disabled={isSubmitting}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="password-student-in">Password</Label>
                        <Input
                          id="password-student-in"
                          type="password"
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          disabled={isSubmitting}
                        />
                      </div>
                      <Button type="submit" className="w-full" disabled={isSubmitting}>
                        {isSubmitting ? 'Signing In...' : 'Sign In'}
                      </Button>
                    </form>
                  </div>
                </TabsContent>
                <TabsContent value="signup">
                   <div className="space-y-4">
                    <Button variant="outline" className="w-full" onClick={handleGoogleSignIn} disabled={isSubmitting}>
                      <Chrome className="mr-2 h-4 w-4" />
                      Sign Up with Google
                    </Button>
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t" />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-background px-2 text-muted-foreground">
                          Or continue with
                        </span>
                      </div>
                    </div>
                    <form onSubmit={handleSignUp} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="first-name">First name</Label>
                          <Input
                            id="first-name"
                            placeholder="Max"
                            required
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            disabled={isSubmitting}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="last-name">Last name</Label>
                          <Input
                            id="last-name"
                            placeholder="Robinson"
                            required
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            disabled={isSubmitting}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email-student-up">Email</Label>
                        <Input
                          id="email-student-up"
                          type="email"
                          placeholder="m@example.com"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          disabled={isSubmitting}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="password-student-up">Password</Label>
                        <Input
                          id="password-student-up"
                          type="password"
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          disabled={isSubmitting}
                        />
                      </div>
                      <Button type="submit" className="w-full" disabled={isSubmitting}>
                         {isSubmitting ? 'Signing Up...' : 'Sign Up'}
                      </Button>
                    </form>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Faculty Tabs */}
        <TabsContent value="faculty-signin">
          <Card>
            <CardHeader>
              <CardTitle>Faculty Login</CardTitle>
              <CardDescription>
                Enter your credentials to access the verification portal.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSignIn} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email-faculty-in">Email</Label>
                  <Input
                    id="email-faculty-in"
                    type="email"
                    placeholder="prof@faculty.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password-faculty-in">Password</Label>
                  <Input
                    id="password-faculty-in"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? 'Signing In...' : 'Sign In'}
                </Button>
                <div className="mt-4 text-center text-sm">
                  Faculty accounts are provisioned by an administrator.
                  <br/>
                  (For this demo, sign up with an @faculty.com email).
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

    