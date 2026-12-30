/* eslint-disable no-restricted-globals */
import {
  cleanupOutdatedCaches,
  createHandlerBoundToURL,
  precacheAndRoute,
} from "workbox-precaching";
import { NavigationRoute, registerRoute } from "workbox-routing";

// Only the app's own build files are cached. Nothing the user types gets here.
cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST);

// Page loads always get the cached shell, so the app opens without a network.
// Paths with a file extension go to the network as usual.
registerRoute(
  new NavigationRoute(createHandlerBoundToURL("/index.html"), {
    denylist: [/\/[^/?]+\.[^/]+$/],
  })
);

// The new version waits until the user agrees: a reload clears typed text.
self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
});
