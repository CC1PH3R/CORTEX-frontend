export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                // Admin theme — Sky Blue
                admin: {
                    50: '#f0f9ff',   // sky-50
                    100: '#e0f2fe',  // sky-100
                    200: '#bae6fd',  // sky-200
                    300: '#7dd3fc',  // sky-300
                    400: '#38bdf8',  // sky-400
                    500: '#0ea5e9',  // sky-500
                    600: '#0284c7',  // sky-600 (primary)
                    700: '#0369a1',  // sky-700 (hover)
                    800: '#075985',  // sky-800
                    900: '#0c4a6e',  // sky-900
                },
                // SuperAdmin theme — Emerald Green
                super: {
                    50: '#ecfdf5',   // emerald-50
                    100: '#d1fae5',  // emerald-100
                    200: '#a7f3d0',  // emerald-200
                    300: '#6ee7b7',  // emerald-300
                    400: '#34d399',  // emerald-400
                    500: '#10b981',  // emerald-500
                    600: '#059669',  // emerald-600 (primary)
                    700: '#047857',  // emerald-700 (hover)
                    800: '#065f46',  // emerald-800
                    900: '#064e3b',  // emerald-900
                },
            },
        },
    },
    plugins: [],
}