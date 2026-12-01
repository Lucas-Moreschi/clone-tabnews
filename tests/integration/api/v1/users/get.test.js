import orchestrator from "tests/orchestrator.js";

const usersEndpoint = "http://localhost:3000/api/v1/users";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
});

beforeEach(async () => {
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/users/[username]", () => {
  describe("Anonymous user", () => {
    test("With an existing username", async () => {
      const createdUser = await createUser("lucas");
      const response = await fetch(`${usersEndpoint}/lucas`);

      expect(response.status).toBe(200);
      expect(await response.json()).toEqual(createdUser);
    });

    test("With a nonexistent username", async () => {
      const response = await fetch(`${usersEndpoint}/unknown-user`);

      expect(response.status).toBe(404);
      expect(await response.json()).toEqual({
        message: "Usuário não encontrado.",
      });
    });
  });
});

describe("GET /api/v1/users", () => {
  describe("Anonymous user", () => {
    test("With registered users", async () => {
      const createdUser = await createUser("lucas");
      const response = await fetch(usersEndpoint);

      expect(response.status).toBe(200);
      expect(await response.json()).toEqual([createdUser]);
    });
  });
});

async function createUser(username) {
  const response = await fetch(usersEndpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      username,
      email: `${username}@example.com`,
      password: "password123",
    }),
  });

  expect(response.status).toBe(201);
  return response.json();
}
