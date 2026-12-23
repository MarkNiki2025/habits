import AppRouter from "./routes";
import { initializeAuth } from "./features/auth/authSession";
initializeAuth();
export default function App() {
  return <AppRouter />;
}