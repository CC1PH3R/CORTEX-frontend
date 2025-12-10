export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // Admin theme (Orange shades)
                admin: {
                    50: '#fff7ed',   // orange-50
                    100: '#ffedd5',  // orange-100
                    200: '#fed7aa',  // orange-200
                    300: '#fdba74',  // orange-300
                    400: '#fb923c',  // orange-400
                    500: '#f97316',  // orange-500
                    600: '#ea580c',  // orange-600 (primary)
                    700: '#c2410c',  // orange-700 (hover)
                    800: '#9a3412',  // orange-800
                    900: '#7c2d12',  // orange-900
                },
                // SuperAdmin theme (Green shades)
                super : {
                    50: '#f0fdf4',   // green-50
                    100: '#dcfce7',  // green-100
                    200: '#bbf7d0',  // green-200
                    300: '#86efac',  // green-300
                    400: '#4ade80',  // green-400
                    500: '#22c55e',  // green-500
                    600: '#16a34a',  // green-600 (primary)
                    700: '#15803d',  // green-700 (hover)
                    800: '#166534',  // green-800
                    900: '#14532d',  // green-900
                },
            },
        },
    },
    plugins: [],
}