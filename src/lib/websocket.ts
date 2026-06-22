import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/store/auth.store';
import { BackendBattle, Battle } from './api/battles';

const isDev = typeof process !== 'undefined' && process.env.NODE_ENV === 'development';

/**
 * WebSocket event types
 */
export interface DepositStatusUpdatedEvent {
  depositId: string;
  status: string;
  amount: string;
  metadata?: Record<string, any>;
}

export interface DepositProcessingEvent {
  depositId: string;
  amount: string;
  status: 'PROCESSING';
}

export interface DepositCompletedEvent {
  depositId?: string;
  intentId: string;
  amount: string;
  transactionHash: string;
  status: 'COMPLETED';
}

export interface DepositFailedEvent {
  depositId?: string;
  intentId: string;
  amount: string;
  error: string;
  status: 'FAILED';
}

export interface WalletBalanceUpdatedEvent {
  // amount is typically the delta; some backend events may also include the current balance.
  amount?: string;
  type?: string;
  balance?: string;
  walletBalance?: string;
}

export interface CartUpdatedEvent {
  cartCount?: number;
  reason?: 'PACK_OPEN' | 'REWARD' | 'SELL' | 'SHIP' | 'OTHER';
}

export interface BattleParticipantJoinedEvent {
  battleId: string;
  participant: {
    id: string;
    kind: 'HUMAN' | 'BOT';
    botName?: string | null;
    seatIndex: number;
    teamIndex?: number | null;
    user?: { id: string; username: string; avatar?: string | null } | null;
  } | null;
}

export interface BattleCountdownStartedEvent {
  battleId: string;
  startsAt: string; // ISO timestamp
}

export interface BattleStartedEvent {
  battleId: string;
  serverSeedHash?: string | null;
  startedAt?: string;
}

export interface BattleRoundResolvedEvent {
  battleId: string;
  roundIndex: number;
  rolls: Array<{
    participantId: string;
    value: string;
    packReward:
      | {
          id: string;
          name: string;
          value: string;
          imageUrl: string | null;
          description: string | null;
          metadata?: { probability?: number; normalizedWeight?: number };
        }
      | null;
  }>;
  participantTotals?: Array<{ participantId: string; totalValue: string; points: number; eliminatedAtRound: number | null }>;
  eliminated?: string[];
  eliminationTiebreak?: null | {
    type: "participant" | "team";
    roundIndex: number;
    nonce: number;
    ticket: number;
    ranges:
      | Array<{ participantId: string; start: number; end: number }>
      | Array<{ teamIndex: number; start: number; end: number }>;
    eliminatedParticipantId?: string;
    eliminatedTeamIndex?: number;
    clientSeeds?: string[];
    combinedClientSeed?: string;
  };
}

export interface BattleCompletedEvent {
  battleId: string;
  winnerId: string | null;
  winnerTeamIndex: number | null;
  jackpotWinnerId: string | null;
}

export interface BattleSettledEvent {
  battleId: string;
  alreadySettled?: boolean;
}

export interface BattleSnapshotEvent {
  battleId: string;
  battle: any | null;
}

export interface BattleHighlightItem {
  id: string;
  mode: string;
  modeColor: string;
  players: Array<{ avatar: string; name: string }>;
  packs: Array<{ name: string; image: string }>;
  cost: string;
  unboxed: string;
  gradient?: string;
  createdAt?: string;
}

export interface BattleNewEvent {
  battle: BattleHighlightItem;
}

export interface UpgradeHighlightItem {
  id: string;
  upgradedAt: string;
  name: string;
  price: string;
  multiplier: string;
  image: string;
  user: { avatar: string; name: string };
}

export interface UpgradeNewEvent {
  item: UpgradeHighlightItem;
}

export interface LiveOpenItem {
  id: string;
  openedAt: string;
  name: string;
  price: string;
  image: string;
  user: { avatar: string; name: string };
}

export interface LiveOpenNewEvent {
  item: LiveOpenItem;
}

