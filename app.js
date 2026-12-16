const $ = (id) => document.getElementById(id);

const palette = [
    "#ff93ac",
    "#baa1ff",
    "#87dbbc",
    "#ffca68",
    "#97cbff"
];

let tracks = [];
let color = 0;

let player = null;
let youtubeTracks = [];
let currentIndex = 0;
let playerReady = false;
let pendingPlay = false;
let apiLoading = false;
let giftOpened = false;

// ==========================================
// VALIDATE MUSIC LINKS
// ==========================================

function parse(s) {
    try {
        const u = new URL(s);

        const h = u.hostname.replace(
            /^(www|music|m)\./,
            ""
        );

        const p = u.pathname.split("/").filter(Boolean);
        const id = p.at(-1);

        if (
            u.protocol !== "https:" ||
            u.username ||
            u.password ||
            u.port
        ) {
            return;
        }

        // Spotify

        if (
            h === "open.spotify.com" &&
            ["track", "playlist", "album"].includes(p.at(-2)) &&
            /^[a-zA-Z0-9]{22}$/.test(id)
        ) {
            return "Spotify " + p.at(-2);
        }

        // YouTube

        if (getYouTubeID(s)) {
            return "YouTube video";
        }

        if (
            h === "youtube.com" &&
            id === "playlist" &&
            u.searchParams.get("list")
        ) {
            return "YouTube playlist";
        }

    } catch {
        return;
    }
}

// ==========================================
// EXTRACT YOUTUBE VIDEO ID
// ==========================================

function getYouTubeID(url) {
    try {
        const u = new URL(url);

        const host = u.hostname.replace(
            /^(www|music|m)\./,
            ""
        );

        if (
            u.protocol !== "https:" ||
            u.username ||
            u.password ||
            u.port
        ) {
            return null;
        }

        const parts = u.pathname.split("/").filter(Boolean);

        let id = null;

        if (host === "youtu.be") {
            id = parts[0];
        }

        if (host === "youtube.com") {

            if (parts[0] === "watch") {
                id = u.searchParams.get("v");
            }

            if (
                ["shorts", "embed", "live"].includes(parts[0])
            ) {
                id = parts[1];
            }
        }

        if (id && /^[a-zA-Z0-9_-]{11}$/.test(id)) {
            return id;
        }

        return null;

    } catch {
        return null;
    }
}

// ==========================================
// ENCODE AND DECODE GIFT LINKS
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

function decode(s) {

    return JSON.parse(
        new TextDecoder().decode(
            Uint8Array.from(
                atob(
                    s.replaceAll("-", "+")
                     .replaceAll("_", "/")
                ),
                c => c.charCodeAt(0)
            )
        )
    );
}

// ==========================================
// MUSIC PLAYER STYLING
// ==========================================

const playerStyle = document.createElement("style");

