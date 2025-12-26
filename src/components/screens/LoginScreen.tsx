import React, { useState } from "react";
import { type Screen } from "../../App";

interface Props {
  onNavigate: (screen: Screen) => void;
}

export const LoginScreen: React.FC<Props> = ({ onNavigate }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Login failed");
        return;
      }

      localStorage.setItem("token", data.token);
      alert("Login successful!");
      onNavigate("home");
    } catch (err) {
      console.error(err);
      setError("Server error");
    }
  };

  return (
    <div className="flex justify-center items-center h-screen bg-background">
      <form
        onSubmit={handleLogin}
        className="bg-card p-6 rounded-xl shadow-md w-80 flex flex-col"
      >
        <h2 className="text-xl font-bold text-center mb-4 text-foreground">
          Login
        </h2>

        <input
          type="email"
          placeholder="Email"
          className="mb-3 p-2 border rounded-md"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          className="mb-3 p-2 border rounded-md"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error && <p className="text-red-500 text-sm mb-2">{error}</p>}

        <button
          type="submit"
          className="bg-primary text-white py-2 rounded-md hover:opacity-90 transition"
        >
          Login
        </button>

        <p className="text-center mt-3 text-sm text-muted-foreground">
          Don’t have an account?{" "}
          <button
            type="button"
            className="text-primary underline"
            onClick={() => onNavigate("signup")}
          >
            Sign up
          </button>
        </p>
      </form>
    </div>
  );
};
