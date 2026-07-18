import type { Metadata } from "next";
import "./globals.css";
import { UserProvider } from "../lib/userContext";
import { TripProvider } from "../lib/tripContext";
import Header from "../components/Header";
import FloatingActionButton from "../components/FloatingActionButton";

export const metadata: Metadata = {
  title: "WanderFlow: The AI Stranger-Trip Planner",
  description: "Personalized trip coordination matching, custom AI itineraries, and budget planning lobbies for modern adventurers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased flex flex-col min-h-screen">
        <UserProvider>
          <TripProvider>
            <Header />
            <div className="flex-1 w-full">
              {children}
            </div>
            <FloatingActionButton />
          </TripProvider>
        </UserProvider>
      </body>
    </html>
  );
}
