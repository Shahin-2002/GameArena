import validator from "fastest-validator";

const v = new validator();

const phoneRegex = /^[0-9+\-()\\s]{8,20}$/;
const allowedGames = [
  "کلش رویال",
  "کلش آف کلنز",
  "پابجی",
  "کال اف دیوتی",
  "پلاتو",
];

const updateProfileSchema = {
  username: { type: "string", min: 3, max: 30, optional: true },
  displayName: { type: "string", min: 2, max: 50, optional: true },
  phoneNumber: { type: "string", pattern: phoneRegex, optional: true },
  removeAvatar: { type: "boolean", optional: true },
  gameAccounts: {
    type: "array",
    optional: true,
    items: {
      type: "object",
      props: {
        game: { type: "enum", values: allowedGames },
        accountName: { type: "string", min: 2, max: 50 },
      },
      strict: true,
    },
  },
  $$strict: true,
};

export const updateProfileValidator = v.compile(updateProfileSchema);
