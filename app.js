const $ = id => document.getElementById(id);

// ==========================================
// CONFIGURATION
// ==========================================

const palette = [
    "#ff93ac",
    "#baa1ff",
    "#87dbbc",
    "#ffca68",
    "#97cbff",
    "#e63946",
    "#d8ed68",
    "#ff8544",
    "#252438",
    "#12604b",
    "#fff0c8",
    "#2260af"
];

const colorNames = [
    "Rose",
    "Lavender",
    "Mint",
    "Yellow",
    "Sky Blue",
    "Red",
    "Lime",
    "Orange",
    "Midnight",
    "Forest",
    "Cream",
    "Ocean"
];

const playerTypes = [
    "Cassette",
    "Vinyl",
    "CD"
];

const stickers = [
    "",
    "❤️",
    "⭐",
    "🌼",
    "🍒",
    "🦋",
    "🌸",
    "🎀",
    "🌙"
];

const fontNames = [
    "Classic",
    "Handwritten",
    "Modern",
    "Typewriter",
    "Bold"
];

const fonts = [
    "italic 21px/1.5 Georgia, serif",
    "24px/1.5 'Dancing Script', cursive",
    "18px/1.6 'Poppins', sans-serif",
    "17px/1.5 'Courier New', monospace",
    "bold 23px/1.4 Georgia, serif"
];

let tracks = [];
let color = 0;

let selectedPlayer = 1;
let selectedSticker = 2;
let selectedFont = 0;

let player = null;
let playerReady = false;
let apiLoading = false;
let pendingPlay = false;

let youtubeTracks = [];
let currentIndex = 0;

let audioTracks = [];
let audioPlayer = null;
let audioIndex = 0;

let giftOpened = false;

const activePlayers = new Set();

// ==========================================
// GOOGLE FONTS
// ==========================================

const googleFonts = document.createElement("link");

googleFonts.rel = "stylesheet";

googleFonts.href =
    "https://fonts.googleapis.com/css2?family=Dancing+Script:wght@500;700&family=Poppins:wght@400;500;600&display=swap";

document.head.appendChild(googleFonts);

// ==========================================
// COMPLETE CUSTOM CSS
// ==========================================

const style = document.createElement("style");

