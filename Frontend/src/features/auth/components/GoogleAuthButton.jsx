import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useNavigate } from "react-router";

const SAVED_ACCOUNTS_KEY = "prepai-google-accounts";
const AVATAR_COLORS = ["#3b82f6", "#8b5cf6", "#ec4899", "#10b981", "#f59e0b"];

const readSavedAccounts = () => {
    try {
        const raw = localStorage.getItem(SAVED_ACCOUNTS_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
};

const buildGooglePayload = (cleanEmail, displayName) => ({
    email: cleanEmail,
    name: displayName,
    googleId: `google_${cleanEmail.replace(/[^a-zA-Z0-9]/g, "")}`,
    avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${cleanEmail}`
});

const GoogleLogo = ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
    </svg>
);

const GoogleAuthButton = ({ label = "Continue with Google" }) => {
    const { handleGoogleAuth, loading } = useAuth();
    const navigate = useNavigate();
    const isSignUp = label.toLowerCase().includes("sign up");

    const [showModal, setShowModal] = useState(false);
    const [step, setStep] = useState("add");
    const [googleEmail, setGoogleEmail] = useState("");
    const [googleName, setGoogleName] = useState("");
    const [savedAccounts, setSavedAccounts] = useState(readSavedAccounts);
    const [error, setError] = useState(null);

    const openModal = () => {
        const accounts = readSavedAccounts();
        setSavedAccounts(accounts);
        setStep(accounts.length > 0 ? "choose" : "add");
        setError(null);
        setGoogleEmail("");
        setGoogleName("");
        setShowModal(true);
    };

    const closeModal = () => {
        if (loading) return;
        setShowModal(false);
        setError(null);
    };

    const persistAccount = (email, name) => {
        const cleanEmail = email.trim().toLowerCase();
        const displayName = name?.trim() || cleanEmail.split("@")[0];
        const next = [
            { email: cleanEmail, name: displayName },
            ...savedAccounts.filter((acc) => acc.email !== cleanEmail)
        ].slice(0, 5);
        setSavedAccounts(next);
        try {
            localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(next));
        } catch {
            // ignore storage errors
        }
    };

    const removeSavedAccount = (emailToRemove) => {
        const next = savedAccounts.filter((acc) => acc.email !== emailToRemove);
        setSavedAccounts(next);
        if (next.length === 0) {
            setStep("add");
        }
        try {
            localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(next));
        } catch {
            // ignore storage errors
        }
    };

    const handleQuickGoogleSignIn = async (email, name) => {
        setError(null);
        const cleanEmail = email.trim().toLowerCase();
        const displayName = name?.trim() || cleanEmail.split("@")[0];
        const res = await handleGoogleAuth(buildGooglePayload(cleanEmail, displayName));

        if (res?.success) {
            persistAccount(cleanEmail, displayName);
            setGoogleEmail("");
            setGoogleName("");
            setShowModal(false);
            navigate("/");
        } else {
            setError(res?.message || "Google authentication failed");
        }
    };

    const handleCustomSubmit = (e) => {
        e.preventDefault();
        if (!googleEmail.trim()) {
            setError("Please enter your Google email");
            return;
        }
        handleQuickGoogleSignIn(googleEmail, googleName);
    };

    return (
        <>
            <button
                type="button"
                className="google-btn"
                onClick={openModal}
                disabled={loading}
            >
                <GoogleLogo size={18} />
                <span>{label}</span>
            </button>

            {showModal && (
                <div
                    onClick={closeModal}
                    style={{
                        position: "fixed",
                        inset: 0,
                        backgroundColor: "rgba(2, 6, 23, 0.78)",
                        backdropFilter: "blur(6px)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        zIndex: 9999,
                        padding: "1rem"
                    }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            background: "#0f172a",
                            border: "1px solid rgba(255, 255, 255, 0.12)",
                            borderRadius: "1rem",
                            padding: "1.6rem",
                            maxWidth: "410px",
                            width: "100%",
                            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.9)"
                        }}
                    >
                        {/* Modal Header */}
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.1rem" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                                <GoogleLogo size={22} />
                                <div>
                                    <div style={{ color: "#f8fafc", fontWeight: 700, fontSize: "1.05rem", lineHeight: 1.25 }}>
                                        {step === "choose"
                                            ? "Choose an account"
                                            : isSignUp
                                                ? "Sign up with Google"
                                                : "Sign in with Google"}
                                    </div>
                                    <div style={{ color: "#94a3b8", fontSize: "0.8rem", marginTop: "0.15rem" }}>
                                        {isSignUp ? "to create your PrepAI account" : "to continue to PrepAI"}
                                    </div>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={closeModal}
                                aria-label="Close"
                                style={{
                                    background: "transparent",
                                    border: "none",
                                    color: "#94a3b8",
                                    fontSize: "1.15rem",
                                    cursor: "pointer",
                                    padding: "0.15rem 0.35rem",
                                    lineHeight: 1
                                }}
                            >
                                ✕
                            </button>
                        </div>

                        {error && (
                            <div style={{
                                background: "rgba(244, 63, 94, 0.12)",
                                border: "1px solid rgba(244, 63, 94, 0.35)",
                                color: "#fda4af",
                                padding: "0.6rem 0.8rem",
                                borderRadius: "0.5rem",
                                fontSize: "0.82rem",
                                marginBottom: "1rem"
                            }}>
                                {error}
                            </div>
                        )}

                        {/* Step 1: Google-Style Account Chooser */}
                        {step === "choose" && (
                            <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
                                {savedAccounts.map((acc, index) => (
                                    <div
                                        key={acc.email}
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "0.5rem",
                                            background: "rgba(255, 255, 255, 0.04)",
                                            border: "1px solid rgba(255, 255, 255, 0.1)",
                                            borderRadius: "0.65rem",
                                            padding: "0.6rem 0.75rem"
                                        }}
                                    >
                                        <button
                                            type="button"
                                            disabled={loading}
                                            onClick={() => handleQuickGoogleSignIn(acc.email, acc.name)}
                                            style={{
                                                flex: 1,
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "0.75rem",
                                                background: "transparent",
                                                border: "none",
                                                color: "#f8fafc",
                                                cursor: loading ? "not-allowed" : "pointer",
                                                textAlign: "left",
                                                padding: 0,
                                                minWidth: 0
                                            }}
                                        >
                                            <div style={{
                                                width: 34,
                                                height: 34,
                                                borderRadius: "50%",
                                                background: AVATAR_COLORS[index % AVATAR_COLORS.length],
                                                color: "#ffffff",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                fontWeight: 700,
                                                fontSize: "0.88rem",
                                                flexShrink: 0
                                            }}>
                                                {(acc.name || acc.email)[0].toUpperCase()}
                                            </div>
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <div style={{ fontSize: "0.88rem", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                                    {acc.name}
                                                </div>
                                                <div style={{ fontSize: "0.76rem", color: "#94a3b8", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                                    {acc.email}
                                                </div>
                                            </div>
                                        </button>
                                        <button
                                            type="button"
                                            title="Remove from this browser"
                                            onClick={() => removeSavedAccount(acc.email)}
                                            style={{
                                                background: "transparent",
                                                border: "none",
                                                color: "#64748b",
                                                fontSize: "0.9rem",
                                                cursor: "pointer",
                                                padding: "0.25rem 0.35rem"
                                            }}
                                        >
                                            ✕
                                        </button>
                                    </div>
                                ))}

                                {/* Use Another Account Row */}
                                <button
                                    type="button"
                                    disabled={loading}
                                    onClick={() => {
                                        setError(null);
                                        setGoogleEmail("");
                                        setGoogleName("");
                                        setStep("add");
                                    }}
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "0.75rem",
                                        background: "transparent",
                                        border: "1px dashed rgba(255, 255, 255, 0.16)",
                                        borderRadius: "0.65rem",
                                        padding: "0.65rem 0.75rem",
                                        color: "#cbd5e1",
                                        cursor: "pointer",
                                        textAlign: "left",
                                        marginTop: "0.2rem"
                                    }}
                                >
                                    <div style={{
                                        width: 34,
                                        height: 34,
                                        borderRadius: "50%",
                                        background: "rgba(255, 255, 255, 0.08)",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        flexShrink: 0
                                    }}>
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                                            <circle cx="8.5" cy="7" r="4"/>
                                            <line x1="20" y1="8" x2="20" y2="14"/>
                                            <line x1="23" y1="11" x2="17" y2="11"/>
                                        </svg>
                                    </div>
                                    <span style={{ fontSize: "0.86rem", fontWeight: 600 }}>Use another account</span>
                                </button>
                            </div>
                        )}

                        {/* Step 2: Enter Google Account Details */}
                        {step === "add" && (
                            <form onSubmit={handleCustomSubmit} autoComplete="off" style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
                                <div>
                                    <label style={{ display: "block", fontSize: "0.78rem", color: "#cbd5e1", marginBottom: "0.35rem", fontWeight: 500 }}>
                                        Google Email
                                    </label>
                                    <input
                                        type="email"
                                        name="google-account-email"
                                        autoComplete="off"
                                        placeholder="you@gmail.com"
                                        value={googleEmail}
                                        onChange={(e) => setGoogleEmail(e.target.value)}
                                        required
                                        autoFocus
                                        style={{
                                            width: "100%",
                                            boxSizing: "border-box",
                                            border: "1px solid rgba(255, 255, 255, 0.12)",
                                            outline: "none",
                                            padding: "0.68rem 0.85rem",
                                            borderRadius: "0.55rem",
                                            background: "#131c31",
                                            color: "#ffffff",
                                            fontSize: "0.88rem"
                                        }}
                                    />
                                </div>

                                <div>
                                    <label style={{ display: "block", fontSize: "0.78rem", color: "#cbd5e1", marginBottom: "0.35rem", fontWeight: 500 }}>
                                        Full Name <span style={{ color: "#64748b" }}>(Optional)</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="google-display-name"
                                        autoComplete="off"
                                        placeholder="Enter your name"
                                        value={googleName}
                                        onChange={(e) => setGoogleName(e.target.value)}
                                        style={{
                                            width: "100%",
                                            boxSizing: "border-box",
                                            border: "1px solid rgba(255, 255, 255, 0.12)",
                                            outline: "none",
                                            padding: "0.68rem 0.85rem",
                                            borderRadius: "0.55rem",
                                            background: "#131c31",
                                            color: "#ffffff",
                                            fontSize: "0.88rem"
                                        }}
                                    />
                                </div>

                                <div style={{ display: "flex", gap: "0.6rem", marginTop: "0.35rem" }}>
                                    {savedAccounts.length > 0 && (
                                        <button
                                            type="button"
                                            disabled={loading}
                                            onClick={() => {
                                                setError(null);
                                                setStep("choose");
                                            }}
                                            style={{
                                                background: "rgba(255, 255, 255, 0.06)",
                                                border: "1px solid rgba(255, 255, 255, 0.12)",
                                                color: "#e2e8f0",
                                                padding: "0.7rem 0.9rem",
                                                borderRadius: "0.55rem",
                                                fontWeight: 600,
                                                fontSize: "0.84rem",
                                                cursor: "pointer"
                                            }}
                                        >
                                            ← Back
                                        </button>
                                    )}
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        style={{
                                            flex: 1,
                                            background: "linear-gradient(135deg, #ec4899, #8b5cf6)",
                                            border: "none",
                                            color: "#ffffff",
                                            padding: "0.72rem",
                                            borderRadius: "0.55rem",
                                            fontWeight: 600,
                                            fontSize: "0.88rem",
                                            cursor: loading ? "not-allowed" : "pointer"
                                        }}
                                    >
                                        {loading ? "Connecting..." : isSignUp ? "Create Account" : "Continue"}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </>
    );
};

export default GoogleAuthButton;
