const queryString = window.location.search;
const urlParams = new URLSearchParams(queryString);
let callsign = urlParams.get('v').toLowerCase();
let callsignA = callsign.toUpperCase()

function addOpenGraphData(property, content) {
    const metaItem = document.createElement('meta');
    metaItem.setAttribute("property", property);
    metaItem.setAttribute("content", content);
    document.head.appendChild(metaItem);
};

document.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowLeft') {
        const video = document.getElementById('my-video_html5_api');
        video.currentTime = Math.max(0, video.currentTime - 5);
    } else if (event.key === 'ArrowRight') {
        const video = document.getElementById('my-video_html5_api');
        video.currentTime = Math.max(0, video.currentTime + 5);
    } else if (event.key === 'F' || event.key === 'f') {
        document.querySelector('.vjs-fullscreen-control').click();
    } else if (event.key === 'M' || event.key === 'm') {
        document.querySelector('.vjs-mute-control').click();
    } else if (event.key === 'K' || event.key === 'k') {
        document.querySelector('.vjs-play-control').click();
    } else if (event.key === 'J' || event.key === 'j') {
        const video = document.getElementById('my-video_html5_api');
        video.currentTime = Math.max(0, video.currentTime - 10);
    } else if (event.key === 'L' || event.key === 'l') {
        const video = document.getElementById('my-video_html5_api');
        video.currentTime = Math.max(0, video.currentTime + 10);
    } else if (event.key === 'Space' || event.key === ' ') {
        event.preventDefault();
        document.querySelector('.vjs-play-control').click();
    }
});

if (callsign === null) {
    callsign = localStorage.getItem('v');
    callsign = callsign.toLocaleLowerCase();
    urlParams.set('v', callsign);
    const newUrl = `${window.location.origin}${window.location.pathname}?${urlParams.toString()}`;
    window.history.replaceState({}, '', newUrl);
}

document.addEventListener('DOMContentLoaded', function () {
    const videoContainer = document.querySelector('.video-container');

    const wrapper = document.getElementById('video-wrapper')
    const video = document.createElement('video');

    video.setAttribute('id', 'my-video')
    video.setAttribute('class', 'video-js vjs-big-play-centered vjs-paused my-video-dimensions vjs-controls-enabled vjs-workinghover vjs-v7 vjs-user-active')
    video.setAttribute('controls', 'true');
    video.setAttribute('playsinline', 'true');
    video.setAttribute('preload', 'auto');
    video.setAttribute('poster', `https://cdn.weatherranch.com/streams/thumbnails/${callsign}.png`);
    video.setAttribute('width', '100%');
    video.setAttribute('height', '100%');
    video.setAttribute('data-setup', '{"liveui": true}');
    document.body.style.backgroundImage = 'url("https://cdn.weatherranch.com/assets/' + callsign + '/page-background.png")'

    const source = document.createElement('source');
    source.src = `https://playback.awnetwork.net/hls/${callsign}/index.m3u8`;
    // source.type = 'application/vnd.apple.mpegurl'; Does not work on Webkit (wtf?)
    source.type = 'application/x-mpegURL';

    video.appendChild(source);
    wrapper.appendChild(video);

    // generate metadata
    addOpenGraphData('og:video', `https://playback.awnetwork.net/hls/${callsign}/index.m3u8`);

    getSidebar();
    addToCookie();
});

async function getSidebar() {
    const sidebar = document.getElementById('stream-details');

    const apiUrl = 'https://cdn.weatherranch.com/streams';

    const response = await fetch(apiUrl);
    const data = await response.json();
    const defaultDescText = "is brought to you by Weather Ranch Streaming. You can apply for your own stream today! Join us at https://discord.gg/weatherranch. Also be sure to check out all the simulators we have to offer at https://weatherscan.me!";

    const sortedChannels = Object.entries(data)
        .map(([key, value]) => {
            const desc = value.description;
            const isDefault = typeof desc === "string" && desc.includes(defaultDescText);

            return {
                key,
                name: value.display_name,
                shortname: value.display_key,
                description: isDefault
                    ? `<i class="nodesc">${desc}</i>`
                    : desc,
            };
        })
        .filter(channel => channel.key === callsign);

    sidebar.innerHTML = ''
    for (const channel of sortedChannels) {
        const imageName = `${channel.key}.png`;
        const lnk = channel.status === "Online" ? channel.link : "#";

        const guideItem = `
<div class="itm details-head">
<img src="https://cdn.weatherranch.com/assets/${channel.key}/icon.png">
<div class="details-label">
<h1>${channel.name}</h1>
<h3>${channel.shortname}</h3>
</div>
</div>
<div class="itm details-content">
<p>${channel.description}</p>
</div>
<div class="itm details-buttons">
<a href="/guide" class="">
<button class="right-btn">Back to Guide</button>
</a>
</div>
`;
        sidebar.innerHTML += guideItem;
        addOpenGraphData('og:title', channel.name + ' - Weather Ranch Streaming');
        document.querySelector('title').innerText = `Watch ${channel.name} - Weather Ranch Streaming`;
        addOpenGraphData('og:image', channel.status === "Online" ? `https://cdn.weatherranch.com/streams/thumbnails/${callsign}.png` : `https://cdn.weatherranch.com/assets/${channel.key}/banner.png`);
        addOpenGraphData('og:description', channel.description == '<i class="nodesc">No Description</i>' ? channel.description : "Explore live streams from Weather Ranch and our partners, including weather updates, music, and entertainment. Watch now!");
    }
}

async function addToCookie() {
    if (!localStorage.getItem("recentChannels")) {
        localStorage.setItem("recentChannels", "")
    }
    let cookies = localStorage.getItem("recentChannels")
    .split(',');
    if (cookies === null || cookies === "") {cookies = []};
    if (cookies[0] == callsign) {
        console.log('This channel is already at the start of the recent channels list, aborting.')
        return
    } else if (cookies.includes(callsign)) {
        if (cookies[1] == callsign) {
            cookies.splice(cookies.indexOf(callsign), 6)
        }
        if (cookies[2] == callsign) {
            cookies.splice(cookies.indexOf(callsign), 5)
        }
        if (cookies[3] == callsign) {
            cookies.splice(cookies.indexOf(callsign), 4)
        }
        if (cookies[4] == callsign) {
            cookies.splice(cookies.indexOf(callsign), 3)
        }
        if (cookies[5] == callsign) {
            cookies.splice(cookies.indexOf(callsign), 2)
        }
        if (cookies[6] == callsign) {
            cookies.splice(cookies.indexOf(callsign), 1)
        }
        if (cookies[7] == callsign) {
            cookies.splice(cookies.indexOf(callsign), 0)
        }
        console.log('Channel present in recent channels list, moving to start.')
    }
    if (cookies.length >= 10) { //change 3 to whatever to increase number of recent channels.
        cookies.pop();
    }
    let newcookie = cookies.join(',');
    newcookie = callsign + ',' + newcookie;

    localStorage.setItem("recentChannels", newcookie);
    console.log('Added ' + callsign + ' to recent channels.');
};