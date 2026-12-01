import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import "./styles.css";

const queryClient = new QueryClient();

function Shell() {
  return (
    <div className="app-shell">
      <header>
        <strong>SchoolConnect</strong>
        <nav aria-label="Primary">
          <Link to="/">Messages</Link>
          <Link to="/teachers">Teachers</Link>
          <Link to="/location">My location</Link>
          <Link to="/profile">Profile</Link>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Empty title="Messages" text="No conversations yet." />} />
          <Route path="/teachers" element={<Empty title="Teachers" text="No live locations are visible." />} />
          <Route path="/location" element={<LocationPanel />} />
          <Route path="/profile" element={<Empty title="Profile" text="Account settings are protected." />} />
          <Route path="*" element={<Empty title="Page not found" text="The requested page does not exist." />} />
        </Routes>
      </main>
    </div>
  );
}

function Empty({ title, text }: { title: string; text: string }) {
  return (
    <section aria-labelledby="page-title">
      <h1 id="page-title">{title}</h1>
      <p>{text}</p>
    </section>
  );
}

function LocationPanel() {
  return (
    <section aria-labelledby="location-title">
      <h1 id="location-title">Teacher location</h1>
      <p>Sharing is off. You must accept the current privacy notice before sharing can be enabled.</p>
      <button type="button" disabled>Accept notice and share</button>
    </section>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Shell />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
);
