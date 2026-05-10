// Backend configuration from environment variables

export const config = {
  port: parseInt(process.env.PORT || "3001", 10),
  jwtSecret: process.env.JWT_SECRET || "mealchain-jwt-secret-dev",
  jwtExpiresIn: "7d",

  blockchain: {
    rpcUrl: process.env.BLOCKCHAIN_RPC_URL || "https://api.devnet.solana.com",
    programId:
      process.env.BLOCKCHAIN_PROGRAM_ID ||
      "MeAlChAinMocKProGramID1234567890abcdef",
    mealTokenMint:
      process.env.MEAL_TOKEN_MINT ||
      "MeaLToKenMoCkMintAddRess1234567890ab",
    network: process.env.BLOCKCHAIN_NETWORK || "devnet",
  },

  ai: {
    apiKey: process.env.AI_API_KEY || "sk-mock-openai-key",
    apiUrl: process.env.AI_API_URL || "https://api.openai.com/v1",
  },

  sustainability: {
    co2PerMealKg: 2.5, // Average CO₂ saved per meal not wasted
    wastePerMealKg: 0.35, // Average kg of food waste per meal
    rewardPointsPerMeal: 10,
  },
};
