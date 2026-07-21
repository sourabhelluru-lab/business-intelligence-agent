import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/reports")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const { fetchBoardByName } = await import("@/services/monday/client.server");
          const {
            processDeals,
            processWorkOrders,
          } = await import("@/services/data/processor.server");

          const [dealsBoard, workOrdersBoard] = await Promise.all([
            fetchBoardByName("Deals"),
            fetchBoardByName("Work Orders"),
          ]);

          const dealsResult = processDeals(dealsBoard);
          const workOrdersResult = processWorkOrders(workOrdersBoard);

          return Response.json({
            deals: dealsResult.records,
            workOrders: workOrdersResult.records,
          });
        } catch (err) {
          const message =
            err instanceof Error ? err.message : "Unknown error";

          return Response.json(
            {
              error: message,
            },
            {
              status: 500,
            },
          );
        }
      },
    },
  },
});