import { mountApp } from "./app";
import "./styles.css";

const root = document.querySelector<HTMLElement>("#app");
if (!root) {
  throw new Error("The app root element was not found.");
}

mountApp(root);
