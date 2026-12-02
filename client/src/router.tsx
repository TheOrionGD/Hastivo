import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { ScreenSkeletonLoader } from "./components/common/ScreenSkeletonLoader";
import { getRouterBasePath } from "./lib/localEndpointBridge";

export const getRouter = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60 * 5, // 5 minutes fresh cache
        gcTime: 1000 * 60 * 30, // 30 minutes garbage collection
        refetchOnWindowFocus: false,
        retry: 1,
      },
    },
  });

  const router = createRouter({
    routeTree,
    basepath: getRouterBasePath(),
    context: { queryClient },
    scrollRestoration: true,
    // Enable eager intent-based link preloading (hovers and touch starts preload route code & loaders instantly)
    defaultPreload: "intent",
    defaultPreloadDelay: 50,
    defaultPreloadStaleTime: 1000 * 60 * 5,
    defaultPendingComponent: () => <ScreenSkeletonLoader variant="default" />,
    defaultPendingMinMs: 0,
    defaultPendingMs: 150,
  });

  return router;
};
