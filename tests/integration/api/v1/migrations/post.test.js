import orchestrator from "tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
});

describe("POST /api/v1/migrations", () => {
  describe("Anonymous user", () => {
    describe("Running pending migrations", () => {
      test("Applying pending migrations only once", async () => {
        const firstResponse = await fetch(
          "http://localhost:3000/api/v1/migrations",
          {
            method: "POST",
          },
        );
        expect(firstResponse.status).toBe(201);

        const firstResponseBody = await firstResponse.json();

        expect(firstResponseBody).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              path: expect.any(String),
              name: expect.any(String),
              timestamp: expect.any(Number),
            }),
          ]),
        );

        const secondResponse = await fetch(
          "http://localhost:3000/api/v1/migrations",
          {
            method: "POST",
          },
        );
        expect(secondResponse.status).toBe(200);

        const secondResponseBody = await secondResponse.json();

        expect(secondResponseBody).toEqual([]);
      });
    });
  });
});
