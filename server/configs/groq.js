// Groq model used by all AI features. Override with GROQ_MODEL in .env if Groq retires it.
export const getGroqModel = () => process.env.GROQ_MODEL || "openai/gpt-oss-120b";
