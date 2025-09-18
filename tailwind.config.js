/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,jsx}",
    ],
    theme: {
        extend: {
            colors: {
                'user-1': '#3B82F6', // Blue
                'user-2': '#EF4444', // Red  
                'user-3': '#10B981', // Green
                'user-4': '#8B5CF6', // Purple
            },
            animation: {
                'cursor-blink': 'blink 1s infinite',
            },
            keyframes: {
                blink: {
                    '0%, 50%': { opacity: '1' },
                    '51%, 100%': { opacity: '0' },
                }
            }
        },
    },
    plugins: [],
}
