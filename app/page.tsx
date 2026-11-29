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
    <main className="max-w-xl mx-auto p-6">
      <div className="text-center mb-8">
        <img
          src="/logo.png"
          alt="my secret santa"
          className="w-64 h-auto mx-auto"
          style={{ imageRendering: "pixelated" }}
        />
      </div>
      <div className="space-y-3 ">
        <h2 className="text-xl font-semibold">event details</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* event details*/}
        <div className="space-y-3">
          <input
            type="text"
            placeholder="group Name (eg. da goats)"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            className="w-full p-2 border rounded"
          />
          <input
            type="text"
            placeholder="budget (eg. $25)"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="w-full p-2 border rounded"
          />
          <input
            type="text"
            placeholder="exchange date (eg. dec 24)"
            value={exchangeDate}
            onChange={(e) => setExchangeDate(e.target.value)}
            className="w-full p-2 border rounded"
          />
        </div>

        {/*participant rows*/}
        <div className="space-y-3">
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
                className="flex-1 p-2 border rounded"
              />
              <input
                type="email"
                placeholder="email"
                required
                value={person.email}
                onChange={(e) =>
                  updateParticipant(index, "email", e.target.value)
                }
                className="flex-1 p-2 border rounded"
              />
              {participants.length > 3 && (
                <button
                  type="button"
                  onClick={() => removeParticipant(index)}
                  className="px-3 py-2 text-red-600 border rounded"
                >
                  x remove person
                </button>
              )}
            </div>
          ))}

          <button
            type="button"
            onClick={addParticipant}
            className="px-4 py-2 border rounded"
          >
            + add person
          </button>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-red-600 text-white font-bold rounded"
        >
          {loading ? "sending emails..." : "draw names and send emails c:"}
        </button>

        {message && <p className="text-center font-medium mt-4">{message}</p>}
      </form>
    </main>
  );
}
