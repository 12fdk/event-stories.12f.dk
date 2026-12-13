import { useContext } from "react";
import { ConfigContext } from "../utils/configContext";
import { t, type UIStrings } from "./ui";

/** UI strings for the page's locale, inside a React island (reads ConfigContext). */
export function useUi(): UIStrings {
  return t(useContext(ConfigContext)?.locale);
}
