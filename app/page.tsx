import { redirect } from 'next/navigation';

export default function Home() {
  // Middleware handles auth, but if we land here authenticated, redirect to role dashboard 
  // via a client component or server redirect logic if needed. For simplicity, we can 
  // just let the middleware catch "/" and redirect based on the token payload, 
  // which is already implemented in `middleware.ts`.
  
  // If no token (unlikely due to middleware) or token doesn't have a valid role,
  // push them to login
  redirect('/login');
}
