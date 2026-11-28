import { NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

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
      await resend.emails.send({
        from: "secret santa <onboarding@resend.dev>",
        to: match.giver.email,
        subject: `your secret santa for ${groupName || "our gift exchange"}`,
        html: `
                <div style="font-family: sans-serif; line-height: 1;">
                    <h2>merry christmas, ${match.giver.name}!</h2>
                    <p>the secret santa draw for ${groupName || "the group"} is here!!</p>
                    <p style="font-size: 18px; background: #f4f4f5; padding: 12px; border-radius: 8px;">you're buying a gift for: <strong>${match.recipient.name}</strong></p>
                    <ul>
                        <li>budget: ${budget || "not specified"}</li>
                        <li>exchange date: ${exchangeDate || "to be decided..."}</li>
                    </ul>
                    <p>not a word to anyone!!!</p>
                </div>`,
      });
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
