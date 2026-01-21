const queryString = window.location.search;
const urlParams = new URLSearchParams(queryString);
let callsign = urlParams.get('v').toLowerCase();
let callsignRaw = urlParams.get('v');

const icecastURL = 'https://icecast.gwes-eas.network';
const icecastMountURL = 'https://icecast.gwes-eas.network';

function addOpenGraphData(property, content) {
    const metaItem = document.createElement('meta');
    metaItem.setAttribute("property", property);
    metaItem.setAttribute("content", content);
    document.head.appendChild(metaItem);
}

async function getAlbumArt(query) {
    const [artist, title] = query.split(' - ');
    let dataUrl;
    let searchType;
    if (artist !== '' && artist !== '') {
        dataUrl = `https://musicbrainz.org/ws/2/recording?query=artist:${encodeURIComponent(artist)}%20AND%20${encodeURIComponent(title)}&limit=1&offset=0&fmt=json`;
        searchType = 'recordings';
    } else {
        dataUrl = `https://musicbrainz.org/ws/2/release?query=${query}&limit=1&offset=0&fmt=json`;
        searchType = 'releases';
    }
    const musicBrainzData = await fetch(dataUrl)
        .then((data) => {
            if (!data.ok) {
                return null
            } else {
                return data.json()
            }});
    if (musicBrainzData === null) {return null}
    if (musicBrainzData[searchType][0] === undefined) return null;
    if (musicBrainzData[searchType][0].releases === undefined) return null;
    async function fetchReleaseId() {
        for (let idx = 0; idx < musicBrainzData[searchType][0].releases.length; idx++) {
            const itm = musicBrainzData[searchType][0].releases[idx];
            const artUrl = `https://coverartarchive.org/release/${itm.id}/front-500.jpg`;
            const artReq = await fetch(artUrl);
            if (!artReq.ok) {
                console.log(`Release ${idx} does not have any album art, trying next one.`);
            } else {
                return artUrl;
            }
        }
    }
    return await fetchReleaseId();
}

let throbberElement;
let controlButton;

let stationInfo = {}
let stationData = {};

let playing = false;
let player;
let albumArtUrl;

async function getInfo() {
    let stationInfo = await fetch(icecastURL + '/status-json.xsl')
        .then(async (data) => {let l = await data.text(); return JSON.parse(l.replaceAll(': - ,',': "",'))});
    let dataS;
    if (stationInfo.icestats.source.listenurl) {
        dataS = [stationInfo.icestats.source];
    } else {
        dataS = stationInfo.icestats.source;
    }
    const station = dataS.find(itm => itm['listenurl'] === icecastMountURL + '/' + callsignRaw);
    stationData = station;
    albumArtUrl = await getAlbumArt(station['title']);
    return station
}

async function setInfo() {
    const title = document.querySelector('.hd-text h1');
    const subtitle = document.querySelector('.hd-text h2');
    const albumArt = document.querySelector('.station-artwork');
    const station = stationData;
    const [artist, recording] = station['title'].split(' - ');
    title.innerHTML = recording ? recording : station['title'];
    subtitle.innerHTML = artist ? artist : station['server_name'];
    if (albumArtUrl !== albumArt.src) { // new album art
        await fetch(albumArtUrl); // preload album art before showing to user
    }
    if (!albumArtUrl) {
        albumArt.src = `/img/radio-generic.svg`;
        if ("mediaSession" in navigator) {
            navigator.mediaSession.metadata = new MediaMetadata({
                title: station['title'].split(' - ')[1],
                artist: station['title'].split(' - ')[0],
                artwork:[
                    { src: `/stdata/${callsign}/icon.png`, sizes: "1024x1024", type: "image/png"}
                ]
            })
        }
    } else {
        if ("mediaSession" in navigator) {
            navigator.mediaSession.metadata = new MediaMetadata({
                title: station['title'].split(' - ')[1],
                artist: station['title'].split(' - ')[0],
                artwork:[
                    { src: albumArtUrl, sizes: "500x500", type: "image/jpg"}
                ]
            })
        }
        albumArt.src = albumArtUrl;
        const children = document.querySelector(".station-artwork-background-items").children;
        for (let idx = 0; idx < children.length; idx++) {
            const itm = children[idx];
            itm.style.backgroundImage = `url(${albumArtUrl})`;
        }
    }
}

async function setStationInfo() {
    const stationInfo = document.querySelector('.station-info');
    const name = document.querySelector('.station-name');
    const desc = document.querySelector('.station-desc');
    const genreBox = document.querySelector('.station-genre');
    const genre = document.querySelector('.station-genre span');
    const websiteBox = document.querySelector('.station-website');
    const website = document.querySelector('.station-website a');
    if (stationData['server_name']) {
        name.innerHTML = stationData['server_name'];
        name.style.display = '';
        stationInfo.style.display = '';
    }
    if (stationData['server_description']) {
        desc.innerHTML = stationData['server_description'];
        desc.style.display = '';
        stationInfo.style.display = '';
    }
    if (stationData['genre']) {
        genre.innerHTML = stationData['genre'];
        genreBox.style.display = '';
        stationInfo.style.display = '';
    }
    if (stationData['server_url']) {
        website.innerHTML = stationData['server_url'];
        website.href = stationData['server_url'];
        websiteBox.style.display = '';
        stationInfo.style.display = '';
    }
}

async function playerEvents() {
    controlButton.addEventListener('click', () => {
        if (playing === false) {
            player.play();
        } else {
            player.pause();
        }
    })

    player.addEventListener('play', () => {
        controlButton.style.display = 'none';
        throbberElement.style.display = 'flex';
    });

    player.addEventListener('playing', () => {
        playing = true;
        document.querySelector('.main').classList.remove('paused');
        controlButton.style.display = 'block';
        throbberElement.style.display = 'none';
        controlButton.querySelector('span').innerHTML = 'stop';
        setInfo();
    });

    player.addEventListener('pause', () => {
        playing = false;
        document.querySelector('.main').classList.add('paused');
        controlButton.querySelector('span').innerHTML = 'play_arrow';
    });
}

function changeVolume(e) {
    player.volume = e.target.value / 100;
}

async function init() {
    throbberElement = document.querySelector('.throbber-bounds');
    controlButton = document.querySelector('.playpause');
    const children = document.querySelector(".station-artwork-background-items").children;
    for (let idx = 0; idx < children.length; idx++) {
        const itm = children[idx];
        itm.style.backgroundImage = `url(/stdata/${callsign}/icon.png)`;
    }
    const albumArt = document.querySelector('.station-artwork');
    albumArt.src = `/stdata/${callsign}/icon.png`;
    const station = await getInfo();
    setStationInfo();
    player = new Audio(station.listenurl.replaceAll(icecastMountURL,icecastURL));
    await playerEvents();
    player.play()
        .catch(() => {
            // do jack shit
        });
    setInterval(async () => {
        await getInfo();
        await setInfo();
    }, 15000);
    document.getElementById('volume').addEventListener('changedElsewhere',changeVolume)
}

window.addEventListener('load', () => {
    document.addEventListener('click', () => {
        if (player) {
            player.play();
        }
    }, { passive: true, once: true })
}, { passive: true })

document.addEventListener('DOMContentLoaded', init);
