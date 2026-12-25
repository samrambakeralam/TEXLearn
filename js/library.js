/* =========================================================
   SAMRAMBA KERALAM 2030
   YOUR ENTREPRENEURIAL LIBRARY
   LIBRARY-ONLY JAVASCRIPT
   ---------------------------------------------------------
   Responsibilities in this first version:
   - Mobile sidebar open / close animation
   - Dynamic promotional banner
   - 12 learning categories
   - Data-driven book rendering
   - Search foundation
   - Locked book preview modal
   - DND mode toggle
   - Basic navigation state
   - Continue-reading placeholder handling

   IMPORTANT:
   This file intentionally does NOT contain real book catalogue
   content yet. Add the real catalogue to LIBRARY_BOOKS when
   the content structure is finalized.
========================================================= */

(function () {
    "use strict";

    /*
     * Preserve the Library viewport when returning from reader.html.
     * We restore the saved position ourselves after the catalogue renders.
     */
    if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = "manual";
    }

    const LIBRARY_SCROLL_POSITION_KEY =
        "samramba_library_return_scroll_y";

    function saveLibraryScrollPosition() {
        try {
            sessionStorage.setItem(
                LIBRARY_SCROLL_POSITION_KEY,
                String(window.scrollY || window.pageYOffset || 0)
            );
        } catch (error) {
            console.warn(
                "Unable to save Library scroll position.",
                error
            );
        }
    }

    function restoreLibraryScrollPosition() {
        let savedPosition = null;

        try {
            savedPosition = sessionStorage.getItem(
                LIBRARY_SCROLL_POSITION_KEY
            );
        } catch (error) {
            console.warn(
                "Unable to read saved Library scroll position.",
                error
            );
        }

        if (savedPosition === null) {
            return;
        }

        try {
            sessionStorage.removeItem(
                LIBRARY_SCROLL_POSITION_KEY
            );
        } catch (error) {
            // The saved value can still be used for this restoration.
        }

        const scrollY = Math.max(0, Number(savedPosition) || 0);

        /*
         * Wait until the browser has laid out the rendered Library.
         * Two animation frames help avoid restoring before the grid exists.
         */
        window.requestAnimationFrame(function () {
            window.requestAnimationFrame(function () {
                window.scrollTo(0, scrollY);
            });
        });
    }

    const LIBRARY_API_URL =
        "https://script.google.com/macros/s/" +
        "AKfycbzQFLeWMQAX7gbedsu859N8nEZnGoAFinj4dn1JgpX0La7GSy-2xGHK38MdjcHM2ckk/" +
        "exec";

    const LIBRARY_AUTH_API_BASE =
    "https://texlearn-library-worker-dev.samrambakerala.workers.dev";


        // ============================================================
// SAMRAMBA LIBRARY — UNIFIED API
// ============================================================

const LibraryAPI = {

    async request(
        operation,
        data = {}
    ) {

        const formData =
            new URLSearchParams();

        formData.append(
            "action",
            "library"
        );

        formData.append(
            "operation",
            operation
        );

        Object.keys(data).forEach(
            function (key) {

                const value =
                    data[key];

                if (
                    value !== undefined &&
                    value !== null
                ) {

                    formData.append(
                        key,
                        String(value)
                    );

                }

            }
        );

        const response =
            await fetch(
                LIBRARY_API_URL,
                {
                    method: "POST",
                    body: formData,
                    cache: "no-store"
                }
            );

        const text =
            await response.text();

        let result;

        try {

            result =
                JSON.parse(text);

        }
        catch (error) {

            console.error(
                "Library API returned invalid JSON:",
                text
            );

            throw new Error(
                "Library API returned an invalid response."
            );

        }

        if (!response.ok || (result && result.success === false)) {

            const error = new Error(
                (result && result.message) ||
                "Library API request failed."
            );

            error.code =
                (result && result.code) || "VERIFICATION_ERROR";

            throw error;

        }

        return result;

    }

};


    /* =========================================================
       01. LIBRARY DATA
    ========================================================= */

    /*
     * Final agreed 12-category taxonomy.
     *
     * Keep this list as the single source for the Library
     * category navigation.
     */
    const LIBRARY_CATEGORIES = [
        {
            id: "entrepreneurship",
            name: "Entrepreneurship",
            icon: "rocket"
        },
        {
            id: "sales",
            name: "Sales",
            icon: "handshake"
        },
        {
            id: "investing",
            name: "Investing",
            icon: "trending-up"
        },
        {
            id: "marketing",
            name: "Marketing",
            icon: "megaphone"
        },
        {
            id: "business",
            name: "Business",
            icon: "briefcase-business"
        },
        {
            id: "money",
            name: "Money",
            icon: "wallet"
        },
        {
            id: "mindset-motivation",
            name: "Mindset & Motivation",
            icon: "brain"
        },
        {
            id: "self-help",
            name: "Self-Help",
            icon: "heart-handshake"
        },
        {
            id: "psychology",
            name: "Psychology",
            icon: "brain-circuit"
        },
        {
            id: "discipline",
            name: "Discipline",
            icon: "target"
        },
        {
            id: "health",
            name: "Health",
            icon: "heart-pulse"
        },
        {
            id: "wisdom",
            name: "Wisdom",
            icon: "lightbulb"
        }
    ];


    /*
     * Promotional banner data.
     *
     * The first banner is the Library welcome message.
     * Other SAMRAMBA KERALAM services can be promoted here.
     *
     * Replace the href values later with the real destination
     * pages when those pages are ready.
     */
    const LIBRARY_BANNERS = [
        {
            id: "library",
            eyebrow: "YOUR ENTREPRENEURIAL LIBRARY",
            title: "Discover what you want to learn",
            text: "Explore 20000+ Business Lessons for Future Founders",
            action: "Explore Library",
            href: "registration.html"
        },
        {
            id: "virtual-office",
            eyebrow: "STARTUP ESSENTIAL",
            title: "Need a Professional Business Address?",
            text:
                "Explore Virtual Office solutions designed for " +
                "emerging entrepreneurs.",
            action: "Virtual Office",
            href: "#virtual-office"
        },
        {
            id: "image-banner",
            type: "image",
            image: "assets/Images/texlearn-android-banner.webp",
            alt: "TEXLearn promotional banner",
            action: "Download",
            href: "https://github.com/texlearn/TEXLearn-Android/releases/latest/download/TEXLearn.apk"
        },
        {
        id: "join-movement",
        type: "image",
        image: "assets/Images/texlearn-join-movement-banner.webp",
        alt: "Join the TEXLearn Movement – Become a Partner",
        action: "Become a Partner",
        href: "https://wa.me/916235700971?text=Interested%20to%20Partner%20with%20TEXLearn"
        },


        {
        id: "image-banner-1",
        type: "image",
        image: "assets/Images/malappuram.webp",
        alt: "Library promotional banner"
        },

         {
        id: "image-banner-2",
        type: "image",
        image: "assets/Images/hashbahamza.webp",
        alt: "Library promotional banner"
        },

        {
        id: "image-banner-3",
        type: "image",
        image: "assets/Images/femaura.webp",
        alt: "Library promotional banner"
        },
        {
        id: "image-banner-4",
        type: "image",
        image: "assets/Images/sananaseer.webp",
        alt: "Library promotional banner"
        },
         {
        id: "image-banner-5",
        type: "image",
        image: "assets/Images/ihsanaparari.webp",
        alt: "Library promotional banner"
        }

        
    ];


    /*
     * REAL BOOK CATALOGUE — PLACEHOLDER
     * ---------------------------------------------------------
     * The catalogue will be populated after the content model
     * is finalized.
     *
     * Expected structure:
     *
     * {
     *     id: "book-001",
     *     title: "Book Title",
     *     author: "Author Name",
     *     category: "business",
     *     cover: "assets/library/books/book-001.webp",
     *     pages: 9,
     *     popularity: 98,
     *     releaseDate: "2026-09-01",
     *     isNew: true,
     *     isLocked: true,
     *     versions: [
     *         {
     *             id: "standard",
     *             label: "Condensed Edition",
     *             pageCount: 9,
     *             contentRef: "..."
     *         }
     *     ]
     * }
     *
     * Do not duplicate this catalogue inside user records.
     */
    const LIBRARY_BOOKS = Array.isArray(window.LIBRARY_BOOKS)
        ? window.LIBRARY_BOOKS
        : [];

    let LIBRARY_ACCESS_ACTIVE = false;
    let VERIFIED_LIBRARY_CUSTOMER_ID = "";
    let librarySession = null;
    let libraryAccessFailure = null;

    /*
     * Optional user state hook.
     *
     * This is intentionally local for the prototype.
     * Later it can be replaced by authenticated user data.
     */
const LIBRARY_STATE = {
    currentBanner: 0,
    bannerTimer: null,
    searchTerm: "",
    selectedCategory: null,
    dndMode: false,
    viewAllSection: null,
    personalView: null,
    personalNotesView: false
};

const FAVOURITES_STORAGE_KEY =
    "samramba_library_favourites";

const BOOKMARKS_STORAGE_KEY =
    "samramba_library_bookmarks";

    const NOTES_STORAGE_KEY =
    "samramba_library_notes";

const HIGHLIGHTS_STORAGE_KEY =
    "samramba_library_highlights";

    function getSavedBookIds(storageKey) {

    try {

        const saved =
            JSON.parse(
                localStorage.getItem(
                    storageKey
                ) || "[]"
            );

        return new Set(
            Array.isArray(saved)
                ? saved.map(String)
                : []
        );

    } catch (error) {

        return new Set();

    }

}


function saveBookIds(
    storageKey,
    ids
) {

    try {

        localStorage.setItem(
            storageKey,
            JSON.stringify(
                Array.from(ids)
            )
        );

    } catch (error) {

        console.warn(
            "Unable to save Library state.",
            error
        );

    }

}


function toggleSavedBook(
    storageKey,
    bookId
) {

    const ids =
        getSavedBookIds(
            storageKey
        );

    const normalizedBookId = String(bookId);

    if (ids.has(normalizedBookId)) {
        ids.delete(normalizedBookId);
    } else {
        ids.add(normalizedBookId);
    }

    saveBookIds(
        storageKey,
        ids
    );

    return ids.has(bookId);

}


function isBookSaved(
    storageKey,
    bookId
) {

    return getSavedBookIds(
        storageKey
    ).has(String(bookId));

}

function getStoredLibraryData(
    storageKey
) {

    try {

        const saved =
            JSON.parse(
                localStorage.getItem(
                    storageKey
                ) || "[]"
            );

        return Array.isArray(saved)
            ? saved
            : [];

    } catch (error) {

        return [];

    }

}


function saveStoredLibraryData(
    storageKey,
    data
) {

    try {

        localStorage.setItem(
            storageKey,
            JSON.stringify(data)
        );

    } catch (error) {

        console.warn(
            "Unable to save Library data.",
            error
        );

    }

}


function convertBackendNotesToLibraryNotes(notes) {

    if (!Array.isArray(notes)) {
        return [];
    }

    return notes.map(function (item) {

        return {
            text:
                item.note || "",

            note:
                item.note || "",

            bookId:
                item.bookID || "",

            noteId:
                item.noteID || "",

            versionId:
                "",

            page:
                "",

            createdAt:
                ""
        };

    });
}



    /* =========================================================
       02. DOM REFERENCES
    ========================================================= */

    const app =
        document.getElementById("libraryApp");

    if (!app) {
        return;
    }

    const sidebar =
        document.getElementById("librarySidebar");

    const sidebarBackdrop =
        document.getElementById("librarySidebarBackdrop");

    const menuButton =
        document.getElementById("libraryMenuButton");

    const sidebarClose =
        document.getElementById("librarySidebarClose");

    const searchInput =
        document.getElementById("librarySearchInput");

    const categoryTrack =
        document.getElementById("libraryCategoryTrack");

    const popularGrid =
        document.getElementById("popularBooksGrid");

    const newGrid =
        document.getElementById("newReleasesGrid");

    const recommendedGrid =
        document.getElementById("recommendedBooksGrid");

    const exploreLibraryGrid =
        document.getElementById("exploreLibraryGrid");

    const libraryHome =
    document.getElementById(
        "libraryHome"
    );

const exploreLibrarySection =
    document.getElementById(
        "explore-library"
    );

const libraryPersonalView =
    document.getElementById(
        "libraryPersonalView"
    );

const libraryPersonalGrid =
    document.getElementById(
        "libraryPersonalGrid"
    );

const libraryPersonalTitle =
    document.getElementById(
        "libraryPersonalTitle"
    );

const libraryPersonalCount =
    document.getElementById(
        "libraryPersonalCount"
    ); 
    
    const libraryNotesView =
    document.getElementById(
        "libraryNotesView"
    );

const libraryNotesGrid =
    document.getElementById(
        "libraryNotesGrid"
    );

    const continueSection =
        document.querySelector(".library-continue-section");

    const continueGrid =
        document.getElementById("continueReadingGrid");

    const banner =
        document.getElementById("libraryBanner");

    const bannerEyebrow =
        document.getElementById("libraryBannerEyebrow");

    const bannerTitle =
        document.getElementById("libraryBannerTitle");

    const bannerText =
        document.getElementById("libraryBannerText");

    const bannerAction =
        document.getElementById("libraryBannerAction");

    const bannerVisual =
        document.getElementById("libraryBannerVisual");

    const bannerControls =
        document.getElementById("libraryBannerControls");

    const dndToggle =
        document.getElementById("libraryDndToggle");

    const bookModal =
        document.getElementById("libraryBookModal");

    const bookModalCover =
        document.getElementById("libraryBookModalCover");

    const bookModalTitle =
        document.getElementById("libraryBookModalTitle");

    const bookModalAuthor =
        document.getElementById("libraryBookModalAuthor");

    const bookModalAction =
        document.getElementById("libraryBookModalAction");


    /* =========================================================
       03. HELPERS
    ========================================================= */

    function escapeHTML(value) {
        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

function showLibraryAccessNotice(code) {

    const noticeId = "texlearnLibraryAccessNotice";

    if (document.getElementById(noticeId)) {
        return;
    }

    const notices = {
        ACCESS_REQUIRED: {
            icon: "lock-keyhole",
            title: "Unlock Your Learning",
            subtitle: "This book is waiting for you!",
            message: "Get full access to this book with a TEXLearn membership. Explore our learning plans and take the next step in your learning journey.",
            action: "Access Now"
        },
        ACCESS_REVOKED: {
            icon: "shield-alert",
            title: "Library Access Revoked",
            message: "Your previous Library access is no longer active. If you believe this is an error, please contact TEXLearn support.",
            action: "Refresh Library"
        },
        ACCESS_EXPIRED: {
            icon: "calendar-clock",
            title: "Your Access Has Expired",
            message: "Your TEXLearn membership period has ended. Visit our website to review available access options.",
            action: "View Access Options"
        },
        SESSION_INVALID: {
            icon: "shield-check",
            title: "Session Verification",
            message: "Your Library session is no longer valid. Refresh the Library page and sign in again using your access link if needed.",
            action: "Refresh Library"
        },
        VERIFICATION_ERROR: {
            icon: "cloud-alert",
            title: "Unable to Verify Access",
            message: "We could not verify your Library access right now. This may be temporary. Please try again shortly.",
            action: "Try Again"
        }
    };

    const notice = notices[code] || notices.VERIFICATION_ERROR;
    const overlay = document.createElement("div");
    overlay.id = noticeId;
    overlay.setAttribute("role", "alertdialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.style.cssText = "position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;background:rgba(5,12,24,0.82);backdrop-filter:blur(6px);";

    const dialog = document.createElement("div");
    dialog.style.cssText = "width:100%;max-width:380px;padding:26px 24px;border:1px solid rgba(255,255,255,0.12);border-radius:20px;background:#101e32;color:#fff;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,0.4);font-family:Inter,Poppins,Arial,sans-serif;";

    const icon = document.createElement("div");
    icon.style.cssText = "width:50px;height:50px;margin:0 auto 16px;display:flex;align-items:center;justify-content:center;border-radius:16px;background:rgba(22,131,79,0.18);color:#35c982;font-size:24px;";
    icon.innerHTML = '<i data-lucide="' + notice.icon + '"></i>';

    const title = document.createElement("h2");
    title.textContent = notice.title;
    title.style.cssText = "margin:0 0 12px;font-size:21px;font-weight:750;color:#fff;";

    if (notice.subtitle) {
        const subtitle = document.createElement("p");
        subtitle.textContent = notice.subtitle;
        subtitle.style.cssText = "margin:0 0 18px;font-size:15px;line-height:1.5;font-weight:700;color:#35c982;";
        dialog.appendChild(subtitle);
    }

    const message = document.createElement("p");
    message.textContent = notice.message;
    message.style.cssText = "margin:0 0 22px;font-size:14px;line-height:1.7;color:#c3cedb;";

    const actions = document.createElement("div");
    actions.style.cssText = "display:flex;flex-direction:column;gap:9px;";

    const primary = document.createElement("button");
    primary.type = "button";
    primary.textContent = notice.action;
    primary.style.cssText = "width:100%;min-height:46px;border:0;border-radius:12px;background:#16834f;color:#fff;font-size:14px;font-weight:700;cursor:pointer;";

    if (code === "ACCESS_REQUIRED" || code === "ACCESS_EXPIRED") {
        primary.addEventListener("click", function () {
            window.location.href = "registration.html";
        });
    } else {
        primary.addEventListener("click", function () {
            window.location.reload();
        });
    }

    const dismiss = document.createElement("button");
    dismiss.type = "button";
    dismiss.textContent = "Not now";
    dismiss.style.cssText = "width:100%;min-height:42px;border:0;background:transparent;color:#b8c6d4;font-size:13px;font-weight:600;cursor:pointer;";
    dismiss.addEventListener("click", function () {
        overlay.remove();
    });

    // Close the notice when the visitor clicks the backdrop outside the dialog.
    overlay.addEventListener("click", function (event) {
        if (event.target === overlay) {
            overlay.remove();
        }
    });

    actions.append(primary, dismiss);
    dialog.append(icon, title);
    if (notice.subtitle) {
        dialog.appendChild(dialog.querySelector("p"));
    }
    dialog.append(message, actions);
    overlay.appendChild(dialog);
    document.body.appendChild(overlay);

    if (window.lucide && typeof window.lucide.createIcons === "function") {
        window.lucide.createIcons();
    }
}


function showAndroidPurchaseNotice() {

    // Prevent multiple notices from appearing.
    if (document.getElementById("texlearnAndroidPurchaseNotice")) {
        return;
    }

    const overlay = document.createElement("div");

    overlay.id = "texlearnAndroidPurchaseNotice";

    overlay.style.cssText = `
        position:fixed;
        inset:0;
        z-index:100000;
        display:flex;
        align-items:center;
        justify-content:center;
        padding:20px;
        background:rgba(5,12,24,0.82);
        backdrop-filter:blur(6px);
    `;

    overlay.innerHTML = `
        <div role="dialog"
             aria-modal="true"
             aria-labelledby="texlearnAndroidPurchaseTitle"
             style="
                width:100%;
                max-width:380px;
                padding:28px 24px;
                border:1px solid rgba(255,255,255,0.12);
                border-radius:20px;
                background:#101e32;
                color:#ffffff;
                text-align:center;
                box-shadow:0 20px 60px rgba(0,0,0,0.4);
             ">

            <div style="
                width:52px;
                height:52px;
                margin:0 auto 18px;
                display:flex;
                align-items:center;
                justify-content:center;
                border-radius:16px;
                background:rgba(22,131,79,0.18);
                color:#35c982;
                font-size:25px;
            ">
                <i data-lucide="book-open"></i>
            </div>

            <h2 id="texlearnAndroidPurchaseTitle"
                style="
                    margin:0 0 12px;
                    font-size:22px;
                    font-weight:750;
                    color:#ffffff;
                ">
                Unlock Your Learning
            </h2>

            <p style="
                margin:0 0 10px;
                font-size:15px;
                font-weight:650;
                color:#35c982;
            ">
                This book is waiting for you!
            </p>

            <p style="
                margin:0 0 12px;
                font-size:14px;
                line-height:1.7;
                color:#c3cedb;
            ">
                Get full access to this book with a TEXLearn membership.
            </p>

            <p style="
                margin:0 0 24px;
                font-size:13px;
                line-height:1.6;
                color:#aab8c8;
            ">
                Membership and purchases are available through our website.
                <br>
                <strong style="color:#ffffff;">texlearn.in</strong>
            </p>

            <button type="button"
                    id="texlearnAndroidPurchaseDismiss"
                    style="
                        width:100%;
                        min-height:46px;
                        border:0;
                        border-radius:12px;
                        background:#16834f;
                        color:#ffffff;
                        font-size:14px;
                        font-weight:700;
                        cursor:pointer;
                    ">
                Got it
            </button>

        </div>
    `;

    document.body.appendChild(overlay);

    if (window.lucide) {
        window.lucide.createIcons();
    }

    document.getElementById("texlearnAndroidPurchaseDismiss")
        .addEventListener("click", function () {
            overlay.remove();
        });

}


    function refreshIcons(root = document) {

    if (
        !root ||
        typeof root.querySelectorAll !== "function" ||
        !window.lucide ||
        typeof window.lucide.createIcons !== "function"
    ) {
        return;
    }

    window.lucide.createIcons({
        root: root
    });

}


    function closeSidebar() {
        app.classList.remove("sidebar-open");

        document.body.classList.remove(
            "library-sidebar-is-open"
        );

        if (menuButton) {
            menuButton.setAttribute(
                "aria-expanded",
                "false"
            );
        }

        if (sidebar) {
            sidebar.setAttribute(
                "aria-hidden",
                "true"
            );
        }

        if (sidebarBackdrop) {
            sidebarBackdrop.setAttribute(
                "aria-hidden",
                "true"
            );
        }
    }


    function openSidebar() {
        app.classList.add("sidebar-open");

        document.body.classList.add(
            "library-sidebar-is-open"
        );

        if (menuButton) {
            menuButton.setAttribute(
                "aria-expanded",
                "true"
            );
        }

        if (sidebar) {
            sidebar.setAttribute(
                "aria-hidden",
                "false"
            );
        }

        if (sidebarBackdrop) {
            sidebarBackdrop.setAttribute(
                "aria-hidden",
                "false"
            );
        }
    }


    function isMobileLayout() {
        return window.matchMedia(
            "(max-width: 900px)"
        ).matches;
    }

async function createLibrarySession(
    customerID,
    accessToken,
    persistentSessionToken
) {
    const storageKey = "samramba_library_session_token";

    try {
        let response;

        if (persistentSessionToken) {
            response = await fetch(
                LIBRARY_AUTH_API_BASE + "/api/auth/session/validate",
                {
                    method: "POST",
                    headers: {
                        "Authorization": "Bearer " + persistentSessionToken,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({})
                }
            );
        } else {
            if (!customerID || !accessToken) {
                return null;
            }

            response = await fetch(
                LIBRARY_AUTH_API_BASE + "/api/auth/session",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        customerID: customerID,
                        accessToken: accessToken
                    })
                }
            );
        }

        let data;

        try {
            data = await response.json();
        } catch (parseError) {
            // Clear an existing token only when the server
            // explicitly rejects it.
            if (
                persistentSessionToken &&
                (response.status === 401 || response.status === 403)
            ) {
                localStorage.removeItem(storageKey);

                return {
                    success: false,
                    authenticated: false,
                    code: "SESSION_INVALID",
                    message: "Library session is invalid or expired."
                };
            }

            throw new Error(
                "Library API returned an invalid response."
            );
        }

        if (
            !response.ok ||
            !data ||
            data.success !== true ||
            data.authenticated !== true
        ) {
            const responseMessage =
                data && typeof data.message === "string"
                    ? data.message
                    : "";

            let code = "VERIFICATION_ERROR";

            if (persistentSessionToken) {
                if (
                    response.status === 401 ||
                    response.status === 403
                ) {
                    code = "SESSION_INVALID";
                    localStorage.removeItem(storageKey);
                }
            } else if (
                responseMessage.toLowerCase().includes("expired")
            ) {
                code = "ACCESS_EXPIRED";
            }

            return {
                success: false,
                authenticated: false,
                code: code,
                message: responseMessage ||
                    "Library access could not be verified."
            };
        }

        // Session validation does not return a new token.
        const verifiedSessionToken =
            persistentSessionToken || data.sessionToken;

        if (!verifiedSessionToken) {
            throw new Error(
                "Library session token was not returned."
            );
        }

        localStorage.setItem(
            storageKey,
            verifiedSessionToken
        );

        if (data.customerID || customerID) {
            localStorage.setItem(
                "texlearn_customer_id",
                data.customerID || customerID
            );
        }

        return {
            ...data,
            sessionToken: verifiedSessionToken
        };

    } catch (error) {
        console.error(
            "Library session request failed.",
            error
        );

        // Preserve stored tokens when the failure may be temporary.
        return {
            success: false,
            authenticated: false,
            code: "VERIFICATION_ERROR",
            message: error.message ||
                "Library access could not be verified."
        };
    }
}

async function loadCustomerFavourites(customerID) {

    if (!customerID) {
        return;
    }

    try {

       const data =
    await LibraryAPI.request(
        "favourites",
        {
            customerID:
                customerID
        }
    );

        if (
            !data ||
            data.success !== true ||
            !Array.isArray(data.favourites)
        ) {
            console.warn(
                "Customer favourites could not be loaded.",
                data
            );

            return;
        }

        const serverFavourites = new Set(
            data.favourites.map(String)
        );
        const localFavourites = getSavedBookIds(
            FAVOURITES_STORAGE_KEY
        );
        const mergedFavourites = new Set([
            ...serverFavourites,
            ...Array.from(localFavourites, String)
        ]);

        saveBookIds(
            FAVOURITES_STORAGE_KEY,
            mergedFavourites
        );

        // Recover local favourites that were not synced in an earlier session.
        for (const bookID of localFavourites) {
            if (!serverFavourites.has(String(bookID))) {
                try {
                    const syncResult = await LibraryAPI.request(
                        "favourite",
                        {
                            customerID: customerID,
                            bookID: bookID,
                            active: true
                        }
                    );
                    if (!syncResult || syncResult.success !== true) {
                        console.warn("Previously saved local favourite is still not synced.", bookID, syncResult);
                    }
                } catch (syncError) {
                    console.warn("Could not recover local favourite sync.", bookID, syncError);
                }
            }
        }

        console.log(
            "Customer favourites loaded and merged:",
            Array.from(mergedFavourites)
        );

    } catch (error) {

        console.error(
            "Customer favourites request failed.",
            error
        );

    }

}


async function loadCustomerBookmarks(customerID) {

    if (!customerID) {
        return;
    }

    try {

       const data =
    await LibraryAPI.request(
        "bookmarks",
        {
            customerID:
                customerID
        }
    );

        if (
            !data ||
            data.success !== true ||
            !Array.isArray(data.bookmarks)
        ) {

            console.warn(
                "Customer bookmarks could not be loaded.",
                data
            );

            return;
        }


        const serverBookmarks = new Set(
            data.bookmarks.map(String)
        );
        const localBookmarks = getSavedBookIds(
            BOOKMARKS_STORAGE_KEY
        );
        const mergedBookmarks = new Set([
            ...serverBookmarks,
            ...Array.from(localBookmarks, String)
        ]);

        saveBookIds(
            BOOKMARKS_STORAGE_KEY,
            mergedBookmarks
        );

        // Recover local bookmarks that were not synced in an earlier session.
        for (const bookID of localBookmarks) {
            if (!serverBookmarks.has(String(bookID))) {
                try {
                    const syncResult = await LibraryAPI.request(
                        "bookmark",
                        {
                            customerID: customerID,
                            bookID: bookID,
                            active: true
                        }
                    );
                    if (!syncResult || syncResult.success !== true) {
                        console.warn("Previously saved local bookmark is still not synced.", bookID, syncResult);
                    }
                } catch (syncError) {
                    console.warn("Could not recover local bookmark sync.", bookID, syncError);
                }
            }
        }

        console.log(
            "Customer bookmarks loaded and merged:",
            Array.from(mergedBookmarks)
        );

    }
    catch (error) {

        console.error(
            "Customer bookmarks request failed.",
            error
        );

    }

}


async function loadCustomerNotes(customerID) {

    if (!customerID) {
        return;
    }

    try {

       const data =
    await LibraryAPI.request(
        "notes",
        {
            customerID:
                customerID
        }
    );

        if (
            !data ||
            data.success !== true ||
            !Array.isArray(data.notes)
        ) {

            console.warn(
                "Customer notes could not be loaded.",
                data
            );

            return;
        }

       const convertedNotes =
    convertBackendNotesToLibraryNotes(
        data.notes
    );

saveStoredLibraryData(
    NOTES_STORAGE_KEY,
    convertedNotes
);

console.log(
    "Customer notes loaded:",
    convertedNotes
);

    }
    catch (error) {

        console.error(
            "Customer notes request failed.",
            error
        );

    }

}


async function loadCustomerHighlights(customerID) {

    if (!customerID) {
        return;
    }

    try {

       const data =
    await LibraryAPI.request(
        "highlights",
        {
            customerID:
                customerID
        }
    );

        if (
            !data ||
            data.success !== true ||
            !Array.isArray(data.highlights)
        ) {

            console.warn(
                "Customer highlights could not be loaded.",
                data
            );

            return;
        }

        const convertedHighlights =
            data.highlights.map(
                function (item) {

                    return {

                        text:
                            item.text || "",

                        bookId:
                            item.bookID || "",

                        versionId:
                            item.versionID || "",

                        page:
                            item.page || "",

                        createdAt:
                            item.createdAt || "",

                        highlightId:
                            item.highlightID || ""

                    };

                }
            );

        saveStoredLibraryData(
            HIGHLIGHTS_STORAGE_KEY,
            convertedHighlights
        );

        console.log(
            "Customer highlights loaded:",
            convertedHighlights
        );

    }
    catch (error) {

        console.error(
            "Customer highlights request failed.",
            error
        );

    }

}


    /* =========================================================
       04. MOBILE SIDEBAR
    ========================================================= */

    function initialiseSidebar() {

        if (menuButton) {
            menuButton.addEventListener(
                "click",
                function () {

                    if (
                        app.classList.contains(
                            "sidebar-open"
                        )
                    ) {
                        closeSidebar();
                    } else {
                        openSidebar();
                    }

                }
            );
        }


        if (sidebarClose) {
            sidebarClose.addEventListener(
                "click",
                closeSidebar
            );
        }


        if (sidebarBackdrop) {
            sidebarBackdrop.addEventListener(
                "click",
                closeSidebar
            );
        }


        /*
         * Selecting a navigation item closes the drawer
         * on mobile.
         */
        if (sidebar) {

            sidebar
                .querySelectorAll(
                    ".library-nav-item"
                )
                .forEach(
                    function (item) {

                        item.addEventListener(
                            "click",
                            function () {

                                if (
                                    isMobileLayout()
                                ) {
                                    closeSidebar();
                                }

                            }
                        );

                    }
                );

        }


        /*
         * Escape closes the mobile sidebar.
         */
        document.addEventListener(
            "keydown",
            function (event) {

                if (
                    event.key === "Escape" &&
                    app.classList.contains(
                        "sidebar-open"
                    )
                ) {
                    closeSidebar();
                }

            }
        );


        /*
         * If the viewport becomes desktop-sized while
         * the drawer is open, reset its mobile state.
         */
        window.addEventListener(
            "resize",
            function () {

                if (!isMobileLayout()) {
                    closeSidebar();
                }

            }
        );


        /*
         * Initial accessibility state.
         */
        if (sidebar) {
            sidebar.setAttribute(
                "aria-hidden",
                isMobileLayout()
                    ? "true"
                    : "false"
            );
        }

        if (sidebarBackdrop) {
            sidebarBackdrop.setAttribute(
                "aria-hidden",
                "true"
            );
        }

    }


    

/* =========================================================
   05. DYNAMIC BANNER
========================================================= */

function renderBannerControls() {

    if (!bannerControls) return;

    bannerControls.innerHTML = "";

    LIBRARY_BANNERS.forEach(function (item, index) {

        const button = document.createElement("button");

        button.type = "button";
        button.className = "library-banner-dot";
        button.setAttribute("aria-label", "Show banner " + (index + 1));

        if (index === LIBRARY_STATE.currentBanner) {
            button.classList.add("is-active");
        }

        button.addEventListener("click", function () {
            showBanner(index);
            restartBannerTimer();
        });

        bannerControls.appendChild(button);

    });

}


function showBanner(index) {

    if (!LIBRARY_BANNERS.length) return;

    const safeIndex =
        (index + LIBRARY_BANNERS.length) %
        LIBRARY_BANNERS.length;

    const item = LIBRARY_BANNERS[safeIndex];

    LIBRARY_STATE.currentBanner = safeIndex;

    if (banner) {
        banner.classList.add("is-transitioning");
    }

    window.setTimeout(function () {

        const isImageBanner = item.type === "image";

        if (banner) {
            banner.classList.toggle("is-image-banner", isImageBanner);
        }

        if (bannerEyebrow) {
            bannerEyebrow.hidden = isImageBanner;
            bannerEyebrow.textContent = item.eyebrow || "";
        }

        if (bannerTitle) {
            bannerTitle.hidden = isImageBanner;
            bannerTitle.textContent = item.title || "";
        }

        if (bannerText) {
            bannerText.hidden = isImageBanner;
            bannerText.textContent = item.text || "";
        }

        if (bannerAction) {
            bannerAction.hidden = isImageBanner || !item.action;
            bannerAction.textContent = item.action || "";
            bannerAction.setAttribute("href", item.href || "#");
      }

        if (bannerVisual) {

            bannerVisual.setAttribute("data-banner-type", item.id);

            if (isImageBanner) {

                const image = document.createElement("img");

                image.src = item.image;
                image.alt = item.alt || "";
                image.className = "library-banner-image";
                image.draggable = false;

                bannerVisual.replaceChildren(image);

                // Add an action button only when an image banner has an action.
if (item.action) {
    const imageAction = document.createElement("a");

    imageAction.className = "library-banner-image-action";
    imageAction.href = item.href || "#";
    imageAction.textContent = item.action;

    bannerVisual.appendChild(imageAction);
}

            } else {

                bannerVisual.replaceChildren();

            }
        }

        renderBannerControls();

        if (banner) {
            banner.classList.remove("is-transitioning");
        }

        refreshIcons(banner);

    }, 180);

}


function restartBannerTimer() {

    if (LIBRARY_STATE.bannerTimer) {
        window.clearInterval(LIBRARY_STATE.bannerTimer);
    }

    LIBRARY_STATE.bannerTimer = window.setInterval(function () {
        showBanner(LIBRARY_STATE.currentBanner + 1);
    }, 6500);

}


/* =========================================================
   DESKTOP MULTI-BANNER CAROUSEL
========================================================= */

let desktopBannerTimer = null;
let desktopBannerIndex = 0;
let desktopBannerTrack = null;
let desktopBannerDots = [];
let desktopBannerTransitionHandler = null;


function isWideDesktopBannerLayout() {
    return window.matchMedia("(min-width: 1101px)").matches;
}


function stopDesktopBannerTimer() {

    if (desktopBannerTimer) {
        window.clearInterval(desktopBannerTimer);
        desktopBannerTimer = null;
    }

}


function updateDesktopBannerPosition(animate) {

    if (!desktopBannerTrack) return;

    const firstCard = desktopBannerTrack.children[0];

    if (!firstCard) return;

    const cardWidth = firstCard.getBoundingClientRect().width;

    const gap = parseFloat(
        window.getComputedStyle(desktopBannerTrack).columnGap
    ) || 0;

    desktopBannerTrack.style.transition = animate
        ? "transform 520ms cubic-bezier(0.22, 1, 0.36, 1)"
        : "none";

    desktopBannerTrack.style.transform =
        "translate3d(-" +
        ((cardWidth + gap) * desktopBannerIndex) +
        "px, 0, 0)";

    const dotIndex =
        desktopBannerDots.length
            ? desktopBannerIndex % desktopBannerDots.length
            : 0;

    desktopBannerDots.forEach(function (dot, index) {

        const active = index === dotIndex;

        dot.classList.toggle("is-active", active);

        dot.setAttribute(
            "aria-current",
            active ? "true" : "false"
        );

    });

}


function moveDesktopBanner(direction) {

    const total = LIBRARY_BANNERS.length;

    if (!total || !desktopBannerTrack) return;

    desktopBannerIndex =
        (desktopBannerIndex + direction + total) % total;

    updateDesktopBannerPosition(true);

}


function startDesktopBannerTimer() {

    stopDesktopBannerTimer();

    if (LIBRARY_BANNERS.length < 2) return;

    desktopBannerTimer = window.setInterval(function () {

        moveDesktopBanner(1);

    }, 6500);

}


/* Build either an image card or a text-based card. */

function createDesktopBannerCard(item) {

    const card = document.createElement("div");

    card.className = "library-banner-desktop-card";

    if (item.type === "image") {

        card.classList.add("is-image-card");

        const image = document.createElement("img");

        image.src = item.image;
        image.alt = item.alt || "";
        image.draggable = false;

        card.appendChild(image);

// Add an action button only when the image banner has an action.
if (item.action) {
    const action = document.createElement("a");

    action.className = "library-banner-image-action";
    action.href = item.href || "#";
    action.textContent = item.action;

    card.appendChild(action);
}

    } else {

        card.classList.add("is-text-card");

        const content = document.createElement("div");

        content.className = "library-banner-desktop-content";

        const eyebrow = document.createElement("span");

        eyebrow.className = "library-banner-desktop-eyebrow";
        eyebrow.textContent = item.eyebrow || "";

        const title = document.createElement("h2");

        title.className = "library-banner-desktop-title";
        title.textContent = item.title || "";

        const description = document.createElement("p");

        description.className = "library-banner-desktop-text";
        description.textContent = item.text || "";

        content.appendChild(eyebrow);
        content.appendChild(title);
        content.appendChild(description);

        if (item.action) {

            const action = document.createElement("a");

            action.className = "library-banner-desktop-action";
            action.href = item.href || "#";
            action.textContent = item.action;

            content.appendChild(action);

        }

        card.appendChild(content);

    }

    return card;

}


function removeDesktopBannerLayout() {

    stopDesktopBannerTimer();

    if (desktopBannerTransitionHandler && desktopBannerTrack) {
        desktopBannerTrack.removeEventListener(
            "transitionend",
            desktopBannerTransitionHandler
        );
    }

    const existing = banner.querySelector(
        ".library-banner-desktop"
    );

    if (existing) {
        existing.remove();
    }

    banner.classList.remove("is-desktop-multi-banner");

    desktopBannerTrack = null;
    desktopBannerDots = [];
    desktopBannerIndex = 0;
    desktopBannerTransitionHandler = null;

}


function createDesktopBannerLayout() {

    if (!banner || !LIBRARY_BANNERS.length) return;

    removeDesktopBannerLayout();

    banner.classList.add("is-desktop-multi-banner");

    const shell = document.createElement("div");

    shell.className = "library-banner-desktop";

    const viewport = document.createElement("div");

    viewport.className = "library-banner-desktop-viewport";

    const track = document.createElement("div");

    track.className = "library-banner-desktop-track";


    // Render all five original posters in their original order.

    LIBRARY_BANNERS.forEach(function (item) {

        track.appendChild(createDesktopBannerCard(item));

    });


    // Clone the first poster for continuous carousel movement.

    track.appendChild(
        createDesktopBannerCard(LIBRARY_BANNERS[0])
    );

    viewport.appendChild(track);
    shell.appendChild(viewport);


    // Previous arrow.

    const previous = document.createElement("button");

    previous.type = "button";
    previous.className =
        "library-banner-desktop-arrow is-previous";

    previous.setAttribute("aria-label", "Previous poster");

    previous.innerHTML = '<i data-lucide="chevron-left"></i>';

    previous.addEventListener("click", function () {

        moveDesktopBanner(-1);
        startDesktopBannerTimer();

    });

    shell.appendChild(previous);


    // Next arrow.

    const next = document.createElement("button");

    next.type = "button";
    next.className =
        "library-banner-desktop-arrow is-next";

    next.setAttribute("aria-label", "Next poster");

    next.innerHTML = '<i data-lucide="chevron-right"></i>';

    next.addEventListener("click", function () {

        moveDesktopBanner(1);
        startDesktopBannerTimer();

    });

    shell.appendChild(next);


    // Navigation dots.

    const dots = document.createElement("div");

    dots.className = "library-banner-desktop-dots";

    LIBRARY_BANNERS.forEach(function (item, index) {

        const dot = document.createElement("button");

        dot.type = "button";
        dot.className = "library-banner-desktop-dot";

        dot.setAttribute(
            "aria-label",
            "Show poster " + (index + 1)
        );

        dot.addEventListener("click", function () {

            desktopBannerIndex = index;

            updateDesktopBannerPosition(true);

            startDesktopBannerTimer();

        });

        dots.appendChild(dot);
        desktopBannerDots.push(dot);

    });

    shell.appendChild(dots);

    banner.appendChild(shell);

    desktopBannerTrack = track;

    desktopBannerIndex = 0;

    updateDesktopBannerPosition(false);

    startDesktopBannerTimer();

    refreshIcons(banner);


    // Pause automatic rotation during interaction.

    shell.addEventListener("mouseenter", stopDesktopBannerTimer);
    shell.addEventListener("mouseleave", startDesktopBannerTimer);

    shell.addEventListener("focusin", stopDesktopBannerTimer);
    shell.addEventListener("focusout", startDesktopBannerTimer);


    // Handle the cloned first card at the end of the carousel.

    desktopBannerTransitionHandler = function () {

        if (desktopBannerIndex === LIBRARY_BANNERS.length) {

            desktopBannerIndex = 0;

            updateDesktopBannerPosition(false);

        }

    };

    track.addEventListener(
        "transitionend",
        desktopBannerTransitionHandler
    );

}


function syncBannerLayout() {

    if (!banner) return;

    if (isWideDesktopBannerLayout()) {

        if (!banner.classList.contains("is-desktop-multi-banner")) {
            createDesktopBannerLayout();
        }

    } else {

        if (banner.classList.contains("is-desktop-multi-banner")) {
            removeDesktopBannerLayout();
        }

        showBanner(0);

        restartBannerTimer();

    }

}


function initialiseBanner() {

    if (!banner) return;

    syncBannerLayout();

    window.addEventListener("resize", syncBannerLayout);


    // Retain original single-banner hover behaviour.

    banner.addEventListener("mouseenter", function () {

        if (!isWideDesktopBannerLayout() && !isMobileLayout()) {

            if (LIBRARY_STATE.bannerTimer) {

                window.clearInterval(LIBRARY_STATE.bannerTimer);

                LIBRARY_STATE.bannerTimer = null;

            }

        }

    });

    banner.addEventListener("mouseleave", function () {

        if (!isWideDesktopBannerLayout() && !isMobileLayout()) {
            restartBannerTimer();
        }

    });

}


    /* =========================================================
       06. CATEGORIES
    ========================================================= */

    function renderCategories() {

    if (!categoryTrack) {
        return;
    }

    categoryTrack.innerHTML = "";

    // Create category cards.
    LIBRARY_CATEGORIES.forEach(function (category) {

        const card = document.createElement("button");

        card.type = "button";
        card.className = "library-category-card";

        card.setAttribute(
            "data-category-id",
            category.id
        );

        // Restore the selected category visually.
        if (
            LIBRARY_STATE.selectedCategory === category.id
        ) {
            card.classList.add("is-selected");
        }

       card.innerHTML = `
    <span class="library-category-icon">
        <img
            src="assets/track-icons/${escapeHTML(category.id)}.webp"
            alt=""
            loading="lazy"
        >
    </span>

    <span class="library-category-name">
        ${escapeHTML(category.name)}
    </span>
`;

        categoryTrack.appendChild(card);

    });

    // Handle clicks on original and cloned category cards.
    if (categoryTrack.dataset.categoryClickBound !== "true") {

        categoryTrack.addEventListener("click", function (event) {

            const card = event.target.closest(
                ".library-category-card"
            );

            if (!card || !categoryTrack.contains(card)) {
                return;
            }

            const categoryId =
                card.getAttribute("data-category-id");

            const matchedCategory =
                LIBRARY_CATEGORIES.find(function (category) {
                    return category.id === categoryId;
                });

            if (!matchedCategory) {
                return;
            }

            LIBRARY_STATE.selectedCategory =
                matchedCategory.id;

            renderBookSections();

            // Update active styling across original and cloned cards.
            categoryTrack
                .querySelectorAll(".library-category-card")
                .forEach(function (item) {

                    item.classList.toggle(
                        "is-selected",
                        item.getAttribute("data-category-id") ===
                            matchedCategory.id
                    );

                });

        });

        categoryTrack.dataset.categoryClickBound = "true";
    }

    refreshIcons(categoryTrack);

}



function initialiseLibraryCategoryCarousel() {

    const scroller = document.getElementById(
        "libraryCategoryScroller"
    );

    const track = categoryTrack;

    const reducedMotionQuery = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    if (
        !scroller ||
        !track ||
        reducedMotionQuery.matches ||
        track.dataset.carouselInitialized === "true"
    ) {
        return;
    }

    const originalCards = Array.from(
        track.querySelectorAll(".library-category-card")
    );

    if (originalCards.length < 2) {
        return;
    }

    track.dataset.carouselInitialized = "true";

    // Create duplicate sets for seamless looping.
    const before = originalCards.map(card => {
        const clone = card.cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        clone.tabIndex = -1;
        return clone;
    });

    const after = originalCards.map(card => {
        const clone = card.cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        clone.tabIndex = -1;
        return clone;
    });

    before.reverse().forEach(card => {
        track.prepend(card);
    });

    after.forEach(card => {
        track.append(card);
    });

    let loopWidth = 0;
    let rafId = null;
    let lastTime = 0;
    let resumeTimer = null;
    let paused = false;

    const speed = 30;

    function measureLoop() {

        const middleFirst = originalCards[0];
        const afterFirst = after[0];

        loopWidth =
            afterFirst.getBoundingClientRect().left -
            middleFirst.getBoundingClientRect().left;

        if (loopWidth > 0) {
            scroller.scrollLeft = loopWidth;
        }
    }

   function normalizePosition() {

    if (!loopWidth) {
        return;
    }

    const currentPosition = scroller.scrollLeft;

    if (currentPosition >= loopWidth * 2) {

        scroller.scrollLeft = currentPosition - loopWidth;

    } else if (currentPosition < loopWidth) {

        scroller.scrollLeft = currentPosition + loopWidth;

    }
}

    function animate(timestamp) {

        if (paused || document.hidden) {
            rafId = null;
            return;
        }

        if (lastTime === 0) {
            lastTime = timestamp;
        }

        const delta = Math.min(
            (timestamp - lastTime) / 1000,
            0.05
        );

        lastTime = timestamp;

        scroller.scrollLeft += speed * delta;

        normalizePosition();

        rafId = requestAnimationFrame(animate);
    }

    function start() {

        if (
            paused ||
            document.hidden ||
            rafId !== null
        ) {
            return;
        }

        scroller.style.scrollBehavior = "auto";

        lastTime = 0;

        rafId = requestAnimationFrame(animate);
    }

    function stop() {

        if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }

        lastTime = 0;
    }

    function pause() {

        paused = true;

        clearTimeout(resumeTimer);

        stop();
    }

    function resume() {

        clearTimeout(resumeTimer);

        resumeTimer = setTimeout(() => {

           paused = false;

           start();

        }, 2500);
    }

    // Pause during manual interaction.
    scroller.addEventListener("pointerdown", pause);

    window.addEventListener("pointerup", resume);
    window.addEventListener("pointercancel", resume);

    scroller.addEventListener("wheel", () => {

        pause();
        resume();

    }, { passive: true });

   // scroller.addEventListener(
//     "scroll",
//     normalizePosition,
//     { passive: true }
// );

    // Pause when the browser tab is hidden.
    document.addEventListener("visibilitychange", () => {

        if (document.hidden) {
            stop();
       } else {

        start();

       }

    });

    // Recalculate when the viewport changes.
    window.addEventListener("resize", measureLoop);

    measureLoop();
    
    start();

}


    /* =========================================================
       07. BOOK CATALOGUE / CARDS
    ========================================================= */

    function getFilteredBooks() {

    let books =
        LIBRARY_BOOKS.slice();


    // Principal Trial: show only the first 200 catalogue books.
    if (
        librarySession &&
        librarySession.accountType === "TRIAL"
    ) {

        const bookLimit =
            Number(librarySession.bookLimit) || 200;

        books =
            books.slice(0, bookLimit);

    }


    const searchTerm =
            LIBRARY_STATE.searchTerm
                .trim()
                .toLowerCase();


        if (searchTerm) {

            books =
                books.filter(
                    function (book) {

                        const searchable =
                            [
                                book.title,
                                book.author,
                                book.category
                            ]
                            .filter(Boolean)
                            .join(" ")
                            .toLowerCase();

                        return searchable.includes(
                            searchTerm
                        );

                    }
                );

        }


        if (
            LIBRARY_STATE.selectedCategory
        ) {

            books =
                books.filter(
                    function (book) {

                        return (
                            book.category ===
                            LIBRARY_STATE.selectedCategory
                        );

                    }
                );

        }


        return books;

    }


    function createBookCard(book) {

    const article =
        document.createElement("article");

    article.className =
        "library-book-card";

    article.setAttribute(
        "tabindex",
        "0"
    );

    article.setAttribute(
        "role",
        "button"
    );

    article.setAttribute(
        "aria-label",
        "Open " +
        (book.title || "book")
    );


  const coverHTML =
    book.cover
        ? `
            <img
                class="library-book-cover"
                data-src="${escapeHTML(book.cover)}"
                alt="${escapeHTML(
                    book.title || "Book cover"
                )}"
                loading="lazy"
            >
        `
            : `
                <div class="library-book-cover-placeholder">
                    <span>
                        ${escapeHTML(
                            book.title || "Book"
                        )}
                    </span>
                </div>
            `;


    article.innerHTML = `
        <div class="library-book-cover-wrap">

            ${coverHTML}

            ${
                book.isLocked && !LIBRARY_ACCESS_ACTIVE
                    ? `
                        <span class="library-book-lock">
                            <i data-lucide="lock"></i>
                        </span>
                    `
                    : ""
            }

        </div>


        <div class="library-book-info">

            <h3 class="library-book-title">
                ${escapeHTML(
                    book.title || "Untitled Book"
                )}
            </h3>

            <p class="library-book-author">
                ${escapeHTML(
                    book.author || "Unknown Author"
                )}
            </p>


            <div class="library-book-actions">

                <button
                    type="button"
                    class="library-book-action library-favourite-button ${
                        isBookSaved(
                            FAVOURITES_STORAGE_KEY,
                            book.id
                        )
                            ? "is-active"
                            : ""
                    }"
                    data-book-action="favourite"
                    aria-label="Add to favourites"
                    aria-pressed="${
                        isBookSaved(
                            FAVOURITES_STORAGE_KEY,
                            book.id
                        )
                    }"
                >
                    <i data-lucide="heart"></i>
                </button>


                <button
                    type="button"
                    class="library-book-action library-bookmark-button ${
                        isBookSaved(
                            BOOKMARKS_STORAGE_KEY,
                            book.id
                        )
                            ? "is-active"
                            : ""
                    }"
                    data-book-action="bookmark"
                    aria-label="Add bookmark"
                    aria-pressed="${
                        isBookSaved(
                            BOOKMARKS_STORAGE_KEY,
                            book.id
                        )
                    }"
                >
                    <i data-lucide="bookmark"></i>
                </button>

            </div>

        </div>
    `;


    const favouriteButton =
        article.querySelector(
            ".library-favourite-button"
        );

    const bookmarkButton =
        article.querySelector(
            ".library-bookmark-button"
        );


    function updateSavedButton(
        button,
        active
    ) {

        if (!button) {
            return;
        }

        button.classList.toggle(
            "is-active",
            active
        );

        button.setAttribute(
            "aria-pressed",
            String(active)
        );

    }


   if (favouriteButton) {

    favouriteButton.addEventListener(
        "click",
        async function (event) {

            event.preventDefault();
            event.stopPropagation();

            const active =
                toggleSavedBook(
                    FAVOURITES_STORAGE_KEY,
                    book.id
                );

            updateSavedButton(
                favouriteButton,
                active
            );


            const customerID =
                getLibraryCustomerID() ||
                localStorage.getItem("texlearn_customer_id") ||
                new URLSearchParams(window.location.search).get("cid") ||
                "";


            if (!customerID) {

                console.warn(
                    "Favourite not synced: Customer ID not available."
                );

                return;

            }


            try {

    const data =
        await LibraryAPI.request(
            "favourite",
            {
                customerID:
                    customerID,

                bookID:
                    book.id,

                active:
                    active
            }
        );


    if (
        !data ||
        data.success !== true
    ) {

        console.warn(
            "Favourite could not be synced.",
            data
        );

    }
    else {

        console.log(
            "Favourite synced:",
            customerID,
            book.id,
            active
        );

    }

}
catch (error) {

    console.error(
        "Favourite sync failed.",
        error
    );

}

        }
    );

}


if (bookmarkButton) {

    bookmarkButton.addEventListener(
        "click",
        async function (event) {

            event.preventDefault();
            event.stopPropagation();

            const active =
                toggleSavedBook(
                    BOOKMARKS_STORAGE_KEY,
                    book.id
                );

            updateSavedButton(
                bookmarkButton,
                active
            );


            const customerID =
                getLibraryCustomerID() ||
                localStorage.getItem("texlearn_customer_id") ||
                new URLSearchParams(window.location.search).get("cid") ||
                "";


            if (!customerID) {

                console.warn(
                    "Bookmark not synced: Customer ID not available."
                );

                return;

            }


   try {

    const data =
        await LibraryAPI.request(
            "bookmark",
            {
                customerID:
                    customerID,

                bookID:
                    book.id,

                active:
                    active
            }
        );


    if (
        !data ||
        data.success !== true
    ) {

        console.warn(
            "Bookmark could not be synced.",
            data
        );

    }
    else {

        console.log(
            "Bookmark synced:",
            customerID,
            book.id,
            active
        );

    }

}
catch (error) {

    console.error(
        "Bookmark sync failed.",
        error
    );

}

        }
    );

}


  async function activateCard() {

    /*
 * Android purchase guidance for users without active access.
 */
const isAndroidApp =
    navigator.userAgent.includes("TEXLearnAndroid/");

if (
    isAndroidApp &&
    book.isLocked &&
    !LIBRARY_ACCESS_ACTIVE
) {
    showAndroidPurchaseNotice();
    return;
}

    async function openSelectedVersion(version) {

        if (!version) {

            console.warn(
                "No readable version found for:",
                book.id
            );

            return;

        }


        /* Require a verified Library session before opening the Reader. */
        if (!requireVerifiedLibrarySession()) {
            console.warn(
                "Reader launch blocked: verified Library session is missing."
            );
            return;
        }

        const customerID = VERIFIED_LIBRARY_CUSTOMER_ID || "";
        const persistentSessionToken = localStorage.getItem(
            "samramba_library_session_token"
        ) || "";

        /*
         * Build Reader URL using the verified
         * customer identity.
         */
        const params = new URLSearchParams();

        /*
         * Preserve the personal Library view that launched this book.
         * This is the version-selection launch path used by Library cards.
         */
        const hashReturnView =
            window.location.hash.replace(/^#/, "").toLowerCase();

        const returnView =
            ["favourites", "bookmarks", "progress", "history"].includes(
                LIBRARY_STATE.personalView
            )
                ? LIBRARY_STATE.personalView
                : (
                    ["favourites", "bookmarks", "progress", "history"].includes(hashReturnView)
                        ? hashReturnView
                        : ""
                );

        if (returnView) {
            try {
                sessionStorage.setItem(
                    "texlearn_library_return_view",
                    returnView
                );
            } catch (error) {
                console.warn(
                    "Unable to preserve personal Library destination.",
                    error
                );
            }

            params.set("returnView", returnView);
        }

        params.set("cid", customerID);

        params.set(
            "sessionToken",
            persistentSessionToken
        );

        if (
    librarySession &&
    librarySession.accountType === "TRIAL"
) {
    params.set(
        "accountType",
        "TRIAL"
    );
}

        params.set(
            "bookId",
            book.id
        );

        params.set(
            "versionId",
            version.id
        );


        /*
         * Pass the book-specific theme
         * to the Reader.
         */
        if (book.themePrimary) {

            params.set(
                "themePrimary",
                book.themePrimary
            );

        }


        if (book.themeSecondary) {

            params.set(
                "themeSecondary",
                book.themeSecondary
            );

        }


        /*
         * Pass the book-specific
         * title styling to the Reader.
         */
        if (book.titleBackground) {

            params.set(
                "titleBackground",
                book.titleBackground
            );

        }


        if (book.titlePrimary) {

            params.set(
                "titlePrimary",
                book.titlePrimary
            );

        }


        if (book.titleSecondary) {

            params.set(
                "titleSecondary",
                book.titleSecondary
            );

        }


        if (book.displayTitle) {

            params.set(
                "displayTitle",
                book.displayTitle
            );

        }


        /*
         * Save the current Library viewport before leaving for the Reader.
         * This works for both browser Back and Reader close links that
         * navigate back to the Library in the same tab.
         */
        saveLibraryScrollPosition();

        window.location.href =
            "reader.html?" +
            params.toString();

    }


    /*
     * Get available versions.
     */
    const versions =
        Array.isArray(book.versions)
            ? book.versions
            : [];


    if (!versions.length) {

        console.warn(
            "No readable version found for:",
            book.id
        );

        return;

    }


    /*
     * Only one version:
     * open it directly.
     */
    if (versions.length === 1) {

        await openSelectedVersion(
            versions[0]
        );

        return;

    }


    /*
     * Multiple versions:
     * show version selector.
     */

    const isSmallPhone =
    window.matchMedia("(max-width: 420px)").matches;

    const overlay =
        document.createElement("div");

    overlay.style.position =
        "fixed";

    overlay.style.inset =
        "0";

    overlay.style.zIndex =
        "99999";

    overlay.style.background =
        "rgba(8, 20, 35, 0.58)";

    overlay.style.backdropFilter =
        "blur(5px)";

    overlay.style.webkitBackdropFilter =
        "blur(5px)";

    overlay.style.display =
        "flex";

    overlay.style.alignItems =
        "center";

    overlay.style.justifyContent =
        "center";

    overlay.style.padding =
        "20px";

    overlay.style.boxSizing =
        "border-box";


    const dialog =
        document.createElement("div");

    dialog.style.width =
        "100%";

    dialog.style.maxWidth =
        "390px";

    dialog.style.background =
        "#ffffff";

    dialog.style.borderRadius =
        "22px";

    dialog.style.padding =
    isSmallPhone ? "21px" : "26px";

    dialog.style.boxSizing =
        "border-box";

    dialog.style.boxShadow =
        "0 24px 70px rgba(0,0,0,0.28)";

    dialog.style.fontFamily =
        "Inter, Poppins, Arial, sans-serif";


    /*
     * Header
     */
    const header =
        document.createElement("div");

    header.style.display =
        "flex";

    header.style.alignItems =
        "flex-start";

    header.style.justifyContent =
        "space-between";

    header.style.gap =
        "14px";


    const headingArea =
        document.createElement("div");

    const eyebrow =
        document.createElement("div");

    eyebrow.textContent =
        "YOUR LEARNING LIBRARY";

    eyebrow.style.fontSize =
        "10px";

    eyebrow.style.fontWeight =
        "700";

    eyebrow.style.letterSpacing =
        "1.4px";

    eyebrow.style.color =
        "#16a34a";

    eyebrow.style.marginBottom =
        "7px";


    const title =
        document.createElement("div");

    title.textContent =
        "Choose a Version";

    title.style.fontSize =
    isSmallPhone ? "20px" : "22px";

    title.style.fontWeight =
        "700";

    title.style.lineHeight =
        "1.2";

    title.style.color =
        "#0f172a";


    headingArea.appendChild(
        eyebrow
    );

    headingArea.appendChild(
        title
    );


    const closeButton =
        document.createElement("button");

    closeButton.type =
        "button";

    closeButton.textContent =
         "\u00D7";

    closeButton.setAttribute(
        "aria-label",
        "Close"
    );

    closeButton.style.width =
        "34px";

    closeButton.style.height =
        "34px";

    closeButton.style.flex =
        "0 0 34px";

    closeButton.style.border =
        "0";

    closeButton.style.borderRadius =
        "50%";

    closeButton.style.background =
        "#f1f5f9";

    closeButton.style.color =
        "#475569";

    closeButton.style.fontSize =
        "24px";

    closeButton.style.lineHeight =
        "1";

    closeButton.style.cursor =
        "pointer";


    header.appendChild(
        headingArea
    );

    header.appendChild(
        closeButton
    );


    /*
     * Book title
     */
    const bookTitle =
        document.createElement("div");

    bookTitle.textContent =
        book.title ||
        "Select the version you want to read.";

    bookTitle.style.marginTop =
        "7px";

    bookTitle.style.marginBottom =
    isSmallPhone ? "14px" : "20px";

    bookTitle.style.fontSize =
    isSmallPhone ? "13px" : "14px";

    bookTitle.style.lineHeight =
        "1.45";

    bookTitle.style.color =
        "#64748b";


    /*
     * Version buttons
     */
    const options =
        document.createElement("div");

    options.style.display =
        "flex";

    options.style.flexDirection =
        "column";

    options.style.gap =
    isSmallPhone ? "9px" : "11px";


    versions.forEach(
        function (item) {

            const versionButton =
                document.createElement(
                    "button"
                );

            versionButton.type =
                "button";

            const isV2 =
                String(item.id || "")
                    .toLowerCase()
                    .endsWith("-v2");

            const versionNumber =
                isV2
                    ? "Version 2"
                    : "Version 1";


            const versionDescription =
                isV2
                    ? "Updated learning edition"
                    : "Original learning edition";


            versionButton.innerHTML =
                `
                    <span
                        style="
                            display:block;
                            font-size:${isSmallPhone ? "15px" : "16px"};
                            font-weight:700;
                            color:#0f172a;
                            margin-bottom:4px;
                        "
                    >
                        ${versionNumber}
                    </span>

                    <span
                        style="
                            display:block;
                            font-size:${isSmallPhone ? "11px" : "12px"};
                            font-weight:400;
                            color:#64748b;
                        "
                    >
                        ${versionDescription}
                    </span>
                `;


            versionButton.style.width =
                "100%";

           versionButton.style.minHeight =
           isSmallPhone ? "62px" : "70px";

            versionButton.style.padding =
            isSmallPhone ? "10px 14px" : "13px 16px";

            versionButton.style.border =
                "1px solid #dbe3ea";

            versionButton.style.borderRadius =
                "14px";

            versionButton.style.background =
                "#ffffff";

            versionButton.style.textAlign =
                "left";

            versionButton.style.cursor =
                "pointer";

            versionButton.style.boxSizing =
                "border-box";

            versionButton.style.transition =
                "all 160ms ease";


            versionButton.addEventListener(
                "mouseenter",
                function () {

                    versionButton.style.borderColor =
                        "#16a34a";

                    versionButton.style.background =
                        "#f0fdf4";

                }
            );


            versionButton.addEventListener(
                "mouseleave",
                function () {

                    versionButton.style.borderColor =
                        "#dbe3ea";

                    versionButton.style.background =
                        "#ffffff";

                }
            );


            versionButton.addEventListener(
                "click",
                async function () {

                    overlay.remove();

                    await openSelectedVersion(
                        item
                    );

                }
            );


            options.appendChild(
                versionButton
            );

        }
    );


    /*
     * Cancel
     */
    const cancelButton =
        document.createElement("button");

    cancelButton.type =
        "button";

    cancelButton.textContent =
        "Cancel";

    cancelButton.style.width =
        "100%";

    cancelButton.style.height =
    isSmallPhone ? "42px" : "46px";

    cancelButton.style.marginTop =
    isSmallPhone ? "10px" : "14px";

    cancelButton.style.border =
        "0";

    cancelButton.style.borderRadius =
        "12px";

    cancelButton.style.background =
        "#f1f5f9";

    cancelButton.style.color =
        "#475569";

    cancelButton.style.fontSize =
    isSmallPhone ? "14px" : "15px";

    cancelButton.style.fontWeight =
        "600";

    cancelButton.style.cursor =
        "pointer";


    /*
     * Close selector.
     */
    function closeSelector() {

        overlay.remove();

    }


    closeButton.addEventListener(
        "click",
        closeSelector
    );


    cancelButton.addEventListener(
        "click",
        closeSelector
    );


    overlay.addEventListener(
        "click",
        function (event) {

            if (
                event.target === overlay
            ) {

                closeSelector();

            }

        }
    );


    dialog.appendChild(
        header
    );

    dialog.appendChild(
        bookTitle
    );

    dialog.appendChild(
        options
    );

    dialog.appendChild(
        cancelButton
    );

    overlay.appendChild(
        dialog
    );

    document.body.appendChild(
        overlay
    );

}


    article.addEventListener(
        "click",
        activateCard
    );


    article.addEventListener(
        "keydown",
        function (event) {

            if (
                event.key === "Enter" ||
                event.key === " "
            ) {

                event.preventDefault();

                activateCard();

            }

        }
    );


    return article;

}

function requireVerifiedLibrarySession() {

    const customerID = VERIFIED_LIBRARY_CUSTOMER_ID || "";
    const persistentSessionToken = localStorage.getItem(
        "samramba_library_session_token"
    ) || "";

    if (LIBRARY_ACCESS_ACTIVE && customerID && persistentSessionToken) {
        return true;
    }

    // Preserve known backend statuses; a visitor with no login gets ACCESS_REQUIRED.
    let noticeCode = "ACCESS_REQUIRED";
    if (libraryAccessFailure && libraryAccessFailure.code) {
        noticeCode = libraryAccessFailure.code;
    } else if (librarySession) {
        noticeCode = "SESSION_INVALID";
    }

    showLibraryAccessNotice(noticeCode);
    return false;
}



function initialiseLazyBookCovers() {

    const images =
        document.querySelectorAll(
            ".library-book-cover[data-src]"
        );

    if (!images.length) {
        return;
    }

    if (
        !("IntersectionObserver" in window)
    ) {

        images.forEach(
            function (image) {

                image.src =
                    image.dataset.src;

                image.removeAttribute(
                    "data-src"
                );

            }
        );

        return;
    }

    const observer =
        new IntersectionObserver(
            function (entries, observer) {

                entries.forEach(
                    function (entry) {

                        if (
                            !entry.isIntersecting
                        ) {
                            return;
                        }

                        const image =
                            entry.target;

                        const source =
                            image.dataset.src;

                        if (source) {

                            image.src =
                                source;

                            image.removeAttribute(
                                "data-src"
                            );

                        }

                        observer.unobserve(
                            image
                        );

                    }
                );

            },
            {
                rootMargin: "300px 0px"
            }
        );

    images.forEach(
        function (image) {

            observer.observe(
                image
            );

        }
    );

}


function renderBookGrid(
    container,
    books
) {

    if (!container) {
        return;
    }


    container.innerHTML = "";


    if (!books.length) {

        container.innerHTML = `
            <div class="library-empty-state">

                <i data-lucide="book-open"></i>

                <p>
                    ${
                        LIBRARY_BOOKS.length
                            ? "No books found for this selection."
                            : "Your Library catalogue will appear here."
                    }
                </p>

            </div>
        `;

        refreshIcons(container);

        return;

    }


    books.forEach(
    function (book) {

        container.appendChild(
            createBookCard(book)
        );

    }
);


initialiseLazyBookCovers();


refreshIcons(container);

}


    function renderBookSections() {

    const books =
        getFilteredBooks();


    /*
     * Popular Books — Monthly 6 + 6 Rotation
     *
     * First month:
     *     Select the top 12 books by popularity.
     *
     * Following months:
     *     Keep 6 books from the previous month.
     *     Replace the other 6 with new books based on popularity.
     *
     * Editorial controls can later override this selection:
     *     editorialPopular: true  -> force include
     *     editorialPopular: false -> force exclude
     *     popularOrder: number     -> manual order
     */

    function getMonthlyPopularBooks(books) {

        const STORAGE_KEY =
            "samramba_library_popular_rotation";

        const currentDate =
            new Date();

        const currentMonth =
            currentDate.getFullYear() +
            "-" +
            String(
                currentDate.getMonth() + 1
            ).padStart(2, "0");

        let saved = null;

        try {

            saved =
                JSON.parse(
                    localStorage.getItem(
                        STORAGE_KEY
                    ) || "null"
                );

        } catch (error) {

            saved = null;

        }


        /*
         * ---------------------------------------------------------
         * 1. ELIGIBLE BOOKS
         * ---------------------------------------------------------
         */

        const eligibleBooks =
            books.filter(
                function (book) {
                    return (
                        book.editorialPopular !==
                        false
                    );
                }
            );


        /*
         * ---------------------------------------------------------
         * 2. POPULARITY RANKING
         * ---------------------------------------------------------
         */

        const popularityRanked =
            eligibleBooks
                .slice()
                .sort(
                    function (a, b) {
                        return (
                            Number(
                                b.popularity || 0
                            ) -
                            Number(
                                a.popularity || 0
                            )
                        );
                    }
                );


        /*
         * ---------------------------------------------------------
         * 3. EDITORIAL INCLUDE
         * ---------------------------------------------------------
         */

        const editorialBooks =
            eligibleBooks.filter(
                function (book) {
                    return (
                        book.editorialPopular ===
                        true
                    );
                }
            );


        let selectedBooks = [];


        /*
         * =========================================================
         * FIRST MONTH
         * =========================================================
         */

        if (
            !saved ||
            !Array.isArray(
                saved.bookIds
            ) ||
            saved.bookIds.length === 0
        ) {

            editorialBooks.forEach(
                function (book) {

                    if (
                        selectedBooks.length >= 12
                    ) {
                        return;
                    }

                    if (
                        selectedBooks.some(
                            function (item) {
                                return (
                                    item.id ===
                                    book.id
                                );
                            }
                        )
                    ) {
                        return;
                    }

                    selectedBooks.push(
                        book
                    );

                }
            );


            popularityRanked.forEach(
                function (book) {

                    if (
                        selectedBooks.length >= 12
                    ) {
                        return;
                    }

                    if (
                        selectedBooks.some(
                            function (item) {
                                return (
                                    item.id ===
                                    book.id
                                );
                            }
                        )
                    ) {
                        return;
                    }

                    selectedBooks.push(
                        book
                    );

                }
            );


        } else {


            /*
             * =====================================================
             * FOLLOWING MONTH
             * =====================================================
             */

            const previousBooks =
                saved.bookIds
                    .map(
                        function (bookId) {
                            return eligibleBooks.find(
                                function (book) {
                                    return (
                                        book.id ===
                                        bookId
                                    );
                                }
                            );
                        }
                    )
                    .filter(Boolean);


            const retainedBooks =
                previousBooks.slice(
                    0,
                    6
                );


            selectedBooks =
                retainedBooks.slice();


            const incomingBooks = [];


            editorialBooks.forEach(
                function (book) {

                    if (
                        incomingBooks.length >= 6
                    ) {
                        return;
                    }

                    if (
                        selectedBooks.some(
                            function (item) {
                                return (
                                    item.id ===
                                    book.id
                                );
                            }
                        )
                    ) {
                        return;
                    }

                    incomingBooks.push(
                        book
                    );

                }
            );


            popularityRanked.forEach(
                function (book) {

                    if (
                        incomingBooks.length >= 6
                    ) {
                        return;
                    }

                    if (
                        saved.bookIds.includes(
                            book.id
                        )
                    ) {
                        return;
                    }

                    if (
                        selectedBooks.some(
                            function (item) {
                                return (
                                    item.id ===
                                    book.id
                                );
                            }
                        )
                    ) {
                        return;
                    }

                    if (
                        incomingBooks.some(
                            function (item) {
                                return (
                                    item.id ===
                                    book.id
                                );
                            }
                        )
                    ) {
                        return;
                    }

                    incomingBooks.push(
                        book
                    );

                }
            );


            selectedBooks =
                selectedBooks.concat(
                    incomingBooks
                );

        }


        /*
         * ---------------------------------------------------------
         * 4. EDITORIAL ORDER
         * ---------------------------------------------------------
         */

        selectedBooks.sort(
            function (a, b) {

                const hasOrderA =
                    Number.isFinite(
                        Number(
                            a.popularOrder
                        )
                    );

                const hasOrderB =
                    Number.isFinite(
                        Number(
                            b.popularOrder
                        )
                    );


                if (
                    hasOrderA &&
                    hasOrderB
                ) {
                    return (
                        Number(
                            a.popularOrder
                        ) -
                        Number(
                            b.popularOrder
                        )
                    );
                }


                if (hasOrderA) {
                    return -1;
                }


                if (hasOrderB) {
                    return 1;
                }


                return 0;

            }
        );


        /*
         * ---------------------------------------------------------
         * 5. SAVE CURRENT MONTH
         * ---------------------------------------------------------
         */

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify({
                    month:
                        currentMonth,

                    bookIds:
                        selectedBooks
                            .slice(0, 12)
                            .map(
                                function (book) {
                                    return book.id;
                                }
                            )
                })
            );

        } catch (error) {

            /* Local storage is optional. */

        }


        /*
         * ---------------------------------------------------------
         * 6. FINAL RESULT
         * ---------------------------------------------------------
         */

        return selectedBooks.slice(
            0,
            12
        );

    }


    const popularSelection =
        getMonthlyPopularBooks(
            books
        );


    const popular =
        LIBRARY_STATE.viewAllSection === "popular"
            ? books
                .filter(
                    function (book) {
                        return (
                            book.editorialPopular !==
                            false
                        );
                    }
                )
                .sort(
                    function (a, b) {
                        return (
                            Number(
                                b.popularity || 0
                            ) -
                            Number(
                                a.popularity || 0
                            )
                        );
                    }
                )
                .slice(0, 15)
            : popularSelection;


    const newBooksBase =
        books
            .filter(
                function (book) {
                    return book.isNew === true;
                }
            )
            .sort(
                function (a, b) {
                    return (
                        new Date(b.releaseDate) -
                        new Date(a.releaseDate)
                    );
                }
            );


    const newBooks =
        LIBRARY_STATE.viewAllSection === "new"
            ? newBooksBase.slice(0, 12)
            : newBooksBase.slice(0, 8);


    const recommendedBase =
        books.slice();


    const recommended =
        LIBRARY_STATE.viewAllSection === "recommended"
            ? recommendedBase.slice(0, 12)
            : recommendedBase.slice(0, 8);


    renderBookGrid(
        popularGrid,
        popular
    );

    if (popularGrid) {
        popularGrid.classList.toggle(
            "is-view-all",
            LIBRARY_STATE.viewAllSection === "popular"
        );
    }


    renderBookGrid(
        newGrid,
        newBooks
    );

    if (newGrid) {
        newGrid.classList.toggle(
            "is-view-all",
            LIBRARY_STATE.viewAllSection === "new"
        );
    }


    renderBookGrid(
        recommendedGrid,
        recommended
    );

    if (recommendedGrid) {
        recommendedGrid.classList.toggle(
            "is-view-all",
            LIBRARY_STATE.viewAllSection === "recommended"
        );
    }


    /*
     * Explore Library:
     * Show the complete filtered catalogue.
     */

    renderBookGrid(
        exploreLibraryGrid,
        books
    );

}


    /* =========================================================
       08. CONTINUE READING
    ========================================================= */

    function renderContinueReading() {

        /*
         * No authenticated progress data exists yet.
         * Keep this section hidden rather than showing fake
         * progress.
         */
        if (!continueSection) {
            return;
        }

        if (continueGrid) {
            continueGrid.innerHTML = "";
        }

        continueSection.classList.remove(
            "has-content"
        );

    }


    /* =========================================================
       09. SEARCH
    ========================================================= */

    function initialiseSearch() {

        if (!searchInput) {
            return;
        }


        searchInput.addEventListener(
            "input",
            function () {

                LIBRARY_STATE.searchTerm =
                    searchInput.value;

                if (LIBRARY_STATE.personalView) {

    renderPersonalView(
        LIBRARY_STATE.personalView
    );

} else {

    renderBookSections();

}

            }
        );


        searchInput.addEventListener(
            "keydown",
            function (event) {

                if (event.key === "Escape") {

                    searchInput.value = "";

                    LIBRARY_STATE.searchTerm =
                        "";

                    if (LIBRARY_STATE.personalView) {

    renderPersonalView(
        LIBRARY_STATE.personalView
    );

} else {

    renderBookSections();

}

                    searchInput.blur();

                }

            }
        );

    }


    /* =========================================================
   09B. SECTION VIEW ALL
========================================================= */

