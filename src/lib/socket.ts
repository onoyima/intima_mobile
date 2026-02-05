import { QueryClient } from "@tanstack/react-query";
import { BASE_URL } from "./api";

type MessageHandler = (message: any) => void;

class SocketClient {
    private ws: WebSocket | null = null;
    private handlers: Set<MessageHandler> = new Set();
    private reconnectTimer: any = null;
    private userId: string | null = null;
    private queryClient: QueryClient | null = null;

    connect(userId: string, queryClient: QueryClient) {
        if (this.ws?.readyState === WebSocket.OPEN && this.userId === userId) return;

        this.userId = userId;
        this.queryClient = queryClient;

        const wsUrl = BASE_URL.replace('http', 'ws') + `/ws?userId=${userId}`;

        this.ws = new WebSocket(wsUrl);

        this.ws.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                this.handlers.forEach(h => h(data));
                this.handleGlobalEvents(data);
            } catch (e) {
                console.error("Socket parse error", e);
            }
        };

        this.ws.onclose = () => {
            this.reconnectTimer = setTimeout(() => this.connect(userId, queryClient), 3000);
        };

        this.ws.onerror = (e) => {
            console.log("WebSocket Error", e);
        };
    }

    private handleGlobalEvents(data: any) {
        if (!this.queryClient) return;

        if (data.type === 'community_message') {
            const roomId = data.payload.roomId;
            this.queryClient.invalidateQueries({ queryKey: [`/api/community/rooms/${roomId}/messages`] });
        }

        if (data.type === 'new_message') {
            const coupleId = data.payload.coupleId;
            this.queryClient.invalidateQueries({ queryKey: [`/api/messages`, coupleId] });
        }
    }

    joinRoom(roomId: string) {
        if (this.ws?.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify({ type: 'join_room', roomId }));
        }
    }

    leaveRoom(roomId: string) {
        if (this.ws?.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify({ type: 'leave_room', roomId }));
        }
    }

    addHandler(handler: MessageHandler) {
        this.handlers.add(handler);
        return () => this.handlers.delete(handler);
    }
}

export const socket = new SocketClient();
