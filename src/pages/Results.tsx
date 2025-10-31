import { useEffect, useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Loader2, MapPin, Calendar, DollarSign, Save, Home } from "lucide-react";

interface TripData {
  personalityType: string;
  destinations: string[];
  itinerary: Array<{
    day: number;
    location: string;
    activities: string[];
    estimatedCost: number;
  }>;
  totalEstimatedCost: number;
}

export default function Results() {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tripData, setTripData] = useState<TripData | null>(null);

  const { quizAnswers, budget, duration } = location.state || {};

  useEffect(() => {
    if (!quizAnswers || !budget || !duration) {
      navigate("/quiz");
      return;
    }

    generateTrip();
  }, []);

  const generateTrip = async () => {
    try {
      const { data, error } = await supabase.functions.invoke("generate-trip", {
        body: { quizAnswers, budget, duration }
      });

      if (error) throw error;

      setTripData(data);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to generate trip",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const saveTrip = async () => {
    if (!user || !tripData) return;

    setSaving(true);
    try {
      const { error } = await supabase.from("trips").insert({
        user_id: user.id,
        personality_type: tripData.personalityType,
        budget,
        duration,
        destinations: tripData.destinations,
        itinerary: tripData.itinerary
      });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Trip saved to your collection!"
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-lg text-muted-foreground">Creating your perfect trip...</p>
      </div>
    );
  }

  if (!tripData) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4">
      <div className="max-w-4xl mx-auto py-8 space-y-6">
        <div className="flex justify-between items-center">
          <Link to="/">
            <Button variant="outline" size="sm">
              <Home className="h-4 w-4 mr-2" />
              Home
            </Button>
          </Link>
          {user && (
            <Button onClick={saveTrip} disabled={saving}>
              <Save className="h-4 w-4 mr-2" />
              {saving ? "Saving..." : "Save Trip"}
            </Button>
          )}
        </div>

        <Card className="bg-gradient-to-r from-primary to-purple-600 text-primary-foreground">
          <CardHeader>
            <CardTitle className="text-3xl">Your Personality Type</CardTitle>
            <CardDescription className="text-primary-foreground/80 text-xl">
              {tripData.personalityType}
            </CardDescription>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Recommended Destinations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {tripData.destinations.map((dest, index) => (
                <div key={index} className="p-4 border rounded-lg bg-accent">
                  <p className="font-semibold">{dest}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Day-by-Day Itinerary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {tripData.itinerary.map((day) => (
              <div key={day.day} className="border-l-4 border-primary pl-4 py-2">
                <h3 className="font-bold text-lg mb-2">Day {day.day} - {day.location}</h3>
                <ul className="space-y-1 mb-2">
                  {day.activities.map((activity, idx) => (
                    <li key={idx} className="text-muted-foreground">• {activity}</li>
                  ))}
                </ul>
                <p className="text-sm font-semibold flex items-center gap-1">
                  <DollarSign className="h-4 w-4" />
                  Estimated: ₹{day.estimatedCost.toLocaleString()}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Total Estimated Cost</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-primary">
              ₹{tripData.totalEstimatedCost.toLocaleString()}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Budget: ₹{budget.toLocaleString()} | Duration: {duration} days
            </p>
          </CardContent>
        </Card>

        <div className="flex gap-4">
          <Button onClick={() => navigate("/quiz")} variant="outline" className="flex-1">
            Create Another Trip
          </Button>
          {user && (
            <Button onClick={() => navigate("/trips")} className="flex-1">
              View Saved Trips
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
