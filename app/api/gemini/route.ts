import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { destination, duration, budgetTier, tripType } = body;

    if (!destination) {
      return NextResponse.json({ error: 'Destination is required' }, { status: 400 });
    }

    const durationDays = parseInt(duration) || 3;
    const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;

    // --- MODE 1: BUDGET CALCULATOR IN RUPEES ---
    if (body.mode === 'budget') {
      const { persons } = body;
      const count = parseInt(persons) || 1;
      const days = durationDays;

      // Mock generator fallback in Rupees (INR)
      const getMockBudgetPlan = () => {
        const rates: Record<string, { lodging: number; food: number; transport: number; activities: number }> = {
          Saver: { lodging: 1200, food: 800, transport: 500, activities: 500 },
          Value: { lodging: 3000, food: 1800, transport: 1000, activities: 1200 },
          Premium: { lodging: 8000, food: 4000, transport: 2500, activities: 3500 }
        };

        const rate = rates[budgetTier] || rates.Value;
        const breakdown = {
          lodging: rate.lodging * count * days,
          food: rate.food * count * days,
          transport: rate.transport * count * days,
          activities: rate.activities * count * days,
          total: (rate.lodging + rate.food + rate.transport + rate.activities) * count * days
        };

        const itinerary = Array.from({ length: days }, (_, i) => ({
          day: i + 1,
          theme: `Stage ${i + 1}: Curated ${destination} Explore`,
          activities: [
            { time: '09:00 AM', activity: `Heritage tour of ${destination}`, location: `${destination} Landmark`, cost: budgetTier === 'Saver' ? 'LOW' : budgetTier === 'Value' ? 'MEDIUM' : 'HIGH' },
            { time: '01:00 PM', activity: 'Traditional local cuisine tasting', location: 'Local Marketplace', cost: budgetTier === 'Saver' ? 'LOW' : budgetTier === 'Value' ? 'MEDIUM' : 'HIGH' }
          ]
        }));

        return {
          destination,
          tripType: tripType || 'solo',
          persons: count,
          budgetTier: budgetTier || 'Value',
          breakdown,
          itinerary
        };
      };

      if (!apiKey) {
        console.warn('GEMINI_API_KEY is not defined. Falling back to mock budget plan.');
        return NextResponse.json({
          success: true,
          plan: getMockBudgetPlan()
        });
      }

      const prompt = `You are a premium travel budget calculator. Estimate a detailed, realistic travel budget breakdown in Indian Rupees (INR) for a trip to "${destination}" for ${days} days with ${count} people.
The trip type is "${tripType || 'solo'}" and the budget tier is "${budgetTier || 'Value'}" (Saver, Value, or Premium).
All currency estimations must be in Indian Rupees (INR).
Return the response as a single JSON object matching this TypeScript interface:
interface Activity {
  time: string; // e.g. "09:00 AM"
  activity: string; // short descriptive name
  location: string; // specific landmark or venue
  cost: 'FREE' | 'LOW' | 'MEDIUM' | 'HIGH';
}
interface BudgetBreakdown {
  lodging: number; // estimated lodging cost in INR (number)
  food: number; // estimated food allowance in INR (number)
  transport: number; // estimated transport cost in INR (number)
  activities: number; // estimated activities/tickets cost in INR (number)
  total: number; // total estimated cost in INR (number)
}
interface TripPlan {
  destination: string;
  tripType: string;
  persons: number;
  budgetTier: string;
  breakdown: BudgetBreakdown;
  itinerary: { day: number; theme: string; activities: Activity[] }[];
}
Output ONLY a raw JSON object matching the TripPlan interface. Do not output any markdown wrappers, backticks, or other text outside the JSON.`;

      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: {
                responseMimeType: 'application/json',
              },
            }),
          }
        );

        if (!response.ok) {
          const errText = await response.text();
          console.warn(`Gemini API returned status ${response.status}: ${errText}. Falling back to mock budget plan.`);
          return NextResponse.json({
            success: true,
            plan: getMockBudgetPlan(),
            warning: `API returned error status ${response.status}. Mock budget served.`
          });
        }

        const resJson = await response.json();
        const textOutput = resJson.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!textOutput) {
          throw new Error('Empty response returned from Gemini API');
        }

        const parsedPlan = JSON.parse(textOutput.trim());
        return NextResponse.json({
          success: true,
          plan: parsedPlan
        });

      } catch (apiErr) {
        console.warn('Failed calling live Gemini API for budget. Falling back to mock budget plan. Error:', apiErr);
        return NextResponse.json({
          success: true,
          plan: getMockBudgetPlan(),
          warning: 'Fallback mock budget plan served.'
        });
      }
    }

    // --- MODE 2: ITINERARY GENERATOR ---
    const totalBudget = body.totalBudget ? parseFloat(body.totalBudget) : (budgetTier === 'Luxury' ? 300000 : budgetTier === 'Moderate' ? 100000 : 30000);
    const dailyAvg = Math.round(totalBudget / durationDays);

    const getMockDays = () => {
      const activityTemplates = [
        [
          { time: '09:00 AM', activity: `Explore historical monuments of ${destination}`, location: `${destination} Heritage Zone`, cost: 'FREE' as const },
          { time: '01:00 PM', activity: 'Savor local street food delicacies', location: 'Traditional Street Food Market', cost: 'LOW' as const },
          { time: '04:00 PM', activity: 'Guided heritage walk & neighborhood tour', location: 'Old Quarter District', cost: 'MEDIUM' as const },
        ],
        [
          { time: '08:30 AM', activity: `Scenic morning trek & viewpoint visit`, location: `${destination} Sunrise Point`, cost: 'LOW' as const },
          { time: '12:30 PM', activity: 'Traditional lunch at a local bistro', location: 'Green Valley Restaurant', cost: 'MEDIUM' as const },
          { time: '03:30 PM', activity: 'Explore botanical gardens and lakefront park', location: 'Nature Conservatory Reserve', cost: 'FREE' as const },
        ],
        [
          { time: '10:00 AM', activity: `Visit cultural museum & art gallery`, location: `National Museum of ${destination}`, cost: 'LOW' as const },
          { time: '02:00 PM', activity: 'Souvenir shopping & handicraft bazaar exploration', location: 'Local Craft Center', cost: 'MEDIUM' as const },
          { time: '07:00 PM', activity: 'Traditional musical showcase & dinner', location: 'Royal Amphitheater Hall', cost: 'HIGH' as const },
        ],
        [
          { time: '09:30 AM', activity: `Leisurely stroll through local botanical gardens`, location: `Riverside Promenade Boulevard`, cost: 'FREE' as const },
          { time: '01:30 PM', activity: 'Sample artisanal local coffee & dessert', location: 'Central Roasters Café', cost: 'LOW' as const },
          { time: '04:30 PM', activity: 'Indulge in wellness / local spa treatment', location: 'Tranquil Serenity Retreat', cost: 'HIGH' as const },
        ]
      ];

      return Array.from({ length: durationDays }, (_, i) => {
        const dNum = i + 1;
        const templateIndex = (dNum - 1) % activityTemplates.length;
        const activities = activityTemplates[templateIndex];
        
        let theme = `Stage ${dNum}: Heritage & Sightseeing`;
        if (templateIndex === 1) theme = `Stage ${dNum}: Nature & Scenic Exploration`;
        if (templateIndex === 2) theme = `Stage ${dNum}: Art, Culture & Shopping`;
        if (templateIndex === 3) theme = `Stage ${dNum}: Leisure, Wellness & Relaxation`;

        return {
          day: dNum,
          theme,
          budget: dailyAvg,
          notes: `Enjoy exploring the cultural highlights and unique landscapes of ${destination} on day ${dNum}. All budgets are represented in Indian Rupees (INR).`,
          activities: activities
        };
      });
    };

    if (!apiKey) {
      console.warn('GEMINI_API_KEY is not defined. Falling back to structured AI mock data.');
      return NextResponse.json({
        success: true,
        days: getMockDays()
      });
    }

    const prompt = `You are a premium travel itinerary planner. Generate a highly detailed, realistic day-by-day trip plan for a trip to "${destination}" for ${durationDays} days.
The trip type is "${tripType || 'group'}".
The total budget for the entire trip is ${totalBudget} INR (Indian Rupees). The currency of the trip must be Indian Rupees (INR).
Make the daily activities appropriate for the specified destination, duration, and budget.
Please estimate and assign a realistic numeric budget (in INR) for each day, such that the sum of all daily budgets is approximately ${totalBudget} INR (averaging around ${dailyAvg} INR per day).
Return the response as a JSON array where each object matches this TypeScript interface:
interface Activity {
  time: string; // e.g. "09:00 AM"
  activity: string; // short descriptive name
  location: string; // specific landmark or venue
  cost: 'FREE' | 'LOW' | 'MEDIUM' | 'HIGH';
}
interface DayPlan {
  day: number; // 1-indexed
  theme: string; // focus of the day
  budget: number; // estimated daily budget in INR (number)
  notes: string; // general tips or advice for the day
  activities: Activity[];
}
Output ONLY a raw JSON array matching Array<DayPlan>. Do not output any markdown wrappers, backticks, or other text outside the JSON array.`;

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: 'application/json',
            },
          }),
        }
      );

      if (!response.ok) {
        const errText = await response.text();
        console.warn(`Gemini API returned status ${response.status}: ${errText}. Falling back to structured AI mock data.`);
        return NextResponse.json({
          success: true,
          days: getMockDays(),
          warning: `API returned error status ${response.status}. Fallback mock data served.`
        });
      }

      const resJson = await response.json();
      const textOutput = resJson.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!textOutput) {
        throw new Error('Empty response returned from Gemini API');
      }

      const parsedDays = JSON.parse(textOutput.trim());
      return NextResponse.json({
        success: true,
        days: parsedDays
      });

    } catch (apiErr) {
      console.warn('Failed calling live Gemini API. Falling back to structured AI mock data. Error details:', apiErr);
      return NextResponse.json({
        success: true,
        days: getMockDays(),
        warning: 'Fallback mock data served due to connection or execution error.'
      });
    }

  } catch (err) {
    console.error('Error in api/gemini:', err);
    return NextResponse.json({
      error: err instanceof Error ? err.message : 'Internal Server Error'
    }, { status: 500 });
  }
}