style.textContent = `

* {
    box-sizing: border-box;
}

[hidden] {
    display: none !important;
}

:root {
    --record-color: #ff93ac;
    --motion: running;
}

/* DESIGN OPTIONS */

#designStudio {
    display: flex;
    flex-direction: column;
    gap: 20px;
    margin-top: 20px;
    margin-bottom: 15px;
}

.option-group {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.option-title {
    font-size: 14px;
    font-weight: bold;
}

.option-container {
    display: flex;
    flex-wrap: wrap;
    gap: 9px;
}

.option-button {
    border: 1.5px solid #d5ced1;
    background: #fffefa;
    padding: 11px 15px;
    border-radius: 12px;
    font-size: 14px;
    color: #241f32;
    transition: all 0.2s ease;
}

.option-button:hover {
    transform: translateY(-3px);
}

.option-button.selected {
    background: #241f32;
    border-color: #241f32;
    color: white;
    box-shadow: 2px 3px 0 #ff93ac;
}

.player-options button {
    flex: 1;
    min-width: 80px;
}

#colors {
    display: flex;
    flex-wrap: wrap;
    gap: 13px;
    padding: 5px;
}

#colors button {
    width: 33px;
    height: 33px;
    border-radius: 50%;
    margin: 0;
    padding: 0;
    border: 1.5px solid #241f32;
    transition: 0.2s;
}

#colors button:hover {
    transform: scale(1.15);
}

#colors button[aria-pressed="true"] {
    outline: 2px solid #241f32;
    outline-offset: 3px;
}

.sticker-options button {
    font-size: 23px;
    padding: 8px 11px;
    border-radius: 12px;
}

.sticker-options button.selected {
    background: #ffe0e9;
    color: #241f32;
    border-color: #241f32;
}

.font-options button {
    padding: 10px 13px;
}

/* PREVIEW */

aside {
    position: relative;
    overflow: hidden;
    justify-content: flex-start;
    padding-top: 105px;
}

.view aside {
    padding-top: 50px;
}

#artwork {
    width: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 320px;
    margin: 12px auto 35px;
    position: relative;
    isolation: isolate;
}

#details {
    position: relative;
    z-index: 2;
}

#title {
    margin: 12px auto;
    overflow-wrap: anywhere;
}

#message {
    margin: 16px auto;
    transition: 0.3s;
}

#by {
    display: block;
    margin-bottom: 15px;
}

aside .heart {
    top: 400px;
    pointer-events: none;
}

aside .star {
    top: 150px;
    pointer-events: none;
}

aside .note {
    top: 65px;
    pointer-events: none;
}

/* ROTATING VINYL RECORD */

#record {
    width: min(76%, 335px);
    aspect-ratio: 1;
    position: relative;
    border-radius: 50%;
    container-type: inline-size;
    animation: recordRotate 8s linear infinite;
    animation-play-state: var(--motion);
    border: 3px solid #15131c;
    box-shadow:
        0 18px 26px rgba(0,0,0,0.24),
        0 4px 0 #17131e;
}

#record.vinyl {
    background:
        repeating-radial-gradient(
            circle,
            rgba(255,255,255,0.08) 0px,
            rgba(255,255,255,0.08) 1px,
            transparent 1px,
            transparent 3px
        ),
        conic-gradient(
            from 20deg,
            #08080c,
            #33333d 9%,
            #111116 16%,
            #07070a 30%,
            #41414c 42%,
            #0b0b10 50%,
            #24242d 66%,
            #09090f 75%,
            #50505b 90%,
            #08080c
        );
}

#record.vinyl::before {
    content: "";
    position: absolute;
    inset: 3%;
    border-radius: 50%;
    border: 1px solid rgba(255,255,255,0.25);
    box-shadow:
        inset 0 0 0 4px rgba(0,0,0,0.2),
        inset 0 0 0 10px rgba(255,255,255,0.025);
}

#record.vinyl::after {
    content: "";
    position: absolute;
    inset: 22%;
    border-radius: 50%;
    border: 2px solid rgba(0,0,0,0.45);
    pointer-events: none;
}

/* CD DESIGN */

#record.cd {
    border-color: #f6f4ff;
    background:
        repeating-radial-gradient(
            rgba(255,255,255,0.13) 0px,
            rgba(255,255,255,0.13) 1px,
            transparent 1px,
            transparent 2px
        ),
        conic-gradient(
            #a9adbb,
            #ffffff,
            #ffd8fa,
            #bef7ff,
            #fff8ad,
            #abaac0,
            #f8fdff,
            #c9c2ee,
            #ffccb3,
            #eaffea,
            #a9adbb
        );
}

#record.cd::before {
    content: "";
    position: absolute;
    inset: 4%;
    border-radius: 50%;
    border: 2px solid rgba(255,255,255,0.7);
}

.record-label {
    position: absolute;
    inset: 28%;
    background: var(--record-color);
    border-radius: 50%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 10cqw;
    border: 2px solid rgba(0,0,0,0.25);
    box-shadow:
        0 0 0 3px rgba(0,0,0,0.18),
        inset 0 0 0 5px rgba(255,255,255,0.18);
    color: var(--label-text, #241f32);
}

.record-label::after {
    content: "";
    position: absolute;
    width: 10%;
    aspect-ratio: 1;
    border-radius: 50%;
    background: #eee5ff;
    border: 2px solid #241f32;
}

.cd .record-label::after {
    width: 26%;
    box-shadow: 0 0 0 5px rgba(255,255,255,0.6);
}

.record-name {
    font-family: 'Dancing Script', cursive;
    font-size: 5cqw;
    font-weight: bold;
    max-width: 83%;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
}

.record-brand {
    font-size: 2.6cqw;
    font-family: monospace;
    font-weight: bold;
    letter-spacing: 0.4cqw;
}

@keyframes recordRotate {
    from {
        transform: rotate(0deg);
    }
    to {
        transform: rotate(360deg);
    }
}

/* CASSETTE */

#artwork .tape {
    width: 80%;
    max-width: 365px;
    margin: 0;
    position: relative;
}

#artwork .face {
    font-size: 6.5cqw;
    padding: 2% 4%;
    font-family: 'Dancing Script', cursive;
    background: linear-gradient(
        #fff7e4 60%,
        var(--record-color) 60% 72%,
        #ff9059 72% 85%,
        #ffda70 85%
    );
}

#artwork .wheel {
    animation: recordRotate 3s linear infinite;
    animation-play-state: var(--motion);
}

#artwork .base {
    color: white;
    background: rgba(36,31,50,0.3);
}

/* STICKERS */

.art-sticker {
    position: absolute;
    font-size: 12cqw;
    line-height: 1;
    z-index: 5;
    pointer-events: none;
    filter: drop-shadow(0 3px 2px rgba(0,0,0,0.3));
}

.sticker-0 {
    left: 10%;
    top: 22%;
    transform: rotate(-20deg);
}

.sticker-1 {
    right: 12%;
    bottom: 17%;
    transform: rotate(20deg);
    font-size: 10cqw;
}

.sticker-2 {
    right: 23%;
    bottom: 12%;
    font-size: 6cqw;
    transform: rotate(-12deg);
}

.tape .sticker-0 {
    top: 34%;
    left: 3%;
}

.tape .sticker-1 {
    bottom: 25%;
    right: 5%;
}

.tape .sticker-2 {
    bottom: 19%;
    right: 14%;
}

/* MUSIC PLAYER */

.music-box {
    width: 100%;
    margin: 20px auto;
    padding: 15px;
    border-radius: 20px;
    background: rgba(255,255,255,0.78);
    border: 1.5px solid rgba(36,31,50,0.18);
}

.music-heading {
    font-size: 20px;
    font-weight: bold;
    margin-bottom: 15px;
}

#youtubePlayer {
    width: 100%;
    aspect-ratio: 16/9;
    min-height: 200px;
    border: none;
    border-radius: 15px;
    display: block;
}

.music-controls {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 12px;
    margin-top: 15px;
    flex-wrap: wrap;
}

.music-controls button {
    background: #241f32;
    color: white;
    border-radius: 40px;
    padding: 13px 18px;
    font-size: 15px;
}

.music-controls button:disabled {
    opacity: 0.35;
    cursor: default;
}

.music-controls .main-play {
    background: var(--record-color);
    color: var(--label-text, #241f32);
    border: 2px solid #241f32;
    min-width: 115px;
}

.now-playing {
    font-size: 15px;
    font-weight: bold;
    margin: 15px 0 8px;
    overflow-wrap: anywhere;
}

.player-status {
    color: #655d70;
    font-size: 13px;
    margin-top: 12px;
    line-height: 1.5;
}

.song-row {
    display: flex;
    align-items: center;
    gap: 10px;
    background: rgba(255,255,255,0.75);
    padding: 10px;
    margin: 10px auto;
    border-radius: 15px;
    border: 2px solid transparent;
    width: 100%;
    transition: 0.2s;
}

.song-row.active-song {
    background: #ffe0e9;
    border-color: #241f32;
}

.song-select {
    display: flex;
    align-items: center;
    gap: 12px;
    flex: 1;
    min-width: 0;
    text-align: left;
    padding: 0;
}

.song-thumbnail {
    width: 65px;
    height: 48px;
    border-radius: 9px;
    object-fit: cover;
    flex-shrink: 0;
}

.song-info {
    min-width: 0;
    flex: 1;
}

.song-name {
    font-size: 14px;
    font-weight: bold;
    overflow-wrap: anywhere;
}

.song-description {
    font-size: 12px;
    color: #655d70;
    margin-top: 5px;
}

.external-song {
    padding: 8px;
    font-size: 18px;
}

.playlist-heading {
    text-align: left;
    font-size: 17px;
    font-weight: bold;
    margin: 20px 0 12px;
}

#audioElement {
    width: 100%;
    display: block;
    margin: 15px auto;
}

.audio-track {
    display: block;
    width: 100%;
    padding: 12px;
    margin: 8px 0;
    border-radius: 12px;
    text-align: left;
    background: #f3ecff;
    overflow-wrap: anywhere;
}

.audio-track.active-song {
    background: #ffd1dc;
    border: 1px solid #241f32;
}

.music-hint {
    font-size: 12px;
    line-height: 1.6;
    color: #655d70;
    margin: -8px 0 18px;
}

/* MOBILE */

@media(max-width: 800px) {

    #artwork {
        min-height: 235px;
        margin-bottom: 30px;
    }

    aside {
        padding-top: 65px;
    }

    .view aside {
        padding-top: 30px;
    }

    aside .heart {
        top: 285px;
    }

    aside .note {
        top: 40px;
    }

    .view aside .note {
        top: 12px;
    }

    .option-button {
        padding: 10px 12px;
    }

    .music-controls {
        gap: 8px;
    }

    .music-controls button {
        padding: 11px 14px;
        font-size: 14px;
    }

    .music-box {
        padding: 10px;
    }

    .song-thumbnail {
        width: 52px;
        height: 42px;
    }

    .song-name {
        font-size: 13px;
    }

    #colors button {
        width: 30px;
        height: 30px;
    }
}

@media(prefers-reduced-motion: reduce) {
    #record,
    #artwork .wheel {
        animation: none;
    }
}

`;

