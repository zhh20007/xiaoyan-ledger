import { analyze } from "./signals.js";
self.onmessage = ({ data }) => {
  try {
    self.postMessage(analyze(data));
  } catch {
    self.postMessage({ error: true });
  }
};
