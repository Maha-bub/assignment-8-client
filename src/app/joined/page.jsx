import JoinedEvents from "@/app/components/JoinedEvents";

// Private page: src/proxy.js redirects signed-out visitors to /auth/signin.
export const metadata = {
  title: "Joined Events",
  description: "All the events you have joined, sorted by event date",
};

export default function JoinedEventsPage() {
  return <JoinedEvents />;
}