document.head.appendChild(style);

// ==========================================
// CREATE VINYL AND CD
// ==========================================

const cassette = document.querySelector(".tape");

const artwork = document.createElement("div");

artwork.id = "artwork";

cassette.before(artwork);

artwork.appendChild(cassette);

const record = document.createElement("div");

record.id = "record";

record.className = "vinyl";

record.innerHTML = `
    <div class="record-label">
        <div class="record-name" id="recordName">
            For You
        </div>
        <div class="record-brand">
            TUNEGIFT
        </div>
    </div>
`;

artwork.appendChild(record);

// ==========================================
// CREATE CUSTOMIZATION OPTIONS
// ==========================================

const colorsContainer = $("colors");

const oldColorRow = colorsContainer.parentElement;

const designStudio = document.createElement("div");

designStudio.id = "designStudio";

oldColorRow.replaceWith(designStudio);

function createOptionGroup(title, className) {

    const group = document.createElement("div");

    group.className = "option-group";

    const heading = document.createElement("div");

    heading.className = "option-title";

    heading.textContent = title;

    const options = document.createElement("div");

    options.className =
        "option-container " + className;

    group.append(heading, options);

    designStudio.appendChild(group);

    return options;
}

// PLAYER STYLE

const playerOptions = createOptionGroup(
    "Choose your player",
    "player-options"
);

playerTypes.forEach((type, index) => {

    const button = document.createElement("button");

    button.className = "option-button";

    button.textContent = type;

    button.onclick = () => {

        selectedPlayer = index;

        render();
    };

    playerOptions.appendChild(button);
});

// COLORS

const colorGroup = document.createElement("div");

colorGroup.className = "option-group";

const colorHeading = document.createElement("div");

colorHeading.className = "option-title";

colorHeading.textContent = "Choose your colour";

colorsContainer.replaceChildren();

colorGroup.append(colorHeading, colorsContainer);

designStudio.appendChild(colorGroup);

palette.forEach((value, index) => {

    const button = document.createElement("button");

    button.style.background = value;

    button.title = colorNames[index];

    button.setAttribute(
        "aria-label",
        colorNames[index]
    );

    button.onclick = () => {

        color = index;

        render();
    };

    colorsContainer.appendChild(button);
});

// STICKERS

const stickerOptions = createOptionGroup(
    "Choose your stickers",
    "sticker-options"
);

stickers.forEach((sticker, index) => {

    const button = document.createElement("button");

    button.className = "option-button";

    button.textContent = sticker || "⊘";

    button.title = sticker || "No stickers";

    button.onclick = () => {

        selectedSticker = index;

        render();
    };

    stickerOptions.appendChild(button);
});

// MESSAGE FONTS

const fontOptions = createOptionGroup(
    "Message font",
    "font-options"
);

fontNames.forEach((name, index) => {

    const button = document.createElement("button");

    button.className = "option-button";

    button.textContent = name;

    button.style.font = fonts[index].replace(
        /\d+px/,
        "14px"
    );

    button.onclick = () => {

        selectedFont = index;

        render();
    };

    fontOptions.appendChild(button);
});

// ==========================================
// MUSIC INPUT HINT
// ==========================================

$("url").placeholder =
    "YouTube, Spotify or direct MP3 link";

const musicHint = document.createElement("div");

musicHint.className = "music-hint";

musicHint.textContent =
    "For background playback, add direct MP3 or M4A links. YouTube videos play inside the visible player.";

$("error").before(musicHint);

// ==========================================
// UPDATE DESIGN
// ==========================================

function updateDesign() {

    const name = $("who").value.trim() || "You";

    cassette.hidden = selectedPlayer !== 0;

    record.hidden = selectedPlayer === 0;

    record.className =
        selectedPlayer === 2 ? "cd" : "vinyl";

    $("recordName").textContent = "For " + name;

    $("face").textContent = "For " + name + " ♡";

    document.body.style.setProperty(
        "--t",
        palette[color]
    );

    document.body.style.setProperty(
        "--record-color",
        palette[color]
    );

    document.body.style.setProperty(
        "--label-text",
        [5, 8, 9, 11].includes(color)
            ? "#ffffff"
            : "#241f32"
    );

    $("message").style.font = fonts[selectedFont];

    $("msg").style.font = fonts[selectedFont].replace(
        /\d+px/,
        "16px"
    );

    Array.from(playerOptions.children).forEach(
        (button, index) => {

            button.classList.toggle(
                "selected",
                index === selectedPlayer
            );

            button.setAttribute(
                "aria-pressed",
                index === selectedPlayer
            );
        }
    );

    Array.from(colorsContainer.children).forEach(
        (button, index) => {

            button.setAttribute(
                "aria-pressed",
                index === color
            );
        }
    );

    Array.from(stickerOptions.children).forEach(
        (button, index) => {

            button.classList.toggle(
                "selected",
                index === selectedSticker
            );
        }
    );

    Array.from(fontOptions.children).forEach(
        (button, index) => {

            button.classList.toggle(
                "selected",
                index === selectedFont
            );
        }
    );

    updateStickers();

    updateRotation();
}

// ==========================================
// APPLY STICKERS
// ==========================================

function updateStickers() {

    artwork.querySelectorAll(".art-sticker").forEach(
        sticker => sticker.remove()
    );

    if (selectedSticker === 0) return;

    const target =
        selectedPlayer === 0 ? cassette : record;

    for (let i = 0; i < 3; i++) {

        const sticker = document.createElement("span");

        sticker.className =
            "art-sticker sticker-" + i;

        sticker.textContent =
            stickers[selectedSticker];

        sticker.setAttribute("aria-hidden", "true");

        target.appendChild(sticker);
    }
}

// ==========================================
// PLAY AND PAUSE ROTATION
// ==========================================

function updateRotation() {

    const shouldRotate =
        !giftOpened || activePlayers.size > 0;

    artwork.style.setProperty(
        "--motion",
        shouldRotate ? "running" : "paused"
    );
}

