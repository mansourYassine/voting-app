import { useCallback, useEffect, useRef, useState } from "react";
import type { Socket } from "socket.io-client";
import { createDisplaySocket } from "../lib/socket";
import { type DisplayVotingState } from "../types/voting";
import { type CompetitionConnectionStatus } from "./CompetitionContext";

export interface DisplayCompetitionValue {
    state: DisplayVotingState | null;
    status: CompetitionConnectionStatus;
    error: string | null;
    retry: () => void;
}

export function useDisplayCompetition(): DisplayCompetitionValue {
    const [state, setState] = useState<DisplayVotingState | null>(null);
    const [status, setStatus] =
        useState<CompetitionConnectionStatus>("loading");
    const [error, setError] = useState<string | null>(null);
    const socketRef = useRef<Socket | null>(null);

    useEffect(() => {
        const socket = createDisplaySocket();
        socketRef.current = socket;
        let active = true;

        function handleConnect() {
            if (!active) {
                return;
            }

            setStatus("connected");
            setError(null);
        }

        function handleState(nextState: DisplayVotingState) {
            if (!active) {
                return;
            }

            setState(nextState);
            setError(null);
        }

        function handleDisconnect(reason: string) {
            if (!active) {
                return;
            }

            if (reason === "io client disconnect") {
                setStatus("disconnected");
            } else {
                setStatus("reconnecting");
                setError("Reconnecting to live updates…");
            }
        }

        function handleConnectError() {
            if (!active) {
                return;
            }

            setStatus("reconnecting");
            setError("Waiting for the live connection…");
        }

        socket.on("connect", handleConnect);
        socket.on("display:state", handleState);
        socket.on("disconnect", handleDisconnect);
        socket.on("connect_error", handleConnectError);
        socket.connect();

        return () => {
            active = false;
            socket.removeAllListeners();
            socket.disconnect();

            if (socketRef.current === socket) {
                socketRef.current = null;
            }
        };
    }, []);

    const retry = useCallback(() => {
        const socket = socketRef.current;

        if (!socket) {
            return;
        }

        setError("Waiting for the live connection…");

        if (socket.connected) {
            socket.disconnect();
        }

        socket.connect();
    }, []);

    return { state, status, error, retry };
}