export type WebSocketConnectionState = 'disconnected' | 'connecting' | 'connected' | 'error';

export interface WebSocketStatusSnapshot {
  state: WebSocketConnectionState;
  connected: boolean;
  socketId: string | null;
  transport: string | null;
  reconnectAttempts: number;
  maxReconnectAttempts: number;
  lastError: string | null;
  updatedAt: number; // epoch ms
}

/**
 * WebSocket event handlers
 */
export interface WebSocketHandlers {
  onDepositStatusUpdated?: (data: DepositStatusUpdatedEvent) => void;
  onDepositProcessing?: (data: DepositProcessingEvent) => void;
  onDepositCompleted?: (data: DepositCompletedEvent) => void;
  onDepositFailed?: (data: DepositFailedEvent) => void;
  onWalletBalanceUpdated?: (data: WalletBalanceUpdatedEvent) => void;
  onCartUpdated?: (data: CartUpdatedEvent) => void;
  onBattleParticipantJoined?: (data: BattleParticipantJoinedEvent) => void;
  onBattleCountdownStarted?: (data: BattleCountdownStartedEvent) => void;
  onBattleStarted?: (data: BattleStartedEvent) => void;
  onBattleRoundResolved?: (data: BattleRoundResolvedEvent) => void;
  onBattleCompleted?: (data: BattleCompletedEvent) => void;
  onBattleSettled?: (data: BattleSettledEvent) => void;
  onBattleSnapshot?: (data: BattleSnapshotEvent) => void;
  onBattleNew?: (data: BattleNewEvent) => void;
  onLiveOpenNew?: (data: LiveOpenNewEvent) => void;
  onUpgradeNew?: (data: UpgradeNewEvent) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: Error) => void;
}

/**
 * WebSocket client manager
 */
class WebSocketManager {
  private socket: Socket | null = null;
  private handlers: WebSocketHandlers = {};
  private currentToken: string | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000; // Start with 1 second
  private status: WebSocketStatusSnapshot = {
    state: 'disconnected',
    connected: false,
    socketId: null,
    transport: null,
    reconnectAttempts: 0,
    maxReconnectAttempts: 5,
    lastError: null,
    updatedAt: Date.now(),
  };
  private statusListeners = new Set<(s: WebSocketStatusSnapshot) => void>();

  private setStatus(patch: Partial<WebSocketStatusSnapshot>): void {
    this.status = {
      ...this.status,
      ...patch,
      connected: Boolean(patch.connected ?? this.status.connected),
      updatedAt: Date.now(),
    };
    for (const cb of this.statusListeners) cb(this.status);
  }

  /**
   * Connect to WebSocket server
   */
  connect(token?: string): void {
    const nextToken = typeof token === "string" && token.trim().length > 0 ? token.trim() : null;

    // If connected with a different auth mode, force reconnect to update auth state.
    if (this.socket?.connected) {
      if (this.currentToken === nextToken) return;
      this.disconnect();
    }
    // Avoid duplicate connection when a socket already exists (e.g. still connecting).
    // In production, effects can run multiple times; this prevents multiple io() calls.
    if (this.socket && this.currentToken === nextToken) return;
    this.currentToken = nextToken;

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
    // Extract host and port from API URL
    let socketUrl: string;
    try {
      const url = new URL(apiUrl);
      const protocol = url.protocol === 'https:' ? 'wss' : 'ws';
      socketUrl = `${protocol}://${url.host}`;
    } catch {
      // Fallback for invalid URLs
      const protocol = apiUrl.startsWith('https') ? 'wss' : 'ws';
      const host = apiUrl.replace(/^https?:\/\//, '').split('/')[0];
      socketUrl = `${protocol}://${host}`;
    }

    if (isDev) console.log('[WebSocket] Connecting to:', socketUrl);

    this.setStatus({
      state: 'connecting',
      connected: false,
      lastError: null,
      reconnectAttempts: this.reconnectAttempts,
      maxReconnectAttempts: this.maxReconnectAttempts,
      socketId: null,
      transport: null,
    });

    this.socket = io(socketUrl, {
      path: '/socket.io',
      ...(nextToken ? { auth: { token: nextToken } } : {}),
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: this.reconnectDelay,
      reconnectionAttempts: this.maxReconnectAttempts,
    });

    this.setupEventHandlers();
  }

  /**
   * Setup event handlers
   */
  private setupEventHandlers(): void {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      if (isDev) console.log('[WebSocket] Connected');
      this.reconnectAttempts = 0;
      this.reconnectDelay = 1000;
      this.setStatus({
        state: 'connected',
        connected: true,
        reconnectAttempts: this.reconnectAttempts,
        socketId: this.socket?.id ?? null,
        transport: (this.socket as any)?.io?.engine?.transport?.name ?? null,
        lastError: null,
      });
      this.handlers.onConnect?.();
    });