function setPlaying(source, playing) {

    if (playing) {

        activePlayers.add(source);

    } else {

        activePlayers.delete(source);
    }

    updateRotation();
}

// ==========================================
// YOUTUBE VIDEO ID
// ==========================================

function getYouTubeID(url) {

    try {

        const u = new URL(url);

        if (
            u.protocol !== "https:" ||
            u.username ||
            u.password ||
            u.port
        ) {
            return null;
        }

        const host = u.hostname.replace(
            /^(www|music|m)\./,
            ""
        );

        const parts = u.pathname
            .split("/")
            .filter(Boolean);

        let id = null;

        if (host === "youtu.be") {

            id = parts[0];
        }

        if (host === "youtube.com") {

            if (parts[0] === "watch") {

                id = u.searchParams.get("v");
            }

            if (
                ["shorts", "embed", "live"].includes(
                    parts[0]
                )
            ) {

                id = parts[1];
            }
        }

        return id && /^[a-zA-Z0-9_-]{11}$/.test(id)
            ? id
            : null;

    } catch {

        return null;
    }
}

// ==========================================
// VALIDATE LINKS
// ==========================================

function parse(url) {

    try {

        const u = new URL(url);

        if (
            u.protocol !== "https:" ||
            u.username ||
            u.password ||
            u.port
        ) {
            return null;
        }

        const host = u.hostname.replace(
            /^(www|music|m)\./,
            ""
        );

        const parts = u.pathname
            .split("/")
            .filter(Boolean);

        if (getYouTubeID(url)) {

            return "YouTube video";
        }

        if (
            host === "youtube.com" &&
            parts[0] === "playlist" &&
            u.searchParams.get("list")
        ) {

            return "YouTube playlist";
        }

        if (
            host === "open.spotify.com" &&
            ["track", "playlist", "album"].includes(
                parts.at(-2)
            ) &&
            /^[a-zA-Z0-9]{22}$/.test(parts.at(-1))
        ) {

            return "Spotify " + parts.at(-2);
        }

        if (
            /\.(mp3|m4a|wav|ogg|aac)$/i.test(
                u.pathname
            ) &&
            !/(^|\.)(youtube\.com|youtu\.be|spotify\.com)$/.test(
                host
            )
        ) {

            return "Audio";
        }

        return null;

    } catch {

        return null;
    }
}

// ==========================================
// ENCODE GIFT DATA
// ==========================================

function encode(data) {

    return btoa(
        String.fromCharCode(
            ...new TextEncoder().encode(
                JSON.stringify(data)
            )
        )
    )
        .replaceAll("+", "-")
        .replaceAll("/", "_");
}

// ==========================================
// DECODE GIFT DATA
// ==========================================

function decode(data) {

    return JSON.parse(
        new TextDecoder().decode(
            Uint8Array.from(
                atob(
                    data
                        .replaceAll("-", "+")
                        .replaceAll("_", "/")
                ),
                c => c.charCodeAt(0)
            )
        )
    );
}

// ==========================================
// AUDIO FILE NAME
// ==========================================

function audioName(url) {

    try {

        return decodeURIComponent(
            new URL(url).pathname.split("/").pop()
        )
            .replace(/\.(mp3|m4a|wav|ogg|aac)$/i, "")
            .replaceAll("_", " ") || "Audio";

    } catch {

        return "Audio Track";
    }
}

// ==========================================
// RENDER WEBSITE
// ==========================================

function render() {

    const name = $("who").value.trim() || "you";

    $("title").textContent = "Made for " + name;

    $("message").textContent =
        $("msg").value ||
        "“A little bit of us in every song.”";

    $("by").textContent =
        "— " +
        ($("sender").value || "Someone special");

    updateDesign();

    const list = $("list");

    list.replaceChildren();

    tracks.forEach((url, index) => {

        const item = document.createElement("div");

        item.className = "item";

        const link = document.createElement("a");

        link.href = url;

        link.target = "_blank";

        link.rel = "noopener noreferrer";

        const type = parse(url);

        link.textContent =
            "♫ " +
            (index + 1) +
            ". " +
            (type === "Audio"
                ? audioName(url)
                : type) +
            " ↗";

        const remove = document.createElement("button");

        remove.textContent = "×";

        remove.title = "Remove song";

        remove.onclick = () => {

            tracks.splice(index, 1);

            render();
        };

        item.append(link, remove);

        list.appendChild(item);
    });

    $("songs").hidden = !giftOpened;
}

// ==========================================
// INPUT EVENTS
// ==========================================

document.querySelector("section").oninput = () => {

    $("error").textContent = "";

    render();
};

function fail(message) {

    $("error").textContent = message;

    return false;
}

// ==========================================
// ADD NEW SONG
// ==========================================

function addTrack() {

    const url = $("url").value.trim();

    if (!parse(url)) {

        return fail(
            "Please enter a valid YouTube, Spotify or direct audio link."
        );
    }

    if (tracks.includes(url)) {

        return fail("This song is already added.");
    }

    const newID = getYouTubeID(url);

    if (
        newID &&
        tracks.some(
            track => getYouTubeID(track) === newID
        )
    ) {

        return fail(
            "This YouTube song is already added."
        );
    }

    tracks.push(url);

    $("url").value = "";

    fail("");

    render();

    return true;
}

$("add").onclick = addTrack;

$("url").onkeydown = event => {

    if (event.key === "Enter") {

        event.preventDefault();

        addTrack();
    }
};

// ==========================================
// YOUTUBE API
// ==========================================

function loadYouTubeAPI() {

    if (window.YT && window.YT.Player) {

        initializePlayer();

        return;
    }

    if (apiLoading) return;

    apiLoading = true;

    const script = document.createElement("script");

    script.src = "https://www.youtube.com/iframe_api";

    script.onerror = () => {

        apiLoading = false;

        setPlayerMessage(
            "Unable to load YouTube. Please refresh."
        );
    };

    document.head.appendChild(script);
}

window.onYouTubeIframeAPIReady = () => {

    apiLoading = false;

    initializePlayer();
};

function setPlayerMessage(message) {

    if ($("playerMessage")) {

        $("playerMessage").textContent = message;
    }
}

// ==========================================
// INITIALIZE YOUTUBE PLAYER
// ==========================================

