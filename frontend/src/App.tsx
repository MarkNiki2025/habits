import { RouterProvider } from "react-router/dom";
import { initializeAuth } from "./features/auth/authSession";
import { router } from "./routes";

initializeAuth();

export default function App() {
  return <RouterProvider router={router} />;
}
