const queryString = window.location.search;
const urlParams = new URLSearchParams(queryString);
let callsign = urlParams.get('v').toLowerCase();
let callsignA = callsign.toUpperCase()

if (callsign === null) {
    callsign = localStorage.getItem('v');
    callsign = callsign.toLocaleLowerCase();
    urlParams.set('v', callsign);
    const newUrl = `${window.location.origin}${window.location.pathname}?${urlParams.toString()}`;
    window.history.replaceState({}, '', newUrl);
}

document.addEventListener('DOMContentLoaded', function() {
const videoContainer = document.querySelector('.video-container');

const wrapper = document.getElementById('video-wrapper')
const video = document.createElement('video');

video.setAttribute('id', 'my-video')
video.setAttribute('class', 'video-js vjs-big-play-centered vjs-paused my-video-dimensions vjs-controls-enabled vjs-workinghover vjs-v7 vjs-user-active')
video.setAttribute('controls', 'true');
video.setAttribute('preload', 'auto');
video.setAttribute('poster', `https://cdn.weatherranch.com/streams/thumbnails/${callsign}.png`);
video.setAttribute('width', '100%');
video.setAttribute('height', '100%');
video.setAttribute('data-setup', '{"liveui": true}');

const source = document.createElement('source');
source.src = `https://playback.awnetwork.net/hls/${callsign}/index.m3u8`;
// source.type = 'application/vnd.apple.mpegurl'; Does not work on Webkit (wtf?)
source.type = 'application/x-mpegURL';

video.appendChild(source);
wrapper.appendChild(video);
});