function initializePlayer() {

    if (
        !giftOpened ||
        !youtubeTracks.length ||
        !$("youtubePlayer") ||
        player ||
        !window.YT ||
        !window.YT.Player
    ) {
        return;
    }

    player = new YT.Player("youtubePlayer", {

        width: "100%",
        height: "250",

        videoId: youtubeTracks[currentIndex].id,

        playerVars: {

            autoplay: 0,
            controls: 1,
            playsinline: 1,
            rel: 0,
            enablejsapi: 1,
            origin: location.origin
        },

        events: {

            onReady(event) {

                if (event.target !== player) return;

                playerReady = true;

                setPlayerMessage(
                    "Press Play All to start your mixtape ♡"
                );

                updatePlayerUI();

                if (pendingPlay) {

                    pendingPlay = false;

                    playSong(currentIndex);
                }
            },

            onStateChange: onPlayerStateChange,

            onError: onPlayerError,

            onAutoplayBlocked() {

                setPlayerMessage(
                    "Tap Play inside the video to continue."
                );
            }
        }
    });
}

// ==========================================
// YOUTUBE STATE CHANGE
// ==========================================

function onPlayerStateChange(event) {

    if (event.target !== player) return;

    const button = $("playPauseBtn");

    if (!button) return;

    const state = event.data;

    setPlaying(
        "youtube",
        state === YT.PlayerState.PLAYING
    );

    if (state === YT.PlayerState.PLAYING) {

        if (audioPlayer) {

            audioPlayer.pause();

            clearMediaSession();
        }

        button.textContent = "❚❚ Pause";

        setPlayerMessage("Enjoy your mixtape ♡");

        updatePlayerUI();
    }

    if (state === YT.PlayerState.PAUSED) {

        button.textContent = "▶ Resume";

        setPlayerMessage("Music paused");
    }

    if (state === YT.PlayerState.BUFFERING) {

        setPlayerMessage("Loading your song...");
    }

    if (state === YT.PlayerState.ENDED) {

        if (currentIndex < youtubeTracks.length - 1) {

            playSong(currentIndex + 1);

        } else {

            button.textContent = "↻ Replay";

            setPlayerMessage(
                "End of your mixtape. Made with love ♡"
            );
        }
    }
}

// ==========================================
// YOUTUBE ERROR HANDLING
// ==========================================

function onPlayerError(event) {

    if (event.target !== player) return;

    setPlaying("youtube", false);

    const failedIndex = currentIndex;

    const failedPlayer = player;

    let message = "This video is unavailable.";

    if (event.data === 101 || event.data === 150) {

        message =
            "This song cannot be embedded outside YouTube.";
    }

    if (event.data === 100) {

        message = "This video is private or unavailable.";
    }

    if (event.data === 153) {

        message = "YouTube could not verify this website.";
    }

    if (currentIndex < youtubeTracks.length - 1) {

        setPlayerMessage(
            message + " Skipping to the next song..."
        );

        setTimeout(() => {

            if (
                giftOpened &&
                player === failedPlayer &&
                currentIndex === failedIndex &&
                (!audioPlayer || audioPlayer.paused)
            ) {

                nextSong();
            }

        }, 2000);

    } else {

        setPlayerMessage(message);

        if ($("playPauseBtn")) {

            $("playPauseBtn").textContent = "↻ Replay";
        }
    }
}

// ==========================================
// YOUTUBE PLAYBACK CONTROLS
// ==========================================

function playSong(index) {

    if (
        index < 0 ||
        index >= youtubeTracks.length
    ) {
        return;
    }

    currentIndex = index;

    if (audioPlayer) {

        audioPlayer.pause();

        clearMediaSession();
    }

    updatePlayerUI();

    if (!playerReady || !player) {

        pendingPlay = true;

        loadYouTubeAPI();

        setPlayerMessage("Loading music player...");

        return;
    }

    player.loadVideoById(
        youtubeTracks[currentIndex].id
    );

    setPlayerMessage("Loading song...");
}

function togglePlayPause() {

    if (!youtubeTracks.length) return;

    if (!playerReady || !player) {

        pendingPlay = true;

        loadYouTubeAPI();

        return;
    }

    const state = player.getPlayerState();

    if (state === YT.PlayerState.PLAYING) {

        player.pauseVideo();

    } else if (
        state === YT.PlayerState.ENDED ||
        $("playPauseBtn").textContent.includes("Replay")
    ) {

        playSong(0);

    } else {

        if (audioPlayer) {

            audioPlayer.pause();

            clearMediaSession();
        }

        player.playVideo();
    }
}

function nextSong() {

    if (currentIndex < youtubeTracks.length - 1) {

        playSong(currentIndex + 1);
    }
}

function previousSong() {

    if (currentIndex > 0) {

        playSong(currentIndex - 1);
    }
}

// ==========================================
// UPDATE YOUTUBE UI
// ==========================================

function updatePlayerUI() {

    if (!youtubeTracks.length) return;

    const track = youtubeTracks[currentIndex];

    if ($("nowPlaying")) {

        $("nowPlaying").textContent =
            "♫ Song " +
            (currentIndex + 1) +
            " of " +
            youtubeTracks.length;
    }

    if ($("prevBtn")) {

        $("prevBtn").disabled = currentIndex === 0;
    }

    if ($("nextBtn")) {

        $("nextBtn").disabled =
            currentIndex === youtubeTracks.length - 1;
    }

    document.querySelectorAll(".song-row").forEach(
        row => row.classList.remove("active-song")
    );

    const active = $("song-" + track.originalIndex);

    if (active) {

        active.classList.add("active-song");
    }

    if (playerReady && player) {

        try {

            const videoData = player.getVideoData();

            if (
                videoData.title &&
                videoData.video_id === track.id
            ) {

                const title =
                    $("songTitle-" + track.originalIndex);

                if (title) {

                    title.textContent = videoData.title;
                }

                $("nowPlaying").textContent =
                    "♫ " +
                    (currentIndex + 1) +
                    "/" +
                    youtubeTracks.length +
                    " • " +
                    videoData.title;
            }

        } catch {
            // Metadata may not be available yet.
        }
    }
}

// ==========================================
// BACKGROUND AUDIO MEDIA SESSION
// ==========================================

function clearMediaSession() {

    if (!("mediaSession" in navigator)) return;

    const actions = [
        "play",
        "pause",
        "nexttrack",
        "previoustrack",
        "seekto"
    ];

    actions.forEach(action => {

        try {

            navigator.mediaSession.setActionHandler(
                action,
                null
            );

        } catch {}
    });

    try {

        navigator.mediaSession.metadata = null;

        navigator.mediaSession.playbackState = "none";

    } catch {}
}