function initialiseSectionViewAll() {

    const viewAllLinks =
        document.querySelectorAll(
            ".library-view-all[data-library-view]"
        );

    viewAllLinks.forEach(
        function (link) {

            link.addEventListener(
                "click",
                function (event) {

                    const section =
                        link.getAttribute(
                            "data-library-view"
                        );

                    if (
                        section !== "popular" &&
                        section !== "new" &&
                        section !== "recommended"
                    ) {
                        return;
                    }

                    event.preventDefault();

                    LIBRARY_STATE.viewAllSection =
                        section;

                    history.pushState(
                        {
                            libraryViewAll:
                                section
                        },
                        "",
                        "#library-" + section
                    );

                    renderBookSections();

                }
            );

        }
    );

}


function initialiseSectionViewAllHistory() {

    window.addEventListener(
        "popstate",
        function () {

            if (
                LIBRARY_STATE.viewAllSection !== null
            ) {

                LIBRARY_STATE.viewAllSection =
                    null;

                renderBookSections();

            }

        }
    );

}


    /* =========================================================
       10. BOOK MODAL
    ========================================================= */

    function openBookModal(book) {

        if (!bookModal) {
            return;
        }


        if (bookModalCover) {

            bookModalCover.innerHTML =
                book.cover
                    ? `
                        <img
                            src="${escapeHTML(book.cover)}"
                            alt="${escapeHTML(book.title)} book cover"
                        >
                    `
                    : `
                        <div class="library-book-cover-placeholder">
                            <span>
                                ${escapeHTML(book.title || "Book")}
                            </span>
                        </div>
                    `;

        }


        if (bookModalTitle) {
            bookModalTitle.textContent =
                book.title || "Book";
        }


        if (bookModalAuthor) {
            bookModalAuthor.textContent =
                book.author || "Author";
        }


        if (bookModalAction) {

            /*
             * Actual authentication/payment state will later
             * determine whether this says Read or Unlock.
             */
            bookModalAction.innerHTML = `
                <button
                    type="button"
                    class="library-modal-placeholder-button"
                    data-book-id="${escapeHTML(book.id || "")}"
                >
                    <i data-lucide="lock"></i>
                    Unlock to Read
                </button>
            `;

        }


        bookModal.hidden = false;
        bookModal.setAttribute(
            "aria-hidden",
            "false"
        );

        document.body.classList.add(
            "library-modal-is-open"
        );

        refreshIcons(bookModal);


        /*
         * Move focus to the close button if available.
         */
        const closeButton =
            bookModal.querySelector(
                ".library-book-modal-close"
            );

        if (closeButton) {
            closeButton.focus();
        }

    }


    function closeBookModal() {

        if (!bookModal) {
            return;
        }

        bookModal.hidden = true;

        bookModal.setAttribute(
            "aria-hidden",
            "true"
        );

        document.body.classList.remove(
            "library-modal-is-open"
        );

    }


    function initialiseBookModal() {

        if (!bookModal) {
            return;
        }


        bookModal
            .querySelectorAll(
                "[data-library-modal-close]"
            )
            .forEach(
                function (element) {

                    element.addEventListener(
                        "click",
                        closeBookModal
                    );

                }
            );


        document.addEventListener(
            "keydown",
            function (event) {

                if (
                    event.key === "Escape" &&
                    !bookModal.hidden
                ) {
                    closeBookModal();
                }

            }
        );

    }


    /* =========================================================
       11. DND MODE
    ========================================================= */

    function initialiseDndMode() {

        if (!dndToggle) {
            return;
        }


        dndToggle.addEventListener(
            "click",
            function () {

                LIBRARY_STATE.dndMode =
                    !LIBRARY_STATE.dndMode;


                app.classList.toggle(
                    "is-dnd",
                    LIBRARY_STATE.dndMode
                );


                dndToggle.classList.toggle(
                    "is-on",
                    LIBRARY_STATE.dndMode
                );


                dndToggle.setAttribute(
                    "aria-pressed",
                    String(
                        LIBRARY_STATE.dndMode
                    )
                );

            }
        );

    }

  function showLibraryHome() {

    LIBRARY_STATE.personalView = null;
    LIBRARY_STATE.personalNotesView = false;

    if (libraryHome) {
        libraryHome.style.display = "";
    }

    if (exploreLibrarySection) {
        exploreLibrarySection.style.display = "";
    }

  /*
     * A personal view must be fully deactivated before normal Library
     * sections can become visible and receive anchor navigation.
     */
    if (libraryPersonalView) {
        libraryPersonalView.classList.remove(
            "is-active"
        );
    }

    if (libraryNotesView) {
        libraryNotesView.classList.remove(
            "is-active"
        );
    }

    renderBookSections();
}


