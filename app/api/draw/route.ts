import { NextResponse } from "next/server";

interface Participant {
  name: string;
  email: string;
}

//randomly shuffles list
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const participants: Participant[] = body.participants;
    const { budget, exchangeDate, groupName } = body;

    if (!participants || participants.length < 3) {
      return NextResponse.json(
        { error: "you need to have at least 3 people for secret santa!!" },
        { status: 400 },
      );
    }

    const shuffled = shuffleArray(participants);
    const assignments = shuffled.map((giver, index) => {
      const recipient = shuffled[(index + 1) % shuffled.length];
      return { giver, recipient };
    });

    //sends email
    for (const match of assignments) {
      const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          accept: "application/json",
          "api-key": process.env.vercel_secret_santa!,
          "content-type": "application/json",
        },

        body: JSON.stringify({
          sender: { name: "secret santa", email: "ningwaverse@gmail.com" },
          to: [{ email: match.giver.email, name: match.giver.name }],
          subject: `your secret santa for ${groupName || "our gift exchange"},`,
          htmlContent: `
            <div style="font=family: sans-serif; line-height: 1.5;">
              <h2>merry christmas, ${match.giver.name}!</h2>
              <p>the secret santa draw for ${groupName || "the group"} is here!!</p>
              <p style="font-size: 18px; background: #f4f4f5; padding: 12px; border-radius: 8px;">
              you're buying a gift for: <strong>${match.recipient.name}</strong>
              </p>
              <ul>
                <li>budget: ${budget || "not specified"}</li>
                <li>exchange date: ${exchangeDate || "to be decided..."}</li>
              </ul>
              <p>not a word to anyone!!!</p>
            </div>
          `,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Brevo API error", errorData);
        throw new Error("Failed to send email via Brevo");
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("secret santa error: ", error);
    return NextResponse.json(
      { error: "something went wrong sending the emails" },
      { status: 500 },
    );
  }
}