function setupMediaSession() {

    if (
        !("mediaSession" in navigator) ||
        !audioPlayer ||
        !audioTracks.length
    ) {
        return;
    }

    try {

        navigator.mediaSession.metadata =
            new MediaMetadata({

                title: audioName(audioTracks[audioIndex]),

                artist:
                    $("sender").value || "TuneGift",

                album:
                    "Made for " +
                    ($("who").value || "You")
            });

    } catch {}

    const actions = {

        play: () => resumeAudio(),

        pause: () => audioPlayer?.pause(),

        nexttrack:
            audioIndex < audioTracks.length - 1
                ? () => playAudio(audioIndex + 1)
                : null,

        previoustrack:
            audioIndex > 0
                ? () => playAudio(audioIndex - 1)
                : null,

        seekto: details => {

            if (
                audioPlayer &&
                Number.isFinite(details.seekTime)
            ) {

                audioPlayer.currentTime =
                    details.seekTime;
            }
        }
    };

    Object.entries(actions).forEach(
        ([action, handler]) => {

            try {

                navigator.mediaSession.setActionHandler(
                    action,
                    handler
                );

            } catch {}
        }
    );

    try {

        navigator.mediaSession.playbackState =
            "playing";

    } catch {}
}

// ==========================================
// DIRECT AUDIO PLAYER
// ==========================================

function updateAudioUI() {

    if (!audioTracks.length) return;

    $("audioTitle").textContent =
        "♫ " +
        (audioIndex + 1) +
        "/" +
        audioTracks.length +
        " • " +
        audioName(audioTracks[audioIndex]);

    $("audioPrev").disabled = audioIndex === 0;

    $("audioNext").disabled =
        audioIndex === audioTracks.length - 1;

    document.querySelectorAll(".audio-track").forEach(
        (button, index) => {

            button.classList.toggle(
                "active-song",
                index === audioIndex
            );
        }
    );
}

function resumeAudio() {

    if (!audioPlayer) return;

    pendingPlay = false;

    if (playerReady && player) {

        player.pauseVideo();
    }

    if (audioPlayer.ended) {

        playAudio(0);

        return;
    }

    const currentAudio = audioPlayer;

    currentAudio.play().catch(() => {

        if (
            audioPlayer === currentAudio &&
            $("audioStatus")
        ) {

            $("audioStatus").textContent =
                "Tap Play or check the audio link.";
        }
    });
}

function playAudio(index) {

    if (
        !audioPlayer ||
        index < 0 ||
        index >= audioTracks.length
    ) {
        return;
    }

    audioIndex = index;

    audioPlayer.src = audioTracks[audioIndex];

    updateAudioUI();

    resumeAudio();
}

function createAudioPlayer(container) {

    if (!audioTracks.length) return;

    const box = document.createElement("div");

    box.className = "music-box";

    box.id = "backgroundPlayer";

    box.innerHTML = `

        <div class="music-heading">
            ♫ Background Music
        </div>

        <div class="now-playing" id="audioTitle">
        </div>

        <audio
            id="audioElement"
            controls
            preload="none">
        </audio>

        <div class="music-controls">

            <button id="audioPrev"
                    aria-label="Previous song">
                ⏮
            </button>

            <button id="audioPlay"
                    class="main-play">
                ▶ Play All
            </button>

            <button id="audioNext"
                    aria-label="Next song">
                ⏭
            </button>

        </div>

        <div id="audioStatus"
             class="player-status"
             role="status">
            Keep this tab open for background playback.
        </div>

        <div id="audioList"></div>
    `;

    container.appendChild(box);

    audioIndex = 0;

    audioPlayer = $("audioElement");

    audioPlayer.src = audioTracks[0];

    $("audioPrev").onclick = () => {

        playAudio(audioIndex - 1);
    };

    $("audioNext").onclick = () => {

        playAudio(audioIndex + 1);
    };

    $("audioPlay").onclick = () => {

        if (audioPlayer.paused) {

            resumeAudio();

        } else {

            audioPlayer.pause();
        }
    };

    audioTracks.forEach((url, index) => {

        const button = document.createElement("button");

        button.className = "audio-track";

        button.textContent =
            (index + 1) + ". " + audioName(url);

        button.onclick = () => playAudio(index);

        $("audioList").appendChild(button);
    });

    audioPlayer.onplay = () => {

        pendingPlay = false;

        if (playerReady && player) {

            player.pauseVideo();
        }

        setupMediaSession();

        $("audioPlay").textContent = "❚❚ Pause";

        $("audioStatus").textContent =
            "Enjoy your music ♡";
    };

    audioPlayer.onplaying = () => {

        setPlaying("audio", true);

        setupMediaSession();
    };

    audioPlayer.onwaiting = () => {

        setPlaying("audio", false);
    };

    audioPlayer.onpause = () => {

        setPlaying("audio", false);

        $("audioPlay").textContent = "▶ Resume";

        if ("mediaSession" in navigator) {

            try {

                navigator.mediaSession.playbackState =
                    "paused";

            } catch {}
        }
    };

    audioPlayer.onended = () => {

        setPlaying("audio", false);

        if (audioIndex < audioTracks.length - 1) {

            playAudio(audioIndex + 1);

        } else {

            $("audioPlay").textContent = "↻ Replay";

            $("audioStatus").textContent =
                "End of your mixtape ♡";
        }
    };

    audioPlayer.onerror = () => {

        setPlaying("audio", false);

        $("audioStatus").textContent =
            "Unable to play this audio file. Check the link or select another song.";

        $("audioPlay").textContent = "Retry";
    };

    updateAudioUI();
}

// ==========================================
// DESTROY ALL PLAYERS
// ==========================================

function destroyPlayers() {

    if (audioPlayer) {

        audioPlayer.onplay = null;
        audioPlayer.onplaying = null;
        audioPlayer.onpause = null;
        audioPlayer.onended = null;
        audioPlayer.onerror = null;
        audioPlayer.onwaiting = null;

        audioPlayer.pause();

        audioPlayer.removeAttribute("src");

        audioPlayer.load();

        audioPlayer = null;
    }

    clearMediaSession();

    const existingPlayer = player;

    player = null;

    if (
        existingPlayer &&
        typeof existingPlayer.destroy === "function"
    ) {

        try {

            existingPlayer.destroy();

        } catch {}
    }

    youtubeTracks = [];
    audioTracks = [];

    currentIndex = 0;
    audioIndex = 0;

    playerReady = false;
    pendingPlay = false;

    activePlayers.clear();

    updateRotation();
}