/* =========================================================
   READING PROGRESS / HISTORY VIEWS
========================================================= */

async function loadLibraryProgress(customerID) {

    if (!customerID) {
        return [];
    }

    try {

       const data =
    await LibraryAPI.request(
        "progress",
        {
            customerID:
                customerID
        }
    );

        if (
            !data ||
            data.success !== true ||
            !Array.isArray(data.progress)
        ) {
            console.warn(
                "Reading progress response was unsuccessful.",
                data
            );

            return [];
        }

        return data.progress;

    } catch (error) {

        console.error(
            "Unable to load reading progress.",
            error
        );

        return [];

    }

}


async function loadLibraryHistory(customerID) {

    if (!customerID) {
        return [];
    }

    try {

       const data =
    await LibraryAPI.request(
        "history",
        {
            customerID:
                customerID
        }
    );

        if (
            !data ||
            data.success !== true ||
            !Array.isArray(data.history)
        ) {
            console.warn(
                "Reading history response was unsuccessful.",
                data
            );

            return [];
        }

        return data.history;

    } catch (error) {

        console.error(
            "Unable to load reading history.",
            error
        );

        return [];

    }

}


function getLibraryCustomerID() {

    return (
        VERIFIED_LIBRARY_CUSTOMER_ID ||
        ""
    );

}


