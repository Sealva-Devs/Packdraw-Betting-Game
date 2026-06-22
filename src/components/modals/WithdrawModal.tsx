"use client";

import { useState } from "react";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button as HerouiButton } from "@heroui/react";
import { addToast } from "@/lib/toast";
import { Icon } from "@/components/ui/Icon";
import { Image } from "@heroui/react";
import { formatPrice } from "@/lib/utils/format";
import { createCartWithdrawal } from "@/lib/api/withdrawals";

interface WithdrawModalProps {
  onClose: () => void;
  totalAmount: number; // Total amount available to withdraw
  cartItemIds: string[];
}

interface CryptoOption {
  id: string;
  name: string;
  symbol: string;
  icon: string;
  color: string;
}

const cryptoOptions: CryptoOption[] = [
  { id: "usdt", name: "Tether", symbol: "USDT", icon: "usdt", color: "#26A17B" },
  { id: "btc", name: "Bitcoin", symbol: "BTC", icon: "btc", color: "#F7931A" },
  { id: "usdc", name: "USD Coin", symbol: "USDC", icon: "usdc", color: "#3E73C4" },
  { id: "eth", name: "Ethereum", symbol: "ETH", icon: "eth", color: "#627EEA" },
  { id: "sol", name: "Solana", symbol: "SOL", icon: "solana", color: "gradient" },
  { id: "trx", name: "Tron", symbol: "TRX", icon: "trx", color: "#EF0027" },
  { id: "ltc", name: "Litecoin", symbol: "LTC", icon: "ltc", color: "#BFBBBB" },
];

function normalizeToken(token: string): string {
  return token.trim().toLowerCase();
}

function isValidAddressForToken(token: string, address: string): boolean {
  const t = normalizeToken(token);
  const a = address.trim();
  if (!a) return false;

  // ETH / USDT / USDC: treat as EVM addresses for now.
  if (t === "eth" || t === "usdt" || t === "usdc") {
    return /^0x[a-fA-F0-9]{40}$/.test(a);
  }

  // BTC: legacy + bech32
  if (t === "btc") {
    return /^(bc1[0-9a-z]{25,62}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})$/.test(a);
  }

  // LTC: legacy + bech32
  if (t === "ltc") {
    return /^(ltc1[0-9a-z]{25,62}|[LM3][a-km-zA-HJ-NP-Z1-9]{26,33})$/.test(a);
  }

  // TRX
  if (t === "trx") {
    return /^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(a);
  }

  // SOL
  if (t === "sol") {
    return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(a);
  }

  return false;
}