// ==========================================
// CREATE COMPLETE MUSIC PLAYER
// ==========================================

function createMusicPlayer() {

    if (!giftOpened) return;

    destroyPlayers();

    const container = $("songs");

    container.replaceChildren();

    tracks.forEach((url, index) => {

        const id = getYouTubeID(url);

        if (id) {

            youtubeTracks.push({
                id,
                url,
                originalIndex: index
            });
        }

        if (parse(url) === "Audio") {

            audioTracks.push(url);
        }
    });

    // ==========================================
    // DIRECT AUDIO PLAYER
    // ==========================================

    createAudioPlayer(container);

    // ==========================================
    // YOUTUBE PLAYER
    // ==========================================

    if (youtubeTracks.length > 0) {

        const box = document.createElement("div");

        box.className = "music-box";

        box.id = "musicPlayer";

        box.innerHTML = `

            <div class="music-heading">
                ♫ Your Mixtape
            </div>

            <div id="youtubePlayer"></div>

            <div class="now-playing" id="nowPlaying">
                Song 1 of ${youtubeTracks.length}
            </div>

            <div class="music-controls">

                <button id="prevBtn"
                        aria-label="Previous song">
                    ⏮
                </button>

                <button id="playPauseBtn"
                        class="main-play">
                    ▶ Play All
                </button>

                <button id="nextBtn"
                        aria-label="Next song">
                    ⏭
                </button>

            </div>

            <div id="playerMessage"
                 class="player-status"
                 role="status">
                Loading your music player...
            </div>
        `;

        container.appendChild(box);

        $("prevBtn").onclick = previousSong;

        $("nextBtn").onclick = nextSong;

        $("playPauseBtn").onclick = togglePlayPause;
    }

    // ==========================================
    // PLAYLIST HEADING
    // ==========================================

    const otherTracks = tracks.filter(
        url => parse(url) !== "Audio"
    );

    if (otherTracks.length > 0) {

        const heading = document.createElement("div");

        heading.className = "playlist-heading";

        heading.textContent =
            "Playlist (" + otherTracks.length + ")";

        container.appendChild(heading);
    }

    // ==========================================
    // DISPLAY ALL SONGS
    // ==========================================

    tracks.forEach((url, index) => {

        if (parse(url) === "Audio") return;

        const videoID = getYouTubeID(url);

        const row = document.createElement("div");

        row.className = "song-row";

        row.id = "song-" + index;

        // ==========================================
        // YOUTUBE SONGS
        // ==========================================

        if (videoID) {

            const button =
                document.createElement("button");

            button.className = "song-select";

            const thumbnail =
                document.createElement("img");

            thumbnail.className = "song-thumbnail";

            thumbnail.src =
                "https://i.ytimg.com/vi/" +
                videoID +
                "/mqdefault.jpg";

            thumbnail.alt = "Song " + (index + 1);

            thumbnail.loading = "lazy";

            const info =
                document.createElement("div");

            info.className = "song-info";

            const title =
                document.createElement("div");

            title.className = "song-name";

            title.id = "songTitle-" + index;

            title.textContent = "Song " + (index + 1);

            const platform =
                document.createElement("div");

            platform.className = "song-description";

            platform.textContent = "▶ YouTube";

            info.append(title, platform);

            button.append(thumbnail, info);

            button.onclick = () => {

                const position =
                    youtubeTracks.findIndex(
                        song => song.originalIndex === index
                    );

                playSong(position);

                $("musicPlayer").scrollIntoView({
                    behavior: "smooth",
                    block: "nearest"
                });
            };

            const external =
                document.createElement("a");

            external.href = url;

            external.target = "_blank";

            external.rel = "noopener noreferrer";

            external.className = "external-song";

            external.textContent = "↗";

            external.title = "Open in YouTube";

            row.append(button, external);

        }

        // ==========================================
        // SPOTIFY EMBEDDED PLAYER
        // ==========================================

        else if (parse(url)?.startsWith("Spotify")) {

            const spotifyURL = new URL(url);

            const parts = spotifyURL.pathname
                .split("/")
                .filter(Boolean);

            const type = parts.at(-2);

            const id = parts.at(-1);

            const spotifyContainer =
                document.createElement("div");

            spotifyContainer.style.width = "100%";

            spotifyContainer.style.minWidth = "0";

            spotifyContainer.style.display = "flex";

            spotifyContainer.style.flexDirection = "column";

            spotifyContainer.style.gap = "10px";

            // Spotify Header

            const spotifyHeader =
                document.createElement("div");

            spotifyHeader.style.display = "flex";

            spotifyHeader.style.alignItems = "center";

            spotifyHeader.style.justifyContent =
                "space-between";

            // Spotify Title

            const spotifyTitle =
                document.createElement("span");

            spotifyTitle.textContent =
                "♫ Spotify • " + (index + 1);

            spotifyTitle.style.fontWeight = "bold";

            spotifyTitle.style.fontSize = "14px";

            spotifyTitle.style.color = "#16883e";

            // Open Spotify Button

            const openSpotify =
                document.createElement("a");

            openSpotify.href = url;

            openSpotify.target = "_blank";

            openSpotify.rel = "noopener noreferrer";

            openSpotify.textContent = "Open Spotify ↗";

            openSpotify.style.fontSize = "12px";

            openSpotify.style.padding = "5px";

            openSpotify.style.color = "#16883e";

            spotifyHeader.append(
                spotifyTitle,
                openSpotify
            );

            // Spotify Music Player

            const iframe =
                document.createElement("iframe");

            iframe.src =
                "https://open.spotify.com/embed/" +
                type +
                "/" +
                id +
                "?utm_source=generator&theme=0";

            iframe.title =
                "Spotify Player " + (index + 1);

            iframe.width = "100%";

            iframe.height =
                type === "track" ? "152" : "352";

            iframe.style.border = "none";

            iframe.style.borderRadius = "15px";

            iframe.style.display = "block";

            iframe.allow =
                "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";

            iframe.allowFullscreen = true;

            iframe.loading = "lazy";

            spotifyContainer.append(
                spotifyHeader,
                iframe
            );

            row.style.padding = "12px";

            row.style.background =
                "rgba(255,255,255,0.65)";

            row.style.borderRadius = "20px";

            row.appendChild(spotifyContainer);

        }

        // ==========================================
        // OTHER PLAYLIST LINKS
        // ==========================================

        else {

            const link =
                document.createElement("a");

            link.href = url;

            link.target = "_blank";

            link.rel = "noopener noreferrer";

            link.textContent =
                "♫ " +
                (index + 1) +
                ". " +
                parse(url) +
                " ↗";

            row.appendChild(link);
        }

        container.appendChild(row);
    });

    // ==========================================
    // INITIALIZE YOUTUBE API
    // ==========================================

    if (youtubeTracks.length > 0) {

        updatePlayerUI();

        loadYouTubeAPI();
    }
}
// ==========================================
// GIFT VIEW
// ==========================================