async function renderReadingProgressView() {

    const customerID =
        getLibraryCustomerID();

    LIBRARY_STATE.personalView =
        "progress";

    LIBRARY_STATE.personalNotesView =
        false;

    if (libraryHome) {
        libraryHome.style.display = "none";
    }

    if (exploreLibrarySection) {
        exploreLibrarySection.style.display = "none";
    }

    if (libraryNotesView) {
        libraryNotesView.classList.remove(
            "is-active"
        );
    }

    if (libraryPersonalView) {
        libraryPersonalView.classList.add(
            "is-active"
        );
    }

    if (libraryPersonalTitle) {
        libraryPersonalTitle.textContent =
            "Reading Progress";
    }

    const eyebrowElement =
        document.getElementById(
            "libraryPersonalEyebrow"
        );

    if (eyebrowElement) {
        eyebrowElement.textContent =
            "CONTINUE YOUR READING";
    }

    if (!libraryPersonalGrid) {
        return;
    }

    libraryPersonalGrid.innerHTML = `
        <div class="library-empty-state">
            <i data-lucide="loader-circle"></i>
            <p>Loading your reading progress...</p>
        </div>
    `;

    refreshIcons(libraryPersonalGrid);

    const progress =
        await loadLibraryProgress(
            customerID
        );

    if (libraryPersonalCount) {
        libraryPersonalCount.textContent =
            progress.length
                ? `${progress.length} book${
                    progress.length === 1
                        ? ""
                        : "s"
                }`
                : "";
    }

    if (!progress.length) {

        libraryPersonalGrid.innerHTML = `
            <div class="library-empty-state">
                <i data-lucide="book-open"></i>
                <p>
                    Books you start reading will appear here.
                </p>
            </div>
        `;

        refreshIcons(libraryPersonalGrid);

        return;
    }

    const progressBooks =
        progress
            .map(
                function (item) {

                    const book =
                        LIBRARY_BOOKS.find(
                            function (candidate) {
                                return (
                                    String(candidate.id) ===
                                    String(item.bookID)
                                );
                            }
                        );

                    if (!book) {
                        return null;
                    }

                    return {
                        book: book,
                        progress: item
                    };

                }
            )
            .filter(Boolean)
            .sort(
                function (a, b) {

                    return (
                        new Date(
                            b.progress.lastRead ||
                            b.progress.timestamp ||
                            0
                        ) -
                        new Date(
                            a.progress.lastRead ||
                            a.progress.timestamp ||
                            0
                        )
                    );

                }
            );

    if (!progressBooks.length) {

        libraryPersonalGrid.innerHTML = `
            <div class="library-empty-state">
                <i data-lucide="book-open"></i>
                <p>
                    Your reading progress will appear here.
                </p>
            </div>
        `;

        refreshIcons(libraryPersonalGrid);

        return;
    }

    libraryPersonalGrid.innerHTML =
        progressBooks
            .map(
                function (entry) {

                    const book =
                        entry.book;

                    const item =
                        entry.progress;

                    const percent =
                        Math.max(
                            0,
                            Math.min(
                                100,
                                Number(
                                    item.progress ||
                                    0
                                )
                            )
                        );

                    return `
                        <article
                            class="library-book-card library-progress-card"
                            tabindex="0"
                            role="button"
                            data-progress-book-id="${escapeHTML(
                                String(book.id)
                            )}"
                            data-progress-version-id="${escapeHTML(
                                String(
                                    item.versionID ||
                                    ""
                                )
                            )}"
                        >

                            <div class="library-book-cover-wrap">

                                ${
                                    book.cover
                                        ? `
                                            <img
                                                class="library-book-cover"
                                                src="${escapeHTML(
                                                    book.cover
                                                )}"
                                                alt="${escapeHTML(
                                                    book.title ||
                                                    "Book cover"
                                                )}"
                                                loading="lazy"
                                            >
                                        `
                                        : `
                                            <div class="library-book-cover-placeholder">
                                                <span>
                                                    ${escapeHTML(
                                                        book.title ||
                                                        "Book"
                                                    )}
                                                </span>
                                            </div>
                                        `
                                }

                            </div>

                            <div class="library-book-info">

                                <h3 class="library-book-title">
                                    ${escapeHTML(
                                        book.title ||
                                        "Untitled Book"
                                    )}
                                </h3>

                                <p class="library-book-author">
                                    ${escapeHTML(
                                        book.author ||
                                        "Unknown Author"
                                    )}
                                </p>

                                <div
                                    class="library-reading-progress"
                                    aria-label="${percent}% complete"
                                >

                                    <div
                                        class="library-reading-progress-track"
                                    >
                                        <span
                                            class="library-reading-progress-fill"
                                            style="width:${percent}%"
                                        ></span>
                                    </div>

                                    <div
                                        class="library-reading-progress-meta"
                                    >
                                        <span>
                                            ${percent}% complete
                                        </span>

                                        <span>
                                            Page ${
                                                Number(
                                                    item.currentPage ||
                                                    item.lastPage ||
                                                    1
                                                )
                                            }${
                                                item.totalPages
                                                    ? " / " +
                                                      Number(
                                                          item.totalPages
                                                      )
                                                    : ""
                                            }
                                        </span>
                                    </div>

                                </div>

                            </div>

                        </article>
                    `;

                }
            )
            .join("");

    libraryPersonalGrid
        .querySelectorAll(
            ".library-progress-card"
        )
        .forEach(
            function (card) {

                card.addEventListener(
                    "click",
                    function () {

                        const bookID =
                            card.getAttribute(
                                "data-progress-book-id"
                            );

                        const versionID =
                            card.getAttribute(
                                "data-progress-version-id"
                            );

                        openReadingBook(
                            bookID,
                            versionID
                        );

                    }
                );

                card.addEventListener(
                    "keydown",
                    function (event) {

                        if (
                            event.key === "Enter" ||
                            event.key === " "
                        ) {

                            event.preventDefault();

                            const bookID =
                                card.getAttribute(
                                    "data-progress-book-id"
                                );

                            const versionID =
                                card.getAttribute(
                                    "data-progress-version-id"
                                );

                            openReadingBook(
                                bookID,
                                versionID
                            );

                        }

                    }
                );

            }
        );

    refreshIcons(libraryPersonalGrid);

}


