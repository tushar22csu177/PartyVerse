import api from "../lib/api";

// get ALL events
export async function fetchEvents() {
  const res = await api.get("/events");
  return res.data.events;
}

// get ONE event
export async function fetchEvent(id) {
  const res = await api.get(`/events/${id}`);
  return res.data.event;
}

// create event (supports image FormData)
export async function createEvent(data) {
  const formData = new FormData();
  for (const key in data) {
    formData.append(key, data[key]);
  }

  const res = await api.post("/events", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return res.data.event;
}
