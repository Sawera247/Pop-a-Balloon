import React, { useState } from "react";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup
} from "firebase/auth";
import { auth } from "../auth/Firebase";
import { useNavigate } from "react-router-dom";

export default function AuthForm() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");

  const googleProvider = new GoogleAuthProvider();

  const handleGoogleSignIn = async () => {
    setMessage("");
    try {
      await signInWithPopup(auth, googleProvider);
      setMessage("Logged in with Google!");
      navigate('/game/start');
    } catch (error) {
      setMessage("Error: " + error.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!isLogin) {
      if (password !== confirmPassword)
        return setMessage("Error: Passwords do not match.");

      if (!/[^A-Za-z0-9]/.test(password))
        return setMessage("Error: Password must include at least one symbol (!@#$ etc.)");

      if (fullName.trim().length < 3)
        return setMessage("Error: Enter a valid full name.");
    }

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
        setMessage("Logged in successfully!");
        navigate('/game/start');
      } else {
        const user = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(user.user, { displayName: fullName });
        setMessage("Account created successfully!");
        navigate('/game/start');
      }
    } catch (error) {
      setMessage("Error: " + error.message);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-main">
      <div className="bg-secondary shadow-lg rounded-lg p-8 w-full max-w-md text-main">

        <h2 className="text-3xl font-bold text-center mb-6 text-accent">
          {isLogin ? "Login" : "Sign Up"}
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          {!isLogin && (
            <input 
              type="text"
              placeholder="Full Name"
              className="border border-gray-600 p-3 rounded bg-main text-main placeholder-gray-400 focus:outline-accent"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          )}

          <input 
            type="email"
            placeholder="Email"
            className="border border-gray-600 p-3 rounded bg-main text-main placeholder-gray-400 focus:outline-accent"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input 
            type="password"
            placeholder="Password"
            className="border border-gray-600 p-3 rounded bg-main text-main placeholder-gray-400 focus:outline-accent"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {!isLogin && (
            <input 
              type="password"
              placeholder="Confirm Password"
              className="border border-gray-600 p-3 rounded bg-main text-main placeholder-gray-400 focus:outline-accent"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          )}

          <button 
            type="submit"
            className="bg-accent p-3 rounded font-semibold hover:bg-purple-600"
          >
            {isLogin ? "Login" : "Create Account"}
          </button>
        </form>

        <button 
          onClick={handleGoogleSignIn}
          className="border border-gray-600 w-full p-3 rounded mt-3 flex justify-center items-center gap-2 hover:bg-gray-700"
        >
          <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg" 
               alt="google" className="w-5"/> 
          Continue with Google
        </button>

        {message && (
          <p className={`mt-4 text-center font-medium ${
            message.startsWith("Error") ? "text-red-500" : "text-accent"
          }`}>
            {message}
          </p>
        )}

        <p className="text-center mt-4">
          <button className="text-accent underline"
            onClick={() => setIsLogin(!isLogin)}
          >
            {isLogin ? "Create new account" : "Already have an account? Login"}
          </button>
        </p>
      </div>
    </div>
  );
}