function view(on, received = false) {

    destroyPlayers();

    giftOpened = false;

    $("songs").replaceChildren();

    document.body.classList.toggle("view", on);

    $("back").hidden = !on;

    $("back").textContent =
        received ? "Make your own" : "Edit gift";

    $("back").onclick = () => {

        destroyPlayers();

        if (received) {

            location.replace(
                location.pathname +
                "?new=" +
                Date.now()
            );

        } else {

            view(false);
        }
    };

    $("details").hidden = on;

    $("openGift").hidden = !on;

    render();

    window.scrollTo(0, 0);
}

// ==========================================
// OPEN GIFT
// ==========================================

$("openGift").onclick = () => {

    $("details").hidden = false;

    $("openGift").hidden = true;

    giftOpened = true;

    render();

    createMusicPlayer();
};

// ==========================================
// PREVIEW GIFT
// ==========================================

$("preview").onclick = () => {

    if ($("url").value.trim() && !addTrack()) {

        return;
    }

    view(true);
};

// ==========================================
// POPUP
// ==========================================

function popup(heading, text, share = false) {

    $("heading").textContent = heading;

    $("info").textContent = text;

    $("share").hidden = !share;

    $("modal").showModal();
}

// ==========================================
// HOW IT WORKS
// ==========================================

$("help").onclick = () => {

    popup(
        "How it works",
        "Enter both names and a special message. " +
        "Add songs and choose your favourite player, " +
        "colour, stickers and message font. " +
        "Create your gift and share its link or QR code. " +
        "Direct audio files support background playback " +
        "on compatible devices. YouTube videos require " +
        "a visible player. Spotify links open separately."
    );
};

// ==========================================
// CREATE GIFT AND QR CODE
// ==========================================

$("create").onclick = () => {

    if ($("url").value.trim() && !addTrack()) {

        return;
    }

    if (!tracks.length) {

        return fail(
            "Add at least one song or playlist."
        );
    }

    const giftData = [

        $("who").value,

        $("sender").value,

        $("msg").value,

        color,

        tracks,

        [
            selectedPlayer,
            selectedSticker,
            selectedFont
        ]
    ];

    let href;

    try {

        href =
            location.origin +
            location.pathname +
            "#" +
            encode(giftData);

    } catch {

        return fail(
            "Gift data is too large."
        );
    }

    if (href.length > 2700) {

        return fail(
            "Gift link is too long. Reduce the message or number of songs."
        );
    }

    try {

        const QRCode = require("./index");

        const qrCode = new QRCode(-1, 1);

        qrCode.addData(href);

        qrCode.make();

        const canvas = $("qr");

        const count = qrCode.moduleCount;

        canvas.width = (count + 8) * 8;

        canvas.height = (count + 8) * 8;

        const ctx = canvas.getContext("2d");

        ctx.fillStyle = "#ffffff";

        ctx.fillRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        ctx.fillStyle = "#000000";

        qrCode.modules.forEach((row, y) => {

            row.forEach((value, x) => {

                if (value) {

                    ctx.fillRect(
                        (x + 4) * 8,
                        (y + 4) * 8,
                        8,
                        8
                    );
                }
            });
        });

        $("download").href =
            canvas.toDataURL("image/png");

        $("download").download =
            "TuneGift-QR.png";

        $("link").value = href;

        $("copy").textContent = "Copy gift link";

        popup(
            "Gift ready ♡",
            "Your personalized mixtape is ready. " +
            "Share the QR code or link with your special person. " +
            "Anyone with the link can read your message.",
            true
        );

    } catch (error) {

        console.error(error);

        fail(
            "Unable to generate QR code. Please check qr.js or shorten your playlist."
        );
    }
};

// ==========================================
// COPY GIFT LINK
// ==========================================

$("copy").onclick = async () => {

    try {

        await navigator.clipboard.writeText(
            $("link").value
        );

        $("copy").textContent = "Copied! ✓";

        setTimeout(() => {

            $("copy").textContent = "Copy gift link";

        }, 2000);

    } catch {

        $("link").select();

        $("copy").textContent =
            "Link selected — copy manually";
    }
};

// ==========================================
// VALIDATE CUSTOMIZATION OPTIONS
// ==========================================

function validIndex(value, array, fallback = 0) {

    return Number.isInteger(value) &&
        value >= 0 &&
        value < array.length
        ? value
        : fallback;
}

// ==========================================
// INITIAL WEBSITE RENDER
// ==========================================

render();

// ==========================================
// LOAD SHARED GIFT
// ==========================================

if (location.hash.length > 1) {

    try {

        const giftData = decode(
            location.hash.slice(1)
        );

        if (!Array.isArray(giftData)) {

            throw new Error("Invalid gift");
        }

        const [

            recipient,
            sender,
            message,
            selectedColor,
            songs,
            design

        ] = giftData;

        if (

            ![recipient, sender, message].every(
                value => typeof value === "string"
            ) ||

            !Number.isInteger(selectedColor) ||

            !palette[selectedColor] ||

            !Array.isArray(songs) ||

            !songs.length ||

            !songs.every(
                song =>
                    typeof song === "string" &&
                    parse(song)
            )

        ) {

            throw new Error("Invalid gift link");
        }

        $("who").value = recipient;

        $("sender").value = sender;

        $("msg").value = message;

        color = selectedColor;

        tracks = songs;

        if (Array.isArray(design)) {

            selectedPlayer = validIndex(
                design[0],
                playerTypes
            );

            selectedSticker = validIndex(
                design[1],
                stickers
            );

            selectedFont = validIndex(
                design[2],
                fonts
            );

        } else {

            // Support older gift links

            selectedPlayer = 0;

            selectedSticker = 0;

            selectedFont = 0;
        }

        view(true, true);

    } catch (error) {

        console.error(error);

        popup(
            "Incomplete gift link",
            "Please ask the sender for the complete gift link."
        );
    }
}