playerStyle.textContent = `

#musicPlayer {
    width: 100%;
    margin-top: 20px;
    margin-bottom: 20px;
    padding: 14px;
    border-radius: 20px;
    background: rgba(255,255,255,0.65);
    border: 1px solid rgba(36,31,50,0.15);
}

#youtubePlayer {
    width: 100%;
    aspect-ratio: 16/9;
    min-height: 200px;
    border: none;
    border-radius: 15px;
    display: block;
}

.player-heading {
    font-size: 19px;
    font-weight: bold;
    margin-bottom: 15px;
    text-align: center;
}

.music-controls {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 12px;
    margin-top: 18px;
    flex-wrap: wrap;
}

.music-controls button {
    background: #241f32;
    color: white;
    border-radius: 50px;
    padding: 12px 18px;
    font-size: 15px;
    cursor: pointer;
    transition: 0.2s;
}

.music-controls button:hover {
    transform: scale(1.05);
}

.music-controls button:disabled {
    opacity: 0.4;
    cursor: default;
    transform: none;
}

#playPauseBtn {
    background: #ff92a7;
    color: #241f32;
    border: 2px solid #241f32;
    min-width: 110px;
    font-weight: bold;
}

#nowPlaying {
    font-size: 14px;
    font-weight: bold;
    margin: 15px 0 8px;
    text-align: center;
    overflow-wrap: anywhere;
}

#playerMessage {
    font-size: 13px;
    margin-top: 10px;
    line-height: 1.5;
    color: #655d70;
    text-align: center;
}

.song-row {
    display: flex;
    align-items: center;
    gap: 10px;
    background: rgba(255,255,255,0.75);
    padding: 10px;
    margin: 10px 0;
    border-radius: 15px;
    border: 2px solid transparent;
    transition: 0.2s;
    width: 100%;
}

.song-row:hover {
    background: white;
    transform: translateY(-2px);
}

.song-row.active-song {
    background: #ffd1dc;
    border-color: #241f32;
}

.song-thumbnail {
    width: 66px;
    height: 48px;
    object-fit: cover;
    border-radius: 9px;
    flex-shrink: 0;
}

.song-information {
    flex: 1;
    min-width: 0;
    text-align: left;
}

.song-title {
    font-size: 14px;
    font-weight: bold;
    overflow-wrap: anywhere;
    line-height: 1.4;
}

.song-platform {
    font-size: 12px;
    color: #655d70;
    margin-top: 4px;
}

.song-select {
    display: flex;
    flex: 1;
    min-width: 0;
    align-items: center;
    gap: 10px;
    padding: 0;
    text-align: left;
}

.song-open {
    font-size: 18px;
    padding: 8px;
}

.playlist-label {
    text-align: left;
    font-weight: bold;
    font-size: 17px;
    margin: 18px 0 12px;
}

@media(max-width: 500px) {

    .music-controls {
        gap: 7px;
    }

    .music-controls button {
        padding: 11px 13px;
        font-size: 14px;
    }

    #musicPlayer {
        padding: 10px;
    }

    .song-thumbnail {
        width: 55px;
        height: 42px;
    }

    .song-title {
        font-size: 13px;
    }
}

`;

document.head.appendChild(playerStyle);

// ==========================================
// LOAD YOUTUBE IFRAME API
// ==========================================

function loadYouTubeAPI() {

    if (window.YT && window.YT.Player) {
        initializePlayer();
        return;
    }

    if (apiLoading) return;

    apiLoading = true;

    const tag = document.createElement("script");

    tag.src = "https://www.youtube.com/iframe_api";

    tag.onerror = function () {

        apiLoading = false;

        setPlayerMessage(
            "Unable to load YouTube. Please refresh the page."
        );
    };

    document.head.appendChild(tag);
}

window.onYouTubeIframeAPIReady = function () {

    apiLoading = false;

    if (giftOpened && youtubeTracks.length > 0) {
        initializePlayer();
    }
};

// ==========================================
// PLAYER MESSAGE
// ==========================================

function setPlayerMessage(message) {

    const element = $("playerMessage");

    if (element) {
        element.textContent = message;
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
            origin: window.location.origin
        },

        events: {

            onReady: function (event) {

                if (event.target !== player) return;

                playerReady = true;

                setPlayerMessage(
                    "Press Play All to start your mixtape ♡"
                );

                updatePlayerUI();

                if (pendingPlay) {

                    pendingPlay = false;

                    player.loadVideoById(
                        youtubeTracks[currentIndex].id
                    );
                }
            },

            onStateChange: onPlayerStateChange,

            onError: onPlayerError,

            onAutoplayBlocked: function () {

                setPlayerMessage(
                    "Tap the play button inside the video to continue."
                );
            }
        }
    });
}

// ==========================================
// AUTOMATIC NEXT SONG
// ==========================================