async function renderReadingHistoryView() {

    const customerID =
        getLibraryCustomerID();

    LIBRARY_STATE.personalView =
        "history";

    LIBRARY_STATE.personalNotesView =
        false;

    if (libraryHome) {
        libraryHome.style.display = "none";
    }

    if (exploreLibrarySection) {
        exploreLibrarySection.style.display = "none";
    }

    if (libraryNotesView) {
        libraryNotesView.classList.remove(
            "is-active"
        );
    }

    if (libraryPersonalView) {
        libraryPersonalView.classList.add(
            "is-active"
        );
    }

    if (libraryPersonalTitle) {
        libraryPersonalTitle.textContent =
            "Reading History";
    }

    const eyebrowElement =
        document.getElementById(
            "libraryPersonalEyebrow"
        );

    if (eyebrowElement) {
        eyebrowElement.textContent =
            "YOUR RECENT READING";
    }

    if (!libraryPersonalGrid) {
        return;
    }

    libraryPersonalGrid.innerHTML = `
        <div class="library-empty-state">
            <i data-lucide="loader-circle"></i>
            <p>Loading your reading history...</p>
        </div>
    `;

    refreshIcons(libraryPersonalGrid);

    const history =
        await loadLibraryHistory(
            customerID
        );

    if (libraryPersonalCount) {
        libraryPersonalCount.textContent =
            history.length
                ? `${history.length} entr${
                    history.length === 1
                        ? "y"
                        : "ies"
                }`
                : "";
    }

    if (!history.length) {

        libraryPersonalGrid.innerHTML = `
            <div class="library-empty-state">
                <i data-lucide="history"></i>
                <p>
                    Books you open will appear in your reading history.
                </p>
            </div>
        `;

        refreshIcons(libraryPersonalGrid);

        return;
    }

    const historyBooks =
        history
            .map(
                function (item) {

                    const book =
                        LIBRARY_BOOKS.find(
                            function (candidate) {
                                return (
                                    String(candidate.id) ===
                                    String(item.bookID)
                                );
                            }
                        );

                    if (!book) {
                        return null;
                    }

                    return {
                        book: book,
                        history: item
                    };

                }
            )
            .filter(Boolean);

    if (!historyBooks.length) {

        libraryPersonalGrid.innerHTML = `
            <div class="library-empty-state">
                <i data-lucide="history"></i>
                <p>
                    Your reading history will appear here.
                </p>
            </div>
        `;

        refreshIcons(libraryPersonalGrid);

        return;
    }

    libraryPersonalGrid.innerHTML =
        historyBooks
            .map(
                function (entry) {

                    const book =
                        entry.book;

                    const item =
                        entry.history;

                    return `
                        <article
                            class="library-book-card library-history-card"
                            tabindex="0"
                            role="button"
                            data-history-book-id="${escapeHTML(
                                String(book.id)
                            )}"
                            data-history-version-id="${escapeHTML(
                                String(
                                    item.versionID ||
                                    ""
                                )
                            )}"
                        >

                            <div class="library-book-cover-wrap">

                                ${
                                    book.cover
                                        ? `
                                            <img
                                                class="library-book-cover"
                                                src="${escapeHTML(
                                                    book.cover
                                                )}"
                                                alt="${escapeHTML(
                                                    book.title ||
                                                    "Book cover"
                                                )}"
                                                loading="lazy"
                                            >
                                        `
                                        : `
                                            <div class="library-book-cover-placeholder">
                                                <span>
                                                    ${escapeHTML(
                                                        book.title ||
                                                        "Book"
                                                    )}
                                                </span>
                                            </div>
                                        `
                                }

                            </div>

                            <div class="library-book-info">

                                <h3 class="library-book-title">
                                    ${escapeHTML(
                                        book.title ||
                                        "Untitled Book"
                                    )}
                                </h3>

                                <p class="library-book-author">
                                    ${escapeHTML(
                                        book.author ||
                                        "Unknown Author"
                                    )}
                                </p>

                                <div class="library-history-meta">
                                    <span>
                                        Page ${
                                            Number(
                                                item.lastPage ||
                                                1
                                            )
                                        }
                                    </span>
                                </div>

                            </div>

                        </article>
                    `;

                }
            )
            .join("");

    libraryPersonalGrid
        .querySelectorAll(
            ".library-history-card"
        )
        .forEach(
            function (card) {

                card.addEventListener(
                    "click",
                    function () {

                        const bookID =
                            card.getAttribute(
                                "data-history-book-id"
                            );

                        const versionID =
                            card.getAttribute(
                                "data-history-version-id"
                            );

                        openReadingBook(
                            bookID,
                            versionID
                        );

                    }
                );

                card.addEventListener(
                    "keydown",
                    function (event) {

                        if (
                            event.key === "Enter" ||
                            event.key === " "
                        ) {

                            event.preventDefault();

                            const bookID =
                                card.getAttribute(
                                    "data-history-book-id"
                                );

                            const versionID =
                                card.getAttribute(
                                    "data-history-version-id"
                                );

                            openReadingBook(
                                bookID,
                                versionID
                            );

                        }

                    }
                );

            }
        );

    refreshIcons(libraryPersonalGrid);

}


