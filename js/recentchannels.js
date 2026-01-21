async function getRecents() {
    const guideContainer = document.getElementById('recents');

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
                document.getElementsByClassName('recent')[0].remove()
                return
            }
            guideContainer.innerHTML = "";
            for (const channel of chList) {
                const imageName = `${channel.key}.png`;
                const lnk = channel.status === "Online" ? channel.link : "#";

                const guideItem = `
                    <a class="channel-ql" href="/watch?v=${channel.key}">
                        <div class="chql" style="background-image: url('https://cdn.weatherranch.com/assets/${channel.key}/banner.png');">
                            <div class="chql-cover">
                                <h2 class="chql-label">${data[channel.key].display_name}</h2>
                            </div>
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
getRecents()
