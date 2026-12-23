import { Navigate, useLocation, useNavigate } from "react-router";
import { roleHomePath } from "../auth/roles";
import { useAuth } from "../auth/useAuth";
import AuthLoadingScreen from "../components/layout/AuthLoadingScreen";
import BrandMark from "../components/layout/BrandMark";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Panel from "../components/ui/Panel";
import PasswordField from "../components/ui/PasswordField";
import TextField from "../components/ui/TextField";
import { useZodForm } from "../lib/useZodForm";
import { loginFormSchema } from "../schemas/auth";
import { type LoginInput } from "../types/auth";
import { type JudgeRole } from "../types/judge";

const EMPTY_LOGIN: LoginInput = {
    username: "",
    password: "",
};

export default function LoginPage() {
    const { status, user, sessionExpired, login } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const { values, errors, formError, isSubmitting, setValue, handleSubmit } =
        useZodForm<LoginInput>({
            schema: loginFormSchema,
            initialValues: EMPTY_LOGIN,
            onSubmit: async (input) => {
                const currentUser = await login(input);
                const destination = destinationFor(
                    currentUser.role,
                    readFromState(location.state)
                );

                navigate(destination, { replace: true });
            },
        });

    if (status === "loading") {
        return <AuthLoadingScreen />;
    }

    if (status === "authenticated" && user) {
        return (
            <Navigate
                to={destinationFor(user.role, readFromState(location.state))}
                replace
            />
        );
    }

    return (
        <main className="min-h-dvh bg-secondary-950 lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
            <section className="relative flex flex-col justify-between overflow-hidden px-6 py-8 sm:px-10 lg:min-h-dvh lg:px-14 lg:py-12">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-32 -right-24 size-96 rounded-full bg-primary-500/10 blur-3xl"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-40 -left-24 size-96 rounded-full bg-secondary-700/40 blur-3xl"
                />
                <div className="relative">
                    <BrandMark />
                </div>

                <div className="relative my-12 max-w-xl lg:my-0">
                    <p className="font-display text-sm tracking-[0.3em] text-primary-400 uppercase">
                        CMC Voting Platform
                    </p>
                    <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                        Every speech deserves a fair score.
                    </h1>
                    <p className="mt-5 max-w-md text-sm leading-relaxed text-secondary-300 sm:text-base">
                        Sign in to score the competition or manage trainees and
                        committee accounts.
                    </p>
                </div>

                <p className="relative text-xs text-secondary-400">
                    For committee members and administrators.
                </p>
            </section>

            <section className="flex items-center justify-center bg-neutral-100 px-4 py-10 sm:px-8 lg:min-h-dvh lg:px-12">
                <Panel className="w-full max-w-md p-6 sm:p-8">
                    <div>
                        <h2 className="font-display text-2xl font-semibold tracking-tight text-secondary-900">
                            Sign in
                        </h2>
                        <p className="mt-1.5 text-sm text-neutral-600">
                            Use your committee or administrator account.
                        </p>
                    </div>

                    {sessionExpired ? (
                        <Alert
                            tone="warning"
                            title="Your session has expired"
                            className="mt-5"
                        >
                            Sign in again to continue.
                        </Alert>
                    ) : null}

                    <form
                        noValidate
                        onSubmit={handleSubmit}
                        className="mt-6 space-y-5"
                    >
                        <TextField
                            id="username"
                            name="username"
                            label="Username"
                            value={values.username}
                            onChange={(event) =>
                                setValue("username", event.target.value)
                            }
                            error={errors.username}
                            autoComplete="username"
                            autoCapitalize="none"
                            spellCheck={false}
                            required
                        />

                        <PasswordField
                            id="password"
                            name="password"
                            label="Password"
                            value={values.password}
                            onChange={(event) =>
                                setValue("password", event.target.value)
                            }
                            error={errors.password}
                            autoComplete="current-password"
                            required
                        />

                        {formError ? (
                            <Alert tone="error" title="Couldn’t sign in">
                                {formError}
                            </Alert>
                        ) : null}

                        <Button
                            type="submit"
                            className="w-full"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? "Signing in…" : "Sign in"}
                        </Button>
                    </form>
                </Panel>
            </section>
        </main>
    );
}

function readFromState(state: unknown): string | null {
    if (
        typeof state === "object" &&
        state !== null &&
        "from" in state &&
        typeof state.from === "string"
    ) {
        return state.from;
    }

    return null;
}

function destinationFor(role: JudgeRole, from: string | null): string {
    if (from) {
        const allowedPrefix = role === "ADMIN" ? "/admin" : "/committee";

        if (from === allowedPrefix || from.startsWith(`${allowedPrefix}/`)) {
            return from;
        }
    }

    return roleHomePath(role);
}