async function openReadingBook(
    bookID,
    versionID
) {

    const book =
        LIBRARY_BOOKS.find(
            function (item) {
                return (
                    String(item.id) ===
                    String(bookID)
                );
            }
        );

    if (!book) {
        console.warn(
            "Book not found:",
            bookID
        );
        return;
    }

    let version =
        Array.isArray(book.versions)
            ? book.versions.find(
                function (item) {
                    return (
                        String(item.id) ===
                        String(versionID)
                    );
                }
            )
            : null;

    if (!version) {
        version =
            Array.isArray(book.versions)
                ? book.versions[0]
                : null;
    }

    if (!version) {
        console.warn(
            "Readable version not found:",
            bookID,
            versionID
        );
        return;
    }

    // Continue Reading and reading history use the same authentication gate.
    if (!requireVerifiedLibrarySession()) {
        console.warn(
            "Reading-history launch blocked: verified Library session is missing."
        );
        return;
    }

  const customerID =
    getLibraryCustomerID();

const persistentSessionToken =
    localStorage.getItem(
        "samramba_library_session_token"
    ) ||
    "";

const params =
    new URLSearchParams();

/*
 * Remember the personal Library view that launched this book.
 * The Reader uses this to return to the same list when closed.
 */
const currentHashView =
    window.location.hash.replace(/^#/, "").toLowerCase();

const returnView =
    ["favourites", "bookmarks", "progress", "history"].includes(
        LIBRARY_STATE.personalView
    )
        ? LIBRARY_STATE.personalView
        : (
            ["favourites", "bookmarks", "progress", "history"].includes(currentHashView)
                ? currentHashView
                : ""
        );

if (returnView) {
    try {
        sessionStorage.setItem("texlearn_library_return_view", returnView);
    } catch (error) {
        console.warn("Unable to preserve personal Library destination.", error);
    }
    params.set("returnView", returnView);
}

if (customerID) {
    params.set(
        "cid",
        customerID
    );
}

/*
 * Pass the persistent Library session
 * to the Reader.
 *
 * This replaces the old cid + t
 * authentication flow.
 */
if (persistentSessionToken) {
    params.set(
        "sessionToken",
        persistentSessionToken
    );
}

if (
    librarySession &&
    librarySession.accountType === "TRIAL"
) {
    params.set("accountType", "TRIAL");
}

    params.set(
        "bookId",
        book.id
    );

    params.set(
        "versionId",
        version.id
    );

    if (book.themePrimary) {
        params.set(
            "themePrimary",
            book.themePrimary
        );
    }

    if (book.themeSecondary) {
        params.set(
            "themeSecondary",
            book.themeSecondary
        );
    }

    if (book.titleBackground) {
        params.set(
            "titleBackground",
            book.titleBackground
        );
    }

    if (book.titlePrimary) {
        params.set(
            "titlePrimary",
            book.titlePrimary
        );
    }

    if (book.titleSecondary) {
        params.set(
            "titleSecondary",
            book.titleSecondary
        );
    }

    if (book.displayTitle) {
        params.set(
            "displayTitle",
            book.displayTitle
        );
    }

    window.location.href =
        "reader.html?" +
        params.toString();

}


function renderPersonalView(view) {

    const storageKey =
        view === "favourites"
            ? FAVOURITES_STORAGE_KEY
            : BOOKMARKS_STORAGE_KEY;


    const title =
        view === "favourites"
            ? "Favourites"
            : "Bookmarks";


    const eyebrow =
        view === "favourites"
            ? "YOUR FAVOURITES"
            : "YOUR BOOKMARKS";


    const emptyMessage =
        view === "favourites"
            ? "Books you favourite will appear here."
            : "Books you bookmark will appear here.";


    const ids =
        getSavedBookIds(
            storageKey
        );


    const books =
        LIBRARY_BOOKS.filter(
            function (book) {

                return ids.has(
                    book.id
                );

            }
        );


    LIBRARY_STATE.personalView =
        view;


    if (libraryHome) {
        libraryHome.style.display = "none";
    }

    if (exploreLibrarySection) {
        exploreLibrarySection.style.display = "none";
    }

if (libraryNotesView) {
    libraryNotesView.classList.remove(
        "is-active"
    );
}

if (libraryPersonalView) {
    libraryPersonalView.classList.add(
        "is-active"
    );
}


    if (libraryPersonalTitle) {
        libraryPersonalTitle.textContent =
            title;
    }


    const eyebrowElement =
        document.getElementById(
            "libraryPersonalEyebrow"
        );


    if (eyebrowElement) {
        eyebrowElement.textContent =
            eyebrow;
    }


    if (libraryPersonalCount) {

        libraryPersonalCount.textContent =
            books.length
                ? `${books.length} book${
                    books.length === 1
                        ? ""
                        : "s"
                }`
                : "";

    }


    if (!libraryPersonalGrid) {
        return;
    }


    if (!books.length) {

        libraryPersonalGrid.innerHTML = `
            <div class="library-empty-state">

                <i data-lucide="${
                    view === "favourites"
                        ? "heart"
                        : "bookmark"
                }"></i>

                <p>
                    ${emptyMessage}
                </p>

            </div>
        `;

        refreshIcons(libraryPersonalGrid);

        return;

    }


    renderBookGrid(
        libraryPersonalGrid,
        books
    );

}

function renderNotesView() {

    const notes =
        getStoredLibraryData(
            NOTES_STORAGE_KEY
        );

    const highlights =
        getStoredLibraryData(
            HIGHLIGHTS_STORAGE_KEY
        );

    LIBRARY_STATE.personalView = null;
    LIBRARY_STATE.personalNotesView = true;

    if (libraryHome) {
        libraryHome.style.display = "none";
    }

    if (exploreLibrarySection) {
        exploreLibrarySection.style.display = "none";
    }

    if (libraryPersonalView) {
        libraryPersonalView.classList.remove(
            "is-active"
        );
    }

    if (libraryNotesView) {
        libraryNotesView.classList.add(
            "is-active"
        );
    }

    const eyebrowElement =
        document.getElementById(
            "libraryNotesEyebrow"
        );

    if (eyebrowElement) {
        eyebrowElement.textContent =
            "NOTES & HIGHLIGHTS";
    }

    const titleElement =
        document.getElementById(
            "libraryNotesTitle"
        );

    if (titleElement) {
        titleElement.textContent =
            "Notes & Highlights";
    }

    const countElement =
        document.getElementById(
            "libraryNotesCount"
        );

    if (countElement) {
        const total =
            notes.length +
            highlights.length;

        countElement.textContent =
            total
                ? `${total} item${
                    total === 1
                        ? ""
                        : "s"
                }`
                : "";
    }

    if (!libraryNotesGrid) {
        return;
    }

    const items = [
        ...highlights.map(
            function (item) {
                return {
                    ...item,
                    type: "highlight"
                };
            }
        ),
        ...notes.map(
            function (item) {
                return {
                    ...item,
                    type: "note"
                };
            }
        )
    ];

    if (!items.length) {

        libraryNotesGrid.innerHTML = `
            <div class="library-empty-state">
                <i data-lucide="notebook-pen"></i>
                <p>
                    Your notes and highlights will appear here.
                </p>
            </div>
        `;

        refreshIcons(libraryNotesGrid);
        return;
    }

    libraryNotesGrid.innerHTML = items
        .map(
            function (item) {

                return `
                    <article class="library-note-card">

                        <div class="library-note-card-type">
                            ${
                                item.type === "highlight"
                                    ? "HIGHLIGHT"
                                    : "NOTE"
                            }
                        </div>

                       <div class="library-note-card-content">
    ${
        escapeHTML(
            item.type === "note"
                ? (item.note || "")
                : (item.text || "")
        )
    }
</div>

                    </article>
                `;

            }
        )
        .join("");

    refreshIcons(libraryNotesGrid);
}


  /* =========================================================
   12. NAVIGATION STATE
========================================================= */

function initialiseNavigation() {

    const navItems =
        document.querySelectorAll(
            ".library-nav-item[data-library-view]"
        );


    navItems.forEach(
        function (item) {

            item.addEventListener(
                "click",
                async function (event) {

                    const view =
                        item.getAttribute(
                            "data-library-view"
                        );


                    /*
                     * Personal Library views
                     */
                    if (
                        view === "favourites" ||
                        view === "bookmarks" ||
                        view === "progress" ||
                        view === "history" ||
                        view === "notes"
                    ) {

                        event.preventDefault();


                        /*
                         * Update active sidebar item.
                         */
                        navItems.forEach(
                            function (navItem) {

                                navItem.classList.remove(
                                    "is-active"
                                );

                            }
                        );


                        item.classList.add(
                            "is-active"
                        );


                        /*
                         * Notes & Highlights
                         */
                        if (view === "notes") {

                            history.pushState(
                                {
                                    libraryNotesView: true
                                },
                                "",
                                "#notes"
                            );

                            renderNotesView();

                            return;
                        }


                        /*
                         * Reading Progress
                         */
                        if (view === "progress") {

                            history.pushState(
                                {
                                    libraryPersonalView:
                                        "progress"
                                },
                                "",
                                "#progress"
                            );

                            await renderReadingProgressView();

                            return;
                        }


                        /*
                         * Reading History
                         */
                        if (view === "history") {

                            history.pushState(
                                {
                                    libraryPersonalView:
                                        "history"
                                },
                                "",
                                "#history"
                            );

                            await renderReadingHistoryView();

                            return;
                        }


                        /*
                         * Favourites / Bookmarks
                         */
                        history.pushState(
                            {
                                libraryPersonalView:
                                    view
                            },
                            "",
                            "#" + view
                        );

                        renderPersonalView(
                            view
                        );

                        return;

                    }


                    /*
                     * Normal Library navigation.
                     */
                    navItems.forEach(
                        function (navItem) {

                            navItem.classList.remove(
                                "is-active"
                            );

                        }
                    );


                    item.classList.add(
                        "is-active"
                    );


                    if (
                        LIBRARY_STATE.personalView ||
                        LIBRARY_STATE.personalNotesView
                    ) {

                        showLibraryHome();

                    } else {
                        /*
                         * Also refresh the standard Library sections when
                         * switching between normal sidebar destinations.
                         */
                        if (libraryHome) {
                            libraryHome.style.display = "";
                        }

                        if (exploreLibrarySection) {
                            exploreLibrarySection.style.display = "";
                        }

                        if (libraryPersonalView) {
                            libraryPersonalView.classList.remove("is-active");
                        }

                        if (libraryNotesView) {
                            libraryNotesView.classList.remove("is-active");
                        }

                        renderBookSections();
                    }

                }
            );

        }
    );


    /*
     * Browser Back / Forward navigation.
     */
    window.addEventListener(
        "popstate",
        async function (event) {

            const personalView =
                event.state &&
                event.state.libraryPersonalView;

            const notesView =
                event.state &&
                event.state.libraryNotesView;


            /*
             * Notes view.
             */
            if (notesView) {

                navItems.forEach(
                    function (navItem) {

                        navItem.classList.toggle(
                            "is-active",
                            navItem.getAttribute(
                                "data-library-view"
                            ) === "notes"
                        );

                    }
                );

                renderNotesView();

                return;
            }


            /*
             * Reading Progress.
             */
            if (
                personalView === "progress"
            ) {

                navItems.forEach(
                    function (navItem) {

                        navItem.classList.toggle(
                            "is-active",
                            navItem.getAttribute(
                                "data-library-view"
                            ) === "progress"
                        );

                    }
                );

                await renderReadingProgressView();

                return;
            }


            /*
             * Reading History.
             */
            if (
                personalView === "history"
            ) {

                navItems.forEach(
                    function (navItem) {

                        navItem.classList.toggle(
                            "is-active",
                            navItem.getAttribute(
                                "data-library-view"
                            ) === "history"
                        );

                    }
                );

                await renderReadingHistoryView();

                return;
            }


            /*
             * Favourites / Bookmarks.
             */
            if (
                personalView === "favourites" ||
                personalView === "bookmarks"
            ) {

                navItems.forEach(
                    function (navItem) {

                        navItem.classList.toggle(
                            "is-active",
                            navItem.getAttribute(
                                "data-library-view"
                            ) === personalView
                        );

                    }
                );


                renderPersonalView(
                    personalView
                );

                return;
            }


            /*
             * Return to Library Home.
             */
            if (
                LIBRARY_STATE.personalView ||
                LIBRARY_STATE.personalNotesView
            ) {

                navItems.forEach(
                    function (navItem) {

                        navItem.classList.remove(
                            "is-active"
                        );

                    }
                );


                showLibraryHome();

            }

        }
    );

}


    /* =========================================================
       13. INITIALISE
    ========================================================= */

 async function initialiseLibrary() {

    initialiseSidebar();
    initialiseBanner();
    renderCategories();
    initialiseLibraryCategoryCarousel();

  /*
 * =========================================================
 * LIBRARY AUTHENTICATION
 * =========================================================
 *
 * Priority:
 *
 * 1. Explicit email authentication (cid + t)
 * 2. Existing persistent browser session
 *
 * Customer ID alone is NEVER used as authentication.
 */


/*
 * Read persistent session token.
 */
const persistentSessionToken =
    localStorage.getItem(
        "samramba_library_session_token"
    );


/*
 * Read Customer ID only as an identity reference.
 */
let customerID =
    localStorage.getItem(
        "texlearn_customer_id"
    ) ||
    "";


/*
 * Read one-time access credentials from
 * the email link.
 */
const urlParams =
    new URLSearchParams(
        window.location.search
    );


const urlCustomerID =
    urlParams.get("cid") ||
    "";


const accessToken =
    urlParams.get("t") ||
    "";


const trialToken =
    urlParams.get("trialToken") ||
    "";


/*
 * If the email link contains Customer ID,
 * use it for the initial authentication.
 */
if (urlCustomerID) {

    customerID =
        urlCustomerID;

}


/*
 * Create / validate Library session.
 */
librarySession = null;
libraryAccessFailure = null;


/*
 * ---------------------------------------------------------
 * PRINCIPAL TRIAL AUTHENTICATION
 * ---------------------------------------------------------
 */

if (trialToken) {

    try {

        const trialSessionResponse =
            await fetch(
                LIBRARY_AUTH_API_BASE + "/api/auth/trial-session",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        trialToken: trialToken
                    }),
                    cache: "no-store"
                }
            );

        let trialSessionData = null;

        try {
            trialSessionData =
                await trialSessionResponse.json();
        } catch (parseError) {
            throw new Error(
                "Trial authentication API returned an invalid response."
            );
        }

        if (
            !trialSessionResponse.ok ||
            !trialSessionData ||
            trialSessionData.success !== true ||
            trialSessionData.authenticated !== true ||
            !trialSessionData.sessionToken
        ) {

            console.error(
                "Principal trial authentication failed.",
                {
                    status: trialSessionResponse.status,
                    response: trialSessionData
                }
            );

            librarySession = null;

        } else {

            librarySession = trialSessionData;

        }

    } catch (error) {

        console.error(
            "Principal trial authentication error.",
            error
        );

        librarySession = null;

    }

}


