"use client";

import { useEffect, useMemo, useState } from "react";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button as HerouiButton, Input, Snippet } from "@heroui/react";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Image } from "@heroui/react";
import { startNowPaymentsDeposit } from "@/lib/api/deposits";
import { getWalletBalance } from "@/lib/api/wallet";
import { getAffiliateStats } from "@/lib/api/affiliates";
import { useAuthStore } from "@/store/auth.store";
import { useWebSocket } from "@/lib/websocket";

function formatTimeLeft(expiryIso: string): string {
  const end = new Date(expiryIso).getTime();
  const now = Date.now();
  const ms = Math.max(0, end - now);
  if (ms <= 0) return "Expired";
  const s = Math.floor(ms / 1000) % 60;
  const m = Math.floor(ms / 60000) % 60;
  const h = Math.floor(ms / 3600000) % 24;
  const d = Math.floor(ms / 86400000);
  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

interface DepositModalProps {
  onClose: () => void;
}

interface CryptoOption {
  id: string;
  name: string;
  symbol: string;
  icon: string;
  color: string;
  token: string;
  network: string;
}

const cryptoOptions: CryptoOption[] = [
  { id: "usdterc20", name: "Tether", symbol: "USDT", icon: "usdterc20", token: "USDTERC20", color: "#26A17B", network: "Ethereum-mainnet" },
  { id: "btc", name: "Bitcoin", symbol: "BTC", icon: "btc", token: "BTC", color: "#F7931A", network: "Bitcoin-mainnet" },
  { id: "usdc", name: "USD Coin", symbol: "USDC", icon: "usdc", token: "USDC", color: "#3E73C4", network: "Ethereum-mainnet" },
  { id: "eth", name: "Ethereum", symbol: "ETH", icon: "eth", token: "ETH", color: "#627EEA", network: "Ethereum-mainnet" },
  { id: "sol", name: "Solana", symbol: "SOL", icon: "solana", token: "SOL", color: "gradient", network: "Solana-mainnet" },
  { id: "xrp", name: "Ripple", symbol: "XRP", icon: "xrp", token: "XRP", color: "#23292F", network: "Ripple-mainnet" },
  { id: "ltc", name: "Litecoin", symbol: "LTC", icon: "ltc", token: "LTC", color: "#BFBBBB", network: "Litecoin-mainnet" },
  { id: "dai", name: "Dai", symbol: "DAI", icon: "dai", token: "DAI", color: "#F4B731", network: "Ethereum-mainnet" },
];

// Generate mock wallet address based on crypto
const generateWalletAddress = (cryptoId: string): string => {
  const addresses: Record<string, string> = {
    sol: "7Mk4LqhZ7Tdc5je46GJDudsUv9Ar32uo4DHov6y95hDY",
    btc: "1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa",
    eth: "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
    usdt: "TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE",
    usdc: "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
    xrp: "rN7n7otQDd6FczFgLdSqtcsAUxDkw6fzRH",
    ltc: "LTC1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa",
    dai: "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
  };
  return addresses[cryptoId] || "7Mk4LqhZ7Tdc5je46GJDudsUv9Ar32uo4DHov6y95hDY";
};

export default function DepositModal({ onClose }: DepositModalProps) {
  const [selectedCrypto, setSelectedCrypto] = useState<string | null>(null);
  const [affiliateCode, setAffiliateCode] = useState("");
  const [showDepositDetails, setShowDepositDetails] = useState(false);
  const [lastClickTime, setLastClickTime] = useState<{ [key: string]: number }>({});
  const [copied, setCopied] = useState(false);
  const [intentId, setIntentId] = useState<string | null>(null);
  const [depositId, setDepositId] = useState<string | null>(null);
  const [paymentId, setPaymentId] = useState<string | null>(null);
  const [payAddress, setPayAddress] = useState<string>("");
  const [payAmount, setPayAmount] = useState<string>("");
  const [minDepositAmount, setMinDepositAmount] = useState<string>("");
  const [depositStatus, setDepositStatus] = useState<string>("PENDING");
  const [isStarting, setIsStarting] = useState(false);
  const [activeDepositCode, setActiveDepositCode] = useState<string | null>(null);
  const [depositCodeExpiryIso, setDepositCodeExpiryIso] = useState<string | null>(null);
  const [depositCountdown, setDepositCountdown] = useState<string>("");
  const { isAuthenticated, user, updateUser } = useAuthStore();

  // Fetch affiliate stats to show active deposit code (24h window) when present
  useEffect(() => {
    if (!isAuthenticated) return;
    getAffiliateStats()
      .then((stats) => {
        if (stats?.activeDepositAffiliateCode && stats?.depositAffiliateExpiry) {
          const expiry = new Date(stats.depositAffiliateExpiry);
          if (expiry.getTime() > Date.now()) {
            setActiveDepositCode(stats.activeDepositAffiliateCode);
            setDepositCodeExpiryIso(stats.depositAffiliateExpiry);
          }
        } else {
          setActiveDepositCode(null);
          setDepositCodeExpiryIso(null);
        }
      })
      .catch(() => {});
  }, [isAuthenticated]);

  // Countdown tick for active deposit code expiry
  useEffect(() => {
    if (!depositCodeExpiryIso) {
      setDepositCountdown("");
      return;
    }
    const tick = () => {
      const text = formatTimeLeft(depositCodeExpiryIso);
      setDepositCountdown(text);
      if (text === "Expired") {
        setActiveDepositCode(null);
        setDepositCodeExpiryIso(null);
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [depositCodeExpiryIso]);

  // When modal opens, fetch latest balance from server so header/modal show current balance
  useEffect(() => {
    if (!isAuthenticated) return;
    getWalletBalance()
      .then((wallet) => {
        if (wallet?.balance != null) updateUser({ walletBalance: wallet.balance });
      })
      .catch(() => {});
  }, [isAuthenticated, updateUser]);

  // When deposit completes, refresh balance from server so UI updates immediately
  useEffect(() => {
    if (depositStatus !== "COMPLETED") return;
    if (!isAuthenticated) return;
    getWalletBalance()
      .then((wallet) => {
        if (wallet?.balance != null) updateUser({ walletBalance: wallet.balance });
      })
      .catch(() => {});
  }, [depositStatus, isAuthenticated, updateUser]);

  // Listen to WebSocket events for deposit status updates
  useWebSocket({
    onDepositStatusUpdated: (data) => {
      // Only update if this event is for the current deposit
      if (depositId && data.depositId === depositId) {
        setDepositStatus(data.status);
      }
    },
  });

  const displayAffiliateCode = affiliateCode;
  const hasActiveDepositCode = activeDepositCode != null && depositCountdown !== "Expired" && depositCountdown.length > 0;

  const handleStartDeposit = async () => {
    if (!isAuthenticated) return;
    if (!selectedCrypto) return;

    setIsStarting(true);
    try {
      const started = await startNowPaymentsDeposit({
        pay_currency: selectedCrypto,
        affiliateCode: affiliateCode?.trim().length ? affiliateCode.trim() : undefined,
      });

      setIntentId(started.intentId);
      setDepositId(started.depositRequestId);
      setPaymentId(started.paymentId);
      setPayAddress(started.payAddress);
      setPayAmount(started.payAmount);
      setMinDepositAmount(started.minDepositAmount || started.payAmount);
      setDepositStatus(started.status);
      setShowDepositDetails(true);
    } catch (e) {
      console.error("Failed to start deposit:", e);
      alert(e instanceof Error ? e.message : "Failed to start deposit. Please try again.");
    } finally {
      setIsStarting(false);
    }
  };

  const handleCryptoClick = (cryptoId: string) => {
    const now = Date.now();
    const lastClick = lastClickTime[cryptoId] || 0;

    if (now - lastClick < 300) {
      // Double click detected
      setSelectedCrypto(cryptoId);
      setShowDepositDetails(true);
    } else {
      // Single click
      setSelectedCrypto(cryptoId);
    }

    setLastClickTime({ ...lastClickTime, [cryptoId]: now });
  };

  const handleCopyAddress = async () => {
    if (selectedCrypto) {
      const address = payAddress || generateWalletAddress(selectedCrypto);
      try {
        await navigator.clipboard.writeText(address);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error("Failed to copy:", err);
      }
    }
  };

  const handleBack = () => {
    setShowDepositDetails(false);
  };

  const getStatusLabel = (status: string) => {
    switch (status.toUpperCase()) {
      case "PENDING":
        return "Pending";
      case "PROCESSING":
        return "Processing";
      case "COMPLETED":
        return "Completed";
      case "FAILED":
        return "Failed";
      default:
        return status;
    }
  };

  const walletAddress = selectedCrypto ? (payAddress || generateWalletAddress(selectedCrypto)) : "";

  // Compute selectedCryptoData from selectedCrypto (always in sync)
  const selectedCryptoData = useMemo(() => {
    if (!selectedCrypto) return null;
    const found = cryptoOptions.find(c => c.id === selectedCrypto || c.token === selectedCrypto);
    if (!found) {
      console.warn("Crypto option not found for:", selectedCrypto, "Available options:", cryptoOptions.map(c => c.id));
    }
    return found ?? null;
  }, [selectedCrypto]);

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      size="lg"
      placement="bottom-center"
      classNames={{
        base: "bg-[#10151D] border border-[rgba(63,71,84,0.24)] rounded-[20px]",
        backdrop: "bg-black/50",
      }}
    >
      <ModalContent className="">
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1 pb-0">
              <h2 className="text-lg leading-[20px] tracking-[-0.02em] font-medium text-white">
                Deposit Funds
              </h2>
            </ModalHeader>
            <ModalBody className="gap-5 pt-4">
              {!showDepositDetails ? (
                <>
                  {/* Crypto Options */}
                  <div className="flex flex-col items-start gap-5 w-full">
                    {/* Second Row - 4 cryptos */}
                    <div className="grid grid-cols-4 gap-2 w-full">
                      {cryptoOptions.map((crypto) => (
                        <HerouiButton
                          key={crypto.id}
                          onPress={() => handleCryptoClick(crypto.token)}
                          className={`flex flex-col justify-center items-center gap-2.5 w-[120px] h-[120px] rounded-lg transition-all ${selectedCrypto === crypto.token
                            ? "bg-[rgba(63,71,84,0.24)] border-2 border-[#003E82]"
                            : "bg-transparent hover:bg-[rgba(63,71,84,0.12)]"
                            }`}
                        >
                          {/* Crypto Icon */}
                          {crypto.icon && (
                            <Image
                              src={`/assets/icons/${crypto.icon}.svg`}
                              alt={crypto.symbol}
                              width={32}
                              height={32}
                              className="w-8 h-8"
                            />
                          )}
                          {/* Crypto Name and Symbol */}
                          <div className="flex flex-col items-center gap-1">
                            <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white">
                              {crypto.name}
                            </span>
                            <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-[#555F71]">
                              {crypto.symbol}
                            </span>
                          </div>
                        </HerouiButton>
                      ))}
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="w-full h-px bg-[rgba(63,71,84,0.24)]" />

                  {/* Affiliate Code Section */}
                  <div className="flex flex-col items-start gap-3 w-full">
                    <label className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white">
                      Affiliate Code
                    </label>
                    {hasActiveDepositCode ? (
                      <div className="flex flex-row justify-between items-center pl-2 pr-1 py-1 gap-2 w-full min-h-9 bg-[#06080B] border border-[rgba(63,71,84,0.24)] rounded-md">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 flex-1 min-w-0">
                          <span className="text-sm text-white font-medium truncate">
                            {activeDepositCode}
                          </span>
                          <span className="text-xs text-[#555F71] whitespace-nowrap">
                            · Expires in {depositCountdown}
                          </span>
                        </div>
                        <HerouiButton
                          onPress={handleStartDeposit}
                          size="md"
                          isLoading={isStarting}
                          className="w-[100px] h-[30px] px-2.5 py-2.5 bg-[#003E82] rounded-md text-white text-sm leading-[15px] tracking-[-0.02em] font-medium shrink-0"
                          isDisabled={!selectedCrypto || !isAuthenticated || isStarting}
                        >
                          Start
                        </HerouiButton>
                      </div>
                    ) : (
                      <div className="flex flex-row justify-between items-center px-1 pl-2 py-1 gap-1 w-full h-9 bg-[#06080B] border border-[rgba(63,71,84,0.24)] rounded-md">
                        <input
                          type="text"
                          value={displayAffiliateCode}
                          onChange={(e) => setAffiliateCode(e.target.value)}
                          placeholder="Optional: Deposit code (24h)"
                          className="flex-1 text-sm bg-transparent border-0 text-[#555F71] placeholder:text-[#555F71] outline-none min-w-0 h-auto! disabled:opacity-50 disabled:cursor-not-allowed"
                        />
                        <HerouiButton
                          onPress={handleStartDeposit}
                          size="md"
                          isLoading={isStarting}
                          className="w-[100px] h-[30px] px-2.5 py-2.5 bg-[#003E82] rounded-md text-white text-sm leading-[15px] tracking-[-0.02em] font-medium"
                          isDisabled={!selectedCrypto || !isAuthenticated || isStarting}
                        >
                          Start
                        </HerouiButton>
                      </div>
                    )}
                    <p className="text-xs leading-[13px] tracking-[-0.02em] font-medium text-[#555F71] mt-4 text-center w-full">
                      Deposited funds can't be withdrawn. They must be fully used for purchases.
                    </p>
                  </div>
                </>
              ) : (
                /* Deposit Details View */
                <div className="flex flex-col items-center gap-6 w-full">
                  <div className="text-sm text-[#555F71] w-full">
                    Status: <span className="text-white">{getStatusLabel(depositStatus)}</span>
                  </div>
                  {/* QR Code and Info Section */}
                  <div className="flex flex-col sm:flex-row items-end gap-3 w-full">
                    {/* QR Code */}
                    <div className="relative w-full sm:w-[200px] h-[200px] border-2 border-dashed border-[rgba(63,71,84,0.24)] rounded-[2.85714px] flex items-center justify-center">
                      <div className="relative w-[171.43px] h-[171.43px] bg-white rounded overflow-hidden">
                        {/* QR Code */}
                        <QRCodeSVG
                          value={walletAddress}
                          size={180}
                          level="H"
                          includeMargin={true}
                          className="w-full h-full"
                        />
                        {/* Crypto Icon overlay in center */}
                        {selectedCryptoData && (
                          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[38.28px] h-[38.28px] rounded-full border-2 border-white flex items-center justify-center bg-white shadow-sm z-10">
                            <div
                              className="w-full h-full rounded-full flex items-center justify-center overflow-hidden"
                              style={{
                                backgroundColor: selectedCryptoData.color === "gradient" ? "#000000" : selectedCryptoData.color,
                              }}
                            >
                              {selectedCryptoData.icon && (
                                <Image
                                  src={`/assets/icons/${selectedCryptoData.icon}.svg`}
                                  alt={selectedCryptoData.symbol}
                                  width={24}
                                  height={24}
                                  className="object-contain"
                                />
                              )}
                              {!selectedCryptoData.icon && (
                                <span className="text-white text-xs font-bold">
                                  {selectedCryptoData.symbol.charAt(0)}
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Currency and Network Info */}
                    <div className="flex flex-col justify-between items-start gap-4 flex-1 h-[200px]">
                      {/* Currency */}
                      <div className="flex flex-col items-start gap-3">
                        <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-[#555F71]">
                          Currency
                        </span>
                        <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white">
                          {selectedCryptoData?.name} ({selectedCryptoData?.symbol})
                        </span>
                      </div>

                      {/* Network */}
                      <div className="flex flex-col items-start gap-3">
                        <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-[#555F71]">
                          Network
                        </span>
                        <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white">
                          {selectedCryptoData?.network}
                        </span>
                      </div>

                      {/* Wallet Address */}
                      <div className="flex flex-row justify-between items-end gap-4 mx-auto w-full">
                        <div className="flex flex-col items-start gap-3 flex-1">
                          <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-[#555F71]">
                            Wallet Address
                          </span>
                          <Snippet symbol="" variant="solid" className="text-white whitespace-nowrap px-2 " classNames={{
                            base: "bg-transparent",
                            pre: "whitespace-normal break-all",
                          }}>
                            {walletAddress}
                            </Snippet>
                          {minDepositAmount && (
                            <span className="text-xs text-[#555F71]">
                              Min Amount: <span className="text-white">{minDepositAmount} {selectedCryptoData?.symbol || ''}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col items-center gap-2 w-full">
                    <div className="flex flex-row items-center gap-2 w-full">
                      <HerouiButton
                        onPress={handleBack}
                        className="flex-1 h-9 px-4 bg-[rgba(63,71,84,0.24)] rounded-full text-white text-sm leading-[15px] tracking-[-0.02em] font-medium"
                      >
                        Back
                      </HerouiButton>
                      <HerouiButton
                        onPress={onClose}
                        className="flex-1 h-9 px-4 bg-[#003E82] rounded-full text-white text-sm leading-[15px] tracking-[-0.02em] font-medium"
                      >
                        I've Sent Funds
                      </HerouiButton>
                    </div>
                    <p className="text-xs leading-[13px] tracking-[-0.02em] font-medium text-[#555F71] text-center mt-4">
                      Scan the QR code above or copy the wallet address to deposit your fund
                    </p>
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
