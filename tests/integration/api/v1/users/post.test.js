import { version as uuidVersion } from "uuid";
import orchestrator from "tests/orchestrator.js";

const usersEndpoint = "http://localhost:3000/api/v1/users";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("POST /api/v1/users", () => {
  describe("Anonymous user", () => {
    test("With unique and valid data", async () => {
      const response = await postUser({
        username: "lucas",
        email: "lucas@example.com",
        password: "password123",
      });
      expect(response.status).toBe(201);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: responseBody.id,
        username: "lucas",
        email: "lucas@example.com",
        password: "password123",
        created_at: responseBody.created_at,
        updated_at: responseBody.updated_at,
      });

      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(new Date(responseBody.created_at).toString()).not.toBe(
        "Invalid Date",
      );
      expect(new Date(responseBody.updated_at).toString()).not.toBe(
        "Invalid Date",
      );
    });

    test("With a duplicated email", async () => {
      const createResponse = await postUser({
        username: "original_user",
        email: "original@example.com",
        password: "password123",
      });
      expect(createResponse.status).toBe(201);

      const response = await postUser({
        username: "different_user",
        email: "ORIGINAL@example.com",
        password: "password123",
      });

      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "O email fornecido já está em uso.",
        action: "Por favor, forneça um email diferente.",
        field: "email",
        status_code: 400,
      });
    });

    test("With a duplicated username", async () => {
      const createResponse = await postUser({
        username: "original_username",
        email: "original_username@example.com",
        password: "password123",
      });
      expect(createResponse.status).toBe(201);

      const response = await postUser({
        username: "ORIGINAL_USERNAME",
        email: "different@example.com",
        password: "password123",
      });

      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "O nome de usuário fornecido já está em uso.",
        action: "Por favor, forneça um nome de usuário diferente.",
        field: "username",
        status_code: 400,
      });
    });
  });
});

async function postUser(userInputValues) {
  return fetch(usersEndpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userInputValues),
  });
}