/*
 * ---------------------------------------------------------
 * EMAIL AUTHENTICATION
 * ---------------------------------------------------------
 *
 * If the current URL contains cid + t,
 * this is an explicit Library login.
 *
 * It MUST take priority over any existing
 * browser session.
 */


if (
    !trialToken &&
    urlCustomerID &&
    accessToken
) {

    const emailSessionResult =
        await createLibrarySession(
            customerID,
            accessToken,
            null
        );

    if (emailSessionResult && emailSessionResult.success === true) {
        librarySession = emailSessionResult;
    } else if (emailSessionResult) {
        libraryAccessFailure = emailSessionResult;
    }

}


/*
 * ---------------------------------------------------------
 * RETURNING CUSTOMER
 * ---------------------------------------------------------
 *
 * No email credentials are present.
 *
 * Continue using the existing persistent
 * browser session.
 */

if (
    !trialToken &&
    !urlCustomerID &&
    !accessToken &&
    !librarySession &&
    persistentSessionToken
) {


    const returningSessionResult =
        await createLibrarySession(
            null,
            null,
            persistentSessionToken
        );

    if (returningSessionResult && returningSessionResult.success === true) {
        librarySession = returningSessionResult;
    } else if (returningSessionResult) {
        libraryAccessFailure = returningSessionResult;
    }

}


