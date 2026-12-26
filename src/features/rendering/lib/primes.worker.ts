import { countPrimes, LIMIT } from "./work";

self.onmessage = () => self.postMessage(countPrimes(0, LIMIT));
