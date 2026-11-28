"use client";

import { isValueExpired } from "next/dist/client/components/segment-cache/cache-map";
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
      const response = await fetch("app/draw", {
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
}