    this.socket.on('disconnect', (reason) => {
      if (isDev) console.log('[WebSocket] Disconnected:', reason);
      this.setStatus({
        state: 'disconnected',
        connected: false,
        socketId: this.socket?.id ?? null,
        transport: (this.socket as any)?.io?.engine?.transport?.name ?? null,
      });
      this.handlers.onDisconnect?.();
    });

    this.socket.on('connect_error', (error) => {
      console.error('[WebSocket] Connection error:', error);
      this.reconnectAttempts++;
      this.setStatus({
        state: 'error',
        connected: false,
        reconnectAttempts: this.reconnectAttempts,
        maxReconnectAttempts: this.maxReconnectAttempts,
        lastError: error?.message ?? String(error),
        socketId: this.socket?.id ?? null,
        transport: (this.socket as any)?.io?.engine?.transport?.name ?? null,
      });
      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.error('[WebSocket] Max reconnection attempts reached');
        this.handlers.onError?.(error);
      }
    });

    // Deposit events
    this.socket.on('deposit:status-updated', (data: DepositStatusUpdatedEvent) => {
      if (isDev) console.log('[WebSocket] Deposit status updated:', data);
      this.handlers.onDepositStatusUpdated?.(data);
    });

    this.socket.on('deposit:processing', (data: DepositProcessingEvent) => {
      if (isDev) console.log('[WebSocket] Deposit processing:', data);
      this.handlers.onDepositProcessing?.(data);
    });

    this.socket.on('deposit:completed', (data: DepositCompletedEvent) => {
      if (isDev) console.log('[WebSocket] Deposit completed:', data);
      this.handlers.onDepositCompleted?.(data);
    });

    this.socket.on('deposit:failed', (data: DepositFailedEvent) => {
      if (isDev) console.log('[WebSocket] Deposit failed:', data);
      this.handlers.onDepositFailed?.(data);
    });

    // Wallet events
    this.socket.on('wallet:balance-updated', (data: WalletBalanceUpdatedEvent) => {
      if (isDev) console.log('[WebSocket] Wallet balance updated:', data);
      this.handlers.onWalletBalanceUpdated?.(data);
    });

    // Cart events
    this.socket.on('cart:updated', (data: CartUpdatedEvent) => {
      if (isDev) console.log('[WebSocket] Cart updated:', data);
      this.handlers.onCartUpdated?.(data);
    });

    // Battle events
    this.socket.on('battle:participant_joined', (data: BattleParticipantJoinedEvent) => {
      if (isDev) console.log('[WebSocket] Battle participant joined:', data);
      this.handlers.onBattleParticipantJoined?.(data);
    });
    this.socket.on('battle:snapshot', (data: BattleSnapshotEvent) => {
      if (isDev) console.log('[WebSocket] Battle snapshot:', data);
      this.handlers.onBattleSnapshot?.(data);
    });
    this.socket.on('battle:countdown_started', (data: BattleCountdownStartedEvent) => {
      if (isDev) console.log('[WebSocket] Battle countdown started:', data);
      this.handlers.onBattleCountdownStarted?.(data);
    });
    this.socket.on('battle:started', (data: BattleStartedEvent) => {
      if (isDev) console.log('[WebSocket] Battle started:', data);
      this.handlers.onBattleStarted?.(data);
    });
    this.socket.on('battle:round_resolved', (data: BattleRoundResolvedEvent) => {
      if (isDev) console.log('[WebSocket] Battle round resolved:', data);
      this.handlers.onBattleRoundResolved?.(data);
    });
    this.socket.on('battle:completed', (data: BattleCompletedEvent) => {
      if (isDev) console.log('[WebSocket] Battle completed:', data);
      this.handlers.onBattleCompleted?.(data);
    });
    this.socket.on('battle:settled', (data: BattleSettledEvent) => {
      if (isDev) console.log('[WebSocket] Battle settled:', data);
      this.handlers.onBattleSettled?.(data);
    });

    // Battle creation (homepage highlights)
    this.socket.on('battle:new', (data: BattleNewEvent) => {
      this.handlers.onBattleNew?.(data);
    });

    // Live opens
    this.socket.on('live-open:new', (data: LiveOpenNewEvent) => {
      // Keep logs lightweight
      this.handlers.onLiveOpenNew?.(data);
    });

    // Upgrader wins (homepage highlights)
    this.socket.on('upgrade:new', (data: UpgradeNewEvent) => {
      this.handlers.onUpgradeNew?.(data);
    });

    // Ping/pong for keepalive
    this.socket.on('pong', () => {
      // Server responded to ping
    });
  }

  /**
   * Disconnect from WebSocket server
   */
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.reconnectAttempts = 0;
      this.currentToken = null;
      this.setStatus({
        state: 'disconnected',
        connected: false,
        reconnectAttempts: 0,
        socketId: null,
        transport: null,
        lastError: null,
      });
      if (isDev) console.log('[WebSocket] Disconnected');
    }
  }

  /**
   * Set event handlers
   */
  setHandlers(handlers: WebSocketHandlers): void {
    this.handlers = { ...this.handlers, ...handlers };
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  /**
   * Get socket instance
   */
  getSocket(): Socket | null {
    return this.socket;
  }

  getStatus(): WebSocketStatusSnapshot {
    return this.status;
  }

  subscribeStatus(listener: (s: WebSocketStatusSnapshot) => void): () => void {
    this.statusListeners.add(listener);
    // push current snapshot immediately
    listener(this.status);
    return () => {
      this.statusListeners.delete(listener);
    };
  }
}