export default function WithdrawModal({ onClose, totalAmount, cartItemIds }: WithdrawModalProps) {
  const [selectedCrypto, setSelectedCrypto] = useState<string | null>(null);
  const [walletAddress, setWalletAddress] = useState("");
  const [showWithdrawDetails, setShowWithdrawDetails] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedCryptoData = selectedCrypto ? cryptoOptions.find(c => c.id === selectedCrypto) : null;
  const transactionFee = 0.5; // Mock transaction fee
  const withdrawAmount = totalAmount - transactionFee;
  const addressTouched = walletAddress.trim().length > 0;
  const addressValid =
    Boolean(selectedCrypto) && isValidAddressForToken(selectedCrypto ?? "", walletAddress);

  const handleCryptoSelect = (cryptoId: string) => {
    setSelectedCrypto(cryptoId);
    setShowWithdrawDetails(true);
  };

  const handleBack = () => {
    setShowWithdrawDetails(false);
    setSelectedCrypto(null);
    setWalletAddress("");
  };

  const handleConfirm = async () => {
    if (!selectedCrypto || !walletAddress) return;

    if (!Array.isArray(cartItemIds) || cartItemIds.length === 0) {
      addToast({
        title: "Select items",
        description: "Please select cart items to withdraw.",
        color: "warning",
      });
      return;
    }

    if (!isValidAddressForToken(selectedCrypto, walletAddress)) {
      addToast({
        title: "Invalid address",
        description: `The address is not valid for ${selectedCryptoData?.symbol ?? selectedCrypto}.`,
        color: "danger",
      });
      return;
    }

    const intentId =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `withdraw_${Date.now()}`;

    try {
      setIsSubmitting(true);
      await createCartWithdrawal({
        intentId,
        token: selectedCrypto,
        address: walletAddress.trim(),
        cartItemIds,
      });
      addToast({
        title: "Withdrawal requested",
        description: "Your withdrawal request has been created.",
        color: "success",
      });
      onClose();
    } catch (e: any) {
      addToast({
        title: "Withdrawal failed",
        description: e?.response?.data?.error?.message ?? e?.message ?? "Invalid request",
        color: "danger",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      size="xl"
      classNames={{
        base: "bg-[#10151D] border border-[rgba(63,71,84,0.24)] rounded-[20px] relative",
        backdrop: "bg-black/50",
      }}
    >
      <ModalContent className={`p-5`}>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1 pb-0">
              <h2 className="text-lg leading-[20px] tracking-[-0.02em] font-medium text-white">
                Withdraw Crypto
              </h2>
            </ModalHeader>
            <ModalBody className="gap-5 pt-5">
              {!showWithdrawDetails ? (
                /* Crypto Selection View */
                <>
                  {/* Crypto Options */}
                  <div className="flex flex-col items-start gap-2 w-full">
                    {/* First Row - 4 cryptos */}
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 items-center gap-2 w-full">
                      {cryptoOptions.map((crypto) => (
                        <button
                          key={crypto.id}
                          onClick={() => handleCryptoSelect(crypto.id)}
                          className="flex flex-col justify-center items-center gap-2.5 w-[120px] h-[120px] rounded-lg bg-transparent hover:bg-[rgba(63,71,84,0.12)] transition-all"
                        >
                          {/* Crypto Icon */}
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center"
                            style={{ backgroundColor: crypto.color === "gradient" ? "#000000" : crypto.color }}
                          >
                            {crypto.icon && (
                              <Image
                                src={`/assets/icons/${crypto.icon}.svg`}
                                alt={crypto.symbol}
                                width={32}
                                height={32}
                                className="w-8 h-8"
                              />
                            )}
                            {!crypto.icon && (
                              <span className="text-white text-xs font-bold">
                                {crypto.symbol.charAt(0)}
                              </span>
                            )}
                          </div>
                          {/* Crypto Name and Symbol */}
                          <div className="flex flex-col items-center gap-1">
                            <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white">
                              {crypto.name}
                            </span>
                            <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-[#555F71]">
                              {crypto.symbol}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Instruction Text */}
                  <p className="text-xs leading-[13px] tracking-[-0.02em] font-medium text-[#555F71] text-center w-full">
                    Pick a cryptocurrency above to start your withdrawal
                  </p>
                </>
              ) : (
                /* Withdraw Details View */
                <div className="flex flex-col items-start gap-5 w-full">
                  {/* Currency and Amount Info */}
                  <div className="flex flex-row justify-between items-center w-full">
                    <div className="flex flex-col items-start gap-3">
                      <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-[#555F71]">
                        Currency
                      </span>
                      <span className="text-lg leading-[20px] tracking-[-0.02em] font-medium text-white">
                        {selectedCryptoData?.name} ({selectedCryptoData?.symbol})
                      </span>
                    </div>
                    <div className="flex flex-col items-end gap-3">
                      <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-[#555F71]">
                        Amount
                      </span>
                      <span className="text-lg leading-[20px] tracking-[-0.02em] font-medium text-white">
                        ${formatPrice(withdrawAmount.toString())}
                      </span>
                    </div>
                  </div>

                  {/* Transaction Fee Notice */}
                  <p className="text-sm leading-[140%] tracking-[-0.02em] font-medium text-[#555F71]">
                    Transaction fees are deducted from your withdrawal amount. To minimize fees, consider batching multiple requests.
                  </p>

                  {/* Address Input */}
                  <div className="flex flex-col items-start gap-2 w-full">
                    <label className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white">
                      Enter {selectedCryptoData?.name} Address
                    </label>
                    <div className="flex flex-row items-center px-0 pr-3 py-0.5 gap-1 w-full h-9 bg-[#06080B] border border-[rgba(63,71,84,0.24)] rounded-md">
                      {/* Crypto Icon */}
                      <div className="w-9 h-9 flex items-center justify-center bg-[rgba(63,71,84,0.12)] shrink-0">
                        {selectedCryptoData?.icon && (
                          <Image
                            src={`/assets/icons/${selectedCryptoData.icon}.svg`}
                            alt={selectedCryptoData.symbol}
                            width={28}
                            height={28}
                            className="w-7 h-7"
                          />
                        )}
                      </div>
                      {/* Address Input */}
                      <input
                        type="text"
                        value={walletAddress}
                        onChange={(e) => setWalletAddress(e.target.value)}
                        placeholder={`Enter ${selectedCryptoData?.name} address`}
                        className="flex-1 bg-transparent border-0 text-white placeholder:text-[#555F71] outline-none min-w-0 h-auto text-sm"
                      />
                    </div>
                    {addressTouched && !addressValid && (
                      <span className="text-xs leading-[13px] tracking-[-0.02em] font-medium text-red-400">
                        Invalid {selectedCryptoData?.symbol ?? ""} address
                      </span>
                    )}
                    {/* Transaction Fee */}
                    <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-[#555F71]">
                      Transaction Fee: ${formatPrice(transactionFee.toString())} USD
                    </span>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-row items-center gap-2 w-full">
                    <HerouiButton
                      onPress={handleBack}
                      className="flex-1 h-9 px-4 bg-[rgba(63,71,84,0.24)] rounded-full text-white text-sm leading-[15px] tracking-[-0.02em] font-medium"
                    >
                      Cancel
                    </HerouiButton>
                    <HerouiButton
                      onPress={handleConfirm}
                      isDisabled={!walletAddress.trim() || !addressValid || isSubmitting}
                      className="flex-1 h-9 px-4 bg-[#003E82] rounded-full text-white text-sm leading-[15px] tracking-[-0.02em] font-medium disabled:opacity-50"
                    >
                      {isSubmitting ? "Submitting..." : "Confirm"}
                    </HerouiButton>
                  </div>
                </div>
              )}
            </ModalBody>
            <ModalFooter className="hidden">
              {/* Footer hidden as per design */}
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
