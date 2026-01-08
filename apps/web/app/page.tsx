"use client";

import AuthForm from "../components/auth-forms";
import { authClient } from "../lib/auth-client";

export default function Home() {
  const { data: session, isPending: isLoading } = authClient.useSession();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-white">
        <p className="text-gray-900">Loading...</p>
      </div>
    );
  }

  if (session) {
    return (
      <div className="min-h-full bg-white flex flex-col justify-center px-6 py-12 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-sm text-center">
          <h1 className="text-3xl font-bold mb-4 text-gray-900">Welcome!</h1>
          <p className="mb-4 text-gray-600">You are signed in as: {session.user?.email}</p>
          <button
            onClick={() => authClient.signOut()}
            className="rounded-md bg-red-600 px-3 py-1.5 text-sm/6 font-semibold text-white hover:bg-red-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return <AuthForm />;
}