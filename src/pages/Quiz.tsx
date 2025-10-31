import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

const questions = [
  {
    id: 1,
    question: "What's your ideal vacation vibe?",
    options: [
      "Adrenaline-pumping adventures",
      "Relaxing by the beach",
      "Exploring bustling cities",
      "Immersing in local culture",
      "Connecting with nature"
    ]
  },
  {
    id: 2,
    question: "How do you prefer to spend your day?",
    options: [
      "Hiking or extreme sports",
      "Spa and meditation",
      "Museum hopping and cafes",
      "Historical sites and markets",
      "Wildlife and camping"
    ]
  },
  {
    id: 3,
    question: "What's your travel pace?",
    options: [
      "Fast-paced, see everything",
      "Slow and relaxed",
      "Moderate, mix of both",
      "Flexible, go with the flow",
      "Planned but spontaneous"
    ]
  },
  {
    id: 4,
    question: "What draws you to a destination?",
    options: [
      "Adventure activities",
      "Natural beauty",
      "Urban attractions",
      "Cultural experiences",
      "Off-the-beaten-path spots"
    ]
  },
  {
    id: 5,
    question: "Your ideal accommodation?",
    options: [
      "Adventure hostel",
      "Beach resort",
      "City hotel",
      "Local homestay",
      "Eco-lodge in nature"
    ]
  }
];

export default function Quiz() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [budget, setBudget] = useState("");
  const [duration, setDuration] = useState("");
  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleAnswer = (answer: string) => {
    const newAnswers = [...answers, answer];
    setAnswers(newAnswers);

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setShowBudgetForm(true);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!budget || !duration) {
      toast({
        title: "Missing Information",
        description: "Please enter both budget and duration",
        variant: "destructive"
      });
      return;
    }

    navigate("/results", { 
      state: { 
        quizAnswers: answers, 
        budget: parseFloat(budget), 
        duration: parseInt(duration) 
      } 
    });
  };

  if (showBudgetForm) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Almost There!</CardTitle>
            <CardDescription>Tell us about your budget and travel duration</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="budget">Budget (₹)</Label>
                <Input
                  id="budget"
                  type="number"
                  placeholder="50000"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  required
                  min="1000"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="duration">Duration (days)</Label>
                <Input
                  id="duration"
                  type="number"
                  placeholder="7"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  required
                  min="1"
                  max="30"
                />
              </div>
              <Button type="submit" className="w-full">
                Generate My Trip ✨
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4 flex items-center justify-center">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <div className="flex justify-between items-center mb-2">
            <CardTitle>Question {currentQuestion + 1}/{questions.length}</CardTitle>
            <span className="text-sm text-muted-foreground">
              {Math.round(((currentQuestion + 1) / questions.length) * 100)}%
            </span>
          </div>
          <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
            <div 
              className="bg-primary h-full transition-all duration-300"
              style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <h2 className="text-xl font-semibold">{questions[currentQuestion].question}</h2>
          <RadioGroup onValueChange={handleAnswer}>
            {questions[currentQuestion].options.map((option, index) => (
              <div key={index} className="flex items-center space-x-3 p-4 rounded-lg border hover:bg-accent cursor-pointer transition-colors">
                <RadioGroupItem value={option} id={`option-${index}`} />
                <Label htmlFor={`option-${index}`} className="cursor-pointer flex-1">
                  {option}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>
    </div>
  );
}
