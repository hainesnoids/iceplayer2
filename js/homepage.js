async function getRecents() {
    const guideContainer = document.querySelector("#recent .flex-row");

    var recentList = localStorage.getItem("recentChannels");
    if (recentList == null) {recentList = ""};

    const apiUrl = 'https://cdn.weatherranch.com/streams';

    try {
            const response = await fetch(apiUrl);
            const data = await response.json();

            let chList = Object.entries(data)
                .map(([key, value]) => ({
                    key: key,
                    name: value.display_name,
                    link: `/watch?v=${key}`,
                    status: value.status,
                    guide_place: value.guide_place,
                    display_key: value.display_key,
                    icon: `https://cdn.weatherranch.com/assets/${key}/icon.png`,
                }))
                .filter(item => recentList.includes(item.key))
                .sort((a, b) => recentList.indexOf(a.key) - recentList.indexOf(b.key));
            console.log(chList);
            if (chList.length == 0) {
                console.log('Recent Channels: Nothing to load. To Mist: GPL 3.0 Licence.')
                // guideContainer.innerHTML = '<p>Channels you have recently watched will appear here.</p>';
                try {
                    document.getElementsByClassName('recent')[0].remove();   
                } catch (error) {
                    // the
                }
                return
            }
            guideContainer.innerHTML = "";
            for (const channel of chList) {
                const lnk = channel.status === "Online" ? channel.link : "#";

                const guideItem = `
                    <a href="/watch?v=${channel.key}">
                        <div class="hl-item">
                            <div class="img-zoom" style="background-image: url('https://cdn.weatherranch.com/assets/${channel.key}/banner.png');"></div>
                            <span class="head">${data[channel.key].display_name}</span>
                            <span class="sub">${channel.display_key}</span>
                        </div>
                    </a>
                `;
                guideContainer.innerHTML += guideItem;
            };
    } catch (error) {
        console.error('Error fetching guide data:', error);
        guideContainer.innerHTML = '<p>Failed to load featured channels.</p>';
    }
}

async function fetchGuideData() {
    const guideContainer = document.querySelector("#featured .flex-row");

    const apiUrl = 'https://cdn.weatherranch.com/streams';
    const featuredUrl = 'https://cdn.weatherranch.com/streams/featured';

    try {
        const response = await fetch(apiUrl);
        const data = await response.json();

        const response2 = await fetch(featuredUrl);
        const data2 = await response2.json();

        const featuredItems = Object.values(data2);

        guideContainer.innerHTML = "";
        for (const channel of featuredItems) {
            if (data[channel] == null) return; // skip if there is no channel to begin with
            const imageName = `${channel}.png`;
            const lnk = channel.status === "Online" ? channel.link : "#";

            const guideItem = `
                <a href="/watch?v=${channel}">
                    <div class="hl-item">
                        <div class="img-zoom" style="background-image: url('https://cdn.weatherranch.com/assets/${channel}/banner.png');"></div>
                        <span class="head">${data[channel].display_name}</span>
                        <span class="sub">${data[channel].display_key}</span>
                    </div>
                </a>
            `;
            guideContainer.innerHTML += guideItem;
        };
    } catch (error) {
        console.error('Error fetching guide data:', error);
        guideContainer.innerHTML = '<p>Failed to load featured channels.</p>';
    }
};

async function start() {
    if (new URLSearchParams(window.location.search).get('appOpen') === "1") {
        document.querySelector(".startup").style.display = "flex";
    } else {
        document.querySelector(".startup").style.display = "none"
    };
    await getRecents();
    await fetchGuideData();
    if (new URLSearchParams(window.location.search).get('appOpen') === "1") {
        document.querySelector(".startup img").classList.add("out");
        document.querySelector(".startup").style.animation = "startup-out-back .3s linear .2s 1 forwards";
        setTimeout(() => {document.querySelector(".startup").style.display = "none"},500);
    } else {
        // do nothing
    };
}

start();