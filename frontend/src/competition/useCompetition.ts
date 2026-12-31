import { useContext } from "react";
import {
    CompetitionContext,
    type CompetitionContextValue,
} from "./CompetitionContext";

export function useCompetition(): CompetitionContextValue {
    const context = useContext(CompetitionContext);

    if (!context) {
        throw new Error(
            "useCompetition must be used within a CompetitionProvider"
        );
    }

    return context;
}
