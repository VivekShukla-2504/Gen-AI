import { useState, useEffect } from "react";
import { ThemeContext } from "./themeContext";

const getSystemTheme = () => {
    if (typeof window !== "undefined" && window.matchMedia) {
        return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    return "dark";
};

export const ThemeProvider = ({ children }) => {
    const [theme, setThemeState] = useState(() => {
        return localStorage.getItem("prepai-theme") || "system";
    });

    const [osTheme, setOsTheme] = useState(getSystemTheme);
    const resolvedTheme = theme === "system" ? osTheme : theme;

    // Apply theme changes to documentElement
    useEffect(() => {
        document.documentElement.setAttribute("data-theme", resolvedTheme);
        document.documentElement.style.colorScheme = resolvedTheme;
        localStorage.setItem("prepai-theme", theme);
    }, [theme, resolvedTheme]);

    // Listen to OS system preference changes in real-time
    useEffect(() => {
        if (typeof window === "undefined" || !window.matchMedia) return;

        const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
        const handleSystemChange = (e) => {
            setOsTheme(e.matches ? "dark" : "light");
        };

        mediaQuery.addEventListener("change", handleSystemChange);
        return () => mediaQuery.removeEventListener("change", handleSystemChange);
    }, []);

    const setTheme = (mode) => {
        if (["dark", "light", "system"].includes(mode)) {
            setThemeState(mode);
        }
    };

    return (
        <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

