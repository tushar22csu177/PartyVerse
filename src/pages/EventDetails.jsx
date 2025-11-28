import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchEvent } from "../hooks/useEvents";
import Navigation from "../components/ui/Navigation";
import "./EventDetails.css";

export default function EventDetails() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await fetchEvent(id);
        setEvent(data);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    }
    load();
  }, [id]);

  if (loading) return <p>Loading...</p>;
  if (!event) return <p>Event not found</p>;

  return (
    <div className="eventdetails-root">
      <Navigation />

      <div className="eventdetails-container">
        {event.imageUrl && (
          <img
            src={event.imageUrl}
            alt="event banner"
            className="eventdetails-banner"
          />
        )}

        <h1 className="eventdetails-title">{event.title}</h1>

        <span className={`eventdetails-status ${event.status}`}>
          {event.status === "live"
            ? "🔥 LIVE NOW"
            : event.status === "upcoming"
            ? "⏳ Upcoming"
            : "✔ Ended"}
        </span>

        <div className="eventdetails-info">
          <p><strong>Date:</strong> {event.date}</p>
          <p><strong>Time:</strong> {event.time}</p>
          <p><strong>Venue:</strong> {event.venue}</p>
        </div>

        <p className="eventdetails-description">{event.description}</p>

        {event.status === "live" ? (
          <button className="eventdetails-joinbtn">Join Live Event</button>
        ) : (
          <button className="eventdetails-secondary">Not Live Yet</button>
        )}

        <Link to="/events" className="eventdetails-back">
          ← Back to Events
        </Link>
      </div>
    </div>
  );
}
