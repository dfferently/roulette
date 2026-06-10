import { createBrowserRouter } from "react-router";
import { RoulettePage } from "./RoulettePage";
import { SettingsPage } from "./SettingsPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: RoulettePage,
  },
  {
    path: "/settings",
    Component: SettingsPage,
  }
]);
