"use client";

import { useState } from "react";

export default function Home() {
  //event details
  const [groupName, setGroupName] = useState("");
  const [budget, setBudget] = useState("");
  const [exchangeDate, setExchangeDate] = useState("");

  //participant list
  const [participants, setParticipants] = useState([
    { name: "", email: "" },
    { name: "", email: "" },
    { name: "", email: "" },
  ]);

  //loading n status msgs
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  //participant functions
  const addParticipant = () => {
    setParticipants([...participants, { name: "", email: "" }]);
  };

  const removeParticipant = (index: number) => {
    const updated = participants.filter((_, i) => i !== index);
    setParticipants(updated);
  };

  const updateParticipant = (
    index: number,
    field: "name" | "email",
    value: string,
  ) => {
    const updated = [...participants];
    updated[index][field] = value;
    setParticipants(updated);
  };

  //sends data
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    //sends rq to api
    try {
      const response = await fetch("/api/draw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          participants,
          budget,
          exchangeDate,
          groupName,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.error || "something went wrong");
      } else {
        setMessage("secret santa emails sent! have fun :)");
      }
    } catch (error) {
      setMessage("failed to connect to the server");
    } finally {
      setLoading(false);
    }
  };

  //ui!!!! :DDDD
  return (
    <div className="min-h-screen bg-[#f5ebe0] text-[#4a3525] py-12 px-4">
      <main className="max-w-xl mx-auto p-6">
        <div className="text-center -mb-8 -mt-8">
          <img
            src="/logo.png"
            alt="my secret santa"
            className="w-64 h-auto mx-auto"
            style={{ imageRendering: "pixelated" }}
          />
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* event details*/}
          <div className="bg-[#f3e5d8] p-5 border-2 border-[#4a3525] space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider">
              event details
            </h2>
            <input
              type="text"
              placeholder="group Name (eg. da goats)"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              className="w-full p-2 bg-[#fffdf9] border-2 border-[#4a3525] focus: outline-none focus:bg-white"
            />
            <input
              type="text"
              placeholder="budget (eg. $25)"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="w-full p-2 bg-[#fffdf9] border-2 border-[#4a3525] focus: outline-none focus:bg-white"
            />
            <input
              type="text"
              placeholder="exchange date (eg. dec 24)"
              value={exchangeDate}
              onChange={(e) => setExchangeDate(e.target.value)}
              className="w-full p-2 bg-[#fffdf9] border-2 border-[#4a3525] focus: outline-none focus:bg-white"
            />
          </div>

          {/*participant rows*/}
          <div className="bg-[#f3e5d8] p-5 border-2 border-[#4a3525] space-y-3">
            <h2 className="text-xl font-semibold">participants</h2>
            {participants.map((person, index) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  placeholder="name"
                  required
                  value={person.name}
                  onChange={(e) =>
                    updateParticipant(index, "name", e.target.value)
                  }
                  className="flex-1 min-w-0 p-2 bg-[#d4c19b] border-2 border-[#4a3525] focus: outline-none focus:bg-white"
                />
                <input
                  type="email"
                  placeholder="email"
                  required
                  value={person.email}
                  onChange={(e) =>
                    updateParticipant(index, "email", e.target.value)
                  }
                  className="flex-1 p-2 bg-[#fffdf9] border-2 border-[#4a3525] focus: outline-none focus:bg-white"
                />
                {participants.length > 3 && (
                  <button
                    type="button"
                    onClick={() => removeParticipant(index)}
                    className="px-3 py-2 font-bold text-[#c84b31] bg-[#fffdf9] hover:bg-[#f3e5d8] border-2 border-[#4a3525]  cursor-pointer"
                  >
                    x remove person
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={addParticipant}
              className="w-full py2 text-sm font-bold bg-[#fffdf9] hover:bg-[#f5ebe0] border-2 border-dashed border-[#4a3525]  cursor-pointer"
            >
              + add person
            </button>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#c84b31] hover:bg-[a83820] disabled:opacity-50 text-[#fffdf9] font-bold border-2 border-[#4a3525] shadow-[4px_4px_0px_0px_#4a3525] active-translate-x-[2px] active:translate-y-[2px] transition cursor-pointer"
          >
            {loading ? "sending emails..." : "draw names and send emails c:"}
          </button>
          {message && (
            <div className="p-4 bg-[#f3e5d8] border-2 border-[#4a3525] text-center text-sm font-bold">
              {message}
            </div>
          )}
        </form>
      </main>
    </div>
  );
}
