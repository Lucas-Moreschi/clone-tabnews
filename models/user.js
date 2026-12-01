import database from "infra/database.js";
import { ValidationError } from "infra/errors.js";

async function create(userInputValues) {
  await validateUniqueEmail(userInputValues.email);
  await validateUniqueUsername(userInputValues.username);

  const newUser = await runInsertUserQuery(userInputValues);
  return newUser;

  async function runInsertUserQuery(userInputValues) {
    const result = await database.query({
      text: "INSERT INTO users (username, email, password) VALUES ($1, $2, $3) RETURNING *",
      values: [
        userInputValues.username,
        userInputValues.email,
        userInputValues.password,
      ],
    });
    return result.rows[0];
  }

  async function validateUniqueEmail(email) {
    const result = await database.query({
      text: "SELECT email FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1",
      values: [email],
    });

    if (result.rows.length > 0) {
      throw new ValidationError({
        message: "O email fornecido já está em uso.",
        action: "Por favor, forneça um email diferente.",
        field: "email",
      });
    }
  }

  async function validateUniqueUsername(username) {
    const result = await database.query({
      text: "SELECT username FROM users WHERE LOWER(username) = LOWER($1) LIMIT 1",
      values: [username],
    });

    if (result.rows.length > 0) {
      throw new ValidationError({
        message: "O nome de usuário fornecido já está em uso.",
        action: "Por favor, forneça um nome de usuário diferente.",
        field: "username",
      });
    }
  }
}

async function getByUsername(username) {
  const result = await database.query({
    text: "SELECT * FROM users WHERE LOWER(username) = LOWER($1) LIMIT 1",
    values: [username],
  });

  return result.rows[0];
}

async function getAll() {
  const result = await database.query({
    text: "SELECT * FROM users",
    values: [],
  });
  return result.rows;
}

const user = {
  create,
  getByUsername,
  getAll,
};

export default user;
