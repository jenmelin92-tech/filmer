//AS1740 Jennifer Melin
"use strict";
//jshint esversion: 6, strict: global

import "./global.css";

export const metadata = {
    title: "Favorit Filmer"
};

export default function RootLayout({children}) {
    return (
        <html lang="sv">
            <body>{children}</body>
        </html>
    )
}