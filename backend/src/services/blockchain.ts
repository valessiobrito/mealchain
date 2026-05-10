// Mock Blockchain Service
// Simulates Solana/Colosseum smart contract interactions

import { v4 as uuidv4 } from "uuid";

class MockBlockchainService {
  private network: string;
  private programId: string;

  constructor() {
    this.network = process.env.BLOCKCHAIN_NETWORK || "devnet";
    this.programId =
      process.env.BLOCKCHAIN_PROGRAM_ID ||
      "MeAlChAinMocKProGramID1234567890abcdef";
  }

  // Generate a mock transaction signature
  private generateSignature(): string {
    return uuidv4().replace(/-/g, "").slice(0, 88);
  }

  // Simulate connecting a wallet
  async connectWallet(walletAddress: string): Promise<{
    success: boolean;
    address: string;
    balance: number;
    network: string;
  }> {
    // Simulate network delay
    await this.delay(800);

    return {
      success: true,
      address: walletAddress,
      balance: Math.random() * 10, // Mock SOL balance
      network: this.network,
    };
  }

  // Simulate tokenizing a meal package on-chain
  async tokenizeMealPackage(
    userId: string,
    mealsIncluded: number,
    price: number
  ): Promise<string> {
    await this.delay(1200);

    const signature = this.generateSignature();
    console.log(
      `[Blockchain Mock] Tokenized ${mealsIncluded} meals for user ${userId.slice(0, 8)} | Signature: ${signature.slice(0, 16)}...`
    );

    return signature;
  }

  // Simulate validating a meal subscription on-chain
  async validateSubscription(
    packageTokenMint: string
  ): Promise<{
    valid: boolean;
    mealsRemaining: number;
    expiryDate: string;
  }> {
    await this.delay(500);

    return {
      valid: true,
      mealsRemaining: Math.floor(Math.random() * 30),
      expiryDate: new Date(
        Date.now() + 30 * 24 * 60 * 60 * 1000
      ).toISOString(),
    };
  }

  // Simulate reward token minting
  async mintRewardTokens(
    userWallet: string,
    amount: number
  ): Promise<{
    signature: string;
    mintAddress: string;
    amount: number;
  }> {
    await this.delay(1000);

    return {
      signature: this.generateSignature(),
      mintAddress: "ReWaRdMoCkMintAddRess9876543210zyxwvu",
      amount,
    };
  }

  // Simulate transferring meal tokens
  async transferMealTokens(
    fromWallet: string,
    toWallet: string,
    amount: number
  ): Promise<{
    signature: string;
    success: boolean;
  }> {
    await this.delay(900);

    return {
      signature: this.generateSignature(),
      success: true,
    };
  }

  // Get mock transaction history for a wallet
  async getTransactionHistory(
    walletAddress: string
  ): Promise<
    {
      signature: string;
      type: string;
      amount: number;
      timestamp: string;
    }[]
  > {
    await this.delay(600);

    const types = [
      "PACKAGE_PURCHASE",
      "MEAL_REDEMPTION",
      "REWARD_EARNED",
      "TOKEN_TRANSFER",
    ];

    return Array.from({ length: 10 }, (_, i) => ({
      signature: this.generateSignature(),
      type: types[i % types.length],
      amount: Math.floor(Math.random() * 100),
      timestamp: new Date(
        Date.now() - i * 24 * 60 * 60 * 1000
      ).toISOString(),
    }));
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

export const mockBlockchainService = new MockBlockchainService();
