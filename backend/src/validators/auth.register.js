import validator from "fastest-validator";

const v = new validator();

const registerSchema = {
  username: { type: "string", min: 3, max: 30 },
  email: { type: "email" },
  password: { type: "string", min: 6, max: 100 },
  confirmPassword: { type: "equal", field: "password" },
  $$strict: true,
};

export const registerValidator = v.compile(registerSchema);
