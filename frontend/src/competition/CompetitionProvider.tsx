import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from "react";
import type { Socket } from "socket.io-client";
import {
    ApiError,
    endCompetition as endCompetitionRequest,
    getVotingState,
    nextTrainee as nextTraineeRequest,
    openTrainee as openTraineeRequest,
    publishRanking as publishRankingRequest,
    refreshAccessToken,
    revealScores as revealScoresRequest,
    revealTotal as revealTotalRequest,
    saveRanking as saveRankingRequest,
    startCompetition as startCompetitionRequest,
    startDeliberation as startDeliberationRequest,
    stopCompetition as stopCompetitionRequest,
    submitCurrentVote,
} from "../api";
import { useAuth } from "../auth/useAuth";
import { createCompetitionSocket } from "../lib/socket";
import {
    type CompetitionVotingState,
    type SaveRankingInput,
    type SubmitVoteInput,
} from "../types/voting";
import {
    CompetitionContext,
    type CompetitionConnectionStatus,
    type CompetitionContextValue,
} from "./CompetitionContext";

interface CompetitionProviderProps {
    children: ReactNode;
}

export default function CompetitionProvider({
    children,
}: CompetitionProviderProps) {
    const { status: authStatus, user } = useAuth();
    const userId = user?.id ?? null;
    const [state, setState] = useState<CompetitionVotingState | null>(null);
    const [status, setStatus] =
        useState<CompetitionConnectionStatus>("loading");
    const [error, setError] = useState<string | null>(null);
    const socketRef = useRef<Socket | null>(null);

    useEffect(() => {
        if (authStatus === "loading") {
            return;
        }

        if (authStatus !== "authenticated" || userId === null) {
            return;
        }

        let active = true;
        let refreshing = false;
        let authRetryCount = 0;
        const controller = new AbortController();
        const socket = createCompetitionSocket();
        socketRef.current = socket;

        async function initialize() {
            setState(null);
            setStatus("loading");
            setError(null);

            try {
                const initialState = await getVotingState(controller.signal);

                if (!active) {
                    return;
                }

                setState((current) => current ?? initialState);
                setError(null);
            } catch (loadError: unknown) {
                if (!active || controller.signal.aborted) {
                    return;
                }

                if (loadError instanceof ApiError && loadError.status === 0) {
                    setError("Could not reach the server.");
                } else if (
                    loadError instanceof ApiError &&
                    loadError.status !== 401
                ) {
                    setError(loadError.message);
                }
            }
        }

        async function handleConnectError(connectError: Error) {
            if (!active) {
                return;
            }

            const unauthorized = /unauthori[sz]ed/i.test(
                connectError.message ?? ""
            );

            if (!unauthorized) {
                setStatus("reconnecting");
                setError("Live updates are reconnecting…");
                return;
            }

            if (refreshing) {
                return;
            }

            refreshing = true;

            try {
                authRetryCount += 1;

                if (authRetryCount > 2) {
                    setStatus("disconnected");
                    setError("Could not authenticate the live connection.");
                    socket.disconnect();
                    return;
                }

                await refreshAccessToken();

                if (!active) {
                    return;
                }

                socket.connect();
            } catch {
                if (!active) {
                    return;
                }

                setStatus("disconnected");
                setError("Your session has expired.");
            } finally {
                refreshing = false;
            }
        }

        function handleConnect() {
            if (!active) {
                return;
            }

            authRetryCount = 0;
            setStatus("connected");
            setError(null);
        }

        function handleState(nextState: CompetitionVotingState) {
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
            }
        }

        socket.on("connect", handleConnect);
        socket.on("competition:state", handleState);
        socket.on("disconnect", handleDisconnect);
        socket.on("connect_error", (connectError: Error) => {
            void handleConnectError(connectError);
        });

        void initialize();
        socket.connect();

        return () => {
            active = false;
            controller.abort();
            socket.removeAllListeners();
            socket.disconnect();

            if (socketRef.current === socket) {
                socketRef.current = null;
            }
        };
    }, [authStatus, userId]);

    const start = useCallback(async () => {
        const nextState = await startCompetitionRequest();
        setState(nextState);
        setError(null);
    }, []);

    const stop = useCallback(async () => {
        const nextState = await stopCompetitionRequest();
        setState(nextState);
        setError(null);
    }, []);

    const openTrainee = useCallback(async (traineeId: number) => {
        const nextState = await openTraineeRequest(traineeId);
        setState(nextState);
        setError(null);
    }, []);

    const submitVote = useCallback(async (input: SubmitVoteInput) => {
        const nextState = await submitCurrentVote(input);
        setState(nextState);
        setError(null);
    }, []);

    const revealScores = useCallback(async () => {
        const nextState = await revealScoresRequest();
        setState(nextState);
        setError(null);
    }, []);

    const revealTotal = useCallback(async () => {
        const nextState = await revealTotalRequest();
        setState(nextState);
        setError(null);
    }, []);

    const nextTrainee = useCallback(async () => {
        const nextState = await nextTraineeRequest();
        setState(nextState);
        setError(null);
    }, []);

    const startDeliberation = useCallback(async () => {
        const nextState = await startDeliberationRequest();
        setState(nextState);
        setError(null);
    }, []);

    const saveRanking = useCallback(async (input: SaveRankingInput) => {
        const nextState = await saveRankingRequest(input);
        setState(nextState);
        setError(null);
    }, []);

    const publishRanking = useCallback(async () => {
        const nextState = await publishRankingRequest();
        setState(nextState);
        setError(null);
    }, []);

    const endCompetition = useCallback(async () => {
        const nextState = await endCompetitionRequest();
        setState(nextState);
        setError(null);
    }, []);

    const reconnect = useCallback(() => {
        const socket = socketRef.current;

        if (socket && !socket.connected) {
            socket.connect();
        }

        void getVotingState()
            .then((nextState) => {
                setState(nextState);
                setError(null);
            })
            .catch((loadError: unknown) => {
                setError(
                    loadError instanceof ApiError
                        ? loadError.message
                        : "Could not refresh the competition state."
                );
            });
    }, []);

    const authenticated = authStatus === "authenticated";
    const visibleState = authenticated ? state : null;
    const visibleStatus: CompetitionConnectionStatus = authenticated
        ? status
        : authStatus === "loading"
          ? "loading"
          : "disconnected";
    const visibleError = authenticated ? error : null;

    const value = useMemo<CompetitionContextValue>(
        () => ({
            state: visibleState,
            status: visibleStatus,
            error: visibleError,
            hasActiveCompetition:
                visibleState !== null && visibleState.competition !== null,
            start,
            stop,
            openTrainee,
            submitVote,
            revealScores,
            revealTotal,
            nextTrainee,
            startDeliberation,
            saveRanking,
            publishRanking,
            endCompetition,
            reconnect,
        }),
        [
            visibleState,
            visibleStatus,
            visibleError,
            start,
            stop,
            openTrainee,
            submitVote,
            revealScores,
            revealTotal,
            nextTrainee,
            startDeliberation,
            saveRanking,
            publishRanking,
            endCompetition,
            reconnect,
        ]
    );

    return (
        <CompetitionContext.Provider value={value}>
            {children}
        </CompetitionContext.Provider>
    );
}