/*
 * ---------------------------------------------------------
 * AUTHENTICATION RESULT
 * ---------------------------------------------------------
 */
if (librarySession) {

    LIBRARY_ACCESS_ACTIVE =
        true;


    /*
     * Always keep the verified customer ID
     * locally for the Library UI.
     */
    if (
        librarySession.customerID
    ) {

        customerID =
            librarySession.customerID;

        localStorage.setItem(
            "texlearn_customer_id",
            customerID
        );

        VERIFIED_LIBRARY_CUSTOMER_ID =
    customerID;

    }


    /*
     * Store the latest persistent session token.
     */
    if (
        librarySession.sessionToken
    ) {

        localStorage.setItem(
            "samramba_library_session_token",
            librarySession.sessionToken
        );

    }


    /*
 * Remove authentication credentials
 * from the browser address bar
 * only after successful authentication.
 */
if (
    librarySession &&
    librarySession.success &&
    (urlCustomerID || accessToken || trialToken)
) {

    window.history.replaceState(
        {},
        document.title,
        window.location.pathname
    );

}

}

if (libraryAccessFailure) {
    showLibraryAccessNotice(libraryAccessFailure.code);
}

/*
 * ---------------------------------------------------------
 * GAMIFICATION AUTHENTICATION
 * Paid Library accounts only.
 * ---------------------------------------------------------
 */

if (
    librarySession &&
    librarySession.success === true &&
    librarySession.authenticated === true &&
    librarySession.accountType !== "TRIAL" &&
    window.TEXLearnGamification
) {

    await window.TEXLearnGamification.initialise(
        librarySession
    );

}



if (
    librarySession &&
    librarySession.accountType !== "TRIAL"
) {

    await Promise.all([
        loadCustomerFavourites(customerID),
        loadCustomerBookmarks(customerID),
        loadCustomerHighlights(customerID),
        loadCustomerNotes(customerID)
    ]);

}



renderBookSections();

    /*
     * Restore a personal Library view when returning from reader.html.
     * The Reader back button returns with #favourites, #progress, or #history.
     * Browser / phone Back may also reload this URL instead of restoring the
     * previous document from its back-forward cache, so handle the hash here.
     */
    const hashLibraryView =
        window.location.hash.replace(/^#/, "").toLowerCase();

    let savedReturnView = "";
    try {
        savedReturnView =
            sessionStorage.getItem("texlearn_library_return_view") || "";
    } catch (error) {
        console.warn("Unable to read saved personal Library destination.", error);
    }

    const initialLibraryView =
        ["favourites", "bookmarks", "progress", "history"].includes(hashLibraryView)
            ? hashLibraryView
            : (
                ["favourites", "bookmarks", "progress", "history"].includes(savedReturnView)
                    ? savedReturnView
                    : ""
            );

    if (initialLibraryView) {

        document.querySelectorAll(
            ".library-nav-item[data-library-view]"
        ).forEach(function (item) {

            item.classList.toggle(
                "is-active",
                item.getAttribute("data-library-view") === initialLibraryView
            );

        });

        if (initialLibraryView === "progress") {
            await renderReadingProgressView();
        } else if (initialLibraryView === "history") {
            await renderReadingHistoryView();
        } else {
            renderPersonalView(initialLibraryView);
        }

        try {
            sessionStorage.removeItem("texlearn_library_return_view");
        } catch (error) {
            console.warn("Unable to clear saved personal Library destination.", error);
        }

    }

    /*
     * Restore the viewport only after the Library cards have been rendered.
     */
    restoreLibraryScrollPosition();

    renderContinueReading();
    initialiseSearch();
    initialiseSectionViewAll();
    initialiseSectionViewAllHistory();
    initialiseBookModal();
    initialiseDndMode();
    initialiseNavigation();
    refreshIcons();
}


    /*
     * Wait until the document is ready.
     */
    if (
        document.readyState === "loading"
    ) {

        document.addEventListener(
            "DOMContentLoaded",
            initialiseLibrary,
            { once: true }
        );

    } else {

        initialiseLibrary();

    }


    /*
     * Expose only the small public API that will be useful
     * when the real authentication / catalogue layer is added.
     */
    window.SamrambaLibrary = {

        categories:
            LIBRARY_CATEGORIES,

        banners:
            LIBRARY_BANNERS,

        books:
            LIBRARY_BOOKS,

        openSidebar:
            openSidebar,

        closeSidebar:
            closeSidebar,

        showBanner:
            showBanner,

        openBookModal:
            openBookModal,

     closeBookModal:
    closeBookModal,

refresh:
    renderBookSections,

loadCustomerNotes:
    loadCustomerNotes

};

})();