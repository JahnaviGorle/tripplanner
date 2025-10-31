import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plane, Sparkles, MapPin, Save, LogOut } from "lucide-react";

export default function Index() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="container mx-auto px-4 py-16">
          <div className="text-center mb-12">
            <div className="flex justify-center mb-6">
              <div className="bg-primary rounded-full p-4">
                <Plane className="h-16 w-16 text-primary-foreground" />
              </div>
            </div>
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              AI TripMatch
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Your personality-based travel planner. Take a quick quiz and let AI design your perfect trip.
            </p>
          </div>

          <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-6 mb-12">
            <Card>
              <CardHeader>
                <Sparkles className="h-8 w-8 text-primary mb-2" />
                <CardTitle>AI Personality Analyzer</CardTitle>
                <CardDescription>
                  Answer 5 questions and discover your travel personality type
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <MapPin className="h-8 w-8 text-primary mb-2" />
                <CardTitle>Smart Trip Generator</CardTitle>
                <CardDescription>
                  Get personalized destinations and day-by-day itineraries
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <Save className="h-8 w-8 text-primary mb-2" />
                <CardTitle>Save & View Trips</CardTitle>
                <CardDescription>
                  Keep all your trip plans in one place for easy reference
                </CardDescription>
              </CardHeader>
            </Card>
          </div>

          <div className="text-center space-x-4">
            <Link to="/auth">
              <Button size="lg">Get Started</Button>
            </Link>
            <Link to="/quiz">
              <Button size="lg" variant="outline">Try Without Account</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-12">
          <div className="flex items-center gap-3">
            <div className="bg-primary rounded-full p-3">
              <Plane className="h-8 w-8 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">AI TripMatch</h1>
              <p className="text-sm text-muted-foreground">Welcome back!</p>
            </div>
          </div>
          <Button variant="outline" onClick={handleSignOut}>
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>

        <div className="max-w-4xl mx-auto space-y-6">
          <Card className="bg-gradient-to-r from-primary to-purple-600 text-primary-foreground">
            <CardHeader>
              <CardTitle className="text-3xl">Ready for your next adventure?</CardTitle>
              <CardDescription className="text-primary-foreground/80 text-lg">
                Let AI design a trip that matches your personality
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link to="/quiz">
                <Button size="lg" variant="secondary">
                  <Sparkles className="h-5 w-5 mr-2" />
                  Start Personality Quiz
                </Button>
              </Link>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate("/trips")}>
              <CardHeader>
                <Save className="h-8 w-8 text-primary mb-2" />
                <CardTitle>My Saved Trips</CardTitle>
                <CardDescription>
                  View and manage your personalized trip plans
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline">View All Trips</Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate("/quiz")}>
              <CardHeader>
                <Sparkles className="h-8 w-8 text-primary mb-2" />
                <CardTitle>Create New Trip</CardTitle>
                <CardDescription>
                  Take the quiz again and discover new destinations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline">Start Quiz</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