function onPlayerStateChange(event) {

    if (event.target !== player) return;

    const playButton = $("playPauseBtn");

    if (!playButton) return;

    if (event.data === YT.PlayerState.PLAYING) {

        playButton.textContent = "❚❚ Pause";

        setPlayerMessage(
            "Enjoy your mixtape ♡"
        );

        updatePlayerUI();
    }

    if (event.data === YT.PlayerState.PAUSED) {

        playButton.textContent = "▶ Resume";

        setPlayerMessage("Music paused");
    }

    if (event.data === YT.PlayerState.BUFFERING) {

        setPlayerMessage("Loading your song...");
    }

    if (event.data === YT.PlayerState.ENDED) {

        if (currentIndex < youtubeTracks.length - 1) {

            currentIndex++;

            playSong(currentIndex);

        } else {

            playButton.textContent = "↻ Replay";

            setPlayerMessage(
                "That's the end of your mixtape. Made with love ♡"
            );
        }
    }
}

// ==========================================
// HANDLE UNAVAILABLE SONGS
// ==========================================

function onPlayerError(event) {

    if (event.target !== player) return;

    const failedIndex = currentIndex;

    let message = "This song is unavailable.";

    if (event.data === 101 || event.data === 150) {

        message = "This song cannot be played outside YouTube.";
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

        const previousPlayer = player;

        setTimeout(() => {

            if (
                giftOpened &&
                player === previousPlayer &&
                currentIndex === failedIndex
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
// PLAY SELECTED SONG
// ==========================================

function playSong(index) {

    if (
        index < 0 ||
        index >= youtubeTracks.length
    ) {
        return;
    }

    currentIndex = index;

    updatePlayerUI();

    if (!playerReady || !player) {

        pendingPlay = true;

        setPlayerMessage("Loading music player...");

        loadYouTubeAPI();

        return;
    }

    player.loadVideoById(
        youtubeTracks[currentIndex].id
    );

    setPlayerMessage("Loading your song...");
}

// ==========================================
// PLAY AND PAUSE
// ==========================================

function togglePlayPause() {

    if (!youtubeTracks.length) return;

    if (!playerReady || !player) {

        pendingPlay = true;

        loadYouTubeAPI();

        setPlayerMessage("Loading music player...");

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

        player.playVideo();
    }
}

// ==========================================
// NEXT SONG
// ==========================================

function nextSong() {

    if (currentIndex < youtubeTracks.length - 1) {

        playSong(currentIndex + 1);
    }
}

// ==========================================
// PREVIOUS SONG
// ==========================================

function previousSong() {

    if (currentIndex > 0) {

        playSong(currentIndex - 1);
    }
}

// ==========================================
// UPDATE PLAYER UI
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

    document.querySelectorAll(".song-row").forEach(row => {

        row.classList.remove("active-song");
    });

    const activeRow = $("song-" + track.originalIndex);

    if (activeRow) {

        activeRow.classList.add("active-song");
    }

    if (playerReady && player) {

        try {

            const videoData = player.getVideoData();

            if (
                videoData &&
                videoData.title &&
                videoData.video_id === track.id
            ) {

                const titleElement =
                    $("songTitle-" + track.originalIndex);

                if (titleElement) {

                    titleElement.textContent =
                        videoData.title;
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
            // Song title will appear when available.
        }
    }
}

// ==========================================
// DESTROY PLAYER
// ==========================================

function destroyPlayer() {

    const oldPlayer = player;

    player = null;
    playerReady = false;
    pendingPlay = false;
    currentIndex = 0;

    if (
        oldPlayer &&
        typeof oldPlayer.destroy === "function"
    ) {

        try {
            oldPlayer.destroy();
        } catch {
            // Player already removed.
        }
    }
}

// ==========================================
// CREATE MUSIC PLAYER
// ==========================================

function createMusicPlayer() {

    const songsContainer = $("songs");

    if (!giftOpened) return;

    destroyPlayer();

    songsContainer.replaceChildren();

    youtubeTracks = [];

    tracks.forEach((url, index) => {

        const id = getYouTubeID(url);

        if (id) {

            youtubeTracks.push({
                id: id,
                url: url,
                originalIndex: index
            });
        }
    });

    if (youtubeTracks.length > 0) {

        const musicPlayer = document.createElement("div");

        musicPlayer.id = "musicPlayer";

        musicPlayer.innerHTML = `

            <div class="player-heading">
                ♫ Your Mixtape
            </div>

            <div id="youtubePlayer"></div>

            <div id="nowPlaying">
                Song 1 of ${youtubeTracks.length}
            </div>

            <div class="music-controls">

                <button id="prevBtn"
                        aria-label="Previous song">
                    ⏮
                </button>

                <button id="playPauseBtn">
                    ▶ Play All
                </button>

                <button id="nextBtn"
                        aria-label="Next song">
                    ⏭
                </button>

            </div>

            <div id="playerMessage"
                 role="status">
                Loading your music player...
            </div>
        `;

        songsContainer.appendChild(musicPlayer);

        $("prevBtn").onclick = previousSong;

        $("nextBtn").onclick = nextSong;

        $("playPauseBtn").onclick = togglePlayPause;
    }

    if (tracks.length > 0) {

        const heading = document.createElement("div");

        heading.className = "playlist-label";

        heading.textContent =
            "Your Playlist (" + tracks.length + ")";

        songsContainer.appendChild(heading);
    }

    tracks.forEach((url, index) => {

        const videoID = getYouTubeID(url);

        const row = document.createElement("div");

        row.className = "song-row";

        row.id = "song-" + index;

        if (videoID) {

            const selectButton =
                document.createElement("button");

            selectButton.className = "song-select";

            const thumbnail =
                document.createElement("img");

            thumbnail.className = "song-thumbnail";

            thumbnail.src =
                "https://i.ytimg.com/vi/" +
                videoID +
                "/mqdefault.jpg";

            thumbnail.alt = "Song " + (index + 1);

            thumbnail.loading = "lazy";

            const information =
                document.createElement("div");

            information.className = "song-information";

            const title =
                document.createElement("div");

            title.className = "song-title";

            title.id = "songTitle-" + index;

            title.textContent = "Song " + (index + 1);

            const platform =
                document.createElement("div");

            platform.className = "song-platform";

            platform.textContent = "▶ YouTube";

            information.append(title, platform);

            selectButton.append(
                thumbnail,
                information
            );

            selectButton.onclick = function () {

                const selectedIndex =
                    youtubeTracks.findIndex(
                        track => track.originalIndex === index
                    );

                playSong(selectedIndex);

                $("musicPlayer").scrollIntoView({
                    behavior: "smooth",
                    block: "nearest"
                });
            };

            const externalLink =
                document.createElement("a");

            externalLink.href = url;

            externalLink.target = "_blank";

            externalLink.rel = "noopener noreferrer";

            externalLink.className = "song-open";

            externalLink.textContent = "↗";

            externalLink.title = "Open in YouTube";

            row.append(selectButton, externalLink);

        } else {

            const link = document.createElement("a");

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

        songsContainer.appendChild(row);
    });

    if (youtubeTracks.length > 0) {

        updatePlayerUI();

        loadYouTubeAPI();
    }
}

// ==========================================
// RENDER MAIN WEBSITE
// ==========================================

function render() {

    const name = $("who").value.trim() || "you";

    $("face").textContent = "For " + name + " ♡";

    $("title").textContent = "Made for " + name;

    $("message").textContent =
        $("msg").value ||
        "“A little bit of us in every song.”";

    $("by").textContent =
        "— " +
        ($("sender").value || "Someone special");

    document.body.style.setProperty(
        "--t",
        palette[color]
    );

    Array.from($("colors").children).forEach(
        (button, index) => {

            button.setAttribute(
                "aria-pressed",
                index === color
            );
        }
    );

    const list = $("list");

    list.replaceChildren();

    tracks.forEach((url, index) => {

        const div = document.createElement("div");

        div.className = "item";

        const link = document.createElement("a");

        link.href = url;

        link.target = "_blank";

        link.rel = "noopener noreferrer";

        link.textContent =
            "▶ " +
            (index + 1) +
            ". " +
            parse(url) +
            " ↗";

        const removeButton =
            document.createElement("button");

        removeButton.textContent = "×";

        removeButton.onclick = () => {

            tracks.splice(index, 1);

            render();
        };

        div.append(link, removeButton);

        list.appendChild(div);
    });

    $("songs").hidden = !giftOpened;
}

// ==========================================
// COLOR SELECTION
// ==========================================

palette.forEach((value, index) => {

    const button = document.createElement("button");

    button.style.background = value;

    button.title = [
        "Rose",
        "Lilac",
        "Mint",
        "Honey",
        "Sky"
    ][index];

    button.onclick = () => {

        color = index;

        render();
    };

    $("colors").appendChild(button);
});

// ==========================================
// INPUT EVENTS
// ==========================================

document.querySelector("section").oninput = () => {

    $("error").textContent = "";

    render();
};

// ==========================================
// ERROR MESSAGE
// ==========================================

function fail(message) {

    $("error").textContent = message;

    return false;
}

// ==========================================
// ADD SONG
// ==========================================

function addTrack() {

    const url = $("url").value.trim();

    if (!parse(url)) {

        return fail(
            "Please enter a valid YouTube or Spotify link."
        );
    }

    if (tracks.includes(url)) {

        return fail(
            "This song is already added."
        );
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
// GIFT VIEW
// ==========================================

function view(on, received = false) {

    destroyPlayer();

    giftOpened = false;

    $("songs").replaceChildren();

    document.body.classList.toggle("view", on);

    $("back").hidden = !on;

    $("back").textContent =
        received ? "Make your own" : "Edit gift";

    $("back").onclick = () => {

        destroyPlayer();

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

    if ($("musicPlayer")) {

        setTimeout(() => {

            $("musicPlayer")?.scrollIntoView({
                behavior: "smooth",
                block: "nearest"
            });

        }, 300);
    }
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
// POPUP MODAL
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
        "Add individual YouTube songs or Spotify links. " +
        "Choose a cassette color and create your gift. " +
        "Share the link or QR code. " +
        "The recipient can press Play All to listen " +
        "to YouTube songs one after another. " +
        "Spotify and full playlist links open separately."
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

    const data = [
        $("who").value,
        $("sender").value,
        $("msg").value,
        color,
        tracks
    ];

    const href =
        location.origin +
        location.pathname +
        "#" +
        encode(data);

    if (href.length > 2700) {

        return fail(
            "Gift link is too long for QR code. " +
            "Please reduce the message or number of songs."
        );
    }

    try {

        const qrCode = new (require("./index"))(-1, 1);

        qrCode.addData(href);

        qrCode.make();

        const canvas = $("qr");

        const count = qrCode.moduleCount;

        canvas.width = (count + 8) * 8;

        canvas.height = (count + 8) * 8;

        const ctx = canvas.getContext("2d");

        ctx.fillStyle = "white";

        ctx.fillRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        ctx.fillStyle = "black";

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

        $("link").value = href;

        $("copy").textContent = "Copy gift link";

        popup(
            "Gift ready ♡",
            "Share this QR code or link with your special person. " +
            "Anyone with the link can read your message.",
            true
        );

    } catch {

        fail(
            "Unable to generate QR code. " +
            "Please try a shorter playlist."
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
// INITIAL RENDER
// ==========================================

render();

// ==========================================
// LOAD SHARED GIFT
// ==========================================

if (location.hash.length > 1) {

    try {

        const [
            recipient,
            sender,
            message,
            selectedColor,
            songs
        ] = decode(
            location.hash.slice(1)
        );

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
            throw new Error("Invalid gift");
        }

        $("who").value = recipient;

        $("sender").value = sender;

        $("msg").value = message;

        color = selectedColor;

        tracks = songs;

        view(true, true);

    } catch {

        popup(
            "Incomplete gift link",
            "Please ask the sender for the complete gift link."
        );
    }
}