// Singleton instance
export const websocketManager = new WebSocketManager();

/**
 * Initialize WebSocket connection when user signs in
 */
export function initializeWebSocket(token: string): void {
  websocketManager.connect(token);
}

/**
 * Initialize a public (unauthenticated) WebSocket connection.
 * Used for homepage realtime features (live opens, latest battles) for guests.
 */
export function initializePublicWebSocket(): void {
  websocketManager.connect();
}

/**
 * Disconnect WebSocket when user signs out
 */
export function disconnectWebSocket(): void {
  websocketManager.disconnect();
}

/**
 * Hook to use WebSocket in React components
 * Note: This hook only sets handlers. Connection is managed separately.
 */
export function useWebSocket(handlers: WebSocketHandlers) {
  // Set handlers (this can be called multiple times safely)
  websocketManager.setHandlers(handlers);

  return {
    isConnected: websocketManager.isConnected(),
    socket: websocketManager.getSocket(),
  };
}

export function battleJoinRoom(battleId: string): void {
  const socket = websocketManager.getSocket();
  if (!socket) return;
  socket.emit('battle:join', { battleId });
}

export function battleLeaveRoom(battleId: string): void {
  const socket = websocketManager.getSocket();
  if (!socket) return;
  socket.emit('battle:leave', { battleId });
}

export function getWebSocketStatusSnapshot(): WebSocketStatusSnapshot {
  return websocketManager.getStatus();
}

export function subscribeWebSocketStatus(listener: (s: WebSocketStatusSnapshot) => void): () => void {
  return websocketManager.subscribeStatus(listener);
}
