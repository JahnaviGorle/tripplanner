import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { quizAnswers, budget, duration } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Analyze personality
    const personalityPrompt = `Based on these travel preferences, determine the personality type:
1. ${quizAnswers[0]}
2. ${quizAnswers[1]}
3. ${quizAnswers[2]}
4. ${quizAnswers[3]}
5. ${quizAnswers[4]}

Return ONLY one of these personality types: Adventure Junkie, Peace Seeker, Urban Explorer, Culture Enthusiast, or Nature Lover.`;

    const personalityResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: "You are a travel personality analyzer. Be concise." },
          { role: "user", content: personalityPrompt }
        ],
      }),
    });

    if (!personalityResponse.ok) {
      const errorText = await personalityResponse.text();
      console.error("AI error:", personalityResponse.status, errorText);
      throw new Error("Failed to analyze personality");
    }

    const personalityData = await personalityResponse.json();
    const personalityType = personalityData.choices[0].message.content.trim();

    // Generate trip
    const tripPrompt = `Create a ${duration}-day trip for a "${personalityType}" with budget ₹${budget}.

Return a JSON object with this EXACT structure:
{
  "destinations": ["City1, Country1", "City2, Country2", "City3, Country3"],
  "itinerary": [
    {
      "day": 1,
      "location": "City1",
      "activities": ["Morning activity", "Afternoon activity", "Evening activity"],
      "estimatedCost": 5000
    }
  ],
  "totalEstimatedCost": ${budget}
}

Match the personality: ${personalityType === "Adventure Junkie" ? "extreme sports, hiking, adventure" : personalityType === "Peace Seeker" ? "beaches, spas, meditation" : personalityType === "Urban Explorer" ? "cities, museums, nightlife" : personalityType === "Culture Enthusiast" ? "historical sites, local culture" : "nature, wildlife, camping"}`;

    const tripResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: "You are a travel planner. Return ONLY valid JSON, no markdown." },
          { role: "user", content: tripPrompt }
        ],
      }),
    });

    if (!tripResponse.ok) {
      throw new Error("Failed to generate trip");
    }

    const tripData = await tripResponse.json();
    let tripContent = tripData.choices[0].message.content.trim();
    
    // Remove markdown code blocks if present
    tripContent = tripContent.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    
    const tripPlan = JSON.parse(tripContent);

    return new Response(
      JSON.stringify({
        personalityType,
        ...tripPlan
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
